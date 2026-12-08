// Checks for src/lib/sci/exotic-algebra.ts: tropical roots/curves and p-adic numbers.
import assert from 'node:assert/strict';
import * as E from '../../src/lib/sci/exotic-algebra.ts';
import { polyRoots, cabs } from '../../src/lib/sci/transform-visualiser.ts';
const near = (a, b, tol, m) => assert.ok(Math.abs(a - b) <= tol, `${m}: ${a} vs ${b}`);
let n = 0; const ok = (m) => { n++; console.log('ok', m); };
// 1 tropical polynomial max(c_i + i x): hull corners, multiplicities add up to the degree
let r = E.tropRoots([0, 4, 3]); assert.deepEqual(r.roots.map((q) => [q.x, q.mult]), [[-4, 1], [1, 1]]); ok('corners of max(0, 4+x, 3+2x) are -4 and 1');
// 2 a middle coefficient below the hull is skipped: max(0, -5 + x, 2x): one double root at 0
r = E.tropRoots([0, -5, 0]); assert.deepEqual(r.roots.map((q) => [q.x, q.mult]), [[0, 2]]); assert.deepEqual(r.hull, [0, 2]); ok('a coefficient under the hull is ignored: double root');
// 3 fundamental theorem: sum of multiplicities = degree (from lowest to highest present term); missing terms allowed
r = E.tropRoots([1, null, null, -2]); assert.equal(r.roots.reduce((s, q) => s + q.mult, 0), 3); near(r.roots[0].x, 1, 1e-12, 'x'); ok('multiplicities add up to the degree, missing terms handled');
// 4 evaluation equals the value at a corner from both terms; min convention
near(E.tropEval([0, 4, 3], 1), 5, 0, 'eval'); near(E.tropEval([0, 4, 3], -4), 0, 0, 'eval2'); const mn = E.tropRoots([0, 4, 3], 'min'); near(mn.roots[0].x, -1.5, 1e-12, 'min'); assert.equal(mn.roots[0].mult, 2); ok('evaluation and the min-plus convention (corners flip sign)');
// 5 tropical roots are the log-sizes of ordinary roots: sum e^{K c_i} z^i
const K = 2, cz = [0, 4, 3].map((c) => Math.exp(K * c)); const zr = polyRoots([cz[2], cz[1], cz[0]]).map((z) => Math.log(cabs(z)) / K).sort((a, b) => a - b);
near(zr[0], -4, 0.05, 'zr0'); near(zr[1], 1, 0.05, 'zr1'); ok('log-moduli of the roots of sum e^(Kc_i) z^i approach the tropical roots');
// 6 tropical line max(0, x, y): vertex at origin with three rays, weight 3
const line = [{ c: 0, i: 0, j: 0 }, { c: 0, i: 1, j: 0 }, { c: 0, i: 0, j: 1 }], ls = E.tropCurve(line, 10);
assert.equal(ls.length, 3); for (const s of ls) { const touchesOrigin = (Math.hypot(...s.a) < 1e-9) || (Math.hypot(...s.b) < 1e-9); assert.ok(touchesOrigin); } assert.equal(E.unboundedWeight(ls, 10), 3); ok('tropical line: three rays from one vertex');
// 7 tropical conic with all coefficients 0: weighted unbounded ends = 3d = 6; cubic: 9
const mono = (d, f) => { const t = []; for (let i = 0; i <= d; i++) for (let j = 0; i + j <= d; j++) t.push({ c: f(i, j), i, j }); return t; };
const gen = (i, j) => 2 * Math.sin(i * 1.7 + j * 2.9 + i * j * 0.37 + 1); assert.equal(E.unboundedWeight(E.tropCurve(mono(2, gen), 40), 40), 6); assert.equal(E.unboundedWeight(E.tropCurve(mono(3, gen), 40), 40), 9); ok('degree d curve has 3d unbounded rays counted with weight');
// 8 genus-one cubic: raising the middle monomial xy makes a bounded cell (its edges all stay inside the box)
const cub = mono(3, (i, j) => (i === 1 && j === 1 ? 1 : 0)), cs = E.tropCurve(cub, 30), mid = cub.findIndex((t) => t.i === 1 && t.j === 1);
const own = cs.filter((s) => s.k === mid || s.l === mid); assert.ok(own.length >= 3); assert.ok(own.every((s) => [s.a, s.b].every((p) => Math.max(Math.abs(p[0]), Math.abs(p[1])) < 29))); ok('cubic with a raised middle term has a closed loop (genus one)');
// 9 on the curve the maximum is attained twice
const mp = ls[0], mid2 = [(mp.a[0] + mp.b[0]) / 2, (mp.a[1] + mp.b[1]) / 2]; const vals = line.map((t) => t.c + t.i * mid2[0] + t.j * mid2[1]); const top = Math.max(...vals); assert.ok(vals.filter((v) => Math.abs(v - top) < 1e-9).length >= 2); ok('every point of the curve has two terms tied for the maximum');
// 10 valuations and norms: v_2(48) = 4, v_3(-12/35)=1, |x|_5 = 5 for -12/35
assert.equal(E.vp(48, 2), 4); assert.equal(E.vpRat(-12, 35, 3), 1); assert.equal(E.vpRat(-12, 35, 5), -1); assert.deepEqual(E.normP(-12, 35, 5), { num: 5n, den: 1n }); ok('valuations and norms of integers and fractions');
// 11 product formula: |x|_inf * prod |x|_p = 1
for (const [a, b] of [[-12n, 35n], [360n, 7n], [1n, 1000n]]) { const pf = E.productFormula(a, b); assert.equal(pf.product.num, pf.product.den); } ok('product formula holds exactly for -12/35, 360/7, 1/1000');
// 12 digits: -1 in Z_2 is all ones; 1/(1-p) = 1 + p + p^2 + ... ; check by multiplication
assert.deepEqual(E.padic(-1, 1, 2, 12).digits, new Array(12).fill(1)); assert.deepEqual(E.padic(1, -4, 5, 8).digits, new Array(8).fill(1)); // 1/(1-5) = -1/4
const d3 = E.padic(1, 3, 5, 16); assert.equal((E.digitsToInt(d3.digits, 5) * 3n) % (5n ** 16n), 1n); assert.deepEqual(E.digitPeriod(d3.digits), { pre: 1, period: 2 }); ok('-1 = ...1111 (p=2), 1/(1-5) = ...1111 (p=5), 1/3 in Z_5 is 2 then 31 repeating');
// 13 negative valuation: 1/50 in Q_5 = 5^-2 * (1/2)
const q = E.padic(1, 50, 5, 6); assert.equal(q.v, -2); assert.equal((E.digitsToInt(q.digits, 5) * 2n) % (5n ** 6n), 1n); ok('1/50 has valuation -2');
// 14 Hensel: x^2 = 2 in Z_7 has roots = 3 mod 7 with second digit 1; none in Z_5; x^2 = -1 in Z_5 has 2, none in Z_3
const h7 = E.henselRoots([1, 0, -2], 7, 8); assert.equal(h7.roots.length, 2); for (const x of h7.roots) { assert.equal((x * x - 2n) % (7n ** 8n), 0n); } const lo = h7.roots.map((x) => Number(x % 49n)).sort((a, b) => a - b); assert.deepEqual(lo, [10, 39]); // 10 = 3 + 7*1, 39 = -10 mod 49
assert.equal(E.henselRoots([1, 0, -2], 5, 6).roots.length, 0); assert.equal(E.henselRoots([1, 0, 1], 5, 6).roots.length, 2); assert.equal(E.henselRoots([1, 0, 1], 3, 4).roots.length, 0); ok('Hensel: sqrt2 exists in Z_7 (3 + 7 + ...) but not in Z_5; sqrt(-1) in Z_5 not Z_3');
// 15 2-adic squares: x^2 = 17 mod 2^6 has 4 solutions; x^2 = 3 none
assert.equal(E.henselRoots([1, 0, -17], 2, 6).roots.length, 4); assert.equal(E.henselRoots([1, 0, -3], 2, 6).roots.length, 0); ok('2-adic square roots: 4 solutions mod 2^6 for 17, none for 3');
// 16 geometric series: partial sums of 2^k tend to -1 in Q_2 (v_2(S_N - (-1)) = N)
for (const N of [5, 20, 40]) { const S = 2n ** BigInt(N) - 1n; assert.equal(E.vp(S + 1n, 2), N); } ok('1 + 2 + 4 + ... = -1 in the 2-adics: the error has valuation N');
// 17 Monna map and digits round trip
near(E.monna([1, 0, 1], 2), 0.5 + 0.125, 1e-15, 'monna'); assert.deepEqual(E.intDigits(23, 3, 4), [2, 1, 2, 0]); ok('Monna map and digit helpers');
console.log(`exotic-algebra: ${n} checks passed`);
