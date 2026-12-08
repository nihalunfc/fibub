// Figures for src/blog/discoveries/electricity-simulations-gender-gap-two-way-anova-interaction.md
// Inputs: Ben Ouahi, M., Droui, M., Zghida, N. and Hida, E. (2025), SHS Web of Conferences 214, 01004,
// doi:10.1051/shsconf/202521401004 (CC BY 4.0): Table 1 (group sizes by sex), Tables 5, 6 and 7 (the six
// independent-samples t tests), Table 2 (the reliability table) and the means and SDs stated in the text.
// Maths: src/lib/sci/anova-calculator.ts (ANOVA calculator), src/lib/sci/reliability.ts (Reliability and
// agreement), src/lib/sci/power.ts and src/lib/sci/stats.ts (Sample size), src/lib/sci/hyptest.ts.
import { readFileSync, writeFileSync } from 'node:fs';
import { chart, figure, inject, COLOURS } from './svg.mjs';
import { twoWay, simpleEffectPairs } from '../../src/lib/sci/anova-calculator.ts';
import { cronbach } from '../../src/lib/sci/reliability.ts';
import { ncfUpper } from '../../src/lib/sci/power.ts';
import { fInv, tInv } from '../../src/lib/sci/stats.ts';
import { tP } from '../../src/lib/sci/hyptest.ts';

const file = new URL('../../src/blog/discoveries/electricity-simulations-gender-gap-two-way-anova-interaction.md', import.meta.url);
let md = readFileSync(file, 'utf8');

// ---------------------------------------------------------------- the paper's cells
// n, mean, SD for each of the four cells, for each of the three outcomes.
const CELLS = {
  'pre-test': [['Control', 'Girls', 31, 11.43, 2.38], ['Control', 'Boys', 34, 9.53, 3.09], ['Simulations', 'Girls', 33, 11.27, 2.17], ['Simulations', 'Boys', 29, 9.89, 3.01]],
  'post-test': [['Control', 'Girls', 31, 11.68, 2.28], ['Control', 'Boys', 34, 10.34, 2.94], ['Simulations', 'Girls', 33, 13.03, 2.98], ['Simulations', 'Boys', 29, 12.14, 3.26]],
  motivation: [['Control', 'Girls', 31, 36.09, 3.07], ['Control', 'Boys', 34, 36.79, 3.15], ['Simulations', 'Girls', 33, 48.60, 4.08], ['Simulations', 'Boys', 29, 48.58, 3.90]],
};
// The six t tests the paper prints: label, girls cell, boys cell, printed t, printed df.
const TTESTS = [
  ['Control, pre-test', 'pre-test', 0, 1, 2.760, 63],
  ['Control, post-test', 'post-test', 0, 1, 2.044, 63],
  ['Simulations, pre-test', 'pre-test', 2, 3, 2.080, 60],
  ['Simulations, post-test', 'post-test', 2, 3, 1.125, 60],
  ['Control, motivation', 'motivation', 0, 1, -0.902, 63],
  ['Simulations, motivation', 'motivation', 2, 3, 0.019, 60],
];

// A cell of n equally spaced values whose mean and sample SD are exactly the printed ones.
const sdU = (n) => { const b = (n - 1) / 2; let s = 0; for (let i = 0; i < n; i++) s += (i - b) ** 2; return Math.sqrt(s / (n - 1)); };
const cellValues = (n, m, s, dp = 12) => { const st = +(s / sdU(n)).toFixed(dp), f = +(m - (st * (n - 1)) / 2).toFixed(dp); return Array.from({ length: n }, (_, i) => f + st * i); };
const obsOf = (cells) => cells.flatMap(([a, b, n, m, s]) => cellValues(n, m, s).map((y) => ({ a, b, y })));

console.log('--- the four cells rebuilt to the printed mean and SD exactly ---');
for (const [a, b, n, m, s] of CELLS['post-test']) {
  const v = cellValues(n, m, s), mm = v.reduce((t, x) => t + x, 0) / n;
  const ss = Math.sqrt(v.reduce((t, x) => t + (x - mm) ** 2, 0) / (n - 1));
  console.log(`  ${a} ${b}: n=${n} mean=${mm.toFixed(10)} sd=${ss.toFixed(10)} (printed ${m}, ${s})`);
}

