// Checks for src/lib/sci/lattice-reduction.ts against sympy (LLL, Gram-Schmidt, determinants), brute-force enumeration
// and mpmath (pslq, findpoly and the constants), numbers in lattice-reduction.ref.json made by a script.
// Run with `node tests/research2/lattice-reduction.mjs`.
import { readFileSync } from 'node:fs';
import * as L from '../../src/lib/sci/lattice-reduction.ts';
const REF = JSON.parse(readFileSync(new URL('./lattice-reduction.ref.json', import.meta.url), 'utf8'));
let fails = 0;
const ok = (c, msg) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${msg}`); if (!c) fails++; };
const M = (a) => a.map((r) => r.map(BigInt));
const same = (a, b) => JSON.stringify(a.map((r) => r.map(String))) === JSON.stringify(b.map((r) => r.map(String)));
// exact definition of LLL-reduced, from the integer Gram-Schmidt data
const reduced = (b, p, q) => { const { d, L: l } = L.gsoInt(b); for (let k = 2; k <= b.length; k++) { for (let j = 1; j < k; j++) if (2n * L.abs(l[k][j]) > d[j]) return false; if (q * d[k] * d[k - 2] < p * d[k - 1] ** 2n - q * l[k][k - 1] ** 2n) return false; } return true; };
// determinant of an integer matrix (Bareiss)
const det = (A) => { const n = A.length, a = A.map((r) => r.slice()); let sign = 1n, prev = 1n; for (let k = 0; k < n - 1; k++) { if (a[k][k] === 0n) { let s = k + 1; while (s < n && a[s][k] === 0n) s++; if (s === n) return 0n; [a[k], a[s]] = [a[s], a[k]]; sign = -sign; } for (let i = k + 1; i < n; i++) for (let j = k + 1; j < n; j++) a[i][j] = (a[i][j] * a[k][k] - a[i][k] * a[k][j]) / prev; prev = a[k][k]; } return sign * a[n - 1][n - 1]; };
const matmul = (A, B) => A.map((r) => B[0].map((_, j) => r.reduce((s, v, k) => s + v * B[k][j], 0n)));
// 1. LLL against sympy (delta 3/4), transform, reducedness, Gram determinant
REF.lll.forEach((c, i) => {
  const B = M(c.B), r = L.lll(B, [3n, 4n]);
  ok(same(r.basis, c.lll34), `LLL (delta 3/4) of random ${B.length}x${B[0].length} matrix #${i + 1} equals sympy's DomainMatrix.lll`);
  ok(same(matmul(r.U, B), r.basis) && L.abs(det(r.U)) === 1n, `  U * B = reduced basis and det U = +-1 (same lattice)`);
  ok(reduced(r.basis, 3n, 4n) && L.gsoInt(r.basis).d[B.length] === BigInt(c.gram_det), `  exact Lovasz and size-reduction conditions hold; Gram determinant = ${c.gram_det}`);
});
// 2. Gram-Schmidt against sympy
REF.gso.forEach((c, i) => {
  const g = L.gso(M(c.B)), frac = (s) => { const [a, b] = s.split('/'); return Number(a) / Number(b || 1); };
  ok(g.bstar2.every((v, k) => Math.abs(v - frac(c.bstar2[k])) < 1e-9 * (1 + v)) && g.mu.every((r, a) => r.slice(0, a).every((v, k) => Math.abs(v - frac(c.mu[a][k])) < 1e-9)), `Gram-Schmidt of basis #${i + 1} matches sympy.GramSchmidt (mu and |b*|^2)`);
});
// 3. shortest and closest vectors against brute force
REF.svp.forEach((c, i) => {
  const s = L.shortestVector(M(c.B));
  ok(s.norm2 === BigInt(c.svp2) && s.complete, `shortest vector of random ${c.B.length}x${c.B[0].length} lattice #${i + 1}: |v|^2 = ${s.norm2} (brute force ${c.svp2})`);
  if (c.cvp2 !== null) { const r = L.closestVector(M(c.B), c.t.map(BigInt)); ok(r.exact.dist2 === BigInt(c.cvp2) && r.babai.dist2 >= r.exact.dist2, `closest vector #${i + 1}: distance^2 ${r.exact.dist2} (brute force ${c.cvp2}), Babai ${r.babai.dist2}`); }
});
// 4. integer relations and minimal polynomials against mpmath
for (const r of REF.rel) { const res = L.integerRelation(r.vals.map(BigInt), 50), want = r.pslq; ok(res.found && res.coefficients.every((v, k) => Number(v) === want[k]) , `relation "${r.name}": ${res.coefficients.join(', ')} (mpmath.pslq ${want.join(', ')})`); }
for (const p of REF.poly) { const res = L.minimalPolynomial(p.x, p.deg, 60), want = p.poly.slice().reverse(), sgn = Number(res.coefficients[0]) * want[0] < 0 || (res.coefficients[0] === 0n && Number(res.coefficients[res.coefficients.length - 1]) * want[want.length - 1] < 0) ? -1 : 1; ok(res.found && res.coefficients.every((v, k) => Number(v) * sgn === want[k]), `minimal polynomial of ${p.x}: ${res.text} (mpmath.findpoly ${p.poly.join(' ')})`); }
// 5. constants to 40 digits against mpmath (last digit may differ by 1 from the extra rounding of a sum)
for (const [k, v] of Object.entries(REF.const)) { const got = L.fixedValue(k, 40); ok(L.abs(got - BigInt(v)) <= 1n, `constant ${k} to 40 digits`); }
// 6. BKZ, knapsack and edge cases
{ const B = M([[1, 0, 0, 0, 1000003], [0, 1, 0, 0, 2000011], [0, 0, 1, 0, 3141592], [0, 0, 0, 1, 2718281], [0, 0, 0, 0, 10000000]]), l = L.lll(B).basis, k = L.bkz(B, 5), s = L.shortestVector(B);
  ok(L.norm2(k.basis[0]) <= L.norm2(l[0]) && L.norm2(k.basis[0]) === s.norm2 && L.abs(det(k.basis)) === L.abs(det(B)), `BKZ-5 first vector |b1|^2 = ${L.norm2(k.basis[0])} equals the exact shortest vector and det is kept`); }
{ const r = L.randomKnapsack(24, 48, 11), res = L.knapsack(r.a, r.s); ok(res.solution && res.sum === r.s, `knapsack: 24 weights of 48 bits (density ${res.density.toFixed(2)}) solved by LLL, subset sums to the target`); }
{ let e1 = null; try { L.lll(M([[1, 2], [2, 4]])); } catch (e) { e1 = e.message; } ok(e1 && /dependent/.test(e1), 'dependent rows give a friendly message'); }
{ let e1 = null; try { L.parseMatrix('1 2\n3 x'); } catch (e) { e1 = e.message; } ok(e1 && /not a whole number/.test(e1), 'bad entry gives a friendly message'); }
{ const b = M([[1, 0], [0, 1]]), r = L.babai(b, [7n, -3n]); ok(r.dist2 === 0n && r.vector[0] === 7n, 'Babai on Z^2 returns the target itself'); }
{ const big = M([[1n << 200n, 1], [3, 1n << 3n]]); const r = L.lll(big); ok(L.abs(det(r.basis)) === L.abs(det(big)), 'entries of 200 bits are handled exactly (determinant kept)'); }
if (fails) { console.log(`${fails} FAILED`); process.exit(1); } else console.log('all PASS');
