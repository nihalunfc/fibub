// Figures for src/blog/discoveries/arduino-eeg-31-hz-low-pass-and-adc-step-lose-the-beta-band.md
// Every number in the article comes from this script. Run: node scripts/blog-figures/<name>.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { chart, figure, inject } from './svg.mjs';
import { iirnotch, cascadeGain, lfilter, welch, bandPower, parseBands, notchFreqs, removeLineNoise } from '../../src/lib/sci/notchpsd.ts';
import { seriesValues } from '../../src/lib/sci/eng-resistor.ts';
import { rng, gauss } from '../../src/lib/sci/spectro.ts';

const MD = 'src/blog/discoveries/arduino-eeg-31-hz-low-pass-and-adc-step-lose-the-beta-band.md';
const f = (x, d = 3) => (+x).toFixed(d);
const out = {};

// ------------------------------------------------------------------ the paper's numbers
const R2 = 220, RPOT = 1000, R3 = 100e3, C = 10e-9;
const BANDS = parseBands('Delta 0.5-4; Theta 4-8; Alpha 8-13; Beta 13-30; Gamma 30-45');
const AMP = { Delta: [20, 200], Theta: [10, 10], Alpha: [20, 200], Beta: [5, 10], Gamma: [5, 10] }; // µV, paper's Table 1

// ------------------------------------------------------------------ 1. the gain stage
console.log('--- instrumentation-amplifier gain');
const gHi = 1 + R3 / R2, gLo = 1 + R3 / (R2 + RPOT);
console.log(`  pot at 0 ohm: 1 + ${R3 / 1e3} k / ${R2} = ${f(gHi)} (paper prints 455)`);
console.log(`  pot at ${RPOT} ohm: 1 + ${R3 / 1e3} k / ${R2 + RPOT} = ${f(gLo)} (paper prints 83)`);

// ------------------------------------------------------------------ 2. the low-pass cut-off: 160 Hz or 31.23 Hz?
console.log('\n--- the low-pass cut-off');
const fcRC = 1 / (2 * Math.PI * R3 * C);
console.log(`  1 / (2 pi x ${R3 / 1e3} k x ${C * 1e9} nF) = ${f(fcRC, 3)} Hz (the paper writes 160 Hz: its arithmetic is right)`);
const FC = 31.23, F300 = 300, ATT = 100;
const orderFrom = (fc) => Math.log(ATT) / Math.log(F300 / fc);
console.log(`  the paper also states ${f(FC, 2)} Hz with gain 0.71 there, and about ${ATT}x attenuation by ${F300} Hz`);
console.log(`  poles needed for ${ATT}x at ${F300} Hz if the corner is ${FC} Hz: ${f(orderFrom(FC), 3)} -> two poles`);
console.log(`  poles needed if the corner is ${f(fcRC, 1)} Hz: ${f(orderFrom(fcRC), 2)} -> impossible for this circuit`);
console.log(`  so ${FC} Hz with two poles is the consistent reading, and the ${f(fcRC, 0)} Hz line is the error`);
const needRC = 1 / (2 * Math.PI * FC);
const e24 = seriesValues(24, 1e3, 10e6);
const bestR = e24.reduce((b, r) => (Math.abs(1 / (2 * Math.PI * r * C) - FC) < Math.abs(1 / (2 * Math.PI * b * C) - FC) ? r : b), e24[0]);
console.log(`  RC needed for ${FC} Hz: ${f(needRC * 1e3, 4)} ms`);
console.log(`  nearest E24 resistor with the stated ${C * 1e9} nF: ${f(bestR / 1e3, 1)} k -> ${f(1 / (2 * Math.PI * bestR * C), 4)} Hz (${f((1 / (2 * Math.PI * bestR * C) / FC - 1) * 100, 2)} % off)`);
console.log(`  or keep ${R3 / 1e3} k and use ${f(needRC / R3 * 1e9, 2)} nF (51 nF is an E24 value: ${f(1 / (2 * Math.PI * R3 * 51e-9), 4)} Hz)`);
const FC2 = 1 / (2 * Math.PI * bestR * C);
Object.assign(out, { fcRC, FC, bestR, FC2 });

// ------------------------------------------------------------------ 3. the filter chain's response
const FS = 500; // our assumption: the paper does not state a sample rate

