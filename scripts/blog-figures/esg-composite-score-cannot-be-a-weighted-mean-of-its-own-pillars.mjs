// Figures for src/blog/discoveries/esg-composite-score-cannot-be-a-weighted-mean-of-its-own-pillars.md
// Made with the maths of the Descriptive statistics tool (src/lib/sci/descriptive-stats.ts: describe, moments)
// and the symmetric eigen-solver behind the Eigen visualiser (src/lib/sci/eigen-visualiser.ts: jacobi).
// Run: node scripts/blog-figures/esg-composite-score-cannot-be-a-weighted-mean-of-its-own-pillars.mjs
import fs from 'node:fs';
import { describe } from '../../src/lib/sci/descriptive-stats.ts';
import { jacobi } from '../../src/lib/sci/eigen-visualiser.ts';
import { chart, figure, inject, COLOURS } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/esg-composite-score-cannot-be-a-weighted-mean-of-its-own-pillars.md', import.meta.url);

// ---------------------------------------------------------------- inputs (all from the paper's Tables 1 and 2)
// Fu, J. (2024), SHS Web of Conferences 181: 02002, doi:10.1051/shsconf/202418102002 (CC BY 4.0).
// Table 1: label, mean, median, min, max, SD.
const T1 = [
  ['Return (%)', 2.107, -0.237, -71.505, 1614.194, 21.171],
  ['Volatility (%)', 46.241, 40.303, 0.0, 2698.939, 43.580],
  ['ESG score', 5.993, 5.950, 1.900, 9.750, 0.819],
  ['E score', 1.721, 1.100, 0.0, 10.0, 2.048],
  ['S score', 4.021, 3.960, 0.0, 10.0, 1.852],
  ['G score', 6.406, 6.460, 0.0, 10.0, 1.019],
  ['LogSize', 22.694, 22.457, 19.477, 28.577, 1.134],
  ['B/M', 0.477, 0.389, -1.616, 3.972, 0.357],
  ['ROE (%)', 0.699, 7.013, -15824.416, 1104.102, 176.004],
  ['LEV', 0.430, 0.418, 0.008, 1.545, 0.213],
  ['I/A', 0.046, 0.032, 0.0, 0.520, 0.048],
  ['Age (years)', 11.873, 10.0, 1.0, 33.0, 8.552],
];
const NOBS = 248208;                                   // the larger of the paper's two regression samples
const mE = 1.721, mS = 4.021, mG = 6.406, mX = 5.993;  // pillar and composite means
const sE = 2.048, sS = 1.852, sG = 1.019, sX = 0.819;  // pillar and composite SDs
const rES = 0.352, rEG = 0.197, rSG = 0.191;           // Table 2, pillar-pillar
const rXE = 0.578, rXS = 0.812, rXG = 0.535;           // Table 2, composite-pillar
const C = [[sE * sE, rES * sE * sS, rEG * sE * sG], [rES * sE * sS, sS * sS, rSG * sS * sG], [rEG * sE * sG, rSG * sS * sG, sG * sG]];

// ---------------------------------------------------------------- 1. Popoviciu headroom on all 12 rows
// var <= (mean - min)(max - mean) bounds the POPULATION variance; a sample SD may exceed it by sqrt(n/(n-1)).
const pop = T1.map(([, m, , mn, mx]) => Math.sqrt((m - mn) * (mx - m)));
const ceil = pop.map((p) => p * Math.sqrt(NOBS / (NOBS - 1)));
const ratio = T1.map(([, , , , , sd], i) => ceil[i] / sd);
const head = describe(ratio);

// ---------------------------------------------------------------- 2. the weights the three pillar means force
// w . (mE, mS, mG) = mX with w >= 0 and sum w = 1 is a line segment; parametrise it by wE.
const wSof = (wE) => (mX - mG - wE * (mE - mG)) / (mS - mG);
const wEmax = (mX - mG) / (mE - mG);                   // where wS hits 0
const row = (wE) => {
  const wS = wSof(wE), w = [wE, wS, 1 - wE - wS];
  const cov = [0, 1, 2].map((k) => w.reduce((s, a, i) => s + a * C[i][k], 0));
  const sd = Math.sqrt(w.reduce((s, a, i) => s + a * w.reduce((t, b, j) => t + b * C[i][j], 0), 0));
  return { w, cov, sd, rho: cov.map((c, k) => c / (sX * [sE, sS, sG][k])), rhoOwn: cov.map((c, k) => c / (sd * [sE, sS, sG][k])) };
};
const WE = Array.from({ length: 201 }, (_, i) => (i / 200) * wEmax);
const R = WE.map(row);
const sdNeeded = row(0).cov[2] / sG;                   // the sigma that would make rho(ESG,G) exactly 1 at wE = 0

