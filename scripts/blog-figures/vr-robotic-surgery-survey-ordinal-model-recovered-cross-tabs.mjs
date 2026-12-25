// Figures for src/blog/discoveries/vr-robotic-surgery-survey-ordinal-model-recovered-cross-tabs.md.
// Maths: src/lib/sci/ordinal-regression.ts (ordinalFit, ordPredict, ordProbs, brantTest -- the Ordinal
// regression tool) and src/lib/sci/regression.ts (logit -- the Regression workbench).
// Run: node scripts/blog-figures/vr-robotic-surgery-survey-ordinal-model-recovered-cross-tabs.mjs
import fs from 'node:fs';
import { ordinalFit, ordPredict, ordProbs, brantTest } from '../../src/lib/sci/ordinal-regression.ts';
import { readTable, design, logit } from '../../src/lib/sci/regression.ts';
import { chi2Sf, normSf } from '../../src/lib/sci/hyptest.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/vr-robotic-surgery-survey-ordinal-model-recovered-cross-tabs.md', import.meta.url);

// ---------------------------------------------------------------------------------------------------
// Inputs, all printed in the running text of Szydlak R, Wójcikowski M, Martyniak S, Walecki P,
// Kononowicz AA, Korzeniowski P (2026), Educ. Sci. 16(12): 2084, doi:10.3390/educsci16122084 (CC BY 4.0).
const N = 303;
const SUPPORT = [8, 16, 36, 137, 106];          // strongly disagree .. strongly agree, curricular integration
const LONGER_PCT = [21.8, 22.4, 55.8];           // disagree / no opinion / agree, "could use it longer"
const LONGER_SUP = [40, 56, 147];                // the same item among the 243 supporters
const NAUSEA = [58, 25, 220];                    // disagree / (rest) / agree, "no nausea or eye discomfort"
const NAUSEA_SUP = [40, 17, 186];                // supporters within each of those
// The partial proportional-odds model. ONLY the rows whose odds ratio AND 95 % interval are both printed in
// the paper's running text are listed: the full fifteen-row table is in its Supplementary Table S2, which we
// could not read. `pPrinted` is null where the paper gives no numeric P for the row.
const MODEL = [
  ['Engagement, cut 1', 3.12, 1.73, 5.63, '<0.001'],
  ['Engagement, cut 2', 5.47, 3.12, 9.59, '<0.001'],
  ['Engagement, cut 3', 8.12, 4.32, 15.28, '<0.001'],
  ['Prior simulation, cut 1', 1.73, 0.27, 11.01, '0.563'],
  ['Binary sensitivity check', 5.71, 3.12, 10.45, null],
];
const Z95 = 1.959963984540054;

// ---------------------------------------------------------------------------------------------------
// 1. The five-category marginal: the four thresholds are the cumulative logits, and the tool's own
//    ordProbs() turns them back into the counts.
let c = 0;
const THETA = SUPPORT.slice(0, 4).map((k) => { c += k / N; return Math.log(c / (1 - c)); });
const BACK = ordProbs(THETA, 0, 'logit').map((p) => p * N);

// 2. Recover the two cross-tabulations the paper never prints. The percentages are given to one decimal,
//    so each overall count is pinned to a single integer (the ±0.15 window holds only one).
const bounds = (pct) => [((pct - 0.05) / 100) * N, ((pct + 0.05) / 100) * N];
const LONGER_ALL = LONGER_PCT.map((p) => Math.round((p / 100) * N));
const LONGER_NON = LONGER_ALL.map((v, i) => v - LONGER_SUP[i]);
const NAUSEA_NON = NAUSEA.map((v, i) => v - NAUSEA_SUP[i]);

// 3. Fit the recovered longer-use table with the Ordinal regression tool's own maths.
const y = [], X = [];
LONGER_SUP.forEach((n, k) => { for (let i = 0; i < n; i++) { y.push(k); X.push([1]); } });
LONGER_NON.forEach((n, k) => { for (let i = 0; i < n; i++) { y.push(k); X.push([0]); } });
const LAB = ['Disagree', 'No opinion', 'Agree'];
const fit = ordinalFit(X, y, LAB, ['Supports integration'], 'logit');
const brant = brantTest(X, y, 3, ['Supports integration']);
const pSup = ordPredict(fit, [1]), pNon = ordPredict(fit, [0]);

