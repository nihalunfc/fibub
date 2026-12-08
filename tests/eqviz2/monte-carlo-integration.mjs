// Checks for src/lib/sci/monte-carlo-integration.ts (node tests/eqviz2/monte-carlo-integration.mjs)
import assert from 'node:assert/strict';
import * as M from '../../src/lib/sci/monte-carlo-integration.ts';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol, `${m}: got ${a}, want ${b}`);
const fn = (src, d = 1) => { const r = M.makeIntegrand(src, d); ok(!r.error, src + ' reads'); return r.f; };
const box = (...p) => ({ lo: p.filter((_, i) => i % 2 === 0), hi: p.filter((_, i) => i % 2 === 1) });

// 1. Halton radical inverses: base 2 gives 1/2, 1/4, 3/4, 1/8; base 3 gives 1/3, 2/3, 1/9
near(M.radical(1, 2), 0.5, 0, 'b2 n1'); near(M.radical(2, 2), 0.25, 0, 'b2 n2'); near(M.radical(3, 2), 0.75, 0, 'b2 n3'); near(M.radical(4, 2), 0.125, 0, 'b2 n4'); near(M.radical(1, 3), 1 / 3, 1e-15, 'b3 n1'); near(M.radical(2, 3), 2 / 3, 1e-15, 'b3 n2'); near(M.radical(3, 3), 1 / 9, 1e-15, 'b3 n3');
// 2. Sobol: dimension 1 is 0, 1/2, 3/4, 1/4, 3/8, 7/8, 5/8, 1/8; the first 2^m points of dimensions 1-2 put exactly one point in every elementary box of area 2^-m
{ const nx = M.sobolStream(1), o = new Float64Array(1), got = []; for (let i = 0; i < 8; i++) { nx(o); got.push(o[0]); } ok(JSON.stringify(got) === JSON.stringify([0, 0.5, 0.75, 0.25, 0.375, 0.875, 0.625, 0.125]), 'Sobol dim 1: ' + got);
  const nx2 = M.sobolStream(2), p = new Float64Array(2), pts = []; for (let i = 0; i < 16; i++) { nx2(p); pts.push([p[0], p[1]]); }
  for (let a = 0; a <= 4; a++) { const b = 4 - a, seen = new Set(); for (const [x, y] of pts) seen.add(Math.floor(x * 2 ** a) * 100 + Math.floor(y * 2 ** b)); ok(seen.size === 16, `Sobol (0,4,2)-net with ${2 ** a} x ${2 ** b} boxes`); }
  const nx3 = M.sobolStream(3), q = new Float64Array(3); for (let i = 0; i < 64; i++) { nx3(q); ok(q.every((v) => v >= 0 && v < 1), 'Sobol 3-D inside the unit cube'); } }
