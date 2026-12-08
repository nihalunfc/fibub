// Figures for src/blog/discoveries/mollweide-angular-distortion-from-the-tissot-tensor.md.
// Everything is computed with the maths behind the Tensor fields tool: the stored Mollweide metric tensor
// (src/lib/sci/tensor-fields.ts, TENSOR_EXAMPLES.mollweide), compiled by the tool's own formula reader
// (src/lib/sci/vector-field-plotter.ts, readFormulas) and diagonalised by eigSym.
// Run: node scripts/blog-figures/mollweide-angular-distortion-from-the-tissot-tensor.mjs
import fs from 'node:fs';
import { TENSOR_EXAMPLES, eigSym } from '../../src/lib/sci/tensor-fields.ts';
import { readFormulas } from '../../src/lib/sci/vector-field-plotter.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/mollweide-angular-distortion-from-the-tissot-tensor.md', import.meta.url);
const DEG = 180 / Math.PI;

// ---- the tool's own Mollweide tensor, compiled by the tool's own reader
const MOLL = TENSOR_EXAMPLES.mollweide;
const T = readFormulas(MOLL.f, ['T11', 'T12', 'T22'], MOLL.helpers).make({});
const out = new Float64Array(3);

// Mollweide forward map on the unit sphere: 2u + sin 2u = pi sin(phi), x = 2sqrt2/pi * lam * cos u, y = sqrt2 sin u.
const theta = (phi) => { let u = phi; for (let i = 0; i < 200; i++) { const f = 2 * u + Math.sin(2 * u) - Math.PI * Math.sin(phi), d = 2 + 2 * Math.cos(2 * u); if (Math.abs(d) < 1e-13) break; u -= f / d; } return u; };
const moll = (lam, phi) => { const u = theta(phi); return [(2 * Math.SQRT2 / Math.PI) * lam * Math.cos(u), Math.SQRT2 * Math.sin(u)]; };

/** Tissot semi-axes a >= b and the tensor determinant, read off the tool's tensor with eigSym. */
function tissot(lam, phi) {
  const [x, y] = moll(lam, phi);
  T(x, y, out);
  const e = eigSym(out[0], out[1], out[2]);
  return { a: 1 / Math.sqrt(e.l2), b: 1 / Math.sqrt(e.l1), det: out[0] * out[2] - out[1] * out[1] };
}
const omega = (a, b) => 2 * Math.asin((a - b) / (a + b)) * DEG;

/** Scale along the meridian (h), along the parallel (k) and the angle between their images, from the forward map.
 *  This is the extra direction information the single tensor does not carry; it is what the paper's stems measure. */
function stems(lam, phi) {
  const e = 1e-6, cp = Math.cos(phi);
  const [x1, y1] = moll(lam + e, phi), [x2, y2] = moll(lam - e, phi), [x3, y3] = moll(lam, phi + e), [x4, y4] = moll(lam, phi - e);
  const Jl = [(x1 - x2) / (2 * e) / cp, (y1 - y2) / (2 * e) / cp], Jp = [(x3 - x4) / (2 * e), (y3 - y4) / (2 * e)];
  const k = Math.hypot(...Jl), h = Math.hypot(...Jp), F = Jl[0] * Jp[0] + Jl[1] * Jp[1];
  return { h, k, dev: Math.abs(90 - Math.acos(F / (h * k)) * DEG) };
}

