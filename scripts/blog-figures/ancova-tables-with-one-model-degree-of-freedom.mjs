// Figures for src/blog/discoveries/ancova-tables-with-one-model-degree-of-freedom.md, made with the maths of the
// ANCOVA calculator (src/lib/sci/ancova-calculator.ts) and the one-way ANOVA of the Hypothesis tests tool
// (src/lib/sci/hyptest.ts: anova).
// Run: node scripts/blog-figures/ancova-tables-with-one-model-degree-of-freedom.mjs
import fs from 'node:fs';
import { ancova } from '../../src/lib/sci/ancova-calculator.ts';
import { anova } from '../../src/lib/sci/hyptest.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/ancova-tables-with-one-model-degree-of-freedom.md', import.meta.url);

// Printed in the Results of Anietimfon, Zakariya, Idris and Falalu (2026), Frontiers in Education 11: 1747651,
// doi:10.3389/feduc.2026.1747651 (CC BY). Group descriptives, and the two "ANCOVA" tables.
const G = [
  { name: 'Experimental', n: 183, xm: 12.77, xs: 3.58, ym: 22.26, ys: 5.35 },
  { name: 'Control', n: 199, xm: 13.38, xs: 4.02, ym: 12.99, ys: 4.54 },
];
const GEN = [{ name: 'male', n: 84, ym: 22.36, ys: 5.17 }, { name: 'female', n: 99, ym: 22.17, ys: 5.53 }];
const T1 = { ss: 2409657.513, ssE: 1767313.886, dfE: 380, ct: 4176971.399, total: 4176971.399, intercept: 4227.353, F: 518.114, eta: 0.577 };
const T2 = { ss: 956.096, ssE: 1083000.551, dfE: 181, ct: 1083956.647, total: 2339249.435, intercept: 1252525.542, F: 0.160, eta: 0.001 };

// A deterministic pair of vectors of length n with mean 0, sample SD 1 and zero correlation, so a reconstructed
// group has exactly the printed mean, the printed SD and a chosen within-group correlation.
function basis(n) {
  const ctr = (v) => { const m = v.reduce((s, x) => s + x, 0) / v.length; return v.map((x) => x - m); };
  const dot = (u, v) => u.reduce((s, x, i) => s + x * v[i], 0);
  const sd = (v) => Math.sqrt(dot(v, v) / (v.length - 1));
  let z = ctr(Array.from({ length: n }, (_, i) => Math.cos(((i + 0.5) * Math.PI) / n)));
  let w = ctr(Array.from({ length: n }, (_, i) => Math.sin((2 * (i + 0.5) * Math.PI) / n)));
  w = w.map((x, i) => x - (dot(w, z) / dot(z, z)) * z[i]);
  return [z.map((x) => x / sd(z)), w.map((x) => x / sd(w))];
}
function groupFit(r) {
  const g = [], x = [], y = [];
  for (const q of G) { const [z, w] = basis(q.n);
    for (let i = 0; i < q.n; i++) { g.push(q.name); x.push(q.xm + q.xs * z[i]); y.push(q.ym + q.ys * (r * z[i] + Math.sqrt(1 - r * r) * w[i])); } }
  return ancova(g, y, [x], ['pretest'], 'III', 'Group');
}
function genderFit(r) { // pretest mean and SD taken as the arm's own 12.77 and 3.58 in both sexes: OUR assumption
  const g = [], x = [], y = [];
  for (const q of GEN) { const [z, w] = basis(q.n);
    for (let i = 0; i < q.n; i++) { g.push(q.name); x.push(12.77 + 3.58 * z[i]); y.push(q.ym + q.ys * (r * z[i] + Math.sqrt(1 - r * r) * w[i])); } }
  return ancova(g, y, [x], ['pretest'], 'III', 'Gender');
}
const solve = (fit, target) => { let lo = 0, hi = 0.995; for (let i = 0; i < 70; i++) { const m = (lo + hi) / 2; fit(m).rows[0].F < target ? (lo = m) : (hi = m); } return (lo + hi) / 2; };

// ---- the printed tables' own arithmetic ----
console.log('Table 1: F from MS', (T1.ss / (T1.ssE / T1.dfE)).toFixed(3), ' partial eta2', (T1.ss / (T1.ss + T1.ssE)).toFixed(5),
  ' group+error', (T1.ss + T1.ssE).toFixed(3), ' corrected total', T1.ct, ' total minus corrected', (T1.total - T1.ct).toFixed(3));
console.log('Table 2: F from MS', (T2.ss / (T2.ssE / T2.dfE)).toFixed(4), ' partial eta2', (T2.ss / (T2.ss + T2.ssE)).toExponential(4),
  ' total minus corrected', (T2.total - T2.ct).toFixed(3), '-> grand mean', Math.sqrt((T2.total - T2.ct) / 183).toFixed(4),
  ' intercept SS -> grand mean', Math.sqrt(T2.intercept / 183).toFixed(4));
console.log('Table 1 intercept SS -> grand mean', Math.sqrt(T1.intercept / 382).toFixed(4));

