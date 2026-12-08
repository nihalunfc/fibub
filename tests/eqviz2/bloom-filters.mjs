// Checks for src/lib/sci/bloom-filters.ts (node tests/eqviz2/bloom-filters.mjs)
import assert from 'node:assert/strict';
import * as B from '../../src/lib/sci/bloom-filters.ts';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol, `${m}: got ${a}, want ${b}`);
const hex = (k, s) => B.murmur3(k, s);

// 1. MurmurHash3 x86_32 published test vectors
ok(hex('', 0) === 0 && hex('', 1) === 0x514e28b7 && hex('test', 0) === 0xba6bd213 && hex('Hello, world!', 1234) === 0xfaf6cdb3 && hex('aaaa', 0x9747b28c) === 0x5a97808a && hex('abc', 0) === 0xb3dd93fa && hex('The quick brown fox jumps over the lazy dog', 0x9747b28c) === 0x2fa826cd, 'murmur3 vectors');
// 2. formulas: optimal k = (m/n) ln 2; 1% needs 9.585 bits per item and k = 7; 0.1% needs 14.38 bits
near(B.bitsPerItem(0.01), 9.585058, 1e-5, 'bits per item for 1%'); near(B.bitsPerItem(0.001), 14.377588, 1e-5, 'bits per item for 0.1%');
near(B.optimalK(9586, 1000), 6.6446, 1e-3, 'optimal k = 6.64'); ok(B.bestIntK(9586, 1000) === 7, 'best whole k is 7');
near(B.fprApprox(9586, 1000, 7), 0.0100, 0.0002, 'formula gives about 1%');
// 3. at the optimum k the filter is half full of ones: (1 - e^(-kn/m)) = 1/2
near(1 - Math.exp((-B.optimalK(1000, 100) * 100) / 1000), 0.5, 1e-12, 'half the bits are set at the optimum');
// 4. no false negatives; measured false positive rate matches the formula
{ const b = new B.Bloom(9586, 7); for (let i = 0; i < 1000; i++) b.add('word' + i); let miss = 0; for (let i = 0; i < 1000; i++) if (!b.has('word' + i)) miss++; ok(miss === 0, 'no false negatives');
  const f = B.measureFpr(b, 40000); near(f, B.fprExact(9586, 1000, 7), 0.0025, `measured ${f} vs formula`); near(b.ones / 9586, 0.5, 0.03, 'about half the bits set'); }
// 5. broken: overfilled filter, m = 64, 500 items, k = 3: nearly every bit is set and false positives approach 1
{ const b = new B.Bloom(64, 3); for (let i = 0; i < 500; i++) b.add('x' + i); ok(b.ones >= 62, `bits set ${b.ones}`); ok(B.measureFpr(b, 2000) > 0.9, 'false positive rate near 1'); near(B.fprApprox(64, 500, 3), 1, 1e-6, 'formula says 1'); }
// 6. broken: plain filter cannot delete: clearing one word's bits makes other words vanish (false negatives)
{ const b = new B.Bloom(128, 3); const ws = Array.from({ length: 40 }, (_, i) => 'k' + i); ws.forEach((w) => b.add(w)); b.clearBits('k0'); const lost = ws.filter((w) => !b.has(w)); ok(lost.length > 1 && lost.includes('k0'), `${lost.length} words lost`); }
// 7. counting Bloom filter deletes safely
{ const c = new B.CountingBloom(256, 3); ['a', 'b', 'c', 'd', 'e'].forEach((w) => c.add(w)); ok(c.has('c'), 'c in'); ok(c.remove('c') === true, 'remove ran'); ok(!c.has('c'), 'c is gone'); ['a', 'b', 'd', 'e'].forEach((w) => ok(c.has(w), 'other word still there: ' + w)); ok(c.remove('zzz-not-there') === false, 'absent word is not removed'); }
// 8. count-min: never underestimates, and error is within e N / w for most words
{ const cm = new B.CountMin(4, 272); const R = (i) => 'w' + (i % 97); let N = 0; for (let i = 0; i < 5000; i++) { cm.add('w' + ((i * i + 7 * i) % 97)); N++; }
  let under = 0, within = 0, t = 0; for (const [w, c] of cm.truth) { const e = cm.estimate(w); if (e < c) under++; if (e - c <= cm.eps * N) within++; t++; } ok(under === 0, 'count-min never underestimates'); ok(within / t >= 0.95, `within eps N: ${within}/${t}`);
  near(cm.eps, Math.E / 272, 1e-15, 'eps = e/w'); near(cm.delta, Math.exp(-4), 1e-15, 'delta = e^-d'); void R; }
// 9. HyperLogLog: alpha constants, standard error 1.04/sqrt(m), mean error about 0.8 sigma over 40 runs
near(B.hllAlpha(16), 0.673, 0, 'alpha 16'); near(B.hllAlpha(1024), 0.7213 / (1 + 1.079 / 1024), 1e-15, 'alpha 1024');
{ let e = 0; for (let t = 0; t < 40; t++) e += Math.abs(B.fillHll(10, 40000, 'r' + t).estimate().value / 40000 - 1); e /= 40; near(B.fillHll(10, 1).stdError, 1.04 / 32, 1e-12, 'std error p=10'); ok(e < 1.04 / 32 * 1.2 && e > 1.04 / 32 * 0.4, `mean relative error ${e}`); }
// 10. HLL small range: 100 distinct items in 1024 registers are counted by linear counting to within 10%, and repeats do not change it
{ const h = B.fillHll(10, 100, 'q'), v = h.estimate(); ok(v.corrected, 'small-range correction used'); near(v.value / 100, 1, 0.1, 'about 100'); for (let i = 0; i < 100; i++) h.add('q-' + i); near(h.estimate().value, v.value, 0, 'repeats change nothing'); }
// 11. the Bloom false positive rate falls fast with bits: 10 bits per item with k = 7 gives 0.8%, 5 bits gives 9.2%
near(B.fprApprox(10000, 1000, 7), 0.00819, 2e-4, '10 bits per item'); near(B.fprApprox(5000, 1000, 3), 0.0919, 2e-3, '5 bits per item, k = 3');
console.log(`bloom-filters: ${n} checks passed`);
