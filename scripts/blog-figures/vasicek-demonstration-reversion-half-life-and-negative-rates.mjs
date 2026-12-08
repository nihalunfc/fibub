// Figures for src/blog/discoveries/vasicek-demonstration-reversion-half-life-and-negative-rates.md, made with the
// maths of the SDE simulator (src/lib/sci/sde-simulator.ts: ouMoments, simulate, meanVar, fokkerPlanck,
// densityMoments, normalPdf).
// Run: node scripts/blog-figures/vasicek-demonstration-reversion-half-life-and-negative-rates.mjs
import fs from 'node:fs';
import { ouMoments, simulate, meanVar, fokkerPlanck, densityMoments, normalPdf } from '../../src/lib/sci/sde-simulator.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/vasicek-demonstration-reversion-half-life-and-negative-rates.md', import.meta.url);

// Every input comes from the paper's own simulation line: r = 0.05, mu = 0.15, sigma = 0.05, T = 10, N = 200,
// theta = 0.004, 0.04 and 0.4 (Ding 2023, SHS Web of Conferences 163: 01016).
const R0 = 0.05, MU = 0.15, SIG = 0.05, T = 10, N = 200, DT = T / N;
const THETAS = [0.004, 0.04, 0.4];

// standard normal distribution function, for the chance of a negative rate
const erf = (x) => { const t = 1 / (1 + 0.5 * Math.abs(x)); const y = t * Math.exp(-x * x - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277)))))))));
  return x >= 0 ? 1 - y : y - 1; };
const Phi = (z) => 0.5 * (1 + erf(z / Math.SQRT2));
const pNeg = (th, t) => { const m = ouMoments(R0, th, MU, SIG, t); return t <= 0 ? 0 : Phi((0 - m.mean) / Math.sqrt(m.variance)); };

const TS = Array.from({ length: 101 }, (_, i) => +((i * T) / 100).toFixed(2));
const fig1 = chart({
  title: 'Where the rate is heading, at the paper’s three speeds', xLabel: 'Years', yLabel: 'Expected rate',
  series: THETAS.map((th, i) => ({ name: `θ = ${th}`, kind: 'line', x: TS, y: TS.map((t) => +ouMoments(R0, th, MU, SIG, t).mean.toFixed(5)), colour: ['var(--c-blog)', 'var(--c-tools)', 'var(--ink)'][i] })),
  xDomain: [0, 10], yDomain: [0.04, 0.16],
  hlines: [{ y: MU, text: 'long-run mean μ = 0.15' }],
  desc: 'The expected rate over ten years for the three reversion speeds. At theta = 0.4 it almost reaches the long-run mean of 0.15; at theta = 0.004 it has barely left its starting value of 0.05.',
  height: 290,
});

