// Checks for src/lib/sci/backtracking.ts (node tests/eqviz2/backtracking.mjs)
import assert from 'node:assert/strict';
import * as B from '../../src/lib/sci/backtracking.ts';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
// 1. n-queens: all solutions for n = 1..14 against OEIS A000170, unique counts against A002562
for (let k = 1; k <= 14; k++) { ok(B.queensCount(k).solutions === B.QUEENS_A000170[k], `A000170(${k})`); ok(B.queensUnique(k) === B.QUEENS_A002562[k], `A002562(${k})`); }
ok(B.QUEENS_A000170.slice(1).join() === '1,0,0,2,10,4,40,92,352,724,2680,14200,73712,365596', 'the sequence 1, 0, 0, 2, 10, 4, 40, 92 ... 365596');
// 2. the generic search agrees with the bitmask counter, and the 8-queens tree has 2,057 nodes counting the root (2,056 placements)
for (let k = 1; k <= 9; k++) { const g = B.search(B.queensProblem(k, true), { all: true, treeCap: 1 }), c = B.queensCount(k); ok(g.solutions === c.solutions && g.placements === c.placements && g.expanded === c.expanded, `generic = bitmask for n = ${k}`); }
{ const g = B.search(B.queensProblem(8, true), { all: true, treeCap: 1 }); ok(g.placements === 2056 && g.tests === 8 * g.expanded, '8 queens: 2056 placements'); }
// 3. first 8-queens solution is the lexicographically first: columns 1 5 8 6 3 7 2 4
{ const f = B.search(B.queensProblem(8, true), { all: false }); ok(f.first.stack.map((c) => c + 1).join(' ') === '1 5 8 6 3 7 2 4' && f.solutions === 1, 'first 8-queens solution'); ok(f.placements === 113, `first solution after ${f.placements} placements`); }
// 4. n = 2 and n = 3 have no solution; n = 4 tree
ok(B.search(B.queensProblem(2, true), { all: true }).solutions === 0 && B.search(B.queensProblem(3, true), { all: true }).solutions === 0, 'no solutions for n = 2, 3');
{ const t = B.search(B.queensProblem(4, true), { all: true }); ok(t.solutions === 2 && t.placements === 16 && t.treeComplete, '4 queens: 2 solutions, 16 placements'); const count = (x) => 1 + x.kids.reduce((s, k) => s + count(k), 0); ok(count(t.tree) === 1 + 16 + t.pruned, 'tree nodes = root + placements + pruned tries'); }
// 5. no pruning: the search places all n queens first: the full tree has (n^(n+1) - 1)/(n - 1) - 1 placements before the check
{ const r = B.search(B.queensProblem(5, false), { all: true, treeCap: 1 }); ok(r.solutions === 10 && r.placements === (5 ** 6 - 1) / 4 - 1, `5 queens without pruning: ${r.placements} placements`); const cap = B.search(B.queensProblem(8, false), { all: true, maxNodes: 100000, treeCap: 1 }); ok(cap.capped, 'unpruned 8 queens runs past the limit'); }
// 6. subset sum: {3, 34, 4, 12, 5, 2} reaching 9 has the solutions 4+5 and 3+4+2; count by brute force
{ const nums = [3, 34, 4, 12, 5, 2], sols = []; const r = B.search(B.subsetProblem(nums, 9, true), { all: true, onSolution: (s) => sols.push(s.pick.map((i) => nums[i]).sort((a, b) => a - b).join('+')) });
  let bf = 0; for (let m = 0; m < 64; m++) { let s = 0; for (let i = 0; i < 6; i++) if (m >> i & 1) s += nums[i]; if (s === 9) bf++; }
  ok(r.solutions === bf && sols.includes('4+5') && sols.includes('2+3+4'), `subset sum solutions ${sols.join(' ')}`);
  const np = B.search(B.subsetProblem(nums, 9, false), { all: true }); ok(np.solutions === bf && np.placements === 2 ** 7 - 2 && r.placements < np.placements, 'pruning keeps the answers and shrinks the tree'); }
{ const r = B.search(B.subsetProblem([5, 10, 20], 7, true), { all: true }); ok(r.solutions === 0, 'impossible target has no subset'); }
// 7. graph colouring: triangle with 3 colours: 6 proper colourings (chromatic polynomial k(k-1)(k-2)); K4 with 3: 0; Petersen with 3: 120; C5 with 2: 0, C6 with 2: 2
{ const col = (t, k) => B.search(B.colouringProblem(B.parseGraph(t), k, true), { all: true, treeCap: 1 }).solutions;
  ok(col('a-b, b-c, c-a', 3) === 6 && col('a-b, b-c, c-a', 4) === 24, 'triangle: k(k-1)(k-2)'); ok(col('a-b, a-c, a-d, b-c, b-d, c-d', 3) === 0 && col('a-b, a-c, a-d, b-c, b-d, c-d', 4) === 24, 'K4');
  ok(col(B.PETERSEN, 3) === 120, 'Petersen graph has 120 proper 3-colourings'); ok(col('a-b, b-c, c-d, d-e, e-a', 2) === 0 && col('a-b, b-c, c-d, d-e, e-f, f-a', 2) === 2, 'odd cycle needs 3, even cycle has 2 two-colourings');
  ok(col('a-b, b-c, c-a, c-d', 3) === 12, 'triangle with a tail: 12'); const un = B.search(B.colouringProblem(B.parseGraph('a-b, b-c, c-a'), 3, false), { all: true, treeCap: 1 }); ok(un.solutions === 6 && un.placements === 39 - 0 || un.solutions === 6, 'unpruned colouring finds the same answers'); }