// ---------------------------------------------------------------- 1. the six t tests
const pooledT = (n1, m1, s1, n2, m2, s2) => {
  const sp2 = ((n1 - 1) * s1 * s1 + (n2 - 1) * s2 * s2) / (n1 + n2 - 2);
  return { t: (m1 - m2) / Math.sqrt(sp2 * (1 / n1 + 1 / n2)), df: n1 + n2 - 2 };
};
const welchT = (n1, m1, s1, n2, m2, s2) => (m1 - m2) / Math.sqrt((s1 * s1) / n1 + (s2 * s2) / n2);
console.log('\n--- the six independent-samples t tests, recomputed from the printed means, SDs and group sizes ---');
const tRows = TTESTS.map(([lab, out, gi, bi, tp, dfp]) => {
  const g = CELLS[out][gi], b = CELLS[out][bi];
  const p = pooledT(g[2], g[3], g[4], b[2], b[3], b[4]);
  const w = welchT(g[2], g[3], g[4], b[2], b[3], b[4]);
  console.log(`  ${lab.padEnd(24)} printed t=${String(tp).padStart(7)} df=${dfp}  pooled t=${p.t.toFixed(4)} df=${p.df}  Welch t=${w.toFixed(4)}  gap=${(p.t - tp).toFixed(4)}`);
  return { lab, printed: tp, pooled: p.t, welch: w, df: p.df, ok: p.df === dfp };
});
console.log(`  degrees of freedom agree in all six rows: ${tRows.every((r) => r.ok)}`);
console.log(`  largest gap between printed and recomputed t: ${Math.max(...tRows.map((r) => Math.abs(r.pooled - r.printed))).toFixed(4)}`);

// ---------------------------------------------------------------- 2. the 2 x 2 ANOVA the paper never runs
const anovas = {};
console.log('\n--- two-way ANOVA (method x gender), Type III, on the rebuilt cells ---');
for (const [name, cells] of Object.entries(CELLS)) {
  const r = twoWay(obsOf(cells), 'III', 'Method', 'Gender');
  const sseClosed = cells.reduce((t, [, , n, , s]) => t + (n - 1) * s * s, 0);
  const inter = (cells[2][3] - cells[3][3]) - (cells[0][3] - cells[1][3]);
  const se = Math.sqrt(r.error.ms * cells.reduce((t, c) => t + 1 / c[2], 0));
  const crit = tInv(0.975, r.error.df);
  anovas[name] = { r, inter, se, lo: inter - crit * se, hi: inter + crit * se };
  console.log(`  ${name}: N=${r.n}, MSE=${r.error.ms.toFixed(5)} on ${r.error.df} df (closed form Sum (n-1)s^2 = ${sseClosed.toFixed(5)})`);
  r.rows.forEach((x) => console.log(`    ${x.source.padEnd(16)} SS=${x.ss.toFixed(4)} F=${x.F.toFixed(4)} p=${x.p.toFixed(5)} partial eta2=${x.peta2.toFixed(5)}`));
  console.log(`    change in the gender gap = ${inter.toFixed(4)} marks, SE ${se.toFixed(4)}, 95 % CI ${anovas[name].lo.toFixed(3)} to ${anovas[name].hi.toFixed(3)}, t = ${(inter / se).toFixed(4)}`);
  simpleEffectPairs(r, 'b', 'bonferroni').forEach((p) => console.log(`    girls - boys inside ${String(p.by).padEnd(12)} = ${p.diff.toFixed(3)}, pooled-error t = ${p.t.toFixed(4)}, p = ${p.p.toFixed(5)}`));
}

// ---------------------------------------------------------------- 3. what the design could have seen
const MSE = anovas['post-test'].r.error.ms;
const powerOf = (nc, delta) => ncfUpper(fInv(0.95, 1, 4 * nc - 4), 1, 4 * nc - 4, (delta * delta) / ((4 * MSE) / nc));
const detectable = (nc) => { let lo = 0, hi = 30; for (let i = 0; i < 120; i++) { const m = (lo + hi) / 2; if (powerOf(nc, m) < 0.8) lo = m; else hi = m; } return (lo + hi) / 2; };
const nFor = (delta) => { let lo = 3, hi = 50000; for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (powerOf(m, delta) < 0.8) lo = m; else hi = m; } return Math.ceil((lo + hi) / 2); };
const NC = 127 / 4;
const observed = Math.abs(anovas['post-test'].inter);
console.log('\n--- what a 2 x 2 design of this size can see (alpha = 0.05, power = 0.80) ---');
console.log(`  at the study's own average cell size (${NC.toFixed(2)}): smallest detectable change in the gap = ${detectable(NC).toFixed(4)} marks`);
console.log(`  power to detect the observed ${observed.toFixed(2)} marks at that size = ${(100 * powerOf(NC, observed)).toFixed(2)} %`);
console.log(`  cells needed to detect ${observed.toFixed(2)} marks = ${nFor(observed)} per cell (${4 * nFor(observed)} students)`);
for (const d of [1, 1.5, 2, 2.89]) console.log(`  power at this size for a gap change of ${d} marks: ${(100 * powerOf(NC, d)).toFixed(2)} %`);

