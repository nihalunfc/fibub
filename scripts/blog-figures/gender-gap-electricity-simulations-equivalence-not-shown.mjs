// Figures for src/blog/discoveries/gender-gap-electricity-simulations-equivalence-not-shown.md
// All numbers come from src/lib/sci/equivalence-test.ts (the Equivalence test tool's maths) applied to the summary
// statistics printed in the paper. Nothing is hand-typed from a curve.
import { readFileSync, writeFileSync } from 'node:fs';
import { equivalence, smallestEquivalentBound } from '../../src/lib/sci/equivalence-test.ts';
import { chart, figure, inject } from './svg.mjs';

// label, girls n/mean/sd, boys n/mean/sd, the paper's printed t
export const CELLS = [
  { label: 'Control pre', s: { n1: 31, m1: 11.43, s1: 2.38, n2: 34, m2: 9.53, s2: 3.09 }, t: 2.760, df: 63 },
  { label: 'Control post', s: { n1: 31, m1: 11.68, s1: 2.28, n2: 34, m2: 10.34, s2: 2.94 }, t: 2.044, df: 63 },
  { label: 'Sim pre', s: { n1: 33, m1: 11.27, s1: 2.17, n2: 29, m2: 9.89, s2: 3.01 }, t: 2.080, df: 60 },
  { label: 'Sim post', s: { n1: 33, m1: 13.03, s1: 2.98, n2: 29, m2: 12.14, s2: 3.26 }, t: 1.125, df: 60 },
  { label: 'Control motiv', s: { n1: 31, m1: 36.09, s1: 3.07, n2: 34, m2: 36.79, s2: 3.15 }, t: -0.902, df: 63 },
  { label: 'Sim motiv', s: { n1: 33, m1: 48.60, s1: 4.08, n2: 29, m2: 48.58, s2: 3.90 }, t: 0.019, df: 60 },
];
export const run = (s, margin) => equivalence({ design: 'two', welch: false, summary: s, lower: -margin, upper: margin, boundsIn: 'd' });

const fits = CELLS.map((c) => run(c.s, 0.5));

// ---- figure 1: printed t against recomputed t ----
const tp = CELLS.map((c) => c.t), tc = fits.map((f) => f.tTwo);
const lo = -1.2, hi = 3.2;
const fig1 = chart({
  title: 'The published t values reproduce from the published means',
  xLabel: "Paper's printed t",
  yLabel: 'Recomputed t (pooled)',
  width: 560, height: 300,
  xDomain: [lo, hi], yDomain: [lo, hi],
  series: [
    { name: 'Equality', x: [lo, hi], y: [lo, hi], kind: 'line', dash: '5 4' },
    { name: 'Six tests', x: tp, y: tc, kind: 'dots', size: 4.5 },
  ],
  desc: 'All six recomputed t values lie on the line of equality with the printed ones, the largest departure being 0.008.',
});

// ---- figure 2: TOST p-value against the margin, for the three non-significant tests ----
const grid = Array.from({ length: 56 }, (_, i) => 0.1 + i * 0.02);
const nulls = [3, 4, 5].map((i) => ({ c: CELLS[i], y: grid.map((m) => run(CELLS[i].s, m).p) }));
const fig2 = chart({
  title: 'How wide a margin each null result needs',
  xLabel: "Equivalence margin (Cohen's d)",
  yLabel: 'TOST p-value',
  width: 560, height: 310,
  xDomain: [0.1, 1.2], yDomain: [0, 0.55],
  yTicks: [0, 0.05, 0.1, 0.2, 0.3, 0.4, 0.5],
  hlines: [{ y: 0.05, text: 'p = 0.05' }],
  series: nulls.map((n) => ({ name: n.c.label, x: grid, y: n.y, kind: 'line' })),
  desc: 'The TOST p-value falls as the margin widens. Each curve crosses 0.05 at the smallest margin that comparison can support: about 0.43 for simulation motivation, 0.64 for control motivation and 0.71 for the simulation post-test.',
});

// ---- figure 3: effect size with its 90 % interval, in standard deviations ----
const x = CELLS.map((_, i) => i + 1);
const d = fits.map((f) => f.d);
const err = fits.map((f) => (f.ciHi - f.ciLo) / 2 / f.sdRef);
const fig3 = chart({
  title: 'Each comparison against a ±0.5 margin',
  xLabel: 'Comparison',
  yLabel: "Difference (Cohen's d), 90 % interval",
  width: 560, height: 320,
  xDomain: [0.6, 6.4], yDomain: [-0.9, 1.3],
  xTicks: x, xFmt: (t) => ['C pre', 'C post', 'S pre', 'S post', 'C motiv', 'S motiv'][t - 1] ?? '',
  yTicks: [-0.75, -0.5, -0.25, 0, 0.25, 0.5, 0.75, 1, 1.25],
  hlines: [{ y: 0.5, text: 'margin +0.5' }, { y: -0.5, text: 'margin −0.5' }, { y: 0 }],
  series: [{ name: 'd with 90 % CI', x, y: d, kind: 'dots', size: 4.5, errors: err }],
  desc: 'Effect sizes with their 90 per cent intervals in standard deviations. Only the last comparison, motivation in the simulation arm, has its whole interval inside the margin.',
});

