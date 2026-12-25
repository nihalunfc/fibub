// Figures for src/blog/discoveries/dart-debris-fell-back-on-dimorphos-hera-gravity-map-checked.md, made with the maths of
// the Gravity survey corrections tool (src/lib/sci/gravity.ts), the Two-body orbit sandbox (phtwobody.ts) and the
// Collision calculator (phcollision.ts). Run: node scripts/blog-figures/dart-debris-fell-back-on-dimorphos-hera-gravity-map-checked.mjs
import fs from 'node:fs';
import { G, MGAL, bouguerSlab, terrainCorrection } from '../../src/lib/sci/gravity.ts';
import { elements, kepler, system } from '../../src/lib/sci/phtwobody.ts';
import { collide1D } from '../../src/lib/sci/phcollision.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/dart-debris-fell-back-on-dimorphos-hera-gravity-map-checked.md', import.meta.url);
// Raducan, Karatekin and Popescu (2026), A&A 715, L2: target, impactor, Didymos, separation, densities, ejecta shares.
const M = 3.53e9, MD = 5.28e11, SEP = 1206, SEMI = [177 / 2, 151 / 2, 116 / 2], RHO0 = 1800, RHO1 = 0.8 * 1800, m = 580, U = 6140;
const [a, b, c] = SEMI, V = (4 / 3) * Math.PI * a * b * c, R = Math.cbrt(a * b * c), mu = G * M;
let AREA = 0; { const n = 400; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const u = -1 + ((i + 0.5) * 2) / n, ph = ((j + 0.5) * 2 * Math.PI) / n, s = Math.sqrt(1 - u * u); AREA += Math.sqrt((b * c * s * Math.cos(ph)) ** 2 + (a * c * s * Math.sin(ph)) ** 2 + (a * b * u) ** 2) * (2 / n) * ((2 * Math.PI) / n); } }
const g = (G * M) / (R * R), grad = (2 * g) / R; // sphere of the same volume
const vesc = Math.sqrt((2 * mu) / R);

/** Time (minutes) from launch at 45° on the equal-volume sphere until the fragment is back at the surface; Kepler motion. */
function flight(v) {
  const r0 = [R, 0], v0 = [v * Math.SQRT1_2, v * Math.SQRT1_2], el = elements(mu, r0, v0);
  if (!(el.eps < 0)) return null;
  // The path is symmetric about apoapsis, so the fragment lands at twice the time it takes to get there.
  const r = (t) => Math.hypot(...kepler(mu, r0, v0, t).r);
  let lo = 0, hi = el.T / 2; const rising = (t) => r(t + el.T * 1e-6) > r(t);
  for (let i = 0; i < 60; i++) { const mid = (lo + hi) / 2; if (rising(mid)) lo = mid; else hi = mid; }
  const k = kepler(mu, r0, v0, lo).r; return { min: (2 * lo) / 60, height: el.ra - R, angle: (2 * Math.atan2(k[1], k[0]) * 180) / Math.PI, el };
}
const solveV = (target) => { let lo = 0.005, hi = vesc * 0.999; for (let i = 0; i < 60; i++) { const v = (lo + hi) / 2; if (flight(v).min < target) lo = v; else hi = v; } return lo; };

