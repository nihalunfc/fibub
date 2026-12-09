// Figures and numbers for src/blog/discoveries/ahp-five-criteria-consistency-ratio-above-saaty-limit.md,
// made with the maths of the AHP weights tool (src/lib/sci/ahp.ts).
// Run: node scripts/blog-figures/ahp-five-criteria-consistency-ratio-above-saaty-limit.mjs
import fs from 'node:fs';
import * as H from '../../src/lib/sci/ahp.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/ahp-five-criteria-consistency-ratio-above-saaty-limit.md', import.meta.url);

// The paper's 5x5 criteria matrix, read off Jayapriya, Selvakumari and Kavitha (2024),
// E3S Web of Conferences 491: 04013, doi:10.1051/e3sconf/202449104013 (CC BY 4.0).
// Only the ten judgements above the diagonal are independent; the lower triangle is their reciprocals.
const NAMES = ['m1', 'm2', 'm3', 'm4', 'm5'];
const A = [
  [1, 5, 4, 3, 1 / 2],
  [1 / 5, 1, 1 / 6, 1, 1 / 7],
  [1 / 4, 6, 1, 8, 1 / 5],
  [1 / 3, 1, 1 / 8, 1, 1 / 9],
  [2, 7, 5, 9, 1],
];
const PAPER_W = [0.2591, 0.0473, 0.1859, 0.0504, 0.4573]; // the paper's printed criteria weights
const PAPER_COLSUM = [3.78, 20, 10.3, 22, 1.95];           // the paper's printed Sum row
const PAPER_LAMBDA = 5.5924, PAPER_CI = 0.1481, PAPER_CR = 0.0132, RI5 = H.randomIndex(5);

const sum = (v) => v.reduce((a, b) => a + b, 0);
const an = H.analyse(A);
const colsum = A[0].map((_, j) => sum(A.map((r) => r[j])));

// three ways of getting lambda max from this matrix
const lamPerron = an.eig.lambda;
const cvec = A.map((r, i) => sum(r.map((a, j) => a * an.columns[j])) / an.columns[i]);
const lamCvec = sum(cvec) / 5;
const crOf = (lam) => H.consistency(lam, 5);

// the single-judgement repairs: for each independent judgement, the Saaty value that minimises CR
const repairs = [];
for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) {
  let best = null;
  for (const v of H.SAATY_SCALE) {
    const e = H.principal(H.withJudgement(A, i, j, v));
    const cr = H.consistency(e.lambda, 5).cr;
    if (!best || cr < best.cr) best = { v, cr, ranks: H.ranks(e.w), top: H.topIndex(e.w) };
  }
  repairs.push({ pair: `${NAMES[i]} vs ${NAMES[j]}`, was: A[i][j], ...best });
}
repairs.sort((p, q) => p.cr - q.cr);

// the worst triad: a_ij a_jk / a_ik should be 1 in a consistent matrix
let worstTriad = { r: 1, t: '' };
for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) for (let k = 0; k < 5; k++) {
  if (i === j || j === k || i === k) continue;
  const r = (A[i][j] * A[j][k]) / A[i][k];
  if (Math.abs(Math.log(r)) > Math.abs(Math.log(worstTriad.r))) worstTriad = { r, t: `${NAMES[i]}-${NAMES[j]}-${NAMES[k]}` };
}

// the tool's own sensitivity sweep of the judgement m1 vs m5
const sw = H.sweep(A, 0, 4, 160);

// ---------------------------------------------------------------- figure 1: three weight recipes
const idx = NAMES.map((_, i) => i + 1);
const fig1 = chart({
  title: 'Five criteria: three ways to read the same matrix',
  xLabel: 'Criterion', yLabel: 'Weight',
  series: [
    { name: 'Eigenvector', kind: 'dots', x: idx, y: an.eigenvector.map((v) => +v.toFixed(4)), size: 4 },
    { name: 'Columns', kind: 'dots', x: idx, y: an.columns.map((v) => +v.toFixed(4)), size: 4 },
    { name: 'Geometric', kind: 'dots', x: idx, y: an.geometric.map((v) => +v.toFixed(4)), size: 4 },
    { name: '', noLegend: true, kind: 'dots', x: idx, y: PAPER_W, size: 7.5, opacity: 0.25, colour: 'var(--ink)' },
  ],
  xDomain: [0.6, 5.4], yDomain: [0, 0.52], xTicks: idx, xFmt: (t) => NAMES[t - 1] ?? '',
  desc: 'The five criteria weights from the principal eigenvector, from the column averages and from the row geometric means. The column averages sit on the paper\'s printed weights; the eigenvector does not.',
  height: 270,
});

