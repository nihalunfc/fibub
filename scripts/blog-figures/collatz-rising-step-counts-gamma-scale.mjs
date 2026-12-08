// Figures for src/blog/discoveries/collatz-rising-step-counts-gamma-scale.md.
// Trajectories come from collatzPath in src/lib/sci/number-patterns.ts (the maths behind Number patterns);
// the gamma density uses gamma() from src/lib/sci/special-functions.ts (Special functions).
// Run: node scripts/blog-figures/collatz-rising-step-counts-gamma-scale.mjs
import fs from 'node:fs';
import { collatzPath } from '../../src/lib/sci/number-patterns.ts';
import { gamma as gammaFn } from '../../src/lib/sci/special-functions.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/collatz-rising-step-counts-gamma-scale.md', import.meta.url);

const LOG2_3 = Math.log2(3);
const D = 2 - LOG2_3;              // 0.4150374992788439
const THETA_THEORY = 2 / (D * D);  // 11.610617565110342, the paper's predicted gamma scale

/** The paper's upward-phase count: how many steps of the trajectory of n rise (that is, the 3x+1 steps). */
function risingSteps(n) {
  const p = collatzPath(BigInt(n));
  let u = 0;
  for (let i = 1; i < p.length; i++) if (p[i] > p[i - 1]) u++;
  return u;
}

/** The ensemble the paper uses: the odd numbers 3, 5, ... 2L+1. Whole ensemble when small, a sample when not. */
function ensemble(L, cap = 1.1e6) {
  const out = [];
  if (L <= cap) { for (let n = 3; n <= 2 * L + 1; n += 2) out.push(risingSteps(n)); return out; }
  let s = 987654321;
  const r = () => { s = (1103515245 * s + 12345) % 2147483648; return s / 2147483648; };
  for (let i = 0; i < cap; i++) out.push(risingSteps(3 + 2 * Math.floor(r() * L)));
  return out;
}

function moments(a) {
  const n = a.length, mean = a.reduce((x, y) => x + y, 0) / n;
  let v = 0, s3 = 0;
  for (const x of a) { v += (x - mean) ** 2; s3 += (x - mean) ** 3; }
  const variance = v / (n - 1);
  return { n, mean, variance, theta: variance / mean, K: (mean * mean) / variance, skew: (s3 / n) / variance ** 1.5 };
}

/** Gamma density with shape K and scale th, written with the tool's own gamma function. */
const gammaPdf = (x, K, th) => (x <= 0 ? 0 : Math.exp((K - 1) * Math.log(x) - x / th - K * Math.log(th) - Math.log(gammaFn(K))));

// ---------------------------------------------------------------- work

const LS = [1e4, 3e4, 1e5, 3e5, 1e6, 3e6, 1e7];
const table = LS.map((L) => ({ L, ...moments(ensemble(L)) }));
const big = ensemble(1e6); // the full ensemble of the odd numbers up to 2,000,001
const bigM = moments(big);

const lines = ['log2(3) = ' + LOG2_3, '2 - log2(3) = ' + D, 'theory theta = 2/(2-log2 3)^2 = ' + THETA_THEORY];
lines.push('L, n, mean, variance, theta_hat, K_hat, skew, 2/sqrt(K), closed-form mean');
for (const t of table) {
  const predMean = (Math.log2(2 * t.L) - 1 / Math.LN2) / D;
  lines.push([t.L.toExponential(0), t.n, t.mean.toFixed(4), t.variance.toFixed(3), t.theta.toFixed(4), t.K.toFixed(4), t.skew.toFixed(4), (2 / Math.sqrt(t.K)).toFixed(4), predMean.toFixed(3)].join(', '));
}
const lsSlope = (() => { const xs = table.map((t) => Math.log2(2 * t.L)), ys = table.map((t) => t.mean), n = xs.length;
  const mx = xs.reduce((a, b) => a + b) / n, my = ys.reduce((a, b) => a + b) / n; let sxy = 0, sxx = 0;
  for (let i = 0; i < n; i++) { sxy += (xs[i] - mx) * (ys[i] - my); sxx += (xs[i] - mx) ** 2; } return sxy / sxx; })();
lines.push('mean per bit of start (least squares) = ' + lsSlope.toFixed(5) + '  closed form 1/(2-log2 3) = ' + (1 / D).toFixed(5));
lines.push('paper at L=1e15: K=10.70924 theta=11.24522 -> mean ' + (10.70924 * 11.24522).toFixed(4) + ', closed-form mean ' + ((Math.log2(2e15) - 1 / Math.LN2) / D).toFixed(3));
console.log(lines.join('\n'));

