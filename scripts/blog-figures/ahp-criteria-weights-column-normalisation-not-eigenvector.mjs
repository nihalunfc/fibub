// Figures for src/blog/discoveries/ahp-criteria-weights-column-normalisation-not-eigenvector.md.
// Every number is computed by the Matrix console's own interpreter (src/lib/sci/matrix-console.ts), the same code that
// runs on the tool page: eig, sum, prod and arithmetic on the paper's 6 x 6 pairwise comparison matrix.
// Run: node scripts/blog-figures/ahp-criteria-weights-column-normalisation-not-eigenvector.mjs
import fs from 'node:fs';
import { Interp } from '../../src/lib/sci/matrix-console.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/ahp-criteria-weights-column-normalisation-not-eigenvector.md', import.meta.url);

// Inputs from the paper: Siregar, Saragih and Surjosatyo (2018), E3S Web of Conferences 67, 02012,
// doi:10.1051/e3sconf/20186702012 (CC BY 4.0). Table 3 is the 6 x 6 pairwise comparison matrix for the criteria
// A.1 energy content, A.2 net electrical output, B.1 MSW volume reduction, B.2 greenhouse-gas emission,
// C.1 initial cost, C.2 operation and maintenance cost. Table 4 gives the priority weights. Table 1 gives the
// random-index row used for n = 6 (1.24).
const LABELS = ['A.1', 'A.2', 'B.1', 'B.2', 'C.1', 'C.2'];
const PRINTED = '[1 1 5 3 3 3; 1 1 3 3 3 3; 0.20 0.33 1 1 1 3; 0.33 0.33 1 1 3 1; 0.33 0.33 1 0.33 1 1; 0.33 0.33 0.33 1 1 1]';
const EXACT = '[1 1 5 3 3 3; 1 1 3 3 3 3; 1/5 1/3 1 1 1 3; 1/3 1/3 1 1 3 1; 1/3 1/3 1 1/3 1 1; 1/3 1/3 1/3 1 1 1]';
const PAPER_W = [0.313, 0.283, 0.115, 0.122, 0.082, 0.085];
const RI6 = 1.24;

// One interpreter run that returns the numbers we asked it to print.
function run(code) {
  const r = new Interp().run(code);
  if (r.error) throw new Error(r.error.message + (r.error.line ? ' (line ' + r.error.line + ')' : ''));
  return r.out.filter((o) => o.k === 'out').map((o) => o.s).join('').trim().split(/\s+/).map(Number);
}

// Everything AHP needs, in the Matrix console's own language.
const AHP = (M) => `
A = ${M};
n = 6;
[V, D] = eig(A);
d = real(diag(D));
[lmax, k] = max(d);
w = abs(real(V(:,k))); w = w / sum(w);
S = sum(A, 1);
B = zeros(n, n);
for i = 1:n
  for j = 1:n
    B(i,j) = A(i,j) / S(j);
  end
end
wc = sum(B, 2) / n;
g = zeros(n, 1);
for i = 1:n
  p = 1;
  for j = 1:n
    p = p * A(i,j);
  end
  g(i) = p^(1/n);
end
wg = g / sum(g);
printf('%.10f ', lmax);
printf('%.10f ', (lmax - n) / (n - 1));
printf('%.10f ', (lmax - n) / (n - 1) / ${RI6});
printf('%.10f ', w);
printf('%.10f ', wc);
printf('%.10f ', wg);
`;

const read = (M) => { const v = run(AHP(M)); return { lmax: v[0], ci: v[1], cr: v[2], eig: v.slice(3, 9), col: v.slice(9, 15), geo: v.slice(15, 21) }; };
const P = read(PRINTED), E = read(EXACT);

// Reciprocity audit: does a(i,j) * a(j,i) equal 1 to the printed precision?
const recip = run(`
A = ${PRINTED};
worst = 0;
for i = 1:6
  for j = 1:6
    e = abs(A(i,j) * A(j,i) - 1);
    if e > worst
      worst = e;
    end
  end
end
printf('%.10f ', worst);
`)[0];

// How far each method's weights sit from the printed ones.
const gap = (w) => Math.max(...w.map((x, i) => Math.abs(x - PAPER_W[i])));

// Figure 1: the three ways of turning the matrix into weights, against the printed weights.
const xs = LABELS.map((_, i) => i + 1);
const fig1 = chart({
  title: 'Six criteria weights: three recipes against the printed ones',
  xLabel: 'Criterion',
  yLabel: 'Weight',
  xDomain: [0.6, 6.4],
  xTicks: xs,
  xFmt: (t) => LABELS[t - 1] ?? '',
  series: [
    { name: 'Printed', x: xs, y: PAPER_W, kind: 'dots', size: 5 },
    { name: 'Column mean', x: xs, y: P.col, kind: 'dots', size: 3 },
    { name: 'Eigenvector', x: xs, y: P.eig, kind: 'dots', size: 3 },
    { name: 'Geomean', x: xs, y: P.geo, kind: 'dots', size: 3 },
  ],
  desc: 'The printed weights sit on top of the column-mean values for all six criteria, while the eigenvector values differ most on the first criterion and the geometric-mean values differ on all of them.',
});

