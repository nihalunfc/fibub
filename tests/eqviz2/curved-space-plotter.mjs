// #T1334 Curved space: pure-maths checks. Run: node tests/eqviz2/curved-space-plotter.mjs
import assert from 'node:assert/strict';
import * as C from '../../src/lib/sci/curved-space-plotter.ts';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const near = (a, b, t = 1e-9) => Math.abs(a - b) < t, rad = (d) => (d * Math.PI) / 180;

// ---- sphere ----
// London (51.5074 N, 0.1278 W) to New York (40.7128 N, 74.0060 W): about 5570 km
const km = C.haversine(rad(51.5074), rad(-0.1278), rad(40.7128), rad(-74.006)); ok(Math.abs(km - 5570) < 15, `London-New York ${km.toFixed(0)} km`);
const gcA = C.greatCircle(rad(51.5074), rad(-0.1278), rad(40.7128), rad(-74.006)) * C.R_EARTH_KM; ok(Math.abs(gcA - km) < 1e-6 * km + 1e-6, 'angle formula equals haversine');
// quarter of the equator is pi/2; pole to equator is pi/2; antipodes are pi apart
ok(near(C.greatCircle(0, 0, 0, Math.PI / 2), Math.PI / 2) && near(C.greatCircle(Math.PI / 2, 0, 0, 1), Math.PI / 2) && near(C.greatCircle(0.3, 0.2, -0.3, 0.2 + Math.PI), Math.PI), 'quarter circle and antipodes');
// the shortest route London - Tokyo goes over the far north: its highest latitude exceeds both ends
let maxLat = -9; const A = C.sphVec(rad(51.5074), rad(-0.1278)), B = C.sphVec(rad(35.6762), rad(139.6503));
for (let i = 0; i <= 100; i++) maxLat = Math.max(maxLat, C.sphLatLon(C.slerp(A, B, i / 100))[0]); ok(maxLat > rad(60), `London-Tokyo route peaks at ${(maxLat * 180 / Math.PI).toFixed(1)} N`);
// octant triangle: three right angles, area pi/2 on the unit sphere (one eighth of 4 pi)
const oct = C.sphTriangle([1, 0, 0], [0, 1, 0], [0, 0, 1]); ok(oct.angles.every((x) => near(x, Math.PI / 2)) && near(oct.area, Math.PI / 2), 'octant triangle: 3 right angles, area pi/2');
// circle of radius pi/2 is a great circle: circumference 2 pi, area 2 pi (a hemisphere)
const gc = C.sphCircle(Math.PI / 2); ok(near(gc.circumference, 2 * Math.PI) && near(gc.area, 2 * Math.PI), 'great circle circumference 2 pi, hemisphere area 2 pi');
// bearing due east along the equator is 90
ok(near(C.bearing(0, 0, 0, 0.5), 90, 1e-9), 'bearing east along the equator is 90');

