// Figures for src/blog/discoveries/ahp-groundwater-weights-are-column-averages-not-the-eigenvector.md,
// made with the maths of the Matrix calculator (src/lib/sci/matrix.ts: exact rational row reduction, the exact
// characteristic polynomial and the eigenvalues/eigenvectors behind "Eigenvalues and eigenvectors").
// Run: node scripts/blog-figures/ahp-groundwater-weights-are-column-averages-not-the-eigenvector.mjs
import fs from 'node:fs';
import { parseMatrix, charPoly, eigen, toFloat, eigenvalues } from '../../src/lib/sci/matrix.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/ahp-groundwater-weights-are-column-averages-not-the-eigenvector.md', import.meta.url);

// Inputs from the paper: Dapar and Espina (2026), ETASR 16(1): 32570-32576, doi:10.48084/etasr.15265 (CC BY 4.0).
// Table III, the 6 x 6 pairwise comparison matrix, with the reciprocals restored to exact fractions (the paper
// prints them rounded to two decimals: 0.33, 0.20, 0.50). Table IV, the six criterion weights.
const NAMES = ['Slope', 'Rainfall', 'Drainage density', 'Soil', 'Lithology', 'LU/LC'];
const SHORT = ['Slope', 'Rain', 'Drain', 'Soil', 'Lith', 'LU/LC'];
const EXACT = '1 1 1 3 2 3\n1 1 1 5 2 5\n1 1 1 3 3 3\n1/3 1/5 1/3 1 2 2\n1/2 1/2 1/3 1/2 1 2\n1/3 1/5 1/3 1/2 1/2 1';
const PRINTED = '1 1 1 3 2 3\n1 1 1 5 2 5\n1 1 1 3 3 3\n0.33 0.20 0.33 1 2 2\n0.50 0.50 0.33 0.50 1 2\n0.33 0.20 0.33 0.50 0.50 1';
const PAPER_W = [0.2259, 0.2723, 0.2417, 0.1012, 0.0984, 0.0605];
const PAPER_CI = 0.0477, PAPER_CR = 0.038, RI6 = 1.24; // RI 1.24 for n = 6 is Saaty's published random index
const N = 6;

const lmaxOf = (F) => { const ev = eigenvalues(F); return ev.reduce((b, z) => (z.re > b.re ? z : b), ev[0]).re; };
const ciOf = (l) => (l - N) / (N - 1);
const colAvg = (F) => { const cs = F[0].map((_, j) => F.reduce((s, r) => s + r[j], 0)); return F.map((r) => r.reduce((s, x, j) => s + x / cs[j], 0) / N); };
const geoMean = (F) => { const g = F.map((r) => Math.exp(r.reduce((s, x) => s + Math.log(x), 0) / N)), t = g.reduce((a, b) => a + b, 0); return g.map((x) => x / t); };
const powerIter = (F, steps) => { let v = Array(N).fill(1 / N); const out = []; for (let k = 0; k < steps; k++) { const u = F.map((r) => r.reduce((s, x, j) => s + x * v[j], 0)), s = u.reduce((a, b) => a + b, 0); v = u.map((x) => x / s); out.push(v.slice()); } return out; };
const lamFromWeights = (F, w) => F.reduce((s, r, i) => s + r.reduce((t, x, j) => t + x * w[j], 0) / w[i], 0) / N;

const A = parseMatrix(EXACT), F = toFloat(A);
const P = parseMatrix(PRINTED), FP = toFloat(P);
const eg = eigen(A);
const lmax = lmaxOf(F), lmaxP = lmaxOf(FP);
const vec = powerIter(F, 3000).at(-1);
const ca = colAvg(F), gm = geoMean(F);
const lamPaper = lamFromWeights(F, PAPER_W);

// Figure 1: how far each standard weighting method sits from the printed weights.
const idx = [1, 2, 3, 4, 5, 6];
const fig1 = chart({
  title: 'Distance from the paper’s printed weights', xLabel: 'Criterion', yLabel: 'Method weight − printed weight',
  series: [
    { name: 'Column average', kind: 'dots', x: idx, y: ca.map((x, i) => +(x - PAPER_W[i]).toFixed(6)), size: 5 },
    { name: 'Eigenvector', kind: 'dots', x: idx, y: vec.map((x, i) => +(x - PAPER_W[i]).toFixed(6)), size: 5 },
    { name: 'Geometric mean', kind: 'dots', x: idx, y: gm.map((x, i) => +(x - PAPER_W[i]).toFixed(6)), size: 5 },
  ],
  xDomain: [0.6, 6.4], yDomain: [-0.008, 0.008], xTicks: idx, xFmt: (t) => SHORT[t - 1] ?? '',
  hlines: [{ y: 0, text: '' }], height: 270,
  desc: 'For each of the six criteria, the gap between the paper’s printed weight and the weight each standard AHP method gives. The column-average points sit on zero; the eigenvector and geometric-mean points are up to 0.005 and 0.006 away.',
});