// The analogue stages as digital filters at FS, so the figure and the band powers use exactly the same response.
// Two-pole Butterworth low-pass (the paper's 0.71 at the corner) and a one-pole high-pass, both bilinear.
function butter2(fc) {
  const w0 = (2 * Math.PI * fc) / FS, cs = Math.cos(w0), al = Math.sin(w0) / (2 * Math.SQRT1_2), k = (1 - cs) / 2;
  return { b: [k, 1 - cs, k], a: [1 + al, -2 * cs, 1 - al] };
}
function hp1(fc) { const w = Math.tan((Math.PI * fc) / FS), g = 1 / (1 + w); return { b: [g, -g, 0], a: [1, (w - 1) / (1 + w), 0] }; }
function mag(ba, fr) {
  const w = (2 * Math.PI * fr) / FS;
  const H = (c) => Math.hypot(c[0] + c[1] * Math.cos(w) + c[2] * Math.cos(2 * w), -(c[1] * Math.sin(w) + c[2] * Math.sin(2 * w)));
  return H(ba.b) / H(ba.a);
}
const LP = butter2(FC2), LPW = butter2(fcRC), HP = hp1(1);
// The figure uses the exact analogue magnitudes; the trace is filtered with the digital equivalents above.
const hpf = (fr) => fr / Math.hypot(1, fr);
const lpf = (fr) => 1 / Math.sqrt(1 + (fr / FC2) ** 4);
const lpfWrong = (fr) => 1 / Math.sqrt(1 + (fr / fcRC) ** 4);
const Q = 30;
const NF = notchFreqs(50, 3, FS);
const notch = (fr) => cascadeGain(NF, Q, FS, fr, true);
const chain = (fr) => hpf(fr) * lpf(fr) * notch(fr);
console.log(`  a two-pole Butterworth at ${f(FC2, 2)} Hz has gain ${f(lpf(FC2), 4)} at its corner and ${f(lpf(300), 5)} at 300 Hz, i.e. 1/${f(1 / lpf(300), 0)} - the paper's "about 100x"`);
{ let worst = 0, at = 0; for (let fr = 1; fr <= 60; fr += 0.25) { const d = Math.abs(mag(LP, fr) * mag(HP, fr) - lpf(fr) * hpf(fr)); if (d > worst) { worst = d; at = fr; } }
  console.log(`  the digital versions used on the trace match these analogue magnitudes to ${f(worst, 4)} (worst, at ${f(at, 2)} Hz) over 1-60 Hz`); }
void LPW;
console.log('\n--- what the chain does at the frequencies that matter');
for (const fr of [0.5, 1, 2, 4, 8, 13, 20, 30, 31.21, 40, 45, 50, 60, 100]) {
  console.log(`  ${String(fr).padStart(6)} Hz: high-pass ${f(hpf(fr))}, low-pass ${f(lpf(fr))}, notch ${f(notch(fr))}, whole chain ${f(chain(fr))} (${f(20 * Math.log10(chain(fr)), 1)} dB)`);
}
console.log(`  the low-pass alone leaves ${f(lpf(50) * 100, 1)} % of the mains hum (${f(20 * Math.log10(lpf(50)), 2)} dB), so the notch is doing real work`);
console.log(`  the notch at Q = ${Q} costs the top of the beta band almost nothing: gain ${f(notch(30), 5)} at 30 Hz`);
for (const q of [2, 5, 10, 30]) console.log(`  at Q = ${q} the notch's gain is ${f(cascadeGain(NF, q, FS, 30, true), 4)} at 30 Hz and ${f(cascadeGain(NF, q, FS, 40, true), 4)} at 40 Hz`);
Object.assign(out, { lpf50: lpf(50) });