// ---- hyperbolic ----
ok(near(C.hypDist([0, 0], [0.5, 0]), Math.log(3), 1e-12), 'd(0, 0.5) = 2 artanh 0.5 = ln 3');
ok(near(C.hypDist([0, 0], [Math.tanh(1.2 / 2), 0]), 1.2, 1e-12), 'd(0, tanh(d/2)) = d');
const a = [0.3, -0.2], b = [-0.4, 0.5]; ok(near(C.hypDist(a, b), C.hypDist(b, a)), 'distance symmetric');
// hyperboloid lift: t^2 - x^2 - y^2 = 1 and cosh d = -<x, y>
const Ha = C.toHyperboloid(a), Hb = C.toHyperboloid(b); ok(near(Ha[0] ** 2 - Ha[1] ** 2 - Ha[2] ** 2, 1, 1e-12) && near(Math.cosh(C.hypDist(a, b)), Ha[0] * Hb[0] - Ha[1] * Hb[1] - Ha[2] * Hb[2], 1e-9), 'hyperboloid lift and cosh d = -<x,y>');
// triangle with angles pi/2, pi/3, pi/7 (the {7,3} tiling): area pi (1 - 1/2 - 1/3 - 1/7) = pi/42; sides from the law of cosines
const A1 = Math.PI / 2, B1 = Math.PI / 3, C1 = Math.PI / 7, sa = C.hypSideFromAngles(A1, B1, C1), sb = C.hypSideFromAngles(B1, A1, C1), sc = C.hypSideFromAngles(C1, A1, B1);
// the vertex with angle pi/3 sits at the centre; the sides next to it are a and c
const tri = C.hypTriangle([0, 0], [Math.tanh(sc / 2), 0], [Math.tanh(sa / 2) * Math.cos(B1), Math.tanh(sa / 2) * Math.sin(B1)]);
ok(near(tri.angles[0], B1, 1e-9) && near(tri.area, Math.PI / 42, 1e-9) && tri.sum < Math.PI, `{7,3} triangle area ${tri.area.toFixed(6)} = pi/42, angle sum < pi`);
// area = pi - angle sum is at most pi (ideal triangle limit)
const big = C.hypTriangle([0.99, 0], [-0.5, 0.86 * 0.99], [-0.5, -0.86 * 0.99]); ok(big.area < Math.PI && big.area > 2.8, `near-ideal triangle area ${big.area.toFixed(3)} just under pi`);
// circle: C = 2 pi sinh r, area 2 pi (cosh r - 1); the Poincare disc of the circle really is at distance r from the centre
const hc = C.hypCircle(1.1); ok(near(hc.circumference, 2 * Math.PI * Math.sinh(1.1)) && near(hc.area, 2 * Math.PI * (Math.cosh(1.1) - 1)), 'hyperbolic circle formulas');
const disc = C.hypCircleDisc([0.3, 0.1], 1.1);
const ang = 0.7, onC = [disc.centre[0] + disc.radius * Math.cos(ang), disc.centre[1] + disc.radius * Math.sin(ang)]; ok(near(C.hypDist([0.3, 0.1], onC), 1.1, 1e-9), 'every point of the Euclidean disc boundary is at hyperbolic distance r');
// geodesic endpoints and a midpoint at half the distance
const g = C.hypGeodesic(a, b, 0, 1, 10), mid = g[5]; ok(near(g[0][0], a[0]) && near(g[10][1], b[1]) && near(C.hypDist(a, mid), C.hypDist(a, b) / 2, 1e-9), 'geodesic midpoint is halfway');
// parallel postulate fails: through a point not on a line, many lines miss it (and some meet it)
const fan = C.parallelFan([-0.5, -0.2], [0.5, -0.2], [0, 0.4], 72); const miss = fan.meets.filter((x) => !x).length; ok(miss > 5 && miss < 72 && fan.meets.some(Boolean), `${miss} of 72 lines through the point miss the given line`);
// Klein / Poincare maps are inverse
const k = C.poincareToKlein(a), back = C.kleinToPoincare(k); ok(near(back[0], a[0], 1e-12) && near(back[1], a[1], 1e-12), 'Klein <-> Poincare inverse');

// ---- flat torus ----
ok(near(C.torusDist([0.1, 0.1], [0.9, 0.9]).d, Math.hypot(0.2, 0.2)), 'torus shortest distance wraps round the edges');
ok(near(C.torusDist([0.2, 0.5], [0.8, 0.5]).d, 0.4), 'torus distance (0.2, .5) to (0.8, .5) is 0.4, not 0.6');
ok(near(C.closedGeodesicLength(3, 4), 5) && near(C.closedGeodesicLength(1, 0), 1), 'closed geodesic of slope 4/3 has length 5');
// a closed geodesic of slope 2/3 returns to its start after length sqrt(13)
const pcs = C.torusLine([0.25, 0.25], 3, 2, Math.sqrt(13)); const last = pcs[pcs.length - 1].at(-1); ok(near(((last[0] % 1) + 1) % 1, 0.25, 1e-9) && near(((last[1] % 1) + 1) % 1, 0.25, 1e-9), 'slope 2/3 line closes after sqrt(13)');
// slope 1 : sqrt2 does not close (after a long walk it is not back at the start)
const irr = C.torusLine([0.25, 0.25], 1, Math.SQRT2, 30), li = irr[irr.length - 1].at(-1); ok(Math.hypot(((li[0] % 1) + 1) % 1 - 0.25, ((li[1] % 1) + 1) % 1 - 0.25) > 1e-3, 'irrational line does not close');

