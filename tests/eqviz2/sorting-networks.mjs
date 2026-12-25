// Checks for src/lib/sci/sorting-networks.ts (node tests/eqviz2/sorting-networks.mjs)
import assert from 'node:assert/strict';
import * as S from '../../src/lib/sci/sorting-networks.ts';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
// 1. every family sorts for every n from 2 to 16 (0-1 principle: all 2^n binary inputs)
for (const f of ['bubble', 'insertion', 'oet', 'batcher', 'bitonic']) for (let k = 2; k <= 16; k++) ok(S.zeroOne(S.make(f, k), k).failures === 0, `${f} n=${k} sorts every 0-1 input`);
// 2. best known: 2..9 all pass and match Knuth's sizes; n=4 is 5 comparators depth 3, n=8 is 19 comparators depth 6
for (const k of Object.keys(S.BEST).map(Number)) { ok(S.zeroOne(S.BEST[k], k).failures === 0, `best n=${k} sorts`); ok(S.BEST[k].length === S.BEST_SIZE[k], `best n=${k} has ${S.BEST_SIZE[k]} comparators (got ${S.BEST[k].length})`); }
ok(S.BEST[4].length === 5 && S.depth(S.BEST[4], 4) === 3, 'n=4: 5 comparators, depth 3'); ok(S.BEST[8].length === 19 && S.depth(S.BEST[8], 8) === 6, 'n=8: 19 comparators, depth 6');
// 3. closed forms for powers of two: Batcher (p^2-p+4)2^(p-2)-1; bitonic 2^p/4 p(p+1); both depth p(p+1)/2
for (const p of [1, 2, 3, 4]) { const k = 2 ** p; ok(S.batcher(k).length === S.batcherSize(p), `batcher size n=${k}`); ok(S.bitonic(k).length === S.bitonicSize(p), `bitonic size n=${k}`); ok(S.depth(S.batcher(k), k) === S.pow2Depth(p) && S.depth(S.bitonic(k), k) === S.pow2Depth(p), `depth n=${k}`); }
ok(S.batcher(8).length === 19 && S.batcher(16).length === 63 && S.bitonic(8).length === 24 && S.bitonic(16).length === 80, 'known sizes 19, 63, 24, 80');
// 4. bubble and insertion: n(n-1)/2 comparators, depth 2n-3; odd-even transposition depth n
for (let k = 3; k <= 12; k++) { ok(S.bubble(k).length === k * (k - 1) / 2 && S.insertion(k).length === k * (k - 1) / 2, `size n=${k}`); ok(S.depth(S.bubble(k), k) === 2 * k - 3 && S.depth(S.insertion(k), k) === 2 * k - 3, `depth n=${k}`); if (k > 3) ok(S.depth(S.oddEvenTransposition(k), k) === k, `oet depth n=${k}`); }
// 5. broken: removing any one comparator from the best 8-network makes the 0-1 test fail, and the failing input really is not sorted
for (let i = 0; i < 19; i++) { const m = S.without(S.BEST[8], i), r = S.zeroOne(m, 8); ok(r.failures > 0, `removing comparator ${i} breaks the 8-network`); const v = S.bits(r.first, 8); ok(!S.isSorted(S.run(m, v)), `0-1 input ${v.join('')} is really left unsorted`); }
// 6. a network that sorts most random inputs can still be wrong: 8 wires minus comparator 15 sorts about 86% of shuffles; 7-round odd-even transposition about 92%
{ const a = S.permutationShare(S.without(S.BEST[8], 15), 8, 20000, 3); ok(a > 0.8 && a < 0.92 && S.zeroOne(S.without(S.BEST[8], 15), 8).failures === 10, `most shuffles sorted (${a}) yet 10 0-1 inputs fail`);
  const o = S.oddEvenTransposition(8, 7); ok(S.permutationShare(o, 8, 20000, 3) > 0.88 && S.zeroOne(o, 8).failures === 3, 'oet with 7 rounds: 3 failing 0-1 inputs'); ok(!S.isSorted(S.run(o, [8, 7, 6, 5, 4, 3, 2, 1])), 'reversed list is not sorted'); }
// 7. layout: layers equal depth; comparators in a column never overlap; trace ends sorted
{ const net = S.batcher(16), lo = S.layout(net, 16); ok(lo.items.length === 63 && lo.cols >= 10, 'layout keeps every rung'); const seen = new Set(); for (const it of lo.items) for (let w = it.i; w <= it.j; w++) { const key = `${it.col},${w}`; ok(!seen.has(key), 'rungs in one column do not overlap'); seen.add(key); }
  const v = [16, 3, 12, 7, 1, 14, 9, 5, 11, 2, 15, 8, 4, 13, 6, 10], t = S.trace(v, S.layers(net, 16)); ok(t.states.length === 11 && S.isSorted(t.states[10]) && t.states[10].join() === Array.from({ length: 16 }, (_, i) => i + 1).join(), 'trace sorts 16 numbers in 10 layers'); }
console.log(`sorting-networks: ${n} checks passed`);
