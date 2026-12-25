// Figures and numbers for the BOWIE-ALIGN colours article (Kirk et al. 2026, MNRAS 554, stag1933).
// Statistics with the Bootstrap test tool (src/lib/sci/resample.ts) and the Uncertainty propagation tool (src/lib/sci/uncertainty.ts);
// ppm conversion with the Transmission spectra tool (src/lib/sci/transmission-spectra.ts).
import fs from 'node:fs';
import { permutation, bootstrap } from '../../src/lib/sci/resample.ts';
import { propagate } from '../../src/lib/sci/uncertainty.ts';
import { tsm, gravity, scaleHeight, featureSize, R_JUP, R_EARTH, M_JUP, M_EARTH, R_SUN } from '../../src/lib/sci/transmission-spectra.ts';
import { chi2Sf } from '../../src/lib/sci/hyptest.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/jwst-misaligned-hot-jupiters-stronger-co2-colour-3-7-sigma-permutation-test-seven-planets.md', import.meta.url);

// Paper's Table 1, colours in scale heights (Delta Rp / H), value and 1-sigma
export const MIS = { names: ['WASP-15b', 'HAT-P-30b', 'WASP-94Ab', 'WASP-17b'], co2: [[1.953, 0.238], [-0.221, 0.268], [0.746, 0.086], [1.137, 0.096]], so2: [[-0.337, 0.209], [-0.975, 0.230], [-0.921, 0.073], [-0.737, 0.084]], co: [[0.430, 0.194], [-0.473, 0.217], [0.042, 0.070], [0.230, 0.081]] };
export const ALI = { names: ['TrES-4b', 'NGTS-2b', 'KELT-7b'], co2: [[0.405, 0.196], [0.418, 0.227], [0.108, 0.214]], so2: [[-1.524, 0.171], [-1.141, 0.195], [-0.576, 0.183]], co: [[0.147, 0.162], [-0.146, 0.180], [-0.257, 0.176]] };
export const PAPER = { co2: [0.59, 0.16, 3.7], so2: [0.34, 0.13, 2.6], co: [0.14, 0.13, 1.1], misMean: { co2: [0.904, 0.095] }, aliMean: { co2: [0.310, 0.123] } };

const R = {};
for (const k of ['co2', 'so2', 'co']) {
  const a = MIS[k], b = ALI[k];
  // 1) the paper's way: plain group means, measurement errors propagated (GUM, Uncertainty propagation tool)
  const inputs = [...a, ...b].map(([v, u], i) => ({ name: 'x' + i, value: v, spread: u, dist: 'normal' }));
  const f = (x) => (x[0] + x[1] + x[2] + x[3]) / 4 - (x[4] + x[5] + x[6]) / 3;
  const gum = propagate(f, inputs);
  // 2) treating the planets as samples: the scatter between planets sets the error (readings mode = standard error of the mean)
  const sc = propagate((x) => x[0] - x[1], [{ name: 'mis', value: 0, spread: 0, dist: 'readings', readings: a.map((p) => p[0]) }, { name: 'ali', value: 0, spread: 0, dist: 'readings', readings: b.map((p) => p[0]) }]);
  // 3) exact permutation test over all 35 ways to pick 4 of 7 planets, and a bootstrap interval
  const p2 = permutation('diff-mean', a.map((p) => p[0]), b.map((p) => p[0]), 9999, 'two-sided');
  const p1 = permutation('diff-mean', a.map((p) => p[0]), b.map((p) => p[0]), 9999, 'greater');
  const bs = bootstrap('diff-mean', a.map((p) => p[0]), b.map((p) => p[0]), 9999, 0.95, 12345);
  // scatter of the misaligned values about their own mean, in units of their error bars
  const m = a.reduce((s, p) => s + p[0], 0) / 4;
  const chi2 = a.reduce((s, [v, u]) => s + ((v - m) / u) ** 2, 0);
  R[k] = { d: gum.y, u: gum.uc, z: gum.y / gum.uc, uScatter: sc.uc, zScatter: gum.y / sc.uc, dofScatter: sc.dof, pExact2: p2.p, pExact1: p1.p, exact: p2.exact, splits: p2.count, ciPerc: bs.percentile, ciBca: bs.bca, chi2Mis: chi2, misMean: m };
}
R.minP = 1 / R.co2.splits;
R.chi2pMis = chi2Sf(R.co2.chi2Mis, 3); // chance of that much scatter if the four misaligned planets shared one true value
// Leave one planet out for CO2: the range of the difference
const lo = []; for (let i = 0; i < 7; i++) { const a = MIS.co2.map((p) => p[0]).filter((_, j) => j !== i), b = ALI.co2.map((p) => p[0]).filter((_, j) => j !== i - 4); lo.push(a.reduce((s, v) => s + v, 0) / a.length - b.reduce((s, v) => s + v, 0) / b.length); }
R.leaveOneOut = [Math.min(...lo), Math.max(...lo)];
// All 35 splits of the seven CO2 colours into 4 + 3
const all = [...MIS.co2, ...ALI.co2].map((p) => p[0]), splits = [];
for (let i = 0; i < 7; i++) for (let j = i + 1; j < 7; j++) for (let k = j + 1; k < 7; k++) { const g3 = [i, j, k], g4 = [0, 1, 2, 3, 4, 5, 6].filter((x) => !g3.includes(x)); splits.push({ d: g4.reduce((s, x) => s + all[x], 0) / 4 - g3.reduce((s, x) => s + all[x], 0) / 3, real: g3.join() === '4,5,6' }); }
splits.sort((p, q) => q.d - p.d);
R.rank = splits.findIndex((s) => s.real) + 1;
// ppm: WASP-15b's CO2 colour on its own planet (survey values, star radius recovered from the printed TSM; mu 2.3 our assumption)
const w15 = { m: 0.592, r: 1.408, T: 1676, K: 9.7, tsm: 201 };
const Rs15 = Math.sqrt(tsm((w15.r * R_JUP) / R_EARTH, (w15.m * M_JUP) / M_EARTH, w15.T, 1, w15.K).value / w15.tsm);
const ppm15 = featureSize(scaleHeight(w15.T, 2.3, gravity(w15.m * M_JUP, w15.r * R_JUP)), w15.r * R_JUP, Rs15 * R_SUN) * 1e6;
R.w15 = { Rs: Rs15, ppmPerH: ppm15, co2ppm: 1.953 * ppm15, co2ppmU: 0.238 * ppm15 };