// 3. Volume of the unit ball: pi, 4pi/3, 8 pi^2/15 and V(20) = pi^10 / 10!
near(M.ballVolume(2), Math.PI, 1e-14, 'V2'); near(M.ballVolume(3), 4 * Math.PI / 3, 1e-14, 'V3'); near(M.ballVolume(5), 8 * Math.PI ** 2 / 15, 1e-13, 'V5'); near(M.ballVolume(20), Math.PI ** 10 / 3628800, 1e-14, 'V20 = 0.0258069'); near(M.ballVolume(20), 0.0258068, 1e-6, 'V20 value');
// 4. Reference integrals by tanh-sinh: int sin = 2, int e^-x^2 = 0.746824132812427, int x^-1/2 = 2, int x^-0.9 = 10; 1/x is flagged as diverging
{ near(M.reference(fn('sin(x)'), box(0, Math.PI)).value, 2, 1e-12, 'sin'); near(M.reference(fn('exp(-x^2)'), box(0, 1)).value, 0.746824132812427, 1e-12, 'gauss'); const s = M.reference(fn('1/sqrt(x)'), box(0, 1)); near(s.value, 2, 1e-9, '1/sqrt(x)'); ok(s.converged, '1/sqrt(x) converges'); near(M.reference(fn('x^-0.9'), box(0, 1)).value, 10, 1e-4, 'x^-0.9'); ok(!M.reference(fn('1/x'), box(0, 1)).converged, '1/x flagged as diverging'); }
// 5. Plain Monte Carlo lands within 4 standard errors, and the error bars shrink like 1/sqrt(N)
{ const f = fn('sin(x)'), b = box(0, Math.PI), a = M.plain(f, b, 100000, M.rng(1)), c = M.plain(f, b, 400000, M.rng(2)); near(a.est, 2, 4 * a.se, 'plain'); near(a.se / c.se, 2, 0.1, 'se ratio for 4x the points is about 2'); }
// 6. Stratified, antithetic, control variate, hit-or-miss and quasi-random all agree with e - 1 = 1.718281828 for the integral of e^x on [0,1]
{ const f = fn('exp(x)'), h = fn('x'), b = box(0, 1), E = Math.E - 1, p = M.plain(f, b, 10000, M.rng(3));
  const s = M.stratified(f, b, 10000, M.rng(4)), a = M.antithetic(f, b, 10000, M.rng(5)), c = M.controlVariate(f, h, 0.5, b, 10000, M.rng(6)), q = M.quasi(f, b, 8192, 'sobol', 7), hh = M.quasi(f, b, 8192, 'halton', 8), hm = M.hitMiss(f, b, 200000, M.rng(9));
  for (const [nm, e] of [['stratified', s], ['antithetic', a], ['control', c], ['sobol', q], ['halton', hh]]) near(e.est, E, Math.max(5 * e.se, 1e-9), nm); near(hm.est, E, 5 * hm.se, 'hit-or-miss');
  ok(p.se / s.se > 20, `stratified se ${s.se} vs plain ${p.se}`); ok(p.se / a.se > 4, `antithetic gain ${p.se / a.se}`); ok(p.se / c.se > 5, `control gain ${p.se / c.se}, beta ${c.beta}`); ok(c.rho > 0.99, 'e^x and x are almost perfectly correlated on [0,1]'); }
// 7. Antithetic gives nothing for a function symmetric about the centre: x(1-x) mirrors onto itself, so you pay for pairs and gain no accuracy
{ const f = fn('x*(1-x)'), b = box(0, 1), p = M.plain(f, b, 20000, M.rng(10)), a = M.antithetic(f, b, 20000, M.rng(11)); ok(a.se / p.se > 1.2, `antithetic is no better on x(1-x): ratio ${a.se / p.se}`); near(a.est, 1 / 6, 5 * a.se, 'x(1-x)'); }
// 8. Importance sampling: density exp(-x/2) for f = exp(-x/2) on [0,10] is perfect (zero variance, 2(1-e^-5)); density exp(-5x) is far worse than plain
{ const f = fn('exp(-x/2)'), exact = 2 * (1 - Math.exp(-5)), b = box(0, 10), good = M.makeDensity(fn('exp(-x/2)'), f, 0, 10), bad = M.makeDensity(fn('exp(-5*x)'), f, 0, 10); ok(!good.error && !bad.error, 'densities build');
  const eg = M.importance(f, good, 10000, M.rng(12)), eb = M.importance(f, bad, 10000, M.rng(13)), ep = M.plain(f, b, 10000, M.rng(14));
  near(eg.est, exact, 1e-4, 'good importance'); ok(eg.se < 1e-3, `good se ${eg.se}`); ok(eb.se > 3 * ep.se, `bad density se ${eb.se} vs plain ${ep.se}`);
  ok(M.makeDensity(fn('x-1'), f, 0, 2).error.includes('negative'), 'negative density rejected'); ok(M.makeDensity(fn('x'), fn('1'), 0, 1).error.includes('where f is not 0'), 'density zero where f is not'); }
// 9. Error scaling: plain MC slope near -1/2; Sobol on a smooth 2-D function falls much faster (near -1)
{ const f = fn('x*y*exp(x*y)', 2), b = box(0, 1, 0, 1), ex = 0.40037965162, r = M.errorScaling(f, b, ex, 12, 20, 3);
  const sp = M.slope(r.ns, r.plain), ss = M.slope(r.ns, r.sobol); ok(sp > -0.65 && sp < -0.35, `plain slope ${sp}`); ok(ss < -0.8, `Sobol slope ${ss}`); ok(r.sobol[r.sobol.length - 1] < r.plain[r.plain.length - 1] / 10, 'Sobol error at 4096 points is 10x below plain'); }
