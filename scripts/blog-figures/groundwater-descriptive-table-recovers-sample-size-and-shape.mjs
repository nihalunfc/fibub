// Figures for src/blog/discoveries/groundwater-descriptive-table-recovers-sample-size-and-shape.md.
// Maths: src/lib/sci/raincloud-plot.ts (summarise, sd, kdeBandwidth, kdeCurve -- the Raincloud plot tool),
// src/lib/sci/stats.ts (tInv) and src/lib/sci/statsaudit.ts (nForT, the Stats auditor's n-from-a-t recovery).
// Run: node scripts/blog-figures/groundwater-descriptive-table-recovers-sample-size-and-shape.mjs
import fs from 'node:fs';
import { summarise, sd as sdOf, mean as meanOf, kdeBandwidth, kdeCurve } from '../../src/lib/sci/raincloud-plot.ts';
import { tInv } from '../../src/lib/sci/stats.ts';
import { nForT } from '../../src/lib/sci/statsaudit.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/groundwater-descriptive-table-recovers-sample-size-and-shape.md', import.meta.url);

// ---------------------------------------------------------------------------------------------------
// Table 6 of Mohapatra P, Paul JC, Das DM, Sahu AP, Raul SK, Singh LK, Devi SR, Singha AK, Mohanty AK
// (2026), Front. Water 7: 1674770, doi:10.3389/frwa.2025.1674770 (CC BY). Columns: minimum, maximum,
// mean, 95 % confidence interval (a half-width), standard deviation, coefficient of variation.
const T6 = [
  ['pH', 7.54, 8.51, 8.06, 0.05, 0.22, 0.03], ['EC', 287.00, 2494.00, 823.54, 107.82, 499.82, 0.61],
  ['CO3', 0.00, 90.00, 4.45, 3.58, 16.62, 3.74], ['HCO3', 55.00, 740.00, 289.60, 32.68, 151.48, 0.52],
  ['Cl', 12.00, 562.00, 95.64, 22.30, 103.39, 1.08], ['SO4', 0.00, 218.00, 41.34, 8.09, 37.52, 0.91],
  ['NO3', 0.00, 98.00, 23.41, 4.94, 22.91, 0.98], ['Ca', 14.00, 197.00, 58.79, 6.56, 30.41, 0.52],
  ['Mg', 2.00, 134.00, 33.12, 6.08, 28.18, 0.85], ['Na', 6.00, 249.00, 59.27, 9.45, 43.82, 0.74],
  ['K', 0.90, 232.40, 20.81, 9.25, 42.90, 2.06], ['F', 0.05, 2.44, 0.45, 0.08, 0.39, 0.86],
  ['SAR', 0.22, 3.97, 1.48, 0.18, 0.82, 0.55], ['RSC', -12.58, 4.70, -0.77, 0.55, 2.54, -3.31],
  ['%Na', 8.65, 53.63, 28.03, 2.00, 9.28, 0.33], ['KR', 0.12, 1.71, 0.63, 0.07, 0.32, 0.51],
  ['MH', 3.85, 90.54, 32.49, 3.69, 17.11, 0.53], ['SSP', 10.91, 63.11, 36.58, 2.46, 11.42, 0.31],
  ['PI', 20.00, 78.14, 49.63, 2.28, 10.58, 0.21],
];
const row = (k) => T6.find((r) => r[0] === k);
const EQ = { CO3: 30.00, HCO3: 61.02, Ca: 20.04, Mg: 12.15, Na: 22.99, K: 39.10, Cl: 35.45, SO4: 48.03 };
const meq = (k) => row(k)[3] / EQ[k];
const N_TEXT = 50, N_WELLS = 86;

