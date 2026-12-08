// #T1638 Gaussian integers: pure-maths checks. Run with `node tests/eqviz2/gaussian-integers.mjs`.
import assert from 'node:assert/strict';
import * as G from '../../src/lib/sci/gaussian-integers.ts';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; console.log('PASS  gaussian-integers: ' + m); };
const eq = (a, b, m) => ok(JSON.stringify(a) === JSON.stringify(b), `${m} (${JSON.stringify(a)})`);
const rebuild = (R, f) => { let p = f.unit; for (const q of f.primes) for (let i = 0; i < q.e; i++) p = G.mul(R, p, q.p); return p; };

// 1 splitting of rational primes: 2 ramifies, p = 1 mod 4 splits, p = 3 mod 4 stays prime (inert)
eq([2, 3, 5, 7, 13, 11, 17, 19].map((p) => G.splitting('i', p)), ['ramified', 'inert', 'split', 'inert', 'split', 'inert', 'split', 'inert'], 'Z[i]: 2 ramified, 5, 13, 17 split, 3, 7, 11, 19 inert');
eq([2, 3, 7, 13, 5, 19, 31].map((p) => G.splitting('w', p)), ['inert', 'ramified', 'split', 'split', 'inert', 'split', 'split'], 'Z[w]: 3 ramified, 7, 13, 19, 31 split, 2, 5 inert');
// 2 factorisations: 5 = (2+i)(2-i) up to a unit, 3+4i = (2+i)^2, 18 = -i (1+i)^2 3^2... and the product always rebuilds the number
{ const f = G.factorise('i', [5, 0]); eq(f.primes.map((p) => [p.p, p.e]), [[[1, 2], 1], [[2, 1], 1]], '5 = unit (1+2i)(2+i)');
  const g = G.factorise('i', [3, 4]); eq(g.primes.map((p) => [p.p, p.e]), [[[2, 1], 2]], '3+4i = (2+i)^2');
  for (const x of [[18, 0], [-7, 24], [100, 75], [13, 84], [0, 7]]) ok(G.eqEl(rebuild('i', G.factorise('i', x)), x), `factors of ${x} multiply back to ${x}`); }
// 3 Eisenstein: 7 = (3+w)(3+2w) up to a unit (norm 7 each), 3 = -w (2+w)^2
{ const f = G.factorise('w', [7, 0]); eq(f.primes.map((p) => G.norm('w', p.p)), [7, 7], 'Eisenstein: 7 splits into two primes of norm 7'); ok(G.eqEl(rebuild('w', f), [7, 0]), '7 rebuilds from its Eisenstein factors');
  const t = G.factorise('w', [3, 0]); ok(t.primes.length === 1 && t.primes[0].e === 2 && G.norm('w', t.primes[0].p) === 3, '3 = unit times (a prime of norm 3) squared: 3 ramifies'); }
// 4 sums of two squares: r2(n) = 4 (d1 - d3), checked against direct counting
{ eq([0, 1, 2, 3, 4, 5, 25, 65, 325].map(G.r2), [1, 4, 4, 0, 4, 8, 12, 16, 24], 'r2(0..): 1, 4, 4, 0, 4, 8, 12, 16, 24 for n = 0, 1, 2, 3, 4, 5, 25, 65, 325');
  let good = true; for (let m = 1; m <= 300; m++) { let c = 0; for (let a = -18; a <= 18; a++) for (let b = -18; b <= 18; b++) if (a * a + b * b === m) c++; if (c !== G.r2(m)) good = false; } ok(good, 'r2(n) matches brute force counting for every n up to 300');
  let g2 = true; for (let m = 1; m <= 200; m++) { let c = 0; for (let a = -20; a <= 20; a++) for (let b = -20; b <= 20; b++) if (a * a - a * b + b * b === m) c++; if (c !== G.r3(m)) g2 = false; } ok(g2, 'Eisenstein r(n) = 6 (d1 - d2) matches brute force for n up to 200'); }