// ---- Schwarzschild ----
ok(C.R_PHOTON === 1.5 && C.R_ISCO === 3 && near(C.B_CRIT, 2.598076211, 1e-8), 'photon sphere 1.5 r_s, ISCO 3 r_s, b_crit = 3 sqrt3 / 2 r_s');
// light on the photon sphere: u = 2/3 solves u'' = 0 for light: -u + 1.5 u^2 = 0
ok(near(-(2 / 3) + 1.5 * (2 / 3) ** 2, 0, 1e-12), 'photon sphere is a circular light orbit');
// circular orbits: h^2 = 3 gives one at r = 3; large h gives r -> 1.5 (unstable) and large r (stable); none below sqrt3
const co = C.circularOrbits(Math.sqrt(3)); ok(near(co.stable, 3, 1e-9) && near(co.unstable, 3, 1e-9) && C.circularOrbits(1.6) === null, 'ISCO: h = sqrt3 gives r = 3, none below');
const cl = C.circularOrbits(1e6); ok(near(cl.unstable, 1.5, 1e-6) && cl.stable > 1e5, 'large h: unstable orbit tends to 1.5 r_s');
// circular orbit really is circular in the integrator
const tr = C.particleOrbit(2, C.circularOrbits(2).stable, 0.01, 20); ok(Math.max(...tr.r) - Math.min(...tr.r) < 1e-6, 'a circular orbit stays circular');
// light with b below the critical value is captured, above it escapes
ok(C.lightRay(2.4, 60).captured && !C.lightRay(2.8, 60).captured, 'b < 2.598 captured, b > 2.598 escapes');
// weak deflection: 2 r_s / b + (15 pi/16) (r_s/b)^2 (GR: 4GM/(c^2 b) = 2 r_s / b, since r_s = 2GM/c^2)
const b0 = 200, dfl = C.deflection(b0, 20000), pred = 2 / b0 + (15 * Math.PI / 16) / (b0 * b0); ok(Math.abs(dfl - pred) / pred < 0.02, `deflection at b = 200: ${dfl.toExponential(4)} vs ${pred.toExponential(4)}`);
// precession per orbit: 3 pi r_s / p for p = semi-latus rectum 2 ra rp / (ra + rp)
const ra = 1200, rp = 800, p = (2 * ra * rp) / (ra + rp), prec = C.precession(ra, rp); ok(Math.abs(prec - (3 * Math.PI) / p) / ((3 * Math.PI) / p) < 0.03, `precession ${prec.toExponential(4)} vs ${(3 * Math.PI / p).toExponential(4)}`);
// turning point formula: the orbit really returns to rp
const hh = C.hFromTurning(ra, rp), tt = C.particleOrbit(hh, ra, 0.002, Math.PI + 0.1); ok(Math.abs(Math.min(...tt.r) - rp) / rp < 1e-3, 'orbit reaches the periapsis it was built for');
// plunge below ISCO angular momentum: h = 1.5 from r = 8 falls in
ok(C.particleOrbit(1.5, 8, 0.01, 40).captured, 'h < sqrt3: the particle plunges');
console.log(`curved-space-plotter: ${n} checks passed`);
{
  const h = C.hFromTurning(1200, 800), rp = C.periapsis(h, 1200);
  ok(Math.abs(rp - 800) < 1e-6, `periapsis recovers 800 (${rp})`);
  ok(C.periapsis(1.5, 8) === null, 'no periapsis below the ISCO angular momentum: plunge');
  console.log('curved-space-plotter: +2 checks');
}