// ---------------------------------------------------------------------------------------------------
// 1. Recover n from each interval: CI = t(n-1, 0.975) x SD / sqrt(n).
const halfWidth = (n, s) => tInv(0.975, n - 1) * s / Math.sqrt(n);
const recov = T6.map(([name, , , , ci, s]) => {
  let best = 0, gap = Infinity;
  for (let n = 3; n <= 400; n++) { const g = Math.abs(halfWidth(n, s) - ci); if (g < gap) { gap = g; best = n; } }
  return { name, ci, s, best, gap, at85: halfWidth(85, s), at50: halfWidth(N_TEXT, s), nFromT: nForT((ci * Math.sqrt(85)) / s, 95) };
});
const exact85 = recov.filter((r) => Math.abs(r.at85 - r.ci) <= 0.005);
const idx = T6.map((_, i) => i + 1);
const fig1 = chart({
  title: 'The interval column says n = 85, not the 50 the text names',
  xLabel: 'Table 6 row', yLabel: 'Printed interval ÷ interval implied by n',
  series: [
    { name: 'if n = 85', kind: 'dots', x: idx, y: recov.map((r) => +(r.ci / r.at85).toFixed(4)), size: 3.4, colour: 'var(--ink)' },
    { name: 'if n = 50', kind: 'dots', x: idx, y: recov.map((r) => +(r.ci / r.at50).toFixed(4)), size: 3.4 },
  ],
  xDomain: [0.4, 19.6], yDomain: [0.7, 1.1], xTicks: [1, 4, 7, 10, 13, 16, 19], yTicks: [0.7, 0.8, 0.9, 1.0, 1.1],
  xFmt: (t) => T6[t - 1]?.[0] ?? '',
  hlines: [{ y: 1, text: 'exact' }],
  desc: 'For each of the nineteen rows of the table, the printed 95 per cent interval divided by the interval that a given sample size would produce. At 85 every row lands on one; at 50 every row is about 24 per cent low.',
  height: 290,
});

// ---------------------------------------------------------------------------------------------------
// 2. Shape map: where the printed minimum and maximum sit, in standard deviations from the mean.
const zmin = (r) => (r[1] - r[3]) / r[5], zmax = (r) => (r[2] - r[3]) / r[5];
const N = 85;
const pp = Array.from({ length: N }, (_, i) => (i + 0.5) / N);
const erf = (x) => { const t = 1 / (1 + 0.5 * Math.abs(x)); const y = 1 - t * Math.exp(-x * x - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277))))))))); return x >= 0 ? y : -y; };
const qnorm = (p) => { let lo = -9, hi = 9; for (let i = 0; i < 120; i++) { const m = (lo + hi) / 2; 0.5 * (1 + erf(m / Math.SQRT2)) < p ? (lo = m) : (hi = m); } return (lo + hi) / 2; };
const gammaCdf = (x, k) => { let s = 0, t = Math.exp(-x); for (let j = 0; j < k; j++) { s += t; t *= x / (j + 1); } return 1 - s; };
const qgamma = (p, k) => { let lo = 0, hi = 400; for (let i = 0; i < 160; i++) { const m = (lo + hi) / 2; gammaCdf(m, k) < p ? (lo = m) : (hi = m); } return (lo + hi) / 2; };
/** A plotting-position sample of n = 85, standardised to mean 0 and SD 1. */
const zSample = (q) => { const v = pp.map(q), m = meanOf(v), s = sdOf(v); return v.map((x) => (x - m) / s); };
const family = (q) => { const z = zSample(q); return { zmin: Math.min(...z), zmax: Math.max(...z), zmed: summarise(z).median }; };
const LOGN = Array.from({ length: 21 }, (_, i) => 0.05 + i * 0.0475).map((s) => ({ s, ...family((p) => Math.exp(s * qnorm(p))) }));
const GAM = [1, 2, 3, 4, 6, 8, 12, 16, 24, 32, 48, 64].map((k) => ({ k, ...family((p) => qgamma(p, k)) }));
const fig2 = chart({
  title: 'What a minimum, a maximum and an SD say about the shape',
  xLabel: 'Minimum, in SDs below the mean', yLabel: 'Maximum, in SDs above the mean',
  series: [
    { name: 'Lognormal family', kind: 'line', x: LOGN.map((d) => +(-d.zmin).toFixed(3)), y: LOGN.map((d) => +d.zmax.toFixed(3)) },
    { name: 'Gamma family', kind: 'line', x: GAM.map((d) => +(-d.zmin).toFixed(3)), y: GAM.map((d) => +d.zmax.toFixed(3)), colour: 'var(--c-tools)' },
    { name: 'Table 6 rows', kind: 'dots', x: T6.map((r) => +(-zmin(r)).toFixed(3)), y: T6.map((r) => +zmax(r).toFixed(3)), size: 3.6, colour: 'var(--ink)' },
  ],
  xDomain: [0, 5], yDomain: [1.8, 5.6], xTicks: [0, 1, 2, 3, 4, 5], yTicks: [2, 3, 4, 5],
  vlines: [{ x: 2.523, text: 'normal', dy: 14, left: true }],
  hlines: [{ y: 2.523, text: '' }],
  desc: 'Each of the nineteen parameters placed by how far its printed minimum and maximum sit from its mean in standard deviations, against the loci traced by lognormal and gamma samples of 85 points. A normal sample of 85 sits at 2.52 on both axes.',
  height: 300,
});

