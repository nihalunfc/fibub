// Figures for src/blog/discoveries/coarse-ore-sorting-cumulative-grade-column-111-percent.md, made with the maths of
// the Grade-tonnage calculator (src/lib/sci/gradetonnage.ts: above() and curve()).
// Run: node scripts/blog-figures/coarse-ore-sorting-cumulative-grade-column-111-percent.mjs
import fs from 'node:fs';
import { above, curve } from '../../src/lib/sci/gradetonnage.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/coarse-ore-sorting-cumulative-grade-column-111-percent.md', import.meta.url);

// Table 1 of Aslam et al. (2024), E3S Web of Conferences 543, 01003, doi:10.1051/e3sconf/202454301003 (CC BY 4.0),
// for the -4.75 +3.35 mm size fraction. Columns as printed: grade bin top (%), mass (g), mass (%), cumulative mass (%),
// average grade (%), cumulative average grade (%), metal (g), metal (%), cumulative metal (%).
const T1 = [
  { bin: 0.00, mass: 0.00000, massPct: 0.00, cumMass: 0.00, grade: 0.00, cumGrade: 0.00, metal: 0.00000, metalPct: 0.00, cumMetal: 0.00 },
  { bin: 3.45, mass: 3.73524, massPct: 80.15, cumMass: 80.15, grade: 0.58, cumGrade: 0.58, metal: 0.02069, metalPct: 14.17, cumMetal: 14.17 },
  { bin: 6.90, mass: 0.19703, massPct: 4.23, cumMass: 84.38, grade: 0.00, cumGrade: 0.58, metal: 0.00951, metalPct: 6.52, cumMetal: 20.69 },
  { bin: 10.34, mass: 0.20447, massPct: 4.39, cumMass: 88.76, grade: 9.16, cumGrade: 9.74, metal: 0.01804, metalPct: 12.36, cumMetal: 33.04 },
  { bin: 13.79, mass: 0.16100, massPct: 3.45, cumMass: 92.22, grade: 12.15, cumGrade: 21.89, metal: 0.01966, metalPct: 13.47, cumMetal: 46.51 },
  { bin: 17.24, mass: 0.21764, massPct: 4.67, cumMass: 96.89, grade: 0.00, cumGrade: 21.89, metal: 0.03278, metalPct: 22.46, cumMetal: 68.97 },
  { bin: 20.69, mass: 0.02099, massPct: 0.45, cumMass: 97.34, grade: 0.00, cumGrade: 21.89, metal: 0.00420, metalPct: 2.88, cumMetal: 71.85 },
  { bin: 24.13, mass: 0.00000, massPct: 0.00, cumMass: 97.34, grade: 0.00, cumGrade: 21.89, metal: 0.00000, metalPct: 0.00, cumMetal: 71.85 },
  { bin: 27.58, mass: 0.00251, massPct: 0.05, cumMass: 97.39, grade: 25.74, cumGrade: 47.63, metal: 0.00067, metalPct: 0.46, cumMetal: 72.31 },
  { bin: 31.03, mass: 0.00006, massPct: 0.00, cumMass: 97.39, grade: 30.73, cumGrade: 78.36, metal: 0.00002, metalPct: 0.01, cumMetal: 72.32 },
  { bin: 34.48, mass: 0.12149, massPct: 2.61, cumMass: 100.00, grade: 33.26, cumGrade: 111.62, metal: 0.04041, metalPct: 27.68, cumMetal: 100.00 },
];
const PRINTED_MASS_TOTAL = 4.66044, PRINTED_METAL_TOTAL = 0.14597;

const r2 = (v) => Math.round(v * 100) / 100;
const sumMass = T1.reduce((s, r) => s + r.mass, 0), sumMetal = T1.reduce((s, r) => s + r.metal, 0);

// 1. The four cumulative/share columns, recomputed from the mass and metal columns alone.
let cm = 0, cx = 0, agree = 0, cells = 0;
const audit = T1.map((r) => {
  cm += r.mass; cx += r.metal;
  const o = { bin: r.bin, massPct: 100 * r.mass / sumMass, cumMass: 100 * cm / sumMass, metalPct: 100 * r.metal / sumMetal, cumMetal: 100 * cx / sumMetal };
  for (const k of ['massPct', 'cumMass', 'metalPct', 'cumMetal']) { cells++; if (r2(o[k]) === r[k]) agree++; }
  return o;
});

// 2. The grade each row's own mass and metal imply (the mass-weighted grade of the bin).
const blocks = T1.filter((r) => r.mass > 0).map((r) => ({ t: r.mass, g: 100 * r.metal / r.mass, bin: r.bin }));
const inBin = blocks.filter((b, i) => { const lo = i === 0 ? 0 : T1.filter((r) => r.mass > 0)[i - 1].bin; return b.g > lo - 1e-9 && b.g <= b.bin + 1e-9; });

