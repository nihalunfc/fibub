// Figures for src/blog/discoveries/rain-gauge-network-convex-hull-covers-18-per-cent.md
// Geometry from the Voronoi diagrams tool (src/lib/sci/voronoi-delaunay.ts: delaunay, hull, cells, polyArea, mst,
// edgesOf, emptyCircle) with the longitude/latitude to kilometre step of src/lib/sci/thiessen.ts (Rain gauge average).
// Run: node scripts/blog-figures/rain-gauge-network-convex-hull-covers-18-per-cent.mjs
import fs from 'node:fs';
import * as V from '../../src/lib/sci/voronoi-delaunay.ts';
import { lonLatToKm } from '../../src/lib/sci/thiessen.ts';
import { chart, figure, inject, watermark } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/rain-gauge-network-convex-hull-covers-18-per-cent.md', import.meta.url);

// Tables 1 and 2 of Sammen, Mohamed, Ghazali, Sideq and Abdul Aziz (2018), MATEC Web Conf. 162: 03012,
// doi:10.1051/matecconf/201816203012 (CC BY 4.0): station, degrees/minutes/seconds N and E, Thiessen area km2, weight.
const S = [
  ['Sg. Sara', '9138', [5, 25, 32], [101, 25, 56], 571.417, 0.166],
  ['Lebuhraya Timur-Barat', '9132', [5, 36, 20], [101, 32, 54], 797.926, 0.232],
  ['Kg. Sungai Tiang', '9120', [5, 41, 38], [101, 26, 38], 431.013, 0.125],
  ['Pejabat Perikanan Banding', '9187', [5, 33, 6], [101, 21, 13], 430.361, 0.125],
  ['Sg. Kelian', '9139', [5, 19, 37], [101, 21, 43], 600.925, 0.175],
  ['Empangan Temengor', '9061', [5, 24, 23], [101, 17, 38], 112.374, 0.033],
  ['Sg. Tan Hain', '9119', [5, 44, 51], [101, 23, 18], 490.445, 0.143],
];
const dms = ([d, m, s]) => d + m / 60 + s / 3600;
const { pts: kmPts } = lonLatToKm(S.map((r) => [dms(r[3]), dms(r[2])]));
const pts = kmPts.map(([x, y]) => ({ x, y }));
const A = S.map((r) => r[4]), Wp = S.map((r) => r[5]);
const total = A.reduce((a, b) => a + b, 0), STATED = 3506;

const hl = V.hull(pts), hullPoly = hl.map((i) => [pts[i].x, pts[i].y]);
const hullA = Math.abs(V.polyArea(hullPoly));
const interior = pts.map((_, i) => i).filter((i) => !hl.includes(i));
const BOX = [-22, -30, 22, 30];
const cs = V.cells(pts, BOX);
const big = V.cells(pts, [-600, -600, 600, 600]);
const tris = V.delaunay(pts), eds = V.edgesOf(tris), mst = V.mst(pts), nn = V.nearestNeighbourEdges(pts);
const d = (i, j) => Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y);
const nnDist = pts.map((_, i) => Math.min(...pts.map((_, j) => (i === j ? Infinity : d(i, j)))));
const cellA = pts.map((_, i) => (interior.includes(i) ? Math.abs(V.polyArea(big[i])) : NaN));
const missed = interior.reduce((s, i) => s + cellA[i] - A[i], 0);

