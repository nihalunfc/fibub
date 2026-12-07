// Checks for src/lib/sci/sde-simulator.ts (node tests/eqviz2/sde-simulator.mjs)
import assert from 'node:assert/strict';
import * as S from '../../src/lib/sci/sde-simulator.ts';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol * Math.max(1e-12, Math.abs(b)), `${m}: got ${a}, want ${b}`);

// 1. Brownian motion with drift: mean x0 + mu t, variance sigma^2 t
{ const s = S.simulate(() => 0.5, () => 2, 1, 4, 400, 20000, 'em', 1, 4), mv = S.meanVar(s.X[4]), ex = S.bmMoments(1, 0.5, 2, 4); near(mv.mean, ex.mean, 0.03, 'BM mean'); near(mv.variance, ex.variance, 0.04, 'BM variance'); }
// 2. Ornstein-Uhlenbeck mean and variance at t = 2
{ const th = 1.5, mu = 2, sg = 0.8, s = S.simulate((t, x) => th * (mu - x), () => sg, 0, 2, 400, 20000, 'em', 2, 4), mv = S.meanVar(s.X[4]), ex = S.ouMoments(0, th, mu, sg, 2); near(mv.mean, ex.mean, 0.02, 'OU mean'); near(mv.variance, ex.variance, 0.05, 'OU variance'); near(ex.variance, (sg * sg) / (2 * th) * (1 - Math.exp(-6)), 1e-12, 'OU closed form'); }
// 3. Geometric Brownian motion: E X_t = x0 e^(mu t) and Var X_t = x0^2 e^(2 mu t)(e^(sigma^2 t) - 1) (Milstein)
{ const mu = 0.1, sg = 0.4, s = S.simulate((t, x) => mu * x, (t, x) => sg * x, 100, 1, 200, 40000, 'milstein', 3, 2), mv = S.meanVar(s.X[2]), ex = S.gbmMoments(100, mu, sg, 1); near(mv.mean, ex.mean, 0.01, 'GBM mean'); near(mv.variance, ex.variance, 0.06, 'GBM variance'); }
// 4. CIR moments
{ const k = 2, th = 1, sg = 0.5, s = S.simulate((t, x) => k * (th - x), (t, x) => sg * Math.sqrt(Math.max(x, 0)), 0.2, 1.5, 600, 20000, 'em', 4, 2), mv = S.meanVar(s.X[2]), ex = S.cirMoments(0.2, k, th, sg, 1.5); near(mv.mean, ex.mean, 0.02, 'CIR mean'); near(mv.variance, ex.variance, 0.08, 'CIR variance'); }
// 5. Fokker-Planck for OU: mass conserved to 1e-12, mean and variance match the exact values and the Gaussian shape
{ const th = 1, mu = 0, sg = 1, fp = S.fokkerPlanck((t, x) => th * (mu - x), () => sg, 2, 0.05, -6, 6, 400, 1.5, 3), last = fp.p[3], mm = S.densityMoments(fp.x, last), ex = S.ouMoments(2, th, mu, sg, 1.5);
  ok(fp.mass.every((m) => Math.abs(m - 1) < 1e-12), 'FP mass conserved'); near(mm.mean, ex.mean, 0.02, 'FP mean'); near(mm.variance, ex.variance + 0.05 * 0.05 * Math.exp(-3), 0.03, 'FP variance (includes the starting width)');
  let e = 0; for (let i = 0; i < fp.x.length; i++) e = Math.max(e, Math.abs(last[i] - S.normalPdf(fp.x[i], mm.mean, mm.variance))); ok(e < 0.01, 'FP density is Gaussian, error ' + e); }
// 6. Fokker-Planck for GBM (multiplicative noise): mean grows like e^(mu t)
{ const mu = 0.2, sg = 0.3, fp = S.fokkerPlanck((t, x) => mu * x, (t, x) => sg * x, 1, 0.03, 0.01, 6, 600, 2, 2), mm = S.densityMoments(fp.x, fp.p[2]); near(mm.mean, Math.exp(0.4), 0.02, 'FP GBM mean'); ok(Math.abs(mm.mass - 1) < 1e-12, 'FP GBM mass'); }
// 7. Strong convergence orders: Euler about 0.5, Milstein about 1
{ const r = S.strongConvergence(0.05, 0.6, 1, 1, [4, 8, 16, 32, 64], 4000, 5); ok(r.emOrder > 0.4 && r.emOrder < 0.7, 'Euler strong order ' + r.emOrder); ok(r.milOrder > 0.85 && r.milOrder < 1.25, 'Milstein strong order ' + r.milOrder); ok(r.mil[4] < r.em[4], 'Milstein is more accurate'); }
// 8. Same seed gives the same paths, different seed differs
{ const f = (sd) => S.simulate(() => 0, () => 1, 0, 1, 50, 5, 'em', sd, 5).X[5][0]; ok(f(9) === f(9) && f(9) !== f(10), 'seeded and repeatable'); }
// 9. Broken: Euler on dX = -x^3 dt with a big step explodes, a small step is fine
{ const a = (t, x) => -x * x * x, big = S.simulate(a, () => 0, 3, 5, 5, 20, 'em', 1, 5), small = S.simulate(a, () => 0, 3, 5, 5000, 20, 'em', 1, 5); ok(big.blown + big.invalid === 20, 'Euler explodes at large step'); ok(small.blown + small.invalid === 0 && Math.abs(small.X[5][0]) < 0.5, 'small step is stable'); }
// 10. Broken: CIR with the Feller condition violated (2 k theta < sigma^2): Euler without a floor makes invalid values
{ const r = S.simulate((t, x) => 0.5 * (0.1 - x), (t, x) => 1.2 * Math.sqrt(x), 0.1, 5, 250, 2000, 'em', 6, 5); ok(r.invalid > 0, 'CIR Euler produces negative values and NaN, invalid = ' + r.invalid); }
console.log(`sde-simulator: ${n} checks passed`);
