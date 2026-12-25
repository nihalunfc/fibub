// Figures for src/blog/discoveries/dam-break-pmf-slope-per-square-kilometre.md.
// The unit work is done with the maths of the Engineering unit converter (src/lib/sci/eng-units.ts: convert(),
// dimText(), dimName()); the regression uses the Regression panel's ols() (src/lib/sci/regression.ts).
// Run: node scripts/blog-figures/dam-break-pmf-slope-per-square-kilometre.mjs
import fs from 'node:fs';
import { convert, dimText, dimName, siText, parse } from '../../src/lib/sci/eng-units.ts';
import { readTable, design, ols } from '../../src/lib/sci/regression.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/dam-break-pmf-slope-per-square-kilometre.md', import.meta.url);

// Table I of the paper, exactly as printed: Asmaranto R, Juwono PT, Rastanto RNA (2025), Engineering, Technology &
// Applied Science Research 15(5): 27006-27016, doi:10.48084/etasr.12018 (CC BY 4.0).
// name, CA (km2), Q_PMF (m3/s), H (m), S1 (10^6 m3), Ag (ha), Ao-flood (ha)
const DAMS = [
  ['Malahayu', 61.96, 1599.81, 29.75, 29.11, 943.67, 16032.26],
  ['Salomekko', 13.2, 753.86, 30, 10.34, 850.70, 1569.40],
  ['Pandanduri', 64.51, 1673.54, 42, 31.14, 322.50, 8861.12],
  ['Banyukuwung', 11.75, 478.57, 13.5, 3.19, 95.63, 1423.72],
  ['Batujai', 56.45, 2036.15, 15, 12.26, 520.50, 3412.66],
  ['Pengga', 177.594, 3204.09, 18, 7.48, 1196.00, 10702.47],
  ['Ciawi', 88.5, 1845.87, 51, 6.45, 39.02, 10803.87],
  ['Gembong', 15, 724.14, 36, 9.50, 109.29, 5468.20],
  ['Rukoh', 19.63, 517.10, 85, 128.65, 687.37, 23737.34],
  ['Bintang Bano', 212, 2625.89, 72, 65.40, 277.52, 5714.14],
  ['Muka Kuning', 9.7373, 463.60, 16.75, 13.05, 186.78, 1811.00],
  ['Darma', 25.85, 300.32, 35.5, 37.90, 411.62, 5104.10],
];

// --- the paper's equation (10), refitted from Table I
const csv = 'CA,QPMF\n' + DAMS.map((d) => d[1] + ',' + d[2]).join('\n');
const fit = ols(design(readTable(csv), { kind: 'linear', y: 'QPMF', xs: ['CA'], intercept: true }));
const b0 = fit.coefs[0], b1 = fit.coefs[1];

// --- what the slope is, in units: m3 s-1 per km2 is a speed (a specific discharge)
const SLOPE = (v) => `${v} m^3/s/km^2`;
const slopeDim = parse(SLOPE(b1.est));
const slopeMMday = convert(SLOPE(b1.est) + ' to mm/day').value;
const slopeLoMM = convert(SLOPE(b1.lo) + ' to mm/day').value;
const slopeHiMM = convert(SLOPE(b1.hi) + ' to mm/day').value;
const slopePerM2 = convert(SLOPE(b1.est) + ' to m^3/s/m^2').value; // the paper's reading, 10^6 times too small

// --- per-dam specific discharge, and the two mean depths, all through the converter
const rows = DAMS.map(([name, ca, q, h, s1, ag, ao]) => ({
  name, ca, q, h, s1, ag, ao,
  specific: convert(`${q} m^3/s / (${ca} km^2) to mm/day`).value,
  resDepth: convert(`${s1}e6 m^3 / (${ag} ha) to m`).value,
  floodDepth: convert(`${s1}e6 m^3 / (${ao} ha) to m`).value,
}));
rows.forEach((r) => { r.shape = r.resDepth / r.h; });
const breakeven = -b0.est / b1.est * -1; // catchment area at which the intercept equals the slope term
const CAeq = b0.est / b1.est;

