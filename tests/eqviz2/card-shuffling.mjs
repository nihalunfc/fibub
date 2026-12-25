// Checks for src/lib/sci/card-shuffling.ts (node tests/eqviz2/card-shuffling.mjs)
import assert from 'node:assert/strict';
import * as C from '../../src/lib/sci/card-shuffling.ts';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol, `${m}: got ${a}, want ${b}`);
// 1. Bayer and Diaconis (1992), 52 cards: total variation distance after k riffle shuffles (their table)
const tv = C.tvAfterRiffles(52, 10);
near(tv[0], 1, 1e-12, 'no shuffle: distance 1'); near(tv[4], 1, 0.001, 'k = 4 still about 1'); near(tv[5], 0.924, 0.001, 'k = 5'); near(tv[6], 0.614, 0.001, 'k = 6'); near(tv[7], 0.334, 0.001, 'k = 7'); near(tv[8], 0.167, 0.001, 'k = 8'); near(tv[9], 0.085, 0.001, 'k = 9'); near(tv[10], 0.043, 0.001, 'k = 10');
ok(tv.every((v, i) => i === 0 || v <= tv[i - 1] + 1e-12), 'distance never grows with more shuffles');
// 2. Eulerian numbers: 1, 4, 1 for n = 3; 1, 11, 11, 1 for n = 4; they sum to n!
ok(C.eulerian(3).join() === '1,4,1' && C.eulerian(4).join() === '1,11,11,1', 'Eulerian numbers'); near(C.eulerian(10).reduce((a, b) => a + b, 0), 3628800, 0.5, 'Eulerian numbers of 10 sum to 10!');
// 3. the closed form matches the exact enumeration of the GSR model for n = 4 and 5
for (const m of [4, 5, 6]) { const dist = C.riffleDistribution(m); let tot = 0; for (const [k, p] of dist) { const deck = k.split(',').map(Number); near(p, C.aShuffleProb(m, 2, C.risingSequences(deck)), 1e-12, `n = ${m}: ${k}`); tot += p; } near(tot, 1, 1e-12, `n = ${m}: probabilities add to 1`); }
// 4. a 2-shuffle equals two riffles: distribution after two riffles of n = 4 from the exact enumeration
{ const d1 = C.riffleDistribution(4), d2 = new Map(); for (const [k, p] of d1) { const deck = k.split(',').map(Number); for (const [k2, p2] of d1) { const perm = k2.split(',').map(Number); const out = perm.map((i) => deck[i - 1]).join(','); d2.set(out, (d2.get(out) ?? 0) + p * p2); } }
  for (const [k, p] of d2) near(p, C.aShuffleProb(4, 4, C.risingSequences(k.split(',').map(Number))), 1e-12, `two riffles = a 4-shuffle: ${k}`); }
// 5. rising sequences: a sorted deck has 1; a reversed deck of n has n; one riffle gives at most 2
ok(C.risingSequences(C.identity(52)) === 1 && C.risingSequences(C.identity(10).reverse()) === 10, 'rising sequences of sorted and reversed decks');
{ const r = C.rng(5); let max = 0; for (let i = 0; i < 300; i++) max = Math.max(max, C.risingSequences(C.riffle(C.identity(52), r))); ok(max <= 2, 'one riffle leaves at most two rising sequences'); }
// 6. perfect shuffles: 8 out-shuffles restore 52 cards, 52 in-shuffles do; n = 8: out 3, in 6; order of 2 mod (n - 1)
ok(C.faroOrder(52, 'out') === 8 && C.faroOrder(52, 'in') === 52 && C.faroOrder(8, 'out') === 3 && C.faroOrder(8, 'in') === 6, 'faro orders');
ok(C.orderOfTwo(51) === 8 && C.orderOfTwo(53) === 52, 'order of 2 modulo 51 and 53');
for (const m of [10, 14, 26, 30, 52, 100]) ok(C.faroOrder(m, 'out') === C.orderOfTwo(m - 1), `out-shuffle order of ${m} cards = order of 2 mod ${m - 1}`);
ok(C.faro(C.identity(6), 'out').join() === '1,4,2,5,3,6' && C.faro(C.identity(6), 'in').join() === '4,1,5,2,6,3', 'faro of six cards');
ok(C.faroOrder(2, 'out') === 1 && C.faroOrder(1, 'out') === 1, 'two cards: the out-shuffle changes nothing');
// 7. top-to-random: expected strong stationary time n H(n-1) + 1, and the bound P(T > t)
near(C.topToRandomMean(52), 235.978, 0.01, 'expected top-to-random time for 52 cards');
{ const b = C.topToRandomBound(52, 2000); let mean = 0; for (let t = 0; t < 2000; t++) mean += b[t]; near(mean, C.topToRandomMean(52), 0.05, 'sum of P(T > t) = E[T]'); ok(b[0] === 1 && b[2000] < 1e-6, 'bound starts at 1 and ends near 0'); }
near(C.topToRandomBound(2, 5)[2], 0.5, 1e-12, 'two cards: P(T > 2) = 1/2');
// 8. guessing: a perfectly shuffled deck gives H(52) = 4.54 hits on average whatever the strategy; one riffle gives far more
{ const r = C.rng(11); let u = 0, o = 0, s = 0; const R = 3000; for (let i = 0; i < R; i++) { u += C.guessGame(C.fisherYates(C.identity(52), r)); o += C.guessGame(C.riffle(C.identity(52), r)); s += C.guessGame(C.identity(52)); }
  near(u / R, 4.538, 0.25, 'uniform deck: about 4.54 correct'); ok(o / R > 15, `one riffle: ${o / R} correct`); ok(s / R === 52, 'sorted deck: all 52'); }
