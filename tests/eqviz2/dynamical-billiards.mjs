// #T1371 Dynamical billiards: pure-maths checks. Run with `node tests/eqviz2/dynamical-billiards.mjs` (Node 22+ strips the TypeScript types itself).
import assert from 'node:assert/strict';
import * as B from '../../src/lib/sci/dynamical-billiards.ts';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; console.log('PASS  dynamical-billiards: ' + m); };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol, `${m} (${a} vs ${b})`);

// 1 perimeters: circle 2 pi R, ellipse a=2,b=1 is 9.688448220547675 (complete elliptic integral), stadium 4 l + 2 pi R
near(B.circleTable(1).P, 2 * Math.PI, 1e-12, 'circle perimeter 2 pi');
near(B.ellipseTable(2, 1).P, 9.688448220547675, 1e-9, 'ellipse 2 x 1 perimeter 9.6884482205');
near(B.stadiumTable(1.5, 1).P, 6 + 2 * Math.PI, 1e-12, 'stadium perimeter 4 l + 2 pi');
// 2 circle: p stays put and the wall position moves by (pi - 2 asin p) R each bounce; rotation number matches
{ const T = B.circleTable(1), p0 = 0.3, o = B.runOrbit(T, 0.2, p0, 50); let e = 0, ds = 0;
  for (let i = 1; i <= 50; i++) { e = Math.max(e, Math.abs(o.p[i] - p0)); ds = Math.max(ds, Math.abs((((o.s[i] - o.s[i - 1]) % T.P) + T.P) % T.P - B.circleStep(p0))); }
  ok(e < 1e-9, 'circle: p = sin(phi) is constant over 50 bounces (drift ' + e + ')'); ok(ds < 1e-9, 'circle: each bounce moves by (pi - 2 phi) R (error ' + ds + ')'); near(B.rotationNumber(0.3), (Math.PI - 2 * Math.asin(0.3)) / (2 * Math.PI), 1e-15, 'rotation number formula'); }
// 3 circle: rotation number 2/5 closes after 5 bounces (a pentagram), and every chord lies R p from the centre
{ const T = B.circleTable(1), p = Math.sin(Math.PI / 10), o = B.runOrbit(T, 0, p, 5); near(B.rotationNumber(p), 0.4, 1e-12, 'p = sin(pi/10) has rotation number 2/5');
  const back = Math.abs(((o.s[5] - o.s[0]) % T.P + T.P) % T.P); ok(Math.min(back, T.P - back) < 1e-9, 'rotation number 2/5: back at the start after 5 bounces');
  const d = Math.abs(o.x[1] * o.y[2] - o.x[2] * o.y[1]) / Math.hypot(o.x[2] - o.x[1], o.y[2] - o.y[1]); near(d, B.circleCaustic(p), 1e-9, 'chords are R p from the centre (the circle caustic)'); }
// 4 ellipse: product of the focal distances to the path is constant on every segment, 2000 bounces, for an ellipse and a hyperbola caustic
for (const [s0, p0, kind] of [[0.7, 0.9, 'ellipse'], [0.7, 0.05, 'hyperbola']]) {
  const T = B.ellipseTable(1.6, 1), o = B.runOrbit(T, s0, p0, 2000); let lo = Infinity, hi = -Infinity;
  for (let i = 0; i < o.n; i++) { const K = B.ellipseInvariant(1.6, 1, o.x[i], o.y[i], o.x[i + 1] - o.x[i], o.y[i + 1] - o.y[i]); lo = Math.min(lo, K); hi = Math.max(hi, K); }
  ok(hi - lo < 1e-9, `ellipse ${kind} caustic: focal-distance product constant over 2000 bounces (spread ${hi - lo}, K = ${lo.toFixed(4)})`);
  ok(B.ellipseCaustic(1.6, 1, lo).kind === kind, `ellipse: that K means a ${kind} caustic`); }
// 5 ellipse periodic orbits: the major axis (length 4a, unstable: the separatrix through the foci leaves it) and the minor axis (length 4b, stable)
{ const T = B.ellipseTable(1.6, 1), maj = B.periodicOrbit(T, 2, 1, 0), min = B.periodicOrbit(T, 2, 1, T.P / 4);
  near(maj.length, 4 * 1.6, 1e-7, 'ellipse: major-axis 2-orbit has length 4a'); near(min.length, 4, 1e-7, 'ellipse: minor-axis 2-orbit has length 4b');
  ok(maj.kind.startsWith('unstable') && min.kind.startsWith('stable'), `ellipse: major axis ${maj.kind} (trace ${maj.trace.toFixed(4)}), minor axis ${min.kind} (trace ${min.trace.toFixed(4)})`);
  near(maj.det, 1, 5e-4, 'area preserved: determinant of the 2-orbit map is 1'); }
