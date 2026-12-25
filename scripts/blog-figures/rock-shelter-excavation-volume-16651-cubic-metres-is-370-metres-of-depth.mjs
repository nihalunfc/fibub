// Figures for src/blog/discoveries/rock-shelter-excavation-volume-16651-cubic-metres-is-370-metres-of-depth.md,
// made with the maths of the Trench sheet (src/lib/sci/trenchgrid.ts: letters, squareOf, enToLatLon, radii).
// Run: node scripts/blog-figures/rock-shelter-excavation-volume-16651-cubic-metres-is-370-metres-of-depth.mjs
import fs from 'node:fs';
import { letters, squareOf, enToLatLon, radii } from '../../src/lib/sci/trenchgrid.ts';
import { chart, figure, inject, watermark } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/rock-shelter-excavation-volume-16651-cubic-metres-is-370-metres-of-depth.md', import.meta.url);

// From the paper: Dilena (2024), Heritage 7(8): 4472-4499, doi:10.3390/heritage7080211 (CC BY 4.0).
// Grid: 1 m squares, letters E-M west to east (9), numbers 9-13 south to north (5); nine sub-squares per square;
// depth identifier 1 to 52; total volume printed as 16,651 m3; control point on the vertex of K9, K10, L9, L10.
const SPACING = 1, COLS = 9, ROWS = 5, SUB = 3, LEVELS = 52, VOL = 16651;
const PAPER_COL = 'EFGHIJKLM'.split(''), PAPER_ROW = [9, 10, 11, 12, 13];

// Enumerate the grid with the tool's own square finder, from a point in the middle of each square.
const g = { e0: 0, n0: 0, spacing: SPACING, style: 'alnum' };
const squares = [];
for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
  const s = squareOf((c + 0.5) * SPACING, (r + 0.5) * SPACING, g);
  squares.push({ ...s, paper: `${PAPER_COL[c]}${PAPER_ROW[r]}` });
}
const AREA = squares.length * SPACING ** 2;
const CELLS = squares.length * SUB * SUB * LEVELS;

// --- Figure 1: the plan of the grid, labelled both ways, with the control point and one subdivided square.
const CELL = 46, PAD = 30, W = PAD + COLS * CELL + 12, H = PAD + ROWS * CELL + 24;
const x = (c) => PAD + c * CELL, y = (r) => PAD + (ROWS - 1 - r) * CELL;
const s1 = [`<svg class="blog-fig" viewBox="0 0 ${W} ${H}" role="img" aria-label="A plan of the ${COLS} by ${ROWS} one-metre grid. ${squares.length} squares cover ${AREA} square metres; one square is shown split into nine, and the control point sits on the vertex shared by four squares." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:11px system-ui,sans-serif">`];
s1.push('<title>The excavation grid: 9 m east by 5 m north</title>');
s1.push(`<g style="fill:none;stroke:var(--line)">${squares.map((s) => `<rect x="${x(s.ie)}" y="${y(s.in)}" width="${CELL}" height="${CELL}"/>`).join('')}</g>`);
// One square split into nine (the tool's sub-square size is spacing / 3).
const sub = squares.find((s) => s.paper === 'F10');
s1.push(`<g style="fill:none;stroke:var(--line);stroke-dasharray:2 2">${[1, 2].flatMap((k) => [
  `<line x1="${x(sub.ie) + (k * CELL) / SUB}" x2="${x(sub.ie) + (k * CELL) / SUB}" y1="${y(sub.in)}" y2="${y(sub.in) + CELL}"/>`,
  `<line x1="${x(sub.ie)}" x2="${x(sub.ie) + CELL}" y1="${y(sub.in) + (k * CELL) / SUB}" y2="${y(sub.in) + (k * CELL) / SUB}"/>`,
]).join('')}</g>`);
s1.push(`<g style="fill:var(--muted)">${squares.map((s) => `<text x="${x(s.ie) + CELL / 2}" y="${y(s.in) + CELL / 2 - 2}" text-anchor="middle">${s.paper}</text>`).join('')}</g>`);
s1.push(`<g style="fill:var(--c-blog);font-size:9px">${squares.map((s) => `<text x="${x(s.ie) + CELL / 2}" y="${y(s.in) + CELL / 2 + 11}" text-anchor="middle">${s.label}</text>`).join('')}</g>`);
// Control point: the vertex shared by K9, K10, L9 and L10.
const cp = squares.find((s) => s.paper === 'L10');
s1.push(`<circle cx="${x(cp.ie)}" cy="${y(cp.in) + CELL}" r="4" style="fill:var(--c-tools)"/>`);
s1.push(`<text x="${x(cp.ie) + 8}" y="${y(cp.in) + CELL + 15}" style="fill:var(--c-tools)">control point</text>`);
s1.push(watermark(W, H));
s1.push('</svg>');

