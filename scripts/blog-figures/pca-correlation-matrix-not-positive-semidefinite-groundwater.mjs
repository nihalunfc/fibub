// Figures for src/blog/discoveries/pca-correlation-matrix-not-positive-semidefinite-groundwater.md, made with the
// maths of the Mode decomposition tool (src/lib/sci/mode-decomposition.ts: eig, svd, podError).
// Run: node scripts/blog-figures/pca-correlation-matrix-not-positive-semidefinite-groundwater.mjs
import fs from 'node:fs';
import { eig, svd, podError } from '../../src/lib/sci/mode-decomposition.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/pca-correlation-matrix-not-positive-semidefinite-groundwater.md', import.meta.url);

// Inputs from the paper: Bourjila et al. (2024), BIO Web of Conferences 109, 01017,
// doi:10.1051/bioconf/202410901017 (CC BY 4.0). Table 2 is the lower triangle of the 15-variable correlation matrix,
// Table 3 the four retained components' eigenvalues and variance shares, Table 4 the rotated loadings of 13 variables.
const NAMES = ['Na', 'K', 'Mg', 'Ca', 'NH4', 'Cl', 'SO4', 'HCO3', 'NO3', 'NO2', 'PO4', 'SiO2', 'EC', 'TDS', 'pH'];
const LOWER = [
  [1],
  [0.79, 1],
  [0.84, 0.56, 1],
  [0.49, 0.20, 0.74, 1],
  [0.14, 0.24, 0.23, 0.18, 1],
  [0.99, 0.77, 0.85, 0.50, 0.16, 1],
  [0.38, 0.14, 0.69, 0.92, 0.20, 0.36, 1],
  [0.19, 0.02, 0.26, -0.01, -0.09, 0.14, 0.02, 1],
  [0.21, 0.18, 0.04, -0.15, 0.03, 0.19, -0.16, 0.12, 1],
  [0.26, 0.17, 0.11, -0.14, -0.05, 0.24, -0.12, 0.19, 0.33, 1],
  [0.18, 0.25, -0.06, -0.29, -0.03, 0.16, -0.36, 0.16, 0.61, 0.03, 1],
  [0.18, 0.22, -0.08, -0.26, -0.04, 0.16, -0.37, 0.14, 0.60, 0.05, 0.95, 1],
  [0.99, 0.75, 0.91, 0.60, 0.18, 0.99, 0.49, 0.19, 0.19, 0.15, 0.12, 0.12, 1],
  [0.97, 0.71, 0.93, 0.68, 0.18, 0.96, 0.58, 0.21, 0.15, 0.15, 0.07, 0.07, 0.99, 1],
  [-0.22, -0.04, -0.18, -0.26, 0.32, -0.19, -0.18, -0.37, -0.03, 0.05, -0.18, -0.23, -0.22, -0.25, 1],
];
const PAPER_PCT = [40.12, 23.21, 9.60, 8.12];
const PAPER_EIG = [5.22, 3.02, 1.25, 1.06];
const LOADINGS = { EC: [0.98, 0.02, 0.09, -0.02], Na: [0.97, 0.12, 0.04, -0.04], Cl: [0.96, 0.10, 0.04, 0.00], Mg: [0.92, -0.24, 0.13, -0.06], K: [0.78, 0.29, -0.15, 0.19], Ca: [0.63, -0.56, 0.28, 0.10], PO4: [0.13, 0.91, 0.07, -0.05], SiO2: [0.12, 0.90, 0.10, -0.05], NO3: [0.13, 0.67, 0.57, 0.03], SO4: [0.54, -0.64, 0.26, 0.10], NO2: [0.05, 0.05, 0.87, -0.08], HCO3: [0.22, 0.10, -0.03, -0.78], NH4: [0.25, -0.02, -0.10, 0.68] };