// ---- global statistics on a grid of equal-area cells (uniform in longitude and in sin of latitude)
function stats(M) {
  const L = 2 * M; let n = 0, sd = 0, sd2 = 0, so = 0, so2 = 0, sdist = 0, sdista = 0, sdist2 = 0, maxOm = 0;
  const devs = [];
  for (let i = 0; i < M; i++) {
    const phi = Math.asin(-1 + (2 * i + 1) / M);
    for (let j = 0; j < L; j++) {
      const lam = -Math.PI + (2 * Math.PI * (j + 0.5)) / L;
      const { a, b } = tissot(lam, phi);
      if (!Number.isFinite(a) || !Number.isFinite(b)) continue;
      const om = omega(a, b), q = stems(lam, phi);
      n++; sd += q.dev; sd2 += q.dev * q.dev; so += om; so2 += om * om;
      if (om > maxOm) maxOm = om;
      for (const v of [1000 * (1 - q.h), 1000 * (1 - q.h), 1000 * (1 - q.k), 1000 * (1 - q.k)]) { sdist += v / 4; sdista += Math.abs(v) / 4; sdist2 += (v * v) / 4; }
      if (M === 180) devs.push(q.dev);
    }
  }
  return { M, n, maDev: sd / n, rmsDev: Math.sqrt(sd2 / n), maOm: so / n, rmsOm: Math.sqrt(so2 / n), maxOm,
    distMean: sdist / n, distMAE: sdista / n, distRMSE: Math.sqrt(sdist2 / n), devs };
}
const S = stats(180), S90 = stats(90), S360 = stats(360);

// standard circle: the latitude on the central meridian where the Tissot ellipse is a circle
// h > k below it and k > h above it, so bisect on h - k
let lo = 0, hi = 0.8;
for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; const q = stems(0, m); if (q.h - q.k > 0) lo = m; else hi = m; }
const PHI0 = ((lo + hi) / 2) * DEG;

// ---- Figure 1: Tissot semi-axes along the central meridian
const lats = Array.from({ length: 181 }, (_, i) => (i * 89.5) / 180);
const TA = lats.map((p) => tissot(0, p / DEG));
const fig1 = chart({
  title: 'Mollweide on the central meridian: the Tissot ellipse',
  xLabel: 'Latitude (degrees north)', yLabel: 'Semi-axis / area scale',
  xDomain: [0, 89.5], yDomain: [0, 4],
  series: [
    { name: 'a (longer semi-axis)', x: lats, y: TA.map((t) => t.a), kind: 'line' },
    { name: 'b (shorter semi-axis)', x: lats, y: TA.map((t) => t.b), kind: 'line' },
    { name: 'a × b (area scale)', x: lats, y: TA.map((t) => t.a * t.b), kind: 'line' },
  ],
  hlines: [{ y: 1, text: 'true scale' }],
  vlines: [{ x: PHI0, text: `${PHI0.toFixed(4)}°` }],
  desc: 'The two Tissot semi-axes of the Mollweide projection along its central meridian, from the equator to 89.5 degrees north, with their product. The product is 1 everywhere; the axes cross at 40.7368 degrees.',
});

// ---- Figure 2: the two angle measures across a parallel
const lons = Array.from({ length: 181 }, (_, i) => -180 + i * 2);
const cuts = [0, 45, 70];
const fig2 = chart({
  title: 'Two ways to measure one distortion',
  xLabel: 'Longitude from the central meridian (degrees)', yLabel: 'Angle (degrees)',
  xDomain: [-180, 180], yDomain: [0, 140],
  series: [
    ...cuts.map((p) => ({ name: `ω at ${p}°`, x: lons, y: lons.map((l) => { const t = tissot((l * 0.999) / DEG, p / DEG); return omega(t.a, t.b); }), kind: 'line' })),
    ...cuts.map((p) => ({ name: `meridian–parallel at ${p}°`, x: lons, y: lons.map((l) => stems((l * 0.999) / DEG, p / DEG).dev), kind: 'line', dash: '5 4', noLegend: true })),
  ],
  desc: 'Maximum angular deformation and the departure of the meridian-parallel angle from a right angle, along three parallels of the Mollweide projection. The dashed curves, the meridian-parallel measure, always lie below the solid ones.',
});

