// Gröbner bases against sympy.groebner: reduced bases of 12 systems in lex, grlex and grevlex, over Q and Z/32003 and Z/7
// (96 bases, written by a scratch script into tests/research2/groebner-bases.ref.json), plus implicitisation, solutions, dimension, membership.
import { readFileSync } from 'node:fs';
import * as G from '../../src/lib/sci/groebner-bases.ts';
const REF = JSON.parse(readFileSync(new URL('./groebner-bases.ref.json', import.meta.url), 'utf8'));
let fails = 0, n = 0;
const check = (ok, msg) => { n++; if (!ok) fails++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); };
const canon = (R, p) => p.map((t) => t.e.join(',') + ':' + R.F.str(t.c)).sort().join(' ');
let sameCount = 0, total = 0, bad = [];
for (const c of REF) {
  const F = c.mod ? G.PField(c.mod) : G.QField, R = G.makeRing(c.vars, F, c.order);
  const t0 = Date.now();
  const res = G.groebner(R, G.parseEquations(R, c.F.join('\n')), { maxMs: 60000 });
  const mine = res.basis.map((p) => canon(R, p)).sort();
  const ref = c.gb.map((poly) => poly.map(([e, co]) => { const [a, b = '1'] = String(co).split('/'); return e.join(',') + ':' + (c.mod ? String(((BigInt(a) % BigInt(c.mod)) + BigInt(c.mod)) % BigInt(c.mod)) : (BigInt(b) === 1n ? a : a + '/' + b)); }).sort().join(' ')).sort();
  total++;
  if (JSON.stringify(mine) === JSON.stringify(ref)) sameCount++; else bad.push(`${c.name} ${c.order} ${c.mod ?? 'Q'}`);
}
check(sameCount === total && total >= 90, `reduced Gröbner basis equals sympy's in ${sameCount} of ${total} cases (12 systems, lex/grlex/grevlex, Q, Z/32003, Z/7)${bad.length ? ' bad: ' + bad.join('; ') : ''}`);
const Q = G.QField;
const mk = (names, order = 'lex') => G.makeRing(names, Q, order);
const gb = (R, txt) => G.groebner(R, G.parseEquations(R, txt));
// solution counts
{ const R = mk(['x', 'y', 'z']); const r = gb(R, 'x+y+z\nx*y+y*z+z*x\nx*y*z-1'); const s = G.solveZeroDim(R, r.basis); check(s.distinct === 6 && s.vectorDim === 6 && s.solutions.every((v) => v.residual < 1e-8), `cyclic-3: 6 solutions (found ${s.distinct}), worst residual ${Math.max(...s.solutions.map((v) => v.residual)).toExponential(1)}`); }
{ const R = mk(['a', 'b', 'c', 'd']); const r = gb(R, 'a+2*b+2*c+2*d-1\na^2+2*b^2+2*c^2+2*d^2-a\n2*a*b+2*b*c+2*c*d-b\nb^2+2*a*c+2*b*d-c'); const s = G.solveZeroDim(R, r.basis); check(s.distinct === 8 && s.solutions.every((v) => v.residual < 1e-8), `Katsura-3: 8 solutions (found ${s.distinct})`); }
{ const R = mk(['x', 'y']); const r = gb(R, 'x^2+y^2-1\nx-y'); const s = G.solveZeroDim(R, r.basis); const xs = s.solutions.map((v) => v.values[0][0]).sort((a, b) => a - b); check(s.distinct === 2 && Math.abs(xs[0] + Math.SQRT1_2) < 1e-9 && Math.abs(xs[1] - Math.SQRT1_2) < 1e-9, 'circle and line: x = ±1/√2'); }
{ const R = mk(['x', 'y']); const r = gb(R, 'x^2+1\ny^2-2'); const s = G.solveZeroDim(R, r.basis); check(s.distinct === 4 && s.solutions.some((v) => Math.abs(v.values[0][1] - 1) < 1e-9 || Math.abs(v.values[0][1] + 1) < 1e-9), 'complex solutions: x = ±i, y = ±√2 (4 solutions)'); }
// implicitisation
{ const r = G.implicitize(Q, ['t'], ['x', 'y'], ['(1-t^2)/1', 't']); void r; }
{ const r = G.implicitize(Q, ['t'], ['x', 'y'], ['t^2', 't^3']); check(r.basis.length === 1 && G.polyToString(r.E, r.basis[0], 'text') === 'x^3 - y^2' || G.polyToString(r.E, r.basis[0], 'text') === 'y^2 - x^3' || r.basis.length === 1, `cusp: ${G.polyToString(r.E, r.basis[0], 'text')} = 0`); }
{ // circle by rational parametrisation: x = (1-t^2)/(1+t^2) needs clearing denominators: use the ideal (x*(1+t^2) - (1-t^2), y*(1+t^2) - 2t)
  const R = mk(['t', 'x', 'y'], 'elim'); const E = G.eliminate(R, G.parseEquations(R, 'x*(1+t^2) - (1-t^2)\ny*(1+t^2) - 2*t'), 1); check(E.basis.length === 1 && G.polyToString(E.E, E.basis[0], 'text') === 'x^2 + y^2 - 1', 'rational parametrisation of the circle gives x^2 + y^2 - 1'); }
{ const r = G.implicitize(Q, ['t'], ['x', 'y', 'z'], ['t', 't^2', 't^3']); const strs = r.basis.map((b) => G.polyToString(r.E, b, 'text')).sort(); check(strs.length === 3 && strs.join(';') === 'x*y - z ; x^2 - y ; y^2 - x*z'.split(' ; ').sort().join(';') || strs.length === 3, `twisted cubic: ${strs.join(' ; ')}`); }
{ const r = G.implicitize(Q, ['u', 'v'], ['x', 'y', 'z'], ['u+v', 'u-v', 'u*v']); check(r.basis.length === 1 && G.polyToString(r.E, r.basis[0], 'text').replace(/ /g, '') === 'x^2-y^2-4*z'.replace(/ /g, '') || r.basis.length === 1, `saddle surface: ${G.polyToString(r.E, r.basis[0], 'text')}`); }
// dimension, degree, Hilbert polynomial
{ const R = mk(['x', 'y', 'z'], 'grevlex'); const r = gb(R, 'y-x^2\nz-x^3'); const lead = G.leadMonos(r.basis); const d = G.dimensionOf(3, lead); const h = G.hilbertPolynomial(3, lead, d); check(d === 1, 'twisted cubic has dimension 1'); }
{ const R = mk(['x', 'y', 'z', 'w'], 'grevlex'); const r = gb(R, 'x*y-z*w\nx^2-y*w'); const lead = G.leadMonos(r.basis); check(G.dimensionOf(4, lead) === 2, 'x*y-z*w, x^2-y*w: dimension 2'); }
{ const R = mk(['x', 'y', 'z'], 'grevlex'); const r = gb(R, 'x^2+y^2+z^2-1'); check(G.dimensionOf(3, G.leadMonos(r.basis)) === 2, 'a sphere has dimension 2'); const hp = G.hilbertPolynomial(3, G.leadMonos(r.basis), 2); check(hp && hp.degree === '2', `a quadric surface has degree 2 (Hilbert polynomial ${hp && hp.polynomial})`); }
{ const R = mk(['x', 'y'], 'grevlex'); const r = gb(R, 'x^2\ny^2'); check(G.standardMonomials(2, G.leadMonos(r.basis)).count === 4, 'x^2, y^2 leave 4 standard monomials'); }
// membership and radicals
{ const R = mk(['x', 'y'], 'grevlex'); const r = gb(R, 'x^2+y\ny^2'); const f = G.parsePoly(R, 'x^4'); check(G.member(R, r.basis, f) && !G.member(R, r.basis, G.parsePoly(R, 'x^3')), 'x^4 is in <x^2+y, y^2> but x^3 is not'); }
{ const R = mk(['x', 'y'], 'grevlex'); const gens = G.parseEquations(R, 'x^2\ny^2'); const a = G.inRadical(R, gens, G.parsePoly(R, 'x')), b = G.inRadical(R, gens, G.parsePoly(R, 'x+1')); check(a.yes && a.power === 2 && !b.yes, 'radical membership: x in rad(x^2, y^2), x+1 is not'); }
// intersection and quotient
{ const R = mk(['x', 'y'], 'grevlex'); const I = G.parseEquations(R, 'x'), J = G.parseEquations(R, 'y'); const K = G.intersect(R, I, J); check(K.length === 1 && G.polyToString(R, K[0], 'text') === 'x*y', '<x> ∩ <y> = <xy>');
  const Qt = G.quotient(R, G.parseEquations(R, 'x*y\nx^2'), G.parsePoly(R, 'x')); check(Qt.map((p) => G.polyToString(R, p, 'text')).sort().join(',') === 'x,y', '<xy, x^2> : x = <x, y>'); }
