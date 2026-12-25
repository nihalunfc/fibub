// Checks for src/lib/sci/lz-compression.ts (node tests/eqviz2/lz-compression.mjs)
import assert from 'node:assert/strict';
import * as Z from '../../src/lib/sci/lz-compression.ts';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol, `${m}: got ${a}, want ${b}`);
const same = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
// 1. LZW textbook example (Welch 1984; Wikipedia): TOBEORNOTTOBEORTOBEORNOT -> 84 79 66 69 79 82 78 79 84 256 258 260 265 259 261 263
{ const w = Z.lzw(Z.enc('TOBEORNOTTOBEORTOBEORNOT')); ok(w.tokens.map((t) => t.code).join(' ') === '84 79 66 69 79 82 78 79 84 256 258 260 265 259 261 263', `LZW codes ${w.tokens.map((t) => t.code).join(' ')}`); ok(w.tokens.length === 16 && w.bits === 16 * 9, 'LZW: 16 codes of 9 bits'); ok(w.entries[0].code === 256 && Z.dec(w.entries[0].str) === 'TO', 'first new phrase is TO = 256'); }
// 2. LZ78 textbook example ABBCBCABABCAABCAAB -> (0,A)(0,B)(2,C)(3,A)(2,A)(4,A)(6,B)
{ const t = Z.lz78(Z.enc('ABBCBCABABCAABCAAB')).tokens; ok(t.map((x) => `(${x.idx},${String.fromCharCode(x.ch)})`).join('') === '(0,A)(0,B)(2,C)(3,A)(2,A)(4,A)(6,B)', 'LZ78 tokens'); }
// 3. LZ77: abracadabra = 7 literals then copy "abra" from 7 back; an overlapping run copies from itself
{ const t = Z.lz77(Z.enc('abracadabra'), 64).tokens; ok(t.length === 8 && t[7].d === 7 && t[7].l === 4, 'LZ77 abracadabra: (7,4) at the end'); const r = Z.lz77(Z.enc('a'.repeat(100)), 64).tokens; ok(r.length === 2 && r[1].d === 1 && r[1].l === 99, `a x 100: literal then (1, 99)? ${JSON.stringify(r[1])}`); }
// 4. every method round-trips: English, runs, random bytes, empty, one byte, multi-byte text
const samples = ['', 'a', 'ab', 'to be or not to be, that is the question', 'abcabcabcabcabcabc', 'a'.repeat(1000), Z.randomText(500, 'abcdefghijklmnopqrstuvwxyz', 4), 'café über ☃ snow ☃ snow ☃', 'mississippi mississippi river'];
for (const s of samples) { const b = Z.enc(s);
  ok(same(Z.unlz77(Z.lz77(b, 256).tokens), b), `LZ77 round trip: ${s.slice(0, 20)}`); ok(same(Z.unlz78(Z.lz78(b).tokens), b), `LZ78 round trip: ${s.slice(0, 20)}`); ok(same(Z.unlzw(Z.lzw(b).tokens.map((t) => t.code)), b), `LZW round trip: ${s.slice(0, 20)}`); }
{ const r = Z.mulberry32(2), b = Uint8Array.from({ length: 2000 }, () => Math.floor(r() * 256)); ok(same(Z.unlz77(Z.lz77(b, 1024).tokens), b) && same(Z.unlz78(Z.lz78(b).tokens), b) && same(Z.unlzw(Z.lzw(b).tokens.map((t) => t.code)), b), 'random bytes round trip all three'); }
// 5. entropy: one symbol = 0, two equal = 1, uniform 256 = 8 bits, "aabb" = 1
near(Z.entropy0(Z.enc('aaaa')), 0, 1e-12, 'H of aaaa'); near(Z.entropy0(Z.enc('aabb')), 1, 1e-12, 'H of aabb'); near(Z.entropy0(Uint8Array.from({ length: 256 }, (_, i) => i)), 8, 1e-12, 'H of all bytes'); near(Z.entropy0(Z.enc('aaab')), -(0.75 * Math.log2(0.75) + 0.25 * Math.log2(0.25)), 1e-12, 'H of aaab = 0.8113');
// 6. repeated text compresses hugely, random text barely, tiny inputs grow
{ const rep = Z.sizes(Z.enc('abcdefgh'.repeat(125)), 4096); ok(rep.lz77 < rep.originalBits / 20, `repeated text: LZ77 ${rep.lz77} bits of ${rep.originalBits}`); ok(rep.lzw < rep.originalBits / 4, `repeated text: LZW ${rep.lzw} bits`);
  const rnd = Z.sizes(Z.enc(Z.randomText(1000, 'abcdefghijklmnopqrstuvwxyz', 9)), 4096); ok(rnd.lz77 > rnd.originalBits * 0.9, `random letters: LZ77 ${rnd.lz77} of ${rnd.originalBits}`); ok(rnd.h0 > 4.6 && rnd.h0 < 4.71, `random letters H0 ${rnd.h0} near log2 26 = 4.70`);
  const one = Z.sizes(Z.enc('xyz'), 4096); ok(one.lz77 > one.originalBits && one.lzw > one.originalBits && one.lz78 > one.originalBits, `3 bytes grow: ${one.lz77}, ${one.lz78}, ${one.lzw} bits vs 24`); }
// 7. NCD: identical texts are near 0, unrelated random texts near 1, similar text sits between
{ const a = Z.enc('The quick brown fox jumps over the lazy dog. '.repeat(6)), c = Z.enc(Z.randomText(270, 'abcdefghijklmnopqrstuvwxyz ', 5)), d = Z.enc(Z.randomText(270, 'abcdefghijklmnopqrstuvwxyz ', 6));
  const same0 = Z.ncd(a, a), diff = Z.ncd(c, d), sim = Z.ncd(Z.enc('the cat sat on the mat and looked at the dog'.repeat(3)), Z.enc('the cat sat on the mat and looked at the bird'.repeat(3)));
  ok(same0 < 0.2, `NCD(x, x) = ${same0}`); ok(diff > 0.9, `NCD of two unrelated random texts = ${diff}`); ok(sim < diff && sim > same0 - 0.05, `similar texts ${sim} are closer than unrelated ${diff}`); }
// 8. counting argument: 2^n files, only 2^n - 1 shorter ones; at most 2^(1-k) can shrink by k bits
near(Z.shrinkFraction(16, 1), 1, 1e-4, 'nearly all 16-bit files could shrink by 1 bit only if 65535/65536... (bound 1)'); near(Z.shrinkFraction(16, 8), 511 / 65536, 1e-12, 'shrink by 8 bits: at most 511/65536'); ok(Z.shrinkFraction(32, 8) < 1 / 127, 'shrink by 8 bits: under 1 in 127');
// 9. window size matters: a repeat 200 bytes back is found with window 256 but not with window 64
{ const t = Z.randomText(200, 'abcdefghijklmnopqrstuvwxyz', 12), s = Z.enc(t + t); ok(Z.lz77(s, 256).bits < Z.lz77(s, 64).bits - 800, `window 256 ${Z.lz77(s, 256).bits} vs window 64 ${Z.lz77(s, 64).bits}`); }
console.log(`lz-compression: ${n} checks passed`);