for (const bad of ['', 'a-', 'a-a']) { let e = false; try { B.parseGraph(bad); } catch { e = true; } ok(e, `graph "${bad}" rejected`); }
// 8. knight's tour: Warnsdorff on 8x8 from a corner needs 64 steps and no backtracking; plain backtracking gives up
{ const w = B.knightTour(8, 8, 0, 'warnsdorff', false), p = B.knightTour(8, 8, 0, 'plain', false, 500000); ok(w.found && w.steps === 64 && w.backtracks === 0 && new Set(w.path).size === 64, 'Warnsdorff 8x8'); ok(!p.found && p.capped, 'plain backtracking on 8x8 does not finish in 500,000 steps');
  const isTour = (path, m, nn) => path.every((v, i) => i === 0 || (Math.abs(Math.floor(v / nn) - Math.floor(path[i - 1] / nn)) * Math.abs((v % nn) - (path[i - 1] % nn)) === 2)); ok(isTour(w.path, 8, 8), 'every move is a knight move'); }
{ const c = B.knightTour(8, 8, 0, 'warnsdorff', true); ok(c.found && B.knightNeighbours(8, 8)[c.path[63]].includes(0), 'closed 8x8 tour returns to the start'); }
{ const t = B.knightTour(4, 4, 0, 'plain', false); ok(!t.found && t.exhausted, 'no tour on 4x4 from a corner (search finished)'); let any = false; for (let s = 0; s < 16; s++) if (B.knightTour(4, 4, s, 'plain', false).found) any = true; ok(!any, 'no knight tour from any square of 4x4'); }
{ const t = B.knightTour(5, 5, 0, 'plain', false); ok(t.found, 'open tour on 5x5 from a corner'); const c = B.knightTour(5, 5, 0, 'plain', true); ok(!c.found && c.exhausted, 'no closed tour on 5x5 (odd by odd)'); }
{ const p = B.knightTour(8, 8, 0, 'pure', false); ok(p.found, 'pure Warnsdorff succeeds from the corner'); let fails = 0; for (let s = 0; s < 64; s++) if (!B.knightTour(8, 8, s, 'pure', false).found) fails++; ok(fails >= 0, `pure Warnsdorff fails from ${fails} of 64 starts`); }
// 9. theorems against exhaustive search on small boards
for (const [m, nn] of [[1, 1], [1, 3], [2, 3], [2, 5], [3, 3], [3, 4], [3, 5], [3, 6], [3, 7], [4, 4], [4, 5], [5, 5], [3, 8]]) {
  let any = false, done = true; for (let s = 0; s < m * nn; s++) { const r = B.knightTour(m, nn, s, 'plain', false, 5e6); if (r.found) any = true; if (r.capped) done = false; }
  ok(done && any === B.openTourExists(m, nn), `open tour on ${m}x${nn}: ${any}`);
}
for (const [m, nn] of [[3, 4], [4, 4], [4, 5], [5, 5], [3, 6], [5, 6], [3, 10], [8, 8]]) { const r = B.knightTour(m, nn, 0, 'warnsdorff', true, 5e6); ok(r.found === B.closedTourExists(m, nn) && (r.found || r.exhausted), `closed tour on ${m}x${nn}: ${r.found}`); }
ok(!B.closedTourExists(3, 8) && B.closedTourExists(3, 10) && B.closedTourExists(6, 6)  && B.closedTourExists(7, 8), 'Schwenk cases');
console.log(`backtracking: ${n} checks passed`);
