// Figures for src/blog/discoveries/gravity-od-matrix-reproduces-but-balancing-never-converges.md
// Made with the maths of the Gravity model tool (src/lib/sci/gravitymodel.ts: predict() and fitGravity()).
// Run: node scripts/blog-figures/gravity-od-matrix-reproduces-but-balancing-never-converges.mjs
import fs from 'node:fs';
import { predict, fitGravity } from '../../src/lib/sci/gravitymodel.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/gravity-od-matrix-reproduces-but-balancing-never-converges.md', import.meta.url);

// Every input below is printed in Dragu and Roman (2019), MATEC Web of Conferences 290: 06010 (CC BY 4.0).
const G = [200, 400, 100, 200];                       // zone productions g_i
const A = [300, 200, 200, 200];                       // zone attractions a_j
const D = [[3, 5, 7, 4], [5, 4, 8, 5], [7, 8, 3, 6], [4, 5, 6, 2]];   // distances d_ij, km (diagonal as printed)
const T4 = [[115, 28, 14, 43], [135, 140, 35, 90], [17, 8, 60, 15], [46, 19, 14, 121]]; // the paper's Table 4
const PAPER_CT = [[313, 195, 123, 269], [306, 202, 180, 212], [308, 202, 169, 221], [311, 197, 141, 251], [307, 203, 163, 227]];
const C = 2;                                          // the paper's "calibration parameter obtained from traffic survey"

const colT = (M) => [0, 1, 2, 3].map((j) => M.reduce((s, r) => s + r[j], 0));
const rowScale = (M) => M.map((r, i) => { const s = r.reduce((x, y) => x + y, 0); return r.map((v) => (v * G[i]) / s); });
const devi = (ct) => ct.reduce((s, v, j) => s + Math.abs(v - A[j]), 0);

// 1. The unbalanced seed, straight from the tool's predict(), then one row constraint.
const seed = G.map((gi, i) => A.map((aj, j) => predict({ k: 1, a: 1, b: 1, c: C }, gi, aj, D[i][j])));
const once = rowScale(seed);

// 2. Proper Furness (iterative proportional fitting): row constraint, column constraint, repeat.
let M = seed.map((r) => r.slice());
const furnCT = [];
for (let it = 1; it <= 10; it++) { M = rowScale(M); const ct = colT(M); furnCT.push(ct); M = M.map((r) => r.map((v, j) => (v * A[j]) / ct[j])); }

// 3. The gravity fit, from the tool, on the paper's own 16 published cells.
const names = ['Zone 1', 'Zone 2', 'Zone 3', 'Zone 4'];
const pairs = [];
for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) pairs.push({ o: names[i], d: names[j], mo: G[i], md: A[j], dist: D[i][j], flow: T4[i][j] });
const fit = fitGravity(pairs);
const fitOff = fitGravity(pairs.filter((_, k) => Math.floor(k / 4) !== k % 4));

// 4. The distance exponent each within-row ratio implies (the row balancing factor cancels).
const implied = [];
for (let i = 0; i < 4; i++) for (let j = 1; j < 4; j++) {
  if (D[i][j] === D[i][0]) continue;
  implied.push({ cell: `${i + 1}→${j + 1}`, c: Math.log((T4[i][j] / T4[i][0]) * (A[0] / A[j])) / Math.log(D[i][0] / D[i][j]), ref: T4[i][0] });
}

let md = fs.readFileSync(ART, 'utf8');

md = inject(md, 'cells', figure(chart({
  title: 'Table 4 against the tool, cell by cell', xLabel: 'Trips in the paper’s Table 4', yLabel: 'Trips from the tool',
  series: [
    { name: '', noLegend: true, kind: 'line', x: [0, 150], y: [0, 150], colour: 'var(--muted)', dash: '4 4' },
    { name: 'All 16 cells', kind: 'dots', x: T4.flat(), y: once.flat().map((v) => +v.toFixed(3)), size: 3.4 },
  ],
  xDomain: [0, 150], yDomain: [0, 150],
  desc: 'All sixteen published trip values against the origin-constrained gravity model computed with the tool. Every point sits on the one-to-one line; the largest gap is half a trip.', height: 270,
}), `Each of the sixteen published trips against the value the Gravity model tool gives for a model with exponent 1 on both masses and ${C} on distance, scaled so each row matches its production. The dashed line is one to one. The largest disagreement anywhere is ${Math.max(...once.flat().map((v, k) => Math.abs(v - T4.flat()[k]))).toFixed(3)} of a trip.`));

