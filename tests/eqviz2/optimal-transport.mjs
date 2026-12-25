// Checks for src/lib/sci/optimal-transport.ts against closed-form and textbook values.
import assert from 'node:assert/strict';
import * as O from '../../src/lib/sci/optimal-transport.ts';
const near = (a, b, tol, m) => assert.ok(Math.abs(a - b) <= tol, `${m}: ${a} vs ${b}`);
let n = 0; const ok = (m) => { n++; console.log('ok', m); };
// 1 Hungarian on the classic 3 x 3 table: optimum 5 with rows -> columns 1, 0, 2 (checked by trying all 6 permutations)
const C3 = [[4, 1, 3], [2, 0, 5], [3, 2, 2]];
const h = O.hungarian(C3); assert.equal(h.cost, 5); assert.deepEqual(h.assign, [1, 0, 2]);
const perms = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]]; assert.equal(Math.min(...perms.map((p) => p.reduce((s, j, i) => s + C3[i][j], 0))), 5);
const wide = O.hungarian([[5, 9, 1], [10, 3, 2]]); assert.equal(wide.cost, 4); assert.deepEqual(wide.assign, [2, 1]); // fewer rows than columns: 1 + 3
ok('Hungarian: 3 x 3 optimum 5 equals brute force over all 6 permutations');
// 2 Hungarian equals the min-cost flow (a different algorithm) on 40 random equal-mass problems
const r = O.rng(11);
for (let t = 0; t < 40; t++) {
  const k = 2 + Math.floor(r() * 9), A = [...Array(k)].map(() => [r(), r()]), B = [...Array(k)].map(() => [r(), r()]), w = Array(k).fill(1 / k);
  for (const p of [1, 2]) { const C = O.costMatrix(A, B, p); near(O.hungarian(C).cost / k, O.exactPlan(w, w, C).cost, 1e-9, 'hungarian vs flow'); }
}
ok('Hungarian and min-cost flow agree on 40 random 2D problems (W1 and W2 costs, up to 10 points)');
// 3 unequal masses by hand: masses (1/2, 1/2) at 0 and 1 to (1/3, 1/3, 1/3) at 0, 1/2, 1; cost |x - y| = 1/6
const f = O.exactPlan([0.5, 0.5], [1 / 3, 1 / 3, 1 / 3], [[0, 0.5, 1], [1, 0.5, 0]]);
near(f.cost, 1 / 6, 1e-12, 'flow'); near(f.plan[0][1], 1 / 6, 1e-12, 'split'); near(f.plan[0][0], 1 / 3, 1e-12, 'stay');
for (const [i, s] of O.rowSums(f.plan).entries()) near(s, 0.5, 1e-12, 'row ' + i); for (const s of O.colSums(f.plan)) near(s, 1 / 3, 1e-12, 'col');
near(O.w1d([0, 1], [0.5, 0.5], [0, 0.5, 1], [1 / 3, 1 / 3, 1 / 3], 1), 1 / 6, 1e-12, 'w1d'); near(O.w1Cdf([0, 1], [0.5, 0.5], [0, 0.5, 1], [1 / 3, 1 / 3, 1 / 3]), 1 / 6, 1e-12, 'cdf');
ok('unequal masses: mass splits, W1 = 1/6 by flow, by sorted quantiles and by the CDF formula');
// 4 1D closed forms: uniform on {0,1,2} to {1,2,3} is a shift by 1 so W1 = W2 = 1; a shift of the whole line by d moves W_p by d for every p
const u3 = [1 / 3, 1 / 3, 1 / 3];
near(O.w1d([0, 1, 2], u3, [1, 2, 3], u3, 1), 1, 1e-12, 'W1 shift'); near(O.w1d([0, 1, 2], u3, [1, 2, 3], u3, 2), 1, 1e-12, 'W2 shift');
const xs = Array.from({ length: 20 }, (_, i) => (i + 0.5) / 20), a = xs.map((x) => Math.exp(-((x - 0.3) ** 2) / 0.01)), s = a.reduce((p, q) => p + q, 0), an = a.map((v) => v / s);
near(O.w1d(xs, an, xs.map((x) => x + 0.25), an, 2), 0.25, 1e-12, 'shift 0.25'); near(O.w1d(xs, an, xs.map((x) => x + 0.25), an, 1), 0.25, 1e-12, 'shift 0.25 W1');
// Dirac at 0 and Dirac at 1: W_p = 1; two Diracs vs one Dirac in the middle: W1 = 1/2, W2 = 1/2
near(O.w1d([0], [1], [1], [1], 2), 1, 1e-15, 'diracs'); near(O.w1d([0, 1], [0.5, 0.5], [0.5], [1], 2), 0.5, 1e-12, 'two to one W2');
// W1 for two points to one: also a 2D plan
const P2 = O.exactPlan([0.5, 0.5], [1], O.costMatrix([[0, 0], [1, 0]], [[0.5, 0]], 2)); near(O.wasserstein(P2.cost, 2), 0.5, 1e-12, '2D W2');
ok('1D: shifts move W1 and W2 by exactly the shift; Dirac to Dirac is the distance; two points to their midpoint W1 = W2 = 1/2');
// 5 Sinkhorn: marginals are right, the entropic cost is at least the exact cost, and it approaches it as eps shrinks
const Pa = [[0.1, 0.2], [0.8, 0.9], [0.4, 0.5], [0.9, 0.1], [0.3, 0.7], [0.6, 0.6]], Pb = [[0.2, 0.1], [0.7, 0.8], [0.5, 0.4], [0.1, 0.9], [0.8, 0.3], [0.5, 0.7]], w6 = Array(6).fill(1 / 6);
const C = O.costMatrix(Pa, Pb, 2), ex = O.solveExact(w6, w6, C); assert.equal(ex.method, 'hungarian');
let prev = Infinity;
for (const eps of [0.2, 0.05, 0.01, 0.003]) {
  const sk = O.sinkhorn(w6, w6, C, eps, { maxIter: 20000 });
  if (eps >= 0.05) { assert.ok(sk.converged, 'converged ' + eps); assert.ok(sk.error < 1e-8); } else { assert.ok(!sk.converged); assert.ok(sk.error < 1e-3); } // small eps: still converging after 20000 sweeps
  assert.ok(sk.cost >= ex.cost - 1e-3); assert.ok(sk.cost <= prev + 1e-9); prev = sk.cost;
}
near(prev, ex.cost, 5e-3 * ex.cost + 1e-3, 'small eps');
ok('Sinkhorn: marginals to 1e-8 for eps >= 0.05, cost above the exact cost and falling towards it as eps goes 0.2 -> 0.003 (where 20000 sweeps are no longer enough)');
// 6 large eps: the plan tends to the product a (x) b, whose cost is the average cost
const big = O.sinkhorn(w6, w6, C, 1e4), avg = C.flat().reduce((p, q) => p + q, 0) / 36; near(big.cost, avg, 1e-3 * avg, 'product plan');
near(O.sinkhorn(w6, w6, C, 1e4).plan[2][3], 1 / 36, 1e-4, 'uniform plan');
ok('Sinkhorn with a huge eps gives the uniform plan 1/36 and the average cost (maximum blur)');
// 7 broken: plain Sinkhorn underflows for small eps, log-domain does not, and agrees with the plain one where both work
const Cu = [[1, 2], [2, 1]], half = [0.5, 0.5];
const bad = O.sinkhorn(half, half, Cu, 1e-3); assert.ok(bad.underflow); assert.ok(!bad.converged); assert.ok(Number.isNaN(bad.cost));
const good = O.sinkhorn(half, half, Cu, 1e-3, { log: true, maxIter: 20000 }); assert.ok(!good.underflow); near(good.cost, 1, 1e-6, 'log cost = 1');
const p1 = O.sinkhorn(w6, w6, C, 0.05), p2 = O.sinkhorn(w6, w6, C, 0.05, { log: true }); near(p1.cost, p2.cost, 1e-8, 'plain vs log');
const slow = O.sinkhorn(w6, w6, C, 0.0005, { log: true, maxIter: 50 }); assert.ok(!slow.converged);
ok('eps too small: plain Sinkhorn underflows (exp(-1000) = 0) and says so; the log-domain version works; with few iterations it reports "not converged"');
// 8 displacement interpolation: t = 0 is the source, t = 1 the target, t = 1/2 the midpoints; the linear blend never moves anything
const A = [[0, 0], [1, 0]], B = [[0, 1], [1, 1]], pl = [[1, 0], [0, 1]].map((r) => r.map((x) => x / 2));
const d0 = O.displacement(A, B, pl, 0), d1 = O.displacement(A, B, pl, 1), dm = O.displacement(A, B, pl, 0.5);
assert.deepEqual(d0.map((q) => [q.x, q.y]), [[0, 0], [1, 0]]); assert.deepEqual(d1.map((q) => [q.x, q.y]), [[0, 1], [1, 1]]); assert.deepEqual(dm.map((q) => [q.x, q.y]), [[0, 0.5], [1, 0.5]]);
const lb = O.linearBlend(A, [0.5, 0.5], B, [0.5, 0.5], 0.5); assert.equal(lb.length, 4); assert.ok(lb.every((q) => q.y === 0 || q.y === 1)); near(lb.reduce((p, q) => p + q.w, 0), 1, 1e-12, 'blend mass');
near(dm.reduce((p, q) => p + q.w, 0), 1, 1e-12, 'displacement mass');
ok('displacement interpolation: t = 0 source, t = 1 target, t = 1/2 midway; the linear blend keeps total mass 1 but nothing moves');
console.log(`optimal-transport: ${n} checks passed`);