// ---------------------------------------------------------------- figure 2: CR against one judgement
const lg = (v) => Math.log10(v);
const fig2 = chart({
  title: 'Consistency ratio as one judgement moves',
  xLabel: 'Judgement m1 vs m3 (log scale)', yLabel: 'Consistency ratio',
  series: [{ name: '', noLegend: true, kind: 'line', x: H.sweep(A, 0, 2, 120).points.map((p) => +lg(p.v).toFixed(4)), y: H.sweep(A, 0, 2, 120).points.map((p) => +p.cr.toFixed(4)) }],
  xDomain: [lg(1 / 9), lg(9)], yDomain: [0, 0.34],
  xTicks: [1 / 9, 1 / 5, 1 / 3, 1, 3, 5, 9].map(lg), xFmt: (t) => { const v = Math.pow(10, t); return v < 0.95 ? `1/${Math.round(1 / v)}` : String(Math.round(v)); },
  hlines: [{ y: 0.1, text: "Saaty's 0.10 limit" }],
  vlines: [{ x: +lg(4).toFixed(4), text: 'as published (4)' }],
  desc: 'The consistency ratio of the paper\'s matrix as the single judgement m1 against m3 is swept from 1/9 to 9, everything else unchanged. The published value of 4 sits well above the 0.10 limit; the ratio only falls below it near 1.',
  height: 270,
});

// ---------------------------------------------------------------- numbers for the article
const out = {
  colsum: colsum.map((v) => +v.toFixed(4)), colsumPrinted: PAPER_COLSUM,
  eigenvector: an.eigenvector.map((v) => +v.toFixed(4)),
  columns: an.columns.map((v) => +v.toFixed(4)),
  geometric: an.geometric.map((v) => +v.toFixed(4)),
  paperWeights: PAPER_W,
  maxDiffColumnsVsPaper: +Math.max(...an.columns.map((v, i) => Math.abs(v - PAPER_W[i]))).toFixed(5),
  maxDiffEigenVsPaper: +Math.max(...an.eigenvector.map((v, i) => Math.abs(v - PAPER_W[i]))).toFixed(5),
  ranks: { eigen: an.ranksEig, columns: an.ranksCol, geometric: an.ranksGeo, differ: an.rankingsDiffer },
  lambda: { perron: +lamPerron.toFixed(4), consistencyVector: +lamCvec.toFixed(4), paper: PAPER_LAMBDA },
  ci: { perron: +crOf(lamPerron).ci.toFixed(4), consistencyVector: +crOf(lamCvec).ci.toFixed(4), paper: PAPER_CI },
  cr: { perron: +crOf(lamPerron).cr.toFixed(4), consistencyVector: +crOf(lamCvec).cr.toFixed(4), fromPaperCI: +(PAPER_CI / RI5).toFixed(4), printed: PAPER_CR },
  ri5: RI5,
  reciprocityError: H.inspect(A).maxReciprocalError,
  worstTriad: { triad: worstTriad.t, ratio: +worstTriad.r.toFixed(3) },
  repairs: repairs.slice(0, 4).map((r) => ({ ...r, was: +r.was.toFixed(4), cr: +r.cr.toFixed(4), top: NAMES[r.top] })),
  sweepM1M5: { flips: sw.flips.map((f) => ({ at: +f.v.toFixed(3), from: NAMES[f.from], to: NAMES[f.to] })), current: sw.current },
};
console.log(JSON.stringify(out, null, 1));

if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'weights', figure(fig1, 'Figure 1. The five criteria weights by the three recipes the AHP weights tool shows side by side. The large pale circles are the weights printed in the paper; they sit on the column averages, not on the principal eigenvector. Recomputed from the paper\'s published matrix.'));
  md = inject(md, 'cr', figure(fig2, 'Figure 2. The consistency ratio of the paper\'s matrix as the one judgement "m1 against m3" is swept from 1/9 to 9, with everything else left as published. The dashed line is Saaty\'s 0.10 limit.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