// ---------------------------------------------------------------------------------------------------
// 3. Three samples with the electrical conductivity row's exact mean and SD, and different shapes.
const EC = row('EC');
const shaped = (label, q) => {
  const z = zSample(q), v = z.map((x) => EC[3] + EC[5] * x);
  const s = summarise(v), bw = kdeBandwidth(v, 'scott', 1), c = kdeCurve(v, bw, 2, 110);
  return { label, v, s, bw, curve: c };
};
const SHAPES = [
  shaped('Normal', qnorm),
  shaped('Gamma, k = 2', (p) => qgamma(p, 2)),
  shaped('Lognormal 0.9', (p) => Math.exp(0.9 * qnorm(p))),
];
const fig3 = chart({
  title: 'Three shapes with the same mean and the same SD',
  xLabel: 'Electrical conductivity (µmhos/cm)', yLabel: 'Density (per 1000 µmhos/cm)',
  series: SHAPES.map((sh, i) => ({ name: sh.label, kind: 'line', x: sh.curve.y.map((v) => +v.toFixed(1)), y: sh.curve.d.map((v) => +(v * 1000).toFixed(4)), colour: ['var(--c-blog)', 'var(--c-tools)', 'var(--ink)'][i] })),
  xDomain: [-400, 2800], yDomain: [0, 1.5], xTicks: [0, 500, 1000, 1500, 2000, 2500], yTicks: [0, 0.5, 1, 1.5],
  vlines: [{ x: EC[1], text: 'printed min', dy: 0 }, { x: EC[2], text: 'printed max', left: true, dy: 0 }],
  desc: 'Kernel density curves of three samples of 85 values, each with the printed mean of 823.54 and standard deviation of 499.82 but a different shape. Only the right-skewed shapes keep every value inside the printed minimum and maximum.',
  height: 300,
});

// ---------------------------------------------------------------------------------------------------
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'nrecover', figure(fig1, `Figure 1. Each row's printed 95 per cent interval divided by the interval that t(n−1) × SD / √n would give. At n = 85 the ratio is 1.000 for ${exact85.length} of the 19 rows and 1.0002 at worst for the other two; at the 50 wells the text names, every interval would be about 32 per cent wider than the table prints.`));
md = inject(md, 'shape', figure(fig2, 'Figure 2. A shape map drawn only from printed minimums, maximums, means and SDs. A symmetric sample of 85 points sits at (2.52, 2.52); the curves are where lognormal and gamma samples of 85 points sit as their shape parameter changes. Fourteen of the nineteen parameters sit out on the skewed side.'));
md = inject(md, 'samples', figure(fig3, `Figure 3. Three constructed samples of 85 values, all with the electrical conductivity row's exact mean (823.54) and SD (499.82). Medians: ${SHAPES.map((s) => `${s.label} ${s.s.median.toFixed(0)}`).join(', ')}. These are our constructions, not the paper's data; the point is that the printed mean and SD do not choose between them, while the printed minimum and maximum do.`));
fs.writeFileSync(ART, md);

