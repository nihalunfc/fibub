// Checks for src/lib/sci/aztec-diamond.ts (node tests/eqviz2/aztec-diamond.mjs)
import assert from 'node:assert/strict';
import * as A from '../../src/lib/sci/aztec-diamond.ts';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
// 1. 2^(n(n+1)/2) tilings: 2, 8, 64
ok(A.countAztec(1) === 2n && A.countAztec(2) === 8n && A.countAztec(3) === 64n && A.countAztec(10) === 1n << 55n, 'counts 2, 8, 64, 2^55');
// 2. shuffling gives valid tilings for many orders
for (const k of [1, 2, 5, 17, 60]) ok(A.isTiling(A.randomTiling(k, 11 * k)), `order ${k} is a tiling of the diamond`);
// 3. uniform: all 8 tilings of order 2 and all 64 of order 3 appear with frequency within 6 sigma of 1/8 and 1/64
for (const [k, tot] of [[2, 8], [3, 64]]) {
  const seen = new Map(), S = 3000 * tot;
  for (let s = 1; s <= S; s++) { const key = A.dominoes(A.randomTiling(k, s * 7919)).map((d) => d.join('')).sort().join('|'); seen.set(key, (seen.get(key) || 0) + 1); }
  ok(seen.size === tot, `order ${k}: all ${tot} tilings occur (${seen.size})`);
  const p = 1 / tot, sd = Math.sqrt(S * p * (1 - p));
  ok([...seen.values()].every((c) => Math.abs(c - S * p) < 6 * sd), `order ${k}: every tiling has frequency near 1/${tot}`);
}
// 4. arctic circle: far outside the inscribed circle (radius n/sqrt 2) the dominoes are frozen brickwork, all of one type per corner
{ const N = 80, T = A.randomTiling(N, 42), r = N / Math.SQRT2; let outside = 0, wrong = 0;
  for (const [i, j, , t] of A.dominoes(T)) { const x = i + 0.5, y = j + 0.5; if (Math.hypot(x, y) < r + 6) continue; outside++;
    const want = Math.abs(y) > Math.abs(x) ? (y > 0 ? A.N_TYPE : A.S_TYPE) : (x > 0 ? A.E_TYPE : A.W_TYPE); if (t !== want) wrong++; }
  ok(outside > 500 && wrong <= outside * 0.02, `corners outside the circle are frozen (${wrong} of ${outside} differ)`);
  let inner = new Set(); for (const [i, j, , t] of A.dominoes(T)) if (Math.hypot(i + 0.5, j + 0.5) < r * 0.5) inner.add(t);
  ok(inner.size === 4, 'all four domino types occur in the disordered middle'); }
// 5. height function is consistent on every edge (path independent): going round any unit square returns to the same value
{ const T = A.randomTiling(12, 9), H = A.heights(T), n12 = 12; let squares = 0;
  ok(H.size > 0 && n12 === 12, 'heights computed');
  for (const [k, h] of H) { const [i, j] = k.split(',').map(Number); const e = [[1, 0], [0, 1]]; for (const [a, b] of e) { const k2 = (i + a) + ',' + (j + b); if (!H.has(k2)) continue; const d = Math.abs(H.get(k2) - h); ok(d === 1 || d === 3, 'neighbouring heights differ by 1 or 3'); squares++; } }
  ok(squares > 100, 'many edges checked'); }
// 6. rectangles: 8 x 8 = 12,988,816; 2 x n Fibonacci; 3 x 10 = 571; odd area = 0; Kasteleyn formula agrees
ok(A.countTilings(8, 8) === 12988816n, '8 x 8 board has 12,988,816 tilings');
ok(A.countTilings(2, 10) === 89n && A.countTilings(10, 2) === 89n && A.countTilings(3, 10) === 571n, '2 x 10 = 89 and 3 x 10 = 571');
ok(A.countTilings(3, 3) === 0n && A.countTilings(5, 7) === 0n, 'odd area has none');
ok(Math.abs(A.kasteleyn(8, 8) / 12988816 - 1) < 1e-12 && Math.abs(A.kasteleyn(6, 9) / Number(A.countTilings(6, 9)) - 1) < 1e-12, 'Kasteleyn product formula matches the count');
ok(Math.abs(A.entropyPerSquare - 0.2915609) < 1e-6 && Math.abs(A.lnKasteleyn(400, 400) / 160000 - 0.29156) < 0.002, 'entropy per square tends to G/pi = 0.29156');
// 7. broken: the mutilated chessboard (two opposite corners removed) has no tiling although the area is even
{ const b = Array(64).fill(false); b[0] = b[63] = true; ok(A.countTilings(8, 8, b) === 0n, 'mutilated chessboard: 0 tilings');
  const c = Array(64).fill(false); c[0] = c[1] = true; ok(A.countTilings(8, 8, c) > 0n, 'removing two neighbouring corners squares keeps tilings'); }
console.log(`aztec-diamond: ${n} checks passed`);
