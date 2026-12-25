// Figures for src/blog/discoveries/air-quality-classification-report-recovers-stratified-split.md, made with the
// maths of the Train-test split tool (src/lib/sci/split.ts) and the Confusion matrix tool (src/lib/sci/confusion.ts).
// Run: node scripts/blog-figures/air-quality-classification-report-recovers-stratified-split.mjs
import fs from 'node:fs';
import { stratifiedSplit, randomSplit, balance, testCount, approximateMode } from '../../src/lib/sci/split.ts';
import { metrics } from '../../src/lib/sci/confusion.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/air-quality-classification-report-recovers-stratified-split.md', import.meta.url);

// Inputs from the paper: Oumoulylte M., El Allaoui A., Farhaoui Y. and Ait Boughrous A. (2025), E3S Web of
// Conferences 632: 02012, doi:10.1051/e3sconf/202563202012 (CC BY 4.0). 5,000 records, four classes, an 80/20
// split, and Tables 1 to 6: overall accuracy and a per-class precision/recall/F1/support report per model.
const CLASSES = ['Good', 'Moderate', 'Poor', 'Hazardous'];
const SUPPORT = [409, 111, 294, 186];
const N_TEST = SUPPORT.reduce((a, b) => a + b, 0);
const N_ALL = 5000;
const MODELS = [
  { name: 'Logistic regression', short: 'LogReg', acc: 85, P: [0.97, 0.72, 0.83, 0.67], R: [0.98, 0.61, 0.90, 0.62], F: [0.98, 0.66, 0.86, 0.65] },
  { name: 'k-nearest neighbours', short: 'k-NN', acc: 78, P: [0.91, 0.73, 0.75, 0.56], R: [0.97, 0.46, 0.78, 0.58], F: [0.94, 0.56, 0.76, 0.57] },
  { name: 'Support vector machine', short: 'SVM', acc: 76, P: [0.88, 0.94, 0.71, 0.53], R: [0.97, 0.30, 0.73, 0.60], F: [0.93, 0.45, 0.72, 0.56] },
  { name: 'Random forest', short: 'RF', acc: 96, P: [1.00, 0.92, 0.97, 0.88], R: [1.00, 0.88, 0.97, 0.90], F: [1.00, 0.90, 0.97, 0.89] },
  { name: 'Gradient boosting', short: 'GB', acc: 95, P: [0.99, 0.91, 0.97, 0.88], R: [1.00, 0.86, 0.96, 0.90], F: [1.00, 0.89, 0.96, 0.89] },
];

// ---------- 1. the split the supports imply ----------
const scale = N_ALL / N_TEST; // the paper's stated 80/20 split
const implied = SUPPORT.map((s) => s * scale);
const impliedExact = implied.every((v) => Number.isInteger(v)) && implied.reduce((a, b) => a + b, 0) === N_ALL;
// Hand the recovered labels to the real stratified splitter and see whether its test part is the paper's report.
const labels = CLASSES.flatMap((c, i) => new Array(implied[i]).fill(c));
const stratifiedTest = (seed) => {
  const b = balance(labels, stratifiedSplit(labels, 1 / scale, 0, seed), 3);
  return CLASSES.map((c) => b.counts[b.classes.indexOf(c)][1]);
};
const SEEDS = [1, 7, 42, 2026, 31337];
const stratRuns = SEEDS.map((s) => ({ seed: s, test: stratifiedTest(s), ok: stratifiedTest(s).every((v, i) => v === SUPPORT[i]) }));
// scikit-learn's allocation rule is deterministic here because every class count is a multiple of 5.
const trainAlloc = approximateMode(implied, N_ALL - N_TEST, () => 0.5);

// A random (unstratified) split of the same 5,000 rows, over many seeds: how close does it come?
const RAND_SEEDS = 5000;
const devs = [];
let randHits = 0;
for (let s = 1; s <= RAND_SEEDS; s++) {
  const b = balance(labels, randomSplit(N_ALL, 1 / scale, 0, s), 3);
  const got = CLASSES.map((c) => b.counts[b.classes.indexOf(c)][1]);
  const d = Math.max(...got.map((v, i) => Math.abs(v - SUPPORT[i])));
  devs.push(d);
  if (d === 0) randHits++;
}
// and the exact chance of hitting all four supports, from the multivariate hypergeometric distribution
const lgamma = (x) => { const g = [676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
  if (x < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * x)) - lgamma(1 - x);
  x -= 1; let a = 0.99999999999980993; const t = x + 7.5;
  for (let i = 0; i < 8; i++) a += g[i] / (x + i + 1);
  return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(a); };
const lC = (n, k) => lgamma(n + 1) - lgamma(k + 1) - lgamma(n - k + 1);
const pExact = Math.exp(SUPPORT.reduce((s, v, i) => s + lC(implied[i], v), 0) - lC(N_ALL, N_TEST));