// 4. The reverse direction, as a logistic regression in the Regression workbench's maths.
const csv = (rows) => ['support,score', ...rows.flatMap(([s, yes, no]) => [...Array(yes).fill(`yes,${s}`), ...Array(no).fill(`no,${s}`)])].join('\n');
const fitLong = logit(design(readTable(csv([[1, LONGER_SUP[0], LONGER_NON[0]], [2, LONGER_SUP[1], LONGER_NON[1]], [3, LONGER_SUP[2], LONGER_NON[2]]])), { kind: 'logistic', y: 'support', xs: ['score'], intercept: true }));
const fitNaus = logit(design(readTable(csv([[1, NAUSEA_SUP[0], NAUSEA_NON[0]], [2, NAUSEA_SUP[1], NAUSEA_NON[1]], [3, NAUSEA_SUP[2], NAUSEA_NON[2]]])), { kind: 'logistic', y: 'support', xs: ['score'], intercept: true }));

// 5. Audit the printed model table: is each interval symmetric in the log, and does the implied z reproduce P?
const audit = MODEL.map(([name, or, lo, hi, p]) => {
  const b = Math.log(or), se = (Math.log(hi) - Math.log(lo)) / (2 * Z95);
  const asym = (Math.log(hi) - b) - (b - Math.log(lo));
  let plo = 1, phi = 0;   // ORs printed to two decimals: half a unit in the last place on each of the three
  for (const a of [-0.005, 0.005]) for (const d of [-0.005, 0.005]) for (const e of [-0.005, 0.005]) {
    const s = (Math.log(hi + e) - Math.log(lo + d)) / (2 * Z95), q = 2 * normSf(Math.abs(Math.log(or + a) / s));
    plo = Math.min(plo, q); phi = Math.max(phi, q);
  }
  return { name, or, lo, hi, printed: p, b, se, asym, z: b / se, p: 2 * normSf(Math.abs(b / se)), plo, phi };
});
const tested = audit.filter((a) => a.printed !== null);
const inBudget = tested.filter((a) => (a.printed === '<0.001' ? a.phi < 0.001 : +a.printed >= a.plo && +a.printed <= a.phi));

// 6. The three engagement cut points, pooled as if they were three independent estimates.
const eng = audit.slice(0, 3);
const w = eng.map((e) => 1 / e.se ** 2), sw = w.reduce((a, b) => a + b, 0);
const pooled = eng.reduce((s, e, i) => s + w[i] * e.b, 0) / sw;
const Q = eng.reduce((s, e, i) => s + w[i] * (e.b - pooled) ** 2, 0), Qp = chi2Sf(Q, 2);

// ---------------------------------------------------------------------------------------------------
const XP = [1, 2, 3, 5, 6, 7];
const fig1 = chart({
  title: 'The cross-tab the paper never prints, and the model fitted to it',
  xLabel: '"I could use the simulator for longer" (left: supporters, right: not)', yLabel: 'Share of the group (%)',
  series: [
    { name: 'Observed', kind: 'dots', x: XP, y: [...LONGER_SUP.map((v) => +(100 * v / 243).toFixed(2)), ...LONGER_NON.map((v) => +(100 * v / 60).toFixed(2))], size: 4.2, colour: 'var(--ink)' },
    { name: 'Ordinal model', kind: 'dots', x: XP, y: [...pSup.map((v) => +(100 * v).toFixed(2)), ...pNon.map((v) => +(100 * v).toFixed(2))], size: 3 },
  ],
  xDomain: [0.4, 7.6], yDomain: [0, 70], xTicks: XP, yTicks: [0, 20, 40, 60],
  xFmt: (t) => ['Dis.', 'None', 'Agree', '', 'Dis.', 'None', 'Agree'][t - 1] ?? '',
  vlines: [{ x: 4, text: '' }],
  desc: 'Observed and modelled shares of the three answers to the longer-use item, for the 243 students who supported curricular integration (left) and the 60 who did not (right). The proportional-odds model reproduces the five free numbers with two parameters plus one slope.',
  height: 285,
});