// ---------------------------------------------------------------- 3. the weights the printed correlations force
const solve3 = (A, b) => {
  const M = A.map((r, i) => [...r, b[i]]);
  for (let i = 0; i < 3; i++) {
    let p = i; for (let k = i + 1; k < 3; k++) if (Math.abs(M[k][i]) > Math.abs(M[p][i])) p = k;
    [M[i], M[p]] = [M[p], M[i]];
    for (let k = 0; k < 3; k++) { if (k === i) continue; const f = M[k][i] / M[i][i]; for (let j = i; j < 4; j++) M[k][j] -= f * M[i][j]; }
  }
  return [0, 1, 2].map((i) => M[i][3] / M[i][i]);
};
const wCorr = solve3(C, [rXE * sX * sE, rXS * sX * sS, rXG * sX * sG]);
const meanCorr = wCorr[0] * mE + wCorr[1] * mS + wCorr[2] * mG;
const sdCorr = Math.sqrt(wCorr.reduce((s, a, i) => s + a * wCorr.reduce((t, b, j) => t + b * C[i][j], 0), 0));

// ---------------------------------------------------------------- 4. a simulated panel, summarised by the tool
// Our own simulation: 40,000 firm-years of E, S, G with the paper's means, SDs and pillar correlations
// (Gaussian, clipped to the 0-10 score range the paper's min and max show), then the mean-forced composite.
let seed = 181022;
const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
const gauss = () => Math.sqrt(-2 * Math.log(rnd() + 1e-12)) * Math.cos(2 * Math.PI * rnd());
const L = (() => { // Cholesky of the pillar correlation matrix
  const A = [[1, rES, rEG], [rES, 1, rSG], [rEG, rSG, 1]], T = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
  for (let i = 0; i < 3; i++) for (let j = 0; j <= i; j++) {
    let s = A[i][j]; for (let k = 0; k < j; k++) s -= T[i][k] * T[j][k];
    T[i][j] = i === j ? Math.sqrt(s) : s / T[j][j];
  }
  return T;
})();
const N = 40000, wMid = row(wEmax / 2).w;
const colE = [], colS = [], colG = [], colX = [];
for (let i = 0; i < N; i++) {
  const z = [gauss(), gauss(), gauss()];
  const u = L.map((r) => r.reduce((s, v, k) => s + v * z[k], 0));
  const e = Math.min(10, Math.max(0, mE + sE * u[0])), s = Math.min(10, Math.max(0, mS + sS * u[1])), g = Math.min(10, Math.max(0, mG + sG * u[2]));
  colE.push(e); colS.push(s); colG.push(g); colX.push(wMid[0] * e + wMid[1] * s + wMid[2] * g);
}
const dE = describe(colE), dS = describe(colS), dG = describe(colG), dX = describe(colX);

