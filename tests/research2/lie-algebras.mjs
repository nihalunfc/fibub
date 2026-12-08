// Lie algebras: checks against an independent Python implementation (sympy root data, exact fractions, orthogonal
// coordinates; reference values in lie-algebras.ref.json), known dimensions and Weyl group orders, and consistency checks.
import { readFileSync } from 'node:fs';
import * as L from '../../src/lib/sci/lie-algebras.ts';
const R = JSON.parse(readFileSync(new URL('./lie-algebras.ref.json', import.meta.url), 'utf8'));
let fails = 0, n = 0;
const check = (ok, msg) => { n++; if (!ok) fails++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); };
const alg = (t, k) => L.makeAlgebra(t, k);
const A = (s) => L.parseAlgebra(s).alg;
const dec = (alg, d) => d.map((x) => `${x.w.join(',')}:${x.mult}`).sort().join(' ');
// dimensions vs the independent Weyl formula
for (const [t, k, lab, dim] of R.dims) check(L.dimension(alg(t, k), lab) === BigInt(dim), `dim ${t}${k} ${JSON.stringify(lab)} = ${dim}`);
// weight systems
for (const [t, k, lab, count, total, set, maxm] of R.weights) {
  const a = alg(t, k), wm = L.weightMultiplicities(a, lab);
  const cnt = wm.reduce((s, x) => s + x.orbit, 0n), tot = wm.reduce((s, x) => s + x.orbit * x.mult, 0n), ms = [...new Set(wm.map((x) => Number(x.mult)))].sort((p, q) => p - q);
  check(cnt === BigInt(count) && tot === BigInt(total) && JSON.stringify(ms) === JSON.stringify(set) && Number(wm.reduce((m, x) => (x.mult > m ? x.mult : m), 0n)) === maxm, `weights of ${t}${k} ${JSON.stringify(lab)}: ${count} weights, total ${total}, max multiplicity ${maxm}`);
}
// tensor products
for (const [t, k, a, b, ref] of R.tensor) {
  const al = alg(t, k), got = L.tensor(al, a, b), want = ref.map(([w, m]) => ({ w, mult: m }));
  check(dec(al, got) === dec(al, want), `${t}${k}: ${JSON.stringify(a)} x ${JSON.stringify(b)} = ${L.decompText(al, got)}`);
}
// known facts
const E8 = A('E8'), SO10 = A('SO(10)'), SU5 = A('SU(5)'), SU3 = A('SU(3)');
check(L.dimension(E8, L.adjointLabels(E8)) === 248n && L.dimG(E8) === 248, 'E8 adjoint has dimension 248');
check(L.dimension(SO10, [0, 0, 0, 0, 1]) === 16n && L.dimension(SO10, [0, 0, 0, 1, 0]) === 16n && L.dimension(SO10, [1, 0, 0, 0, 0]) === 10n, 'SO(10): spinors 16, vector 10');
check(L.dimension(SU5, [0, 1, 0, 0]) === 10n && L.dimension(SU5, [0, 0, 0, 1]) === 5n, 'SU(5): 10 and 5-bar');
check(L.decompText(SU3, L.tensor(SU3, [1, 0], [0, 1])) === '8 ⊕ 1', 'SU(3): 3 x 3-bar = 8 + 1');
check(L.decompText(SU3, L.tensor(SU3, [1, 0], [1, 0])) === '6 ⊕ 3̄', 'SU(3): 3 x 3 = 6 + 3-bar');
check(L.decompText(SU3, L.tensor(SU3, [1, 1], [1, 1])) === '27 ⊕ 10 ⊕ 10̄ ⊕ 2·8 ⊕ 1', 'SU(3): 8 x 8 = 27 + 10 + 10-bar + 2 x 8 + 1');
check(L.decompText(SO10, L.tensor(SO10, [0, 0, 0, 0, 1], [0, 0, 0, 0, 1])) === '126̄ ⊕ 120 ⊕ 10' || L.decompText(SO10, L.tensor(SO10, [0, 0, 0, 0, 1], [0, 0, 0, 0, 1])) === '126 ⊕ 120 ⊕ 10', 'SO(10): 16 x 16 = 10 + 120 + 126');
const orders = [['A', 4, 120n], ['B', 3, 48n], ['C', 4, 384n], ['D', 4, 192n], ['E', 6, 51840n], ['E', 7, 2903040n], ['E', 8, 696729600n], ['F', 4, 1152n], ['G', 2, 12n]];
for (const [t, k, o] of orders) check(L.weylOrder(alg(t, k)) === o, `Weyl group order of ${t}${k} = ${o}`);
check(L.dimG(alg('G', 2)) === 14 && L.dimG(alg('F', 4)) === 52 && L.dimG(alg('E', 7)) === 133 && L.dimG(alg('D', 5)) === 45, 'dimensions of G2, F4, E7, D5');
check(JSON.stringify(L.cartanOf('G', 2)) === '[[2,-1],[-3,2]]' && JSON.stringify(L.cartanOf('B', 3)) === '[[2,-1,0],[-1,2,-2],[0,-1,2]]', 'Cartan matrices of G2 and B3 (rows = simple roots in Dynkin labels)');
check(L.dualCoxeter(SU5) === 5 && L.dualCoxeter(E8) === 30 && L.dualCoxeter(alg('G', 2)) === 4 && L.dualCoxeter(alg('C', 3)) === 4 && L.coxeterNumber(E8) === 30, 'dual Coxeter numbers: SU(5) 5, E8 30, G2 4, Sp(6) 4');
check(L.fracText(L.casimir(SU3, [1, 0])) === '8/3' && L.fracText(L.casimir(SU3, [1, 1])) === '6' && L.fracText(L.dynkinIndex(SU3, [1, 0])) === '1' && L.fracText(L.dynkinIndex(SU3, [3, 0])) === '15' && L.fracText(L.dynkinIndex(SU3, [1, 1])) === '6', 'SU(3) Casimir 8/3 and 6, Dynkin index 1, 15 and 6 (Slansky)');
check(L.fracText(L.casimir(E8, L.adjointLabels(E8))) === '60', 'Casimir of the adjoint is 2 h^vee (60 for E8)');
check(L.reality(SU3, [1, 1]) === 'real' && L.reality(SU3, [1, 0]) === 'complex' && L.reality(A('SU(2)'), [1]) === 'pseudoreal' && L.reality(A('Sp(4)'), [1, 0]) === 'pseudoreal' && L.reality(SO10, [0, 0, 0, 0, 1]) === 'complex' && L.reality(A('SO(8)'), [0, 0, 0, 1]) === 'real' && L.reality(A('E7'), [0, 0, 0, 0, 0, 0, 1]) === 'pseudoreal' && L.reality(A('E6'), [1, 0, 0, 0, 0, 0]) === 'complex', 'reality: SU(3) 8 real, 3 complex, SU(2) 2 and Sp(4) 4 pseudoreal, SO(10) 16 complex, SO(8) spinor real, E7 56 pseudoreal, E6 27 complex');
check(L.conjugate(SU5, [0, 1, 0, 0]).join() === '0,0,1,0' && L.conjugate(A('E6'), [1, 0, 0, 0, 0, 0]).join() === '0,0,0,0,0,1' && L.conjugate(A('SO(8)'), [0, 0, 0, 1]).join() === '0,0,0,1', 'conjugation: SU(5) 10 -> 10-bar, E6 27 -> 27-bar, SO(8) self-conjugate');
check(L.irrepName(SU3, [2, 1]) === '15' && L.irrepName(SU3, [4, 0]) === "15'" && L.irrepName(SU3, [0, 1]) === '3̄' && L.parseIrrep(SU3, "15'").join() === '4,0' && L.parseIrrep(SU5, '10bar').join() === '0,0,1,0', 'irrep names and parsing (primes, bars)');
check(L.parseAlgebra('so(10)').alg.name === 'D5' && L.parseAlgebra('Sp(4)').alg.name === 'C2' && L.parseAlgebra('USp(6)').alg.name === 'C3' && L.parseAlgebra('su3').alg.name === 'A2' && L.parseAlgebra('Spin(7)').alg.name === 'B3', 'names: SO(10) = D5, Sp(4) = C2, USp(6) = C3, SU(3) = A2, Spin(7) = B3');
// branching
{ const subs = L.regularSubalgebras(SU5); const sm = subs.find((s) => s.name.includes('node 3 of the Dynkin')); const b = L.branch(SU5, [0, 1, 0, 0], sm);
  const dims = b.terms.map((t) => t.reps.reduce((a, r, i) => a * L.dimension(b.components[i].alg, r), 1n)).sort((x, y) => (x < y ? -1 : 1)).join();
  check(b.components.length === 2 && b.u1 === 1 && dims === '1,3,6', `SU(5) -> SU(3) x SU(2) x U(1): 10 = (3,2) + (3bar,1) + (1,1) (dimensions ${dims})`); }
{ const E6 = A('E6'); const subs = L.regularSubalgebras(E6); const sm = subs.find((s) => s.name.startsWith('remove node 1 of the Dynkin')); const b = L.branch(E6, [1, 0, 0, 0, 0, 0], sm);
  const dims = b.terms.map((t) => t.reps.reduce((a, r, i) => a * L.dimension(b.components[i].alg, r), 1n)).sort((x, y) => (x < y ? -1 : 1)).join();
  check(b.components[0].alg.name === 'D5' && dims === '1,10,16', `E6 -> SO(10) x U(1): 27 = 16 + 10 + 1 (${dims})`); }
{ const b = L.branch(E8, L.adjointLabels(E8), L.regularSubalgebras(E8).find((s) => s.name.startsWith('remove node 8 of the extended'))); const tot = b.terms.reduce((s, t) => s + BigInt(t.mult) * t.reps.reduce((a, r, i) => a * L.dimension(b.components[i].alg, r), 1n), 0n);
  check(tot === 248n && b.components.length === 2, `E8 -> E7 x SU(2): 248 splits into pieces adding to ${tot}`); }
{ const d = L.principalSU2(SU3, [1, 1]); check(d.map((x) => x.w[0] + 1).sort().join() === '3,5', 'principal SU(2) in SU(3): 8 = 3 + 5'); }
// Casimir and Dynkin index in both normalisations; numpy values (C2 = (lam, lam + 2 rho) from the inverse Cartan matrix and root lengths, long roots 2).
{ const C = [['SU(2)', [2], 4], ['SU(3)', [1, 0], 8 / 3], ['SU(3)', [1, 1], 6], ['SU(5)', [0, 1, 0, 0], 7.2], ['SU(5)', [1, 0, 0, 1], 10], ['SO(10)', [0, 0, 0, 0, 1], 11.25], ['SO(10)', [0, 1, 0, 0, 0], 16], ['SO(10)', [0, 0, 0, 0, 2], 25],
    ['E6', [1, 0, 0, 0, 0, 0], 17 + 1 / 3], ['E6', [0, 1, 0, 0, 0, 0], 24], ['E6', [0, 0, 0, 0, 1, 0], 33 + 1 / 3], ['E7', [0, 0, 0, 0, 0, 0, 1], 28.5], ['G2', [1, 0], 4], ['G2', [0, 1], 8]];
  for (const [nm, lab, c2] of C) {
    const a = A(nm), cs = L.casimir(a, lab), ch = L.casimir(a, lab, 'half'), d = Number(L.dimension(a, lab)), g = L.dimG(a), val = (f) => Number(f.p) / Number(f.q);
    check(Math.abs(val(cs) - c2) < 1e-9 && Math.abs(val(ch) - c2 / 2) < 1e-9, `${nm} ${JSON.stringify(lab)}: C2 = ${c2.toFixed(4)} (Slansky), half = ${(c2 / 2).toFixed(4)}`);
    check(Math.abs(val(L.dynkinIndex(a, lab)) - (d * c2) / g) < 1e-9 && Math.abs(val(L.dynkinIndex(a, lab, 'half')) - (d * c2) / g / 2) < 1e-9, `${nm} ${JSON.stringify(lab)}: index = dim C2 / dim G, half is exactly half`);
  }
  const E6 = A('E6'), SU = (k) => A(`SU(${k})`);
  check(L.fracText(L.dynkinIndex(E6, [1, 0, 0, 0, 0, 0])) === '6' && L.fracText(L.dynkinIndex(E6, [1, 0, 0, 0, 0, 0], 'half')) === '3', 'E6 27: index 6 (Slansky) or 3 (half-normalised)');
  check(L.fracText(L.dynkinIndex(SU(5), [1, 0, 0, 0])) === '1' && L.fracText(L.dynkinIndex(SU(5), [1, 0, 0, 0], 'half')) === '1/2', 'SU(5) fundamental: index 1 or 1/2');
  check(L.fracText(L.casimir(SU(3), [1, 1], 'half')) === '3' && L.fracText(L.casimir(A('E8'), L.adjointLabels(A('E8')), 'half')) === '30', 'C2(adjoint) = h^v in the half normalisation (SU(3): 3, E8: 30)'); }