const cutLogOR = brant.betas.map((b) => b[0]);
// Standard errors of the two cumulative log odds ratios, from the 2x2 tables themselves (Woolf).
const se2x2 = (a, b, cc, d) => Math.sqrt(1 / a + 1 / b + 1 / cc + 1 / d);
const cutSE = [
  se2x2(LONGER_SUP[1] + LONGER_SUP[2], LONGER_SUP[0], LONGER_NON[1] + LONGER_NON[2], LONGER_NON[0]),
  se2x2(LONGER_SUP[2], LONGER_SUP[0] + LONGER_SUP[1], LONGER_NON[2], LONGER_NON[0] + LONGER_NON[1]),
];
const fig2 = chart({
  title: 'One slope or two? The two cut points against the single odds ratio',
  xLabel: 'Cut point of the longer-use answer', yLabel: 'Log odds ratio for supporters',
  series: [
    { name: 'Separate cut points', kind: 'dots', x: [1, 2], y: cutLogOR.map((v) => +v.toFixed(4)), errors: cutSE.map((v) => +(Z95 * v).toFixed(4)), size: 4.2, colour: 'var(--ink)' },
    { name: 'Proportional odds', kind: 'line', x: [0.7, 2.3], y: [+fit.coefs[0].est.toFixed(4), +fit.coefs[0].est.toFixed(4)] },
  ],
  xDomain: [0.6, 2.4], yDomain: [0.1, 2.2], xTicks: [1, 2], yTicks: [0.5, 1, 1.5, 2],
  xFmt: (t) => (t === 1 ? 'above "disagree"' : 'at "agree"'),
  desc: 'The two cumulative logits of the recovered table, fitted separately, against the single proportional-odds slope. The single slope lies between them and the Brant test does not reject it.',
  height: 285,
});

const fig3 = chart({
  title: 'Three cut-point odds ratios for engagement, and their pooled value',
  xLabel: 'Cut point of the curricular-support answer', yLabel: 'Log odds ratio',
  series: [
    { name: 'Printed estimate', kind: 'dots', x: [1, 2, 3], y: eng.map((e) => +e.b.toFixed(4)), errors: eng.map((e) => +(Z95 * e.se).toFixed(4)), size: 4.2, colour: 'var(--ink)' },
    { name: 'Inverse-variance pooled', kind: 'line', x: [0.7, 3.3], y: [+pooled.toFixed(4), +pooled.toFixed(4)] },
  ],
  xDomain: [0.6, 3.4], yDomain: [0.3, 3.0], xTicks: [1, 2, 3], yTicks: [0.5, 1, 1.5, 2, 2.5],
  xFmt: (t) => ['cut 1', 'cut 2', 'cut 3'][t - 1] ?? '',
  desc: 'The three engagement odds ratios the paper reports for its partial proportional-odds model, on the log scale with 95 per cent intervals, and the inverse-variance pooled value. The spread is a factor of 2.6 but the heterogeneity test gives P = 0.09.',
  height: 285,
});

// ---------------------------------------------------------------------------------------------------
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'crosstab', figure(fig1, 'Figure 1. The three-by-two table recovered by subtraction from the paper’s own percentages (supporters 40 / 56 / 147, others 26 / 12 / 22), with the shares the Ordinal regression tool’s proportional-odds model predicts for each group. The model has three parameters for five free numbers.'));
md = inject(md, 'cuts', figure(fig2, `Figure 2. The same table fitted as two separate cumulative logits (log odds ratios ${cutLogOR[0].toFixed(3)} and ${cutLogOR[1].toFixed(3)}, standard errors ${cutSE[0].toFixed(3)} and ${cutSE[1].toFixed(3)}) against the single proportional-odds slope ${fit.coefs[0].est.toFixed(3)}. Brant’s test: chi-squared ${brant.rows[0].chi2.toFixed(2)} on 1 degree of freedom, P = ${brant.rows[0].p.toFixed(3)}.`));
md = inject(md, 'engagement', figure(fig3, `Figure 3. The paper’s three engagement odds ratios (3.12, 5.47 and 8.12) on the log scale with their 95 per cent intervals, and the inverse-variance pooled log odds ratio ${pooled.toFixed(3)} (odds ratio ${Math.exp(pooled).toFixed(2)}). Heterogeneity Q = ${Q.toFixed(2)} on 2 degrees of freedom, P = ${Qp.toFixed(3)}.`));
fs.writeFileSync(ART, md);