// ---------------------------------------------------------------- 5. is the printed 12 x 12 matrix a real one?
const NM = ['ESG', 'E', 'S', 'G', 'Return', 'LogSize', 'B/M', 'ROE', 'LEV', 'I/A', 'Age', 'Volatility'];
const RR = [
  [1, 0.578, 0.812, 0.535, 0.005, 0.253, -0.051, 0.041, -0.147, 0.145, -0.165, -0.003],
  [0.578, 1, 0.352, 0.197, -0.002, 0.318, 0.113, 0.010, 0.063, 0.082, 0.058, -0.037],
  [0.812, 0.352, 1, 0.191, 0.011, 0.143, -0.093, 0.023, -0.147, 0.145, -0.260, 0.033],
  [0.535, 0.197, 0.191, 1, -0.013, 0.222, 0.077, 0.042, 0.007, 0.061, 0.022, -0.062],
  [0.005, -0.002, 0.011, -0.013, 1, 0.039, -0.075, 0.008, -0.028, 0.019, -0.046, 0.553],
  [0.253, 0.318, 0.143, 0.222, 0.039, 1, 0.060, 0.038, 0.158, 0.062, 0.158, -0.015],
  [-0.051, 0.113, -0.093, 0.077, -0.075, 0.060, 1, 0.041, 0.213, -0.181, 0.297, -0.177],
  [0.041, 0.010, 0.023, 0.042, 0.008, 0.038, 0.041, 1, -0.070, 0.030, -0.039, 0.001],
  [-0.147, 0.063, -0.147, 0.007, -0.028, 0.158, 0.213, -0.070, 1, -0.117, 0.308, -0.073],
  [0.145, 0.082, 0.145, 0.061, 0.019, 0.062, -0.181, 0.030, -0.117, 1, -0.253, 0.049],
  [-0.165, 0.058, -0.260, 0.022, -0.046, 0.158, 0.297, -0.039, 0.308, -0.253, 1, -0.133],
  [-0.003, -0.037, 0.033, -0.062, 0.553, -0.015, -0.177, 0.001, -0.073, 0.049, -0.133, 1],
];
const eig = jacobi(RR).values.slice().sort((a, b) => b - a);
const twins = [];
for (let i = 0; i < 12; i++) for (let j = i + 1; j < 12; j++) {
  const same = []; for (let k = 0; k < 12; k++) { if (k === i || k === j) continue; if (RR[i][k] === RR[j][k]) same.push(NM[k]); }
  if (same.length >= 2) twins.push(`${NM[i]} and ${NM[j]}: ${same.join(', ')}`);
}

// ---------------------------------------------------------------- figures
const pct = (v) => `${v.toFixed(0)}`;
const fig1 = chart({
  title: 'What the three pillar means force the composite to be',
  xLabel: 'weight on the E pillar', yLabel: 'correlation of the composite with a pillar',
  width: 560, height: 310,
  xDomain: [0, wEmax], yDomain: [0.2, 1.25],
  hlines: [{ y: 1, text: 'no correlation can exceed 1' }],
  series: [
    { name: 'with G (implied)', x: WE, y: R.map((d) => d.rho[2]) },
    { name: 'with S (implied)', x: WE, y: R.map((d) => d.rho[1]) },
    { name: 'with E (implied)', x: WE, y: R.map((d) => d.rho[0]) },
    { name: 'printed in Table 2', x: [0, wEmax, NaN, 0, wEmax, NaN, 0, wEmax], y: [rXG, rXG, NaN, rXS, rXS, NaN, rXE, rXE], dash: '5 4', colour: 'var(--muted)' },
  ],
  desc: 'Implied composite-pillar correlations against the weight on E, over the whole range of weights that reproduce the printed composite mean. The curve for G stays above 1 everywhere.',
});
const fig2 = chart({
  title: 'Popoviciu headroom: every row of Table 1 passes',
  xLabel: 'row of Table 1', yLabel: 'variance ceiling ÷ printed SD',
  width: 560, height: 300,
  xDomain: [0.5, 12.5], yDomain: [Math.log10(0.8), Math.log10(40)],
  xTicks: T1.map((_, i) => i + 1), xFmt: pct,
  yTicks: [Math.log10(1), Math.log10(2), Math.log10(5), Math.log10(10), Math.log10(20)], yFmt: (v) => String(+(10 ** v).toPrecision(2)),
  hlines: [{ y: 0, text: 'ceiling = printed SD' }],
  series: [{ name: 'ratio', x: T1.map((_, i) => i + 1), y: ratio.map(Math.log10), kind: 'dots', size: 4 }],
  desc: 'The ratio of the Popoviciu variance ceiling to the printed standard deviation, for each of the twelve rows of Table 1, on a log scale. Every ratio is above one.',
});
const xs = Array.from({ length: 241 }, (_, i) => 3.0 + i * 0.025);
const dens = (sd) => xs.map((x) => Math.exp(-0.5 * ((x - mX) / sd) ** 2) / (sd * Math.sqrt(2 * Math.PI)));
const bins = 60, lo = 3.0, hi = 9.0, hwid = (hi - lo) / bins;
const hist = new Array(bins).fill(0);
for (const v of colX) { const k = Math.floor((v - lo) / hwid); if (k >= 0 && k < bins) hist[k]++; }
const fig3 = chart({
  title: 'How wide the composite has to be',
  xLabel: 'composite score', yLabel: 'density',
  width: 560, height: 300,
  series: [
    { name: 'simulated composite (SD ' + dX.sd.toFixed(3) + ')', x: hist.map((_, i) => lo + (i + 0.5) * hwid), y: hist.map((c) => c / (N * hwid)), kind: 'step' },
    { name: 'printed SD 0.819', x: xs, y: dens(sX), dash: '5 4' },
  ],
  desc: 'The distribution of a composite built from simulated pillar scores with the paper’s own means, standard deviations and pillar correlations, against a curve of the printed composite standard deviation.',
});

