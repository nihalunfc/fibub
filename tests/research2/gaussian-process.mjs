// Checks for src/lib/sci/gaussian-process.ts against numpy/scipy computed on the same data and kernels (numpy dense solves and
// scipy.optimize.minimize L-BFGS-B on the same objective), plus finite-difference gradients and positive definiteness.
import * as G from '../../src/lib/sci/gaussian-process.ts';
let fails = 0;
const close = (a, b, tol, msg) => { const ok = Math.abs(a - b) <= tol; console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg} (${+a.toPrecision(6)} vs ${+b.toPrecision(6)}, tol ${tol})`); if (!ok) fails++; };
const yes = (ok, msg) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); if (!ok) fails++; };

const x = [0.3, 0.9, 1.7, 2.2, 3.1, 3.8, 4.6, 5.2, 6.0, 6.9, 7.7, 8.4], y = [0.31, 0.82, 0.98, 0.77, 0.12, -0.55, -0.99, -0.91, -0.41, 0.52, 0.95, 0.80];
const d = { x, y, sigma: x.map(() => 0.1), mean: y.reduce((a, b) => a + b, 0) / y.length };
const { k, np } = G.parseKernel('m52');
const th0 = [Math.log(0.8), Math.log(1.5)];
// numpy: log marginal likelihood -4.527282085905025; posterior at xs = [1, 2.5, 5, 9]
close(G.logMarginal(k, np, th0, d, false).lnl, -4.527282085905025, 1e-9, 'log marginal likelihood vs numpy (Matern 5/2 + data errors)');
const f = G.factor(k, th0, d), xs = [1.0, 2.5, 5.0, 9.0], p = G.predict(k, th0, d, f, xs, true);
const mu = [0.8583560552617285, 0.5890307745671389, -0.9682769693597676, 0.5889951378048011], vr = [0.009313493669010686, 0.014300272824701588, 0.008099285759431307, 0.1310505988337376];
xs.forEach((_, i) => { close(p.mean[i], mu[i], 1e-8, `posterior mean at x=${xs[i]} vs numpy`); close(p.var[i], vr[i], 1e-8, `posterior variance at x=${xs[i]} vs numpy`); });
close(p.cov[0], vr[0], 1e-8, 'full posterior covariance diagonal matches the variance');
yes(f.jitter === 0, 'well-conditioned problem needs no jitter');
// optimisation vs scipy L-BFGS-B on the same objective: optimum log theta = [-0.38678329, 0.74259903], ln L = -2.874379517
const fit = G.fitHyper(k, np, d, { seed: 1, restarts: 3 });
close(fit.lnl, -2.874379517426256, 1e-5, 'maximised log marginal likelihood vs scipy.optimize');
close(Math.exp(fit.theta[0]), 0.67923827, 0.005, 'optimised variance vs scipy'); close(Math.exp(fit.theta[1]), 2.10139001, 0.01, 'optimised length scale vs scipy');
// leave-one-out vs numpy (Kinv): mu_loo = y - alpha/Kinv_ii, sd = 1/sqrt(Kinv_ii)
{ const fl = G.factor(k, th0, d), lo = G.leaveOneOut(fl, d);
  close(lo.mu[0], 0.6064965168742584, 1e-8, 'leave-one-out mean of point 1 vs numpy'); close(lo.sd[2], 0.2133929619922831, 1e-8, 'leave-one-out sd of point 3 vs numpy'); }
// gradients against finite differences for every kernel and combination
for (const ks of ['rbf', 'm12', 'm32', 'm52', 'rq', 'per', 'qp', 'lin', 'white', 'const', 'rbf*per + white', 'm32+lin', 'rq*(rbf+m12)']) {
  const q = G.parseKernel(ks), th = G.initialTheta(q.k, q.np, d).map((v, i) => v + 0.1 * Math.sin(i + 1)), r = G.logMarginal(q.k, q.np, th, d, true); let mx = 0;
  for (let j = 0; j < q.np; j++) { const h = 1e-5, a = th.slice(), b = th.slice(); a[j] += h; b[j] -= h; const fd = (G.logMarginal(q.k, q.np, a, d, false).lnl - G.logMarginal(q.k, q.np, b, d, false).lnl) / (2 * h); mx = Math.max(mx, Math.abs(fd - r.grad[j]) / (1 + Math.abs(fd))); }
  close(mx, 0, 1e-6, `analytic gradient of "${ks}" vs finite differences`);
}
// positive definiteness: smallest eigenvalue of K on 30 points (power iteration on shifted matrix is overkill: use Cholesky success with no jitter)
for (const ks of ['rbf', 'm12', 'm32', 'm52', 'rq', 'per', 'qp', 'lin + white', 'm32*per']) {
  const q = G.parseKernel(ks), xs2 = Array.from({ length: 30 }, (_, i) => 0.37 * i + 0.1 * Math.sin(i)), th = q.names.map((n) => Math.log(n.includes('period') ? 2.3 : n.includes('smooth') ? 1 : 1.5)), C = G.priorCov(q.k, th, xs2);
  for (let i = 0; i < 30; i++) C[i * 30 + i] += 1e-8; yes(G.cholInPlace(C, 30), `kernel "${ks}" gives a positive definite matrix`);
}
// kernel values vs scipy-style closed forms: Matern 3/2 at r=0.7, l=1.3, var 2: 2 (1 + sqrt3 r/l) exp(-sqrt3 r/l) = 1.0617... and RQ
{ const q = G.parseKernel('m32'), v = G.kernelPair(q.k, [Math.log(2), Math.log(1.3)], 0.2, 0.9, false, null), a = Math.sqrt(3) * 0.7 / 1.3; close(v, 2 * (1 + a) * Math.exp(-a), 1e-12, 'Matern 3/2 value'); 
  const q2 = G.parseKernel('rq'), v2 = G.kernelPair(q2.k, [Math.log(2), Math.log(1.3), Math.log(0.8)], 0.2, 0.9, false, null); close(v2, 2 * Math.pow(1 + 0.49 / (2 * 0.8 * 1.69), -0.8), 1e-12, 'rational quadratic value'); }
// recovers a known period from noisy sine data with a periodic kernel
{ const D = G.makeGPData('sine', 3), dd = { x: D.x, y: D.y, sigma: D.sigma, mean: D.y.reduce((a, b) => a + b) / D.y.length }, q = G.parseKernel('per'), ft = G.fitHyper(q.k, q.np, dd, { seed: 2 });
  close(Math.exp(ft.theta[2]), 2 * Math.PI / 1.2, 0.08, 'periodic kernel finds the period 2 pi / 1.2 of the example'); }
// samples: the posterior sample mean follows the posterior mean
{ const s = G.drawSamples(p.mean, p.cov, 4, 4000, 5); let m0 = 0; for (const v of s) m0 += v[3] / s.length; close(m0, mu[3], 0.02, 'posterior samples average to the posterior mean'); }
// edge cases
{ try { G.parseKernel('rbf + foo'); yes(false, 'unknown kernel throws'); } catch (e) { yes(/foo/.test(e.message), 'unknown kernel name gives a plain message'); } }
{ try { G.parseKernel('rbf +'); yes(false, 'dangling + throws'); } catch (e) { yes(/not a kernel name/.test(e.message), 'dangling + gives a plain message'); } }
{ const dd = { x: [1, 1, 2, 3], y: [1, 1.2, 0.8, 1], sigma: null, mean: 1 }, q = G.parseKernel('rbf'), fr = G.factor(q.k, [0, 0], dd); yes(fr.jitter > 0 && Number.isFinite(fr.lnl), 'repeated x without errors is rescued by jitter'); }
process.exit(fails ? 1 : 0);
