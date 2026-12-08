// Figures for src/blog/discoveries/great-circle-facility-location-optimal-point-distances.md.
// Everything is computed with the maths behind the Spherical triangles tool (src/lib/sci/spherical-trigonometry.ts):
// gcDistance for every great-circle distance, fromLonLat/toLonLat/unit for the vector centroid, slerp for the
// great-circle sweep in Figure 3. Inputs are the eight sites of the paper's Table 1 and its printed optimal point.
// Run: node scripts/blog-figures/great-circle-facility-location-optimal-point-distances.mjs
import fs from 'node:fs';
import { gcDistance, fromLonLat, toLonLat, unit, slerp, dot, norm } from '../../src/lib/sci/spherical-trigonometry.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/great-circle-facility-location-optimal-point-distances.md', import.meta.url);
const R = 6371.009;               // the paper's own Earth radius, km
const R2D = 180 / Math.PI;

// ---- the paper's Table 1: eight sites, degrees-minutes-seconds, and the weights
const dms = (d, m, s, sg) => sg * (d + m / 60 + s / 3600);
const SITES = [
  { lat: dms(5, 30, 45, 1), lon: dms(15, 30, 30, 1), w: 2, latR: 0.0962, lonR: 0.2707, gcd: 7.8343 },
  { lat: dms(15, 15, 15, -1), lon: dms(5, 30, 45, 1), w: 1, latR: -0.2662, lonR: 0.0962, gcd: 2553.6 },
  { lat: dms(40, 15, 45, 1), lon: dms(35, 15, 45, -1), w: 1, latR: 0.7027, lonR: -0.6155, gcd: 6362.2 },
  { lat: dms(25, 30, 45, -1), lon: dms(25, 15, 30, 1), w: 1, latR: -0.4453, lonR: 0.4408, gcd: 3599.3 },
  { lat: dms(35, 45, 45, -1), lon: dms(10, 45, 45, 1), w: 1, latR: -0.6242, lonR: 0.1878, gcd: 4609.7 },
  { lat: dms(20, 30, 30, 1), lon: dms(40, 30, 15, 1), w: 2, latR: 0.3579, lonR: 0.7069, gcd: 3172.5 },
  { lat: dms(10, 45, 30, 1), lon: dms(30, 30, 30, 1), w: 1, latR: 0.1878, lonR: 0.53254, gcd: 1749.5 },
  { lat: dms(30, 30, 30, -1), lon: dms(20, 30, 30, -1), w: 1, latR: -0.5325, lonR: -0.3579, gcd: 5539.6 },
];
const OPT = { lat: 0.095125 * R2D, lon: 0.271249 * R2D };          // the paper's printed optimal supply point
const MC = { lat: -0.06545 * R2D, lon: 0.1576925 * R2D };          // the paper's printed "mass centre"

const total = (lat, lon, weighted) => SITES.reduce((s, p) => s + (weighted ? p.w : 1) * gcDistance(lat, lon, p.lat, p.lon, R), 0);

/** Pattern search for the 1-median on the sphere, using only the tool's own distance function. */
function median(weighted, start) {
  let best = [start.lat, start.lon], bv = total(best[0], best[1], weighted), step = 8;
  for (let it = 0; it < 200 && step > 1e-9; it++) {
    let moved = false;
    for (const dla of [-step, 0, step]) for (const dlo of [-step, 0, step]) {
      if (!dla && !dlo) continue;
      const v = total(best[0] + dla, best[1] + dlo, weighted);
      if (v < bv - 1e-12) { bv = v; best = [best[0] + dla, best[1] + dlo]; moved = true; }
    }
    if (!moved) step /= 2;
  }
  return { lat: best[0], lon: best[1], val: bv };
}
const UNW = median(false, OPT), WTD = median(true, OPT);

// ---- Figure 1: the eight sites and the three candidate centres
const fig1 = figure(chart({
  title: 'Eight sites and three candidate centres',
  xLabel: 'Longitude (degrees east)', yLabel: 'Latitude (degrees north)',
  xDomain: [-40, 45], yDomain: [-40, 45], width: 560, height: 310,
  series: [
    { name: 'sites (weight 1)', kind: 'dots', size: 3.4, x: SITES.filter((p) => p.w === 1).map((p) => p.lon), y: SITES.filter((p) => p.w === 1).map((p) => p.lat) },
    { name: 'sites (weight 2)', kind: 'dots', size: 6, x: SITES.filter((p) => p.w === 2).map((p) => p.lon), y: SITES.filter((p) => p.w === 2).map((p) => p.lat) },
    { name: 'paper point', kind: 'dots', noLegend: true, size: 4.6, x: [OPT.lon], y: [OPT.lat], colour: 'var(--ink)', label: { text: 'paper', dx: 8, dy: -6 } },
    { name: 'mass centre', kind: 'dots', noLegend: true, size: 4.6, x: [MC.lon], y: [MC.lat], colour: 'var(--muted)', label: { text: 'mass centre', dx: 8, dy: 12 } },
    { name: 'true optimum', kind: 'dots', noLegend: true, size: 4.6, x: [UNW.lon], y: [UNW.lat], colour: 'var(--muted)', label: { text: 'unweighted optimum', dx: -8, dy: 14, anchor: 'end' } },
  ],
  desc: 'The eight sites of the paper’s Table 1 plotted by longitude and latitude, with the two weight-2 sites drawn larger, beside the paper’s printed mass centre, its printed optimal supply point and the true unweighted optimum.',
}), 'Figure 1. The paper’s eight sites, with its printed starting point (the "mass centre"), its printed optimal supply point and the point that really minimises the unweighted total distance. The paper’s point sits almost on top of the first site, which carries weight 2.');