let md = fs.readFileSync(ART, 'utf8');

// Figure 1: the distribution for the full ensemble up to 2,000,001, against two gamma densities.
let lo = Infinity, hi = -Infinity;
for (const v of big) { if (v < lo) lo = v; if (v > hi) hi = v; }
const counts = new Array(hi - lo + 1).fill(0);
for (const v of big) counts[v - lo]++;
const xs = counts.map((_, i) => i + lo);
const dens = counts.map((c) => c / big.length);
const Ktheory = bigM.mean / THETA_THEORY;
const fig1 = chart({
  title: 'Rising steps, odd starts up to 2,000,001',
  xLabel: 'Rising steps N↑ in the trajectory', yLabel: 'Share of starting values',
  desc: 'The distribution of the number of rising steps over every odd starting value up to two million, with two gamma densities: one matched to the measured mean and variance, one using the predicted scale.',
  xDomain: [0, 140],
  series: [
    { name: 'Measured', x: xs, y: dens, kind: 'line' },
    { name: 'Gamma, matched moments', x: xs, y: xs.map((x) => gammaPdf(x, bigM.K, bigM.theta)), kind: 'line', dash: '5 3' },
    { name: 'Gamma, θ = 2/(2−log₂3)²', x: xs, y: xs.map((x) => gammaPdf(x, Ktheory, THETA_THEORY)), kind: 'line', dash: '2 3' },
  ],
});
md = inject(md, 'hist', figure(fig1, 'Figure 3. Every odd starting value up to 2,000,001, counted by how many of its Collatz steps rise. The dashed curve is a gamma density with the same mean and variance as the data; the dotted one keeps the predicted scale 2/(2−log₂2 3)² = 11.6106 and takes its shape from the measured mean. Trajectories computed with the Number patterns tool’s own collatzPath.'));

// Figure 2: theta from the variance-to-mean ratio, against the size of the ensemble.
const fig2 = chart({
  title: 'The gamma scale from the variance over the mean',
  xLabel: 'Largest odd start, L (log scale)', yLabel: 'θ = variance ÷ mean',
  desc: 'The variance divided by the mean of the rising-step count, which equals the gamma scale, rising towards the predicted 11.61 as the ensemble grows.',
  xDomain: [4, 15.4], xTicks: [4, 6, 8, 10, 12, 14], xFmt: (v) => '10' + String(Math.round(v)).replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[+d]),
  yDomain: [10.3, 11.9],
  hlines: [{ y: THETA_THEORY, text: 'predicted 11.6106' }],
  series: [
    { name: 'Our ensembles', x: table.map((t) => Math.log10(t.L)), y: table.map((t) => t.theta), kind: 'line' },
    { name: 'Paper’s fit at L = 10¹⁵', x: [15], y: [11.24522], kind: 'dots', size: 4 },
  ],
});
md = inject(md, 'theta', figure(fig2, 'Figure 1. For a gamma distribution the variance divided by the mean is exactly the scale, so no curve fitting is needed to read it off. It climbs steadily with the size of the ensemble and is still 6 % short of the predicted value at ten million. The single point is the value the paper fits at L = 10¹⁵.'));

// Figure 3: the mean against log2 of the ensemble top, against the closed-form slope.
const fig3 = chart({
  title: 'Mean rising steps against the size of the start',
  xLabel: 'log₂ of the largest start', yLabel: 'Mean rising steps N↑',
  desc: 'The mean number of rising steps against the base-2 logarithm of the largest starting value, a straight line whose slope is one over two minus log base 2 of three.',
  series: [
    { name: 'Measured mean', x: table.map((t) => Math.log2(2 * t.L)), y: table.map((t) => t.mean), kind: 'dots', size: 3.4 },
    { name: 'Closed form', x: table.map((t) => Math.log2(2 * t.L)), y: table.map((t) => (Math.log2(2 * t.L) - 1 / Math.LN2) / D), kind: 'line' },
  ],
});
md = inject(md, 'mean', figure(fig3, 'Figure 2. The mean rising-step count grows by exactly one for every 2−log₂ 3 = 0.41504 bits added to the starting value. The line is the closed form (log₂ n minus 1/ln 2, divided by 0.41504) with nothing fitted; the dots are the measured means.'));

fs.writeFileSync(ART, md);
console.log('\nwritten:', ART.pathname);
