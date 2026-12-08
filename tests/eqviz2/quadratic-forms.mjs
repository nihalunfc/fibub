// #T1637 Quadratic forms: pure-maths checks. Run with `node tests/eqviz2/quadratic-forms.mjs`.
import assert from 'node:assert/strict';
import * as Q from '../../src/lib/sci/quadratic-forms.ts';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; console.log('PASS  quadratic-forms: ' + m); };
const eq = (a, b, m) => ok(JSON.stringify(a) === JSON.stringify(b), `${m} (${JSON.stringify(a)})`);

// 1 class numbers of negative discriminants (Cox, Primes of the form x^2 + ny^2; Buell tables)
eq([-3, -4, -7, -8, -11, -19, -43, -67, -163].map(Q.classNumber), [1, 1, 1, 1, 1, 1, 1, 1, 1], 'the nine Heegner discriminants have class number 1');
eq([-15, -20, -23, -47, -71, -84, -231].map(Q.classNumber), [2, 2, 3, 5, 7, 4, 12], 'h(-15)=2, h(-20)=2, h(-23)=3, h(-47)=5, h(-71)=7, h(-84)=4, h(-231)=12');
// 2 the reduced forms of D = -23 are [1,1,6], [2,1,3], [2,-1,3]
eq(Q.reducedForms(-23), [[1, 1, 6], [2, -1, 3], [2, 1, 3]], 'D = -23 reduced forms (1,1,6), (2,-1,3), (2,1,3)');
// 3 Gauss reduction: (4, 7, 5) has D = -31 ... reduce to the principal form class and keep D
{ const st = Q.reducePD([33, 47, 17]), last = st[st.length - 1].form; ok(Q.isReducedPD(last) && Q.disc(last) === Q.disc([33, 47, 17]), `(33, 47, 17) reduces to ${last.join(', ')} with D unchanged`); ok(Q.reducedForms(-35).some((f) => f.join() === last.join()), 'the reduced form is one of the two reduced forms of D = -35'); }
// 4 reduction is a change of variables: the reduced form takes the same value at some integer point as the original (value 33 + 47 + 17 = 97 at (1,1))
{ const st = Q.reducePD([33, 47, 17]), last = st[st.length - 1].form; ok(Q.represent(last, 97).length > 0, 'the reduced form represents 97 = f(1, 1) too'); }
// 5 which primes: x^2 + y^2 represents 2 and primes = 1 mod 4 (Fermat); x^2 + 5y^2 represents 5 and primes 1, 9 mod 20; 2x^2+2xy+3y^2 represents 2, 3, 7 mod 20 primes
{ const f1 = Q.primesRepresented([1, 0, 1], 100).filter((r) => r.yes).map((r) => r.p); ok(f1.every((p) => p === 2 || p % 4 === 1) && f1.length === 12, 'x^2 + y^2 represents exactly the 12 primes 2 and 1 mod 4 below 100');
  const f2 = Q.primesRepresented([1, 0, 5], 200).filter((r) => r.yes).map((r) => r.p); ok(f2.every((p) => p === 5 || [1, 9].includes(p % 20)) && f2.includes(29) && !f2.includes(3) && !f2.includes(7), 'x^2 + 5y^2 represents 5, 29, 41, 61 ... (primes 1, 9 mod 20) and not 3 or 7');
  const f3 = Q.primesRepresented([2, 2, 3], 200).filter((r) => r.yes).map((r) => r.p); ok(f3.every((p) => p === 2 || p === 3 || [3, 7].includes(p % 20)) && f3.includes(7) && f3.includes(23), '2x^2 + 2xy + 3y^2 represents 2, 3, 7, 23, 43 ... (primes 3, 7 mod 20)'); }
// 6 r_2(n) for x^2 + y^2 counts: r(5) = 8, r(25) = 12, r(3) = 0, r(65) = 16; for x^2 + xy + y^2 (Eisenstein): r(7) = 12
{ const c = Q.representationCounts([1, 0, 1], 100); eq([c[1], c[5], c[25], c[3], c[65]], [4, 8, 12, 0, 16], 'x^2+y^2: r(1), r(5), r(25), r(3), r(65) = 4, 8, 12, 0, 16');
  const e = Q.representationCounts([1, 1, 1], 100); eq([e[1], e[3], e[7], e[2]], [6, 6, 12, 0], 'x^2+xy+y^2: r(1), r(3), r(7), r(2) = 6, 6, 12, 0'); }
// 7 indefinite forms: narrow class numbers = number of cycles (D = 5: 1, 12: 2, 21: 2, 60: 4, 65: 2) and cycle length for D = 65 is 6
eq([5, 8, 12, 13, 21, 40, 60, 65].map((D) => Q.indefiniteCycles(D).length), [1, 1, 2, 1, 2, 2, 4, 2], 'narrow class numbers for D = 5, 8, 12, 13, 21, 40, 60, 65');
eq(Q.indefiniteCycles(65).map((c) => c.length), [6, 6], 'D = 65 has two cycles of length 6');
// 8 a cycle returns to its start and stays reduced
{ const cy = Q.indefiniteCycles(40)[0]; ok(cy.every((f) => Q.isReducedID(f, 40) && Q.disc(f) === 40) && Q.rho(cy[cy.length - 1], 40).join() === cy[0].join(), 'D = 40: every form in the cycle is reduced, D = 40, and rho closes the cycle'); }
// 9 reduction of an indefinite form lands in a cycle with the right D
{ const st = Q.reduceID([7, 17, 5], 149), last = st[st.length - 1].form; ok(Q.isReducedID(last, 149) && Q.disc(last) === 149 && Q.indefiniteCycles(149)[0].some((f) => f.join() === last.join()), 'indefinite reduction of (7,17,5), D = 149, reaches a reduced form in the cycle'); }
// 10 edge cases: bad discriminants and perfect squares
ok(!Q.validDisc(-6) && Q.validDisc(-7) && Q.validDisc(-8) && Q.isSquare(16) && Q.indefiniteCycles(16).length === 0, 'D = -6 is not a discriminant (D mod 4 must be 0 or 1); D = 16 is a square and has no cycles');
// 11 composition: in D = -23 the class group is cyclic of order 3: f * f * f is the principal form
{ const f = [2, 1, 3], f2 = Q.compose(f, f), r2 = Q.reducePD(f2).pop().form, f3 = Q.compose(f, r2), r3 = Q.reducePD(f3).pop().form; ok(r2.join() === '2,-1,3' && r3.join() === '1,1,6', 'D = -23: (2,1,3) squared is (2,-1,3) and cubed is the principal form (1,1,6): the class group is cyclic of order 3'); }
console.log(`${n} checks passed`);
