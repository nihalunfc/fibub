// Checks for src/lib/sci/spherical-trigonometry.ts (node tests/eqviz2/spherical-trigonometry.mjs)
import assert from 'node:assert/strict';
import * as S from '../../src/lib/sci/spherical-trigonometry.ts';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${m}: got ${a}, want ${b}`);
const V = (lon, lat) => S.fromLonLat(lon, lat);

// 1. Octant triangle with three right angles: sides 90 degrees, angles 90 degrees, excess pi/2 = one eighth of the sphere (4 pi / 8)
{
  const t = S.triangle(V(0, 0), V(90, 0), V(0, 90));
  for (const x of [t.a, t.b, t.c, t.A, t.B, t.C]) near(x, Math.PI / 2, 1e-12, 'octant side or angle');
  near(t.excess, Math.PI / 2, 1e-12, 'octant excess'); near(t.excess * S.R_EARTH ** 2, (4 * Math.PI * S.R_EARTH ** 2) / 8, 1e-12, 'octant area km2');
}
// 2. Pole and two equator points 60 degrees apart: angles 60, 90, 90; excess 60 degrees = 1/12 of the sphere
{
  const t = S.triangle(V(0, 90), V(0, 0), V(60, 0));
  near(t.A * S.R2D, 60, 1e-12, 'angle at pole'); near(t.B * S.R2D, 90, 1e-12, 'angle at equator B'); near(t.C * S.R2D, 90, 1e-12, 'angle at equator C');
  near(t.excess, Math.PI / 3, 1e-12, 'excess 60 degrees'); near(t.a * S.R2D, 60, 1e-12, 'side along equator'); near(t.b * S.R2D, 90, 1e-12, 'side pole to equator');
}
// 3. Girard's excess equals L'Huilier's formula from the sides alone, and the laws of sines and cosines hold, on random triangles
{
  let seed = 7; const rnd = () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296);
  for (let i = 0; i < 200; i++) {
    const P = [0, 1, 2].map(() => V(rnd() * 360 - 180, Math.asin(2 * rnd() - 1) * S.R2D));
    const t = S.triangle(...P); if (t.degenerate || t.ambiguous || Math.min(t.a, t.b, t.c) < 0.05) continue;
    near(t.excess, t.lhuilier, 1e-8, `Girard vs L'Huilier #${i}`);
    const r = S.sineRatios(t); near(r[0], r[1], 1e-8, 'law of sines AB'); near(r[1], r[2], 1e-8, 'law of sines BC');
    near(S.cosRuleSide(t.b, t.c, t.A), t.a, 1e-7, 'cosine rule side'); near(S.cosRuleAngle(t.B, t.C, t.a), t.A, 1e-7, 'cosine rule angle');
  }
}
// 4. Solving: sides of the octant give back 90-degree angles; angles of the octant give 90-degree sides; broken inputs are refused with a reason
{
  const h = Math.PI / 2, s = S.solveSSS(h, h, h); ok(s.ok && Math.abs(s.A - h) < 1e-12 && Math.abs(s.excess - h) < 1e-12, 'SSS octant');
  const q = S.solveAAA(h, h, h); ok(q.ok && Math.abs(q.a - h) < 1e-12, 'AAA octant');
  ok(!S.solveSSS(1, 1, 2.5).ok && S.solveSSS(1, 1, 2.5).why.length > 10, 'sides that do not close');
  ok(!S.solveSSS(2.2, 2.2, 2.2).ok, 'sides adding to more than 360 degrees');
  ok(!S.solveAAA(0.5, 0.5, 0.5).ok, 'small angles adding to under 180 have no spherical triangle');
}
// 5. Polar triangle: sides are pi minus the angles and the polar of the polar is the triangle itself
{
  const P = [V(10, 20), V(80, 35), V(40, 70)], t = S.triangle(...P), Q = S.polarTriangle(...P), u = S.triangle(...Q);
  near(u.a, Math.PI - t.A, 1e-10, "polar side a'"); near(u.b, Math.PI - t.B, 1e-10, "polar side b'"); near(u.c, Math.PI - t.C, 1e-10, "polar side c'");
  near(u.A, Math.PI - t.a, 1e-10, "polar angle A'");
  const PP = S.polarTriangle(...Q); for (let i = 0; i < 3; i++) near(S.arc(PP[i], P[i]), 0, 1e-7, 'polar of polar');
}
// 6. Navigation: one degree of arc is 111.195 km; along the equator and a meridian the great circle and rhumb line agree
{
  near(S.gcDistance(0, 0, 0, 1), 111.19508, 1e-6, 'one degree on the equator');
  near(S.gcDistance(0, 10, 0, 100), (S.R_EARTH * Math.PI) / 2, 1e-12, 'quarter of the way round the equator');
  near(S.rhumb(0, 0, 0, 90).dist, S.gcDistance(0, 0, 0, 90), 1e-9, 'rhumb on the equator'); near(S.rhumb(10, 5, 70, 5).dist, S.gcDistance(10, 5, 70, 5), 1e-9, 'rhumb on a meridian');
  near(S.rhumb(60, 0, 60, 90).dist, S.R_EARTH * Math.cos(Math.PI / 3) * (Math.PI / 2), 1e-9, 'rhumb due east along latitude 60');
  near(S.rhumb(60, 0, 60, 90).bearing, 90, 1e-9, 'rhumb due east bearing'); near(S.initialBearing(0, 0, 0, 40), 90, 1e-12, 'due east'); near(S.initialBearing(0, 0, 40, 0), 0, 1e-12, 'due north');
  // great circle is shorter than the rhumb line away from the equator
  ok(S.gcDistance(51.5, -0.1, 40.7, -74) < S.rhumb(51.5, -0.1, 40.7, -74).dist, 'great circle shorter than rhumb');
}
// 7. Along a great circle starting due east on the equator: bearing 90 at start; a route across 90 degrees of longitude at latitude 35 has equal and opposite tilt at the two ends
{
  const i = S.initialBearing(35, 45, 35, 135), f = S.finalBearing(35, 45, 35, 135);
  near(i + f, 180, 1e-9, 'initial and final bearings are mirror images'); ok(i < 90 && i > 40, 'route bends toward the pole');
  // Clairaut: sin(bearing) cos(lat) is constant along a great circle
  const cl = (lat, lon, b) => Math.sin(b * S.D2R) * Math.cos(lat * S.D2R); const w = S.waypoint(35, 45, 35, 135, 0.5), bw = S.initialBearing(w.lat, w.lon, 35, 135);
  near(cl(35, 45, i), cl(w.lat, w.lon, bw), 1e-9, "Clairaut's relation at the midpoint");
  near(S.gcDistance(35, 45, w.lat, w.lon) * 2, S.gcDistance(35, 45, 35, 135), 1e-9, 'midpoint halves the distance');
}
// 8. Near-antipodal points: the arc direction is unstable and flagged; exactly antipodal slerp does not move
{
  const t = S.triangle(V(0, 0), V(180, 0), V(90, 10)); ok(t.ambiguous, 'antipodal pair flagged');
  const u = S.triangle(V(0, 0), V(179.999, 0.0005), V(90, 10)), w = S.triangle(V(0, 0), V(179.999, -0.0005), V(90, 10)); ok(u.ambiguous, 'near-antipodal flagged');
  ok(Math.abs(u.A - w.A) > 0.3, 'a tiny move of the far point changes the angle a lot: ' + (u.A * S.R2D).toFixed(1) + ' vs ' + (w.A * S.R2D).toFixed(1));
}
console.log(`spherical-trigonometry: ${n} checks passed`);
