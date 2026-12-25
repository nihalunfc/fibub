// Figures for src/blog/discoveries/paired-pre-post-pooling-hides-opposite-group-changes-bayes-factor.md
// Every number comes from src/lib/sci/bayesian-t-test.ts (the Bayesian t-test tool's maths) applied to the t values,
// sample sizes and summary statistics printed in the paper.
import { readFileSync, writeFileSync } from 'node:fs';
import { setup, bf10, posterior, robustness, evidence, fmtBF } from '../../src/lib/sci/bayesian-t-test.ts';
import { chart, figure, inject } from './svg.mjs';

// Table 1 of the paper: aspect, t, mean difference, SD, SE, CI low, CI high, and the Time x Group F from the text.
export const ROWS = [
  { name: 'Prof. value', t: -2.909, md: -0.54690, sd: 1.87996, se: 0.18800, lo: -0.91992, hi: -0.17388, F: 5.04, chg: [1.03, 0.07] },
  { name: 'Authority', t: -3.561, md: -0.60350, sd: 1.69498, se: 0.16950, lo: -0.93982, hi: -0.26718, F: 5.41, chg: [1.06, 0.17] },
  { name: 'Support', t: -2.637, md: -0.48630, sd: 1.84446, se: 0.18445, lo: -0.85228, hi: -0.12032, F: 5.80, chg: [0.91, 0.06] },
  { name: 'Anxiety', t: 0.068, md: 0.01200, sd: 1.75485, se: 0.17549, lo: -0.33620, hi: 0.36020, F: 10.32, chg: [-0.63, 0.59] },
];
const N = 100, HALF = 50;
const lg = (v) => Math.log10(v);
const tenth = (t) => { const v = Math.pow(10, t); return v >= 1 ? String(+v.toPrecision(3)) : String(+v.toPrecision(2)); };

// ---- figure 1: BF10 against t for a paired test with 100 people ----
const ts = Array.from({ length: 81 }, (_, i) => (i * 4) / 80);
const curve = ts.map((t) => lg(bf10(t, N, N - 1)));
const T05 = 1.9842169515; // the 97.5th percentile of t(99)
const fig1 = chart({
  title: 'What a t value is worth, paired, 100 people',
  xLabel: 'Size of the t value',
  yLabel: 'Bayes factor BF10',
  width: 560, height: 310,
  xDomain: [0, 4], yDomain: [lg(0.08), lg(60)],
  yTicks: [0.1, 0.3, 1, 3, 10, 30].map(lg), yFmt: tenth,
  hlines: [{ y: lg(3), text: 'BF10 = 3' }, { y: lg(1 / 3), text: 'BF01 = 3' }],
  vlines: [{ x: T05, text: 'p = .05', dy: 150 }],
  series: [
    { name: 'BF10', x: ts, y: curve, kind: 'line' },
    { name: 'Four rows', x: ROWS.map((r) => Math.abs(r.t)), y: ROWS.map((r) => lg(bf10(r.t, N, N - 1))), kind: 'dots', size: 4.5 },
  ],
  desc: 'The Bayes factor rises steeply with the size of the t value. At the p = 0.05 boundary it is 0.73, below 1; it passes 3 only at t = 2.65. The four published rows sit at 0.11, 2.92, 5.78 and 37.1.',
});

// ---- figure 2: prior and posterior of the standardised effect for the anxiety row ----
const sA = setup(ROWS[3].t, 'paired', N), pA = posterior(sA, Math.SQRT1_2, 0.95, 121);
const fig2 = chart({
  title: 'Anxiety: prior and posterior of the effect size',
  xLabel: 'Standardised effect size delta',
  yLabel: 'Density',
  width: 560, height: 300,
  xDomain: [Math.min(...pA.grid), Math.max(...pA.grid)],
  series: [
    { name: 'Posterior', x: pA.grid, y: pA.post, kind: 'line' },
    { name: 'Prior', x: pA.grid, y: pA.prior, kind: 'line', dash: '5 4' },
    { name: '95 % ends', x: [pA.lo, pA.hi], y: [0, 0], kind: 'dots', size: 4.5, noLegend: true },
  ],
  desc: 'The posterior of the standardised effect for the pooled anxiety test is a narrow peak at zero, far narrower than the Cauchy prior, with a 95 per cent credible interval from -0.19 to 0.20.',
});