// Figure 2: how the consistency ratio moves when one judgement changes, on Saaty's 1-to-9 scale.
const SCALE = [1 / 9, 1 / 8, 1 / 7, 1 / 6, 1 / 5, 1 / 4, 1 / 3, 1 / 2, 1, 2, 3, 4, 5, 6, 7, 8, 9];
const cells = [[0, 2, 5], [0, 3, 3], [3, 4, 3], [1, 2, 3]]; // row, col, printed value
const CRfor = (i, j, val) => {
  const M = [[1, 1, 5, 3, 3, 3], [1, 1, 3, 3, 3, 3], [0.2, 0.33, 1, 1, 1, 3], [0.33, 0.33, 1, 1, 3, 1], [0.33, 0.33, 1, 0.33, 1, 1], [0.33, 0.33, 0.33, 1, 1, 1]];
  M[i][j] = val; M[j][i] = 1 / val;
  const txt = '[' + M.map((r) => r.map((x) => x.toPrecision(12)).join(' ')).join('; ') + ']';
  return read(txt).cr;
};
const series2 = cells.map(([i, j]) => ({
  name: `${LABELS[i]} vs ${LABELS[j]}`,
  x: SCALE.map((s) => Math.log10(s)),
  y: SCALE.map((s) => CRfor(i, j, s)),
  kind: 'line',
  dash: undefined,
}));
const fig2 = chart({
  title: 'Consistency ratio when one judgement is changed',
  xLabel: "The judgement's value on Saaty's scale",
  yLabel: 'Consistency ratio',
  series: series2,
  xTicks: [1 / 9, 1 / 5, 1 / 3, 1, 3, 5, 9].map((s) => Math.log10(s)),
  xFmt: (t) => { const v = Math.pow(10, t); return v < 1 ? '1/' + Math.round(1 / v) : String(Math.round(v)); },
  hlines: [{ y: 0.1, text: "Saaty's 0.1 limit" }],
  desc: 'Changing any one of four judgements across the whole 1-to-9 scale: the consistency ratio stays under 0.1 for most values but rises above it at the extremes, and the printed matrix sits at 0.053.',
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'weights', figure(fig1, "Figure 1. The paper prints six criteria weights but not how they were derived. Three standard recipes applied to its own comparison matrix by the Matrix console: normalising each column and averaging the rows (column mean), the principal eigenvector, and the row geometric mean. The printed values land on the column-mean recipe."));
md = inject(md, 'cr', figure(fig2, "Figure 2. The consistency ratio of the same matrix when exactly one judgement is moved across Saaty's whole 1-to-9 scale, the rest held fixed. The dashed line is the usual 0.1 limit."));
fs.writeFileSync(ART, md);

console.log('printed matrix: lambda_max', P.lmax.toFixed(6), 'CI', P.ci.toFixed(6), 'CR', P.cr.toFixed(6));
console.log('exact reciprocals: lambda_max', E.lmax.toFixed(6), 'CI', E.ci.toFixed(6), 'CR', E.cr.toFixed(6));
console.log('worst |a_ij a_ji - 1|', recip);
console.log('eigenvector  ', P.eig.map((x) => x.toFixed(5)).join(' '), 'max gap to printed', gap(P.eig).toFixed(5));
console.log('column mean  ', P.col.map((x) => x.toFixed(5)).join(' '), 'max gap to printed', gap(P.col).toFixed(5));
console.log('geometric    ', P.geo.map((x) => x.toFixed(5)).join(' '), 'max gap to printed', gap(P.geo).toFixed(5));
console.log('column mean, exact reciprocals', E.col.map((x) => x.toFixed(5)).join(' '), 'max gap', gap(E.col).toFixed(5));
console.log('ranking, eigenvector', [...P.eig.keys()].sort((a, b) => P.eig[b] - P.eig[a]).map((i) => LABELS[i]).join(' > '));
console.log('ranking, column mean', [...P.col.keys()].sort((a, b) => P.col[b] - P.col[a]).map((i) => LABELS[i]).join(' > '));
console.log('ranking, geometric  ', [...P.geo.keys()].sort((a, b) => P.geo[b] - P.geo[a]).map((i) => LABELS[i]).join(' > '));
console.log('C.1 and C.2 geometric weights', P.geo[4].toFixed(6), P.geo[5].toFixed(6));
// Which single judgement drives the inconsistency?
let best = { cr: P.cr, at: null };
for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) for (const s of SCALE) { const cr = CRfor(i, j, s); if (cr < best.cr) best = { cr, at: `${LABELS[i]} vs ${LABELS[j]} = ${s < 1 ? '1/' + Math.round(1 / s) : s}` }; }
console.log('lowest CR reachable by changing one judgement:', best.cr.toFixed(6), 'at', best.at);
console.log('CR at the four swept cells, printed values:', cells.map(([i, j, val]) => `${LABELS[i]}/${LABELS[j]}=${val}: ${CRfor(i, j, val).toFixed(5)}`).join('  '));
