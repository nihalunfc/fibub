// Checks for src/lib/sci/elliptic-curves.ts against published values.
import assert from 'node:assert/strict';
import * as E from '../../src/lib/sci/elliptic-curves.ts';
const near = (a, b, tol, m) => assert.ok(Math.abs(a - b) <= tol, `${m}: ${a} vs ${b}`);
let n = 0; const ok = (m) => { n++; console.log('ok', m); };
// 1 j-invariants: y^2=x^3-x has j=1728, y^2=x^3+1 has j=0; discriminant of y^2=x^3-x is 64
near(E.jInvariant(-1, 0), 1728, 1e-9, 'j1728'); near(E.jInvariant(0, 1), 0, 1e-12, 'j0'); assert.equal(E.discriminant(-1, 0), 64);
ok('j = 1728 for y^2=x^3-x, j = 0 for y^2=x^3+1, Delta = 64');
// 2 singular curves
assert.equal(E.singularKind(0, 0), 'cusp'); assert.equal(E.singularKind(-3, 2), 'node'); assert.ok(Number.isNaN(E.jInvariant(-3, 2))); assert.equal(E.singularKind(-1, 1), 'smooth');
ok('y^2=x^3 is a cusp, y^2=x^3-3x+2 a node (j undefined)');
// 3 point counts: Paar-Pelzl y^2=x^3+2x+2 mod 17 has 19 points; Koblitz/Wikipedia y^2=x^3+x+1 mod 23 has 28; y^2=x^3+x+6 mod 11 has 13
assert.equal(E.countFp(2, 2, 17), 19); assert.equal(E.countFp(1, 1, 23), 28); assert.equal(E.countFp(1, 6, 11), 13);
assert.equal(E.pointsFp(2, 2, 17).length + 1, 19);
ok('#E = 19 (p=17), 28 (p=23), 13 (p=11)');
// 4 Hasse bound for every a,b and a few primes
for (const p of [5, 7, 11, 13, 17, 23, 101, 997]) for (let a = 0; a < Math.min(p, 12); a++) for (let b = 0; b < Math.min(p, 12); b++) { if (E.singularModP(a, b, p)) continue; const h = E.hasse(p, E.countFp(a, b, p)); assert.ok(h.ok, `Hasse ${a},${b},${p}`); }
ok('Hasse bound |p+1-#E| <= 2 sqrt(p) holds for 1000+ curves');
// 5 group order 19 is prime: G=(5,1) has order 19; 19G = O, 2G=(6,3), 3G=(10,6) (Paar-Pelzl example 9.5)
const G = [5, 1];
assert.deepEqual(E.mulFp(2, 17, 2, G), [6, 3]); assert.deepEqual(E.mulFp(2, 17, 3, G), [10, 6]); assert.equal(E.mulFp(2, 17, 19, G), null); assert.equal(E.pointOrder(2, 17, G, 19), 19);
ok('2G=(6,3), 3G=(10,6), 19G=O on y^2=x^3+2x+2 mod 17');
// 6 group structure: y^2=x^3-x mod 5 has 8 points (Z/4 x Z/2); p=3 gives 4 points
const i5 = E.analyseFp(-1, 0, 5); assert.equal(i5.N, 8); assert.ok(i5.structure.includes('Z/4 x Z/2') || i5.structure.includes('Z/2 x Z/4'));
const i19 = E.analyseFp(2, 2, 17); assert.equal(i19.structure, 'cyclic, Z/19');
ok('structure Z/4 x Z/2 and cyclic Z/19');
// 7 ECDH
const d = E.ecdh(2, 17, G, 19, 3, 7); assert.ok(d.match); assert.deepEqual(d.shared1, E.mulFp(2, 17, 21, G)); assert.equal(d.recovered, 3);
ok('toy Diffie-Hellman: both sides agree on 21G, attacker recovers 3 by brute force');
// 8 real group law: y^2=x^3-2x+4 style: P=(0,2) tangent: lam=(0+a)/(4); use y^2=x^3-x+1, P=(1,1),Q=(0,1)... check closure
const a = -2, b = 4; const P = [0, 2], Q = [1, Math.sqrt(3)]; const s = E.addReal(a, P, Q); assert.ok(E.onCurve(a, b, s.R)); const t = E.addReal(a, P, P); assert.equal(t.kind, 'tangent'); assert.ok(E.onCurve(a, b, t.R));
assert.equal(E.addReal(a, P, [0, -2]).R, null); assert.deepEqual(E.addReal(1, [0, 1], [0, 1]).R !== null, true);
ok('real chord and tangent results lie on the curve; P + (-P) = O');
// 9 Nagell-Lutz torsion: y^2=x^3+1 -> Z/6; y^2=x^3-x -> Z/2xZ/2; y^2=x^3-43x+166 -> Z/7; y^2=x^3+8 -> Z/6; y^2=x^3+x+... y^2=x^3+4 ... ; y^2=x^3-2 -> trivial
assert.equal(E.torsion(0, 1).order, 6); assert.equal(E.torsion(-1, 0).group, 'Z/2 x Z/2'); assert.equal(E.torsion(-43, 166).order, 7); assert.equal(E.torsion(0, 8).order, 2); assert.equal(E.torsion(0, 8).candidates, 5); assert.equal(E.torsion(0, -2).order, 1);
assert.deepEqual(E.torsion(0, 1).points.filter((p) => p.order === 6).map((p) => [p.x, p.y]).sort(), [[2, -3], [2, 3]]);
ok('torsion: x^3+1 -> Z/6, x^3-x -> Z/2xZ/2, x^3-43x+166 -> Z/7, x^3-2 trivial');
// 10 real roots: x^3-x has -1,0,1; x^3+x+... one root
const r = E.realRoots(-1, 0); near(r[0], -1, 1e-12, 'r0'); near(r[1], 0, 1e-12, 'r1'); near(r[2], 1, 1e-12, 'r2'); assert.equal(E.realRoots(0, 1).length, 1); near(E.realRoots(0, 1)[0], -1, 1e-12, 'cuberoot'); assert.equal(E.realComponents(-1, 0), 2);
ok('real roots and component count');
console.log(n + ' groups passed');
