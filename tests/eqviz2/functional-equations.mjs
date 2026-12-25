// Checks for src/lib/sci/functional-equations.ts: Cauchy/Hamel, half iterates, Gamma, Takagi, Cantor.
import assert from 'node:assert/strict';
import * as F from '../../src/lib/sci/functional-equations.ts';
import { gamma } from '../../src/lib/sci/special-functions.ts';
const near = (a, b, tol, m) => assert.ok(Math.abs(a - b) <= tol, `${m}: ${a} vs ${b}`);
let n = 0; const ok = (m) => { n++; console.log('ok', m); };
// 1 Hamel-type additive function is additive on Q + Q sqrt2 and f(1) = 1
const f = F.hamel(2.5); near(f(1, 0), 1, 0, 'f1'); near(f(0, 1), 2.5, 0, 'fs2');
for (const [a, b, c, d] of [[0.5, 1 / 3, -2, 0.25], [3, -1, 1 / 7, 2]]) near(f(a + c, b + d), f(a, b) + f(c, d), 1e-12, 'additive');
ok('additive on Q + Q*sqrt2, f(1) = 1, f(sqrt2) = c');
// 2 c2 = sqrt2 gives the straight line y = x; any other c2 does not
let P = F.hamelPoints(Math.SQRT2, 6, 3); P.x.forEach((x, i) => near(P.y[i], x, 1e-12, 'line')); ok('f(sqrt2) = sqrt2 f(1) gives the line y = x');
P = F.hamelPoints(2.5, 6, 3); const dev = Math.max(...P.x.map((x, i) => Math.abs(P.y[i] - x))); assert.ok(dev > 1); ok('any other f(sqrt2) leaves the line');
// 3 the wild solution is unbounded near 0: find x tiny with large f(x)
let best = 0; for (let b = 1; b < 2000; b++) { const a = -Math.round(b * Math.SQRT2), x = a + b * Math.SQRT2; if (Math.abs(x) < 0.002) best = Math.max(best, Math.abs(f(a, b))); } assert.ok(best > 100); ok('dense graph: tiny x with |f(x)| > 100 exists');
// 4 half iterate of g(x) = x/2 + 1: p = 2, lambda 1/2, f(x) = 2 + (x - 2)/sqrt2
const g1 = (x) => x / 2 + 1, it1 = F.makeIterator(g1, 2); assert.equal(it1.kind, 'attracting'); near(it1.lambda, 0.5, 1e-8, 'lambda');
near(it1.iter(5, 0.5), 2 + 3 / Math.SQRT2, 1e-6, 'half'); near(it1.iter(5, 1), g1(5), 1e-6, 't=1'); near(it1.iter(5, 0), 5, 1e-6, 't=0'); ok('affine map half-iterate 2 + (x-2)/sqrt2, and t = 0, 1 give identity and g');
// 5 nonlinear: g(x) = 1.5 x (1-x) at p = 1/3 (lambda 0.5): f(f(x)) = g(x)
const g2 = (x) => 1.5 * x * (1 - x), it2 = F.makeIterator(g2, 1 / 3); near(it2.lambda, 0.5, 1e-6, 'l2');
for (const x of [0.1, 0.25, 0.5, 0.7]) near(it2.iter(it2.iter(x, 0.5), 0.5), g2(x), 2e-6, 'ff=g'); ok('half iterate of the logistic map: f(f(x)) = g(x) to 2e-6');
// 6 semigroup property g^(1/3) o g^(2/3) = g and the Schroeder equation
near(it2.iter(it2.iter(0.3, 2 / 3), 1 / 3), g2(0.3), 5e-6, 'semigroup'); near(it2.schroeder(g2(0.3)), 0.5 * it2.schroeder(0.3), 1e-6, 'schroeder'); ok('semigroup g^(1/3) after g^(2/3) = g; Schroeder equation phi(g(x)) = lambda phi(x)');
// 7 repelling fixed point 0 of 1.5x(1-x): lambda 1.5
const it3 = F.makeIterator(g2, 0); assert.equal(it3.kind, 'repelling'); near(it3.iter(it3.iter(0.1, 0.5), 0.5), g2(0.1), 2e-6, 'rep'); ok('repelling fixed point (lambda 1.5) also gives a half iterate');
// 8 classification of the broken cases
const c = F.fixedPoints(Math.cos, 0, 1)[0]; near(c.p, 0.7390851332151607, 1e-9, 'dottie'); near(c.lambda, -Math.sin(c.p), 1e-6, 'cos lambda'); assert.equal(F.makeIterator(Math.cos, c.p).kind, 'negative');
assert.equal(F.makeIterator(Math.sin, 0).kind, 'parabolic'); assert.equal(F.makeIterator((x) => x * x, 0).kind, 'superattracting'); assert.equal(F.makeIterator((x) => -x, 0).kind, 'negative'); ok('cos (Dottie number 0.739085, lambda < 0), sin (lambda = 1), x^2 (lambda = 0) and -x are flagged');
// 9 Gamma: alternative solution satisfies the same equation but is not log-convex
const alt = (x) => F.gammaAlt(x, 0.3); near(alt(1), 1, 1e-12, 'f1'); for (const x of [0.5, 1.3, 2.7]) near(alt(x + 1), x * alt(x), 1e-9, 'f(x+1) = x f(x)');
assert.ok(F.minLogSecondDiff(gamma, 0.5, 6) > 0); assert.ok(F.minLogSecondDiff((x) => F.gammaAlt(x, 0.3), 0.5, 6) < 0); ok('Gamma is log-convex (Bohr-Mollerup); Gamma(1 + 0.3 sin 2 pi x) solves the same equation but is not');
// 10 Takagi: T(1/3) = 2/3 (maximum), T(1/2) = 1/2, T(1/4) = 1/2 and T(x) = dist + T(2x)/2
near(F.takagi(1 / 3), 2 / 3, 1e-12, 'T13'); near(F.takagi(0.5), 0.5, 1e-12, 'T12'); near(F.takagi(0.25), 0.5, 1e-12, 'T14'); near(F.takagi(0.123), 0.123 + F.takagi(0.246) / 2, 1e-9, 'T eq'); ok('Takagi function values and its functional equation');
// 11 Cantor: c(1/3) = 1/2, c(1/4) = 1/3, c(1/2) = 1/2, c(0.9) check by the equation, c(1) = 1
near(F.cantor(1 / 4), 1 / 3, 1e-12, 'c14'); near(F.cantor(0.5), 0.5, 1e-12, 'c12'); near(F.cantor(1), 1, 0, 'c1'); near(F.cantor(0.9), 0.5 + F.cantor(0.7) / 2, 1e-9, 'ceq'); near(F.cantor(0.2), F.cantor(0.6) / 2, 1e-9, 'ceq2'); ok('Cantor function values and its self-similarity');
console.log(`functional-equations: ${n} checks passed`);
