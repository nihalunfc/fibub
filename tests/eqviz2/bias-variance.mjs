// Checks for src/lib/sci/bias-variance.ts (node tests/eqviz2/bias-variance.mjs)
import assert from 'node:assert/strict';
import * as B from '../../src/lib/sci/bias-variance.ts';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol, `${m}: got ${a}, want ${b}`);
const sine = B.TRUTHS[0].f, cubic = B.TRUTHS[1].f, runge = B.TRUTHS[4].f;
// 1. Legendre polynomials and least squares
near(B.legendre(0.5, 3)[2], -0.125, 1e-15, 'P2(0.5)'); near(B.legendre(0.5, 3)[3], -0.4375, 1e-15, 'P3(0.5)');
{ const A = [[1, 0], [1, 1], [1, 2], [1, 3]], c = B.lstsq(A, [1, 3, 5, 7]); near(c[0], 1, 1e-12, 'intercept'); near(c[1], 2, 1e-12, 'slope'); ok(B.lstsq([[1, 1], [1, 1], [1, 1]], [1, 2, 3]) === null, 'rank deficient gives null'); }
// 2. a polynomial fit with no noise reproduces a cubic exactly
{ const xs = Array.from({ length: 12 }, (_, i) => i / 11), p = B.fitPoly(xs, xs.map(cubic), 3); for (const x of [0, 0.3, 0.77, 1]) near(p(x), cubic(x), 1e-9, `cubic at ${x}`); }
// 3. the decomposition: expected test error = bias^2 + variance + sigma^2 (matches fresh noisy points)
for (const [model, c] of [['poly', 3], ['poly', 7], ['knn', 5], ['spline', 3]]) { const e = B.experiment(sine, model, c, 20, 0.3, 300, 11), d = B.decomposition(e), emp = B.empiricalTest(e, sine, 5, 200); ok(Math.abs(emp / d.test - 1) < 0.06, `${model} ${c}: formula ${d.test.toFixed(4)} vs measured ${emp.toFixed(4)}`); }
// 4. degree 0: the bias^2 is the variance of the truth (1/2 for sin 2 pi x) and the variance is about sigma^2 / n
{ const d = B.decomposition(B.experiment(sine, 'poly', 0, 20, 0.3, 500, 2)); near(d.bias2, 0.5, 0.03, 'degree 0 bias^2'); ok(Math.abs(d.variance / (0.09 / 20) - 1) < 0.25, `degree 0 variance ${d.variance}`); near(d.noise, 0.09, 1e-15, 'noise'); }
// 5. a cubic truth: degree 3 has no bias; the average variance of least squares is about sigma^2 p / n
{ const d = B.decomposition(B.experiment(cubic, 'poly', 3, 20, 0.3, 500, 3)); ok(d.bias2 < 1e-4 && Math.abs(d.bias2 - d.variance / 500) < 2e-5, `cubic fit has no bias beyond variance/M (${d.bias2})`); ok(Math.abs(d.variance / (0.09 * 4 / 20) - 1) < 0.3, `variance about sigma^2 p / n = ${0.09 * 4 / 20} (${d.variance})`); }
// 6. U-shaped test error against degree, falling bias and rising variance
{ const sw = B.sweep(sine, 'poly', [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], 20, 0.3, 150, 7), best = sw.reduce((a, b) => (b.test < a.test ? b : a)); ok(best.c >= 3 && best.c <= 7, `best degree ${best.c}`); ok(sw[0].test > 3 * best.test && sw[11].test > 2 * best.test, 'both ends are worse than the middle'); ok(sw[0].bias2 > sw[3].bias2 && sw[11].variance > sw[3].variance, 'bias falls, variance rises'); ok(sw.every((s, i) => i === 0 || s.train <= sw[i - 1].train + 0.01), 'training error never rises'); ok(sw[11].train < 0.5 * sw[11].test, 'training error far below test error at degree 11'); }
// 7. broken: degree n-1 interpolates; Runge swings with equally spaced points, not with Chebyshev points
{ const r = B.rng(3), tr = B.drawTraining(runge, 8, 0.1, r), p = B.fitPoly(tr.xs, tr.ys, 7); ok(tr.xs.reduce((s, x, i) => s + (p(x) - tr.ys[i]) ** 2, 0) / 8 < 1e-12, 'degree n-1 has zero training error'); ok(B.testErr(p, runge, 0.1) > 10 * 0.01, 'and a test error far above the noise'); const q = B.fitPoly(tr.xs, tr.ys, 15); for (const x of [0.1, 0.5, 0.9]) near(q(x), p(x), 1e-9, 'degrees above n-1 give the same interpolant');
  const eq = Array.from({ length: 11 }, (_, i) => i / 10), ch = Array.from({ length: 11 }, (_, i) => (1 - Math.cos((Math.PI * (2 * i + 1)) / 22)) / 2), worst = (xs) => { const f = B.fitPoly(xs, xs.map(runge), 10); return Math.max(...B.GRID.map((x) => Math.abs(f(x) - runge(x)))); };
  ok(worst(eq) > 1.5, `Runge: equally spaced degree 10 error ${worst(eq)}`); ok(worst(ch) < 0.3, `Chebyshev points tame it (${worst(ch)})`); }