// --- Figure 2: the depth the printed volume implies, against how much of the grid was dug.
const areas = Array.from({ length: 89 }, (_, i) => 1 + i * 0.5);
const fig2 = chart({
  title: 'Depth the printed total implies, against area excavated',
  xLabel: 'Area excavated (m²)', yLabel: 'Mean depth (m, log scale)',
  series: [
    { name: 'Read as 16,651 m³', kind: 'line', x: areas, y: areas.map((a) => Math.log10(VOL / a)) },
    { name: 'Read as 16,651 dm³', kind: 'line', x: areas, y: areas.map((a) => Math.log10(VOL / 1000 / a)), dash: '4 4' },
  ],
  yFmt: (t) => (t >= 0 ? String(10 ** t) : (10 ** t).toFixed(t >= -1 ? 1 : 2)),
  yTicks: [-2, -1, 0, 1, 2, 3, 4],
  yDomain: [-2, 4.3],
  xDomain: [1, 45],
  vlines: [{ x: AREA, text: `the whole ${AREA} m² grid`, left: true, dy: 2 }],
  desc: `Over the grid's full ${AREA} m², 16,651 m3 is ${(VOL / AREA).toFixed(2)} m of depth and 16,651 dm3 is ${(VOL / 1000 / AREA).toFixed(3)} m. Digging less of the grid only makes the first reading worse.`,
  height: 300,
});

// --- Figure 3: the curvature term in the grid-to-latitude conversion, against the instrument's own tolerance.
const easts = Array.from({ length: 100 }, (_, i) => 10 + i * 10);
const LATS = [20, 40, 60];
const termMm = (east, lat0) => {
  const { M } = radii(lat0);
  const got = enToLatLon(east, 0, lat0, 0).lat; // northing 0, so all of it is the curvature term
  return Math.abs((lat0 - got) * (Math.PI / 180) * M) * 1000;
};
const fig3 = chart({
  title: 'The curvature term, against the total station it is used with',
  xLabel: 'East of the grid origin (m)', yLabel: 'Term (mm, log scale)',
  series: [
    ...LATS.map((lat, i) => ({ name: `Latitude ${lat}°`, kind: 'line', x: easts, y: easts.map((e) => Math.log10(termMm(e, lat))), dash: i === 1 ? undefined : i === 0 ? '5 3' : '2 3' })),
    { name: 'Leica TS06: 1 mm + 1 ppm', kind: 'line', x: easts, y: easts.map((e) => Math.log10(1 + e / 1000)), colour: 'var(--ink)', dash: '1 3' },
  ],
  yFmt: (t) => (t >= 0 ? String(+(10 ** t).toPrecision(2)) : (10 ** t).toFixed(Math.min(4, -Math.floor(t)))),
  yTicks: [-4, -3, -2, -1, 0, 1, 2],
  yDomain: [-4, 2.2],
  xDomain: [10, 1000],
  vlines: [{ x: 9 * SPACING, text: '', dy: 0 }],
  desc: `The second-order term the trench sheet carries is ${termMm(9, 40).toFixed(5)} mm at 9 m east and latitude 40 degrees, and only reaches the instrument's 1 mm + 1 ppm somewhere past 100 m.`,
  height: 300,
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'plan', figure(s1.join(''), `Figure 1. The grid as the trench sheet enumerates it: ${squares.length} one-metre squares, ${AREA} m² of plan, with the paper's labels in grey and the tool's own letters-and-numbers labels underneath. Square F10 is shown split into the nine sub-squares the paper describes, and the dot marks the control point on the vertex shared by K9, K10, L9 and L10.`));
md = inject(md, 'depth', figure(fig2, `Figure 2. Mean depth implied by the printed total, against how much of the grid was excavated, on a logarithmic scale. At the full ${AREA} m² the two readings give ${(VOL / AREA).toFixed(2)} m and ${(VOL / 1000 / AREA).toFixed(3)} m.`));
md = inject(md, 'curvature', figure(fig3, `Figure 3. The size of the curvature term in the trench sheet's grid-to-latitude conversion, at three latitudes, against the quoted accuracy of the total station used at the site. At the 9 m width of this grid the term is thousands of times smaller than the instrument's own tolerance.`));
fs.writeFileSync(ART, md);

console.log('squares', squares.length, 'area', AREA, 'labels', squares[0].label, '->', squares[squares.length - 1].label);
console.log('sub-square side (cm)', (100 * SPACING / SUB).toFixed(2), 'area (m2)', (SPACING ** 2 / (SUB * SUB)).toFixed(4), 'count', squares.length * SUB * SUB);
console.log('cells', CELLS, '16651 share', (VOL / CELLS * 100).toFixed(2), '%', 'levels used', (VOL / CELLS * LEVELS).toFixed(1));
console.log('depth as m3', (VOL / AREA).toFixed(3), 'as dm3', (VOL / 1000 / AREA).toFixed(5));
console.log('litre per cell thickness (mm)', (1000 * 0.001 / (SPACING ** 2 / (SUB * SUB))).toFixed(2));
console.log('artefacts', 1337 + 2853, (1337 / 4190 * 100).toFixed(3), (2853 / 4190 * 100).toFixed(3));
console.log('curvature term at 9 m (mm):', LATS.map((l) => `${l}deg ${termMm(9, l).toFixed(5)}`).join(' | '));
for (const lat of LATS) { const e = easts.find((x) => termMm(x, lat) >= 1 + x / 1000); console.log(`reaches the instrument spec at ${lat}deg:`, e, 'm'); }
console.log('letters 0,25,26', [0, 25, 26].map(letters).join(','));
console.log('fig sizes (bytes):', s1.join('').length, fig2.length, fig3.length);