// ---------- 2. is each classification report arithmetically possible? ----------
const r2 = (x) => Math.round(x * 100) / 100;
const audit = MODELS.map((m) => {
  // The diagonal of the confusion matrix, straight from recall x support.
  const tp = m.R.map((r, i) => Math.round(r * SUPPORT[i]));
  const resid = m.R.map((r, i) => +(r * SUPPORT[i] - Math.round(r * SUPPORT[i])).toFixed(3));
  const accFromReport = +((100 * tp.reduce((a, b) => a + b, 0)) / N_TEST).toFixed(1);
  const f1 = m.P.map((p, i) => +((2 * p * m.R[i]) / (p + m.R[i])).toFixed(4));
  // Precision and recall are printed to two places, so F1 is an interval, not a point: the harmonic mean rises
  // with both arguments, so the ends of the interval come from the ends of theirs.
  const hm = (p, r) => (2 * p * r) / (p + r);
  const f1Band = m.P.map((p, i) => [+hm(p - 0.005, m.R[i] - 0.005).toFixed(4), +hm(p + 0.005, m.R[i] + 0.005).toFixed(4)]);
  const f1Ok = f1Band.every((b, i) => b[1] >= m.F[i] - 0.005 && b[0] <= m.F[i] + 0.005);
  const macro = +(m.F.reduce((a, b) => a + b, 0) / 4).toFixed(4);
  const weighted = +(m.F.reduce((a, b, i) => a + b * SUPPORT[i], 0) / N_TEST).toFixed(4);
  // Every cell gets its own rounding interval, and the predicted-class counts must sum to exactly 1,000:
  // the column margins of a confusion matrix on 1,000 test rows cannot do anything else.
  const tpSets = SUPPORT.map((s, i) => { const out = []; for (let t = 0; t <= s; t++) if (r2(t / s) === m.R[i]) out.push(t); return out; });
  const pcOf = (t, i) => { const out = []; for (let p = Math.max(t, 1); p <= N_TEST; p++) if (r2(t / p) === m.P[i]) out.push(p); return out; };
  let lo = Infinity, hi = -Infinity, solutions = 0;
  const walk = (i, st, sp) => {
    if (i === 4) { if (sp !== N_TEST) return; solutions++; lo = Math.min(lo, st); hi = Math.max(hi, st); return; }
    for (const t of tpSets[i]) for (const p of pcOf(t, i)) { if (sp + p > N_TEST) continue; walk(i + 1, st + t, sp + p); }
  };
  walk(0, 0, 0);
  return { ...m, tp, resid, accFromReport, f1, f1Band, f1Ok, macro, weighted, solutions,
    lo: +((100 * lo) / N_TEST).toFixed(1), hi: +((100 * hi) / N_TEST).toFixed(1), printedFeasible: solutions > 0 && Math.round(lo / 10) <= m.acc && Math.round(hi / 10) >= m.acc };
});
// The confusion-matrix tool's own per-class maths, run on one recovered matrix, as a cross-check of the F1 column.
const rf = audit[3];
const rfMatrix = CLASSES.map((_, i) => CLASSES.map((__, j) => (i === j ? rf.tp[i] : 0)));
const rfSpare = CLASSES.map((_, i) => SUPPORT[i] - rf.tp[i]); // the row remainder, parked in the next class along
rfSpare.forEach((v, i) => { rfMatrix[i][(i + 1) % 4] += v; });
const rfMetrics = metrics(CLASSES, rfMatrix);
const baseline = +((100 * Math.max(...SUPPORT)) / N_TEST).toFixed(1);

// ---------- Figure 1: random splits never land on the paper's supports ----------
const maxDev = Math.max(...devs);
const histX = Array.from({ length: maxDev + 1 }, (_, i) => i);
const histY = histX.map((d) => devs.filter((x) => x === d).length);
const fig1 = chart({
  title: 'Worst class miss, over 5,000 random 80/20 splits', xLabel: 'Largest class miss in the test part (rows)',
  yLabel: 'Random splits out of 5,000',
  series: [
    { name: 'Random split', kind: 'step', x: histX, y: histY },
    { name: 'Stratified split (always 0)', kind: 'line', x: [0, 0], y: [0, Math.max(...histY)], colour: 'var(--ink)', dash: '5 4' },
  ],
  xDomain: [0, Math.min(maxDev, 60)], yDomain: [0, Math.max(...histY) * 1.08],
  desc: `Splitting the recovered 5,000 rows at random misses at least one of the paper's four support counts every time: the worst class is out by ${devs.slice().sort((a, b) => a - b)[Math.floor(RAND_SEEDS / 2)]} rows in the median seed. A stratified split hits all four exactly, for every seed.`,
  height: 275,
});