// ---- scale-free recomputation from the printed descriptives ----
const ys = G.map((q) => { const [z] = basis(q.n); return z.map((v) => q.ym + q.ys * v); });
const a1 = anova(ys);
console.log('one-way ANOVA on the posttest:', 'F', a1.F.toFixed(3), 'df', a1.df1, a1.df2, 'partial eta2', a1.eta2.toFixed(4), 'MSe', a1.msw.toFixed(5));
const ygen = GEN.map((q) => { const [z] = basis(q.n); return z.map((v) => q.ym + q.ys * v); });
const a2 = anova(ygen);
console.log('one-way ANOVA on gender:', 'F', a2.F.toFixed(4), 'df', a2.df1, a2.df2, 'p', a2.p.toFixed(4), 'eta2', a2.eta2.toExponential(4), 'MSe', a2.msw.toFixed(5));

const rG = solve(groupFit, T1.F), rGen = solve(genderFit, 0.1598);
const fG = groupFit(rG);
console.log('group table reproduced at within-group r =', rG.toFixed(5));
fG.rows.forEach((q) => console.log('  ', q.source, 'SS', q.ss.toFixed(3), 'df', q.df, 'F', q.F.toFixed(4), 'partial eta2', q.peta2.toFixed(4)));
console.log('   error df', fG.error.df, 'MS', fG.error.ms.toFixed(4));
fG.adjusted.forEach((m) => console.log('   adjusted', m.group, 'raw', m.raw.toFixed(3), 'adjusted', m.adj.toFixed(3), 'SE', m.se.toFixed(4), 'CI', m.lo.toFixed(3), m.hi.toFixed(3)));
console.log('   equal slopes', JSON.stringify(fG.slopeAll));
console.log('gender table would need r =', rGen.toFixed(4), ' partial eta2 then', genderFit(rGen).rows[0].peta2.toExponential(3));

// ---- Figure 1: F ratio against the assumed pretest-posttest correlation ----
const rs = [], ratioG = [], ratioGen = [];
for (let i = 0; i <= 96; i++) { const r = (i * 0.95) / 96; rs.push(r); ratioG.push(groupFit(r).rows[0].F / T1.F); ratioGen.push(genderFit(r).rows[0].F / 0.1598); }
const fig1 = figure(chart({
  title: 'What pretest correlation each printed F needs',
  xLabel: 'assumed within-group pretest-posttest correlation', yLabel: 'tool’s F ÷ printed F',
  series: [
    { name: 'group table (printed F 518.11)', x: rs, y: ratioG, kind: 'line' },
    { name: 'gender table (printed F 0.160)', x: rs, y: ratioGen, kind: 'line' },
  ],
  hlines: [{ y: 1, text: 'matches the printed F' }],
  vlines: [{ x: rG, text: rG.toFixed(3), dy: 44 }, { x: rGen, text: rGen.toFixed(3), dy: 60 }],
  yDomain: [0, 2.2], width: 560, height: 310,
  desc: 'Two rising curves crossing the line of agreement at correlations of 0.551 and 0.804, so the two tables of the same paper need different pretest correlations.',
}), `Figure 1. A real ANCOVA run on data rebuilt to the paper’s own means, standard deviations and group sizes, with the pretest-posttest correlation swept from 0 to 0.95. The group table’s printed F of 518.11 is reproduced exactly at a correlation of ${rG.toFixed(3)}; the gender table’s printed F of 0.160 needs ${rGen.toFixed(3)} for the same pupils. With no covariate at all, which is what a table with one model degree of freedom describes, the two F values are 335.08 and 0.0569; the left-hand end of each curve is the ANCOVA at zero correlation, which is slightly lower still (332.07) because the covariate means differ between groups.`);

// ---- Figure 2: no single rescaling of the outcome fits the sums of squares ----
const ks = [], viaMs = [], viaMean = [];
for (let i = 0; i <= 190; i++) { const k = 1 + (i * 19) / 190; ks.push(k);
  viaMs.push(Math.log10((a2.msw * k * k) / (T2.ssE / T2.dfE)));
  viaMean.push(Math.log10((183 * (k * 22.26) ** 2) / (T2.total - T2.ct))); }
const fig2 = figure(chart({
  title: 'Table 2: two routes to the scale of the analysed variable',
  xLabel: 'assumed scale factor on the test score', yLabel: 'log10 (implied ÷ printed)',
  series: [
    { name: 'from the error mean square', x: ks, y: viaMs, kind: 'line' },
    { name: 'from Total minus Corrected Total', x: ks, y: viaMean, kind: 'line', dash: '5 4' },
  ],
  hlines: [{ y: 0, text: 'agrees with the printed cell' }],
  vlines: [{ x: 3.7205, text: '3.72', dy: 44 }, { x: 14.413, text: '14.41', dy: 60, left: true }],
  yDomain: [-3, 2.2], width: 560, height: 300,
  desc: 'Two straight lines on a log scale crossing zero at scale factors 3.72 and 14.41, so no single rescaling of the score reproduces both cells.',
}), 'Figure 2. If the analysis had been run on the same scores multiplied by some constant, one constant would reconcile every cell, because every sum of squares scales as the square of it. Table 2’s error mean square needs a factor of 14.41; the gap between its Total and Corrected Total rows needs 3.72. The two routes are 3.9 times apart, so the sums of squares did not come from the variable whose descriptives the paper prints.');

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'correlation', fig1);
md = inject(md, 'scale', fig2);
fs.writeFileSync(ART, md);
console.log('figure bytes', fig1.length, fig2.length);