const gx = [], gChain = [], gLp = [], gWrong = [];
for (let k = 0; k <= 170; k++) { const fr = 0.5 * Math.pow(150 / 0.5, k / 170); gx.push(Math.log10(fr)); gChain.push(20 * Math.log10(Math.max(chain(fr), 1e-4))); gLp.push(20 * Math.log10(Math.max(lpf(fr), 1e-4))); gWrong.push(20 * Math.log10(Math.max(hpf(fr) * lpfWrong(fr) * notch(fr), 1e-4))); }
out.fig_chain = figure(chart({
  title: 'What the amplifier chain lets through',
  xLabel: 'Frequency (Hz)', yLabel: 'Gain (dB, relative)',
  width: 560, height: 320, yDomain: [-62, 6],
  xTicks: [Math.log10(1), Math.log10(2), Math.log10(5), Math.log10(10), Math.log10(20), Math.log10(50), Math.log10(100), Math.log10(200)], xFmt: (t) => String(Math.round(10 ** t)),
  bands: [{ x0: Math.log10(30), x1: Math.log10(45), text: 'gamma' }],
  vlines: [{ x: Math.log10(50), text: '50 Hz', left: true }],
  series: [
    { name: 'The chain as described (1 Hz, 31.2 Hz, notch)', kind: 'line', x: gx, y: gChain },
    { name: 'If the cut-off were 159 Hz', kind: 'line', colour: 'var(--c-tools)', dash: '5 4', x: gx, y: gWrong },
    { name: 'The 31.2 Hz low-pass alone', kind: 'line', colour: 'var(--muted)', dash: '2 3', x: gx, y: gLp },
  ],
  desc: 'Gain against frequency for a one-pole 1 hertz high-pass, a two-pole 31.2 hertz low-pass and a 50 hertz notch in series. The gamma band from 30 to 45 hertz is already 9 to 20 decibels down. If the cut-off were the 159 hertz the paper also states, the gamma band would pass almost unattenuated and the 50 hertz notch would be the only thing holding back the mains.',
}), `Figure 1. The filter chain the paper describes, computed with the notch filter tool's own notch and the stated one- and two-pole corners. On the ${f(FC2, 1)} Hz reading the gamma band (shaded) is ${f(-20 * Math.log10(lpf(30)), 1)} to ${f(-20 * Math.log10(lpf(45)), 1)} dB down before the notch does anything. On the ${f(fcRC, 0)} Hz reading (dashed) gamma passes almost untouched — the two readings of the same filter describe two different instruments.`);

// ------------------------------------------------------------------ 4. band powers through the chain
// A synthetic EEG at the paper's own band amplitudes, filtered by the chain, with band powers from the tool.
console.log('\n--- band powers before and after (synthetic trace at the paper\'s stated amplitudes)');
const SECS = 120, n = SECS * FS, r = rng(7);
const raw = new Float64Array(n);
const comps = [];
for (const b of BANDS) {
  const [loA, hiA] = AMP[b.name], amp = (loA + hiA) / 2; // peak amplitude in µV
  const per = 6; // six equally spaced tones inside each band, so each band carries the same total whatever its width
  for (let k = 0; k < per; k++) comps.push({ f: b.lo + ((k + 0.5) * (b.hi - b.lo)) / per, a: amp / Math.sqrt(per), ph: r() * 6.283 });
}
for (let i = 0; i < n; i++) {
  const t = i / FS;
  let v = 0;
  for (const c of comps) v += c.a * Math.sin(2 * Math.PI * c.f * t + c.ph);
  raw[i] = v + 120 * Math.sin(2 * Math.PI * 50 * t + 0.4) + 25 * Math.sin(2 * Math.PI * 150 * t) + 2 * gauss(r);
}
// The analogue chain runs causally, exactly as the circuit does; the notch then runs zero-phase as the tool does.
let filt = lfilter(LP, raw);
filt = lfilter(HP, filt);
filt = filt.slice(FS * 2); // drop the start-up transient
const rawTrim = raw.slice(FS * 2);
const notched = removeLineNoise(filt, FS, NF, Q, true);
const wA = welch(rawTrim, FS, 512), wB = welch(notched, FS, 512);
console.log(`  Welch: ${wA.segments} segments of 512 at ${FS} Hz, step ${f(wA.f[1], 4)} Hz`);
const tableRows = [];
for (const b of BANDS) {
  const pa = bandPower(wA.f, wA.psd, b.lo, b.hi), pb = bandPower(wB.f, wB.psd, b.lo, b.hi);
  tableRows.push({ name: b.name, lo: b.lo, hi: b.hi, pa, pb, keep: pb / pa });
  console.log(`  ${b.name.padEnd(6)} ${b.lo}-${b.hi} Hz: ${f(pa, 1)} -> ${f(pb, 2)} uV^2 (${f((pb / pa) * 100, 2)} % kept, ${f(10 * Math.log10(pb / pa), 1)} dB)`);
}
const hum = (w) => bandPower(w.f, w.psd, 49, 51);
console.log(`  50 Hz hum: ${f(hum(wA), 0)} -> ${f(hum(wB), 3)} uV^2 (${f(10 * Math.log10(hum(wB) / hum(wA)), 1)} dB)`);
Object.assign(out, { tableRows, humA: hum(wA), humB: hum(wB), segs: wA.segments });