// 3. Cumulative grade, done properly: the mass-weighted mean grade of everything up to each bin top.
const below = (cut) => { const all = above(blocks, 0), hi = above(blocks, cut); const t = all.t - hi.t, m = all.metal - hi.metal; return { t, g: t > 0 ? m / t : NaN, metal: m }; };
const cumProper = T1.map((r) => (r.bin === 0 ? NaN : below(r.bin + 1e-9).g));

// 4. The real grade-tonnage curve.
const cv = curve(blocks, 200);

const rows = T1.map((r, i) => ({ ...r, recovered: r.mass > 0 ? 100 * r.metal / r.mass : NaN, cumProper: cumProper[i] }));
const zeros = rows.filter((r) => r.grade === 0 && r.metal > 0);

const fig1 = chart({
  title: 'Grade-tonnage curve from the table’s own mass and metal',
  xLabel: 'Cut-off grade (%)', yLabel: 'Share of the sample above the cut-off (%)',
  series: [
    { name: 'Mass above cut-off', kind: 'line', x: cv.map((c) => c.cut), y: cv.map((c) => 100 * c.t / sumMass) },
    { name: 'Metal above cut-off', kind: 'line', x: cv.map((c) => c.cut), y: cv.map((c) => c.metal / sumMetal) },
  ],
  xDomain: [0, 34.48], yDomain: [0, 100],
  desc: 'Mass and contained metal above each cut-off grade, from the eleven grade bins of the published table. Rejecting everything below about 1 % grade removes 80 % of the mass and loses 14 % of the metal.',
  height: 280,
});

const fig2 = chart({
  title: 'Cumulative grade: a running sum against a weighted mean',
  xLabel: 'Grade bin, upper edge (%)', yLabel: 'Cumulative grade (%)',
  series: [
    { name: 'As printed', kind: 'line', x: rows.slice(1).map((r) => r.bin), y: rows.slice(1).map((r) => r.cumGrade), colour: 'var(--c-blog)' },
    { name: 'Mass-weighted', kind: 'line', x: rows.slice(1).map((r) => r.bin), y: rows.slice(1).map((r) => r.cumProper), colour: 'var(--c-tools)' },
  ],
  xDomain: [3.45, 34.48], yDomain: [0, 120],
  hlines: [{ y: 100, text: '100 % is all of the rock' }],
  desc: 'The printed cumulative average grade column rises to 111.62 %, because it adds the bin grades up. The mass-weighted cumulative grade the Grade-tonnage calculator computes stays near 3 % and ends at the sample grade of 3.13 %.',
  height: 280,
});