// Hypercharge for SU(5) -> SU(3) x SU(2) x U(1) (Q = T3 + Y; sum of Y over every full multiplet is zero; Y fixed by 5 = (3,1)_-1/3 + (1,2)_1/2)
{ const SU5 = A('SU(5)'), sub = L.regularSubalgebras(SU5).find((s) => /remove node 3 of the Dynkin/.test(s.name));
  const Ys = (nm) => { const b = L.branch(SU5, L.parseIrrep(SU5, nm), sub), Y = L.hypercharge(SU5, sub, b); return b.terms.map((t, i) => `(${t.reps.map((w, k) => L.dimension(b.components[k].alg, w)).join(',')})${L.fracText(Y[i])}`).sort().join(' '); };
  check(Ys('5') === '(1,2)1/2 (3,1)-1/3', '5 -> (3,1)_-1/3 + (1,2)_1/2');
  check(Ys('10') === '(1,1)1 (3,2)1/6 (3,1)-2/3'.split(' ').sort().join(' ').replace('(3,1)-2/3', '(3,1)-2/3'), '10 -> (3,2)_1/6 + (3bar,1)_-2/3 + (1,1)_1');
  check(Ys('24') === ['(1,1)0', '(1,3)0', '(8,1)0', '(3,2)-5/6', '(3,2)5/6'].sort().join(' '), '24 -> (8,1)_0 + (1,3)_0 + (1,1)_0 + (3,2)_-5/6 + (3bar,2)_5/6 (X and Y bosons)');
  check(Ys('15') === ['(3,2)1/6', '(6,1)-2/3', '(1,3)1'].sort().join(' '), '15 -> (3,2)_1/6 + (6,1)_-2/3 + (1,3)_1');
  // tracelessness: the sum of dim x Y over every term of any SU(5) rep is 0 (Y is a generator of SU(5))
  for (const nm of ['5', '10', '15', '24', '35', '40', '45', '50', '70']) { let tot = 0; try { const b = L.branch(SU5, L.parseIrrep(SU5, nm), sub), Y = L.hypercharge(SU5, sub, b); b.terms.forEach((t, i) => { tot += Number(t.mult) * t.reps.reduce((p, w, k) => p * Number(L.dimension(b.components[k].alg, w)), 1) * Number(Y[i].p) / Number(Y[i].q); }); check(Math.abs(tot) < 1e-12, `SU(5) ${nm}: sum of hypercharges is 0`); } catch (e) { check(false, `SU(5) ${nm}: ${e.message}`); } }
  check(L.hypercharge(A('SU(6)'), L.regularSubalgebras(A('SU(6)'))[0], L.branch(A('SU(6)'), [1, 0, 0, 0, 0], L.regularSubalgebras(A('SU(6)'))[0])) === null, 'hypercharge is only given for SU(5) -> SU(3) x SU(2) x U(1)'); }
// edge cases
for (const bad of ['SU(1)', 'SO(4)', 'E9', 'Sp(5)', 'xyz']) { let ok = false; try { L.parseAlgebra(bad); } catch (e) { ok = e instanceof L.LieError; } check(ok, `rejects "${bad}" with a plain message`); }
{ let ok = false; try { L.dimension(SU3, [1]); } catch (e) { ok = /needs 2 Dynkin labels/.test(e.message); } check(ok, 'wrong number of Dynkin labels gives a clear message'); }
console.log(fails ? `${fails} of ${n} FAILED` : `${n}/${n} checks pass`);
process.exit(fails ? 1 : 0);
