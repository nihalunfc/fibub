// Figures for src/blog/discoveries/gis-fast-transient-recorder-sampling-rate-rise-time.md
// Every number in the article comes from this script. Run: node scripts/blog-figures/<name>.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { chart, figure, inject } from './svg.mjs';
import { measure, levels } from '../../src/lib/sci/phscope.ts';

const MD = 'src/blog/discoveries/gis-fast-transient-recorder-sampling-rate-rise-time.md';
const f = (x, d = 3) => (+x).toFixed(d);
const out = {};

// ---------------------------------------------------------------- the paper's stated numbers
const SPEC = { kV: 40, bandMHz: 30, riseNs: 5, ratio: 1000, recordMs: 500, msps: 300 };
const PROBE = { riseNs: 1.6, bwMHz: 220, gsps: 2.5, ohm: 900 };
const DIG = { riseNs: 1.4, volts: 40, memMB: 256 };
const TEST = { kV: 10, periodUs: 2, duty: 0.5, riseNs: 5.04, bwMHz: 70 };
const SURGE = { frontUs: 1.2, durationUs: 50, peakKV: 5.5, measKV: 5.58, measRiseUs: 1.24, measDurUs: 49.48 };

// ---------------------------------------------------------------- 1. the 0.35 rule and the rise-time budget
const LN9 = Math.log(9);
const onePole = LN9 / (2 * Math.PI); // the constant in t_r = k / f_3dB for a single-pole response
console.log('--- the 0.35 rule');
console.log(`  single-pole constant ln9/(2 pi) = ${f(onePole, 5)}`);
console.log(`  0.35 / ${TEST.riseNs} ns = ${f(0.35 / (TEST.riseNs * 1e-9) / 1e6, 2)} MHz; the paper prints ${TEST.bwMHz} MHz`);
console.log(`  probe: 0.35 / ${PROBE.bwMHz} MHz = ${f((0.35 / (PROBE.bwMHz * 1e6)) * 1e9, 3)} ns against its stated ${PROBE.riseNs} ns`);
console.log(`  digitiser: 0.35 / ${DIG.riseNs} ns = ${f(0.35 / (DIG.riseNs * 1e-9) / 1e6, 1)} MHz (not stated in the paper)`);
const sysRise = Math.hypot(PROBE.riseNs, DIG.riseNs);
const sysBw = 0.35 / (sysRise * 1e-9) / 1e6;
console.log(`  system rise time (root sum of squares) = sqrt(${PROBE.riseNs}^2 + ${DIG.riseNs}^2) = ${f(sysRise)} ns, i.e. ${f(sysBw, 1)} MHz`);
const readFor5 = Math.hypot(SPEC.riseNs, sysRise);
console.log(`  a true ${SPEC.riseNs} ns edge therefore reads ${f(readFor5)} ns (+${f((readFor5 / SPEC.riseNs - 1) * 100, 1)} %)`);
const trueFromMeasured = Math.sqrt(TEST.riseNs ** 2 - sysRise ** 2);
console.log(`  the paper's measured ${TEST.riseNs} ns corresponds to a true edge of ${f(trueFromMeasured)} ns`);
Object.assign(out, { sysRise, sysBw, readFor5, trueFromMeasured });