const fig3 = chart({
  title: 'Each bin’s grade: printed, and implied by its own metal',
  xLabel: 'Grade bin, upper edge (%)', yLabel: 'Average grade of the bin (%)',
  series: [
    { name: 'Bin upper edge', kind: 'line', x: [0, 34.48], y: [0, 34.48], colour: 'var(--muted)', dash: '4 4' },
    { name: 'Printed', kind: 'dots', x: rows.filter((r) => r.mass > 0).map((r) => r.bin), y: rows.filter((r) => r.mass > 0).map((r) => r.grade), size: 4, colour: 'var(--c-blog)' },
    { name: 'Metal ÷ mass', kind: 'dots', x: rows.filter((r) => r.mass > 0).map((r) => r.bin), y: rows.filter((r) => r.mass > 0).map((r) => r.recovered), size: 4, colour: 'var(--c-tools)' },
  ],
  xDomain: [0, 36], yDomain: [0, 36],
  desc: 'Every grade worked out as metal divided by mass sits just inside its own bin, under the dashed upper edge. Three printed grades are zero even though those bins carry metal.',
  height: 290,
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'curve', figure(fig1, 'Figure 1. The grade-tonnage curve of the −4.75 +3.35 mm fraction, worked out by the Grade-tonnage calculator’s maths from the published mass and metal columns. The grade of each bin is its own metal divided by its own mass.'));
md = inject(md, 'cumgrade', figure(fig2, 'Figure 2. The published cumulative average grade column against the mass-weighted cumulative grade (smooth line). A grade cannot pass 100 %.'));
md = inject(md, 'bins', figure(fig3, 'Figure 3. Printed bin grade and the grade implied by the bin’s own metal and mass, against the bin’s upper edge. The dashed line is the upper edge itself.'));
fs.writeFileSync(ART, md);

console.log('mass total', sumMass.toFixed(5), 'printed', PRINTED_MASS_TOTAL, '| metal total', sumMetal.toFixed(5), 'printed', PRINTED_METAL_TOTAL);
console.log('overall grade', (100 * sumMetal / sumMass).toFixed(4), '%');
console.log('share/cumulative cells reproduced:', agree, 'of', cells);
console.log('running sum of grade column reproduces cumGrade:', (() => { let s = 0; return T1.every((r) => { s += r.grade; return Math.abs(r2(s) - r.cumGrade) < 1e-9; }); })());
console.log('printed cumGrade ends at', T1.at(-1).cumGrade, '| mass-weighted ends at', cumProper.at(-1).toFixed(4));
console.log('zero-grade rows with metal:', zeros.map((r) => `${r.bin}: ${(100 * r.metal / r.mass).toFixed(2)} %`).join('; '));
console.log('recovered grades inside their own bin:', inBin.length, 'of', blocks.length);
for (const b of blocks) console.log('  bin', b.bin, 'recovered', b.g.toFixed(3));

// 5. Tables 2 and 3: the fourth number in each row, against cumulative mass minus metal loss (Schulz separation
// efficiency). Values as printed, in printed order: cut-off, cumulative mass of feed (%), metal loss (%), then two more.
const T23 = [
  ['T2', '45.00 +31.50 mm', 4.21, 68.89, 17.14, 51.75, 3.20], ['T2', '31.50 +19.00 mm', 3.61, 70.99, 17.95, 53.05, 2.63],
  ['T2', '19.00 +9.50 mm', 2.91, 62.32, 9.54, 52.78, 0.69], ['T2', '9.50 +4.75 mm', 6.28, 73.55, 29.83, 43.72, 4.54],
  ['T2', '4.75 +3.35 mm', 3.45, 80.15, 14.17, 65.98, 0.58], ['T2', '3.35 +2.00 mm', 6.39, 69.32, 15.28, 54.04, 4.57],
  ['T2', '2.00 +1.00 mm', 6.87, 74.59, 9.67, 64.92, 4.58], ['T2', '1.00 +0.50 mm', 13.82, 57.81, 10.38, 47.44, 0.00],
  ['T3', '45.00 +31.50 mm', 3.10, 73.03, 24.20, 48.84, 1.47], ['T3', '31.50 +19.00 mm', 3.04, 71.45, 25.67, 45.78, 1.19],
  ['T3', '19.00 +9.50 mm', 3.66, 68.12, 26.31, 41.81, 2.97], ['T3', '9.50 +4.75 mm', 2.97, 61.82, 22.21, 39.61, 2.36],
  ['T3', '4.75 +3.35 mm', 3.32, 78.06, 22.41, 55.64, 3.30], ['T3', '3.35 +2.00 mm', 3.00, 48.92, 12.56, 36.37, 1.28],
  ['T3', '2.00 +1.00 mm', 2.99, 67.36, 6.42, 60.94, 2.17], ['T3', '1.00 +0.50 mm', 4.07, 60.67, 11.88, 48.78, 8.65],
];
const se = T23.map(([tb, f, cut, cumMass, loss, four]) => ({ tb, f, got: cumMass - loss, printed: four, ok: Math.abs(cumMass - loss - four) <= 0.011 }));
console.log('separation-efficiency identity (cum mass - metal loss):', se.filter((x) => x.ok).length, 'of', se.length, 'rows agree to 0.01');
console.log('  worst gap', Math.max(...se.map((x) => Math.abs(x.got - x.printed))).toFixed(3));

// 6. Rounding budget for the one bin whose implied grade falls outside its own edge (one particle, 5 decimal places).
const lo = (0.00002 - 5e-6) / (0.00006 + 5e-6) * 100, hi = (0.00002 + 5e-6) / (0.00006 - 5e-6) * 100;
console.log('bin 31.03: implied grade range from the printed 5 decimal places:', lo.toFixed(1), 'to', hi.toFixed(1), '%');

const c1 = above(blocks, 1), c3 = above(blocks, 3.45), c10 = above(blocks, 10);
for (const [n, c] of [['1 %', c1], ['3.45 %', c3], ['10 %', c10]]) console.log('above', n, '-> mass', (100 * c.t / sumMass).toFixed(2), '% grade', c.g.toFixed(3), '% metal', (c.metal / sumMetal).toFixed(2), '%');
console.log('printed Table 2 claim: 80.15 % mass rejected, 14.17 % metal lost at a 3.45 % cut-off; tool: mass below =', (100 - 100 * c3.t / sumMass).toFixed(2), '% metal below =', (100 - c3.metal / sumMetal).toFixed(2), '%');
