// Checks for src/lib/sci/langtons-ant.ts (node tests/eqviz2/langtons-ant.mjs)
import assert from 'node:assert/strict';
import * as A from '../../src/lib/sci/langtons-ant.ts';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const eq = (a, b, m) => { assert.deepEqual(a, b, m); n++; };
const mk = (rule, starts) => new A.World(A.parseRule(rule).turns, starts);

// 1. Rule strings: letters, case and spaces, and friendly errors
eq(A.parseRule('rl').turns, [1, 3], 'RL = right then left'); eq(A.parseRule('R L R').text, 'RLR', 'spaces ignored');
ok(A.parseRule('R').error && A.parseRule('RXL').error.includes('"X"') && A.parseRule('R'.repeat(25)).error, 'one letter, bad letter and too long are all refused');
// 2. The first steps of the classic ant (hand-worked): step 1 turns right on white, so the ant ends one cell right facing right
{ const w = mk('RL'); const at = () => [w.ax[0] - 128, w.ay[0] - 128, w.ad[0], w.coloured]; w.run(1); eq(at(), [1, 0, 1, 1], 'after step 1');
  w.run(3); eq(at(), [0, 0, 0, 4], 'after step 4 the ant is home facing up with a 2x2 block of black'); w.run(1); eq(at(), [-1, 0, 3, 3], 'step 5: back on black it turns left and whitens it'); eq(w.steps, 5, 'step counter'); }
// 3. Each step flips exactly one cell, so for two colours the number of coloured cells has the parity of the step count
{ const w = mk('RL'); let good = true; for (let i = 0; i < 40; i++) { w.run(137); if ((w.coloured & 1) !== (w.steps & 1)) good = false; } ok(good, 'coloured cells = steps (mod 2)'); }
// 4. The highway: period 104, moves 2 cells along each axis per period (a diagonal), starting near step 10,000
{ const w = mk('RL'); let early = null; for (let i = 0; i < 9; i++) { w.run(1000); early = w.highway() || early; } ok(!early, 'no highway before step 9,000 (still chaotic)');
  w.run(3000); const h = w.highway(); ok(h && h.period === 104, 'period 104'); eq([Math.abs(h.dx), Math.abs(h.dy)], [2, 2], 'drifts (2, 2) cells per period'); ok(h.since >= 9900 && h.since <= 10100, `highway starts near step 10,000 (found ${h.since})`); }
// 5. Reversibility: run forward 12,000 steps, run back, the board is empty again and the ant is home (single ant and three ants)
for (const [rule, starts, steps] of [['RL', undefined, 12000], ['LLRR', undefined, 5000], ['RLR', A.rowOfAnts(3), 4000], ['RLNU', undefined, 3000]]) {
  const w = mk(rule, starts), h0 = w.hash(), a0 = [w.ax.slice(), w.ay.slice(), w.ad.slice()]; w.run(steps); ok(w.coloured > 0, `${rule} makes marks`); eq(w.back(steps), steps, 'undid all'); eq(w.steps, 0, 'back at step 0'); eq(w.hash(), h0, `${rule}: board empty again`); eq(w.coloured, 0, 'no coloured cells'); eq([w.ax, w.ay, w.ad], a0, `${rule}: ants home`);
}
// 6. Running back part of the way gives the same board as running forward that far
{ const a = mk('LLRR'), b = mk('LLRR'); a.run(3000); a.back(1200); b.run(1800); eq(a.hash(), b.hash(), 'forward 3000 then back 1200 = forward 1800'); eq([a.ax, a.ay, a.ad], [b.ax, b.ay, b.ad], 'same ant'); }
// 7. The board grows (never wraps): 20,000 steps of RL reach far past the first 256 cells, no cell lost
{ const w = mk('RL'); w.run(20000); ok(w.side > 256 && !w.full, 'board grew'); let c = 0; for (const v of w.cells) if (v) c++; eq(c, w.coloured, 'counter matches the board'); const b = w.box(); ok(b.x1 - b.x0 > 100, 'the highway has left the start'); }
// 8. Two colours cannot pass N/U trivial cases: all-N ant walks a straight line and leaves colour 1 on each cell; all-U bounces on one cell
{ const w = mk('NN'); w.run(10); eq([w.ax[0] - 128, w.ay[0] - 128, w.coloured], [0, -10, 10], 'NN walks straight'); const u = mk('UU'); u.run(7); ok(Math.abs(u.ay[0] - 128) <= 1 && u.coloured <= 2, 'UU stays put'); }
// 9. LLRR: the pattern is bounded by a square-ish blob that grows and keeps growing (unbounded growth, as for every finite start of the classic ant)
{ const w = mk('LLRR'); w.run(20000); const b1 = w.box(); w.run(20000); const b2 = w.box(); ok((b2.x1 - b2.x0) > (b1.x1 - b1.x0), 'LLRR keeps growing'); }
// 10. A random starting mess: reversible back to that mess, ant still moves on; coloured count matches the board
{ const w = new A.World(A.parseRule('RL').turns, undefined, { r: 12, density: 0.1, seed: 4 }), h0 = w.hash(), c0 = w.coloured; ok(c0 > 20 && c0 < 120, `scatter put ${c0} cells`); w.run(15000); w.back(15000); eq([w.hash(), w.coloured], [h0, c0], 'back to the scattered start'); }
console.log(`langtons-ant: ${n} checks passed`);