// ---- the reliability table solved (Newton), reported on the console only ----
export function solveReliability() {
  const V = [52.703, 37.417, 35.240], R = [0.688, 0.749, 0.845];
  const F = ([s1, s2, s3, a, b, c]) => [s2 + s3 + 2 * c - V[0], s1 + s3 + 2 * b - V[1], s1 + s2 + 2 * a - V[2],
    (a + b) / Math.sqrt(s1 * V[0]) - R[0], (a + c) / Math.sqrt(s2 * V[1]) - R[1], (b + c) / Math.sqrt(s3 * V[2]) - R[2]];
  let x = [20, 20, 20, 8, 8, 8];
  for (let it = 0; it < 300; it++) {
    const f = F(x), hh = 1e-7, cols = [];
    for (let j = 0; j < 6; j++) { const xp = x.slice(); xp[j] += hh; const fp = F(xp); cols.push(fp.map((v, i) => (v - f[i]) / hh)); }
    const M = Array.from({ length: 6 }, (_, i) => [...Array.from({ length: 6 }, (_, j) => cols[j][i]), -f[i]]);
    for (let c = 0; c < 6; c++) {
      let p = c; for (let r = c + 1; r < 6; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
      [M[c], M[p]] = [M[p], M[c]];
      for (let r = 0; r < 6; r++) { if (r === c) continue; const k = M[r][c] / M[c][c]; for (let j = c; j < 7; j++) M[r][j] -= k * M[c][j]; }
    }
    const dx = M.map((r, i) => r[6] / r[i]);
    x = x.map((v, i) => v + dx[i]);
    if (Math.max(...dx.map(Math.abs)) < 1e-13) break;
  }
  const [s1, s2, s3, a, b, c] = x, Ss = s1 + s2 + s3, VT = Ss + 2 * (a + b + c);
  const alphaIfDeleted = [[s2, s3], [s1, s3], [s1, s2]].map((pair, i) => 2 * (1 - (pair[0] + pair[1]) / V[i]));
  return { s: [s1, s2, s3], cov: [a, b, c], VT, alpha3: 1.5 * (1 - Ss / VT), alphaIfDeleted };
}

const file = new URL('../../src/blog/discoveries/gender-gap-electricity-simulations-equivalence-not-shown.md', import.meta.url);
let md = readFileSync(file, 'utf8');
md = inject(md, 'tcheck', figure(fig1, `Figure 1. The six printed t values against the ones the Equivalence test tool recomputes from the published group means, standard deviations and sizes, using the pooled-variance option. The dashed line is equality; the largest departure is 0.008, the rounding of two-decimal means.`));
md = inject(md, 'tost', figure(fig2, `Figure 2. The two one-sided tests' p-value as the equivalence margin widens, for the paper's three non-significant comparisons. A margin of half a standard deviation only works for motivation in the simulation arm; the other two need 0.64 and 0.71.`));
md = inject(md, 'forest', figure(fig3, `Figure 3. Each of the six comparisons as a standardised difference with its 90 per cent interval, against the ±0.5 margin. Equivalence is shown exactly when the whole interval lies between the dashed lines, which happens once.`));
writeFileSync(file, md);

fits.forEach((f, i) => console.log(CELLS[i].label.padEnd(14), 'd', f.d.toFixed(4), 't', f.tTwo.toFixed(4), '(paper', CELLS[i].t + ')', 'df', f.df, 'TOST p', f.p.toFixed(4), f.equivalent ? 'EQUIV' : '-', 'smallest d', (smallestEquivalentBound(f) / f.sdRef).toFixed(4)));
const rel = solveReliability();
console.log('reliability: variances', rel.s.map((v) => v.toFixed(4)).join(' '), 'covariances', rel.cov.map((v) => v.toFixed(4)).join(' '));
console.log('reliability: alpha over 3 components', rel.alpha3.toFixed(4), 'alpha if deleted', rel.alphaIfDeleted.map((v) => v.toFixed(4)).join(' '));
console.log('figures written');