// ---- Figure 2: residual of the recomputation, from each of the two printed coordinate columns
const idx = SITES.map((_, i) => i + 1);
const fromDms = SITES.map((p) => gcDistance(OPT.lat, OPT.lon, p.lat, p.lon, R) - p.gcd);
const fromRad = SITES.map((p) => gcDistance(OPT.lat, OPT.lon, p.latR * R2D, p.lonR * R2D, R) - p.gcd);
const fig2 = figure(chart({
  title: 'Recomputed minus published distance, per site',
  xLabel: 'Site (row of Table 1)', yLabel: 'Difference (km)',
  xDomain: [0.5, 8.5], xTicks: idx, width: 560, height: 290,
  series: [
    { name: 'from the DMS column', kind: 'dots', size: 4, x: idx, y: fromDms },
    { name: 'from the radian column', kind: 'dots', size: 4, x: idx, y: fromRad },
  ],
  hlines: [{ y: 0, text: 'published value' }],
  desc: 'For each of the eight sites, the great-circle distance recomputed with the Spherical triangles tool minus the distance printed in the paper, once from the paper’s degrees-minutes-seconds column and once from its four-decimal radian column.',
}), 'Figure 2. The same eight distances, recomputed from each of the two coordinate columns the paper prints. Read from the seconds-of-arc column the agreement is within 0.05 km; read from the four-decimal radian column the error reaches 0.45 km, because four decimals of a radian is 640 m on the ground.');

// ---- Figure 3: the two objective functions along the great circle from the paper's point to the true optimum
const u = fromLonLat(OPT.lon, OPT.lat), v = fromLonLat(UNW.lon, UNW.lat);
const ts = [], unw = [], wtd = [];
for (let i = 0; i <= 120; i++) {
  const t = i / 120, p = toLonLat(slerp(u, v, t));
  ts.push(gcDistance(OPT.lat, OPT.lon, p.lat, p.lon, R));
  unw.push(total(p.lat, p.lon, false));
  wtd.push(total(p.lat, p.lon, true) / 10 * 8);   // scaled to the same axis: weighted total per unit of total weight x 8
}
const fig3 = figure(chart({
  title: 'Total distance along the route between the two centres',
  xLabel: 'Distance from the paper’s point (km)', yLabel: 'Total distance (km)',
  width: 560, height: 300,
  series: [
    { name: 'unweighted', x: ts, y: unw },
    { name: 'weighted (per unit weight x 8)', x: ts, y: wtd },
  ],
  vlines: [{ x: 0, text: 'paper’s point' }],
  desc: 'The unweighted and weighted total great-circle distance, evaluated along the great circle that runs from the paper’s printed optimal point to the true unweighted optimum 1,535 km away. The unweighted total falls by 688 km; the weighted total rises at once.',
}), 'Figure 3. Walking from the paper’s printed point along the great circle towards the true unweighted optimum. The unweighted total (the quantity the paper reports) keeps falling, by 688 km in all; the weighted total, scaled onto the same axis, rises immediately. The printed point is optimal for the weighted problem and not for the one whose value is printed.');

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'sites', fig1);
md = inject(md, 'residual', fig2);
md = inject(md, 'objective', fig3);
fs.writeFileSync(ART, md);

// ---- the numbers quoted in the article
const vertexPull = (() => {
  const v1 = fromLonLat(SITES[0].lon, SITES[0].lat); let g = [0, 0, 0];
  for (let i = 1; i < SITES.length; i++) {
    const vi = fromLonLat(SITES[i].lon, SITES[i].lat), d = dot(vi, v1);
    const t = unit([vi[0] - d * v1[0], vi[1] - d * v1[1], vi[2] - d * v1[2]]);
    g = [g[0] + SITES[i].w * t[0], g[1] + SITES[i].w * t[1], g[2] + SITES[i].w * t[2]];
  }
  return norm(g);
})();
console.log('unweighted total at the paper point', total(OPT.lat, OPT.lon, false).toFixed(3), '(paper 27594.32)');
console.log('weighted total at the paper point  ', total(OPT.lat, OPT.lon, true).toFixed(3));
console.log('unweighted optimum', UNW.lat.toFixed(4), UNW.lon.toFixed(4), UNW.val.toFixed(3), 'saving', (total(OPT.lat, OPT.lon, false) - UNW.val).toFixed(2));
console.log('distance paper point -> unweighted optimum', gcDistance(OPT.lat, OPT.lon, UNW.lat, UNW.lon, R).toFixed(1));
console.log('weighted optimum', WTD.lat.toFixed(4), WTD.lon.toFixed(4), WTD.val.toFixed(3), 'site 1 is', SITES[0].lat.toFixed(4), SITES[0].lon.toFixed(4));
console.log('distance paper point -> site 1', gcDistance(OPT.lat, OPT.lon, SITES[0].lat, SITES[0].lon, R).toFixed(4), '(paper Table 2 row 1: 7.8343)');
console.log('tangent pull of the other seven sites at site 1 =', vertexPull.toFixed(4), 'against weight', SITES[0].w);
console.log('residual from DMS   : max', Math.max(...fromDms.map(Math.abs)).toFixed(4));
console.log('residual from radians: max', Math.max(...fromRad.map(Math.abs)).toFixed(4));
console.log('mass centre: plain mean of the radian columns =', (SITES.reduce((s, p) => s + p.latR, 0) / 8).toFixed(6), (SITES.reduce((s, p) => s + p.lonR, 0) / 8).toFixed(6), '(paper -0.06545, 0.1576925)');
console.log('mass centre: weighted mean of the radian columns =', (SITES.reduce((s, p) => s + p.w * p.latR, 0) / 10).toFixed(6), (SITES.reduce((s, p) => s + p.w * p.lonR, 0) / 10).toFixed(6));