// 5 Euclid's algorithm: every remainder is smaller than the divisor; the gcd of 11+3i and 1+8i is a unit times 1 + 2i... verified by division
{ const e = G.euclid('i', [11, 3], [1, 8]); ok(e.steps.every((s) => G.norm('i', s.r) < G.norm('i', s.b)), 'Euclid in Z[i]: each remainder has a smaller norm than the divisor');
  ok(G.divmod('i', [11, 3], e.gcd).r.join() === '0,0' && G.divmod('i', [1, 8], e.gcd).r.join() === '0,0', `gcd(11+3i, 1+8i) = ${G.fmtEl('i', e.gcd)} divides both`);
  const w = G.euclid('w', [10, 3], [4, 5]); ok(w.steps.every((s) => G.norm('w', s.r) < G.norm('w', s.b)), 'Euclid in Z[w] also shrinks the norm every step'); }
// 6 nearest-point division: the remainder has norm at most half the divisor (Z[i]) or a third (Z[w])
{ let worstI = 0, worstW = 0; for (let a = -12; a <= 12; a++) for (let b = -12; b <= 12; b++) for (const y of [[3, 4], [5, 1], [2, 7]]) { const di = G.divmod('i', [a, b], y); worstI = Math.max(worstI, G.norm('i', di.r) / G.norm('i', y)); const dw = G.divmod('w', [a, b], y); worstW = Math.max(worstW, G.norm('w', dw.r) / G.norm('w', y)); }
  ok(worstI <= 0.5 + 1e-12 && worstW <= 1 / 3 + 1e-12, `worst remainder ratio ${worstI.toFixed(3)} (Z[i], bound 1/2) and ${worstW.toFixed(3)} (Z[w], bound 1/3)`); }
// 7 primes: 3 is prime in Z[i], 2 is not, 1+i is, 2+i is, 5 is not; units are not primes
ok(G.isPrimeEl('i', [3, 0]) && !G.isPrimeEl('i', [2, 0]) && G.isPrimeEl('i', [1, 1]) && G.isPrimeEl('i', [2, 1]) && !G.isPrimeEl('i', [5, 0]) && !G.isPrimeEl('i', [0, 1]) && G.isPrimeEl('i', [0, -7]), 'Z[i] primes: 3, 1+i, 2+i, -7i yes; 2, 5, i no');
ok(G.isPrimeEl('w', [2, 0]) && G.isPrimeEl('w', [0, 2]) && !G.isPrimeEl('w', [3, 0]) && G.isPrimeEl('w', [3, 1]) && !G.isPrimeEl('w', [7, 0]), 'Z[w] primes: 2, 2w, 3+w yes; 3 and 7 no');
// 8 Z[sqrt-5]: 6 = 2 * 3 = (1 + sqrt-5)(1 - sqrt-5), two different factorisations into irreducibles; 3 and 7 have only one
{ const f6 = G.factorisations5(6); eq(f6.length, 2, '6 has two factorisations into irreducibles in Z[sqrt-5]'); ok(f6.some((f) => f.labels.join() === '2,3') && f6.some((f) => f.labels.join() === '1 − √−5,1 + √−5'), 'they are 2 * 3 and (1 - sqrt-5)(1 + sqrt-5)');
  eq(G.factorisations5(21).length, 3, '21 = 3*7 = (4 + sqrt-5)(4 - sqrt-5) = (1 + 2 sqrt-5)(1 - 2 sqrt-5): three factorisations'); eq(G.factorisations5(7).length, 1, '7 is irreducible there: one factorisation');
  eq([G.n5(2, 0), G.n5(3, 0), G.n5(1, 1)], [4, 9, 6], 'norms of 2, 3 and 1 + sqrt-5 are 4, 9, 6 (no element has norm 2 or 3)'); }
console.log(`${n} checks passed`);