const N = NAMES.length;
const FULL = Array.from({ length: N }, () => new Array(N).fill(0));
for (let i = 0; i < N; i++) for (let j = 0; j <= i; j++) { FULL[i][j] = LOWER[i][j]; FULL[j][i] = LOWER[i][j]; }
const sub = (keep) => keep.map((i) => keep.map((j) => FULL[i][j]));
const spec = (M) => eig(M).values.map((z) => z.re).sort((x, y) => y - x);

// The 13 variables the loading table actually lists.
const KEEP13 = Object.keys(LOADINGS).map((n) => NAMES.indexOf(n)).sort((a, b) => a - b);
const R13 = sub(KEEP13);
const lam = spec(R13);
const p = KEEP13.length;

// Which two of the fifteen were dropped? Score every pair by how well its spectrum matches the printed one.
const pairs = [];
for (let a = 0; a < N; a++) for (let b = a + 1; b < N; b++) {
  const keep = [...Array(N).keys()].filter((i) => i !== a && i !== b);
  const ev = spec(sub(keep));
  pairs.push({ drop: NAMES[a] + ' + ' + NAMES[b], err: PAPER_EIG.reduce((s, w, k) => s + Math.abs(ev[k] - w), 0), ev });
}
pairs.sort((x, y) => x.err - y.err);

// Rounding budget: the printed cells are given to two decimals, so perturb each by up to +/- 0.005 and watch the spectrum.
let seed = 20241017;
const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
const draws = 3000, cols = [[], [], [], []], mins = [];
for (let t = 0; t < draws; t++) {
  const M = R13.map((r) => r.slice());
  for (let i = 0; i < p; i++) for (let j = 0; j < i; j++) { const d = (rnd() - 0.5) * 0.01; M[i][j] += d; M[j][i] += d; }
  const ev = spec(M);
  for (let k = 0; k < 4; k++) cols[k].push(ev[k]);
  mins.push(ev[p - 1]);
}
const q = (arr, f) => { const s = arr.slice().sort((x, y) => x - y); return s[Math.floor(f * (s.length - 1))]; };
const band = cols.map((c) => [q(c, 0.005), q(c, 0.995)]);

// Can one mistyped cell restore a valid correlation matrix?
let bestRepair = { minev: lam[p - 1], cell: null, to: null };
for (let i = 0; i < p; i++) for (let j = 0; j < i; j++) {
  for (let k = -100; k <= 100; k++) {
    const val = Math.round((R13[i][j] + k * 0.01) * 100) / 100;
    if (val < -1 || val > 1) continue;
    const M = R13.map((r) => r.slice()); M[i][j] = val; M[j][i] = val;
    const m = Math.min(...spec(M));
    if (m > bestRepair.minev) bestRepair = { minev: m, cell: NAMES[KEEP13[i]] + '-' + NAMES[KEEP13[j]], to: val };
  }
}

// Rotated loadings: communalities and the column sums of squares.
const comm = Object.fromEntries(Object.entries(LOADINGS).map(([k, v]) => [k, v.reduce((s, x) => s + x * x, 0)]));
const colSS = [0, 1, 2, 3].map((k) => Object.values(LOADINGS).reduce((s, v) => s + v[k] * v[k], 0));

// Figure 1: the scree plot, the printed values, and the rounding budget.
const idx = lam.map((_, i) => i + 1);
const fig1 = chart({
  title: 'Eigenvalues of the printed correlation matrix',
  xLabel: 'Component',
  yLabel: 'Eigenvalue',
  xDomain: [0.6, 13.4],
  xTicks: idx,
  series: [
    { name: 'From the matrix', x: idx, y: lam, kind: 'dots', size: 3.4, errors: idx.map((_, k) => (k < 4 ? (band[k][1] - band[k][0]) / 2 : 0)) },
    { name: 'Printed', x: [1, 2, 3, 4], y: PAPER_PCT.map((v) => (v / 100) * p), kind: 'dots', size: 5 },
  ],
  hlines: [{ y: 0, text: 'zero' }, { y: 1, text: 'Kaiser 1' }],
  desc: 'The thirteen eigenvalues fall from 5.22 to a last value below zero. The paper\'s four printed values sit close to the first four, but the second and third lie outside the two-decimal rounding bars.',
});

