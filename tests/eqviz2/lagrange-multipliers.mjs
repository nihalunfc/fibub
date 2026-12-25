// Checks for src/lib/sci/lagrange-multipliers.ts (node tests/eqviz2/lagrange-multipliers.mjs)
import assert from 'node:assert/strict';
import * as L from '../../src/lib/sci/lagrange-multipliers.ts';
import { compile, parse } from '../../src/lib/sci/expr.ts';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${m}: got ${a}, want ${b}`);
const fn = (s) => { const c = compile(parse(s), ['x', 'y']); return (x, y) => c([x, y]); };
const fn3 = (s) => { const c = compile(parse(s), ['x', 'y', 'z']); return (v) => c(v); };
const W = { xa: -3, xb: 3, ya: -3, yb: 3 };
const prob = (f, g, c, extra = {}) => ({ f: fn(f), g: fn(g), c, win: W, ...extra });

// 1. min x^2+y^2 on x+y=2: (1,1), f = 2, lambda = 2 (grad f = (2,2) = 2 (1,1)), a minimum
{ const r = L.solve2(prob('x^2+y^2', 'x+y', 2, { sense: 'min' })); ok(r.points.length === 1, 'one point'); const q = r.points[0]; near(q.x, 1, 1e-8, 'x'); near(q.y, 1, 1e-8, 'y'); near(q.f, 2, 1e-8, 'f'); near(q.lambda, 2, 1e-7, 'lambda'); ok(q.kind === 'min', 'minimum'); ok(r.singular.length === 0 && !r.unbounded, 'nothing broken'); }
// 2. xy on the circle x^2+y^2=2: four points (+-1,+-1); f = 1 (max, lambda 1/2) at (1,1),(-1,-1); f = -1 (min, lambda -1/2) at (1,-1),(-1,1)
{ const r = L.solve2(prob('x*y', 'x^2+y^2', 2)); ok(r.points.length === 4, 'four points, got ' + r.points.length); for (const q of r.points) { near(Math.abs(q.x), 1, 1e-7, '|x|'); near(Math.abs(q.y), 1, 1e-7, '|y|'); if (q.x * q.y > 0) { near(q.f, 1, 1e-7, 'f=1'); near(q.lambda, 0.5, 1e-6, 'lambda 1/2'); ok(q.kind === 'max', 'max'); } else { near(q.f, -1, 1e-7, 'f=-1'); near(q.lambda, -0.5, 1e-6, 'lambda -1/2'); ok(q.kind === 'min', 'min'); } } }
// 3. x+y on the unit circle: max sqrt2 at (1/sqrt2, 1/sqrt2) with lambda 1/sqrt2; min -sqrt2
{ const r = L.solve2(prob('x+y', 'x^2+y^2', 1)); const mx = r.points.find((q) => q.kind === 'max'); const mn = r.points.find((q) => q.kind === 'min'); near(mx.f, Math.SQRT2, 1e-8, 'max f'); near(mx.lambda, Math.SQRT1_2, 1e-6, 'lambda'); near(mn.f, -Math.SQRT2, 1e-8, 'min f'); near(mx.x, Math.SQRT1_2, 1e-6, 'x'); }
// 4. Shadow price: max xy on 2x+y=c is at (c/4, c/2) with f* = c^2/8 and lambda = c/4 = df*/dc; follow the point when c changes
{ const p = prob('x*y', '2*x+y', 10, { win: { xa: -8, xb: 8, ya: -8, yb: 8 } }); const r = L.solve2(p); const q = r.points[0]; near(q.x, 2.5, 1e-8, 'x'); near(q.y, 5, 1e-8, 'y'); near(q.f, 12.5, 1e-8, 'f*'); near(q.lambda, 2.5, 1e-7, 'lambda = 2.5'); const d = L.followPoint(p, q, 1e-4); near(d.df / 1e-4, 2.5, 1e-3, 'df*/dc is lambda'); const d1 = L.followPoint(p, q, 1); near(d1.df, 121 / 8 - 100 / 8, 1e-8, 'exact change for dc = 1 is 2.625 (lambda x dc = 2.5, close)'); }
// 5. Broken: the cusp y^2 = x^3. Minimising x on it has its minimum at the cusp (0,0), where grad g = 0 and the multiplier rule finds nothing
{ const r = L.solve2(prob('x', 'y^2-x^3', 0, { win: { xa: -1, xb: 2, ya: -2, yb: 2 } })); ok(r.points.length === 0, 'no Lagrange point on the cusp curve'); ok(r.singular.length >= 1 && Math.hypot(r.singular[0].x, r.singular[0].y) < 1e-2, 'singular point at the origin found: ' + JSON.stringify(r.singular)); }
// 6. Broken: x+y on xy = 1 has stationary points (1,1) (a local minimum on its branch) and (-1,-1) (local max) but the sup is infinite
{ const r = L.solve2(prob('x+y', 'x*y', 1)); ok(r.points.length === 2, 'two points'); const a = r.points.find((q) => q.x > 0), b = r.points.find((q) => q.x < 0); ok(a.kind === 'min' && b.kind === 'max', 'local min on one branch, local max on the other'); near(a.f, 2, 1e-7, 'f(1,1)'); ok(r.unbounded, 'flagged as unbounded'); }
// 7. Empty constraint: x^2+y^2=-1 has no points and does not crash
{ const r = L.solve2(prob('x', 'x^2+y^2', -1)); ok(r.empty && r.points.length === 0, 'empty constraint'); }
// 8. KKT: max x+y with x^2+y^2 <= 2: active at (1,1), lambda 1/2 >= 0, valid; the other boundary point (-1,-1) has lambda -1/2 (rejected for a max)
{ const r = L.solve2(prob('x+y', 'x^2+y^2', 2, { sense: 'max', ineq: 'le' })); const a = r.points.find((q) => q.x > 0), b = r.points.find((q) => q.x < 0); ok(a.ok && a.active && a.lambda > 0, '(1,1) passes KKT'); ok(!b.ok, '(-1,-1) fails KKT (lambda < 0)'); ok(r.points[r.best] === a, 'best is (1,1)'); }
// 9. KKT, inactive: min (x-0.5)^2+y^2 with x^2+y^2 <= 1 is inside the disc at (0.5, 0), constraint inactive, lambda = 0
{ const r = L.solve2(prob('(x-0.5)^2+y^2', 'x^2+y^2', 1, { sense: 'min', ineq: 'le' })); const best = r.points[r.best]; ok(best && !best.active && best.lambda === 0, 'inactive constraint'); near(best.x, 0.5, 1e-7, 'x'); near(best.f, 0, 1e-9, 'f'); ok(r.points.filter((q) => q.active && q.ok).length === 0, 'no boundary point passes KKT for the min'); }
// 10. Three variables: max xyz on x+y+z=3 is (1,1,1), f=1, lambda = 1; f = x+2y+3z on the unit sphere has extremes +-sqrt14 with lambda = +-sqrt14/2
{ const s = L.solveN(fn3('x*y*z'), fn3('x+y+z'), 3, 3); const m = s.find((q) => Math.hypot(q.v[0] - 1, q.v[1] - 1, q.v[2] - 1) < 1e-6); ok(m, '(1,1,1) found'); near(m.f, 1, 1e-8, 'f'); near(m.lambda, 1, 1e-6, 'lambda');
  const t = L.solveN(fn3('x+2*y+3*z'), fn3('x^2+y^2+z^2'), 1, 3, 2); ok(t.length === 2, 'two extremes, got ' + t.length); near(t[1].f, Math.sqrt(14), 1e-8, 'max sqrt 14'); near(t[1].lambda, Math.sqrt(14) / 2, 1e-6, 'lambda'); near(t[0].f, -Math.sqrt(14), 1e-8, 'min'); }
// 11. Closest point: min (x-2)^2+(y-1)^2... distance from (0,3) to the parabola y = x^2 (g = y - x^2 = 0): nearest points satisfy x(2y - 5) ... check f at the found points
{ const r = L.solve2(prob('x^2+(y-3)^2', 'y-x^2', 0)); const mins = r.points.filter((q) => q.kind === 'min'); ok(mins.length === 2, 'two nearest points'); for (const q of mins) near(q.y, 2.5, 1e-6, 'y = 5/2 (from 2y^2-5y... stationarity gives y = 5/2)'); near(mins[0].f, 2.5 + 0.25, 1e-6, 'squared distance 2.75'); }
console.log(`lagrange-multipliers: ${n} checks passed`);