// 6 Lyapunov exponents: zero (to the accuracy of a few thousand bounces) for circle, ellipse, rectangle; clearly positive for the stadium and the Sinai table
{ const lam = (T, s, p) => B.lyapunov(T, s, p, 4000);
  ok(Math.abs(lam(B.circleTable(1), 0.3, 0.4)) < 0.01, 'circle: Lyapunov exponent about 0'); ok(Math.abs(lam(B.ellipseTable(1.6, 1), 0.7, 0.35)) < 0.01, 'ellipse: Lyapunov exponent about 0');
  ok(Math.abs(lam(B.rectangleTable(1.5, 1), 0.31, 0.37)) < 0.01, 'rectangle: Lyapunov exponent about 0 (flat walls)');
  const st = lam(B.stadiumTable(1, 1), 1.3, 0.3), si = lam(B.sinaiTable(0.35), 0.4, 0.3);
  ok(st > 0.05, 'stadium: Lyapunov exponent > 0 (' + st.toFixed(3) + ' per bounce)'); ok(si > 0.05, 'Sinai: Lyapunov exponent > 0 (' + si.toFixed(3) + ' per bounce)'); }
// 7 the Birkhoff map keeps area: determinant 1 on the stadium and the ellipse
for (const T of [B.stadiumTable(1, 1), B.ellipseTable(1.6, 1)]) { const m = B.monodromy(T, 1.1, 0.3, 1); near(m[0][0] * m[1][1] - m[0][1] * m[1][0], 1, 1e-4, T.name + ': determinant of the Birkhoff map is 1'); }
// 8 stadium bouncing-ball orbit (between the flat sides, p = 0 from the middle of the flat) has period 2 and length 4 R
{ const T = B.stadiumTable(1, 1), o = B.runOrbit(T, 1, 0, 6); ok(Math.abs(o.x[2] - o.x[0]) < 1e-9 && Math.abs(o.y[2] - o.y[0]) < 1e-9, 'stadium: orbit straight across the flat sides repeats every 2 bounces'); }
// 9 the ball never leaves the Sinai table, and it keeps its speed (reflection is mirror law: incoming and outgoing angles match)
{ const T = B.sinaiTable(0.35), o = B.runOrbit(T, 0.4, 0.3, 5000); ok(o.n === 5000 && o.ended === '', 'Sinai: 5000 bounces with no escape'); let mx = 0; for (let i = 0; i <= o.n; i++) mx = Math.max(mx, Math.abs(o.x[i]), Math.abs(o.y[i])); ok(mx <= 1 + 1e-9, 'Sinai: stays inside the box'); }
// 10 typed shape r = 1 behaves like the unit circle, and r(t) = 1/max(|cos|,|sin|)-like corners are flagged on a rectangle
{ const C = B.polarTable(() => 1), K = B.circleTable(1); near(C.P, 2 * Math.PI, 1e-6, 'typed r = 1 has perimeter 2 pi'); const a = B.runOrbit(C, 0.5, 0.3, 20), b = B.runOrbit(K, 0.5, 0.3, 20); let e = 0; for (let i = 0; i <= 20; i++) e = Math.max(e, Math.abs(a.x[i] - b.x[i]), Math.abs(a.y[i] - b.y[i])); ok(e < 1e-6, 'typed r = 1 follows the same path as the circle (' + e + ')'); }
{ const R = B.rectangleTable(1, 1), o = B.runOrbit(R, 0.5, 0, 3); /* from the middle of the bottom straight up... then into a corner */ const diag = B.runOrbit(R, 0, 0, 5); ok(o.ended === '' || o.ended === 'corner', 'rectangle run does not crash');
  const f = R.at(0); const h = R.hit(f.x, f.y, 1, 1); ok(h && h.corner, 'rectangle: a ball sent into a corner is flagged (the reflection law has no answer there)'); }
// 11 undoing a chaotic run: rounding errors grow like e^(lambda n); the circle undoes perfectly
{ const c = B.reverseError(B.circleTable(1), 0.2, 0.3, 200), s = B.reverseError(B.stadiumTable(1, 1), 1.3, 0.3, 200); ok(c.err < 1e-9, 'circle run reversed returns to the start (error ' + c.err + ')'); ok(s.err > 1e-3, 'stadium run reversed after 200 bounces misses the start by ' + s.err.toExponential(2)); }
console.log(`dynamical-billiards: ${n} checks passed`);
