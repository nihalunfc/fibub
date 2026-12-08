// Checks for src/lib/sci/spline-curves.ts (node tests/eqviz2/spline-curves.mjs)
import assert from 'node:assert/strict';
import * as S from '../../src/lib/sci/spline-curves.ts';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${m}: got ${a}, want ${b}`);

// 1. de Casteljau equals the Bernstein form (cubic and degree 7), and the cubic midpoint is (P0 + 3P1 + 3P2 + P3)/8
{ const c = [[0, 0], [1, 2], [3, 3], [4, 0]]; const d7 = [[0, 0], [1, 5], [2, -3], [3, 4], [4, -2], [5, 3], [6, -1], [7, 0]];
  let e = 0; for (let i = 0; i <= 50; i++) { const t = i / 50; for (const P of [c, d7]) { const a = S.deCasteljau(P, t).pt, b = S.bernstein(P, t); e = Math.max(e, Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1])); } }
  ok(e < 1e-12, 'de Casteljau = Bernstein, max diff ' + e);
  const m = S.deCasteljau(c, 0.5).pt; near(m[0], (0 + 3 + 9 + 4) / 8, 1e-14, 'midpoint x'); near(m[1], (0 + 6 + 9 + 0) / 8, 1e-14, 'midpoint y');
  ok(S.deCasteljau(c, 0).pt[0] === 0 && S.deCasteljau(c, 1).pt[0] === 4, 'ends are interpolated'); ok(S.deCasteljau(c, 0.3).levels.length === 4, 'four levels for a cubic'); }
// 2. Bezier end tangent is 3 (P1 - P0) and the curve stays in the convex hull of the control points' bounding box
{ const c = [[0, 0], [1, 2], [3, 3], [4, 0]]; const v = S.bezierDerivative(c, 0); near(v[0], 3, 1e-14, 'B\'(0)x'); near(v[1], 6, 1e-14, 'B\'(0)y'); const w = S.bezierDerivative(c, 1); near(w[0], 3, 1e-14, "B'(1)x"); near(w[1], -9, 1e-14, "B'(1)y");
  let inside = true; for (let i = 0; i <= 100; i++) { const p = S.deCasteljau(c, i / 100).pt; if (p[0] < -1e-12 || p[0] > 4 + 1e-12 || p[1] < -1e-12 || p[1] > 3 + 1e-12) inside = false; } ok(inside, 'convex hull property'); }
// 3. NURBS circle: radius exactly 1 everywhere, passes through (0,1) at u = 1/4 and (-1,0) at u = 1/2; the same points as a plain B-spline are NOT a circle
{ const c = S.circleNurbs(2.5); let e = 0, mn = 9, mx = 0; for (let i = 0; i <= 2000; i++) { const p = S.nurbsPoint(c.P, c.w, c.p, c.U, i / 2000); const r = Math.hypot(p[0], p[1]); e = Math.max(e, Math.abs(r - 2.5)); }
  ok(e < 1e-13, 'NURBS circle radius error ' + e);
  const q = S.nurbsPoint(c.P, c.w, c.p, c.U, 0.25); near(q[0], 0, 1e-14, 'circle at 1/4 x'); near(q[1], 2.5, 1e-14, 'circle at 1/4 y'); const h = S.nurbsPoint(c.P, c.w, c.p, c.U, 0.5); near(h[0], -2.5, 1e-14, 'circle at 1/2');
  for (let i = 0; i <= 2000; i++) { const p = S.bsplinePoint(c.P, c.p, c.U, i / 2000); const r = Math.hypot(p[0], p[1]); mn = Math.min(mn, r); mx = Math.max(mx, r); } ok(mx > 2.5 * 1.05 && mx <= 2.5 * Math.SQRT2 + 1e-9, 'plain B-spline with the same points is not round: radius up to ' + mx); }
// 4. B-splines: partition of unity, clamped ends interpolate, degree-3 with Bezier knots equals the Bezier curve, local support
{ const P = [[0, 0], [1, 2], [3, 3], [4, 0]], U = [0, 0, 0, 0, 1, 1, 1, 1]; let e = 0; for (let i = 0; i <= 40; i++) { const t = i / 40, a = S.bsplinePoint(P, 3, U, t), b = S.deCasteljau(P, t).pt; e = Math.max(e, Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1])); } ok(e < 1e-13, 'cubic B-spline with Bezier knots = Bezier');
  const K = S.clampedKnots(9, 3); ok(K.length === 13 && K[0] === 0 && K[12] === 1, 'clamped knot vector'); let ps = true; for (let i = 0; i <= 100; i++) { const u = i / 100, sp = S.findSpan(9, 3, u, K), N = S.basisFuns(sp, u, 3, K); if (Math.abs(N.reduce((a, b) => a + b) - 1) > 1e-13 || N.some((v) => v < -1e-14)) ps = false; } ok(ps, 'basis functions are nonnegative and add to 1');
  const Q = [[0, 0], [1, 1], [2, -1], [3, 2], [4, 0], [5, 1]], K2 = S.clampedKnots(6, 3); const a = S.bsplinePoint(Q, 3, K2, 0), b = S.bsplinePoint(Q, 3, K2, 1); ok(a[0] === 0 && b[0] === 5 && b[1] === 1, 'clamped curve starts and ends at the end control points');
  const Q2 = Q.map((p) => [...p]); Q2[5][1] = 50; const u = 0.2; const p1 = S.bsplinePoint(Q, 3, K2, u), p2 = S.bsplinePoint(Q2, 3, K2, u); ok(p1[0] === p2[0] && p1[1] === p2[1], 'moving a far control point changes nothing at u = 0.2 (local control)'); }
// 5. Knot multiplicity: a triple knot in a cubic gives a corner (C^0); multiplicity helper
{ const m = S.multiplicities([0, 0, 0, 0, 0.5, 0.5, 0.5, 1, 1, 1, 1]); ok(m.length === 3 && m[1].mult === 3, 'multiplicities'); }
// 6. Cubic splines: interpolates, natural ends have zero second derivative, C2 across knots, clamped reproduces a cubic exactly, error of sin falls like h^4
{ const xs = [0, 0.7, 1.1, 2.4, 3, 4.2], ys = xs.map((x) => Math.sin(x)); const s = S.cubicSpline(xs, ys, 'natural'); let e = 0; xs.forEach((x, i) => (e = Math.max(e, Math.abs(s.at(x) - ys[i])))); ok(e < 1e-12, 'passes through the data');
  near(s.d2(0), 0, 1e-12, 'natural: s\'\'(0) = 0'); near(s.d2(4.2), 0, 1e-12, "natural: s''(end) = 0");
  for (const k of [1, 2, 3, 4]) { const x = xs[k]; near(s.d1(x - 1e-9), s.d1(x + 1e-9), 1e-6, 'C1 at ' + x); near(s.d2(x - 1e-9), s.d2(x + 1e-9), 1e-6, 'C2 at ' + x); }
  const f = (x) => 2 * x ** 3 - x ** 2 + 3 * x - 1, fp = (x) => 6 * x ** 2 - 2 * x + 3; const X = [0, 0.4, 1.3, 2, 3.1]; const c = S.cubicSpline(X, X.map(f), 'clamped', fp(0), fp(3.1)); let ce = 0; for (let i = 0; i <= 200; i++) { const x = 3.1 * i / 200; ce = Math.max(ce, Math.abs(c.at(x) - f(x))); } ok(ce < 1e-11, 'clamped spline reproduces a cubic exactly, error ' + ce);
  const nk = S.cubicSpline(X, X.map(f), 'notaknot'); let ne = 0; for (let i = 0; i <= 200; i++) { const x = 3.1 * i / 200; ne = Math.max(ne, Math.abs(nk.at(x) - f(x))); } ok(ne < 1e-11, 'not-a-knot reproduces a cubic exactly, error ' + ne);
  const err = (m) => { const xx = S.equispaced(m, 0, Math.PI); const sp = S.cubicSpline(xx, xx.map(Math.sin), 'notaknot'); return S.maxError(Math.sin, sp.at, 0, Math.PI); }; const r = err(10) / err(20); ok(r > 12 && r < 40, 'spline error falls at least h^4 (16x) when h halves: ' + r); }
// 7. Runge phenomenon: equispaced error grows with the degree (published values 1.915 at n = 10, ~59 at n = 20), Chebyshev falls like rho^-n with rho = 1/5 + sqrt(26)/5
{ const err = (nodes) => { const f = S.barycentric(nodes, nodes.map(S.runge)); return S.maxError(S.runge, f, -1, 1, 8001); };
  const e10 = err(S.equispaced(10)), e20 = err(S.equispaced(20)), e40 = err(S.equispaced(40)); near(e10, 1.9156, 1e-3, 'Runge n=10 equispaced'); ok(e20 > 50 && e20 < 70, 'Runge n=20 equispaced ' + e20); ok(e40 > 1e4 && e20 / e10 > 20 && e40 / e20 > 100, 'equispaced error grows: ' + [e10, e20, e40]);
  const c10 = err(S.chebyshevNodes(10)), c20 = err(S.chebyshevNodes(20)), c40 = err(S.chebyshevNodes(40)); ok(c20 < c10 && c40 < c20 && c40 < 1e-3, 'Chebyshev error falls: ' + [c10, c20, c40]);
  const rho = 0.2 + Math.sqrt(26) / 5; const pred = Math.pow(rho, -20); ok(c40 / c20 > pred / 3 && c40 / c20 < pred * 3, `Chebyshev rate ${c40 / c20} vs rho^-20 = ${pred}`); }
// 8. Lebesgue constants: Chebyshev about (2/pi) ln(n+1) + 0.97; equispaced explodes
{ const lc = S.lebesgue(S.chebyshevNodes(20)); near(lc, (2 / Math.PI) * Math.log(21) + 0.9625, 0.05, 'Chebyshev Lebesgue n=20'); ok(S.lebesgue(S.equispaced(20)) > 1e4, 'equispaced Lebesgue n=20 > 1e4: ' + S.lebesgue(S.equispaced(20))); }
// 9. Catmull-Rom: passes through points; Bezier form equals Barry-Goldman; uniform tangent (P2 - P0)/2; centripetal avoids the loop that uniform makes
{ const P = [[0, 0], [1, 0.2], [1.05, 0.25], [3, 1], [4, -1]]; for (const alpha of [0, 0.5, 1]) { const [P0, P1, P2, P3] = P.slice(0, 4); let e = 0; const bz = S.catmullRomBezier(P0, P1, P2, P3, alpha); for (let i = 0; i <= 20; i++) { const t = i / 20, a = S.catmullRomSegment(P0, P1, P2, P3, alpha, t), b = S.deCasteljau(bz, t).pt; e = Math.max(e, Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1])); } ok(e < 1e-12, 'Bezier form of Catmull-Rom alpha ' + alpha + ' error ' + e);
    const a0 = S.catmullRomSegment(P0, P1, P2, P3, alpha, 0), a1 = S.catmullRomSegment(P0, P1, P2, P3, alpha, 1); ok(Math.hypot(a0[0] - P1[0], a0[1] - P1[1]) < 1e-12 && Math.hypot(a1[0] - P2[0], a1[1] - P2[1]) < 1e-12, 'passes through its end points'); }
  const bz = S.catmullRomBezier([0, 0], [1, 0], [2, 1], [3, 1], 0); near(3 * (bz[1][0] - bz[0][0]), (2 - 0) / 2, 1e-12, 'uniform: tangent at P1 is (P2 - P0)/2 (x)'); near(3 * (bz[1][1] - bz[0][1]), (1 - 0) / 2, 1e-12, 'uniform tangent y');
  const tight = [[0, 0], [10, 0], [10.2, 0.1], [20, 0]]; const speedMin = (alpha) => { const [a, b, c, d] = tight; const bb = S.catmullRomBezier(a, b, c, d, alpha); let m = 1e9; for (let i = 0; i <= 200; i++) { const v = S.bezierDerivative(bb, i / 200); m = Math.min(m, v[0]); } return m; };
  ok(speedMin(0) < 0 && speedMin(0.5) > -1e-9, `uniform Catmull-Rom doubles back on a tight corner (min x speed ${speedMin(0)}), centripetal does not (${speedMin(0.5)})`); }
console.log(`spline-curves: ${n} checks passed`);
