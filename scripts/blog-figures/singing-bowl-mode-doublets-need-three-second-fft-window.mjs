// Figures for src/blog/discoveries/singing-bowl-mode-doublets-need-three-second-fft-window.md
// Every number in the article comes from this script. Run: node scripts/blog-figures/<name>.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { chart, figure, inject } from './svg.mjs';
import * as F from '../../src/lib/sci/phfft.ts';

const MD = 'src/blog/discoveries/singing-bowl-mode-doublets-need-three-second-fft-window.md';

// ---------------------------------------------------------------- paper values
// Wang, Tsai and Wu (2018), MATEC Web of Conferences 185: 00017. Fundamentals of bowls 1-7 (Table 6) and the
// reference scale printed beside them; bowl A's (1,n) mode family from FEA and from the hammer test (Table 2);
// the radiated-sound peaks of bowl A (Table 5).
const BOWLS = [66.76, 75.76, 82.14, 89.4, 99.56, 107.4, 126];
const SCALE = [['C2', 65.41], ['D2', 73.42], ['E2', 82.41], ['F2', 87.31], ['G2', 98.0], ['A2', 110.0], ['B2', 123.47]];
const FEA = { 2: 130.1, 3: 363.8, 4: 686.3, 5: 1084.8, 6: 1547.9, 7: 2065.1, 8: 2627.9, 9: 3228.5 };
// Hammer-test modes: where the paper prints a split pair we use the pair's mean.
const EMA_PAIRS = { 2: [121.1], 3: [361.7], 4: [700.0, 712.5], 5: [1123.4, 1135.2], 6: [1614.1, 1621.9], 7: [2152.3, 2169.5], 8: [2752.3], 9: [3357.8, 3382.0] };
const EMA = Object.fromEntries(Object.entries(EMA_PAIRS).map(([n, v]) => [n, v.reduce((a, b) => a + b, 0) / v.length]));
const DOUBLET = [361.7, 363.4]; // the paper's tightest radiated-sound pair, 1.7 Hz apart

const f3 = (x, d = 2) => (+x).toFixed(d);
const out = {};

// ------------------------------------------------- 1. note names of the seven bowls
const named = BOWLS.map((f, i) => {
  const n = F.noteOf(f);
  const cents = 1200 * Math.log2(f / SCALE[i][1]);
  return { f, note: n.name, cents440: n.cents, paper: SCALE[i][0], cents, agrees: n.name === SCALE[i][0] };
});
console.log('--- bowl fundamentals, A4 = 440 Hz');
for (const b of named) console.log(`  ${b.f} Hz -> ${b.note} ${f3(b.cents440, 1)} cents; paper label ${b.paper} (${f3(b.cents, 1)} cents) ${b.agrees ? 'agrees' : 'DISAGREES'}`);
const disagree = named.filter((b) => !b.agrees);
console.log(`  labels that the analyser does not reproduce at A4 = 440: ${disagree.length} (${disagree.map((b) => `${b.f} Hz: ${b.note} not ${b.paper}`).join('; ')})`);

// The window of reference pitches in which all seven labels hold.
const want = SCALE.map((s) => s[0]);
let lo = null, hi = null;
for (let a4 = 420; a4 <= 460; a4 += 0.0005) {
  if (BOWLS.every((f, i) => F.noteOf(f, a4).name === want[i])) { if (lo === null) lo = a4; hi = a4; }
}
console.log(`  all seven labels hold only for A4 between ${f3(lo, 3)} and ${f3(hi, 3)} Hz (a window ${f3(hi - lo, 3)} Hz wide)`);
const a4Fit = (lo + hi) / 2;
const offs = named.map((b) => b.cents);
const meanOff = offs.reduce((a, b) => a + b, 0) / offs.length;
const rmsOff = Math.sqrt(offs.reduce((a, b) => a + b * b, 0) / offs.length);
const rmsAbout = Math.sqrt(offs.reduce((a, b) => a + (b - meanOff) ** 2, 0) / offs.length);
console.log(`  mean offset from the printed scale ${f3(meanOff)} cents, rms ${f3(rmsOff)} cents, rms about the mean ${f3(rmsAbout)} cents`);
console.log(`  equal-temperament reference that centres them: A4 = ${f3(440 * 2 ** (meanOff / 1200))} Hz`);
const steps = BOWLS.slice(1).map((f, i) => 1200 * Math.log2(f / BOWLS[i]));
const fromFirst = BOWLS.map((f) => 1200 * Math.log2(f / BOWLS[0]));
console.log(`  intervals above bowl 1 (cents): ${fromFirst.map((c) => f3(c, 1)).join(', ')}`);
console.log(`  step sizes (cents): ${steps.map((c) => f3(c, 1)).join(', ')}`);
Object.assign(out, { disagree: disagree.length, lo, hi, meanOff, rmsOff, rmsAbout, fromFirst, steps });

