// Figures for src/blog/discoveries/map-projection-scale-bars-north-arrows-distortion-recomputed.md, made with the
// maths of the Tissot explorer (src/lib/sci/tissot.ts: the projections and Snyder's distortion factors).
// Run: node scripts/blog-figures/map-projection-scale-bars-north-arrows-distortion-recomputed.mjs
import fs from 'node:fs';
import { byId, factors } from '../../src/lib/sci/tissot.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/map-projection-scale-bars-north-arrows-distortion-recomputed.md', import.meta.url);
const Q = (lon0, lat0 = 0, lat1 = 0, lat2 = 0) => ({ lon0, lat0, lat1, lat2 });
const PLAIN = Q(0);                       // Mercator, plate carree: central meridian 0
const LAEA = Q(10, 52);                   // EPSG:3035, Lambert azimuthal equal-area for Europe
const AEA = Q(-96, 23, 29.5, 45.5);       // EPSG:5070, Albers equal-area conic for North America
const TM30 = Q(-3);                       // UTM zone 30N, central meridian 3 deg west
const f = (id, lon, lat, q) => factors(byId(id), lon, lat, q);

// 1. The paper's stated distortion figures, recomputed.
for (const lat of [45, 60, 70, 75]) {
  const m = f('merc', 0, lat, PLAIN), e = f('eqc', 0, lat, PLAIN);
  console.log(`lat ${lat}: Mercator linear ${m.h.toFixed(4)}, area ${m.s.toFixed(4)} | plate carree east-west ${e.k.toFixed(4)}, area ${e.s.toFixed(4)}, shear ${e.omega.toFixed(2)} deg`);
}
console.log('Mercator areal scale at 72 deg (a Greenland latitude):', f('merc', -42, 72, PLAIN).s.toFixed(3), 'and at 2 deg:', f('merc', 20, 2, PLAIN).s.toFixed(4));
// UTM: the Tissot explorer's transverse Mercator is on a sphere and has no central-meridian factor, so apply 0.9996.
for (const dl of [0, 1, 2, 3]) console.log(`UTM scale ${dl} deg from the central meridian on the equator:`, (f('tmerc', dl, 0, PLAIN).k * 0.9996).toFixed(7));

// 2. Meridian convergence: how wrong one north arrow is.
const extremes = (id, q, lo0, lo1, la0, la1) => {
  let mn = Infinity, mx = -Infinity, atMn = [], atMx = [];
  for (let lo = lo0; lo <= lo1; lo += 0.5) for (let la = la0; la <= la1; la += 0.5) {
    const r = f(id, lo, la, q); if (!r) continue;
    if (r.conv < mn) { mn = r.conv; atMn = [lo, la]; }
    if (r.conv > mx) { mx = r.conv; atMx = [lo, la]; }
  }
  return { mn, atMn, mx, atMx };
};
const eu = extremes('laea', LAEA, -25, 45, 34, 72), us = extremes('aea', AEA, -125, -67, 24, 49), uk = extremes('tmerc', TM30, -6, 0, 50, 61);
console.log('EPSG:3035 over Europe: convergence', eu.mn.toFixed(2), 'at', eu.atMn, 'to', eu.mx.toFixed(2), 'at', eu.atMx);
console.log('EPSG:5070 over the USA: convergence', us.mn.toFixed(2), 'at', us.atMn, 'to', us.mx.toFixed(2), 'at', us.atMx);
console.log('UTM zone 30N, 50 to 61 N: convergence', uk.mn.toFixed(2), 'to', uk.mx.toFixed(2));
// Area and shape distortion of the two equal-area workhorses.
for (const [name, id, q, pts] of [['EPSG:3035', 'laea', LAEA, [[10, 52], [-10, 35], [30, 70], [-25, 71]]], ['EPSG:5070', 'aea', AEA, [[-96, 37.5], [-125, 49], [-67, 25]]]])
  for (const [lo, la] of pts) { const r = f(id, lo, la, q); console.log(`${name} at ${lo},${la}: area ${r.s.toFixed(6)}, meridian scale ${r.h.toFixed(4)}, parallel scale ${r.k.toFixed(4)}, shear ${r.omega.toFixed(2)} deg, north off by ${r.conv.toFixed(2)} deg`); }

const lats = Array.from({ length: 76 }, (_, i) => i);
const fig1 = chart({
  title: 'How much bigger things are drawn than they are',
  xLabel: 'Latitude (degrees)', yLabel: 'Areal scale (1 = true)',
  width: 560, height: 310, xDomain: [0, 75], yDomain: [0, 15.5],
  series: [
    { name: 'Mercator', x: lats, y: lats.map((la) => f('merc', 0, la, PLAIN).s) },
    { name: 'Plate carrée (raw degrees)', x: lats, y: lats.map((la) => f('eqc', 0, la, PLAIN).s) },
    { name: 'Equal-area (EPSG:3035)', x: lats, y: lats.map((la) => f('laea', 10, la, LAEA).s) },
  ],
  vlines: [{ x: 60, text: '60°', left: true }, { x: 75, text: '75°', left: true, dy: 16 }],
  hlines: [{ y: 1, text: 'true area' }],
  desc: 'On Mercator the areal scale is 1 over the square of the cosine of latitude: 2 at 45 degrees, 4 at 60 and 14.9 at 75. On plate carree it is 1 over the cosine: 1.41, 2 and 3.86. An equal-area projection stays at 1.',
});

const lons = Array.from({ length: 141 }, (_, i) => -25 + i * 0.5);
const fig2 = chart({
  title: 'How far grid north is from true north on EPSG:3035',
  xLabel: 'Longitude (degrees east)', yLabel: 'North arrow error (degrees)',
  width: 560, height: 310, xDomain: [-25, 45],
  series: [40, 55, 70].map((la) => ({ name: `${la}° latitude`, x: lons, y: lons.map((lo) => { const r = f('laea', lo, la, LAEA); return r ? r.conv : NaN; }) })),
  hlines: [{ y: 0, text: '' }],
  vlines: [{ x: 10, text: 'central meridian' }],
  desc: 'On the standard European equal-area projection the meridians lean away from the map grid by up to 33 degrees at the corners, and the lean grows with both latitude and distance from the central meridian.',
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'area', figure(fig1, 'Figure 1. Areal scale against latitude for Mercator, for raw longitude-latitude degrees (plate carrée) and for the equal-area projection used for European statistics, computed from the Tissot explorer’s distortion factors. The two vertical lines mark the latitudes the paper quotes.'));
md = inject(md, 'north', figure(fig2, 'Figure 2. The angle between the meridian and the map grid on EPSG:3035 at three latitudes: how many degrees a single north arrow is wrong by at that spot. Zero only on the central meridian.'));
fs.writeFileSync(ART, md);
console.log('figures written');