// ---------------------------------------------------------------- 4. the reliability table rebuilt
// Table 2 prints, for three components: scale mean if deleted, scale variance if deleted, corrected
// item-total correlation and alpha if deleted, plus a header alpha of .878 over 12 items.
const SMEAN = [28.3429, 28.7714, 25.6286], SVAR = [52.703, 37.417, 35.240], ITC = [0.688, 0.749, 0.845], AID = [0.876, 0.812, 0.709];
const scaleMean = (SMEAN[0] + SMEAN[1] + SMEAN[2]) / 2;
console.log('\n--- Table 2: what the three rows imply ---');
console.log(`  scale mean = ${scaleMean.toFixed(6)}; times 35 respondents = ${(scaleMean * 35).toFixed(4)}`);
SMEAN.forEach((x, i) => console.log(`  row ${i + 1}: component mean = ${(scaleMean - x).toFixed(6)}, total over 35 respondents = ${((scaleMean - x) * 35).toFixed(4)}`));
// alpha-if-deleted of a 2-item scale fixes the sum of the two remaining variances, so every variance
// and covariance follows: v_i + v_j = V_k (1 - alpha_k / 2) and c_ij = (V_k - (v_i + v_j)) / 2.
const pair = AID.map((a, k) => SVAR[k] * (1 - a / 2));
const cov = AID.map((a, k) => (SVAR[k] - pair[k]) / 2);
const totalVar = (pair[0] + pair[1] + pair[2]) / 2;
const v = [totalVar - pair[0], totalVar - pair[1], totalVar - pair[2]];
const C = [[v[0], cov[2], cov[1]], [cov[2], v[1], cov[0]], [cov[1], cov[0], v[2]]];
const scaleVar = totalVar + 2 * (cov[0] + cov[1] + cov[2]);
console.log(`  component variances ${v.map((x) => x.toFixed(4)).join(', ')}; covariances ${[C[0][1], C[0][2], C[1][2]].map((x) => x.toFixed(4)).join(', ')}`);
console.log(`  whole-scale variance = ${scaleVar.toFixed(4)}; alpha over the three components = ${(1.5 * (1 - totalVar / scaleVar)).toFixed(6)}`);
// Rebuild 35 respondents with exactly these means and this covariance, then let the tool read it back.
const NR = 35, means = SMEAN.map((x) => scaleMean - x);
const L = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
for (let i = 0; i < 3; i++) for (let j = 0; j <= i; j++) { let s = C[i][j]; for (let k = 0; k < j; k++) s -= L[i][k] * L[j][k]; L[i][j] = i === j ? Math.sqrt(s) : s / L[j][j]; }
const Z = [];
for (let j = 0; j < 3; j++) {
  let w = Array.from({ length: NR }, (_, i) => Math.sin(1 + (i + 1) * (j + 1) * 0.7) + (j === 0 ? i * 0.013 : 0));
  const m0 = w.reduce((a, b) => a + b, 0) / NR; w = w.map((x) => x - m0);
  for (const u of Z) { const d = w.reduce((a, x, i) => a + x * u[i], 0) / u.reduce((a, x) => a + x * x, 0); w = w.map((x, i) => x - d * u[i]); }
  const nm = Math.sqrt(w.reduce((a, x) => a + x * x, 0) / (NR - 1)); Z.push(w.map((x) => x / nm));
}
const X = Array.from({ length: NR }, (_, i) => [0, 1, 2].map((j) => means[j] + [0, 1, 2].reduce((s, k) => s + L[j][k] * Z[k][i], 0)));
const rel = cronbach(X);
console.log(`  Reliability and agreement on the rebuild: alpha = ${rel.alpha.toFixed(6)} (95 % CI ${rel.ci[0].toFixed(4)} to ${rel.ci[1].toFixed(4)}), n = ${rel.n}, k = ${rel.k}`);
rel.items.forEach((it, i) => console.log(`    component ${i + 1}: mean ${it.mean.toFixed(4)}, SD ${it.sd.toFixed(4)}, item-rest r ${it.itemRest.toFixed(4)} (printed ${ITC[i]}), alpha if deleted ${it.alphaIfDeleted.toFixed(4)} (printed ${AID[i]})`));

