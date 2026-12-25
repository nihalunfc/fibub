// Checks for src/lib/sci/self-avoiding-walks.ts (node tests/eqviz2/self-avoiding-walks.mjs)
import assert from 'node:assert/strict';
import * as S from '../../src/lib/sci/self-avoiding-walks.ts';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol, `${m}: got ${a}, want ${b}`);
// 1. square lattice counts c_n (OEIS A001411): 4, 12, 36, 100, 284, 780, 2172, 5916, 16268, 44100, 120292, 324932
const sq = S.enumerate('square', 14), want = [1, 4, 12, 36, 100, 284, 780, 2172, 5916, 16268, 44100, 120292, 324932, 881500, 2374444];
ok(want.every((c, i) => sq.counts[i] === c), 'square lattice counts c_0 .. c_14 match the published series');
// 2. triangular: c_1 = 6, c_2 = 30, c_3 = 150 - 12 = 138 (the 12 closed triangles are not allowed), then 618, 2730 (A001334)
const tr = S.enumerate('triangular', 7); ok([1, 6, 30, 138, 618, 2730, 11946, 51882].every((c, i) => tr.counts[i] === c), 'triangular counts 6, 30, 138, 618, 2730, 11946, 51882');
// 3. hexagonal: 3 * 2^(n-1) until the first closed hexagon at n = 6: c_6 = 96 - 6 = 90, then 174 (A001668)
const hx = S.enumerate('hexagonal', 10); ok([1, 3, 6, 12, 24, 48, 90, 174, 336, 648, 1218].every((c, i) => hx.counts[i] === c), 'hexagonal counts 3, 6, 12, 24, 48, 90, 174, 336, 648, 1218');
// 4. mean squared end-to-end distance: n = 1 gives 1, n = 2 gives (4 * 4 + 8 * 2) / 12 = 8 / 3
near(sq.r2[1], 1, 1e-12, 'square R^2 at n = 1'); near(sq.r2[2], 8 / 3, 1e-12, 'square R^2 at n = 2');
// n = 5 against a brute-force search written here
{ const brute = (nn) => { let s = 0, c = 0; const seen = new Set(['0,0']); const go = (x, y, d) => { if (d === nn) { c++; s += x * x + y * y; return; } for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = (x + dx) + ',' + (y + dy); if (seen.has(k)) continue; seen.add(k); go(x + dx, y + dy, d + 1); seen.delete(k); } }; go(0, 0, 0); return [c, s / c]; };
  const [c5, r5] = brute(5); ok(c5 === 284, 'brute force c_5 = 284'); near(sq.r2[5], r5, 1e-9, 'enumerated mean R^2 at n = 5 equals brute force'); }
// 5. connective constant: the ratios climb towards mu; the hexagonal value sqrt(2 + sqrt 2) is exact (Duminil-Copin and Smirnov 2012)
near(S.MU.hexagonal, 1.8477590650225735, 1e-15, 'sqrt(2 + sqrt 2)');
{ const h = S.enumerate('hexagonal', 24), e = S.muEstimates(h.counts, 24); near(e.corrected, S.MU.hexagonal, 0.01, 'hexagonal corrected ratio at n = 24'); ok(Math.abs(e.corrected - S.MU.hexagonal) < Math.abs(e.ratio - S.MU.hexagonal), 'the n^(gamma - 1) correction improves the ratio'); }
{ const e = S.muEstimates(S.enumerate('square', 16).counts, 16); near(e.corrected, S.MU.square, 0.02, 'square corrected ratio at n = 16'); }
// 6. pivot algorithm keeps the walk self-avoiding and follows the lattice, on all three lattices
for (const lat of S.LATS) { const w = new S.PivotWalk(lat, 60, S.rng(3)); ok(w.isSelfAvoiding(), `${lat}: start is a valid walk`); w.run(300); ok(w.isSelfAvoiding() && w.accepted >= 300, `${lat}: 300 accepted pivots leave a valid self-avoiding walk`); }
// 7. pivot agrees with exact enumeration at n = 8 (within 4 sigma) on the square and hexagonal lattices
for (const lat of ['square', 'hexagonal']) { const ex = S.enumerate(lat, 8).r2[8], p = S.pivotR2(lat, 8, 20000, S.rng(5)); ok(Math.abs(p.mean - ex) < 4 * p.sem + 0.02, `${lat}: pivot ${p.mean.toFixed(3)} +- ${p.sem.toFixed(3)} vs exact ${ex.toFixed(3)}`); }
// 8. the scaling: R^2 ~ n^(2 nu) with nu = 3/4: slope between n = 50 and n = 400 is close to 1.5 and far above the random walk's 1
{ const a = S.pivotR2('square', 50, 6000, S.rng(8)), b = S.pivotR2('square', 400, 6000, S.rng(9)), slope = Math.log(b.mean / a.mean) / Math.log(8); ok(slope > 1.4 && slope < 1.6, `square slope of R^2 against n is ${slope.toFixed(3)} (3/2 expected)`); }
// 9. Rosenbluth: the mean weight estimates c_n without bias; n = 6 on the square lattice gives 780
{ const g = S.growBatch('square', 6, 200000, S.rng(2)); near(g.meanW[6], 780, 5 * g.semW[6] + 1, 'Rosenbluth mean weight at n = 6'); near(g.meanW[1], 4, 1e-9, 'weight after one step is 4'); }
// 10. broken: naive growth gets trapped (the first possible trap is 8 steps long: a spiral), and simple sampling almost never succeeds
{ const g = S.growBatch('square', 150, 4000, S.rng(4)); ok(g.alive[7] === 4000, 'nothing is trapped before step 8'); ok(g.alive[150] < 4000 * 0.35, `most growths of 150 steps got trapped (${g.alive[150]} of 4000 alive)`); }
{ const N = 400000, got = S.simpleSample('square', 12, N, S.rng(6)), p = 324932 / 4 ** 12; near(got / N, p, 5 * Math.sqrt(p / N), 'simple sampling success rate at n = 12 is c_12 / 4^12'); ok(S.simpleSample('square', 40, 200000, S.rng(7)) <= 2, 'simple sampling at n = 40 almost never succeeds'); }
console.log(`self-avoiding-walks: ${n} checks passed`);
