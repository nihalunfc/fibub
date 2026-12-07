// Figures for src/blog/discoveries/closed-traverse-total-station-dgps-bearing-mislabelled-leg.md, made with the maths
// of the Traverse calculator (src/lib/sci/traverse.ts: inverse, close, area).
// Run: node scripts/blog-figures/closed-traverse-total-station-dgps-bearing-mislabelled-leg.mjs
import fs from 'node:fs';
import { inverse, close, area, walk } from '../../src/lib/sci/traverse.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/closed-traverse-total-station-dgps-bearing-mislabelled-leg.md', import.meta.url);

// Inputs: Varur S, Shah S V and Singh T P (2025), E3S Web of Conferences 648, 01002, doi:10.1051/e3sconf/202564801002
// (CC BY 4.0). Table 2 gives each horizontal control point twice, from a total station (TS) and from DGPS; Table 3
// gives nine legs as a distance and a whole-circle bearing in degrees, minutes and seconds; Table 4 gives the areas.
const TS = { 1: [421256.977, 1841404.441, 635.755], 2: [421273.346, 1841449.536, 637.120], 3: [421215.241, 1841487.095, 638.544], 4: [421227.204, 1841554.544, 633.299], 5: [421309.381, 1841570.870, 624.831], 6: [421443.345, 1841415.190, 620.162], 7: [421464.147, 1841323.410, 617.599], 8: [421302.450, 1841281.963, 625.190], 9: [421295.040, 1841378.914, 634.555], 10: [421261.914, 1841490.002, 636.271], 11: [421300.888, 1841490.587, 643.765], 12: [421356.393, 1841372.305, 644.458], 13: [421296.732, 1841536.919, 629.893], 14: [421369.235, 1841605.673, 622.169], 15: [421433.911, 1841541.312, 620.562], 16: [421802.160, 1841441.763, 619.789], 17: [421446.403, 1841336.412, 627.113], 18: [421499.199, 1841299.415, 615.521], 19: [421349.970, 1841359.219, 631.012] };
const DG = { 1: [421256.974, 1841404.439, 635.746], 2: [421273.351, 1841449.523, 637.105], 3: [421215.234, 1841487.080, 638.533], 4: [421227.221, 1841554.562, 633.281], 5: [421309.367, 1841570.879, 624.850], 6: [421443.355, 1841415.206, 620.142], 7: [421464.160, 1841323.423, 617.587], 8: [421302.469, 1841281.956, 625.200], 9: [421295.034, 1841378.932, 634.544], 10: [421261.927, 1841490.010, 636.288], 11: [421300.898, 1841490.570, 643.774], 12: [421356.381, 1841372.297, 644.447], 13: [421296.725, 1841536.932, 629.912], 14: [421369.222, 1841605.691, 622.186], 15: [421433.928, 1841541.326, 620.581], 16: [421802.154, 1841441.767, 619.795], 17: [421446.414, 1841336.404, 627.096], 18: [421499.186, 1841299.426, 615.530], 19: [421349.955, 1841359.238, 631.032] };
const dmsToDeg = ([d, m, s]) => d + m / 60 + s / 3600;
// from, to, TS distance, TS bearing, DGPS distance, DGPS bearing (the paper labels the last leg "HCP 9 - 10").
const T3 = [[1, 2, 47.974, [19, 57, 10], 47.965, [19, 57, 10]], [2, 3, 69.187, [302, 52, 43], 69.188, [302, 52, 28]],
  [3, 4, 68.502, [10, 3, 27], 68.538, [10, 4, 21]], [4, 5, 83.841, [78, 45, 48], 83.751, [78, 45, 55]],
  [5, 6, 205.384, [139, 17, 16], 205.394, [139, 16, 53]], [6, 7, 94.108, [167, 13, 47], 94.112, [167, 13, 42]],
  [7, 8, 166.925, [347, 13, 47], 166.924, [347, 13, 42]], [8, 9, 97.234, [355, 37, 46], 97.261, [355, 36, 57]],
  [9, 1, 45.830, [303, 50, 42], 45.817, [303, 49, 45]]];
const LOOP = [1, 2, 3, 4, 5, 6, 7, 8, 9];
const P = (o, n) => ({ E: o[n][0], N: o[n][1] });
const dms = (deg) => { const a = Math.abs(deg), D = Math.floor(a), M = Math.floor((a - D) * 60); return `${D}°${String(M).padStart(2, '0')}′${((a - D - M / 60) * 3600).toFixed(1)}″`; };

// 1. Every leg: the printed distance and bearing against the ones the printed coordinates give.
console.log('leg | printed d | from coords | mm | printed bearing | from coords | arcsec');
for (const [f, t, d, br] of T3) {
  const r = inverse(P(TS, f), P(TS, t)), pb = dmsToDeg(br), da = ((r.az - pb + 540) % 360) - 180;
  console.log(`${f}-${t} | ${d.toFixed(3)} | ${r.d.toFixed(3)} | ${((r.d - d) * 1000).toFixed(0)} | ${dms(pb)} | ${dms(r.az)} | ${(da * 3600).toFixed(0)}`);
}
console.log('printed "HCP 9 - 10" against the real HCP 9 to HCP 10:', JSON.stringify(inverse(P(TS, 9), P(TS, 10))));
console.log('back bearing of leg 6-7:', dms((dmsToDeg([167, 13, 47]) + 180) % 360), 'printed for leg 7-8:', dms(dmsToDeg([347, 13, 47])));

