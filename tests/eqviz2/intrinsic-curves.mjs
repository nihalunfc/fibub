// Checks for src/lib/sci/intrinsic-curves.ts (node tests/eqviz2/intrinsic-curves.mjs)
import assert from 'node:assert/strict';
import * as C from '../../src/lib/sci/intrinsic-curves.ts';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${m}: got ${a}, want ${b}`);

// 1. Circle: kappa = 1 over 2 pi closes, turning number 1, and the point at s = pi is the opposite end of a diameter (0, 2)
{ const t = C.traceCurve(() => 1, 0, 2 * Math.PI, 2000), r = C.summarise(t); ok(r.closed && r.turnsWhole, 'circle closes'); near(r.turns, 1, 1e-12, 'circle turning number'); ok(r.gap < 1e-10, 'circle gap ' + r.gap);
  const h = C.traceCurve(() => 0.5, 0, Math.PI * 4, 2000); const i = 1000; near(Math.hypot(h.x[i], h.y[i]), 4, 1e-9, 'radius-2 circle: opposite point at distance 4'); }
// 2. Clothoid kappa = s: theta = s^2/2 and the endpoint equals the Fresnel series; C(1) = 0.7798934003768228, S(1) = 0.4382591473903548, C(0.5) = 0.4923442258714464
{ const [c1, s1] = C.fresnelCS(1); near(c1, 0.7798934003768228, 1e-13, 'C(1)'); near(s1, 0.4382591473903548, 1e-13, 'S(1)'); near(C.fresnelCS(0.5)[0], 0.4923442258714464, 1e-13, 'C(0.5)');
  const t = C.traceCurve((s) => s, 0, 3, 3000), [X, Y] = C.clothoidXY(3); near(t.x[3000], X, 1e-9, 'RK4 clothoid x(3)'); near(t.y[3000], Y, 1e-9, 'RK4 clothoid y(3)'); near(t.theta[3000], 4.5, 1e-12, 'theta(3) = 9/2'); }
// 3. Clothoid limit point: both coordinates tend to sqrt(pi)/2 = 0.886226925452758 (error about 1/s), and kappa = a s scales it by 1/sqrt(a)
{ const [X, Y] = C.clothoidXY(40); near(X, Math.sqrt(Math.PI) / 2, 0.03, 'X(40) near the limit'); near(Y, Math.sqrt(Math.PI) / 2, 0.03, 'Y(40) near the limit'); near(C.clothoidLimit(1), 0.886226925452758, 1e-14, 'limit point');
  near(C.clothoidLimit(4), 0.886226925452758 / 2, 1e-14, 'a = 4 halves it'); const big = C.fresnelCS(300); near(big[0], 0.5, 0.005, 'C(infinity) = 1/2'); }
// 4. Log spiral kappa = 1/(b s): the RK4 curve matches the exact complex-power formula, and the tangent turns by ln(s/s0)/b
{ const b = 0.2, s0 = 0.05, t = C.traceCurve((s) => 1 / (b * s), s0, 3, 200000), e = C.logSpiralPoint(b, s0, 3);
  near(t.x.at(-1), e[0], 1e-7, 'log spiral x'); near(t.y.at(-1), e[1], 1e-7, 'log spiral y'); near(t.theta.at(-1), Math.log(3 / s0) / b, 1e-7, 'log spiral turning = ln(s/s0)/b'); }
// 5. Hopf Umlaufsatz: kappa = 2 + 0.5 cos 3s over 2 pi closes with turning number 2 (and 3 self-crossings of a doubled loop); kappa = 1 + 1.5 cos 3s closes, turning number 1, six inflections
{ const a = C.summarise(C.traceCurve((s) => 2 + 0.5 * Math.cos(3 * s), 0, 2 * Math.PI, 4000)); ok(a.closed, 'closes'); near(a.turns, 2, 1e-9, 'turning number 2'); ok(a.selfCrossings > 0, 'a turning number 2 curve crosses itself');
  const b = C.summarise(C.traceCurve((s) => 1 + 1.5 * Math.cos(3 * s), 0, 2 * Math.PI, 4000)); ok(b.closed, 'closes too'); near(b.turns, 1, 1e-9, 'turning number 1'); ok(b.inflections === 6, 'six inflections: ' + b.inflections); ok(b.selfCrossings === 0, 'simple closed curve'); }
// 6. Broken: total turning not a multiple of 2 pi never closes (kappa = 1.1 over 2 pi, kappa = sin s with turning 0 is open)
{ const a = C.summarise(C.traceCurve(() => 1.1, 0, 2 * Math.PI, 2000)); ok(!a.closed && !a.turnsWhole, 'kappa 1.1 does not close'); ok(a.angleGap > 0.5, 'tangent mismatch ' + a.angleGap);
  const b = C.summarise(C.traceCurve(Math.sin, 0, 2 * Math.PI, 2000)); near(b.turning, 0, 1e-9, 'sin s turns by 0 in 2 pi'); ok(!b.closed && b.gap > 1, 'kappa = sin s is open, gap ' + b.gap); }
// 7. Singular curvature stops the trace instead of giving NaN: kappa = 1/s from s = -1 to 1 stops at the pole
{ const t = C.traceCurve((s) => 1 / s, -1, 1, 400); ok(t.s.length < 400 && t.s.every(Number.isFinite) && t.x.every(Number.isFinite), 'pole at s = 0 handled'); }
// 8. Drawn curves: an ellipse a = 3, b = 2 sampled by points has curvature a b / (a^2 sin^2 + b^2 cos^2)^(3/2): 3/4 at the ends of the long axis; total turning 2 pi
{ const px = [], py = []; for (let i = 0; i <= 600; i++) { const t = (2 * Math.PI * i) / 600; px.push(3 * Math.cos(t)); py.push(2 * Math.sin(t)); }
  const r = C.resample(px, py, 400, 0), k = C.curvatureOfPoints(r.x, r.y); const kmax = Math.max(...k.kappa); near(kmax, 3 / 4, 0.02, 'ellipse max curvature a/b^2 = 0.75'); near(Math.min(...k.kappa), 2 / 9, 0.02, 'ellipse min curvature b/a^2 = 0.2222');
  near(k.theta[k.theta.length - 1] - k.theta[0], 2 * Math.PI, 0.03, 'total turning 2 pi (the sampled polyline ends slightly early)'); }
// 9. Curvature comb: tip is kappa*scale to the left of the point (for the circle, towards the centre)
{ const t = C.traceCurve(() => 1, 0, 1, 10), c = C.comb(t, 0.5); near(c[0].tx, 0, 1e-12, 'comb x'); near(c[0].ty, 0.5, 1e-12, 'comb y at the start (curve heads along +x, centre above)'); }
console.log(`intrinsic-curves: ${n} checks passed`);
