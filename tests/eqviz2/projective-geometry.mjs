// Checks for src/lib/sci/projective-geometry.ts: Pascal, Brianchon, Desargues, Pappus, cross ratio, homographies, poles and polars, vanishing points.
import assert from 'node:assert/strict';
import * as G from '../../src/lib/sci/projective-geometry.ts';
const near = (a, b, tol, m) => assert.ok(Math.abs(a - b) <= tol, `${m}: ${a} vs ${b}`);
const ok = (m) => console.log('ok', m);
// 1 homogeneous basics: join/meet, infinity
{
  const l1 = G.join(G.hp([0, 0]), G.hp([1, 1])), l2 = G.join(G.hp([0, 1]), G.hp([1, 2])); // parallel lines y=x and y=x+1
  assert.equal(G.toPlane(G.cross(l1, l2)), null); // they meet at infinity
  const m = G.cross(G.join(G.hp([0, 0]), G.hp([2, 2])), G.join(G.hp([0, 2]), G.hp([2, 0])));
  const p = G.toPlane(m); near(p[0], 1, 1e-12, 'x'); near(p[1], 1, 1e-12, 'y');
}
ok('join and meet by cross products; parallel lines meet at a point at infinity (w = 0)');
// 2 Pascal on random ellipse points, in any order, collinear
{
  for (const t of [[0.3, 1.1, 2.0, 2.9, 4.1, 5.5], [5.1, 0.2, 3.3, 1.7, 4.4, 2.6], [0.1, 0.9, 1.7, 2.5, 3.3, 4.1]]) {
    const pts = t.map((x) => G.hp(G.onEllipse(3, 2, x)));
    near(G.pascal(pts).off, 0, 1e-9, 'Pascal');
  }
  // a circle's tangent hexagon: Brianchon concurrency
  const T = [0.2, 1.3, 2.4, 3.1, 4.5, 5.6].map((t) => G.tangentEllipse(3, 2, t));
  near(G.brianchon(T).off, 0, 1e-9, 'Brianchon');
}
ok("Pascal's theorem (3 orderings on an ellipse, including a hexagon that crosses itself) and its dual Brianchon hold to 1e-9");
// 3 Desargues and Pappus
{
  const d = G.desargues([0.3, -0.2], [1, 2], [4, 1], [2, 5], 1.7, 0.6, 2.3); near(d.off, 0, 1e-9, 'Desargues');
  // parallel corresponding sides: ta = tb = tc gives a similar triangle, the line of meets is the line at infinity
  const s = G.desargues([0, 0], [1, 2], [4, 1], [2, 5], 2, 2, 2); s.pts.forEach((p) => assert.equal(G.toPlane(p), null));
  const A2 = [0, 1, 3].map((x) => [x, 0.1 * x]), B2 = [0.5, 2, 4].map((x) => [x, 2 - 0.5 * x]);
  near(G.pappus(A2, B2).off, 0, 1e-9, 'Pappus');
}
ok("Desargues (and the parallel case where the axis is the line at infinity) and Pappus hold to 1e-9");
// 4 cross ratio: harmonic range, projective invariance
{
  near(G.crossRatio(0, 2, 1, 1e12), -1, 1e-9, 'harmonic');
  near(G.crossRatio(0, 1, 2, 3), 4 / 3, 1e-12, 'known value');
  assert.ok(Number.isNaN(G.crossRatio(1, 2, 2, 5)), 'B = C undefined');
  const O = [0.4, 3], xs = [-2, -0.5, 1, 3.5], Q = [0, -1], u = [Math.cos(0.4), Math.sin(0.4)];
  const ys = xs.map((x) => G.perspectiveOnto(O, x, Q, u));
  near(G.crossRatio(...xs), G.crossRatio(...ys), 1e-9, 'perspective keeps the cross ratio');
  const ang = xs.map((x) => Math.atan2(-O[1], x - O[0]));
  near(G.crossRatioAngles(...ang), G.crossRatio(...xs), 1e-9, 'angles at the centre give the same value');
}
ok('cross ratio: harmonic range = -1, (0,1;2,3) = 4/3, undefined when points coincide, kept by perspective and equal to the pencil of lines');
// 5 homography
{
  const src = [[0, 0], [1, 0], [1, 1], [0, 1]], dst = [[10, 20], [60, 15], [70, 80], [5, 60]];
  const h = G.homography(src, dst);
  src.forEach((p, i) => { const q = G.applyH(h.H, p); near(q[0], dst[i][0], 1e-8, 'x'); near(q[1], dst[i][1], 1e-8, 'y'); });
  const Hi = G.invert3(h.H), back = G.applyH(Hi, G.applyH(h.H, [0.3, 0.7])); near(back[0], 0.3, 1e-9, 'inverse'); near(back[1], 0.7, 1e-9, 'inverse');
  // a pure scale+shift is an affine map: w stays 1
  const a = G.homography(src, [[1, 1], [3, 1], [3, 4], [1, 4]]).H; near(a[2][0], 0, 1e-12, 'no perspective'); near(a[0][0], 2, 1e-12, 'scale 2'); near(a[1][1], 3, 1e-12, 'scale 3');
  // three collinear source points -> singular
  assert.equal(G.homography([[0, 0], [1, 1], [2, 2], [0, 3]], dst), null);
}
ok('homography: 4 points go exactly to 4 points, inverse round-trips, an affine case has no perspective part, 3 collinear points give no matrix');
// 6 poles and polars (unit circle), involution and tangent
{
  const P = [2, 1], pol = G.polarOf(P); const pole = G.poleOf(pol); near(pole[0] / pole[2], 2, 1e-12, 'pole x'); near(pole[1] / pole[2], 1, 1e-12, 'pole y');
  // a point on the circle: its polar is the tangent: distance of the line from the origin is 1
  const Q = [0.6, 0.8], tq = G.polarOf(Q); near(1 / Math.hypot(tq[0], tq[1]), 1, 1e-12, 'tangent');
  // the centre has the line at infinity as polar
  assert.deepEqual(G.polarOf([0, 0]), [0, 0, -1]);
  // points on a line l: their polars all pass through the pole of l
  const l = G.join(G.hp([2, 0]), G.hp([0, 3])), Lp = G.poleOf(l);
  for (const t of [-1, 0.3, 2]) { const p = [2 - 2 * t, 3 * t], line = G.polarOf(p); near(G.dot3(line, Lp), 0, 1e-12, 'concurrent polars'); }
}
ok('poles and polars: pole of the polar is the point, the polar of a circle point is the tangent, centre goes to the line at infinity, polars of points on a line meet at its pole');
// 7 vanishing points
{
  const f = 1, pitch = 0.2;
  const v = G.vanishing(0, 1, pitch, f); near(v[0], 0, 1e-12, 'x'); near(v[1], Math.tan(pitch), 1e-12, 'horizon height f tan(pitch)');
  // two parallel rails 1 m apart converge to that point as Z grows
  const far = [G.groundToImage(-0.5, 1e6, 1.5, pitch, f), G.groundToImage(0.5, 1e6, 1.5, pitch, f)];
  far.forEach((p) => { near(p[0], 0, 1e-5, 'x'); near(p[1], Math.tan(pitch), 1e-5, 'y'); });
  assert.equal(G.vanishing(1, 0, pitch, f), null); // sideways direction: parallel to the image plane, no finite vanishing point
}
ok('perspective: parallel rails converge to the vanishing point at the horizon height f tan(pitch); sideways lines have none');
// 8 homogeneous cross ratio with a point at infinity
{
  near(G.crossRatioH([0, 1], [2, 1], [1, 1], [1, 0]), -1, 1e-12, 'harmonic with D at infinity');
  near(G.crossRatioH([0, 1], [1, 1], [2, 1], [3, 1]), 4 / 3, 1e-12, 'finite');
  assert.ok(Number.isNaN(G.crossRatioH([0, 1], [1, 1], [1, 1], [3, 1])));
}
ok('homogeneous cross ratio: D at infinity gives the harmonic value -1, finite case 4/3, coincident points undefined');