// ---------------------------------------------------------------- 2. the square-wave test at several sample rates
// A single-pole (RC) square wave: 10-90 % rise time t_r = ln9 * tau. The paper's test wave is +-10 kV, 2 us,
// 50 % duty; we give it the design's fastest edge, 5 ns, and sample it the way the specification allows.
const tau = (SPEC.riseNs * 1e-9) / LN9;
const half = (TEST.periodUs * 1e-6) / 2;
const sq = (t) => { const p = ((t % (2 * half)) + 2 * half) % (2 * half); const A = TEST.kV; return p < half ? A - 2 * A * Math.exp(-p / tau) : -A + 2 * A * Math.exp(-(p - half) / tau); };
function sample(rateHz, phase, cycles = 4) {
  const dt = 1 / rateHz, n = Math.ceil((cycles * 2 * half) / dt), t = [], y = [];
  for (let i = 0; i < n; i++) { const tt = (i + phase) * dt; t.push(tt); y.push(sq(tt)); }
  return { t, y };
}
const RATES = [[300e6, '300 MS/s (the stated minimum)'], [500e6, '500 MS/s'], [1e9, '1 GS/s'], [2.5e9, '2.5 GS/s (the probe’s rate)'], [10e9, '10 GS/s'], [20e9, '20 GS/s']];
console.log(`\n--- the same ${SPEC.riseNs} ns edge read at different sample rates (RC square wave, tau = ${f(tau * 1e9)} ns)`);
const stats = [];
for (const [rate, label] of RATES) {
  const rs = [], ds = [], fs = [];
  for (let k = 0; k < 40; k++) {
    const { t, y } = sample(rate, k / 40);
    const m = measure(t, y);
    if (Number.isFinite(m.rise)) rs.push(m.rise * 1e9);
    if (Number.isFinite(m.duty)) ds.push(m.duty * 100);
    if (Number.isFinite(m.freq)) fs.push(m.freq / 1e6);
  }
  const mn = Math.min(...rs), mx = Math.max(...rs), av = rs.reduce((a, b) => a + b, 0) / rs.length;
  stats.push({ rate, label, av, mn, mx, duty: ds.reduce((a, b) => a + b, 0) / ds.length, dutyMin: Math.min(...ds), dutyMax: Math.max(...ds), freq: fs.reduce((a, b) => a + b, 0) / fs.length, pts: (SPEC.riseNs * 1e-9) * rate });
  console.log(`  ${label}: ${f((SPEC.riseNs * 1e-9) * rate, 2)} samples on the edge -> rise ${f(av)} ns (range ${f(mn)} to ${f(mx)}), duty ${f(stats.at(-1).duty, 2)} % (range ${f(stats.at(-1).dutyMin, 2)} to ${f(stats.at(-1).dutyMax, 2)}), frequency ${f(stats.at(-1).freq, 4)} MHz`);
}
const s300 = stats[0], s25 = stats.find((s) => s.rate === 2.5e9);
console.log(`  at ${s300.label} the reported rise time is wrong by ${f((s300.av / SPEC.riseNs - 1) * 100, 1)} % on average and spans ${f(s300.mx - s300.mn)} ns with the sampling phase alone`);
console.log(`  at 2.5 GS/s it reads ${f(s25.av)} ns, within ${f(Math.abs(s25.av / SPEC.riseNs - 1) * 100, 1)} % of the truth`);
Object.assign(out, { s300, s25 });

const edge = (rate) => { const { t, y } = sample(rate, 0.37, 1); const i0 = t.findIndex((x) => x > 0.9915e-6), i1 = t.findIndex((x) => x > 1.0205e-6); return { x: t.slice(i0, i1 < 0 ? t.length : i1).map((x) => (x - 1e-6) * 1e9), y: y.slice(i0, i1 < 0 ? t.length : i1) }; };
const e300 = edge(300e6), e25 = edge(2.5e9), eTrue = { x: [], y: [] };
for (let x = -8.5; x <= 20.5; x += 0.25) { eTrue.x.push(x); eTrue.y.push(sq(1e-6 + x * 1e-9)); }
out.fig_edge = figure(chart({
  title: 'A 5 ns edge, sampled two ways',
  xLabel: 'Time from the switching instant (ns)', yLabel: 'Voltage (kV)',
  width: 560, height: 310, xDomain: [-8, 20], yDomain: [-12, 12],
  hlines: [{ y: -8, text: '10 %' }, { y: 8, text: '90 %' }],
  series: [
    { name: 'The real edge', kind: 'line', colour: 'var(--muted)', x: eTrue.x, y: eTrue.y },
    { name: '2.5 GS/s', kind: 'dots', size: 3, colour: 'var(--c-tools)', x: e25.x, y: e25.y },
    { name: '300 MS/s', kind: 'dots', size: 5, colour: 'var(--c-blog)', x: e300.x, y: e300.y },
  ],
  desc: 'A 5 nanosecond single-pole rising edge on a plus or minus 10 kilovolt square wave, with the samples a 2.5 gigasample per second digitiser takes and the much sparser samples a 300 megasample per second digitiser takes. At 300 megasamples a second only one or two samples fall on the edge.',
}), `Figure 1. The design's fastest edge (5 ns, 10 to 90 %) on the paper's ±10 kV test square wave. At the specification's minimum 300 MS/s only ${f(s300.pts, 1)} samples land on the edge, and the oscilloscope viewer's 10-90 % measurement then reads ${f(s300.av)} ns on average, anywhere from ${f(s300.mn)} to ${f(s300.mx)} ns depending on where the samples happen to fall. At the probe's own 2.5 GS/s it reads ${f(s25.av)} ns.`);