out.fig_notes = figure(chart({
  title: 'Seven singing bowls against the scale the paper names',
  xLabel: 'Bowl (the paper’s own label)', yLabel: 'Cents from that note (A4 = 440 Hz)',
  width: 560, height: 300,
  xDomain: [0.5, 7.5], yDomain: [-70, 70],
  xTicks: [1, 2, 3, 4, 5, 6, 7], xFmt: (t) => SCALE[t - 1][0],
  hlines: [{ y: 50, text: 'halfway to the next note' }, { y: -50, text: '' }, { y: 0, text: '' }],
  series: [
    { name: 'Measured fundamental', kind: 'dots', size: 4, x: named.map((_, i) => i + 1), y: named.map((b) => b.cents) },
    { name: 'Nearest note is a different one', kind: 'dots', size: 7, colour: 'var(--ink)', x: disagree.map((b) => named.indexOf(b) + 1), y: disagree.map((b) => b.cents) },
  ],
  desc: 'Cents offset of each of the seven bowl fundamentals from the equal-tempered note the paper names, at A4 = 440 Hz. Six lie inside the halfway lines at plus and minus 50 cents; bowl 2 lies at plus 54 cents, so its nearest note is D sharp 2, not D2.',
}), `Figure 1. How far each bowl's measured fundamental sits from the note the paper names, in cents, at the standard A4 = 440 Hz. Inside ±50 cents the named note is the nearest one. Bowl 2 (${f3(named[1].cents, 1)} cents above D2) is not: its nearest equal-tempered note is ${named[1].note}.`);

// ------------------------------------------------- 2. resolving the 1.7 Hz doublet
function pair(fs, n, f1, f2, phase = 0.7) {
  const win = F.makeWindow('hann', n), x = new Float64Array(n);
  for (let i = 0; i < n; i++) { const t = i / fs; x[i] = Math.sin(2 * Math.PI * f1 * t) + Math.sin(2 * Math.PI * f2 * t + phase); }
  const power = F.powerSpectrum(x, win);
  return { power, peaks: F.peaks(power, fs, { count: 6, fMin: 300, fMax: 430, sepBins: 3, minDb: -140 }), df: fs / n, secs: n / fs };
}
const FS = 44100;
console.log(`\n--- the ${f3(DOUBLET[1] - DOUBLET[0], 1)} Hz pair at ${DOUBLET[0]} and ${DOUBLET[1]} Hz, sampled at ${FS} Hz, Hann window`);
const sizes = [1024, 2048, 4096, 8192, 16384, 32768, 65536, 131072, 262144];
const rows = sizes.map((n) => { const r = pair(FS, n, ...DOUBLET); return { n, ...r }; });
for (const r of rows) console.log(`  N = ${r.n}: bin ${f3(r.df, 3)} Hz, window ${f3(r.secs, 3)} s -> ${r.peaks.length} peak(s) at ${r.peaks.map((p) => f3(p.f)).join(' / ')}`);
const firstTwo = rows.find((r) => r.peaks.length >= 2);
const beat = 1 / (DOUBLET[1] - DOUBLET[0]);
console.log(`  first size that separates them: N = ${firstTwo.n} (${f3(firstTwo.secs, 2)} s = ${f3(firstTwo.secs / beat, 2)} beat periods; the split is ${f3((DOUBLET[1] - DOUBLET[0]) / firstTwo.df, 2)} bins wide)`);
console.log(`  beat period of the pair: ${f3(beat * 1000, 0)} ms`);
const biggestOffered = rows.find((r) => r.n === 16384);
console.log(`  at the analyser's largest offered size (16384) it reports one peak at ${f3(biggestOffered.peaks[0].f)} Hz; the pair's mean is ${f3((DOUBLET[0] + DOUBLET[1]) / 2)} Hz`);
const phases = [0, 0.7, 1.57, 3.14, 4.7].map((p) => pair(FS, 16384, ...DOUBLET, p).peaks[0].f);
console.log(`  the merged peak moves with the beat phase inside the window: ${phases.map((f) => f3(f)).join(', ')} Hz (spread ${f3(Math.max(...phases) - Math.min(...phases))} Hz = ${f3(1200 * Math.log2(Math.max(...phases) / Math.min(...phases)), 1)} cents)`);
Object.assign(out, { firstTwo: firstTwo.n, firstSecs: firstTwo.secs, beat, mergedF: biggestOffered.peaks[0].f, phases, bins: (DOUBLET[1] - DOUBLET[0]) / firstTwo.df });