md = inject(md, 'converge', figure(chart({
  title: 'Distance from the attraction totals, iteration by iteration', xLabel: 'Iteration', yLabel: 'Total absolute gap (trips, log scale)',
  series: [
    { name: 'As published', kind: 'line', x: PAPER_CT.map((_, i) => i + 1), y: PAPER_CT.map((ct) => Math.log10(devi(ct))) },
    { name: 'Proper Furness balancing', kind: 'line', x: furnCT.map((_, i) => i + 1), y: furnCT.map((ct) => Math.log10(Math.max(devi(ct), 1e-6))) },
  ],
  xDomain: [1, 10], yDomain: [-6, 2.5], xTicks: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
  yTicks: [-6, -4, -2, 0, 2], yFmt: (t) => (t >= 0 ? String(10 ** t) : `10${'⁻'}${'⁰¹²³⁴⁵⁶⁷⁸⁹'[-t]}`),
  desc: 'The sum of absolute gaps between the column totals and the required attractions, against iteration number, for the published iterates and for correct iterative proportional fitting. The published series rises after iteration two; the correct one falls by a factor of about four each step.', height: 280,
}), `The sum over the four zones of |column total − required attraction|, in trips. Correct balancing falls by roughly a factor of four per step and is under a hundredth of a trip by iteration eight. The published sequence improves once and then gets worse.`));

md = inject(md, 'exponent', figure(chart({
  title: 'The distance exponent the published cells imply', xLabel: 'Trips in the reference cell of the same row', yLabel: 'Implied distance exponent',
  series: [
    { name: 'From a within-row ratio', kind: 'dots', x: implied.map((v) => v.ref), y: implied.map((v) => +v.c.toFixed(4)), size: 3.4 },
  ],
  xDomain: [0, 150], yDomain: [1, 2.9],
  hlines: [{ y: C, text: `the paper’s value, ${C}` }, { y: fit.ols.params.c, text: `unconstrained OLS fit, ${fit.ols.params.c.toFixed(2)}` }, { y: fit.ppml.params.c, text: `unconstrained PPML fit, ${fit.ppml.params.c.toFixed(2)}` }],
  desc: 'The distance exponent implied by each within-row ratio of published trips, plotted against the size of the reference cell. Rows with large reference cells land on two; small ones scatter. Both unconstrained fits land well below two.', height: 285,
}), `Within one origin row the balancing factor cancels, so each ratio of published trips gives the distance exponent on its own. The eleven informative ratios average ${(implied.reduce((s, v) => s + v.c, 0) / implied.length).toFixed(3)}; the scatter is largest where the reference cell is a small integer. Fitting the same sixteen cells with an unconstrained gravity model returns a much flatter decay.`));

fs.writeFileSync(ART, md);

// Numbers quoted in the article, printed so they can be checked against the text.
console.log('largest cell gap (trips)', Math.max(...once.flat().map((v, k) => Math.abs(v - T4.flat()[k]))).toFixed(4));
console.log('col totals after one row scaling', colT(once).map((v) => v.toFixed(2)).join(' '), 'paper:', PAPER_CT[0].join(' '));
console.log('published deviations', PAPER_CT.map(devi).join(' '));
console.log('furness deviations', furnCT.map((c) => devi(c).toFixed(3)).join(' '));
console.log('furness col totals it2', furnCT[1].map((v) => v.toFixed(2)).join(' '), 'it3', furnCT[2].map((v) => v.toFixed(1)).join(' '));
console.log('OLS  k', fit.ols.params.k.toExponential(3), 'a', fit.ols.params.a.toFixed(4), 'b', fit.ols.params.b.toFixed(4), 'c', fit.ols.params.c.toFixed(4), 'r2', fit.ols.r2.toFixed(4));
console.log('PPML k', fit.ppml.params.k.toExponential(3), 'a', fit.ppml.params.a.toFixed(4), 'b', fit.ppml.params.b.toFixed(4), 'c', fit.ppml.params.c.toFixed(4), 'pseudoR2', fit.ppml.pseudoR2.toFixed(4));
console.log('OLS se of ln d', fit.ols.coefs[3].se.toFixed(4), 'PPML se', fit.ppml.coefs[3].se.toFixed(4));
console.log('off-diagonal only: OLS c', fitOff.ols.params.c.toFixed(4), 'PPML c', fitOff.ppml.params.c.toFixed(4));
console.log('implied exponents', implied.map((v) => v.c.toFixed(3)).join(' '), 'mean', (implied.reduce((s, v) => s + v.c, 0) / implied.length).toFixed(4));
const tot = T4.flat().reduce((s, v) => s + v, 0), diag = [0, 1, 2, 3].reduce((s, i) => s + T4[i][i], 0);
console.log('intrazonal share', (100 * diag / tot).toFixed(1), '% of', tot, 'trips');
for (const m of [1, 1.5, 2, 3]) {
  const dd = D.map((r, i) => r.map((v, j) => (i === j ? v * m : v)));
  const s2 = rowScale(G.map((gi, i) => A.map((aj, j) => predict({ k: 1, a: 1, b: 1, c: C }, gi, aj, dd[i][j]))));
  console.log(`  intrazonal distance x${m}: share ${(100 * [0, 1, 2, 3].reduce((s, i) => s + s2[i][i], 0) / s2.flat().reduce((s, v) => s + v, 0)).toFixed(1)} %`);
}
