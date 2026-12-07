// Checks for src/lib/sci/integral-equations.ts (node tests/eqviz2/integral-equations.mjs)
import assert from 'node:assert/strict';
import * as I from '../../src/lib/sci/integral-equations.ts';
import { gamma } from '../../src/lib/sci/special-functions.ts';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol * Math.max(1e-12, Math.abs(b)), `${m}: got ${a}, want ${b}`);

// 1. Gauss-Legendre integrates polynomials exactly: int_0^2 x^7 = 2^8/8 = 32, and weights sum to the interval
{ const g = I.gaussLegendre(6, 0, 2); near(g.x.reduce((s, x, i) => s + g.w[i] * x ** 7, 0), 32, 1e-13, 'GL x^7'); near(g.w.reduce((a, b) => a + b, 0), 2, 1e-14, 'GL weights'); }
// 2. Volterra y = 1 + int_0^x y dt has the solution e^x (trapezoid, order 2)
{ const e = (m) => { const s = I.volterra2(() => 1, () => 1, 1, 2, m); return Math.abs(s.y[m] - Math.exp(2)); }; ok(e(200) < 2e-4 && e(100) / e(200) > 3.5, 'Volterra e^x errors ' + [e(100), e(200)]); }
// 3. Volterra y = x - int_0^x (x-t) y dt has the solution sin x
{ const s = I.volterra2((x, t) => x - t, (x) => x, -1, 3, 300); let e = 0; s.x.forEach((x, i) => (e = Math.max(e, Math.abs(s.y[i] - Math.sin(x))))); ok(e < 2e-4, 'Volterra sin x, error ' + e); }
// 4. Picard iterates of y = 1 + int y are the Taylor polynomials: pass k at x = 1 is sum_{j<=k} 1/j!, and the change shrinks like 1/k!
{ const p = I.picard(() => 1, () => 1, 1, 1, 400, 8); const last = p.iterates[8][400]; let tay = 0, f = 1; for (let j = 0; j <= 8; j++) { tay += 1 / f; f *= j + 1; } near(last, tay, 1e-4, 'Picard = Taylor'); ok(p.change[7] < p.change[3] / 100, 'Picard change decays factorially'); }
// 5. Fredholm y = x + lam int_0^1 x t y dt has y = 3x/(3 - lam)
{ const s = I.fredholm2((x, t) => x * t, (x) => x, 1, 0, 1, 8); near(s.at(0.7), (3 * 0.7) / 2, 1e-12, 'Fredholm lam=1 (Nystrom, 8 nodes)'); const s2 = I.fredholm2((x, t) => x * t, (x) => x, -2, 0, 1, 8); near(s2.at(0.5), (3 * 0.5) / 5, 1e-12, 'Fredholm lam=-2'); }
// 6. K = min(x,t): y = cos(sqrt(lam)(1-x))/cos(sqrt(lam)), first characteristic value (pi/2)^2 gives a singular system
{ const lam = 1.3, s = I.fredholm2((x, t) => Math.min(x, t), () => 1, lam, 0, 1, 40); near(s.at(0.3), Math.cos(Math.sqrt(lam) * 0.7) / Math.cos(Math.sqrt(lam)), 2e-4, 'min kernel solution'); }
{ const sp = I.kernelSpectrum((x, t) => Math.min(x, t), 0, 1, 80); near(sp.lambda[0], (Math.PI / 2) ** 2, 2e-3, 'first characteristic value (pi/2)^2'); near(sp.lambda[1], (3 * Math.PI / 2) ** 2, 4e-3, 'second characteristic value (3pi/2)^2'); }
{ const s = I.fredholm2((x, t) => x * t, (x) => x, 3, 0, 1, 8); ok(s.singular || s.minPivot < 1e-10, 'lam = 3 is an eigenvalue: system singular'); near(I.kernelSpectrum((x, t) => x * t, 0, 1, 12).lambda[0], 3, 1e-10, 'K = xt has characteristic value 3'); near(I.kernelSpectrum((x, t) => Math.sin(x) * Math.sin(t), 0, Math.PI, 12).lambda[0], 2 / Math.PI, 1e-10, 'K = sin x sin t: 2/pi'); }
// 7. Neumann series converges for lam = 1 (ratio 1/3 per pass) and diverges for lam = 4 although the equation has a solution
{ const a = I.neumann((x, t) => x * t, (x) => x, 1, 0, 1, 10, 30), b = I.neumann((x, t) => x * t, (x) => x, 4, 0, 1, 10, 12); ok(a.change[29] < 1e-10 && Math.abs(a.change[10] / a.change[9] - 1 / 3) < 1e-6, 'Neumann ratio 1/3'); ok(b.change[11] / b.change[5] > 5 && Math.abs(b.change[11] / b.change[10] - 4 / 3) < 1e-6, 'Neumann diverges beyond |lam| = 3'); near(I.fredholm2((x, t) => x * t, (x) => x, 4, 0, 1, 10).at(1), -3, 1e-12, 'but the direct solve gives -3x'); }
// 8. First kind: with no noise the naive solve works on a mild kernel, with 1e-4 noise it explodes and Tikhonov recovers
{ const K = (x, t) => Math.exp(-((x - t) ** 2) / (2 * 0.05 ** 2)), yt = (t) => Math.sin(Math.PI * t) + 0.5 * Math.sin(3 * Math.PI * t);
  const clean = I.fredholm1(K, yt, 0, 1, 40, 0, 1), noisy = I.fredholm1(K, yt, 0, 1, 40, 1e-4, 1);
  const err = (y, s) => Math.sqrt(y.reduce((a, v, i) => a + (v - s.yTrue[i]) ** 2, 0) / y.length);
  ok(clean.cond > 1e12, 'condition number is huge: ' + clean.cond); ok(err(noisy.naive, noisy) > 100, 'naive solution explodes with noise: ' + err(noisy.naive, noisy)); const al = noisy.suggest(); ok(err(noisy.tikhonov(al), noisy) < 0.15, 'Tikhonov recovers: ' + err(noisy.tikhonov(al), noisy) + ' at alpha ' + al);
  ok(err(noisy.tsvd(8), noisy) < 0.2, 'truncated SVD recovers: ' + err(noisy.tsvd(8), noisy)); ok(noisy.sigma[0] > 0.1 && noisy.sigma[39] < 1e-6 && noisy.sigma[20] < 2e-3, 'singular values fall away');
  // discrepancy principle: the residual at the suggested alpha is near the noise level
  near(noisy.residual(noisy.tikhonov(al)), noisy.noiseNorm, 0.05, 'discrepancy principle'); }
