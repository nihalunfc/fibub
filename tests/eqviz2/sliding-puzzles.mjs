// Checks for src/lib/sci/sliding-puzzles.ts (node tests/eqviz2/sliding-puzzles.mjs)
import assert from 'node:assert/strict';
import * as S from '../../src/lib/sci/sliding-puzzles.ts';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
// 1. the 8-puzzle graph: 181,440 reachable boards, the farthest 31 moves away, exactly 2 of them (published: OEIS A087725)
const d = S.distanceCounts(3, 3);
ok(d.total === 181440 && d.counts.length - 1 === 31 && d.counts[31] === 2 && d.counts[30] === 221, 'distance counts for the 8-puzzle');
ok(d.counts.slice(0, 8).join() === '1,2,4,8,16,20,39,62', 'first distances 1,2,4,8,16,20,39,62'); ok(d.counts.reduce((a, b) => a + b) === 181440, 'counts add up');
// 2x3 board: 360 boards, diameter 21; 2x2: 12 boards
{ const e = S.distanceCounts(2, 3); ok(e.total === 360 && e.counts.length - 1 === 21, '5-puzzle: 360 boards, diameter 21'); const f = S.distanceCounts(2, 2); ok(f.total === 12, '2x2: 12 boards'); }
ok(S.reachableStates(3, 3) === 181440n && S.reachableStates(4, 4) === 10461394944000n, 'reachable boards 181,440 and 10,461,394,944,000');
// 2. solvability: Loyd's 14-15 is impossible; one swap flips; counting over all 2x3 permutations gives exactly half
const LOYD = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 15, 14, 0];
ok(!S.solvable(LOYD, 4, 4) && S.solvable(S.goal(4, 4), 4, 4), 'Loyd 14-15 is unsolvable'); ok(S.solvability(LOYD, 4, 4).inversions === 1, 'one inversion');
{ let yes = 0, tot = 0; const perm = (a, k) => { if (k === a.length) { tot++; if (S.solvable(a, 2, 3)) yes++; return; } for (let i = k; i < a.length; i++) { [a[k], a[i]] = [a[i], a[k]]; perm(a, k + 1); [a[k], a[i]] = [a[i], a[k]]; } }; perm([0, 1, 2, 3, 4, 5], 0); ok(tot === 720 && yes === 360, 'half of the 2x3 boards are solvable'); }
{ let yes = 0, tot = 0; const perm = (a, k) => { if (k === a.length) { tot++; if (S.solvable(a, 3, 3)) yes++; return; } for (let i = k; i < a.length; i++) { [a[k], a[i]] = [a[i], a[k]]; perm(a, k + 1); [a[k], a[i]] = [a[i], a[k]]; } }; perm([0, 1, 2, 3, 4, 5, 6, 7, 8], 0); ok(tot === 362880 && yes === 181440, 'half of the 3x3 boards are solvable'); }
// the test agrees with BFS reachability on 2x3 and 2x4 (counts of reachable boards = solvable boards)
{ const e = S.distanceCounts(2, 4); ok(e.total === 20160, '2x4: 20,160 boards'); }
// 2b. random boards from scrambling are solvable; random solvable generator; swap flips
{ const r = S.rng(3); for (let i = 0; i < 50; i++) { ok(S.solvable(S.scramble(4, 4, 80, r), 4, 4), 'a scramble is solvable'); const b = S.randomSolvable(4, 4, r); ok(S.solvable(b, 4, 4) && !S.solvable(S.swapTwoTiles(b.slice()), 4, 4), 'random solvable, swap flips'); } }
// 3. the hardest 8-puzzle boards need 31 moves with every optimal method
const H1 = [8, 6, 7, 2, 5, 4, 3, 0, 1], H2 = [6, 4, 7, 8, 5, 0, 3, 2, 1];
for (const b of [H1, H2]) for (const how of ['bfs', 'astar-misplaced', 'astar-manhattan', 'astar-linear', 'idastar-manhattan', 'idastar-linear']) { const r = S.solve(b, 3, 3, how); ok(r.found && r.moves.length === 31 && S.isGoal(S.applyMoves(b, 3, 3, r.moves)), `${how} solves in 31 moves`); }
// 4. better heuristics expand fewer positions; heuristics are admissible (never above the true distance)
{ const m = S.solve(H1, 3, 3, 'astar-misplaced').expanded, a = S.solve(H1, 3, 3, 'astar-manhattan').expanded, l = S.solve(H1, 3, 3, 'astar-linear').expanded, b = S.solve(H1, 3, 3, 'bfs').expanded; ok(b > m && m > 10 * a && a > l, `expanded ${b} > ${m} > ${a} > ${l}`); }
{ const r = S.rng(8); for (let i = 0; i < 40; i++) { const b = S.scramble(3, 3, 30 + i, r), t = S.solve(b, 3, 3, 'astar-linear').moves.length; ok(S.misplaced(b) <= S.manhattan(b, 3, 3) && S.manhattan(b, 3, 3) <= S.linearConflict(b, 3, 3) && S.linearConflict(b, 3, 3) <= t, 'misplaced <= Manhattan <= linear conflict <= true distance'); } }
// 5. linear conflict example: 2 1 3 in the top row of a 3x3 goal: Manhattan 2, linear conflict adds 2
ok(S.manhattan([2, 1, 3, 4, 5, 6, 7, 8, 0], 3, 3) === 2 && S.linearConflict([2, 1, 3, 4, 5, 6, 7, 8, 0], 3, 3) === 4, 'linear conflict adds 2');
// 6. 15-puzzle: misplaced-tiles A* gives up where Manhattan IDA* finishes
{ const b = [6, 1, 3, 13, 5, 14, 4, 10, 15, 2, 8, 12, 11, 7, 9, 0], a = S.solve(b, 4, 4, 'astar-misplaced', 250000), c = S.solve(b, 4, 4, 'idastar-linear', 800000); ok(!a.found && a.capped, 'A* with misplaced tiles gives up on a 44-move 15-puzzle'); ok(c.found && c.moves.length === 44 && S.isGoal(S.applyMoves(b, 4, 4, c.moves)), 'IDA* with linear conflict solves it in 44'); }
// 7. unsolvable boards are reported without searching; parsing
ok(S.solve(LOYD, 4, 4, 'idastar-manhattan').unsolvable === true && S.solve([1, 2, 3, 4, 5, 6, 8, 7, 0], 3, 3, 'bfs').unsolvable === true, 'unsolvable flagged');
ok(S.validate([1, 1, 2, 3], 2, 2) !== null && S.validate([1, 2, 3], 2, 2) !== null && S.validate([1, 2, 3, 0], 2, 2) === null && S.validate([1, 2, 3, 4], 2, 2) !== null, 'validation'); ok(S.parseBoard('1 2 _ 3').join() === '1,2,0,3', 'parse with blank');
ok(S.slideTile([1, 2, 3, 0], 2, 2, 0) === null && S.slideTile([1, 2, 3, 0], 2, 2, 1).join() === '1,0,3,2', 'slide only next to the blank');
console.log(`sliding-puzzles: ${n} checks passed`);