const band = (r) => {
  const f = [], y = [], n = (r.power.length - 1) * 2, df = FS / n;
  const top = Math.max(...Array.from(r.power));
  for (let k = Math.floor(352 / df); k <= Math.ceil(373 / df); k++) { f.push(k * df); y.push(F.toDb(r.power[k] / top)); }
  return { f, y };
};
const small = band(rows.find((r) => r.n === 16384)), big = band(firstTwo);
out.fig_split = figure(chart({
  title: 'Two bowl partials 1.7 Hz apart, seen two ways',
  xLabel: 'Frequency (Hz)', yLabel: 'Level (dB below the peak)',
  width: 560, height: 310, xDomain: [353, 372], yDomain: [-45, 3],
  vlines: [{ x: DOUBLET[0], text: '361.7', left: true }, { x: DOUBLET[1], text: '363.4', dy: 16 }],
  series: [
    { name: '16,384 points (0.37 s)', kind: 'line', x: small.f, y: small.y },
    { name: `${firstTwo.n.toLocaleString('en')} points (${f3(firstTwo.secs, 2)} s)`, kind: 'line', x: big.f, y: big.y },
  ],
  desc: 'Spectrum of two equal sine waves at 361.7 and 363.4 hertz sampled at 44,100 hertz. With a 16,384-point Hann window the two merge into a single peak; with 131,072 points two separate peaks appear at the right frequencies.',
}), `Figure 2. The same pair of tones, both at 44,100 samples a second with a Hann window. The analyser's largest offered FFT (16,384 points, ${f3(biggestOffered.secs, 2)} s) gives one peak at ${f3(biggestOffered.peaks[0].f)} Hz. Only at ${firstTwo.n.toLocaleString('en')} points (${f3(firstTwo.secs, 2)} s) do the two partials separate. Simulated tones, not the paper's recording.`);

// ------------------------------------------------- 3. where the finite-element model goes wrong
const ns = [2, 3, 4, 5, 6, 7, 8, 9];
const ratio = ns.map((n) => EMA[n] / FEA[n]);
console.log('\n--- hammer test divided by the finite-element model, mode family (z,theta) = (1,n)');
ns.forEach((n, i) => console.log(`  n = ${n}: measured ${f3(EMA[n], 1)} Hz / model ${f3(FEA[n], 1)} Hz = ${f3(ratio[i], 4)} (${f3((ratio[i] - 1) * 100)} %)`));
const high = ns.map((n, i) => (n >= 6 ? ratio[i] : null)).filter((x) => x !== null);
const meanHigh = high.reduce((a, b) => a + b, 0) / high.length;
const sdHigh = Math.sqrt(high.reduce((a, b) => a + (b - meanHigh) ** 2, 0) / (high.length - 1));
console.log(`  for n >= 6 the ratio is flat: mean ${f3(meanHigh, 4)} (${f3((meanHigh - 1) * 100)} %), standard deviation ${f3(sdHigh * 100, 3)} percentage points`);
console.log(`  at n = 2 the model is ${f3((1 / ratio[0] - 1) * 100)} % high; a constant ${f3((meanHigh - 1) * 100)} % offset above n = 6 means one wrong stiffness-to-density ratio (sqrt(E/rho) low by ${f3((meanHigh - 1) * 100)} %)`);
const eNeeded = 39.37 * meanHigh ** 2;
console.log(`  Young's modulus that would remove the flat part: ${f3(39.37)} GPa x ${f3(meanHigh, 4)}^2 = ${f3(eNeeded)} GPa`);
Object.assign(out, { ratio, meanHigh, sdHigh, eNeeded });

