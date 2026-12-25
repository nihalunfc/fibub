// Figures for src/blog/discoveries/gnss-benchmark-surabaya-utm-zone-49s-coordinates-match-latitude-longitude-5-cm.md, made with the maths of the UTM converter (src/lib/sci/utm.ts: toUtm, fromUtm, inverse).
// Run: node scripts/blog-figures/gnss-benchmark-surabaya-utm-zone-49s-coordinates-match-latitude-longitude-5-cm.mjs   (rewrites the charts inside the article)
// Paper (Khomsin et al. 2019, E3S Web of Conferences 94, 01019, doi:10.1051/e3sconf/20199401019, CC BY 4.0): benchmark BM ITS-01 printed as
// easting 698.076.449 (dots read as thousands marks, our assumption), northing 9194686.012, latitude 7 16 55.123 S, longitude 112 47 38.956 E,
// ellipsoid height 36.056 m; baselines of about 1, 5, 10, 15 and 20 km; horizontal RMS under about 1 to 2 cm.
import { readFileSync, writeFileSync } from 'node:fs';
import { toUtm, fromUtm, inverse, ELLIPSOIDS } from '../../src/lib/sci/utm.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/gnss-benchmark-surabaya-utm-zone-49s-coordinates-match-latitude-longitude-5-cm.md', import.meta.url);
const f = (v, d = 3) => +v.toFixed(d);
const lat = -(7 + 16 / 60 + 55.123 / 3600), lon = 112 + 47 / 60 + 38.956 / 3600;
const E_P = 698076.449, N_P = 9194686.012;
const u = toUtm(lat, lon);
const b = fromUtm(49, 'S', E_P, N_P);
const gap = inverse(lat, lon, b.lat, b.lon);
const dms = (v) => { v = Math.abs(v); const D = Math.floor(v), M = Math.floor((v - D) * 60); return [D, M, ((v - D) * 60 - M) * 60]; };

// 1. Scale factor across zone 49 at the benchmark's latitude.
const lons = Array.from({ length: 61 }, (_, i) => 108 + i * 0.1);
const ks = lons.map((l) => toUtm(lat, l, { zone: 49 }).scale);
const fig1 = chart({
  title: 'UTM point scale factor along latitude 7.28 S, zone 49', xLabel: 'Longitude (degrees east)', yLabel: 'Scale factor k',
  series: [{ name: 'k', kind: 'line', x: lons, y: ks.map((k) => f(k, 6)) }],
  hlines: [{ y: 1, text: 'k = 1: grid length = ellipsoid length' }], vlines: [{ x: 111, text: 'central meridian 111 E' }, { x: lon, text: 'BM ITS-01', left: true, dy: 16 }],
  xDomain: [108, 114], yDomain: [0.9995, 1.001], height: 260,
  desc: 'UTM scale factor along 7.28 degrees south in zone 49: 0.9996 on the central meridian at 111 degrees east, 1.0000 near 112.6 and 1.00096 at the zone edges. At the benchmark it is 1.0000856.',
});
// 2. Grid length minus ellipsoid length for a baseline starting at the benchmark (k taken at the benchmark, our approximation).
const k0 = u.scale, km = Array.from({ length: 23 }, (_, i) => i);
const fig2 = chart({
  title: 'Grid length minus ellipsoid length of a baseline', xLabel: 'Baseline length (km)', yLabel: 'Difference (cm)',
  series: [{ name: 'k = ' + f(k0, 7), kind: 'line', x: km, y: km.map((d) => f(d * 1000 * (k0 - 1) * 100, 1)) }],
  hlines: [{ y: 2, text: 'about 2 cm: reported horizontal RMS' }], xDomain: [0, 22], yDomain: [0, 190], height: 250,
  desc: 'Using the UTM scale factor at the benchmark, a baseline read off the grid is longer than its ellipsoid length by about 0.9 cm per 100 m of baseline: 8.6 cm per kilometre and 171 cm at 20 km, against a reported horizontal RMS of about 1 to 2 cm.',
});
let md = readFileSync(ART, 'utf8');
md = inject(md, 'scale', figure(fig1, 'Figure 1. UTM scale factor k from the UTM converter\'s maths along the benchmark\'s latitude. Our calculation.'));
md = inject(md, 'grid', figure(fig2, 'Figure 2. How much longer a baseline is on the UTM grid than on the ellipsoid, at the benchmark\'s scale factor. Our calculation, an approximation because k changes along a long baseline.'));
writeFileSync(ART, md);

console.log('latlon', lat, lon);
console.log('UTM from latlon', f(u.easting), f(u.northing), 'zone', u.zone, u.hemi, u.band, 'k', f(u.scale, 7), 'conv', f(u.convergence, 4), 'offCentre', f(u.offCentre, 3));
console.log('diff paper - ours: dE', f(E_P - u.easting), 'dN', f(N_P - u.northing), 'horizontal', f(Math.hypot(E_P - u.easting, N_P - u.northing)));
console.log('UTM->latlon', b.lat, b.lon, dms(b.lat).map((x) => f(x, 4)), dms(b.lon).map((x) => f(x, 4)), 'gap m', f(gap.s, 4), 'az', f(gap.az1, 1));
console.log('1 arc-second lat', f(inverse(lat, lon, lat + 1 / 3600, lon).s, 3), 'lon', f(inverse(lat, lon, lat, lon + 1 / 3600).s, 3), 'm; 0.0005 arcsec:', f(inverse(lat, lon, lat + 0.0005 / 3600, lon).s, 4), f(inverse(lat, lon, lat, lon + 0.0005 / 3600).s, 4));
for (const z of [48, 49, 50]) { const r = toUtm(lat, lon, { zone: z }); console.log('zone', z, f(r.easting, 1), f(r.northing, 1), f(r.scale, 6)); }
for (const e of ELLIPSOIDS) { const r = toUtm(lat, lon, { ell: e }); console.log(e.id, f(r.easting), f(r.northing), 'dE', f(r.easting - u.easting, 2), 'dN', f(r.northing - u.northing, 2)); }
console.log('northing minus 10 000 000', f(N_P - 1e7, 3), ' distance to central meridian', f(E_P - 500000, 3));
console.log('k per km cm', f((k0 - 1) * 1000 * 100, 2), '20 km m', f(20000 * (k0 - 1), 3), '1 km cm', f(1000 * (k0 - 1) * 100, 1), '5 km cm', f(5000 * (k0 - 1) * 100, 1));
console.log('k at 111E', f(toUtm(lat, 111, { zone: 49 }).scale, 6), 'at 108', f(toUtm(lat, 108.0001, { zone: 49 }).scale, 6), 'at 114', f(toUtm(lat, 113.9999, { zone: 49 }).scale, 6));
console.log('lon where k=1', lons.find((l, i) => ks[i] >= 1 && ks[i - 1] < 1));
console.log('height reduction 36.056 m ppm', f(36.056 / 6378137 * 1e6, 2), 'ppm; cm per 20 km', f(20000 * 36.056 / 6378137 * 100, 1));
console.log('sizes', fig1.length, fig2.length);
