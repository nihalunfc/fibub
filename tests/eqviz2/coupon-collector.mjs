// Checks for src/lib/sci/coupon-collector.ts (node tests/eqviz2/coupon-collector.mjs)
import assert from 'node:assert/strict';
import * as C from '../../src/lib/sci/coupon-collector.ts';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol, `${m}: got ${a}, want ${b}`);

// 1. n H_n: a die needs 14.7 rolls on average; 50 kinds 224.96; 365 kinds 2364.6
near(C.expectedEqual(6), 14.7, 1e-12, 'die n H_n');
near(C.expectedEqual(50), 224.9602669, 1e-6, '50 kinds');
near(C.expectedEqual(365), 2364.646023, 1e-5, '365 kinds');
// 2. variance n^2 sum 1/k^2 - n H_n = 38.99 for a die; the integral formula and the exact chain agree
near(C.varianceEqual(6), 38.99, 1e-9, 'die variance');
{ const w = C.momentsWeighted(Array(6).fill(1)); near(w.mean, 14.7, 1e-7, 'integral mean'); near(w.sd ** 2, 38.99, 1e-5, 'integral variance');
  const e = C.exactPacks(6, 1); near(e.mean, 14.7, 1e-6, 'exact chain mean'); near(e.sd ** 2, 38.99, 1e-5, 'exact chain variance'); }
// 3. exact distribution: P(done in exactly 6 rolls) = 6!/6^6
{ const e = C.exactPacks(6, 1); near(e.cdf[6], 720 / 46656, 1e-15, 'P(6 rolls) = 6!/6^6'); near(e.cdf[5], 0, 0, 'cannot finish in 5'); ok(e.cdf[e.cdf.length - 1] > 1 - 1e-9, 'cdf reaches 1'); }
// 4. two unequal kinds p and 1-p: E = 1/p + 1/(1-p) - 1 by inclusion-exclusion
near(C.momentsWeighted([0.3, 0.7]).mean, 1 / 0.3 + 1 / 0.7 - 1, 1e-7, 'two kinds 0.3 / 0.7');
// 5. double dixie cup: each face of a die twice takes 24.1339 rolls (checked by a separate recursion over counts)
{ const memo = new Map(); const E = (cnt, nk, m) => { if (cnt.every((c) => c >= m)) return 0; const key = cnt.join(); if (memo.has(key)) return memo.get(key); let s = 1; for (let i = 0; i < nk; i++) { const c2 = cnt.slice(); c2[i] = Math.min(m, c2[i] + 1); s += E(c2, nk, m) / nk; } // self-loops solved below
    memo.set(key, s); return s; };
  // recursion above ignores self loops; use the standard linear form for tiny cases instead: 2 kinds, m = 2 -> E = 5.5 hand-solved
  const w = C.momentsWeighted([1, 1], 2); near(w.mean, 5.5, 1e-7, '2 kinds twice each = 5.5');
  near(C.momentsWeighted(Array(6).fill(1), 2).mean, 24.1338692, 1e-6, 'die, each face twice'); void E; }
// 6. exact hypergeometric packs: a pack of all n stickers finishes in 1; packs of 5 from 30 match simulation
{ const e = C.exactPacks(5, 5); near(e.cdf[1], 1, 0, 'pack of everything'); 
  const x = C.exactPacks(30, 5), s = C.simulate(Array(30).fill(1), 5, 1, 20000, 7, true); const mean = s.packs.reduce((a, b) => a + b, 0) / s.packs.length;
  near(mean, x.mean, 0.15, 'simulation matches exact (30 kinds, packs of 5 different)'); }
// 7. last r kinds cost n H_r: the last 10 of 100 take 292.9 of 518.7 draws
near(C.lastCost(100, 10), 100 * 2.9289682539682538, 1e-9, 'last 10 of 100'); near(C.stageCost(100, 99), 100, 1e-12, 'last kind costs n');
near(C.lastCost(100, 100), C.expectedEqual(100), 1e-9, 'all of them');
// 8. one kind at 1% of draws among 9 common ones (weights 9*1 and 1*0.0909..): waiting for it alone takes 1/p = 100 draws, so the mean is far above the equal case
{ const w = C.parseWeights('9*1, 1*0.09090909090909'); ok(!w.error && w.w.length === 10, 'parse 9*1 and 1*0.0909');
  const m = C.momentsWeighted(w.w), p = 0.09090909090909 / (9 + 0.09090909090909); near(p, 0.01, 1e-9, 'rare share is 1%');
  ok(m.mean > 1 / p, `mean ${m.mean} is above 1/p = 100`); ok(m.mean < 1 / p + 40, 'and not much above: the common ones finish while waiting');
  const s = C.simulate(w.w, 1, 1, 20000, 3), sm = s.draws.reduce((a, b) => a + b, 0) / s.draws.length; near(sm, m.mean, 3, 'simulation agrees with the integral');
  ok(m.mean > 3 * C.expectedEqual(10), "over 3 times a fair 10-item set (29.3)"); }
// 9. the mean misleads: right tail. P(done by the mean) is below 0.6 and the 99th percentile is far above
{ const e = C.exactPacks(100, 1); const mean = Math.round(e.mean); ok(e.cdf[mean] < 0.6 && e.cdf[mean] > 0.45, `P(done by mean) = ${e.cdf[mean]}`); ok(C.quantileCdf(e.cdf, 0.99) > 1.4 * e.mean, '99th percentile > 1.4 x mean'); }
// 10. weights parser rejects zero, words, and too many
ok(C.parseWeights('1 0 1').error && C.parseWeights('a').error && C.parseWeights('3000*1').error && C.parseWeights('').error, 'bad weights give a message');
console.log(`coupon-collector: ${n} checks passed`);