// ---------------------------------------------------------------- write
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'rho', figure(fig1, 'Over the whole range of non-negative weights that reproduce the printed composite mean of 5.993, the correlation the composite would have with the G pillar runs from 1.104 to 1.178. No correlation can exceed 1, so no such weighting exists. The dashed grey lines are the three correlations Table 2 prints.'));
md = inject(md, 'pop', figure(fig2, 'Popoviciu’s inequality bounds each row’s variance by (mean − min)(max − mean). Every one of the twelve rows passes, the tightest (Age) with 77 % headroom, so the descriptive table itself is sound.'));
md = inject(md, 'width', figure(fig3, 'A composite made from 40,000 simulated firm-years with the paper’s pillar means, SDs and correlations, clipped to the 0-to-10 score range and combined at the mid-point of the weights its composite mean forces. Its standard deviation is ' + dX.sd.toFixed(3) + ', not 0.819.'));
fs.writeFileSync(ART, md);

// ---------------------------------------------------------------- console report
const L4 = (v) => v.toFixed(4);
console.log('Popoviciu ceiling / printed SD, 12 rows:', ratio.map((v) => v.toFixed(2)).join(' '));
console.log('  min', head.min.toFixed(3), 'median', head.median.toFixed(3), 'max', head.max.toFixed(3), 'mean', head.mean.toFixed(3));
console.log('wE range 0 to', L4(wEmax), '-> wS', L4(wSof(0)), 'to', L4(wSof(wEmax)), ' wG', L4(1 - wSof(0)), 'to', L4(1 - wEmax - wSof(wEmax)));
console.log('implied rho(ESG,G) at the printed SD: from', L4(R[0].rho[2]), 'to', L4(R[R.length - 1].rho[2]));
console.log('implied rho(ESG,S): ', L4(R[0].rho[1]), 'to', L4(R[R.length - 1].rho[1]), ' printed', rXS);
console.log('implied rho(ESG,E): ', L4(R[0].rho[0]), 'to', L4(R[R.length - 1].rho[0]), ' printed', rXE);
console.log('implied SD(ESG):', L4(Math.min(...R.map((d) => d.sd))), 'to', L4(Math.max(...R.map((d) => d.sd))), ' printed', sX);
console.log('SD needed for rho(ESG,G) <= 1 at wE = 0:', L4(sdNeeded));
console.log('weights solved from the printed correlations:', wCorr.map(L4).join(' '), ' sum', L4(wCorr.reduce((a, b) => a + b, 0)));
console.log('  mean they give', L4(meanCorr), ' SD they give', L4(sdCorr));
console.log('simulated columns: E', L4(dE.mean), L4(dE.sd), ' S', L4(dS.mean), L4(dS.sd), ' G', L4(dG.mean), L4(dG.sd));
console.log('simulated composite: mean', L4(dX.mean), 'SD', L4(dX.sd), 'CV', L4(dX.cv), 'median', L4(dX.median), 'q1', L4(dX.q1), 'q3', L4(dX.q3));
console.log('printed composite CV:', L4((100 * sX) / mX), ' implied CV at the same weights:', L4((100 * row(wEmax / 2).sd) / mX));
console.log('12x12 correlation eigenvalues:', eig.map((v) => v.toFixed(4)).join(' '));
console.log('  smallest', eig[11].toFixed(6), 'sum', eig.reduce((a, b) => a + b, 0).toFixed(6));
console.log('duplicated row pairs:', twins.join(' | ') || 'none');
console.log('unweighted mean of the three pillar means:', L4((mE + mS + mG) / 3), ' printed composite mean', mX);
console.log('chart bytes:', fig1.length, fig2.length, fig3.length);