const hit = (mt) => collide1D(m, U, mt, 0, 0).v2 * 1000; // mm/s, no recoil
const w2 = (G * (M + MD)) / SEP ** 3;
const slab20 = bouguerSlab(RHO0, 20), disc60 = terrainCorrection([{ r1: 0, r2: 60, heights: [20] }], RHO0).total;
const pair = (() => { const vrel = Math.sqrt((G * (M + MD)) / SEP); return system({ m: MD, p: [0, 0], v: [0, 0] }, { m: M, p: [SEP, 0], v: [0, vrel] }); })();
const T0 = 11.92148 * 3600, a0 = Math.cbrt(G * (M + MD) * (T0 / (2 * Math.PI)) ** 2), v0 = (2 * Math.PI * a0) / T0;
const after = system({ m: MD, p: [0, 0], v: [0, 0] }, { m: M, p: [a0, 0], v: [0, v0 - 2.70e-3] });
console.log(JSON.stringify({
  volume: V, area: AREA, R, density: M / V, densityBoulder: 3.79e9 / V, densityMakadia: 2.7e9 / V,
  g_mms2: g * 1000, gMgal: g * MGAL, gradMgalPerM: grad * MGAL, vescCms: vesc * 100,
  layerMeanM: (0.12 * M) / RHO1 / AREA, volumeFallback: (0.12 * M) / RHO1, share1m: AREA / ((0.12 * M) / RHO1),
  slabPerM: bouguerSlab(RHO1, 1), slab03: bouguerSlab(RHO1, 0.3), slab8: bouguerSlab(RHO1, 8), depthFor04: 0.4 / bouguerSlab(RHO1, 1), grassM: 0.004 / bouguerSlab(RHO1, 1),
  slab20, disc60, closer20: grad * 20 * MGAL, net: grad * 20 * MGAL - disc60, netSlab: grad * 20 * MGAL - slab20,
  tideLongAxis: ((2 * G * MD * a) / SEP ** 3) * MGAL, spinLongAxis: w2 * a * MGAL,
  flight30: solveV(30) * 100, h30: flight(solveV(30)).height, flight360: solveV(360) * 100, f35: flight(0.035), f5: flight(0.05), f2: flight(0.02),
  beta1: hit(M), beta1Boulder: hit(3.79e9), beta1Mak: hit(2.7e9), beta3: 3 * hit(M), beta3Mak: 3 * hit(2.7e9), need: 2.7 / hit(M), needB: 2.7 / hit(3.79e9), needMak: 2.7 / hit(2.7e9),
  escapeSpeedNeeded: (2 * m * U) / (0.01 * M),
  periodH: pair.el.T / 3600, sepFor11_92: a0, v0, periodAfterH: after.el.T / 3600, dTmin: (T0 - after.el.T) / 60, eAfter: after.el.e,
  noRecoilMin: (T0 - system({ m: MD, p: [0, 0], v: [0, 0] }, { m: M, p: [a0, 0], v: [0, v0 - hit(M) / 1000] }).el.T) / 60,
  earthMasses: [mu / 3.986004418e14, (G * MD) / 3.986004418e14], hill: SEP * Math.cbrt(M / 3 / (M + MD)),
}, (k, v) => (typeof v === 'number' ? +v.toPrecision(5) : v), 1));

// Figure 2: gravity of a debris layer against its thickness
const hs = Array.from({ length: 21 }, (_, i) => i * 0.5);
const fig1 = chart({
  title: 'Gravity pull of a debris layer on Dimorphos', xLabel: 'Layer thickness (m)', yLabel: 'Extra pull (mGal)',
  series: [{ name: 'layer', x: hs, y: hs.map((h) => +bouguerSlab(RHO1, h).toFixed(4)) }],
  xDomain: [0, 10], yDomain: [0, 0.7], hlines: [{ y: 0.4, text: '' }], vlines: [{ x: 1, text: '1 m' }, { x: 8, text: 'rim: 8 m' }],
  desc: 'The Bouguer slab formula at 1440 kilograms per cubic metre gives 0.06 milligal per metre of debris. A dashed line marks 0.4 milligal, the size of the change in the paper, which a slab reaches at 6.6 metres.',
  height: 280,
});
// Figure 1: flight time against launch speed
const vs = Array.from({ length: 34 }, (_, i) => 0.5 + i * 0.2);
const ft = vs.map((v) => Math.log10(flight(v / 100).min));
const fig2 = chart({
  title: 'How long debris stays up over Dimorphos', xLabel: 'Launch speed (cm/s)', yLabel: 'Time before landing (minutes)',
  series: [{ name: 'flight', x: vs, y: ft.map((v) => +v.toFixed(3)) }],
  xDomain: [0, 8.5], yDomain: [0, 3], yTicks: [0, 1, 2, 3], yFmt: (v) => String(10 ** v),
  hlines: [{ y: Math.log10(30), text: '' }, { y: Math.log10(360), text: '' }], vlines: [{ x: vesc * 100, text: 'escape', left: true, dy: 160 }],
  desc: 'Time until a fragment thrown at 45 degrees lands again, on a logarithmic scale. Fragments slower than about 3.7 centimetres per second are back within 30 minutes; those slower than about 7 centimetres per second land within 6 hours; above 8 they escape.',
  height: 300,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'layer', figure(fig1, 'Figure 2. The extra pull of a flat layer of debris, from the Bouguer slab formula in the Gravity survey corrections tool, at 1,440 kg/m³. The dashed line is the 0.4 mGal change the paper finds near the impact site.'));
  md = inject(md, 'flight', figure(fig2, 'Figure 1. Time in flight for a fragment thrown at 45° from a sphere with Dimorphos’s mass and volume, from the Two-body orbit sandbox’s maths. The time axis is logarithmic. The dashed lines are 30 minutes and 6 hours, the end of the simulation.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
