// Figures for src/blog/discoveries/kulon-progo-location-quotient-table-recovers-commodity-shares-one-negative.md
// The identity behind it: a location quotient is LQ(i,j) = (x(i,j)/x(i,.)) / (s(j)), so for every region i,
// the shares of the reference area must satisfy sum_j s(j) * LQ(i,j) = 1. Published LQ rows therefore
// over-determine the reference area's own commodity mix. The forward direction is checked with the maths of
// the Shift-share tool (src/lib/sci/lq.ts).
// Run: node scripts/blog-figures/kulon-progo-location-quotient-table-recovers-commodity-shares-one-negative.mjs
import fs from 'node:fs';
import { analyse } from '../../src/lib/sci/lq.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/kulon-progo-location-quotient-table-recovers-commodity-shares-one-negative.md', import.meta.url);

// Table 2 of Rachmawatie and Aprianti (2023), E3S Web of Conferences 444: 02031 (CC BY 4.0): the location
// quotient of each food crop in each of the twelve sub-districts of Kulon Progo. A dash in the paper (no
// figure printed) is read here as zero, which makes that row's identity an inequality rather than an equality.
const CROPS = ['Rice', 'Upland rice', 'Corn', 'Soybean', 'Peanut', 'Green bean', 'Cassava', 'Sweet potato'];
const DASH = null;
const ROWS = [
  ['Temon', 1.57, 0.24, 0.28, 0.01, 1.70, 0.16, 0.14, 1.15],
  ['Wates', 1.58, 0.42, 0.43, 0.04, 0.73, 0.05, 0.06, 0.14],
  ['Panjatan', 1.36, 1.39, 0.86, 0.39, 1.02, DASH, 0.31, 0.97],
  ['Galur', 1.46, 3.82, 0.04, 3.77, 0.12, 0.04, 0.33, 0.21],
  ['Lendah', 0.94, DASH, 1.62, 2.06, 0.98, 0.33, 0.78, 0.31],
  ['Sentolo', 0.89, 0.76, 2.77, 0.44, 0.10, 1.65, 0.42, DASH],
  ['Pengasih', 0.57, 1.38, 1.77, 0.22, 2.62, 1.51, 1.53, 2.33],
  ['Kokap', 0.17, 0.36, 0.39, 0.08, 3.92, 0.91, 3.20, 3.26],
  ['Girimulyo', 0.49, 0.30, 0.37, 0.15, 0.68, 1.96, 3.20, 2.57],
  ['Nanggulan', 1.31, DASH, 0.55, 2.98, 0.00, 1.29, 0.44, 0.08],
  ['Kalibawang', 0.76, 0.89, 0.37, 0.67, 0.91, 1.87, 1.92, 0.69],
  ['Samigaluh', 1.35, 3.13, 1.04, 0.00, 0.60, 0.02, 0.25, 1.09],
];
const NAMES = ROWS.map((r) => r[0]);
const LQ = ROWS.map((r) => r.slice(1).map((v) => (v === null ? 0 : v)));
const complete = ROWS.map((r, i) => (r.slice(1).includes(DASH) ? -1 : i)).filter((i) => i >= 0);
const n = CROPS.length;

const rowFit = (s) => LQ.map((r) => r.reduce((t, v, j) => t + v * s[j], 0));

// --- Square solve on the eight rows with no dash: eight equations, eight unknown shares.
function gauss(M) {
  const N = M.length;
  for (let c = 0; c < N; c++) {
    let p = c; for (let i = c + 1; i < N; i++) if (Math.abs(M[i][c]) > Math.abs(M[p][c])) p = i;
    [M[c], M[p]] = [M[p], M[c]];
    for (let i = 0; i < N; i++) { if (i === c) continue; const f = M[i][c] / M[c][c]; for (let j = c; j <= N; j++) M[i][j] -= f * M[c][j]; }
  }
  return M.map((r, i) => r[N] / r[i]);
}
const sExact = gauss(complete.map((i) => [...LQ[i], 1]));

// --- Least squares over all twelve rows with the shares forced non-negative and summing to one.
function fitNonNegative() {
  let s = new Array(n).fill(1 / n);
  const AtA = [], At1 = [];
  for (let i = 0; i < n; i++) { AtA.push(CROPS.map((_, j) => LQ.reduce((t, r) => t + r[i] * r[j], 0))); At1.push(LQ.reduce((t, r) => t + r[i], 0)); }
  const L = Math.max(...AtA.map((r) => r.reduce((a, b) => a + Math.abs(b), 0)));
  for (let it = 0; it < 400000; it++) {
    const gr = s.map((_, i) => 2 * (AtA[i].reduce((t, v, j) => t + v * s[j], 0) - At1[i]));
    for (let i = 0; i < n; i++) s[i] = Math.max(0, s[i] - gr[i] / (2 * L));
    const tot = s.reduce((a, b) => a + b, 0), k = (1 - tot) / n;
    for (let i = 0; i < n; i++) s[i] = Math.max(0, s[i] + k);
  }
  return s;
}
const sFit = fitNonNegative();

// --- Rounding budget: each LQ is printed to 0.01, so one unit in the last place is 0.005 either way.
// Worst case for a row is 0.005 * sum(s) = 0.005; the typical (root-sum-square) size is below.
const HALF = 0.005;
const budgetRms = (s) => HALF / Math.sqrt(3) * Math.sqrt(s.reduce((t, v) => t + v * v, 0));
const fitExact = rowFit(sExact), fitNN = rowFit(sFit);
const rms = (f, use) => Math.sqrt(use.reduce((t, i) => t + (f[i] - 1) ** 2, 0) / use.length);
const all = LQ.map((_, i) => i);

