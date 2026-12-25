// #T1803 Optimal stopping: pure-maths checks. Run with `node tests/eqviz2/optimal-stopping.mjs`.
import assert from 'node:assert/strict';
import * as O from '../../src/lib/sci/optimal-stopping.ts';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; console.log('PASS  optimal-stopping: ' + m); };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol, `${m} (${a} vs ${b})`);
// 1 classic: n = 10 best cutoff is skip 3, win 0.3987 (Gilbert-Mosteller table; = 2.5 * (1/3+...+1/9) * 0.3 / ... checked by hand 0.398690)
{ const b = O.bestCutoff(10); ok(b.r === 3, 'n = 10: skip the first 3'); near(b.p, 0.3986905, 1e-6, 'n = 10: P(best) 0.39869'); }
// 2 n = 3: skip 1, P = 1/2; n = 4: skip 1, P = 11/24
near(O.secretaryP(3, 1), 0.5, 1e-12, 'n = 3, skip 1: 1/2'); near(O.secretaryP(4, 1), 11 / 24, 1e-12, 'n = 4, skip 1: 11/24');
// 3 large n: P -> 1/e at r = n/e
{ const b = O.bestCutoff(5000); near(b.p, 1 / Math.E, 2e-4, 'n = 5000: best P near 1/e'); near(b.r, 5000 / Math.E, 2, 'n = 5000: best r near n/e'); }
// 4 broken: n = 2 any rule gives 1/2 (taking the first or the last)
near(O.secretaryP(2, 0), 0.5, 1e-12, 'n = 2, take the first: 1/2'); near(O.secretaryP(2, 1), 0.5, 1e-12, 'n = 2, skip 1: 1/2');
// 5 full information: thresholds 1/2 and 0.6899 (Gilbert-Mosteller 1966), limit 0.5801
near(O.fullInfoThreshold(1), 0.5, 1e-12, 'full information: last-but-one threshold 1/2'); near(O.fullInfoThreshold(2), (1 + Math.sqrt(6)) / 5, 1e-9, 'full information: threshold (1+sqrt 6)/5 = 0.6899');
near(O.fullInfoWin(2), 0.75, 1e-4, 'full information, n = 2: 3/4'); near(O.fullInfoWin(3), 0.684, 1e-3, 'full information, n = 3: 0.684');
near(O.fullInfoWin(60, 6000), 0.5801643, 6e-3, 'full information, n = 60 is just above the limit 0.58016'); ok(O.fullInfoWin(20) > O.fullInfoWin(60) && O.fullInfoWin(60) > 0.5801643, 'full-information win falls towards 0.58016 from above as n grows');
// 6 minimise expected rank: n = 3 gives 5/3; limit 3.8695 (Chow et al. 1964)
near(O.minRank(3).expected, 5 / 3, 1e-12, 'expected rank, n = 3: 5/3'); near(O.minRank(2000).expected, 3.8695, 0.03, 'expected rank for 2000 candidates near 3.8695');
// 7 house selling: v1 = 1/2, v2 = 5/8, v3 = 89/128
{ const v = O.houseThresholds(3); near(v[1], 0.5, 1e-12, 'house selling, 1 offer: 1/2'); near(v[2], 0.625, 1e-12, '2 offers: 5/8'); near(v[3], 89 / 128, 1e-12, '3 offers: 89/128'); }
// 8 cost of looking: c = 0.02 on [0,1]: reservation 0.8, 5 looks, net 0.8
{ const c = O.costOfLooking(0, 1, 0.02); near(c.reservation, 0.8, 1e-12, 'cost 0.02: reservation 0.8'); near(c.looks, 5, 1e-12, 'cost 0.02: 5 looks'); near(c.gross - c.looks * 0.02, c.net, 1e-12, 'gross price minus search cost equals the net value'); }
// 9 Bruss odds: secretary n = 10 starts at candidate 4 with win 0.3987
{ const p = Array.from({ length: 10 }, (_, i) => 1 / (i + 1)), o = O.odds(p); ok(o.start === 3, 'odds algorithm, n = 10: start at candidate 4'); near(o.win, 0.3986905, 1e-6, 'odds algorithm win probability 0.39869'); ok(o.sum >= 1, 'odds sum reaches 1'); }
// 10 simulation agrees with theory
near(O.simulateCutoff(20, 7, 40000, 5).win, O.secretaryP(20, 7), 0.01, 'simulated cutoff rule matches the formula (n = 20, r = 7)');
near(O.simulateFullInfo(10, 40000, 3), O.fullInfoWin(10), 0.01, 'simulated threshold rule matches the exact full-information value (n = 10)');
console.log(`${n} checks passed`);