// Figure 2: identifying the two dropped variables.
const ranks = pairs.map((_, i) => i + 1);
const fig2 = chart({
  title: 'Which two variables were left out of the PCA',
  xLabel: 'All 105 pairs, best match first',
  yLabel: 'Mismatch with the printed eigenvalues',
  series: [{ name: 'Mismatch', x: ranks, y: pairs.map((pp) => pp.err), kind: 'line' }],
  vlines: [{ x: 1, text: pairs[0].drop }],
  desc: 'Dropping TDS and pH gives the closest match to the four printed eigenvalues of any of the 105 possible pairs. Dropping EC and pH is almost as good, because EC and TDS correlate at 0.99.',
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'scree', figure(fig1, "Figure 1. The eigenvalues of the paper's own printed correlation matrix for the thirteen variables its loading table lists, computed with the Mode decomposition tool's eigen solver. Bars on the first four show the spread over 3000 redraws of the matrix within two-decimal rounding. Large dots are the eigenvalues implied by the paper's printed variance percentages. The last eigenvalue is below zero, which no real correlation matrix allows."));
md = inject(md, 'dropped', figure(fig2, "Figure 2. The paper lists fifteen variables in its correlation matrix but thirteen in its loading table. Removing each of the 105 possible pairs and comparing the resulting four leading eigenvalues with the printed ones puts TDS and pH first of all 105, which is the pair the loading table itself omits. EC + pH comes a close second, because EC and TDS are nearly the same measurement."));
fs.writeFileSync(ART, md);

console.log('p =', p, 'trace =', lam.reduce((a, b) => a + b, 0).toFixed(10));
console.log('eigenvalues:', lam.map((v) => +v.toFixed(4)).join(' '));
console.log('variance %:', lam.slice(0, 4).map((v) => ((100 * v) / p).toFixed(2)).join(' '), ' paper:', PAPER_PCT.join(' '));
console.log('paper eigenvalues from its percentages:', PAPER_PCT.map((x) => ((x / 100) * p).toFixed(4)).join(' '));
console.log('rounding bands:', band.map((b, k) => `l${k + 1} [${b[0].toFixed(4)}, ${b[1].toFixed(4)}] paper ${((PAPER_PCT[k] / 100) * p).toFixed(4)} inside=${(PAPER_PCT[k] / 100) * p >= b[0] && (PAPER_PCT[k] / 100) * p <= b[1]}`).join('\n'));
console.log('smallest eigenvalue', lam[p - 1].toFixed(5), '; negative in', (mins.filter((v) => v < 0).length / draws * 100).toFixed(1) + '% of 3000 redraws; band', q(mins, 0.005).toFixed(4), 'to', q(mins, 0.995).toFixed(4));
console.log('best single-cell repair:', JSON.stringify(bestRepair), '(still negative, so no one cell fixes it)');
console.log('best three pairs:', pairs.slice(0, 3).map((pp) => `${pp.drop} (${pp.err.toFixed(4)})`).join(', '));
console.log('sum of the four leading eigenvalues', lam.slice(0, 4).reduce((a, b) => a + b, 0).toFixed(4), '; printed sum', PAPER_EIG.reduce((a, b) => a + b, 0).toFixed(2), '; rotated column sums of squares', colSS.map((v) => v.toFixed(4)).join(' '), 'total', colSS.reduce((a, b) => a + b, 0).toFixed(4));
console.log('communalities:', Object.entries(comm).map(([k, v]) => `${k} ${v.toFixed(3)}`).join('  '));
console.log('all communalities below 1:', Object.values(comm).every((v) => v < 1));
const S = lam.filter((v) => v > 0).map(Math.sqrt);
console.log('rank-4 POD error on the standardised data:', (100 * podError(S, 4)).toFixed(2) + '%');
console.log('singular values of the printed matrix (first and last):', svd(R13).S.slice(0, 1).map((v) => v.toFixed(4)).join(''), svd(R13).S.slice(-1).map((v) => v.toFixed(5)).join(''));