out.fig_rates = figure(chart({
  title: 'Reported rise time against sampling rate',
  xLabel: 'Samples falling on the 5 ns edge', yLabel: 'Rise time the tool reports (ns)',
  width: 560, height: 300,
  xDomain: [0.8, 150], yDomain: [3.5, 9],
  xTicks: [1, 2, 5, 10, 25, 50, 100], xFmt: (t) => String(t),
  hlines: [{ y: SPEC.riseNs, text: 'the true 5 ns' }, { y: readFor5, text: `${f(readFor5, 2)} ns: the instrument's own limit` }],
  series: [
    { name: 'Mean over sampling phase', kind: 'line', x: stats.map((s) => s.pts), y: stats.map((s) => s.av) },
    { name: 'Spread over sampling phase', kind: 'dots', size: 3, colour: 'var(--c-tools)', x: stats.flatMap((s) => [s.pts, s.pts]), y: stats.flatMap((s) => [s.mn, s.mx]) },
  ],
  desc: 'The 10 to 90 per cent rise time measured from the sampled edge, plotted against how many samples fall on the edge. Below about five samples per edge the reading is both biased high and scattered by nanoseconds; above about twenty samples it settles on the true 5 nanoseconds.',
}), `Figure 2. The same edge at six sampling rates, each measured 40 times with the samples shifted through one sampling interval. Fewer than about five samples on an edge and the reading is both biased and scattered; the 300 MS/s minimum in the paper's own specification gives ${f(s300.pts, 1)}.`);

// ---------------------------------------------------------------- 3. the lightning impulse: front time is not rise time
// Standard double exponential A (exp(-t/tau1) - exp(-t/tau2)). Solve tau1, tau2 for front time T1 = 1.67 (t90 - t30)
// = 1.2 us and time to half value T2 = 50 us measured from the virtual origin O1.
const wave = (t, t1, t2) => Math.exp(-t / t1) - Math.exp(-t / t2);
function shape(t1, t2) {
  let peak = 0, tp = 0;
  for (let t = 0; t < 20e-6; t += 1e-10) { const v = wave(t, t1, t2); if (v > peak) { peak = v; tp = t; } }
  const cross = (frac, from, to) => { let a = from, b = to; for (let k = 0; k < 200; k++) { const m = (a + b) / 2; if (wave(m, t1, t2) / peak < frac) a = m; else b = m; } return (a + b) / 2; };
  const t30 = cross(0.3, 0, tp), t90 = cross(0.9, 0, tp), t10 = cross(0.1, 0, tp);
  let a = tp, b = 400e-6; for (let k = 0; k < 200; k++) { const m = (a + b) / 2; if (wave(m, t1, t2) / peak > 0.5) a = m; else b = m; }
  const tHalf = (a + b) / 2, O1 = t30 - 0.5 * (t90 - t30);
  return { peak, tp, t10, t30, t90, tHalf, O1, T1: 1.67 * (t90 - t30), T2: tHalf - O1, rise1090: t90 - t10 };
}
let t1 = 68e-6, t2 = 0.4e-6;
for (let it = 0; it < 80; it++) { // two one-dimensional corrections, iterated
  const s = shape(t1, t2);
  t2 *= (SURGE.frontUs * 1e-6) / s.T1;
  const s2 = shape(t1, t2);
  t1 *= (SURGE.durationUs * 1e-6) / s2.T2;
}
const S = shape(t1, t2);
console.log(`\n--- the ${SURGE.frontUs}/${SURGE.durationUs} us lightning impulse`);
console.log(`  time constants that give T1 = ${f(S.T1 * 1e6, 4)} us and T2 = ${f(S.T2 * 1e6, 3)} us: tau1 = ${f(t1 * 1e6, 3)} us, tau2 = ${f(t2 * 1e9, 1)} ns`);
console.log(`  10 % at ${f(S.t10 * 1e6, 4)} us, 30 % at ${f(S.t30 * 1e6, 4)} us, 90 % at ${f(S.t90 * 1e6, 4)} us, peak at ${f(S.tp * 1e6, 4)} us, half value at ${f(S.tHalf * 1e6, 2)} us`);
console.log(`  the 10-90 % rise time of this wave is ${f(S.rise1090 * 1e6, 4)} us, not ${SURGE.frontUs} us`);
console.log(`  front time / 10-90 rise = ${f((S.T1 / S.rise1090), 4)}`);
// What the oscilloscope viewer measures on the sampled impulse.
const impRate = 1e9, impN = Math.round(200e-6 * impRate), it_ = [], iy = [];
for (let i = 0; i < impN; i++) { const t = i / impRate - 2e-6; it_.push(t); iy.push(t <= 0 ? 0 : (SURGE.peakKV * wave(t, t1, t2)) / S.peak); }
const im = measure(it_, iy);
console.log(`  the viewer on this impulse sampled at 1 GS/s: peak ${f(im.max, 3)} kV, 10-90 rise ${f(im.rise * 1e6, 4)} us`);
console.log(`  the paper reports a measured rise time of ${SURGE.measRiseUs} us and calls the error ${f((SURGE.measRiseUs / SURGE.frontUs - 1) * 100, 1)} % against ${SURGE.frontUs} us`);
console.log(`  read as a 10-90 % rise time instead, ${SURGE.measRiseUs} us is ${f((SURGE.measRiseUs / (S.rise1090 * 1e6) - 1) * 100, 1)} % high`);
console.log(`  read as a front time, 1.67 x (t90 - t30) must be ${f(S.T1 * 1e6, 3)} us, so ${SURGE.measRiseUs} us is a front time to within ${f((SURGE.measRiseUs / (S.T1 * 1e6) - 1) * 100, 1)} %`);
console.log(`  peak error: ${SURGE.measKV} / ${SURGE.peakKV} = ${f((SURGE.measKV / SURGE.peakKV - 1) * 100, 2)} % (the paper says 1.6 %)`);
console.log(`  duration error: ${SURGE.measDurUs} / ${SURGE.durationUs} = ${f((SURGE.measDurUs / SURGE.durationUs - 1) * 100, 2)} % (the paper says 1 %)`);
Object.assign(out, { t1, t2, S, imRise: im.rise });