// ---------- Figure 2: feasible accuracy against printed accuracy ----------
const xs = audit.map((_, i) => i + 1);
const fig2 = chart({
  title: 'Accuracy the class report allows, against the one printed', xLabel: 'Model',
  yLabel: 'Test accuracy (%)',
  series: [
    { name: 'Allowed by the report', kind: 'dots', x: xs, y: audit.map((a) => +((a.lo + a.hi) / 2).toFixed(2)), errors: audit.map((a) => +((a.hi - a.lo) / 2).toFixed(2)), size: 3.5 },
    { name: 'Printed in Table 1', kind: 'dots', x: xs, y: audit.map((a) => a.acc), size: 5, colour: 'var(--c-tools)' },
    { name: 'Always-Good baseline', kind: 'line', x: [0.5, 5.5], y: [baseline, baseline], colour: 'var(--ink)', dash: '5 4' },
  ],
  xDomain: [0.5, 5.5], yDomain: [35, 100], xTicks: xs, xFmt: (v) => audit[v - 1]?.short ?? '',
  desc: 'For each model, the range of test accuracies consistent with every printed precision and recall cell and with predicted class counts summing to 1,000, against the accuracy the paper prints. All five printed values sit inside their range.',
  height: 275,
});

// ---------- Figure 3: the minority class every model misses ----------
const fig3 = chart({
  title: 'F1 score by class: the 111-row class is the weak one', xLabel: 'Class (support in the test part)',
  yLabel: 'F1 score',
  series: audit.map((a) => ({ name: a.short, kind: 'line', x: [1, 2, 3, 4], y: a.F, colour: a.short === 'RF' ? 'var(--c-blog)' : a.short === 'GB' ? 'var(--c-tools)' : undefined })),
  xDomain: [1, 4], yDomain: [0.3, 1.05], xTicks: [1, 2, 3, 4],
  xFmt: (v) => `${CLASSES[v - 1]} (${SUPPORT[v - 1]})`,
  desc: 'The per-class F1 scores of the five models. Every model is near perfect on the 409-row Good class and worst on the 111-row Moderate class, where the support vector machine reaches only 0.45.',
  height: 275,
});

console.log(JSON.stringify({ implied, impliedExact, scale, trainAlloc, nTest: N_TEST, testCount: testCount(N_ALL, 1 / scale),
  stratRuns, randHits, pExact: pExact.toExponential(3), medianDev: devs.slice().sort((a, b) => a - b)[Math.floor(RAND_SEEDS / 2)],
  dev95: devs.slice().sort((a, b) => a - b)[Math.floor(RAND_SEEDS * 0.95)], minDev: Math.min(...devs),
  baseline,
  audit: audit.map((a) => ({ short: a.short, tp: a.tp, resid: a.resid, accFromReport: a.accFromReport, acc: a.acc, f1: a.f1, f1Band: a.f1Band, f1Ok: a.f1Ok, macro: a.macro, weighted: a.weighted, lo: a.lo, hi: a.hi, solutions: a.solutions, printedFeasible: a.printedFeasible })),
  rf: { matrixDiagonal: rf.tp, accuracy: +rfMetrics.accuracy.toFixed(4), macroF1: +rfMetrics.macro.f1.toFixed(4),
    weightedF1: +rfMetrics.weighted.f1.toFixed(4), kappa: +rfMetrics.kappa.toFixed(4), accuracyCI: rfMetrics.accuracyCI.map((v) => +v.toFixed(4)),
    perClass: rfMetrics.classes.map((c) => ({ label: c.label, support: c.support, precision: +c.precision.toFixed(4), recall: +c.recall.toFixed(4), f1: +c.f1.toFixed(4), recallCI: c.recallCI.map((v) => +v.toFixed(4)) })) } }, null, 1));

if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'splits', figure(fig1, 'Figure 1. Splitting the recovered 5,000 rows at random, 5,000 times with 5,000 different seeds, and recording how far the worst class lands from the paper’s printed support. None of the 5,000 hits all four; the stratified splitter hits all four with every seed, because each recovered class count is a whole multiple of five.'));
  md = inject(md, 'feasible', figure(fig2, 'Figure 2. The accuracy each classification report allows, worked out by searching every whole-number confusion matrix whose precision and recall cells round to the printed values and whose predicted class counts sum to 1,000, against the accuracy printed in the paper’s Table 1. The dashed line is what a model that always answers "Good" would score.'));
  md = inject(md, 'perclass', figure(fig3, 'Figure 3. Per-class F1 as the paper reports it. Accuracy is dominated by the two big classes; the 111-row Moderate class is where the five models really differ.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2, fig3].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