// 9. Fisher-Yates is uniform; the naive swap is not: 27 outcomes cannot split evenly into 6 orders
{ const c = C.naiveCounts(3); ok(c.size === 6 && [...c.values()].sort().join() === '4,4,4,5,5,5', 'naive shuffle of 3 cards: counts 4,4,4,5,5,5 of 27'); ok(c.get('123') === 4 && c.get('231') === 5, 'identity 4, 231 gets 5');
  const c4 = C.naiveCounts(4); ok([...c4.values()].reduce((a, b) => a + b, 0) === 256 && new Set(c4.values()).size > 1, '4 cards: 256 outcomes, unequal');
  for (const m of [3, 4, 5, 6]) ok((m ** m) % C.factorial(m) !== 0, `${m}^${m} is not divisible by ${m}!`); ok((2 ** 2) % 2 === 0, 'n = 2: 4 divisible by 2, so 2 cards happen to be fair'); }
{ const M = C.naiveMatrix(3), c = C.naiveCounts(3); let p00 = 0; for (const [k, v] of c) if (k[0] === '1') p00 += v / 27; near(M[0][0], p00, 1e-12, 'matrix entry equals the enumerated chance that card 1 stays on top');
  for (const row of M) near(row.reduce((a, b) => a + b, 0), 1, 1e-12, 'each row of the bias matrix sums to 1');
  const M52 = C.naiveMatrix(52); let mx = 0; for (const row of M52) for (const v of row) mx = Math.max(mx, v * 52); ok(mx > 1.1 && mx < 1.5, `52 cards: some place is ${mx.toFixed(3)} times too likely`); }
{ const r = C.rng(3), cnt = new Map(); for (let i = 0; i < 60000; i++) { const k = C.fisherYates([1, 2, 3], r).join(''); cnt.set(k, (cnt.get(k) ?? 0) + 1); } ok(cnt.size === 6 && [...cnt.values()].every((v) => Math.abs(v - 10000) < 500), 'Fisher-Yates: six orders equally often'); }
// 10. slow shuffles: transpositions need about (1/2) n ln n; one overhand barely mixes
{ const r = C.rng(21); const o = C.mixCurve(52, 'overhand', 40, 20, r, 0.03); ok(o[1] > 0.9 && o[10] > 0.5, `overhand (cut chance 0.03) after 10 shuffles is still unmixed (${o[10].toFixed(2)})`); const tt = C.mixCurve(52, 'top', 100, 30, r); ok(tt[10] > 0.5 && tt[100] < 0.3, 'top-to-random: slow start, mixed within about a hundred steps (coarse score)'); ok(C.unmixedScore(C.identity(52).reverse()) > 0.99, 'a reversed deck is not mixed'); const rf = C.mixCurve(52, 'riffle', 10, 60, r); ok(rf[1] > 0.3 && rf[1] < 0.8 && rf[8] < 0.15, 'riffles: unmixed after one, mixed after eight'); }
near(C.randomDisplacement(52), 17.327, 0.01, 'mean displacement of a random deck');
console.log(`card-shuffling: ${n} checks passed`);