const fx = [], fy = [];
for (let t = -0.3e-6; t <= 6e-6; t += (t < 1.2e-6 ? 15e-9 : 60e-9)) { fx.push(t * 1e6); fy.push(t <= 0 ? 0 : (SURGE.peakKV * wave(t, t1, t2)) / S.peak); }
out.fig_surge = figure(chart({
  title: 'A 1.2/50 µs impulse: front time is not rise time',
  xLabel: 'Time (µs)', yLabel: 'Voltage (kV)',
  width: 560, height: 300, xDomain: [-0.3, 6], yDomain: [0, 6],
  hlines: [{ y: 0.1 * SURGE.peakKV, text: '10 %' }, { y: 0.3 * SURGE.peakKV, text: '30 %' }, { y: 0.9 * SURGE.peakKV, text: '90 %' }],
  vlines: [{ x: S.t10 * 1e6, text: `10 % at ${f(S.t10 * 1e6, 2)}`, left: true }, { x: S.t90 * 1e6, text: `90 % at ${f(S.t90 * 1e6, 2)} µs`, dy: 18 }],
  series: [
    { name: 'The standard impulse', kind: 'line', x: fx, y: fy },
    { name: '30-90 % straight line', kind: 'line', colour: 'var(--muted)', dash: '5 4', x: [S.O1 * 1e6, (S.t90 + 0.25e-6) * 1e6], y: [0, SURGE.peakKV * (0.9 + 0.6 * (0.25e-6 / (S.t90 - S.t30)))] },
  ],
  desc: 'A standard 1.2 by 50 microsecond lightning impulse scaled to 5.5 kilovolts, with the 10, 30 and 90 per cent levels marked and the straight line through the 30 and 90 per cent points that defines the front time. The 10 to 90 per cent rise time is 0.86 microseconds while the defined front time is 1.2 microseconds.',
}), `Figure 3. The standard ${SURGE.frontUs}/${SURGE.durationUs} µs impulse the paper used, built from time constants τ₁ = ${f(t1 * 1e6, 1)} µs and τ₂ = ${f(t2 * 1e9, 0)} ns so that its front time and half-value time come out exactly right. Its 10-90 % rise time, which is what the oscilloscope viewer measures, is ${f(S.rise1090 * 1e6, 3)} µs — the ${SURGE.frontUs} µs "front time" is ${f(S.T1 / S.rise1090, 2)} times larger by definition, because it is 1.67 × the 30-90 % interval extrapolated back to the dashed line's origin.`);

