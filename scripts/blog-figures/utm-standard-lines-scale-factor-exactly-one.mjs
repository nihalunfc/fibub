// Figures for src/blog/discoveries/utm-standard-lines-scale-factor-exactly-one.md, made with the maths of the
// UTM converter (src/lib/sci/utm.ts: the Kruger series transverse Mercator and its point scale factor).
// Run: node scripts/blog-figures/utm-standard-lines-scale-factor-exactly-one.mjs   (rewrites the charts in the article)
import fs from 'node:fs';
import { tmForward, WGS84 } from '../../src/lib/sci/utm.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/utm-standard-lines-scale-factor-exactly-one.md', import.meta.url);
const K0 = 0.9996; // UTM central-meridian scale factor (public grid definition)

const k = (lat, dlon) => tmForward(lat, dlon, 0, WGS84, K0).scale;
// The standard line: at each latitude, the longitude difference where the point scale factor is exactly 1.
function dlonAtK1(lat) {
  let lo = 0, hi = 90;
  for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; k(lat, m) < 1 ? (lo = m) : (hi = m); }
  return (lo + hi) / 2;
}
// Its closest approach to the pole: the latitude where the line crosses the meridian 90 degrees from the central one.
function latAtK1(dlon) {
  let lo = 80, hi = 89.999;
  for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; k(m, dlon) > 1 ? (lo = m) : (hi = m); }
  return (lo + hi) / 2;
}
const dms = (d) => { const a = Math.abs(d), D = Math.floor(a), M = Math.floor((a - D) * 60); return `${D}°${String(M).padStart(2, '0')}′${((a - D - M / 60) * 3600).toFixed(3)}″`; };

// Equator and the point nearest the pole.
const eq = { lat: 0, dlon: dlonAtK1(0) };
eq.f = tmForward(eq.lat, eq.dlon, 0, WGS84, K0);
const pol = { dlon: 90, lat: latAtK1(90) };
pol.f = tmForward(pol.lat, pol.dlon, 0, WGS84, K0);
const poleGrid = tmForward(90, 0, 0, WGS84, K0); // the pole's own grid northing on this projection
const polDist = Math.hypot(pol.f.x - poleGrid.x, pol.f.y - poleGrid.y);

// The secant-cylinder prediction: a cylinder of radius k0 times the equatorial radius cuts the equator where cos(dlon) = k0.
const secantDlon = Math.acos(K0) / (Math.PI / 180);
const secantX = tmForward(0, secantDlon, 0, WGS84, K0).x;

// The whole standard line, latitude by latitude.
const lats = [], xs = [], dlons = [];
for (let lat = 0; lat <= 88.37; lat += 0.5) { const d = dlonAtK1(lat); if (d >= 89.99) break; lats.push(lat); dlons.push(d); xs.push(tmForward(lat, d, 0, WGS84, K0).x / 1000); }
lats.push(pol.lat); dlons.push(90); xs.push(pol.f.x / 1000);

console.log('equator:', dms(eq.dlon), 'x =', eq.f.x.toFixed(2), 'm, k =', eq.f.scale.toFixed(12));
console.log('nearest the pole:', dms(pol.lat), 'x =', pol.f.x.toFixed(2), 'm, distance from the pole =', polDist.toFixed(2));
console.log('variation:', (pol.f.x - eq.f.x).toFixed(2), 'm');
console.log('secant cylinder:', dms(secantDlon), '-> x =', secantX.toFixed(2), 'm, which is', (secantX - eq.f.x).toFixed(2), 'm too far out');
console.log('paper printed 179553.99 and 180765.60; offsets', (eq.f.x - 179553.99).toFixed(2), (polDist - 180765.6).toFixed(2));
console.log('paper difference 1211.61 vs ours', (polDist - eq.f.x).toFixed(2));

const fig1 = chart({
  title: 'Where the UTM grid is true to scale',
  xLabel: 'Latitude (degrees)', yLabel: 'Distance from the central meridian (km)',
  width: 560, height: 300, xDomain: [0, 89], yDomain: [179.4, 181.1],
  series: [
    { name: 'Standard line (scale exactly 1)', x: lats, y: xs },
    { name: 'Secant-cylinder prediction', x: [0, 89], y: [secantX / 1000, secantX / 1000], dash: '5 4' },
    { name: 'Paper’s two printed values', x: [0, pol.lat], y: [179.55399, 180.7656], kind: 'dots', size: 3.4 },
  ],
  desc: 'The UTM standard line runs 179.75 km from the central meridian at the equator and widens to 180.97 km near the pole, while the secant-cylinder picture puts it at a constant 180.36 km.',
});

// Scale factor across a zone at three latitudes.
const dd = Array.from({ length: 121 }, (_, i) => (i * 3) / 120);
const scaleSeries = [0, 45, 70].map((lat) => ({ name: `${lat}° latitude`, x: dd, y: dd.map((d) => k(lat, d)) }));
const fig2 = chart({
  title: 'Point scale factor across one UTM zone',
  xLabel: 'Degrees of longitude from the central meridian', yLabel: 'Point scale factor',
  width: 560, height: 300, xDomain: [0, 3], yDomain: [0.9995, 1.0011],
  series: scaleSeries,
  hlines: [{ y: 1, text: 'true to scale' }],
  yFmt: (v) => v.toFixed(4),
  desc: 'The scale factor starts at 0.9996 on the central meridian and rises to about 1.00097 at the zone edge on the equator; it crosses 1 further out the nearer the pole you are.',
});
console.log('zone edge at the equator:', k(0, 3).toFixed(8), 'at 45:', k(45, 3).toFixed(8), 'at 70:', k(70, 3).toFixed(8));
console.log('worst distortion in a zone:', ((k(0, 3) - 1) * 100).toFixed(4), '% out, and', ((1 - K0) * 100).toFixed(2), '% in');

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'line', figure(fig1, 'Figure 1. The UTM standard line, where the grid is neither stretched nor squeezed, worked out from the UTM converter’s own scale factor. It is 179.75 km from the central meridian on the equator and 180.97 km at its closest approach to the pole. The dashed line is where the secant-cylinder picture puts it. The two dots are the distances printed in the paper.'));
md = inject(md, 'scale', figure(fig2, 'Figure 2. The point scale factor from the central meridian out to the edge of a 6-degree zone, at three latitudes. The dashed line is scale 1: the standard line is where each curve crosses it.'));
fs.writeFileSync(ART, md);
console.log('figures written');