// ---------------------------------------------------------------------------------------------------
console.log('sizes (bytes):', fig1.length, fig2.length, fig3.length);
console.log('\nn recovery (CI = t(n-1) x SD / sqrt n):');
for (const r of recov) console.log('  ', r.name.padEnd(5), 'printed', r.ci.toFixed(2).padStart(8), '| n=50', r.at50.toFixed(3).padStart(9), '| n=85', r.at85.toFixed(3).padStart(9), '| best n', String(r.best).padStart(4), '| nForT at n=85', String(r.nFromT).padStart(4), Math.abs(r.at85 - r.ci) <= 0.005 ? ' exact at 85' : ` off by ${(r.ci - r.at85).toFixed(3)}`);
console.log('rows exact at n=85:', exact85.length, 'of', T6.length, '; worst miss', Math.max(...recov.map((r) => Math.abs(r.ci - r.at85))).toFixed(4));
console.log('\nCV column (SD/mean against the printed CV):');
for (const r of T6) console.log('  ', r[0].padEnd(5), (r[5] / r[3]).toFixed(4).padStart(9), 'printed', String(r[6]).padStart(6), Math.abs(r[5] / r[3] - r[6]) <= 0.005 + Math.abs(r[6]) * 0.005 / Math.abs(r[3]) * 0 + 0.012 ? 'ok' : 'MISS');
console.log('\nPopoviciu: var <= (mean-min)(max-mean)');
for (const r of T6) console.log('  ', r[0].padEnd(5), 'ratio', (r[5] ** 2 / ((r[3] - r[1]) * (r[2] - r[3]))).toFixed(4));
console.log('\nunits: the footnote says meq/L for the ions.');
console.log('  RSC from the printed means read as mg/L =', ((meq('CO3') + meq('HCO3')) - (meq('Ca') + meq('Mg'))).toFixed(4), 'against a printed mean RSC of', row('RSC')[3]);
console.log('  RSC from the same means read as meq/L   =', ((row('CO3')[3] + row('HCO3')[3]) - (row('Ca')[3] + row('Mg')[3])).toFixed(2));
console.log('  meq/L of the means:', Object.keys(EQ).map((k) => `${k}=${meq(k).toFixed(4)}`).join(' '));
const sumc = meq('Na') + meq('K') + meq('Ca') + meq('Mg');
console.log('  ratio indices from the means (not expected to match a mean of ratios):',
  'SAR', (meq('Na') / Math.sqrt((meq('Ca') + meq('Mg')) / 2)).toFixed(3), 'vs', row('SAR')[3],
  '| %Na', (100 * meq('Na') / sumc).toFixed(2), 'vs', row('%Na')[3],
  '| SSP(no K)', (100 * meq('Na') / (meq('Na') + meq('Ca') + meq('Mg'))).toFixed(2), 'vs', row('SSP')[3],
  '| KR', (meq('Na') / (meq('Ca') + meq('Mg'))).toFixed(3), 'vs', row('KR')[3],
  '| MH', (100 * meq('Mg') / (meq('Ca') + meq('Mg'))).toFixed(2), 'vs', row('MH')[3],
  '| PI', (100 * (meq('Na') + Math.sqrt(meq('HCO3'))) / sumc).toFixed(2), 'vs', row('PI')[3]);
console.log('\nshape map, families at n = 85:');
console.log('  normal: zmin', family(qnorm).zmin.toFixed(3), 'zmax', family(qnorm).zmax.toFixed(3));
for (const g of GAM) console.log('  gamma k =', String(g.k).padStart(2), 'zmin', g.zmin.toFixed(3), 'zmax', g.zmax.toFixed(3));
console.log('\nTable 6 standardised extremes:');
for (const r of T6) console.log('  ', r[0].padEnd(5), 'zmin', zmin(r).toFixed(3).padStart(7), 'zmax', zmax(r).toFixed(3).padStart(7), 'range/SD', ((r[2] - r[1]) / r[5]).toFixed(3));
console.log('\nconstructed EC samples:');
for (const s of SHAPES) console.log('  ', s.label.padEnd(15), 'mean', s.s.mean.toFixed(4), 'SD', s.s.sd.toFixed(4), 'median', s.s.median.toFixed(2), 'min', s.s.min.toFixed(2), 'max', s.s.max.toFixed(2), 'IQR', (s.s.q3 - s.s.q1).toFixed(2), 'bw', s.bw.toFixed(2));
console.log('\nthe 85 constructed values, ready to paste into the Raincloud plot tool (group, value):');
for (const s of SHAPES) console.log('  ' + s.label + ': ' + s.v.map((v) => v.toFixed(2)).join(','));
console.log('\nlognormal locus (sigma, zmin, zmax):');
for (const d of LOGN.filter((_, i) => i % 4 === 0 || i === LOGN.length - 1)) console.log('  sigma', d.s.toFixed(3), 'zmin', d.zmin.toFixed(3), 'zmax', d.zmax.toFixed(3));