// ---------------------------------------------------------------- 4. memory, record length and aliasing
console.log('\n--- record length against memory');
const samples = (SPEC.recordMs / 1000) * SPEC.msps * 1e6;
console.log(`  ${SPEC.recordMs} ms at ${SPEC.msps} MS/s = ${(samples / 1e6).toFixed(0)} million samples`);
for (const [bits, bytes] of [[8, 1], [12, 2], [16, 2]]) console.log(`  at ${bits} bits (${bytes} byte${bytes > 1 ? 's' : ''} a sample): ${f((samples * bytes) / 1e6, 0)} MB against the stated ${DIG.memMB} MB -> ${samples * bytes <= DIG.memMB * 1e6 ? 'fits' : 'does not fit'}`);
const maxRateFor500ms = (DIG.memMB * 1e6) / (SPEC.recordMs / 1000) / 1e6;
console.log(`  ${DIG.memMB} MB of 8-bit samples over ${SPEC.recordMs} ms allows at most ${f(maxRateFor500ms, 0)} MS/s`);
console.log('\n--- aliasing');
const nyq = SPEC.msps / 2;
console.log(`  Nyquist at ${SPEC.msps} MS/s = ${nyq} MHz, but the probe passes to ${PROBE.bwMHz} MHz`);
console.log(`  content at ${PROBE.bwMHz} MHz folds to |${PROBE.bwMHz} - ${SPEC.msps}| = ${Math.abs(PROBE.bwMHz - SPEC.msps)} MHz`);
console.log(`  the paper's own measured GIS transients reach ${100} MHz: ${f(SPEC.msps / 100, 1)} samples a cycle at the minimum rate, ${f(PROBE.gsps * 1000 / 100, 0)} at the probe's rate`);
console.log(`  to use ${SPEC.msps} MS/s safely the front end must be rolled off below ${nyq} MHz; the specification asks for DC-${SPEC.bandMHz} MHz, which is ${f(nyq / SPEC.bandMHz, 1)} times lower than Nyquist and would be fine on its own`);
Object.assign(out, { samples, maxRateFor500ms, nyq });

console.log('\n--- Check it yourself (oscilloscope viewer, CSV rows in seconds and kV)');
{
  const slice = (rate, phase, t0, t1) => {
    const dt = 1 / rate, rows = [];
    for (let i = Math.ceil((t0 / dt) - phase); (i + phase) * dt <= t1; i++) { const t = (i + phase) * dt; rows.push([t, sq(t)]); }
    return rows;
  };
  const show = (rows) => rows.map(([t, v]) => `${t.toExponential(6)},${v.toFixed(4)}`).join('\n');
  const slow = slice(300e6, 0.37, 1.985e-6, 2.04e-6);
  const fast = slice(1e9, 0.37, 1.9955e-6, 2.0205e-6);
  const mm = (rows) => measure(rows.map((r) => r[0]), rows.map((r) => r[1]));
  const ms = mm(slow), mf = mm(fast);
  console.log(`  300 MS/s paste, ${slow.length} rows -> rise ${f(ms.rise * 1e9)} ns, top ${f(ms.top, 3)} kV, base ${f(ms.base, 3)} kV, peak to peak ${f(ms.pp, 3)} kV`);
  console.log(show(slow));
  console.log(`  1 GS/s paste, ${fast.length} rows -> rise ${f(mf.rise * 1e9)} ns, top ${f(mf.top, 3)} kV, base ${f(mf.base, 3)} kV`);
  console.log(show(fast));
  const four = sample(300e6, 0.37, 4), m4 = measure(four.t, four.y);
  console.log(`  four full periods at 300 MS/s: rise ${f(m4.rise * 1e9)} ns, fall ${f(m4.fall * 1e9)} ns, duty ${f(m4.duty * 100, 2)} %, frequency ${f(m4.freq / 1e3, 2)} kHz, RMS ${f(m4.rms, 3)} kV`);
  const four25 = sample(2.5e9, 0.37, 4), m25 = measure(four25.t, four25.y);
  console.log(`  four full periods at 2.5 GS/s: rise ${f(m25.rise * 1e9)} ns, duty ${f(m25.duty * 100, 2)} %, frequency ${f(m25.freq / 1e3, 2)} kHz, RMS ${f(m25.rms, 3)} kV`);
  void levels;
}

let md = readFileSync(MD, 'utf8');
md = inject(md, 'edge', out.fig_edge);
md = inject(md, 'rates', out.fig_rates);
md = inject(md, 'surge', out.fig_surge);
writeFileSync(MD, md);
console.log('\nFigures written into', MD, '| sizes:', [out.fig_edge, out.fig_rates, out.fig_surge].map((s) => `${(s.length / 1024).toFixed(1)} kB`).join(', '));
