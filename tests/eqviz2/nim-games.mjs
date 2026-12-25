// Checks for src/lib/sci/nim-games.ts (node tests/eqviz2/nim-games.mjs)
import assert from 'node:assert/strict';
import * as N from '../../src/lib/sci/nim-games.ts';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; }; const eq = (a, b, m) => { assert.deepEqual(a, b, m); n++; };

// 1. Nim: 3 4 5 has nim-sum 2; the winning move leaves nim-sum 0; 1 2 3 is a P-position
eq(N.nimSum([3, 4, 5]), 2, 'nim-sum 3^4^5'); { const m = N.normalMove([3, 4, 5]); eq([m.heap, m.take], [0, 2], 'take 2 from the 3'); eq(N.nimSum(m.leaves), 0, 'leaves nim-sum 0'); }
eq(N.classify([1, 2, 3], false), 'P', '1 2 3 is lost for the mover'); eq(N.normalMove([1, 2, 3]), null, 'no winning move from P');
eq(N.nimSum([1, 3, 5, 7]), 0, 'classic 1 3 5 7 is a P-position');
// 2. Normal and misere strategies against exhaustive search (all positions of up to 4 heaps of size <= 5)
{ let bad = 0, tot = 0; const memo = [new Map(), new Map()];
  for (let a = 0; a <= 5; a++) for (let b = a; b <= 5; b++) for (let c = b; c <= 5; c++) for (let d = c; d <= 5; d++) for (const mis of [false, true]) {
    const h = [a, b, c, d]; tot++; const truth = N.bruteWins(h, mis, memo[+mis]); const mv = mis ? N.misereMove(h) : N.normalMove(h);
    if ((N.classify(h, mis) === 'N') !== truth) bad++;
    if (mv && N.bruteWins(mv.leaves, mis, memo[+mis])) bad++; // a recommended move must hand the opponent a lost position
  } ok(bad === 0 && tot === 252, `strategy matches exhaustive search on ${tot} positions`); }
