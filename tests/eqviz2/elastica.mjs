// #T1507 Euler elastica: pure-maths checks. Run with `node tests/eqviz2/elastica.mjs`.
import assert from 'node:assert/strict';
import * as E from '../../src/lib/sci/elastica.ts';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; console.log('PASS  elastica: ' + m); };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol, `${m} (${a} vs ${b})`);

// 1 complete elliptic integrals against tabulated values (parameter m = k^2)
{ const a = E.ellipKE(0.5); near(a.K, 1.685750354812596, 1e-13, 'K(m=0.25) = 1.6857503548'); near(a.E, 1.467462209339427, 1e-13, 'E(m=0.25) = 1.4674622093');
  const b = E.ellipKE(Math.SQRT1_2); near(b.K, 1.854074677301372, 1e-13, 'K(m=0.5) = 1.8540746773'); near(b.E, 1.350643881047675, 1e-13, 'E(m=0.5) = 1.3506438810');
  // Legendre relation at m = 1/2: 2 E K - K^2 = pi/2
  near(2 * b.E * b.K - b.K * b.K, Math.PI / 2, 1e-13, 'Legendre relation 2EK - K^2 = pi/2 at k = 1/sqrt 2'); }
// 2 Jacobi functions: sn^2 + cn^2 = 1, dn^2 + k^2 sn^2 = 1, sn(K) = 1, cn(K) = 0
{ const k = 0.8, K = E.ellipK(k), j = E.jacobi(0.7, k); near(j.sn ** 2 + j.cn ** 2, 1, 1e-14, 'sn^2 + cn^2 = 1'); near(j.dn ** 2 + k * k * j.sn ** 2, 1, 1e-14, 'dn^2 + k^2 sn^2 = 1');
  near(E.jacobi(K, k).sn, 1, 1e-13, 'sn(K) = 1'); near(E.jacobi(K, k).cn, 0, 1e-13, 'cn(K) = 0'); near(E.jacobi(0.3, 0).sn, Math.sin(0.3), 1e-15, 'k = 0: sn is sine'); }
// 3 small-amplitude column: P/Pcr = (2K/pi)^2 = 1 + k^2/2 + ..., end slope alpha = 2 asin k, and deflection/L = k/K
{ const k = 0.05; near(E.loadRatio(k), 1 + k * k / 2, 1e-5, 'P/Pcr is 1 + k^2/2 for small k'); near(E.deflection(k), 2 * k / Math.PI, 1e-4, 'deflection/L is about 2k/pi'); }
// 4 the exact shape: the biggest sideways deflection of the numerical shape equals k/K, and the ends sit on the load line
{ const c = E.column(0.5); near(Math.max(...c.y), E.deflection(0.5), 1e-12, 'column k = 0.5: deflection from the shape = k / K'); near(c.y[0], 0, 1e-12, 'column left end on the load line'); near(c.y[300], 0, 1e-12, 'column right end on the load line');
  near(c.endGap, 2 * E.ellipE(0.5) / E.ellipK(0.5) - 1, 1e-6, 'end distance / L = 2E/K - 1'); }
// 5 the column is a unit-length rod: arc length from the points is 1 (trapezoid on 300 steps)
{ const c = E.column(0.7); let L = 0; for (let i = 0; i < 300; i++) L += Math.hypot(c.x[i + 1] - c.x[i], c.y[i + 1] - c.y[i]); near(L, 1, 5e-5, 'column k = 0.7: rod length is 1'); }
// 6 higher modes: n half-waves need n^2 times the load, and invert it back
{ for (const m of [1, 2, 3]) near(E.loadRatio(E.modulusForLoad(1.7 * m * m, m), m), 1.7 * m * m, 1e-9, `mode ${m}: load ratio inverts`); near(E.loadRatio(0, 3), 9, 1e-14, 'mode 3 buckles at 9 Pcr'); }
// 7 figure-eight: 2E = K at k = 0.9089 (end slope 130.7 degrees), where one full wave closes on itself
{ const k = E.figureEightModulus(); near(k, 0.9089085575, 1e-9, 'figure-eight modulus 0.90890856'); near(2 * k > 0 ? 2 * Math.asin(k) * 180 / Math.PI : 0, 130.70991, 1e-4, 'figure-eight end slope 130.71 degrees');
  near(E.advancePerWave(k), 0, 1e-9, 'one wave advances nothing at the figure-eight'); }
// 8 one wave of the pendulum family comes back to the start angle, advances 4(2E - K) and closes in time 4K
{ const k = 0.5, T = E.wavelength(k); const c = E.familyCurve(k, T, 2000); near(T, 4 * E.ellipK(k), 1e-13, 'wavelength is 4K');
  near(c.th[2000], 0, 1e-9, 'family k = 0.5: back to angle 0 after one wave'); near(c.x[2000], E.advancePerWave(k), 1e-9, 'family k = 0.5: advance = 4(2E - K)'); near(c.y[2000], 0, 1e-9, 'family k = 0.5: one wave returns to the same height'); }
// 9 rotating branch (k > 1): one turn of theta in 2K(1/k)/k, and the circle in the limit of large k
{ const k = 1.7, T = E.wavelength(k); const c = E.familyCurve(k, T, 4000); near(c.th[4000], 2 * Math.PI, 1e-7, 'k = 1.7: angle turns by exactly 2 pi over one wave'); const big = E.familyCurve(60, 2 * Math.PI / 120, 800); near(Math.hypot(big.x[800], big.y[800]), 0, 5e-3, 'k = 60: one turn is nearly a closed circle'); }
// 10 self-crossing: none before the figure-eight, one after
{ const kf = E.figureEightModulus(); ok(E.column(kf - 0.02).crossing === null, 'column just before the figure-eight does not cross itself'); ok(E.column(kf + 0.02).crossing !== null, 'column past the figure-eight crosses itself'); ok(E.column(kf + 0.02).endGap < 0, 'past the figure-eight the ends have swapped sides (gap < 0)'); }
// 11 clamped-pinned strip: buckles at P = 20.19 (tan sqrt P = sqrt P), and the solution really lands on the target with zero end moment
{ const s = E.solveStrip(0.995, 1e-4); ok(s.ok, 'strip solver converges near straight'); near(s.force, 20.19, 0.35, 'clamped-pinned buckling load 20.19 (tan x = x at x = 4.4934)');
  const t = E.solveStrip(0.8, 0.3); ok(t.ok, 'strip to (0.8, 0.3) converges'); const c = E.integrate(t.px, t.py, 0, t.om0, 1, 4000); near(c.x[4000], 0.8, 1e-6, 'strip x end checked on a 4000-step run'); near(c.y[4000], 0.3, 1e-6, 'strip y end checked on a 4000-step run'); near(c.om[4000], 0, 1e-4, 'free end carries no moment'); }
// 12 unreachable target and straight rod
{ ok(!E.solveStrip(0.8, 0.7).ok, 'a target farther than the rod is long is refused'); near(E.solveStrip(1, 0).energy, 0, 1e-15, 'straight rod stores no bending energy');
  ok(E.solveStrip(0.7, 0.2).energy > E.solveStrip(0.9, 0.2).energy, 'pushing the end in further stores more bending energy'); }
console.log(`${n} elastica checks passed`);