// 2. Closure, as printed and with the one bearing taken from the coordinates.
const legs = (bi, di) => T3.map((r) => ({ az: dmsToDeg(r[bi]), d: r[di] }));
const asPrinted = close(legs(3, 2), P(TS, 1), null, 'bowditch');
const fixed = legs(3, 2); fixed[6] = { az: inverse(P(TS, 7), P(TS, 8)).az, d: T3[6][2] };
const asFixed = close(fixed, P(TS, 1), null, 'bowditch');
console.log('as printed: misclosure', asPrinted.f.toFixed(3), 'm, precision 1 :', Math.round(asPrinted.precision));
console.log('bearing fixed: misclosure', asFixed.f.toFixed(3), 'm, direction', dms(asFixed.dir), 'precision 1 :', Math.round(asFixed.precision));
console.log('perimeter printed', asPrinted.length.toFixed(3), 'from coords', T3.reduce((s, r) => s + inverse(P(TS, r[0]), P(TS, r[1])).d, 0).toFixed(3));

// 3. Areas.
const aTS = area(LOOP.map((n) => P(TS, n))), aDG = area(LOOP.map((n) => P(DG, n)));
console.log('area TS', aTS.toFixed(3), '(printed 39680.02)  DGPS', aDG.toFixed(3), '(printed 39683.84)');
console.log('acre factor the paper used:', (39680.02 / 9.805041).toFixed(4), 'international acre 4046.8564224');
console.log('area of the walk as printed', area(asPrinted.raw.slice(0, 9)).toFixed(2), 'adjusted', area(asFixed.adj.slice(0, 9)).toFixed(2));

// 4. Total station against DGPS at all 19 points.
const ids = Object.keys(TS).map(Number), dh = ids.map((i) => Math.hypot(TS[i][0] - DG[i][0], TS[i][1] - DG[i][1]) * 1000), dv = ids.map((i) => (TS[i][2] - DG[i][2]) * 1000);
const mean = (a) => a.reduce((s, x) => s + x, 0) / a.length;
console.log('horizontal difference mm: min', Math.min(...dh).toFixed(1), 'max', Math.max(...dh).toFixed(1), 'mean', mean(dh).toFixed(1));
console.log('height difference mm: largest', Math.max(...dv.map(Math.abs)).toFixed(1), 'signed mean', mean(dv).toFixed(1));

const off = (p) => [p.E - 421200, p.N - 1841250];
const polyline = (pts) => ({ x: pts.map((p) => off(p)[0]), y: pts.map((p) => off(p)[1]) });
const shape = polyline([...LOOP.map((n) => P(TS, n)), P(TS, 1)]);
const wrongWalk = polyline(asPrinted.raw);
const fig1 = chart({
  title: 'The same traverse, two ways',
  xLabel: 'Easting − 421,200 m', yLabel: 'Northing − 1,841,250 m',
  width: 560, height: 330,
  series: [
    { name: 'From the printed coordinates', ...shape },
    { name: 'Walked from the printed bearings', ...wrongWalk, dash: '5 4' },
  ],
  desc: 'The nine-station loop drawn from the printed coordinates closes neatly, while the same loop walked leg by leg from the printed bearings and distances ends 239 m away from where it started.',
});

const fig2 = chart({
  title: 'Total station against DGPS at 19 control points',
  xLabel: 'Control point (HCP number)', yLabel: 'Difference (mm)',
  width: 560, height: 300, xDomain: [0.5, 19.5], yDomain: [-25, 30],
  series: [
    { name: 'Horizontal distance apart', x: ids, y: dh, kind: 'dots', size: 3.2 },
    { name: 'Height difference (TS − DGPS)', x: ids, y: dv, kind: 'dots', size: 3.2 },
  ],
  hlines: [{ y: mean(dh), text: 'mean 17.0 mm horizontal' }, { y: 0, text: '' }],
  xTicks: [1, 5, 10, 15, 19],
  desc: 'Horizontal differences between the two instruments run from 3.6 to 24.8 mm with a mean of 17.0 mm; height differences are within 20 mm and change sign from point to point.',
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'loop', figure(fig1, 'Figure 1. The nine-station loop. The solid outline comes from the printed total-station coordinates; the dashed path is the same loop walked from the printed distances and bearings, which ends 239 m from its start because one leg carries the previous leg’s back bearing.'));
md = inject(md, 'agree', figure(fig2, 'Figure 2. How far apart the two instruments put each of the 19 control points: horizontally (upper points) and in height (scattered about zero). Worked out from the paper’s own two coordinate lists.'));
fs.writeFileSync(ART, md);
console.log('figures written');
