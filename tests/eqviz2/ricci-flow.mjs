// Checks for src/lib/sci/ricci-flow.ts (node tests/eqviz2/ricci-flow.mjs)
import assert from 'node:assert/strict';
import * as R from '../../src/lib/sci/ricci-flow.ts';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${m}: got ${a}, want ${b}`);
const ell = (a, b, N = 400) => R.paramCurve((t) => a * Math.cos(t), (t) => b * Math.sin(t), N);

// 1. A circle of radius 1 shrinks as r^2 = 1 - 2t, so its area is pi (1 - 2t) and it vanishes at t = 1/2
{ const c = new R.Curve(R.paramCurve(Math.cos, Math.sin, 200), 200); c.advance(0.2); near(R.signedArea(c.P) / Math.PI, 0.6, 2e-3, 'circle area at t = 0.2'); c.advance(0.2); near(R.signedArea(c.P) / Math.PI, 0.2, 5e-3, 'circle area at t = 0.4'); }
// 2. Any embedded curve loses area at exactly 2 pi per unit time (Gage-Hamilton, Grayson): an ellipse 2 x 1
{ const c = new R.Curve(ell(2, 1), 240); const A0 = R.signedArea(c.P); near(A0, 2 * Math.PI, 2e-3, 'ellipse area'); c.advance(0.7); near((A0 - R.signedArea(c.P)) / (2 * Math.PI), c.t, 1.5e-2, 'area lost = 2 pi t'); }
// 3. Grayson: it becomes round. The isoperimetric ratio L^2 / (4 pi A) is 1 for a circle; the 2:1 ellipse starts near 1.19 and ends near 1
{ const ratio = (P) => R.perimeter(P) ** 2 / (4 * Math.PI * R.signedArea(P)); const c = new R.Curve(ell(2, 1), 240); const r0 = ratio(c.P); ok(r0 > 1.15 && r0 < 1.25, 'ellipse ratio ' + r0); c.advance(R.signedArea(c.P) / (2 * Math.PI) * 0.97 - c.t, 1e5); ok(ratio(c.P) < 1.005, 'nearly round just before the end: ' + ratio(c.P)); }
// 4. Extinction time = A0 / (2 pi)
{ const c = new R.Curve(ell(2, 1), 200); near(R.signedArea(c.P) / (2 * Math.PI), 1, 5e-3, 'predicted extinction time for the 2:1 ellipse (= a b / 2)'); }
// 5. Turning number and self-crossing: circle 1, figure eight 0 and crossing
{ const circ = R.paramCurve(Math.cos, Math.sin, 120), eight = R.paramCurve((t) => Math.sin(t + 0.01), (t) => Math.sin(2 * (t + 0.01)), 240);
  ok(R.rotationIndex(circ) === 1 && !R.selfIntersects(circ), 'circle: index 1, no crossing'); ok(R.rotationIndex(eight) === 0 && R.selfIntersects(eight), 'figure eight: index 0, crosses itself'); near(R.totalCurvature(circ), 2 * Math.PI, 1e-9, 'total curvature of a circle = 2 pi'); near(R.totalCurvature(eight), 0, 1e-9, 'total curvature of a figure eight = 0'); }
// 6. Figure eight: the signed area stays 0 (the two lobes cancel), the curve never becomes embedded, and curvature blows up near t = 0.27
{ const c = new R.Curve(R.paramCurve((t) => Math.sin(t + 0.013), (t) => Math.sin(2 * (t + 0.013)), 400), 240); const L0 = R.perimeter(c.P); c.advance(0.14, 1e6); const kMid = Math.max(...R.curvatures(c.P).map(Math.abs)); c.advance(0.11, 1e6); const k1 = Math.max(...R.curvatures(c.P).map(Math.abs));
  ok(Math.abs(R.signedArea(c.P)) < 1e-3, 'figure eight signed area stays 0: ' + R.signedArea(c.P)); ok(R.perimeter(c.P) < 0.4 * L0, 'figure eight shrinks to a speck: ' + R.perimeter(c.P)); ok(R.selfIntersects(c.P) && R.rotationIndex(c.P) === 0, 'still crosses itself, index 0'); ok(k1 > 2 * kMid && k1 > 5, `curvature blows up ${kMid} -> ${k1}`); }
// 7. Ricci flow on the round 2-sphere of radius 1: r^2 = 1 - 2t exactly, area 4 pi (1 - 2t), gone at t = 1/2; Gauss-Bonnet 4 pi
{ const s = new R.Sphere2(100, () => 0); near(s.gaussBonnet(), 4 * Math.PI, 1e-12, 'Gauss-Bonnet'); near(s.area(), 4 * Math.PI, 1e-3, 'area of unit sphere'); s.advance(0.3); near(s.area() / (4 * Math.PI), 0.4, 2e-3, 'area at t = 0.3'); near(Math.exp(2 * s.v[10]), 0.4, 1e-6, 'e^{2v} = 1 - 2t'); near(s.extinctionTime(), 0.5, 1e-3, 'extinction time'); }
// 8. A dumbbell: area falls by exactly 8 pi per unit time, Gauss-Bonnet stays 4 pi, the negative curvature in the neck disappears and K evens out (Hamilton 1982, Chow 1991)
{ const d = new R.Sphere2(160, (u) => Math.log(1 - 0.6 * Math.exp(-((u / 0.35) ** 2)))); const A0 = d.area(), kmin0 = Math.min(...d.curvature()); ok(kmin0 < -50, 'neck has strongly negative curvature: ' + kmin0);
  const T = A0 / (8 * Math.PI); near(d.extinctionTime(), T, 1e-12, 'extinction time A0 / 8 pi');
  const spread = () => { const K = d.curvature(); return (Math.max(...K) - Math.min(...K)) * d.area(); };
  d.advance(T * 0.5, 1e7); near(d.area(), A0 - 8 * Math.PI * d.t, 2e-3, 'area falls by 8 pi per unit time'); near(d.gaussBonnet(), 4 * Math.PI, 1e-9, 'Gauss-Bonnet during the flow'); ok(Math.min(...d.curvature()) > 0, 'curvature positive everywhere by half time');
  const s1 = spread(); d.advance(T * 0.45, 1e7); ok(spread() < s1 && spread() < 0.2 * 4 * Math.PI * 4 * Math.PI, 'it becomes round: spread of K x area ' + s1 + ' -> ' + spread()); }
// 9. Necklace: a cylinder of radius c shrinks as phi^2 = c^2 - 2t, scalar curvature 2/phi^2
{ const c = new R.Necklace(120, () => 1); c.advance(0.3, 0.03, 1e5); near(c.phi[7] ** 2, 0.4, 1e-9, 'cylinder phi^2 = 1 - 2t'); near(c.scalar()[3], 2 / 0.4, 1e-6, 'cylinder scalar curvature 2/phi^2'); ok(Math.abs(c.psi[4] - 1) < 1e-12, 'a cylinder keeps its length'); }
// 10. Neck pinch: the neck of a necklace closes in finite time, the fat parts stay fat, and it cannot happen sooner than phi_neck^2/2
{ const nk = new R.Necklace(200, (x) => 1 + 0.45 * Math.cos(x)); const m0 = nk.neck(); near(m0, 0.55, 1e-12, 'initial neck'); nk.advance(2, 0.03, 1e6);
  ok(nk.neck() < 0.03 + 1e-3 && nk.t < 0.5, 'neck closes at t = ' + nk.t); ok(nk.t >= (m0 * m0) / 2, 'not before phi0^2 / 2'); ok(nk.widest() > 0.9, 'the bulges stay fat: ' + nk.widest()); const R_ = nk.scalar(); ok(Math.max(...R_) > 1000, 'curvature at the neck is huge: ' + Math.max(...R_)); }
console.log(`ricci-flow: ${n} checks passed`);
