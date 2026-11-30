// Figures for src/blog/discoveries/makassar-flood-classifier-f1-class-average.md, made with the maths of the
// Confusion matrix tool (src/lib/sci/confusion.ts: metrics(), wilson()).
// Run: node scripts/blog-figures/makassar-flood-classifier-f1-class-average.mjs
import fs from 'node:fs';
import { metrics, wilson } from '../../src/lib/sci/confusion.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/makassar-flood-classifier-f1-class-average.md', import.meta.url);

// The paper's Table II, exactly as printed: Rizal HM, Hariadi M, Arif YM, Warni E (2025),
// Engineering, Technology & Applied Science Research 15(2): 21678-21684, doi:10.48084/etasr.9402 (CC BY 4.0).
// Columns: accuracy %, precision %, recall %, F1 %.
const ROWS = [
  ['LR', 97.27, 85.40, 91.60, 86.80],
  ['LDA', 91.26, 78.40, 85.40, 78.50],
  ['KNN', 96.72, 81.10, 82.80, 81.60],
  ['NB', 94.81, 81.00, 91.90, 85.80],
  ['SVM', 98.91, 95.30, 95.50, 95.30],
  ['AdaBoost', 89.62, 55.20, 75.00, 58.60],
  ['RF', 99.18, 92.70, 96.20, 94.20],
];
// The paper: 1,826 records, 20 % held back for testing. ceil(0.2 * 1826) = 366.
const N = 366;

// Step 1. Which test-set sizes can print all seven accuracies to two decimals as a whole number of hits?
const sizes = [];
for (let n = 20; n <= 4000; n++) {
  if (ROWS.every(([, a]) => Math.abs((Math.round(a * n / 100) / n) * 100 - a) <= 0.005)) sizes.push(n);
}

// Step 2. The hit count each printed accuracy implies on 366 cases, with the tool's Wilson interval.
const acc = ROWS.map(([name, a]) => {
  const k = Math.round(a * N / 100);
  const ci = wilson(k, N);
  return { name, printed: a, k, miss: N - k, pct: (100 * k) / N, lo: 100 * ci[0], hi: 100 * ci[1] };
});

// Step 3. F1 worked out from the printed precision and recall (the tool's own per-class formula), and the gap.
const f1gap = ROWS.map(([name, a, P, R, F]) => {
  const hm = (2 * P * R) / (P + R);
  // The class share a two-class reading would need: errors = prevalence * N * [(1-R) + R(1-P)/P].
  const p = P / 100, r = R / 100;
  const prev = (100 * (1 - a / 100)) / (1 - r + (r * (1 - p)) / p);
  return { name, printed: F, hm, gap: hm - F, prev };
});

// Step 4. Three-class confusion matrices on 366 cases that reproduce all four printed figures.
// Found by hill-climbing on metrics() (see the article); listed here so the figures and the text agree.
const L3 = ['low', 'medium', 'high'];
const FOUND = {
  LR: [[25, 8, 0], [0, 14, 0], [2, 0, 317]],
  LDA: [[269, 2, 8], [6, 49, 14], [2, 0, 16]],
  KNN: [[62, 7, 1], [1, 6, 3], [0, 0, 286]],
  NB: [[302, 4, 10], [1, 19, 1], [0, 3, 26]],
  SVM: [[28, 3, 0], [1, 25, 0], [0, 0, 309]],
  AdaBoost: [[310, 14, 9], [1, 12, 13], [0, 1, 6]],
  RF: [[16, 0, 0], [1, 339, 1], [1, 0, 8]],
};
const three = ROWS.map(([name, a, P, R, F]) => {
  const M = metrics(L3, FOUND[name]);
  return {
    name, n: M.n, acc: 100 * M.accuracy, P: 100 * M.macro.precision, R: 100 * M.macro.recall, F: 100 * M.macro.f1,
    kappa: M.kappa, bal: 100 * M.balancedAccuracy, mcc: M.mcc,
    worst: Math.max(Math.abs(100 * M.accuracy - a), Math.abs(100 * M.macro.precision - P), Math.abs(100 * M.macro.recall - R), Math.abs(100 * M.macro.f1 - F)),
  };
});

const IDX = ROWS.map((_, i) => i + 1);
const SHORT = ['LR', 'LDA', 'KNN', 'NB', 'SVM', 'Ada', 'RF'];
const fig1 = chart({
  title: 'Printed F1 against F1 from the printed precision and recall',
  xLabel: 'Model (in the paper’s order)', yLabel: 'F1 (%)',
  series: [
    { name: 'F1 from the printed P and R', kind: 'dots', x: IDX, y: f1gap.map((d) => +d.hm.toFixed(2)), size: 4 },
    { name: 'F1 as printed', kind: 'dots', x: IDX, y: f1gap.map((d) => d.printed), size: 4 },
  ],
  xDomain: [0.6, 7.4], yDomain: [50, 100], xTicks: IDX, xFmt: (t) => SHORT[t - 1],
  desc: 'For all seven models the printed F1 is below the F1 you get from the printed precision and recall, by 0.1 to 5.0 percentage points.',
  height: 270,
});

const fig2 = chart({
  title: 'Accuracy on 366 test cases, with 95 % Wilson limits',
  xLabel: 'Model (in the paper’s order)', yLabel: 'Accuracy (%)',
  series: [
    { name: 'Upper 95 % limit', kind: 'line', x: IDX, y: acc.map((d) => +d.hi.toFixed(2)), dash: '4 4' },
    { name: 'Accuracy', kind: 'dots', x: IDX, y: acc.map((d) => +d.pct.toFixed(2)), size: 4, colour: 'var(--ink)' },
    { name: 'Lower 95 % limit', kind: 'line', x: IDX, y: acc.map((d) => +d.lo.toFixed(2)), dash: '4 4', colour: 'var(--c-blog)' },
  ],
  xDomain: [0.6, 7.4], yDomain: [84, 101], xTicks: IDX, xFmt: (t) => SHORT[t - 1],
  desc: 'Accuracy for the seven models with 95 per cent Wilson limits. The bands for logistic regression, k-nearest neighbours, the support vector machine and the random forest all overlap.',
  height: 270,
});

console.log('test-set sizes that fit all seven accuracies:', sizes.slice(0, 8).join(', '));
console.log(JSON.stringify({ acc, f1gap, three }, null, 1));
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'gap', figure(fig1, 'Figure 1. For every one of the seven models the F1 printed in the paper sits below the F1 that its own printed precision and recall give. The harmonic mean is concave, so that is the signature of an F1 averaged over classes, not one worked out from the two averages.'));
  md = inject(md, 'acc', figure(fig2, 'Figure 2. The same accuracies read as a count of hits out of 366 test cases, with the 95 % Wilson limits the Confusion matrix tool prints. Four of the seven models cannot be separated.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