// Figure 2: the consistency ratio as the two "5" judgements for rainfall are varied over Saaty's whole scale.
const scale = [1, 2, 3, 4, 5, 6, 7, 8, 9];
const crScan = scale.map((v) => { const M = toFloat(parseMatrix(EXACT)); M[1][3] = v; M[3][1] = 1 / v; M[1][5] = v; M[5][1] = 1 / v; return +(ciOf(lmaxOf(M)) / RI6).toFixed(5); });
const crSoil = scale.map((v) => { const M = toFloat(parseMatrix(EXACT)); M[1][3] = v; M[3][1] = 1 / v; return +(ciOf(lmaxOf(M)) / RI6).toFixed(5); });
const fig2 = chart({
  title: 'The consistency ratio never reaches its own limit', xLabel: 'Rainfall judgement on Saaty’s 1–9 scale', yLabel: 'Consistency ratio, CR',
  series: [
    { name: 'Both rainfall 5s changed', kind: 'line', x: scale, y: crScan },
    { name: 'Only rainfall vs soil', kind: 'line', x: scale, y: crSoil },
  ],
  xDomain: [1, 9], yDomain: [0, 0.11], xTicks: scale, hlines: [{ y: 0.1, text: 'CR = 0.10, the usual limit' }],
  vlines: [{ x: 5, text: 'as published', left: true }], height: 280,
  desc: 'The consistency ratio of the published matrix as the rainfall judgements are moved across Saaty’s whole 1 to 9 scale. Every value stays below 0.0705, well under the 0.10 limit, so the consistency test could not have failed.',
});

// Figure 3: the power method, which is how a tool finds the principal eigenvector, on this matrix.
const steps = powerIter(F, 12);
const errs = steps.map((v) => Math.max(...v.map((x, i) => Math.abs(x - vec[i]))));
const mods = eigenvalues(F).map((z) => Math.hypot(z.re, z.im)).sort((a, b) => b - a);
const ratio = mods[1] / mods[0];
const fig3 = chart({
  title: 'Power method: error falls by a factor of 5.7 each pass', xLabel: 'Multiplications by the matrix', yLabel: 'Largest weight error',
  series: [
    { name: 'Power method', kind: 'dots', x: steps.map((_, i) => i + 1), y: errs.map((e) => +Math.log10(e).toFixed(4)), size: 4 },
    { name: 'Predicted, |λ₂|/λ₁ per pass', kind: 'line', x: [1, 12], y: [Math.log10(errs[0]), +(Math.log10(errs[0]) + 11 * Math.log10(ratio)).toFixed(4)], dash: '4 4' },
  ],
  xDomain: [1, 12], yDomain: [-11, -1], yFmt: (t) => `1e${Math.round(t)}`, height: 280,
  desc: 'The largest error in the six weights after each multiplication by the comparison matrix, on a logarithmic scale. It falls by the ratio of the second to the first eigenvalue, 0.176, every pass, so six passes already settle all four printed decimals.',
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'weights', figure(fig1, 'Figure 1. For each criterion, the gap between the paper’s printed weight and the weight each standard AHP method gives. The column-average points lie on zero (worst gap 0.00004, which is rounding); the exact eigenvector is up to 0.0051 away and the row geometric mean up to 0.0060.'));
md = inject(md, 'crscan', figure(fig2, 'Figure 2. The consistency ratio of the published matrix as the two rainfall judgements are moved across Saaty’s whole 1 to 9 scale. The highest value reached is 0.0704, so no choice of that judgement could have failed the CR < 0.10 test.'));
md = inject(md, 'power', figure(fig3, 'Figure 3. How a tool actually finds these weights: repeated multiplication by the comparison matrix. The error falls by |λ₂|/λ₁ = 0.176 per pass, so six passes fix all four printed decimals.'));
fs.writeFileSync(ART, md);

const show = (a) => a.map((x) => x.toFixed(6)).join(' ');
console.log('lmax exact reciprocals', lmax.toFixed(6), 'CI', ciOf(lmax).toFixed(6), 'CR', (ciOf(lmax) / RI6).toFixed(6));
console.log('lmax printed 2dp      ', lmaxP.toFixed(6), 'CI', ciOf(lmaxP).toFixed(6), 'CR', (ciOf(lmaxP) / RI6).toFixed(6));
console.log('lambda from printed weights', lamPaper.toFixed(6), 'CI', ciOf(lamPaper).toFixed(6), 'CR', (ciOf(lamPaper) / RI6).toFixed(6), '(paper CI', PAPER_CI, 'CR', PAPER_CR + ')');
console.log('eigenvector', show(vec));
console.log('column avg ', show(ca), 'max gap', Math.max(...ca.map((x, i) => Math.abs(x - PAPER_W[i]))).toExponential(2));
console.log('geo mean   ', show(gm), 'max gap', Math.max(...gm.map((x, i) => Math.abs(x - PAPER_W[i]))).toFixed(5));
console.log('eig gap max', Math.max(...vec.map((x, i) => Math.abs(x - PAPER_W[i]))).toFixed(5), 'worst relative %', Math.max(...vec.map((x, i) => (Math.abs(x - PAPER_W[i]) / PAPER_W[i]) * 100)).toFixed(2));
console.log('char poly lambda^4 coefficient: exact', charPoly(A)[4].toString(true), '| printed', charPoly(P)[4].toString(true));
console.log('|eigs|', mods.map((x) => x.toFixed(4)).join(' '), 'ratio', ratio.toFixed(4));
console.log('CR scan', scale.map((v, i) => `${v}:${crScan[i]}`).join(' '));
console.log('tool shows lambda 6.23549, unit vector', eg.eigs[0].vectors[0].map((z) => z.re.toFixed(6)).join(' '));
console.log('ranking paper', PAPER_W.map((w, i) => [NAMES[i], w]).sort((a, b) => b[1] - a[1]).map((r) => r[0]).join(' > '));
console.log('ranking eigen', vec.map((w, i) => [NAMES[i], w]).sort((a, b) => b[1] - a[1]).map((r) => r[0]).join(' > '));