// 10. Error bars lie for infinite variance: 95% bars catch the truth about 95% of the time for a smooth f, but far less for x^-0.9 (true value 10)
{ const c1 = M.coverage(fn('sin(x)'), box(0, Math.PI), 2, 1000, 300, 1), c2 = M.coverage(fn('x^-0.9'), box(0, 1), 10, 1000, 300, 1); ok(c1 > 0.91 && c1 < 0.985, `smooth coverage ${c1}`); ok(c2 < 0.85, `x^-0.9 coverage ${c2}`); }
// 11. Broken: 1/x has no finite integral, and the plain MC estimate keeps climbing with N (about ln N)
{ const f = fn('1/x'), a = M.plain(f, box(0, 1), 1000, M.rng(1)), c = M.plain(f, box(0, 1), 1000000, M.rng(1)); ok(c.est > 2 * a.est, `1/x estimate grows with N: ${a.est} -> ${c.est}`); }
// 12. Hit-or-miss needs a ceiling; 1/sqrt(x) has none, so the ceiling is whatever the scan found (finite), and the answer is slightly low and noisy (true value 2)
{ const f = fn('1/sqrt(x)'), h = M.hitMiss(f, box(0, 1), 100000, M.rng(5)); ok(h.M < 2000 && h.M > 10 && h.se > 0.01 && h.est < 2 + 4 * h.se, `hit-or-miss with a ceiling of ${h.M.toFixed(0)} gives ${h.est} +- ${h.se}`); }
// 13. Ball grid by hand: d = 2, k = 2 -> 4; d = 3, k = 2 -> 8; d = 2, k = 4 -> 12 of 16 points -> 3; the DP (d >= 4) matches the direct count where both apply
{ near(M.ballGrid(2, 2).est, 4, 1e-12, 'grid 2d k2'); near(M.ballGrid(3, 2).est, 8, 1e-12, 'grid 3d k2'); near(M.ballGrid(2, 4).est, 3, 1e-12, 'grid 2d k4'); ok(M.ballGrid(2, 4).inside === 12, '12 inside'); near(M.ballGrid(4, 2).est, 16, 1e-12, 'grid 4d k2 (all 16 corners-of-half have r^2 = 1)');
  near(M.ballGrid(2, 200).est, Math.PI, 0.01, 'fine 2-D grid'); ok(M.ballGrid(20, 1).est === 2 ** 20, 'one point per axis says the ball fills the cube'); }
// 14. d = 20: hit-or-miss in the cube sees no hits with 100,000 points (chance of a hit is 2.5e-8), Gaussian importance gets the volume right
{ const h = M.ballHitMiss(20, 100000, M.rng(1)); ok(h.hits === 0 && h.est === 0, 'no hits in 20-D'); const g = M.ballGaussian(20, 100000, M.rng(2)); near(g.est / M.ballVolume(20), 1, 0.08, 'Gaussian importance in 20-D'); const h5 = M.ballHitMiss(5, 200000, M.rng(3)); near(h5.est, M.ballVolume(5), 5 * h5.se, '5-D hit-or-miss'); }
// 15. Typed formulas: friendly errors, indicator via sign, 2-D quarter circle gives pi/4
{ ok(M.makeIntegrand('x+q', 1).error.includes('"q"'), 'unknown name'); ok(M.makeIntegrand('x+y', 1).error.includes('"y"'), 'y is not a variable in 1-D'); ok(M.makeIntegrand('x+', 1).error, 'syntax'); const f = fn('max(0, sign(1-x^2-y^2))', 2), e = M.plain(f, box(0, 1, 0, 1), 400000, M.rng(1)); near(e.est, Math.PI / 4, 5 * e.se, 'quarter circle'); const st = M.stratified(f, box(0, 1, 0, 1), 40000, M.rng(2)); ok(st.cells === 141 ** 2 || st.cells > 10000, 'stratified cells'); near(st.est, Math.PI / 4, 5 * st.se, 'stratified quarter circle'); }
console.log(`monte-carlo-integration: ${n} checks passed`);