// --- Forward check with the Shift-share tool's own maths: rebuild one sub-district's production table from
// the recovered shares and see whether the tool gives the published location quotients back.
const SCALE = 100000;                        // an arbitrary size for the region; the LQ does not depend on it
const forward = (i, s) => {
  const rows = CROPS.map((name, j) => ({ name, r0: Math.round(SCALE * s[j] * LQ[i][j]), r1: NaN, n0: Math.round(SCALE * s[j]), n1: NaN }));
  const res = analyse(rows), N0 = rows.reduce((t, r) => t + r.n0, 0);
  // The identity, read straight off the tool's own output: reference shares weighted by its own quotients.
  const identity = res.rows.reduce((t, r) => t + (r.n0 / N0) * r.lq0, 0);
  return { rows, lq: res.rows.map((r) => +r.lq0.toFixed(2)), spec: +res.specialisation.toFixed(4), identity: +identity.toFixed(12) };
};
const temon = forward(0, sFit), kokap = forward(7, sFit);
// The tool will not even accept the table the exact solve implies: two of its shares are negative.
let refusal = '';
try { forward(0, sExact); } catch (e) { refusal = e.message; }

const fig1 = chart({
  title: 'Commodity shares recovered from the published LQ table',
  xLabel: 'Food crop (in the order the paper prints them)', yLabel: 'Share of the reference area',
  series: [
    { name: 'Exact solve, 8 complete rows', kind: 'dots', x: CROPS.map((_, j) => j + 1), y: sExact.map((v) => +v.toFixed(5)), size: 5 },
    { name: 'All 12 rows, shares kept ≥ 0', kind: 'dots', x: CROPS.map((_, j) => j + 1), y: sFit.map((v) => +v.toFixed(5)), size: 5 },
  ],
  xDomain: [0.5, 8.5], yDomain: [-0.12, 0.62], xTicks: CROPS.map((_, j) => j + 1),
  hlines: [{ y: 0, text: 'a share cannot go below here' }],
  desc: 'The eight commodity shares that the published location-quotient table implies. Six are stable and plausible; soybean and sweet potato come out negative on the exact solve and are pushed to the boundary when shares are forced to be non-negative.',
  height: 260,
});

const fig2 = chart({
  title: 'Each sub-district row against the identity it must satisfy',
  xLabel: 'Sub-district (in the order the paper prints them)', yLabel: 'Σ share × LQ, which must be 1',
  series: [
    { name: 'From the exact solve', kind: 'dots', x: all.map((i) => i + 1), y: fitExact.map((v) => +v.toFixed(4)), size: 5 },
    { name: 'Shares kept ≥ 0', kind: 'dots', x: all.map((i) => i + 1), y: fitNN.map((v) => +v.toFixed(4)), size: 5 },
  ],
  xDomain: [0.5, 12.5], yDomain: [0.88, 1.07], xTicks: all.map((i) => i + 1),
  bands: [{ x0: 0.5, x1: 12.5, text: '' }],
  hlines: [{ y: 1, text: 'the identity' }, { y: 1 - 2 * budgetRms(sFit), text: 'twice the rounding budget' }, { y: 1 + 2 * budgetRms(sFit), text: '' }],
  desc: 'For each of the twelve sub-districts, the sum of recovered share times printed location quotient. It has to equal one for the eight complete rows and be at most one for the four with a dash. The exact solve fits its own eight rows by construction and the four held back land below one, as they must; forcing the shares to be non-negative moves every row off the line by far more than the rounding of the table allows.',
  height: 260,
});

console.log(JSON.stringify({
  completeRows: complete.map((i) => NAMES[i]),
  sExact: sExact.map((v, j) => [CROPS[j], +v.toFixed(5)]), sumExact: +sExact.reduce((a, b) => a + b, 0).toFixed(5),
  sFit: sFit.map((v, j) => [CROPS[j], +v.toFixed(5)]), sumFit: +sFit.reduce((a, b) => a + b, 0).toFixed(5),
  fitExact: NAMES.map((na, i) => [na, +fitExact[i].toFixed(4)]),
  fitNN: NAMES.map((na, i) => [na, +fitNN[i].toFixed(4)]),
  rmsExactHeldBack: +rms(fitExact, all.filter((i) => !complete.includes(i))).toFixed(5),
  rmsNNall: +rms(fitNN, all).toFixed(5), maxNN: +Math.max(...fitNN.map((f) => Math.abs(f - 1))).toFixed(5),
  budgetRms: +budgetRms(sFit).toFixed(5), budgetWorst: HALF,
  ratioToBudget: +(rms(fitNN, all) / budgetRms(sFit)).toFixed(1),
  temonLq: temon.lq, temonPaper: LQ[0], temonProduction: temon.rows.map((r) => [r.name, r.r0, r.n0]), temonSpecialisation: temon.spec, identityTemon: temon.identity, identityKokap: kokap.identity,
  kokapLq: kokap.lq, kokapPaper: LQ[7], refusal,
}, null, 1));

if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'shares', figure(fig1, 'Figure 1. The reference area’s commodity shares implied by the paper’s location-quotient table, solved two ways. Rice, cassava and corn come out the same whichever way it is solved; soybean and sweet potato are negative on the exact solve, which no real production table can be.'));
  md = inject(md, 'rows', figure(fig2, 'Figure 2. Every row of a location-quotient table must satisfy the same identity: the reference shares weighted by that row’s quotients come to exactly one. The eight complete rows fix the shares; the four rows with a dash were held back and land below one, as a partial row must. Once the shares are held at or above zero, no row sits inside the rounding of the printed table.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