// ---- Figure 3: how the two measures are distributed over the globe
const sorted = S.devs.slice().sort((x, y) => x - y);
const qs = Array.from({ length: 101 }, (_, i) => i / 100);
const fig3 = chart({
  title: 'Distortion over equal areas of the globe',
  xLabel: 'Fraction of the Earth’s surface below this value', yLabel: 'Angle (degrees)',
  xDomain: [0, 1], yDomain: [0, 90],
  series: [{ name: 'meridian–parallel departure', x: qs, y: qs.map((q) => sorted[Math.min(sorted.length - 1, Math.round(q * (sorted.length - 1)))]), kind: 'line' }],
  hlines: [
    { y: 2 * 12.3, text: 'paper MAE × 2' },
    { y: Math.SQRT2 * 22.8, text: 'paper RMSE × √2' },
  ],
  desc: 'The cumulative distribution of the meridian-parallel angular departure over equal-area cells of the globe for the Mollweide projection, with the published mean absolute error doubled and the published root mean square error multiplied by the square root of two marked as horizontal lines.',
});

// ---- Table 1 checks
const R = 6371.0087714; // km, the mean radius of the GRS80 ellipsoid
const sphere = 4 * Math.PI * R * R;
const lnTan = Math.log(Math.tan(Math.PI / 4 + (89.5 * Math.PI) / 360));
const mercator = 4 * Math.PI * R * R * lnTan;
const carree = 2 * Math.PI ** 2 * R * R;

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'tissot', figure(fig1, `Figure 1. The Mollweide projection read off the Tensor fields tool's own stored metric: the two Tissot semi-axes along the central meridian and their product. The product is 1.0000000000 at every latitude, which is what "equal-area" means, and the axes swap over at ${PHI0.toFixed(4)}° where the ellipse is a circle.`));
md = inject(md, 'angles', figure(fig2, 'Figure 2. Along three parallels: the maximum angular deformation ω (solid) and the departure of the meridian–parallel angle from 90° (dashed). The dashed measure is the one a four-stem indicatrix records, and it is always the smaller of the two.'));
md = inject(md, 'spread', figure(fig3, `Figure 3. How the meridian–parallel departure is spread over the globe, by area. Half of the Earth's surface is above ${sorted[Math.round(0.5 * (sorted.length - 1))].toFixed(1)}°. The two lines are the paper's published Mollweide figures scaled by 2 and by √2; the curve's own mean and root mean square land on them.`));
fs.writeFileSync(ART, md);

console.log(`standard circle at ${PHI0.toFixed(6)} degrees`);
console.log(`equator centre: a=${tissot(0, 0).a.toFixed(6)} b=${tissot(0, 0).b.toFixed(6)} omega=${omega(tissot(0, 0).a, tissot(0, 0).b).toFixed(4)}`);
for (const s of [S90, S, S360]) console.log(`grid ${s.M}x${2 * s.M} (${s.n} cells): MA(dev)=${s.maDev.toFixed(3)} RMS(dev)=${s.rmsDev.toFixed(3)} -> /2=${(s.maDev / 2).toFixed(3)} /sqrt2=${(s.rmsDev / Math.SQRT2).toFixed(3)} | MA(omega)=${s.maOm.toFixed(3)} RMS(omega)=${s.rmsOm.toFixed(3)} max=${s.maxOm.toFixed(2)} | distance mean=${s.distMean.toFixed(1)} MAE=${s.distMAE.toFixed(1)} RMSE=${s.distRMSE.toFixed(0)}`);
console.log(`median dev = ${sorted[Math.round(0.5 * (sorted.length - 1))].toFixed(3)}, 90th = ${sorted[Math.round(0.9 * (sorted.length - 1))].toFixed(3)}`);
console.log(`areas (km^2): sphere ${sphere.toExponential(5)}, Mercator to 89.5 deg ${mercator.toExponential(5)} (ln tan = ${lnTan.toFixed(6)}), plate carree ${carree.toExponential(5)}`);
console.log(`a single stem of size d contributes d/sqrt(21872) to the RMSE: d for 64168 m is ${(64168 * Math.sqrt(21872) / 1000).toFixed(0)} km; the map half-width is ${(2 * Math.SQRT2 * R).toFixed(0)} km`);
console.log('charts written');