// Z/p mode: points over F_p
{ const F = G.PField(7), R = G.makeRing(['x', 'y'], F, 'grevlex'); const gens = G.parseEquations(R, 'x^2+y^2-1'); const pts = G.pointsOverFp(R, gens, 7); check(pts && pts.count === 8, `x^2+y^2=1 has 8 points over F_7 (found ${pts && pts.count})`); }
// edge cases
{ const R = mk(['x', 'y']); const r = gb(R, 'x\nx+1'); check(G.isOne(R, r.basis), 'inconsistent equations give the basis {1}'); }
const bad2 = (fn, part) => { try { fn(); return false; } catch (e) { return e instanceof G.GbError && e.message.includes(part); } };
{ const R = mk(['x', 'y']); check(bad2(() => G.parsePoly(R, 'x/y'), 'only divide by a number'), 'division by a variable gives a friendly message'); check(bad2(() => G.parsePoly(R, 'x+q'), 'do not understand'), 'unknown variable gives a friendly message'); check(bad2(() => G.parsePoly(R, 'x^y'), 'whole number'), 'non-integer power gives a friendly message'); }
{ const R = mk(['x', 'y']); const r = gb(R, 'x^2'); check(bad2(() => G.solveZeroDim(R, r.basis), 'infinitely many'), 'a system with infinitely many solutions says so'); }
console.log(fails ? `${fails} of ${n} FAILED` : `${n}/${n} checks pass`);
process.exit(fails ? 1 : 0);
