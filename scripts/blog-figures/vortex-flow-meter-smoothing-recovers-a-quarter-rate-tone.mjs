// Figures for src/blog/discoveries/vortex-flow-meter-smoothing-recovers-a-quarter-rate-tone.md,
// made with the maths of the Signal smoother (src/lib/sci/signal-smoother.ts: sgCoeffs, savgol,
// movingAverage). The filter gains below are worked out from the tool's own coefficients.
// Run: node scripts/blog-figures/vortex-flow-meter-smoothing-recovers-a-quarter-rate-tone.mjs
import fs from 'node:fs';
import { sgCoeffs, savgol, movingAverage } from '../../src/lib/sci/signal-smoother.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/vortex-flow-meter-smoothing-recovers-a-quarter-rate-tone.md', import.meta.url);

const c5 = sgCoeffs(5, 2), c7 = sgCoeffs(7, 2);
const H = (c, f) => { const h = (c.length - 1) / 2; let s = 0; for (let j = 0; j < c.length; j++) s += c[j] * Math.cos(2 * Math.PI * f * (j - h)); return s; };
const G2 = (c, f) => H(c, f) ** 2;
const R = (f) => (1 - G2(c7, f)) / (1 - G2(c5, f));
const root = (g, a, b) => { for (let i = 0; i < 200; i++) { const m = (a + b) / 2; (g(a) * g(m) <= 0) ? b = m : a = m; } return (a + b) / 2; };
const null5 = root((f) => H(c5, f), 0.3, 0.45), null7 = root((f) => H(c7, f), 0.2, 0.3);

// Table 1 of ITM Web of Conferences 11, 01014 (2017), doi:10.1051/itmconf/20171101014 (CC BY 4.0):
// total average and standard deviation of two records, raw and after each filter.
const SETS = [
  { name: 'Data I', mean: [1.01060, 1.01020, 1.01030], sd: [0.01621, 0.01406, 0.01206] },
  { name: 'Data II', mean: [0.98114, 0.98104, 0.98124], sd: [0.03712, 0.02966, 0.02238] },
];
const invert = (s0, s5, s7) => {
  const t = (s0 * s0 - s7 * s7) / (s0 * s0 - s5 * s5);
  const f = root((x) => R(x) - t, 0.02, 0.33);
  const h5 = G2(c5, f), h7 = G2(c7, f);
  const vn = (s0 * s0 - s5 * s5) / (1 - h5);
  return { t, f, h5, h7, vn, vs: s0 * s0 - vn, back5: Math.sqrt(s0 * s0 - vn + vn * h5), back7: Math.sqrt(s0 * s0 - vn + vn * h7) };
};
const res = SETS.map((S) => {
  const r = invert(...S.sd);
  // rounding budget: each printed standard deviation is +-0.000005
  let lo = Infinity, hi = -Infinity;
  for (const d0 of [-5e-6, 5e-6]) for (const d5 of [-5e-6, 5e-6]) for (const d7 of [-5e-6, 5e-6]) {
    const q = invert(S.sd[0] + d0, S.sd[1] + d5, S.sd[2] + d7).f;
    if (Number.isFinite(q)) { lo = Math.min(lo, q); hi = Math.max(hi, q); }
  }
  return { ...S, ...r, lo, hi };
});

// ---- 1. the two filters' gain, and where the recovered component sits ----
const fs_ = Array.from({ length: 251 }, (_, i) => i / 500);
const fig1 = chart({
  title: 'What the two published filters do, frequency by frequency',
  xLabel: 'Frequency (cycles per sample)', yLabel: 'Gain',
  xDomain: [0, 0.5], yDomain: [-0.15, 1.05],
  series: [
    { name: '5-point quadratic', x: fs_, y: fs_.map((f) => H(c5, f)), kind: 'line' },
    { name: '7-point quadratic', x: fs_, y: fs_.map((f) => H(c7, f)), kind: 'line', colour: 'var(--c-tools)' },
  ],
  vlines: [{ x: 0.25, text: 'a quarter of the sampling rate' }],
  hlines: [{ y: 0, text: '' }],
  desc: 'Both filters pass low frequencies unchanged. At a quarter of the sampling rate the five-point filter still passes 23/35 while the seven-point filter passes only 1/21, and its null sits just above at 0.2568 cycles per sample.',
});

// ---- 2. the inversion: the ratio of the two variance reductions depends only on frequency ----
const fr = Array.from({ length: 300 }, (_, i) => 0.02 + i * (0.33 - 0.02) / 299);
const fig2 = chart({
  title: 'One ratio, one frequency: inverting the published standard deviations',
  xLabel: 'Frequency of the removed component (cycles per sample)', yLabel: 'Variance removed by 7 points ÷ by 5 points',
  xDomain: [0.02, 0.33], yDomain: [0.8, 4.6],
  series: [
    { name: 'the ratio this filter pair gives', x: fr, y: fr.map(R), kind: 'line' },
    { name: 'the two records’ printed ratios', x: res.map((r) => r.f), y: res.map((r) => r.t), kind: 'dots', colour: 'var(--c-tools)' },
  ],
  hlines: [{ y: (1 - 1 / 3) / (1 - 17 / 35), text: 'what white noise would give: 35/27' }],
  desc: 'The ratio of the variance each filter removes falls smoothly with frequency, so each record’s printed ratio picks out one frequency; both land just under a quarter of the sampling rate.',
});