const fig2 = chart({
  title: 'Chance the modelled rate is below zero', xLabel: 'Years', yLabel: 'Probability',
  series: THETAS.map((th, i) => ({ name: `θ = ${th}`, kind: 'line', x: TS, y: TS.map((t) => +pNeg(th, t).toFixed(5)), colour: ['var(--c-blog)', 'var(--c-tools)', 'var(--ink)'][i] })),
  xDomain: [0, 10], yDomain: [0, 0.45],
  desc: 'The probability that the modelled rate has gone below zero, against time, for the three reversion speeds. It reaches 0.364 at theta = 0.004 and 0.004 at theta = 0.4 after ten years.',
  height: 290,
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'means', figure(fig1, `Figure 1. The exact expected rate μ + (r₀ − μ)e^(−θt) over the paper's own ten-year horizon, for its three reversion speeds, from the SDE simulator's closed form. θ = 0.4 covers 98 % of the gap to the long-run mean; θ = 0.04 covers 33 %; θ = 0.004 covers 3.9 %.`));
md = inject(md, 'negative', figure(fig2, `Figure 2. The chance that the modelled rate has fallen below zero, from the same closed form (the Vasicek rate is normally distributed at every time). After ten years it is 36.4 % at θ = 0.004, 26.4 % at θ = 0.04 and 0.40 % at θ = 0.4. This is an arithmetic property of the model at these inputs, not a statement about any real interest rate.`));
fs.writeFileSync(ART, md);

// ---- everything the article quotes ----
console.log('implied step dt = T/N =', DT);
console.log('theta | half-life | mean(10) | sd(10) | stationary sd | share of stationary var | P(r<0)');
for (const th of THETAS) {
  const m = ouMoments(R0, th, MU, SIG, T), sd = Math.sqrt(m.variance), ssd = SIG / Math.sqrt(2 * th);
  console.log(' ', th, (Math.LN2 / th).toFixed(2), m.mean.toFixed(6), sd.toFixed(6), ssd.toFixed(6), (m.variance / ssd ** 2).toFixed(4), (100 * Phi(-m.mean / sd)).toFixed(2) + ' %',
    '| share of the gap closed', ((m.mean - R0) / (MU - R0) * 100).toFixed(1) + ' %');
}
console.log('\nexact moments of Euler-Maruyama ON the paper grid (200 steps) against the exact SDE:');
for (const th of THETAS) {
  const a = 1 - th * DT, meanEM = MU + (R0 - MU) * a ** N, varEM = SIG * SIG * DT * (1 - a ** (2 * N)) / (1 - a * a), m = ouMoments(R0, th, MU, SIG, T);
  console.log('  theta', th, 'mean', meanEM.toFixed(8), 'vs', m.mean.toFixed(8), `(${((meanEM - m.mean) / m.mean * 100).toFixed(4)} %)`,
    '| sd', Math.sqrt(varEM).toFixed(8), 'vs', Math.sqrt(m.variance).toFixed(8), `(${((Math.sqrt(varEM) - Math.sqrt(m.variance)) / Math.sqrt(m.variance) * 100).toFixed(4)} %)`);
}
console.log('\nEuler-Maruyama and Milstein, 20000 paths, 200 steps:');
for (const th of THETAS) {
  const a = (t, x) => th * (MU - x), b = () => SIG;
  const se = simulate(a, b, R0, T, N, 20000, 'em', 11, 100), sm = simulate(a, b, R0, T, N, 20000, 'milstein', 11, 100);
  const le = se.X[se.X.length - 1], lm = sm.X[sm.X.length - 1];
  let worst = 0; for (let i = 0; i < le.length; i++) worst = Math.max(worst, Math.abs(le[i] - lm[i]));
  const q = meanVar(le), m = ouMoments(R0, th, MU, SIG, T), sem = Math.sqrt(q.variance / q.n);
  let neg = 0; for (const v of le) if (v < 0) neg++;
  console.log('  theta', th, 'MC mean', q.mean.toFixed(6), '+/-', sem.toFixed(6), '(exact', m.mean.toFixed(6) + ', z =', ((q.mean - m.mean) / sem).toFixed(2) + ')',
    '| MC sd', Math.sqrt(q.variance).toFixed(6), '| max |EM - Milstein| =', worst, '| MC share negative', (100 * neg / le.length).toFixed(2) + ' %');
}
console.log('\nFokker-Planck solver against the exact Gaussian at t = 10:');
for (const th of THETAS) {
  const fp = fokkerPlanck((t, x) => th * (MU - x), () => SIG, R0, 1e-4, -1.2, 1.5, 400, T, 20, 8);
  const last = fp.p[fp.p.length - 1], dm = densityMoments(fp.x, last), m = ouMoments(R0, th, MU, SIG, T);
  let worst = 0; for (let i = 0; i < fp.x.length; i++) worst = Math.max(worst, Math.abs(last[i] - normalPdf(fp.x[i], m.mean, m.variance)));
  console.log('  theta', th, 'FP mean', dm.mean.toFixed(6), 'sd', Math.sqrt(dm.variance).toFixed(6), '| exact', m.mean.toFixed(6), Math.sqrt(m.variance).toFixed(6),
    '| mass', fp.mass[fp.mass.length - 1].toFixed(6), '| largest density gap', worst.toFixed(4), 'against a peak of', Math.max(...last).toFixed(4));
}
console.log('\nfig1 bytes', fig1.length, 'fig2 bytes', fig2.length);