out.fig_ratio = figure(chart({
  title: 'Measured over modelled, mode by mode',
  xLabel: 'Circumferential mode number n', yLabel: 'Hammer test ÷ finite-element model',
  width: 560, height: 300, xDomain: [1.6, 9.4], yDomain: [0.9, 1.07],
  xTicks: ns, yFmt: (t) => t.toFixed(2),
  hlines: [{ y: 1, text: 'model and measurement agree' }, { y: meanHigh, text: `flat at ${f3(meanHigh, 3)} for n ≥ 4` }],
  series: [{ name: 'Ratio', kind: 'line', x: ns, y: ratio }, { name: 'Ratio points', noLegend: true, kind: 'dots', size: 4, colour: 'var(--c-blog)', x: ns, y: ratio }],
  desc: 'The ratio of each measured mode frequency to the finite-element prediction, against circumferential mode number. The ratio is 0.93 at n equals 2, crosses 1 near n equals 3, and is flat at about 1.046 from n equals 6 to 9.',
}), `Figure 3. The paper's own two columns, divided. The model is ${f3((1 / ratio[0] - 1) * 100, 1)} % high for the lowest mode and then settles at ${f3((meanHigh - 1) * 100, 1)} % low from n = 6 upwards (standard deviation ${f3(sdHigh * 100, 2)} percentage points over four modes). A constant ratio is a material-constant error; the odd one out at n = 2 is not.`);

// ------------------------------------------------- 4. bowl A's three estimates of one mode
console.log('\n--- bowl A, the (1,2) mode by three routes');
for (const [k, f] of [['finite-element model', FEA[2]], ['hammer test', EMA_PAIRS[2][0]], ['radiated sound', 118.4]]) {
  const n = F.noteOf(f);
  console.log(`  ${k}: ${f} Hz -> ${n.name} ${f3(n.cents, 1)} cents; ${f3(1200 * Math.log2(f / 118.4), 1)} cents above the radiated peak`);
}
console.log(`  spread model to sound: ${f3((FEA[2] / 118.4 - 1) * 100)} % = ${f3(1200 * Math.log2(FEA[2] / 118.4), 1)} cents`);

// ------------------------------------------------- 5. check-it-yourself numbers
console.log('\n--- Check it yourself');
for (const a4 of [440, 441, 441.12, 441.13, 442]) {
  const n = F.noteOf(75.76, a4);
  console.log(`  75.76 Hz at A4 = ${a4}: ${n.name} ${f3(n.cents, 1)} cents`);
}
const t1k = F.noteOf(1000), t315 = F.noteOf(3150);
console.log(`  the tool's test sound: 1000 Hz -> ${t1k.name} ${f3(t1k.cents, 1)} cents; 3150 Hz -> ${t315.name} ${f3(t315.cents, 1)} cents`);
console.log(`  bowl 7 at 126 Hz -> ${F.noteOf(126).name} ${f3(F.noteOf(126).cents, 1)} cents`);

// ------------------------------------------------- write the figures in
let md = readFileSync(MD, 'utf8');
md = inject(md, 'notes', out.fig_notes);
md = inject(md, 'split', out.fig_split);
md = inject(md, 'ratio', out.fig_ratio);
writeFileSync(MD, md);
console.log('\nFigures written into', MD, '| sizes:', [out.fig_notes, out.fig_split, out.fig_ratio].map((s) => `${(s.length / 1024).toFixed(1)} kB`).join(', '));