// Figure 1: specific PMF discharge per dam, and what the fitted line implies.
const CAx = [];
for (let i = 0; i <= 120; i++) CAx.push(8 + i * ((230 - 8) / 120));
const lineMM = CAx.map((ca) => convert(`${(b1.est * ca + b0.est) / ca} m^3/s/km^2 to mm/day`).value);
const fig1 = chart({
  title: 'PMF discharge per unit catchment area',
  xLabel: 'Catchment area (km²)', yLabel: 'Specific PMF discharge (mm/day)',
  series: [
    { name: 'The twelve dams', kind: 'dots', x: rows.map((r) => r.ca), y: rows.map((r) => +r.specific.toFixed(0)), size: 4 },
    { name: 'Equation (10) rewritten per km²', kind: 'line', x: CAx, y: lineMM.map((v) => +v.toFixed(0)) },
  ],
  xDomain: [0, 230], yDomain: [0, 5600],
  hlines: [{ y: Math.round(slopeMMday), text: 'the slope alone: ' + Math.round(slopeMMday) + ' mm/day' }],
  vlines: [{ x: +CAeq.toFixed(1), text: 'intercept = slope term at ' + CAeq.toFixed(0) + ' km²' }],
  desc: 'Specific probable-maximum-flood discharge for the twelve dams against catchment area, in millimetres per day, with the paper’s fitted line rewritten in the same units. Small catchments give four times the slope value.',
  height: 285,
});

// Figure 2: the mean inundation depth the model implies.
const fig2 = chart({
  title: 'Mean depth implied by storage over inundation area',
  xLabel: 'Reservoir storage at high water level (million m³, log scale)', yLabel: 'Implied mean depth (m)',
  series: [
    { name: 'Spread over the flood extent', kind: 'dots', x: rows.map((r) => Math.log10(r.s1)), y: rows.map((r) => +r.floodDepth.toFixed(3)), size: 4 },
  ],
  xDomain: [Math.log10(3), Math.log10(140)], yDomain: [0, 1.3],
  xFmt: (t) => String(+(10 ** t).toPrecision(2)),
  hlines: [{ y: 0.355, text: 'median 0.36 m' }],
  desc: 'The mean water depth implied by each dam’s storage spread over its predicted downstream inundation area, against storage. The values run from 6 centimetres to 1.15 metres, a nineteenfold spread.',
  height: 270,
});

console.log(JSON.stringify({
  fit: { intercept: b0, slope: b1, r2: fit.r2, adjR2: fit.adjR2, F: fit.F, Fp: fit.Fp, sigma: fit.sigma, n: fit.n },
  slope: { dim: dimText(slopeDim.d), name: dimName(slopeDim.d), si: siText(slopeDim.d), mmPerDay: slopeMMday, lo: slopeLoMM, hi: slopeHiMM, perM2: slopePerM2, CAeq },
  rows: rows.map((r) => ({ name: r.name, ca: r.ca, specific: +r.specific.toFixed(0), resDepth: +r.resDepth.toFixed(2), shape: +r.shape.toFixed(3), floodDepth: +r.floodDepth.toFixed(3) })),
  floodDepthRange: [Math.min(...rows.map((r) => r.floodDepth)), Math.max(...rows.map((r) => r.floodDepth))],
  resDepthRange: [Math.min(...rows.map((r) => r.resDepth)), Math.max(...rows.map((r) => r.resDepth))],
  shapeRange: [Math.min(...rows.map((r) => r.shape)), Math.max(...rows.map((r) => r.shape))],
  specificRange: [Math.min(...rows.map((r) => r.specific)), Math.max(...rows.map((r) => r.specific))],
}, null, 1));

if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'specific', figure(fig1, 'Figure 1. Each dam’s probable maximum flood divided by its catchment area, converted to millimetres per day, against catchment area. The dashed horizontal line is the fitted slope on its own; the curve is the whole fitted equation in the same units. The two meet only for very large catchments, which is what the intercept does to the relation.'));
  md = inject(md, 'depth', figure(fig2, 'Figure 2. Reservoir storage divided by the predicted downstream inundation area, converted into a mean depth. Nothing in the paper fixes this quantity, and across the twelve dams it varies nineteenfold, from 6 cm to 1.15 m.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