// ---- 3. a demonstration record through the real tool ----
const N = 41, slope = 0.1505, amp = 0.05;
const idx = Array.from({ length: N }, (_, i) => i);
const clean = idx.map((i) => slope * i + 1.2);
const raw = idx.map((i) => clean[i] + amp * Math.sin(2 * Math.PI * i / 4));
const sg5 = savgol(raw, 5, 2), sg7 = savgol(raw, 7, 2), ma5 = movingAverage(raw, 5);
const fitSlope = (y) => { const mx = (N - 1) / 2, my = y.reduce((a, b) => a + b, 0) / N; let a = 0, b = 0; for (let i = 0; i < N; i++) { a += (i - mx) * (y[i] - my); b += (i - mx) ** 2; } return a / b; };
const fig3 = chart({
  title: 'A quarter-rate ripple on a rising signal, through both filters',
  xLabel: 'Sample number', yLabel: 'Reading',
  xDomain: [8, 28], series: [
    { name: 'raw (line + ripple)', x: idx, y: raw, kind: 'line', colour: 'var(--muted)' },
    { name: '5-point quadratic', x: idx, y: sg5, kind: 'line' },
    { name: '7-point quadratic', x: idx, y: sg7, kind: 'line', colour: 'var(--c-tools)' },
    { name: 'the underlying straight line', x: idx, y: clean, kind: 'line', colour: 'var(--ink)', dash: '4 4' },
  ],
  desc: 'The five-point filter leaves about two thirds of the ripple and the seven-point filter almost none, while both leave the underlying straight line exactly where it was.',
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'gains', figure(fig1, 'Figure 1. The gain of the paper’s two Savitzky-Golay filters, worked out from the weights the Signal smoother computes. Both pass slow changes untouched; they part company near a quarter of the sampling rate.'));
md = inject(md, 'inversion', figure(fig2, 'Figure 2. How much more variance the 7-point filter removes than the 5-point one, as a function of the removed component’s frequency. The quantity does not depend on how much noise there is, so each record’s printed pair of standard deviations fixes one frequency.'));
md = inject(md, 'demo', figure(fig3, 'Figure 3. A 41-sample record built here (a straight line of slope 0.1505 plus a ripple of amplitude 0.05 at a quarter of the sampling rate), passed through the real tool with window 5 and window 7, polynomial order 2.'));
fs.writeFileSync(ART, md);

console.log('5-point weights x35:', c5.map((v) => +(v * 35).toFixed(10)).join(', '));
console.log('7-point weights x21:', c7.map((v) => +(v * 21).toFixed(10)).join(', '));
const s2 = (c) => c.reduce((a, b) => a + b * b, 0);
console.log('sum of squares = central weight: 5pt', s2(c5).toFixed(12), '= 17/35', (17 / 35).toFixed(12), '| 7pt', s2(c7).toFixed(12), '= 1/3');
console.log('white-noise SD factors: 5pt sqrt(17/35) =', Math.sqrt(17 / 35).toFixed(6), '| 7pt 1/sqrt3 =', (1 / Math.sqrt(3)).toFixed(6));
console.log('gain at a quarter of the sampling rate: 5pt', H(c5, 0.25).toFixed(10), '= 23/35', (23 / 35).toFixed(10), '| 7pt', H(c7, 0.25).toFixed(10), '= 1/21', (1 / 21).toFixed(10));
console.log('nulls: 5-point', null5.toFixed(8), '(cos theta =', Math.cos(2 * Math.PI * null5).toFixed(8), ', root of 12c^2 - 24c - 23) | 7-point', null7.toFixed(8), '(root of 16c^3 - 12c^2 - 24c - 1)');
console.log('white-noise ratio of variance removed:', ((1 - 1 / 3) / (1 - 17 / 35)).toFixed(6), '= 35/27', (35 / 27).toFixed(6));
for (const r of res) {
  console.log(`${r.name}: printed SD ratios ${(r.sd[1] / r.sd[0]).toFixed(4)} and ${(r.sd[2] / r.sd[0]).toFixed(4)} (white-noise floors ${Math.sqrt(17 / 35).toFixed(4)}, ${(1 / Math.sqrt(3)).toFixed(4)})`);
  console.log(`   ratio of variance removed ${r.t.toFixed(5)} -> f = ${r.f.toFixed(5)} cycles/sample [${r.lo.toFixed(5)}, ${r.hi.toFixed(5)}], period ${(1 / r.f).toFixed(3)} samples, ${((r.f / 0.25 - 1) * 100).toFixed(2)} % from fs/4`);
  console.log(`   gains there ${r.h5.toFixed(4)} and ${r.h7.toFixed(4)}; component SD ${Math.sqrt(r.vn).toFixed(6)} = ${(r.vn / (r.sd[0] ** 2) * 100).toFixed(1)} % of the variance; rest SD ${Math.sqrt(r.vs).toFixed(6)}`);
  console.log(`   back-check: 5pt ${r.back5.toFixed(5)} (printed ${r.sd[1]}), 7pt ${r.back7.toFixed(5)} (printed ${r.sd[2]})`);
  console.log(`   if it were all white noise the filters would give ${(r.sd[0] * Math.sqrt(17 / 35)).toFixed(5)} and ${(r.sd[0] / Math.sqrt(3)).toFixed(5)}`);
}
console.log('fitted slope of a straight line: raw', fitSlope(clean).toFixed(10), 'after 5pt', fitSlope(savgol(clean, 5, 2)).toFixed(10), 'after 7pt', fitSlope(savgol(clean, 7, 2)).toFixed(10));
console.log('with the ripple: raw', fitSlope(raw).toFixed(6), 'after 5pt', fitSlope(sg5).toFixed(6), 'after 7pt', fitSlope(sg7).toFixed(6), '| moving average of 5', fitSlope(ma5).toFixed(6));
console.log('interior ripple amplitude left: 5pt', (amp * H(c5, 0.25)).toFixed(6), '7pt', (amp * H(c7, 0.25)).toFixed(6));
