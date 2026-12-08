// Elliptic curves against an independent Python implementation (Fractions, brute-force point counts): invariants, scalar multiples,
// point counts, plus Hasse, BSGS vs naive counts, torsion of known curves, canonical height of 37a, a_p, ECDH.
// Reference values were written by a scratch script into tests/research2/elliptic-curves.ref.json.
import { readFileSync } from 'node:fs';
import * as C from '../../src/lib/sci/elliptic-curves-research.ts';
const REF = JSON.parse(readFileSync(new URL('./elliptic-curves.ref.json', import.meta.url), 'utf8'));
let fails = 0, n = 0;
const check = (ok, msg) => { n++; if (!ok) fails++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); };
const A = (...v) => v.map(BigInt);
for (const e of REF) {
  const a = A(...e.a), I = C.invariants(a);
  check(I.disc.toString() === e.disc && I.c4.toString() === e.c4 && I.c6.toString() === e.c6 && C.jInvariant(a) === e.j, `${e.name}: discriminant ${e.disc}, c4, c6 and j = ${e.j}`);
  if (e.P) { const E = C.curveQ(a), P = C.parsePointQ(`(${e.P[0]}, ${e.P[1]})`); const m = C.multiples(a, P, 8).map((x) => x.point); const want = e.mult.slice(0, m.length).map((s) => s.replace(/Fraction\(/g, '')); check(m.every((s, i) => s === want[i]), `${e.name}: 1P..${m.length}P agree with the independent implementation`); }
  const bad = Object.entries(e.counts).filter(([p, c]) => C.countNaive(a, +p) !== c);
  check(bad.length === 0, `${e.name}: point counts over F_p for p = ${Object.keys(e.counts).join(', ')}`);
}
// Hasse bound for many primes
{ let ok = true; for (const a of [A(1, 2, 3, 4, 5), A(0, 0, 1, -1, 0), A(0, 0, 0, 1, 1)]) for (let p = 5; p < 400; p++) if (C.isProbablePrime(BigInt(p)) && !C.singularMod(a, p)) { const c = C.countNaive(a, p); if ((c - p - 1) ** 2 > 4 * p) ok = false; } check(ok, 'Hasse bound |#E(F_p) − p − 1| ≤ 2√p for 3 curves and all primes below 400'); }
// BSGS equals the direct count on primes around 10^6
{ let ok = true; for (const a of [A(1, 2, 3, 4, 5), A(0, 0, 1, -1, 0)]) for (const p of [100003n, 1000003n, 999983n]) { const r = C.countBsgs(a, p); if (r.n !== BigInt(C.countNaive(a, Number(p)))) ok = false; } check(ok, 'baby-step giant-step count equals the direct count (primes near 10^5 and 10^6)'); }
{ const r = C.countPoints(A(0, 0, 0, 1, 1), 1000000007n); check(r.hasse.ok && r.method.includes('baby-step'), `#E(F_(10^9+7)) = ${r.n} found by BSGS inside the Hasse interval`); }
// Group structure over F_p: y^2 = x^3 - x mod 13 has 16 points? use brute force reference
{ const all = C.allPoints(A(0, 0, 0, -1, 0), 13); check(all.length + 1 === C.countNaive(A(0, 0, 0, -1, 0), 13) && C.groupStructure(A(0, 0, 0, -1, 0), 13n, 16n).text.length > 0, 'y² = x³ − x over F_13: all points listed match the count'); const g = C.groupStructure(A(0, 0, 0, -1, 0), 13n, 16n); check(g.text === 'Z/4 × Z/4', `y² = x³ − x over F_13 has group ${g.text}`); }
// torsion over Q
const tor = (...v) => C.torsionQ(A(...v));
check(tor(0, 0, 0, -1, 0).order === 4 && tor(0, 0, 0, -1, 0).structure === 'Z/2 × Z/2', 'y² = x³ − x: torsion Z/2 × Z/2');
check(tor(0, 0, 0, 0, 1).order === 6 && tor(0, 0, 0, 0, 1).structure === 'cyclic Z/6', 'y² = x³ + 1: torsion Z/6');
check(tor(0, -1, 1, -10, -20).order === 5, '11a: torsion Z/5');
check(tor(1, 1, 1, -10, -10).order === 8 && tor(1, 1, 1, -10, -10).structure === 'Z/2 × Z/4', '15a: torsion Z/2 × Z/4');
check(tor(0, 0, 1, -1, 0).order === 1, '37a: trivial torsion');
check(tor(1, 0, 1, 4, -6).order === 6, '14a: torsion Z/6');
// reduction types and conductor
{ const r = C.reductionTypes(C.minimalModel(A(0, -1, 1, -10, -20)).a); check(r.conductor === 11n, '11a: conductor 11'); const r2 = C.reductionTypes(C.minimalModel(A(0, 0, 1, -1, 0)).a); check(r2.conductor === 37n, '37a: conductor 37'); }
// minimal model: scale 37a by u = 2 (a_i -> 2^i a_i) and recover disc 37
{ const big = [0n, 0n, 8n, -16n, 0n]; const m = C.minimalModel(big); check(C.invariants(m.a).disc === 37n, `a non-minimal model of 37a is reduced to discriminant ${C.invariants(m.a).disc}`); }
// canonical height of 37a P = (0,0): 0.0511114082399688 (value in the Sage documentation, computed there with a different algorithm)
{ const h = C.canonicalHeight(A(0, 0, 1, -1, 0), C.parsePointQ('(0,0)'), 9); check(Math.abs(h.value - 0.0511114082399688) < 2e-5, `canonical height of (0,0) on 37a = ${h.value.toFixed(6)} (Sage: 0.0511114)`); }
// a_p values of 11a and 37a
{ const t = C.apTable(A(0, -1, 1, -10, -20), 40).rows.map((r) => r.ap); check(t.slice(0, 6).join() === '-2,-1,1,-2,1,4', '11a: a_2..a_13 = -2, -1, 1, -2, 1, 4');
  const t37 = C.apTable(A(0, 0, 1, -1, 0), 50).rows.map((r) => r.ap); check(t37.slice(0, 8).join() === '-2,-3,-2,-1,-5,-2,0,0', '37a: a_2..a_19 = -2, -3, -2, -1, -5, -2, 0, 0'); }
// search for points of small height and group law identity
{ const E = C.curveQ(A(0, 0, 1, -1, 0)); const pts = C.searchPoints(A(0, 0, 1, -1, 0), 100, 6); check(pts.length >= 6 && pts.every((p) => C.onCurve(E, p)), `37a: ${pts.length} rational points found, all on the curve`); }
// ECDH toy example (textbook curve y^2 = x^3 + 2x + 2 over F_17, G = (5,1) of order 19)
{ const r = C.ecdhDemo(A(0, 0, 0, 2, 2), 17n, [5n, 1n], 3n, 7n); check(r.order === 19n && r.same && r.attackerFound === 3n, `ECDH on y² = x³ + 2x + 2 mod 17: order ${r.order}, shared secret agrees, discrete log of Alice's key = ${r.attackerFound}`); }
// edge cases
const bad = (fn, part) => { try { fn(); return false; } catch (e) { return e instanceof C.EcError && e.message.includes(part); } };
check(bad(() => C.countPoints(A(0, 0, 0, -1, 0), 15n), 'not a prime'), 'composite modulus gives a friendly message');
check(bad(() => C.countPoints(A(0, 0, 0, -1, 0), 3n) && C.countPoints(A(0, 0, 0, 0, 1), 3n), 'singular'), 'a curve that is singular mod p gives a friendly message');
check(bad(() => C.torsionQ(A(0, 0, 0, 0, 0)), 'singular'), 'y² = x³ is singular and is refused');
check(bad(() => C.parsePointQ('hello'), 'Write a point'), 'a point that cannot be read gives a friendly message');
console.log(fails ? `${fails} of ${n} FAILED` : `${n}/${n} checks pass`);
process.exit(fails ? 1 : 0);