// ---- figure 3: robustness over the prior scale ----
const rbA = robustness(sA, 'two', 0.1, 2, 25);
const sI = setup(Math.sqrt(ROWS[3].F), 'two', HALF, HALF);
const rbI = robustness(sI, 'two', 0.1, 2, 25);
const fig3 = chart({
  title: 'How the two answers depend on the prior',
  xLabel: 'Cauchy prior scale r',
  yLabel: 'Bayes factor BF10',
  width: 560, height: 310,
  xDomain: [0.1, 2], yDomain: [lg(0.03), lg(40)],
  yTicks: [0.03, 0.1, 0.3, 1, 3, 10, 30].map(lg), yFmt: tenth,
  hlines: [{ y: 0, text: 'no evidence either way' }],
  series: [
    { name: 'Group contrast', x: rbI.rs, y: rbI.bf.map(lg), kind: 'line' },
    { name: 'Pooled test', x: rbA.rs, y: rbA.bf.map(lg), kind: 'line' },
  ],
  desc: 'The pooled anxiety test favours the null across the whole range of prior widths, from 1.9 to 25 times. The between-group contrast favours an effect across the whole range, peaking near 18.5.',
});

const file = new URL('../../src/blog/discoveries/paired-pre-post-pooling-hides-opposite-group-changes-bayes-factor.md', import.meta.url);
let md = readFileSync(file, 'utf8');
md = inject(md, 'bfcurve', figure(fig1, `Figure 1. The JZS Bayes factor against the size of the t value, for a paired test on 100 people at the default prior scale. The four marked points are the paper's own rows. At exactly p = 0.05 the Bayes factor is 0.73, so the data there slightly favour no effect; it reaches 3 only at t = 2.65.`));
md = inject(md, 'post', figure(fig2, `Figure 2. The anxiety row's effect size, prior against posterior. The dashed Cauchy prior is what the test compares the null with; the solid posterior is what the data leave. Its 95 per cent credible interval runs from ${pA.lo.toFixed(3)} to ${pA.hi.toFixed(3)}, which is the pooled change pinned to zero.`));
md = inject(md, 'robust', figure(fig3, `Figure 3. Robustness: the Bayes factor against the width of the prior on the effect size. The lower curve is the pooled paired test for anxiety (always below 1, so always for the null); the upper curve is the between-group contrast implied by the paper's own Time x Group F (always above 10, so always for an effect). Both conclusions hold across the range; they are answers to different questions.`));
writeFileSync(file, md);

for (const r of ROWS) {
  const s = setup(r.t, 'paired', N), b = bf10(r.t, s.N, s.df);
  const mult = (r.hi - r.lo) / 2 / r.se;
  console.log(r.name.padEnd(12), 'SE calc', (r.sd / 10).toFixed(5), 't calc', (r.md / r.se).toFixed(4), 'CI mult', mult.toFixed(5),
    '| BF10', fmtBF(b), evidence(b).label, '| pooled MD from group means', (-(r.chg[0] + r.chg[1]) / 2).toFixed(4), 'printed', r.md);
}
console.log('BF10 at p=.05 boundary', bf10(T05, N, N - 1).toFixed(4));
console.log('anxiety posterior median', pA.median.toFixed(4), 'CI', pA.lo.toFixed(4), pA.hi.toFixed(4), 'bf10 via posterior', pA.bf10.toFixed(4));
console.log('interaction BF10 from F=10.32', fmtBF(bf10(sI.t, sI.N, sI.df)), '| robustness range', fmtBF(Math.min(...rbI.bf)), 'to', fmtBF(Math.max(...rbI.bf)));
console.log('pooled anxiety BF01 range', (1 / Math.max(...rbA.bf)).toFixed(2), 'to', (1 / Math.min(...rbA.bf)).toFixed(2));
console.log('figures written');