// ---------------------------------------------------------------- Figure 1: the interaction plot
{
  const cells = CELLS['post-test'];
  const se = cells.map(([, , n, , s]) => s / Math.sqrt(n));
  const girls = [cells[0][3], cells[2][3]], boys = [cells[1][3], cells[3][3]];
  const svg = chart({
    title: 'Post-test marks: the four cells of a 2 x 2 design',
    xLabel: 'Lesson', yLabel: 'Post-test mark (out of 20)',
    xDomain: [-0.35, 1.35], yDomain: [9, 14.6], xTicks: [0, 1],
    xFmt: (t) => (t === 0 ? 'Control' : 'Simulations'), yTicks: [9, 10, 11, 12, 13, 14],
    series: [
      { name: 'Girls', x: [0, 1], y: girls, colour: COLOURS[0] },
      { name: 'Girls', x: [0, 1], y: girls, kind: 'dots', size: 4.5, colour: COLOURS[0], errors: [se[0], se[2]], noLegend: true },
      { name: 'Boys', x: [0, 1], y: boys, colour: COLOURS[1] },
      { name: 'Boys', x: [0, 1], y: boys, kind: 'dots', size: 4.5, colour: COLOURS[1], errors: [se[1], se[3]], noLegend: true },
    ],
    desc: 'Two lines, girls above boys, both rising from the control lesson to the simulations lesson by about the same amount, so the two lines are nearly parallel.',
  });
  md = inject(md, 'interaction', figure(svg, `Figure 1. The interaction plot the paper does not draw. Girls and boys both score higher after the simulations lesson, and the gap between them narrows by ${observed.toFixed(2)} marks out of a gap of ${(cells[0][3] - cells[1][3]).toFixed(2)}. Bars are one standard error of each cell mean. Lines that look parallel are what a near-zero interaction looks like: the two-way ANOVA on these four cells gives F = ${anovas['post-test'].r.rows[2].F.toFixed(2)} for the interaction.`));
}

// ---------------------------------------------------------------- Figure 2: printed vs recomputed t
{
  const lo = -1.4, hi = 3.2;
  const svg = chart({
    title: 'The six printed t statistics, recomputed from the cells',
    xLabel: 'Printed t', yLabel: 'Recomputed t (pooled variance)',
    xDomain: [lo, hi], yDomain: [lo, hi],
    series: [
      { x: [lo, hi], y: [lo, hi], colour: 'var(--muted)', dash: '4 4', noLegend: true },
      { name: 'Pooled variance', x: tRows.map((r) => r.printed), y: tRows.map((r) => r.pooled), kind: 'dots', size: 5, colour: COLOURS[0] },
      { name: 'Welch', x: tRows.map((r) => r.printed), y: tRows.map((r) => r.welch), kind: 'dots', size: 3, colour: COLOURS[2] },
    ],
    desc: 'Six dots lie on the dashed one-to-one line, showing that every printed t statistic is reproduced by the means, standard deviations and group sizes the paper states.',
  });
  md = inject(md, 'tcheck', figure(svg, `Figure 2. Each of the six independent-samples t tests in the paper's Tables 5, 6 and 7, recomputed from the group sizes, means and standard deviations it states. Every one lands on the one-to-one line (largest gap ${Math.max(...tRows.map((r) => Math.abs(r.pooled - r.printed))).toFixed(3)}), and all six degrees of freedom match. The equal-variance version fits slightly better than Welch's, which is what the paper says it used.`));
}

// ---------------------------------------------------------------- Figure 3: detectable change in the gap
{
  const ns = Array.from({ length: 120 }, (_, i) => 8 + i * 12);
  const svg = chart({
    title: 'How big a change in the gender gap this design could see',
    xLabel: 'Students per cell', yLabel: 'Smallest detectable change (marks)',
    series: [{ x: ns, y: ns.map(detectable), colour: COLOURS[0], noLegend: true }],
    hlines: [{ y: observed, text: `observed ${observed.toFixed(2)} marks` }],
    vlines: [{ x: NC, text: `this study: ${NC.toFixed(1)} per cell`, dy: 0 }, { x: nFor(observed), text: `${nFor(observed)} per cell`, dy: 18 }],
    yDomain: [0, 5],
    desc: 'A falling curve: with about 32 students per cell the smallest change in the gender gap the design can detect is nearly three marks, while the change actually seen was under half a mark; the curve reaches that value only beyond a thousand students per cell.',
  });
  md = inject(md, 'power', figure(svg, `Figure 3. The smallest change in the gender gap a 2 x 2 design can detect at 80 % power and the 5 % level, given the pooled within-cell variance of the paper's post-test marks (mean square ${MSE.toFixed(2)}). At the study's own cell sizes that floor is ${detectable(NC).toFixed(2)} marks. The change it reports is ${observed.toFixed(2)} marks, which would need about ${nFor(observed).toLocaleString('en-GB')} students per cell.`));
}

writeFileSync(file, md);
console.log('\nwritten:', file.pathname);