// ---------------------------------------------------------------------------------------------------
if (process.argv.includes('--rows')) {
  // The 303-row table for the Ordinal regression tool, one line per person.
  console.log('answer,supports');
  LONGER_SUP.forEach((n, k) => { for (let i = 0; i < n; i++) console.log(`${LAB[k]},yes`); });
  LONGER_NON.forEach((n, k) => { for (let i = 0; i < n; i++) console.log(`${LAB[k]},no`); });
  process.exit(0);
}
console.log('sizes (bytes):', fig1.length, fig2.length, fig3.length);
console.log('support counts', SUPPORT, 'sum', SUPPORT.reduce((a, b) => a + b, 0), 'supporters', SUPPORT[3] + SUPPORT[4], '=', (100 * (SUPPORT[3] + SUPPORT[4]) / N).toFixed(2), '%');
console.log('thresholds', THETA.map((v) => v.toFixed(4)).join(' '), '-> ordProbs back to counts', BACK.map((v) => v.toFixed(6)).join(' '));
LONGER_PCT.forEach((p, i) => console.log(`longer-use ${p} % -> ${bounds(p).map((v) => v.toFixed(2)).join(' to ')} -> only integer ${LONGER_ALL[i]}`));
console.log('recovered longer-use table: supporters', LONGER_SUP, 'others', LONGER_NON, 'sums', LONGER_SUP.reduce((a, b) => a + b, 0), LONGER_NON.reduce((a, b) => a + b, 0));
console.log('recovered nausea table: supporters', NAUSEA_SUP, 'others', NAUSEA_NON, 'sums', NAUSEA.reduce((a, b) => a + b, 0), NAUSEA_SUP.reduce((a, b) => a + b, 0));
console.log('ordinal fit: OR', fit.coefs[0].or.toFixed(4), `[${fit.coefs[0].orLo.toFixed(3)}, ${fit.coefs[0].orHi.toFixed(3)}]`, 'est', fit.coefs[0].est.toFixed(4), 'se', fit.coefs[0].se.toFixed(4), 'P', fit.coefs[0].p.toExponential(3));
console.log('  thresholds', fit.thresholds.map((t) => `${t.name} ${t.est.toFixed(4)}`).join(' | '), 'LR', fit.lr.toFixed(3), 'P', fit.lrP.toExponential(3), 'McFadden', fit.mcfadden.toFixed(4));
console.log('  separate cut ORs', cutLogOR.map((v) => Math.exp(v).toFixed(4)).join(' '), 'SEs', cutSE.map((v) => v.toFixed(4)).join(' '), '| Brant', brant.rows[0].chi2.toFixed(4), 'P', brant.rows[0].p.toFixed(4));
console.log('  model shares supporters', pSup.map((v) => (100 * v).toFixed(2)).join(' '), 'others', pNon.map((v) => (100 * v).toFixed(2)).join(' '));
console.log('logistic support ~ longer-use score: OR', Math.exp(fitLong.coefs[1].est).toFixed(4), `[${Math.exp(fitLong.coefs[1].lo).toFixed(3)}, ${Math.exp(fitLong.coefs[1].hi).toFixed(3)}]`, 'P', fitLong.coefs[1].p.toExponential(3));
console.log('logistic support ~ no-nausea score: OR', Math.exp(fitNaus.coefs[1].est).toFixed(4), `[${Math.exp(fitNaus.coefs[1].lo).toFixed(3)}, ${Math.exp(fitNaus.coefs[1].hi).toFixed(3)}]`, 'P', fitNaus.coefs[1].p.toExponential(3));
console.log('model table audit:', inBudget.length, 'of', tested.length, 'rows with a printed P reproduce it;', audit.length, 'rows have both an OR and an interval; worst log asymmetry', Math.max(...audit.map((a) => Math.abs(a.asym))).toFixed(4));
for (const a of audit) console.log('  ', a.name.padEnd(26), 'se', a.se.toFixed(4), 'z', a.z.toFixed(3).padStart(7), 'P', a.p < 1e-4 ? a.p.toExponential(2) : a.p.toFixed(4), `[${a.plo.toFixed(4)}, ${a.phi.toFixed(4)}]`, 'printed', a.printed);
console.log('engagement pooled log OR', pooled.toFixed(4), 'OR', Math.exp(pooled).toFixed(3), 'Q', Q.toFixed(4), 'P', Qp.toFixed(4), 'ratio cut3/cut1', (8.12 / 3.12).toFixed(3));