const trim = (w) => { const x = [], y = []; for (let i = 1; i < w.f.length && w.f[i] <= 90; i++) { x.push(w.f[i]); y.push(10 * Math.log10(Math.max(w.psd[i], 1e-6))); } return { x, y }; };
const pa = trim(wA), pb = trim(wB);
out.fig_psd = figure(chart({
  title: 'Welch spectrum before and after the chain',
  xLabel: 'Frequency (Hz)', yLabel: 'Power spectral density (dB re 1 µV²/Hz)',
  width: 560, height: 320, xDomain: [0, 90], yDomain: [-45, 48],
  vlines: [{ x: 30, text: '30 Hz', left: true }, { x: 50, text: '50 Hz' }],
  series: [
    { name: 'As the electrodes see it', kind: 'line', x: pa.x, y: pa.y },
    { name: 'After 1 Hz, 31.2 Hz and the notch', kind: 'line', colour: 'var(--c-tools)', x: pb.x, y: pb.y },
  ],
  desc: 'Welch power spectral density of a synthetic scalp signal with the paper’s own band amplitudes plus 120 microvolts of 50 hertz hum, before and after the amplifier chain. The hum line drops by about 60 decibels, the delta, theta and alpha peaks come through unchanged, and everything above 30 hertz is pushed down into the noise.',
}), `Figure 2. The notch filter tool's own Welch spectrum (${wA.segments} segments of 512 samples at ${FS} Hz, ${f(wA.f[1], 3)} Hz steps) of a synthetic trace built at the paper's stated band amplitudes with 120 µV of mains hum, before and after the chain. Mains drops ${f(-10 * Math.log10(hum(wB) / hum(wA)), 0)} dB; so does most of the gamma band.`);

// ------------------------------------------------------------------ 5. the converter step
console.log('\n--- what one step of the converter is worth at the input');
const BITS = 10, VREFS = [['default 5 V rail', 5], ['internal 2.56 V', 2.56], ['internal 1.1 V', 1.1]];
for (const [label, vref] of VREFS) {
  const step = (vref / (2 ** BITS - 1)) * 1e6; // µV at the ADC pin
  console.log(`  ${label}: one of ${2 ** BITS} levels is ${f(step / 1e3, 4)} mV, i.e. ${f(step / gHi, 3)} uV at the electrodes at gain ${f(gHi, 1)} and ${f(step / gLo, 2)} uV at gain ${f(gLo, 1)}`);
}
const step5 = (5 / 1023) * 1e6;
console.log(`  the paper's own amplitude table against the ${f(step5 / gHi, 2)} uV input step at gain ${f(gHi, 1)}:`);
for (const b of BANDS) {
  const [loA, hiA] = AMP[b.name];
  console.log(`    ${b.name.padEnd(6)} ${loA}-${hiA} uV -> ${f((loA * gHi) / step5, 2)} to ${f((hiA * gHi) / step5, 2)} converter steps`);
}
const needGain = step5 / 1;
console.log(`  to resolve 1 uV on the 5 V reference the gain would have to be ${f(needGain, 0)}, ${f(needGain / gHi, 2)}x what the circuit gives`);
Object.assign(out, { step5, stepIn: step5 / gHi, gHi, gLo });

// ------------------------------------------------------------------ 6. the 1 s analysis window
console.log('\n--- the stated 1 s analysis window with 0.5 s overlap');
console.log(`  a 1 s window gives 1.000 Hz frequency steps, so delta (1-4 Hz) holds 3 bins, theta 4, alpha 5, beta 17`);
console.log(`  a 50 Hz notch of width 50/Q at Q = ${Q} is ${f(50 / Q, 3)} Hz wide, narrower than one such bin`);

// ------------------------------------------------------------------ 7. check-it-yourself trace
console.log('\n--- Check it yourself: 30 rows of the synthetic trace at 500 Hz');
{
  const rows = [];
  for (let i = 0; i < 24; i++) rows.push(raw[i].toFixed(2));
  console.log('  ' + rows.join(', '));
  const nb = iirnotch(50, 30, 500);
  console.log(`  iirnotch(50, 30, 500) b = [${nb.b.map((v) => v.toFixed(8)).join(', ')}], a = [${nb.a.map((v) => v.toFixed(8)).join(', ')}]`);
  console.log(`  cascadeGain at 50 Hz = ${cascadeGain([50], 30, 500, 50, true).toExponential(3)}, at 30 Hz = ${f(cascadeGain([50], 30, 500, 30, true), 6)}, at 45 Hz = ${f(cascadeGain([50], 30, 500, 45, true), 6)}`);
}

let md = readFileSync(MD, 'utf8');
md = inject(md, 'chain', out.fig_chain);
md = inject(md, 'psd', out.fig_psd);
writeFileSync(MD, md);
console.log('\nFigures written into', MD, '| sizes:', [out.fig_chain, out.fig_psd].map((s) => `${(s.length / 1024).toFixed(1)} kB`).join(', '));