// Figure 1: the gauge network as the tool draws it.
const W = 560, H = 440, mx = [60, 360], my = [22, 428];
const sx = (x) => mx[0] + ((x - BOX[0]) / (BOX[2] - BOX[0])) * (mx[1] - mx[0]);
const sy = (y) => my[1] - ((y - BOX[1]) / (BOX[3] - BOX[1])) * (my[1] - my[0]);
const path = (p) => p.map(([x, y], i) => `${i ? 'L' : 'M'}${sx(x).toFixed(1)} ${sy(y).toFixed(1)}`).join('') + 'Z';
const o = [];
o.push(`<text x="12" y="16" style="fill:var(--ink);font-weight:600;font-size:14px">Seven rain gauges, their Thiessen cells and their hull</text>`);
for (const c of cs) if (c.length > 2) o.push(`<path d="${path(c)}" style="fill:none;stroke:var(--line);stroke-width:1"/>`);
o.push(`<path d="${path(hullPoly)}" style="fill:var(--accent-soft);stroke:var(--c-tools);stroke-width:1.6;stroke-dasharray:5 4"/>`);
for (const [a, b] of eds) o.push(`<line x1="${sx(pts[a].x).toFixed(1)}" y1="${sy(pts[a].y).toFixed(1)}" x2="${sx(pts[b].x).toFixed(1)}" y2="${sy(pts[b].y).toFixed(1)}" style="stroke:var(--muted);stroke-width:0.8;opacity:.55"/>`);
S.forEach((r, i) => {
  o.push(`<circle cx="${sx(pts[i].x).toFixed(1)}" cy="${sy(pts[i].y).toFixed(1)}" r="4" style="fill:var(--c-blog)"/>`);
  const right = pts[i].x < 6;
  o.push(`<text x="${(sx(pts[i].x) + (right ? 8 : -8)).toFixed(1)}" y="${(sy(pts[i].y) + 4).toFixed(1)}" text-anchor="${right ? 'start' : 'end'}" style="fill:var(--ink);font-size:11px">${r[1]}</text>`);
});
// 10 km scale bar
const x0 = sx(BOX[0] + 2), x1 = sx(BOX[0] + 12), yb = my[1] - 8;
o.push(`<line x1="${x0.toFixed(1)}" x2="${x1.toFixed(1)}" y1="${yb}" y2="${yb}" style="stroke:var(--ink);stroke-width:2"/><text x="${((x0 + x1) / 2).toFixed(1)}" y="${yb - 5}" text-anchor="middle" style="fill:var(--muted);font-size:11px">10 km</text>`);
o.push(`<text x="378" y="60" style="fill:var(--muted);font-size:11px">Thin lines: Thiessen cell</text><text x="378" y="78" style="fill:var(--muted);font-size:11px">boundaries (clipped to</text><text x="378" y="96" style="fill:var(--muted);font-size:11px">a 44 x 60 km window).</text>`);
o.push(`<text x="378" y="126" style="fill:var(--muted);font-size:11px">Dashed: the convex hull</text><text x="378" y="144" style="fill:var(--muted);font-size:11px">of the gauges,</text><text x="378" y="162" style="fill:var(--muted);font-size:11px">${hullA.toFixed(0)} km², which is</text><text x="378" y="180" style="fill:var(--muted);font-size:11px">${((100 * hullA) / total).toFixed(0)} % of the ${total.toFixed(0)} km²</text><text x="378" y="198" style="fill:var(--muted);font-size:11px">the table weights.</text>`);
o.push(`<text x="378" y="228" style="fill:var(--muted);font-size:11px">Faint: the Delaunay</text><text x="378" y="246" style="fill:var(--muted);font-size:11px">graph, ${eds.length} neighbour</text><text x="378" y="264" style="fill:var(--muted);font-size:11px">pairs.</text>`);
const alt1 = `Map of the seven rain gauges in local kilometres, with their Thiessen cell boundaries, the Delaunay neighbour graph and the dashed convex hull of ${hullA.toFixed(0)} square kilometres. Only stations 9120 and 9187 lie inside the hull.`;
const fig1 = `<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 ${W} ${H}" role="img" aria-label="${alt1}" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Seven rain gauges, their Thiessen cells and their hull</title>${o.join('')}${watermark(W, H)}</svg><figcaption>Figure 1. The gauge network rebuilt from the paper's own degrees, minutes and seconds. Five of the seven stations sit on the convex hull, so only 9120 and 9187 have Thiessen cells that geometry closes; the other five reach outwards until the catchment boundary stops them.</figcaption></figure>`;

// Figure 2: printed area against what the geometry gives.
const ix = S.map((_, i) => i + 1);
const fig2 = chart({
  title: 'Printed Thiessen area against the geometry', xLabel: 'Station, in table order', yLabel: 'Area (km²)',
  series: [
    { name: 'Printed', kind: 'dots', x: ix, y: A, size: 4.5 },
    { name: 'Voronoi cell', kind: 'dots', x: ix, y: cellA, size: 4.5, colour: 'var(--c-tools)' },
    { name: 'Nearest-gauge disc', kind: 'dots', x: ix, y: nnDist.map((r) => Math.PI * (r / 2) ** 2), size: 3.4, colour: 'var(--muted)' },
  ],
  xDomain: [0.5, 7.5], yDomain: [0, 1300], xTicks: ix, xFmt: (t) => S[t - 1][1],
  hlines: [{ y: total / 7, text: 'mean printed area' }],
  desc: `For each station: the Thiessen area the paper prints, the area of its Voronoi cell where geometry closes it (stations 9120 and 9187 only, at ${cellA[2].toFixed(0)} and ${cellA[3].toFixed(0)} km²), and the disc of radius half the distance to its nearest neighbour.`,
  height: 300,
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'map', fig1);
md = inject(md, 'areas', fig2);
fs.writeFileSync(ART, md);

console.log('hull', hl.map((i) => S[i][1]).join(','), 'area', hullA.toFixed(2), 'share', ((100 * hullA) / total).toFixed(2) + '%');
console.log('sum of printed areas', total.toFixed(3), 'stated catchment', STATED, 'deficit', (STATED - total).toFixed(3), ((100 * (STATED - total)) / STATED).toFixed(2) + '%');
console.log('weights from the polygon sum', A.map((a) => (a / total).toFixed(4)).join(' '));
console.log('weights from 3506          ', A.map((a) => (a / STATED).toFixed(4)).join(' '));
console.log('printed                    ', Wp.map((w) => w.toFixed(3)).join('  '), 'sum', Wp.reduce((a, b) => a + b, 0).toFixed(3));
console.log('triangles', tris.length, '= 2n-2-h', 2 * 7 - 2 - hl.length, '; edges', eds.length, '= 3n-3-h', 3 * 7 - 3 - hl.length);
console.log('empty-circle check', JSON.stringify(V.emptyCircle(pts, tris)), 'NN in MST', V.edgeSubset(nn, mst.edges), 'MST in Delaunay', V.edgeSubset(mst.edges, eds));
console.log('MST length km', mst.length.toFixed(3), 'nearest-neighbour range', Math.min(...nnDist).toFixed(2), 'to', Math.max(...nnDist).toFixed(2));
console.log('bounded cells', interior.map((i) => `${S[i][1]} ${cellA[i].toFixed(2)} vs printed ${A[i]}`).join(' | '), 'missed', missed.toFixed(2));
console.log('fig bytes', fig1.length, fig2.length);
