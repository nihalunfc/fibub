// Checks for src/lib/sci/delay-equations.ts (node tests/eqviz2/delay-equations.mjs)
import assert from 'node:assert/strict';
import * as D from '../../src/lib/sci/delay-equations.ts';
import { lambertW } from '../../src/lib/sci/special-functions.ts';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${m}: got ${a}, want ${b}`);

const lin = (a, tau, T, m, phi = 1) => D.solveDDE({ dim: 1, f: (t, y, yd, o) => { o[0] = -a * yd[0]; }, tau, hist: () => [phi], T, m });
// 1. Method of steps by hand: y' = -y(t-1), y = 1 on [-1, 0]: y(1) = 0, y(2) = -1/2, y(3) = -1/6
{ const s = lin(1, 1, 3, 100); const at = (x) => s.y[0][Math.round(x / s.h)]; near(at(1), 0, 1e-8, 'y(1)'); near(at(2), -0.5, 1e-7, 'y(2)'); near(at(3), -1 / 6, 1e-7, 'y(3)'); }
// 2. Piecewise exact formula on [1,2]: t^2/2 - 2t + 3/2
{ const s = lin(1, 1, 2, 50); let e = 0; for (let i = 50; i <= 100; i++) { const t = s.t[i]; e = Math.max(e, Math.abs(s.y[0][i] - (t * t / 2 - 2 * t + 1.5))); } ok(e < 1e-8, 'exact on [1,2], error ' + e); }
// 3. Convergence with a non-polynomial history cos(t): error against a very fine run falls by about 16 (RK4) each time m doubles
{ const run = (m) => D.solveDDE({ dim: 1, f: (t, y, yd, o) => { o[0] = -yd[0] + 0.5 * y[0]; }, tau: 1, hist: (t) => [Math.cos(t)], T: 3, m }); const ref = run(640).y[0][1920]; const e = (m) => Math.abs(run(m).y[0][3 * m] - ref); ok(e(10) / e(20) > 8 && e(20) / e(40) > 8 && e(40) < 1e-7, 'convergence ' + [e(10), e(20), e(40)]); }
// 4. Hopf threshold a tau = pi/2 for y' = -a y(t-tau): decay below, growth above (Lambert W roots)
{ const re = (a) => D.characteristicRoots(0, -a, 1)[0][0]; ok(re(1.5) < 0 && re(1.6) > 0, 'Hopf either side'); near(re(Math.PI / 2), 0, 1e-9, 'Hopf at pi/2'); near(Math.abs(D.characteristicRoots(0, -Math.PI / 2, 1)[0][1]), Math.PI / 2, 1e-9, 'frequency at the Hopf point is pi/2'); }
// 5. Simulation agrees with the root: growth rate of y' = -2 y(t-1) is Re lambda of the leading root
{ const s = lin(2, 1, 40, 50); const lam = D.characteristicRoots(0, -2, 1)[0][0]; const N = s.t.length; const pk = D.extrema(s.y[0], Math.floor(N * 0.5)).max; ok(pk.length > 3, 'oscillates'); const rate = Math.log(pk[pk.length - 1] / pk[pk.length - 2]) / (D.cycleInfo(s.t, s.y[0], Math.floor(N * 0.5)).period); near(rate, lam, 0.03, 'measured growth rate vs Lambert W'); }
// 6. Lambert W: real values, and complex branch -1
near(D.lambertWk([1, 0], 0)[0], 0.5671432904097838, 1e-12, 'W0(1)'); near(D.lambertWk([-0.1, 0], -1)[0], -3.577152063957297, 1e-10, 'W-1(-0.1)'); near(D.lambertWk([-0.1, 0], 0)[0], lambertW(-0.1, 0), 1e-12, 'W0 agrees with the real implementation');
// 7. Mackey-Glass equilibrium y* = 1 for beta=0.2, gamma=0.1, n=10, and a short delay settles to it
near(D.mackeyGlassEquilibrium(0.2, 0.1, 10), 1, 1e-12, 'MG equilibrium');
const mg = (tau, T, y0 = 1.2, pert = 0) => { const g = D.mackeyGlass(0.2, 0.1, 10); return D.solveDDE({ dim: 1, f: (t, y, yd, o) => { o[0] = g(y[0], yd[0]); }, tau, hist: (t) => [y0 + pert * Math.sin(t)], T, m: Math.max(10, Math.round(tau * 4)) }); };
{ const s = mg(2, 400); near(s.y[0][s.y[0].length - 1], 1, 1e-4, 'MG tau=2 settles at 1'); }
// 8. Mackey-Glass tau = 17 is chaotic: bounded in the known range, peaks vary, and a 1e-5 change in the history grows
{ const a = mg(17, 3000), c = D.cycleInfo(a.t, a.y[0], Math.floor(a.t.length / 3)); const mx = Math.max(...a.y[0].slice(1000)), mn = Math.min(...a.y[0].slice(1000)); ok(mx < 1.7 && mn > 0.2 && mx > 1.1 && mn < 0.7, `MG range ${mn}..${mx}`); ok(c.spread > 0.05, 'peak heights vary (chaos), spread ' + c.spread);
  const b = mg(17, 3000, 1.2, 1e-5); let dev = 0; for (let i = a.y[0].length - 2000; i < a.y[0].length; i++) dev = Math.max(dev, Math.abs(a.y[0][i] - b.y[0][i])); ok(dev > 0.1, 'sensitive dependence: divergence ' + dev); }
// 9. Mackey-Glass tau = 10 is a clean limit cycle (peaks equal)
{ const a = mg(10, 1500), c = D.cycleInfo(a.t, a.y[0], Math.floor(a.t.length / 2)); ok(c.spread < 0.01 && c.period > 25 && c.period < 40, `MG tau=10 cycle period ${c.period}, spread ${c.spread}`); }
// 10. Hutchinson y' = r y (1 - y(t - tau)): equilibrium 1 is stable for r tau < pi/2 and a cycle appears above
{ const hut = (r, tau) => D.solveDDE({ dim: 1, f: (t, y, yd, o) => { o[0] = r * y[0] * (1 - yd[0]); }, tau, hist: () => [0.5], T: 300, m: 40 }); const lo = hut(0.5, 2), hi = hut(1.0, 2); const amp = (s) => { const v = Array.from(s.y[0]).slice(Math.floor(s.y[0].length * 0.7)); return Math.max(...v) - Math.min(...v); }; ok(amp(lo) < 1e-4 && amp(hi) > 0.5, `Hutchinson amplitudes ${amp(lo)}, ${amp(hi)}`); }
// 11. Blow-up is caught: y' = y(t-1)^2 grows beyond any limit (double exponential)
ok(D.solveDDE({ dim: 1, f: (t, y, yd, o) => { o[0] = yd[0] * yd[0]; }, tau: 1, hist: () => [2], T: 30, m: 20 }).blewUp, 'super-exponential growth flagged');
// 12. Order-of-delay: with tau -> 0 the solution of y' = -a y(t-tau) approaches e^(-a t)
{ const s = lin(1, 0.001, 2, 2); near(s.y[0][s.y[0].length - 1], Math.exp(-2), 3e-3, 'tau -> 0 limit'); }
console.log(`delay-equations: ${n} checks passed`);