// Figure 1: the seven CO2 colours with error bars, and the two group means
const xs = [1, 2, 3, 4, 6, 7, 8];
const f1 = figure(chart({
  title: 'CO₂ colour of the seven planets', xLabel: 'Misaligned (1-4)  ·  aligned (6-8)', yLabel: 'CO₂ − L colour (scale heights)',
  series: [
    { name: 'Misaligned', kind: 'dots', size: 4, colour: 'var(--c-blog)', x: xs.slice(0, 4), y: MIS.co2.map((p) => p[0]), errors: MIS.co2.map((p) => p[1]) },
    { name: 'Aligned', kind: 'dots', size: 4, colour: 'var(--c-tools)', x: xs.slice(4), y: ALI.co2.map((p) => p[0]), errors: ALI.co2.map((p) => p[1]) },
    { name: 'Group mean', colour: 'var(--ink)', x: [0.6, 4.4], y: [R.co2.misMean, R.co2.misMean], dash: '5 4' },
    { name: 'Group mean', noLegend: true, colour: 'var(--ink)', x: [5.6, 8.4], y: [R.co2.misMean - R.co2.d, R.co2.misMean - R.co2.d], dash: '5 4' },
  ],
  xDomain: [0, 9], yDomain: [-0.8, 2.4], xTicks: xs, xFmt: (v) => String(v),
  desc: `Misaligned mean ${R.co2.misMean.toFixed(3)}, aligned mean ${(R.co2.misMean - R.co2.d).toFixed(3)} scale heights; the four misaligned values scatter far more than their error bars (chi-square ${R.co2.chi2Mis.toFixed(1)} for 3 degrees of freedom).`,
}), 'Figure 1. CO₂ colours from the paper\'s Table 1 with their 1σ bars: 1 WASP-15b, 2 HAT-P-30b, 3 WASP-94Ab, 4 WASP-17b, 6 TrES-4b, 7 NGTS-2b, 8 KELT-7b. Dashed lines are the plain group means. The misaligned group is higher on average and also far more spread out.');

// Figure 2: all 35 possible 4-and-3 splits, sorted
const f2 = figure(chart({
  title: 'All 35 ways to split seven planets into 4 and 3', xLabel: 'Split, sorted by difference', yLabel: 'Mean CO₂ colour, 4 minus 3',
  series: [
    { name: 'Other splits', kind: 'dots', size: 3, colour: 'var(--muted)', x: splits.map((_, i) => i + 1).filter((i) => !splits[i - 1].real), y: splits.filter((s) => !s.real).map((s) => s.d) },
    { name: 'Real misaligned vs aligned', kind: 'dots', size: 5, colour: 'var(--c-blog)', x: [R.rank], y: [splits[R.rank - 1].d] },
  ],
  xDomain: [0, 36], yDomain: [-1.5, 1.5], hlines: [{ y: 0, text: '' }],
  desc: `The real split ranks ${R.rank} of 35; exact one-sided p = ${R.co2.pExact1.toFixed(3)}, two-sided ${R.co2.pExact2.toFixed(3)}.`,
}), 'Figure 2. The Bootstrap test tool\'s exact permutation test: every way to label four of the seven planets "misaligned". The real labels give the 6th largest difference, so about 1 split in 6 does as well by chance. With seven planets the smallest possible one-sided p-value is 1/35.');

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'colours', f1); md = inject(md, 'splits', f2);
fs.writeFileSync(ART, md);
console.log(JSON.stringify(R, (k, v) => (typeof v === 'number' ? +v.toPrecision(4) : v)));