// 8. ridge shrinks, lasso zeroes
{ const d = B.drawTraining(sine, 30, 0.2, B.rng(4)), rp = B.regPath(d.xs, d.ys, 12, 'ridge'), lp = B.regPath(d.xs, d.ys, 12, 'lasso'), norm = (c) => Math.sqrt(c.reduce((s, v) => s + v * v, 0));
  ok(rp.lambdas[0] > rp.lambdas[rp.lambdas.length - 1], 'paths run from large lambda to small'); ok(norm(rp.coefs[0]) < 0.05 && norm(rp.coefs[rp.coefs.length - 1]) > 50 * norm(rp.coefs[0]), 'ridge: coefficients shrink as lambda grows'); ok(rp.coefs.every((c, i) => i === 0 || norm(c) >= norm(rp.coefs[i - 1]) - 1e-9), 'ridge norm is monotone in lambda'); ok(rp.nonzero.every((v) => v === 12), 'ridge never makes a coefficient exactly 0');
  ok(lp.nonzero[0] === 0 && lp.nonzero[lp.nonzero.length - 1] >= 9, `lasso: from all zero (${lp.nonzero[0]}) to many (${lp.nonzero[lp.nonzero.length - 1]})`); ok(lp.nonzero.some((v) => v > 0 && v < 12), 'lasso has exact zeros in between'); }
{ const xs = Array.from({ length: 40 }, (_, i) => (i + 0.5) / 40), ys = xs.map((x) => 1 + 2 * B.legendre(2 * x - 1, 3)[3]), o = B.lassoCoefs(xs.map((x) => B.legendre(2 * x - 1, 8).slice(1)), ys, 0.01); const big = o.b.map(Math.abs).indexOf(Math.max(...o.b.map(Math.abs))); ok(big === 2 && Math.abs(o.b[2] - 2) < 0.3 && o.b.filter((v, j) => j !== 2 && Math.abs(v) > 0.2).length === 0, `lasso finds the single P3 term (${o.b.map((v) => v.toFixed(2)).join(' ')})`); }
// 9. cross-validation
{ const f = B.folds(20, 5, 1); ok([0, 1, 2, 3, 4].every((k) => f.filter((v) => v === k).length === 4), 'folds are balanced'); const d = B.drawTraining(sine, 40, 0.2, B.rng(9)), fo = B.folds(40, 5, 2), cv = (deg) => B.cvError(d.xs, d.ys, fo, 5, (x, y) => B.fitPoly(x, y, deg));
  ok(cv(0) > 2 * cv(4) && cv(3) < cv(1), `CV prefers a middle degree (${cv(0).toFixed(3)}, ${cv(1).toFixed(3)}, ${cv(3).toFixed(3)}, ${cv(4).toFixed(3)})`); const xs = Array.from({ length: 30 }, (_, i) => i / 29); ok(B.cvError(xs, xs.map(cubic), B.folds(30, 5, 1), 5, (x, y) => B.fitPoly(x, y, 3)) < 1e-12, 'CV error is 0 when the model is exactly right'); }
// 10. learning curves: training error rises, test error falls, both approach noise + bias^2
{ const lc = B.learningCurve(sine, 'poly', 3, [8, 20, 60, 200], 0.3, 150, 5); ok(lc[0].train < lc[3].train && lc[0].test > lc[3].test, `learning curve crosses: train ${lc[0].train.toFixed(3)} to ${lc[3].train.toFixed(3)}, test ${lc[0].test.toFixed(3)} to ${lc[3].test.toFixed(3)}`); ok(lc[3].test - lc[3].train < 0.02 && lc[3].test > 0.09 + 0.004, 'with many points train and test meet above the noise floor sigma^2 = 0.09'); }
// 11. double descent: error peaks near p = n and falls again for p >> n; interpolation drives training error to ~0
{ const ps = [4, 8, 12, 16, 18, 20, 22, 25, 40, 80, 200], dd = B.doubleDescent(sine, 20, 0.2, ps, 60, 1, 10), at = (p) => dd.find((o) => o.p === p); const peak = Math.max(...dd.map((o) => o.test)); ok(dd.find((o) => o.test === peak).p >= 16 && dd.find((o) => o.test === peak).p <= 25, `peak near p = n = 20 (at ${dd.find((o) => o.test === peak).p})`); ok(peak > 3 * at(8).test && peak > 3 * at(200).test, `peak ${peak.toFixed(2)} vs ${at(8).test.toFixed(2)} and ${at(200).test.toFixed(2)}`); ok(at(80).train < 1e-3 && at(200).train < 1e-3, 'past the threshold the training error is about 0'); ok(at(200).test < 0.25, `error comes back down (${at(200).test.toFixed(3)})`); }
// 12. choosing the model on the validation set gives an optimistic error
{ const s = B.selectionBias(sine, 20, 8, 0.3, 12, 400, 1); ok(s.optimistic < s.honest * 0.9, `optimistic ${s.optimistic.toFixed(4)} < honest ${s.honest.toFixed(4)}`); }
// 13. typed formulas
{ const t = B.typedTruth('sin(2*pi*x)'); near(t.f(0.25), 1, 1e-12, 'typed sine'); ok(B.typedTruth('x +').error, 'syntax error is reported'); ok(B.typedTruth('1/(x-0.5)').error, 'division by zero is reported'); }
console.log(`bias-variance: ${n} checks passed`);