// 9. Abel: y = x^q <-> g = B(q+1, 1/2) x^(q+1/2); constant y = 1 gives g = 2 sqrt(x)
{ const X = 1, N = 400, g = Float64Array.from({ length: N + 1 }, (_, i) => 2 * Math.sqrt((i * X) / N)); const r = I.abelSolve(g, X); ok(r.y.every((v) => Math.abs(v - 1) < 1e-12), 'Abel y = 1');
  const q = 1, B = gamma(q + 1) * gamma(0.5) / gamma(q + 1.5), g2 = Float64Array.from({ length: N + 1 }, (_, i) => B * Math.pow((i * X) / N, q + 0.5)); const r2 = I.abelSolve(g2, X); let e = 0; r2.x.forEach((x, j) => { if (x > 0.05) e = Math.max(e, Math.abs(r2.y[j] - x)); }); ok(e < 3e-3, 'Abel y = x, error ' + e);
  near(I.abelForward((t) => t, 0.5), B * Math.pow(0.5, 1.5), 1e-12, 'Abel forward of t'); }
// 10. Abel with 1e-3 noise amplifies the error (mild ill-posedness) and finer grids make it worse
{ const amp = (N) => { const X = 1, g = Float64Array.from({ length: N + 1 }, (_, i) => 2 * Math.sqrt((i * X) / N) + (i % 2 ? 1 : -1) * 1e-3), r = I.abelSolve(g, X); return Math.max(...r.y.map((v) => Math.abs(v - 1))); }; ok(amp(400) / amp(100) > 1.8 && amp(400) > 10e-3, 'noise amplification grows with resolution: ' + [amp(100), amp(400)]); }
console.log(`integral-equations: ${n} checks passed`);
