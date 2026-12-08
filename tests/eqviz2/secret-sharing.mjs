// Checks for src/lib/sci/secret-sharing.ts (node tests/eqviz2/secret-sharing.mjs)
import assert from 'node:assert/strict';
import * as S from '../../src/lib/sci/secret-sharing.ts';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const eq = (a, b, m) => { assert.deepEqual(a, b, m); n++; };

// 1. Published worked example (Wikipedia, Shamir's secret sharing): p = 1613, f(x) = 1234 + 166x + 94x^2
{ const sh = S.sharesOf([1234, 166, 94], [1, 2, 3, 4, 5, 6], 1613);
  eq(sh.map((s) => s.y), [1494, 329, 965, 176, 1188, 775], 'shares of the Wikipedia example');
  eq(S.combine([sh[1], sh[3], sh[4]], 1613), 1234, 'shares 2, 4, 5 rebuild 1234'); }
// 2. Any k of n rebuild; k-1 shares are consistent with every secret (exactly one polynomial each)
{ const rng = S.seeded(7), p = 257, c = S.randomPoly(99, 3, p, rng), sh = S.sharesOf(c, [1, 2, 3, 4, 5], p);
  let all = true; for (let a = 0; a < 5; a++) for (let b = a + 1; b < 5; b++) for (let d = b + 1; d < 5; d++) all &&= S.combine([sh[a], sh[b], sh[d]], p) === 99;
  ok(all, 'all 10 triples give 99');
  const two = [sh[0], sh[3]]; const seen = new Set();
  for (let s = 0; s < p; s++) { const poly = S.interpGF([{ x: 0, y: s }, ...two], 7, p); seen.add(poly); S.interpGF([{ x: 0, y: s }, ...two], 0, p) === s || ok(false, 'passes through (0, s)'); }
  ok(seen.size > 100, 'k-1 shares: each of the 257 candidate secrets has its own curve through them'); }
// 3. Lagrange weights at 0 for x = 1, 2, 3 are 3, -3, 1 (over the integers)
{ const w = S.weightsAtZeroReal([1, 2, 3]); ok(Math.abs(w[0] - 3) < 1e-12 && Math.abs(w[1] + 3) < 1e-12 && Math.abs(w[2] - 1) < 1e-12, 'weights 3, -3, 1');
  const g = S.weightsAtZero([1, 2, 3], 257); eq(g, [3, 254, 1], 'same weights mod 257'); }
// 4. Modular inverse and powmod: 3 * 86 = 258 = 1 (mod 257); 2^31 - 1 is prime and 2^(p-1) = 1
{ eq(S.inv(3, 257), 86, 'inverse of 3 mod 257'); eq(S.powmod(2, 2147483646, 2147483647), 1, 'Fermat for 2^31-1'); ok(S.isPrime(2147483647) && S.isPrime(257) && !S.isPrime(1613 * 3), 'primes'); }
// 5. Text round trip in both fields, with UTF-8, with extra shares and different subsets
for (const tag of ['257', 'm31']) {
  const f = S.FIELDS[tag], msg = new TextEncoder().encode('Meet at noon, café ☕'), rng = S.seeded(11);
  const sh = S.splitBytes(msg, 3, 5, f, rng);
  eq(new TextDecoder().decode(S.combineShares([sh[4], sh[0], sh[2]]).data), 'Meet at noon, café ☕', `round trip in ${tag}`);
  eq(new TextDecoder().decode(S.combineShares(sh).data), 'Meet at noon, café ☕', `all shares in ${tag}`);
  let threw = false; try { S.combineShares([sh[0], sh[1]]); } catch { threw = true; } ok(threw, `two shares are refused in ${tag}`);
}
// 6. Edge cases: empty text, one byte, bad strings, mixed secrets
{ const f = S.FIELDS['257'], rng = S.seeded(3);
  eq(S.combineShares(S.splitBytes(new Uint8Array(0), 2, 3, f, rng).slice(0, 2)).data.length, 0, 'empty secret');
  eq(Array.from(S.combineShares(S.splitBytes(Uint8Array.of(255), 2, 2, f, rng)).data), [255], 'byte 255 (the largest, below 257)');
  let t = 0; for (const bad of ['hello', 'S1-257-2-1-3-0a', 'S1-257-2-1-1-fff']) { try { S.parseShare(bad); } catch { t++; } } eq(t, 3, 'bad share strings are refused');
  const a = S.splitBytes(Uint8Array.of(1, 2), 2, 2, f, rng), b = S.splitBytes(Uint8Array.of(9, 9, 9), 2, 2, f, rng); let m = false; try { S.combineShares([a[0], b[1]]); } catch { m = true; } ok(m, 'shares of different secrets are refused'); }
// 7. XOR n-of-n: all shares rebuild, one missing gives noise
{ const rng = S.seeded(5), d = new TextEncoder().encode('xor me'), sh = S.xorSplit(d, 4, rng);
  eq(S.xorCombine(sh), d, 'XOR of all four shares'); ok(S.toHex(S.xorCombine(sh.slice(1))) !== S.toHex(d), 'three shares are not the secret'); eq(S.fromHex(S.toHex(d)), d, 'hex round trip'); }
// 8. Broken: real-number shares leak. k = 2, top coefficient in [-10, 10], secret in [-100, 100]: a share at x = 1 narrows to width 20 of 200
{ const L = S.leakInterval([{ x: 1, y: 37 }], 10, 100); ok(Math.abs(L.lo - 27) < 1e-9 && Math.abs(L.hi - 47) < 1e-9 && L.width === 20 && L.of === 200, 'secret 37 with share (1, 37 + a) leaks 20 of 200');
  const far = S.leakInterval([{ x: 20, y: 50 }], 10, 100); ok(far.width === 200, 'a share at x = 20 leaks nothing here (the window is wider than the range)'); }
// 9. Broken: reusing the polynomial. Every person's two shares differ by s1 - s2
{ const rows = S.reuseDemo(100, 40, 3, [1, 2, 3, 4, 5], 257, S.seeded(9)); ok(rows.every((r) => r.diff === 60), 'difference is 60 at every x'); }
console.log(`secret-sharing: ${n} checks passed`);
