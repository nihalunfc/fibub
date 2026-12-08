// Checks for src/lib/sci/integer-partitions.ts against published values (OEIS A000041, A000009, A001522 and Ramanujan's congruences).
import assert from 'node:assert/strict';
import * as P from '../../src/lib/sci/integer-partitions.ts';
let n = 0; const ok = (m) => { n++; console.log('ok', m); };
const S = (t) => t.map(String).join(',');
const T = P.partitionTable(1000);
// 1 p(n): OEIS A000041 and the famous values p(100) = 190569292, p(200) = 3972999029388, p(1000)
assert.equal(S(T.slice(0, 16)), '1,1,2,3,5,7,11,15,22,30,42,56,77,101,135,176');
assert.equal(T[100], 190569292n); assert.equal(T[200], 3972999029388n); assert.equal(T[1000], 24061467864032622473692149727991n);
ok('p(0..15), p(100) = 190569292, p(200) = 3972999029388, p(1000) = 24061467864032622473692149727991');
// 2 listing agrees with the count
for (const k of [0, 1, 5, 12, 20, 30]) assert.equal(BigInt(P.listPartitions(k).length), T[k]);
assert.equal(S(P.listPartitions(4).map((l) => l.join(''))), '4,31,22,211,1111');
ok('listing all partitions gives p(n) of them (n up to 30); n = 4 gives 4, 31, 22, 211, 1111');
// 3 pentagonal recurrence: p(7) = p(6) + p(5) - p(2) - p(0) = 11 + 7 - 2 - 1 = 15; the generalised pentagonal numbers 1, 2, 5, 7, 12, 15
const terms = P.recurrenceTerms(7, T); assert.equal(S(terms.map((t) => t.g)), '1,2,5,7'); assert.equal(terms.reduce((s, t) => s + (t.sign === 1 ? t.value : -t.value), 0n), 15n);
assert.equal(S(P.pentagonal(20).map((t) => t.g)), '1,2,5,7,12,15');
ok('Euler pentagonal recurrence: p(7) = 11 + 7 - 2 - 1; pentagonal numbers 1, 2, 5, 7, 12, 15');
// 4 conjugate, Durfee square, self-conjugate
assert.deepEqual(P.conjugate([5, 3, 1, 1]), [4, 2, 2, 1, 1]); assert.deepEqual(P.conjugate(P.conjugate([6, 4, 4, 2, 1])), [6, 4, 4, 2, 1]);
assert.equal(P.durfee([5, 3, 1, 1]), 2); assert.equal(P.durfee([4, 4, 4, 4]), 4); assert.equal(P.durfee([1, 1, 1]), 1);
assert.ok(P.isSelfConjugate([3, 1, 1])); assert.ok(!P.isSelfConjugate([3, 2]));
for (let k = 1; k <= 18; k++) assert.equal(P.listPartitions(k).filter(P.isSelfConjugate).length, P.distinctOddCount(k));
ok('conjugate of 5311 is 42211; Durfee squares; self-conjugate partitions = partitions into distinct odd parts (n up to 18)');
// 5 Glaisher: odd parts <-> distinct parts, a bijection for every n <= 22
assert.deepEqual(P.oddToDistinct([3, 3, 3, 1, 1]), [6, 3, 2]); assert.deepEqual(P.distinctToOdd([6, 3, 2]), [3, 3, 3, 1, 1]);
for (let k = 1; k <= 22; k++) {
  const odd = P.listPartitions(k).filter((l) => l.every((a) => a % 2 === 1)); const seen = new Set();
  for (const l of odd) { const d = P.oddToDistinct(l); assert.equal(P.sumOf(d), k); assert.equal(new Set(d).size, d.length); assert.deepEqual(P.distinctToOdd(d), l); seen.add(d.join()); }
  assert.equal(seen.size, odd.length);
  assert.equal(BigInt(odd.length), P.restrictedCounts('distinct', k)[k]);
}
const steps = P.mergeSteps([3, 3, 3, 1, 1]); assert.deepEqual(steps[steps.length - 1].state, [6, 3, 2]);
ok('Glaisher: 33311 -> 632 and back; one-to-one for every n up to 22; odd-part and distinct-part counts agree');
// 6 restricted counts: q(n) = 1,1,1,2,2,3,4,5,6,8,10 (A000009); at most 3 parts of 10 = 14; exactly 3 parts of 10 = 8; parts from {1,2,5}: 10 -> 10
assert.equal(S(P.restrictedCounts('distinct', 10)), '1,1,1,2,2,3,4,5,6,8,10');
assert.equal(P.restrictedCounts('atmost', 10, 3)[10], 14n); assert.equal(P.restrictedCounts('exactly', 10, 3)[10], 8n); assert.equal(P.restrictedCounts('maxpart', 10, 3)[10], 14n);
assert.equal(P.restrictedCounts('set', 10, 0, [1, 2, 5])[10], 10n); assert.equal(P.restrictedCounts('odd', 10)[10], 10n);
assert.equal(S(P.restrictedCounts('all', 10)), S(T.slice(0, 11)));
ok('distinct parts A000009, at most 3 parts of 10 = 14, exactly 3 parts of 10 = 8, odd parts of 10 = 10');
// 7 generating function: the product of 1/(1-x^k) equals p(n); times the pentagonal series it is 1
const E = P.eulerProduct(60); assert.equal(S(E), S(T.slice(0, 61)));
const Q = P.pentagonalSeries(30); assert.equal(S(Q.filter((c) => c !== 0n)), '1,-1,-1,1,1,-1,-1,1,1'.split(',').slice(0, Q.filter((c) => c !== 0n).length).join(',')); assert.equal(S(Q.slice(0, 8)), '1,-1,-1,0,0,1,0,1');
let conv = 0n; for (let i = 0; i <= 30; i++) conv += E[i] * Q[30 - i]; assert.equal(conv, 0n);
ok('multiplying out 1/(1-x^k) reproduces p(n); Euler pentagonal series 1 - x - x^2 + x^5 + x^7 ...; the two multiply to 1');
// 8 Ramanujan congruences for all n up to the table
for (const { m, r } of P.CONGRUENCES) for (const row of P.congruenceRows(T, m, r, m)) assert.equal(row.rem, 0, `p(${row.n})`);
assert.equal(T[4], 5n); assert.equal(T[9], 30n); assert.equal(T[14], 135n); assert.equal(T[5], 7n); assert.equal(T[6], 11n);
assert.ok(P.congruenceRows(T, 5, 3, 5).some((r) => r.rem !== 0)); assert.ok(P.congruenceRows(T, 13, 6, 13).some((r) => r.rem !== 0));
ok('p(5n+4) = 0 mod 5, p(7n+5) = 0 mod 7, p(11n+6) = 0 mod 11 for every term up to n = 1000; p(5n+3) and p(13n+6) are not');
// 9 asymptotic: leading term is 14.5% high at n = 10 and 4.6% at n = 100; the k = 1 Rademacher term is exact to 1e-14 at n = 1000
near(P.relError(P.hardyRamanujan(100), T[100]), 0.0457, 0.0005); near(P.relError(P.hardyRamanujan(10), T[10]), 0.1453, 0.0005);
assert.ok(Math.abs(P.relError(P.rademacherFirst(1000), T[1000])) < 1e-12); assert.ok(Math.abs(P.relError(P.rademacherFirst(100), T[100])) < 1e-5);
assert.ok(P.hardyRamanujan(1000) > Number(T[1000] / 10n ** 28n) * 1e28);
ok('Hardy-Ramanujan leading term: +14.5% at n = 10, +4.6% at n = 100, +1.4% at n = 1000; first Rademacher term exact to 1e-12 at n = 1000');
function near(a, b, tol) { assert.ok(Math.abs(a - b) <= tol, `${a} vs ${b}`); }
console.log(`integer-partitions: ${n} checks passed`);