// 3. Misere differs from normal exactly when every heap is 0 or 1
eq(N.classify([1, 1, 1], false), 'N', 'normal: three single stones is a win'); eq(N.classify([1, 1, 1], true), 'P', 'misere: three single stones is a loss');
eq(N.classify([1, 1, 5], false), 'N', 'normal 1 1 5 wins'); eq(N.normalMove([1, 1, 5]).leaves, [1, 1, 0], 'normal move empties the big heap'); eq(N.misereMove([1, 1, 5]).leaves, [1, 1, 1], 'misere move leaves three 1s');
{ let differ = 0, onlySmall = true; for (let a = 0; a <= 4; a++) for (let b = a; b <= 4; b++) for (let c = b; c <= 4; c++) if (N.classify([a, b, c], false) !== N.classify([a, b, c], true)) { differ++; if (c > 1) onlySmall = false; } ok(differ > 0 && onlySmall, 'normal and misere differ only when all heaps are 0 or 1'); }
// 4. Subtraction games: {1,2,3} -> n mod 4; {1,3,4} has period 7; {2,3} period 5
eq(N.subtractionGrundy([1, 2, 3], 11), [0, 1, 2, 3, 0, 1, 2, 3, 0, 1, 2, 3], '{1,2,3}'); eq(N.subtractionGrundy([1, 3, 4], 13), [0, 1, 0, 1, 2, 3, 2, 0, 1, 0, 1, 2, 3, 2], '{1,3,4}');
eq(N.findPeriod(N.subtractionGrundy([1, 3, 4], 60)), { pre: 0, period: 7 }, 'period 7'); eq(N.findPeriod(N.subtractionGrundy([2, 3], 60)), { pre: 0, period: 5 }, 'period 5');
// 5. Kayles (A002186) and Dawson's Kayles (A002187)
eq(N.kaylesGrundy(23), [0, 1, 2, 3, 1, 4, 3, 2, 1, 4, 2, 6, 4, 1, 2, 7, 1, 4, 3, 2, 1, 4, 6, 7], 'Kayles first 24 values');
eq(N.dawsonGrundy(21), [0, 0, 1, 1, 2, 0, 3, 1, 1, 0, 3, 3, 2, 2, 4, 0, 5, 2, 2, 3, 3, 0], "Dawson's Kayles first 22 values");
eq(N.findPeriod(N.kaylesGrundy(300)), { pre: 71, period: 12 }, 'Kayles is eventually periodic with period 12 from n = 71'); eq(N.findPeriod(N.dawsonGrundy(300)).period, 34, "Dawson's Kayles has period 34");
eq(N.findPeriod(N.kaylesGrundy(60)), null, 'too short a table shows no period yet');
// 6. Wythoff: first cold pairs, mex construction equals floor(k phi), floor(k phi^2)
eq(N.wythoffPairs(12), [[0, 0], [1, 2], [3, 5], [4, 7], [6, 10], [8, 13], [9, 15], [11, 18], [12, 20]], 'cold pairs up to 12');
{ const P = N.wythoffPairs(3000); ok(P.length > 1800 && P.every(([a, b], k) => { const [c, d] = N.wythoffClosed(k); return a === c && b === d; }), 'mex construction equals the golden-ratio formula for ' + P.length + ' pairs'); }
{ const cold = N.wythoffCold(200); { const m = N.wythoffMove(5, 5, cold); eq(N.isWythoffCold(m[0], m[1], cold), true, 'from (5,5) the move lands on a cold position, e.g. (3,5) or (0,0)'); eq(N.wythoffMove(4, 4, cold) !== null, true, '(4,4) is hot'); } eq(N.wythoffMove(3, 5, cold), null, '(3,5) is cold'); eq(N.wythoffMove(2, 7, cold) !== null, true, '(2,7) can move to a cold position'); }
// Wythoff against exhaustive search on a 14 x 14 board
{ const W = new Map(); const win = (x, y) => { const k = x * 100 + y; if (W.has(k)) return W.get(k); let r = false; if (x + y > 0) { for (let a = 0; a < x && !r; a++) if (!win(a, y)) r = true; for (let b = 0; b < y && !r; b++) if (!win(x, b)) r = true; for (let t = 1; t <= Math.min(x, y) && !r; t++) if (!win(x - t, y - t)) r = true; } W.set(k, r); return r; };
  const cold = N.wythoffCold(100); let bad = 0; for (let x = 0; x < 14; x++) for (let y = 0; y < 14; y++) if (win(x, y) === N.isWythoffCold(x, y, cold)) bad++; eq(bad, 0, 'cold positions are exactly the lost positions'); }
// 7. Sums of games: Grundy values XOR
{ const r = N.parseSum('nim 5\nkayles 7\ndawson 6'); ok(r.ok, 'parse'); const gs = r.parts.map(N.partGrundy); eq(gs, [5, 2, 3], 'values 5, 2, 3'); eq(gs.reduce((a, b) => a ^ b), 4, 'sum is 5^2^3 = 4 (first player wins)'); }
eq(N.parseSum('sub(1,3,4) 12').parts[0], { kind: 'sub', size: 12, set: [1, 3, 4] }, 'parse subtraction'); eq(N.partGrundy({ kind: 'sub', size: 12, set: [1, 3, 4] }), 3, 'sub(1,3,4) at 12 is 3 (period 7: g(5) = 3)');
eq(N.parseSum('chess 4').ok, false, 'bad text gives a message'); eq(N.parseSum('').ok, false, 'blank gives a message');
// 8. Nim as a sum: the Grundy value of a Nim heap is its size, so a Nim position is the XOR of its heaps
eq([3, 4, 5].map((s) => N.partGrundy({ kind: 'nim', size: s })).reduce((a, b) => a ^ b), N.nimSum([3, 4, 5]), 'Nim is a sum of heaps');
console.log(`nim-games: ${n} checks passed`);
