// Checks for src/lib/sci/recurrence-explorer.ts against published values.
import assert from 'node:assert/strict';
import * as R from '../../src/lib/sci/recurrence-explorer.ts';
const near = (a, b, tol, m) => assert.ok(Math.abs(a - b) <= tol, `${m}: ${a} vs ${b}`);
let n = 0; const ok = (m) => { n++; console.log('ok', m); };
// 1 Binet: F_n = (phi^n - psi^n)/sqrt5 ; roots phi and psi
const fib = R.closedForm([1, 1], [0, 1]);
const phi = (1 + Math.sqrt(5)) / 2;
near(fib.rho, phi, 1e-12, 'rho'); near(fib.at(30), 832040, 1e-6, 'F30'); near(fib.at(10), 55, 1e-9, 'F10');
const re = fib.poles.map((p) => p.z[0]).sort((a, b) => a - b); near(re[0], (1 - Math.sqrt(5)) / 2, 1e-12, 'psi'); near(re[1], phi, 1e-12, 'phi'); ok('Binet: roots phi, psi and F_30 = 832040');
const co = fib.coef.map((c) => c[0][0]).sort(); near(Math.abs(co[0]), 1 / Math.sqrt(5), 1e-12, 'coef'); ok('Binet constants are +-1/sqrt5');
// 2 exact big integer: F_100 = 354224848179261915075 (F_100 = 354224848179261931020? check by known value)
assert.equal(R.bigTerms([1n, 1n], [0n, 1n], 0n, 101)[100].toString(), '354224848179261915075');
ok('exact F_100 = 354224848179261915075');
// 3 Lucas 2,1,3,4,7,11 ; Pell 0,1,2,5,12,29 ; Tribonacci 0,0,1,1,2,4,7,13,24
assert.deepEqual(R.terms([1, 1], [2, 1], 0, 6), [2, 1, 3, 4, 7, 11]); assert.deepEqual(R.terms([2, 1], [0, 1], 0, 6), [0, 1, 2, 5, 12, 29]);
assert.deepEqual(R.terms([1, 1, 1], [0, 0, 1], 0, 9), [0, 0, 1, 1, 2, 4, 7, 13, 24]); ok('Lucas, Pell, tribonacci terms');
// 4 tribonacci constant 1.839286755214161 and Pell 1+sqrt2
near(R.closedForm([1, 1, 1], [0, 0, 1]).rho, 1.839286755214161, 1e-9, 'trib'); near(R.closedForm([2, 1], [0, 1]).rho, 1 + Math.SQRT2, 1e-12, 'pell'); ok('tribonacci constant 1.8392867552 and silver ratio 1+sqrt2');
// 5 repeated root: a_n = 2a_{n-1} - a_{n-2}, a0=1,a1=3 -> a_n = 1 + 2n
const rep = R.closedForm([2, -1], [1, 3]); near(rep.at(10), 21, 1e-5, 'rep'); near(rep.at(50), 101, 1e-4, 'rep50'); ok('double root gives a_n = 1 + 2n');
// 6 Hanoi a_n = 2 a_{n-1} + 1, a0 = 0 -> 2^n - 1 (inhomogeneous via differencing)
const h = R.homogeneous([2], [0], 1), hc = R.closedForm(h.c, h.init); near(hc.at(20), 2 ** 20 - 1, 1e-4, 'hanoi'); ok('Tower of Hanoi 2^n - 1 from the constant term');
// 7 generating function of Fibonacci x/(1-x-x^2)
const gf = R.generatingFunction([1, 1], [0, 1]); assert.deepEqual(gf.P, [0, 1]); assert.deepEqual(gf.Q, [1, -1, -1]); assert.deepEqual(R.seriesOf(gf.P, gf.Q, 10), R.terms([1, 1], [0, 1], 0, 10)); ok('generating function x/(1-x-x^2)');
// 8 Pisano periods: pi(2)=3, pi(3)=8, pi(5)=20, pi(7)=16, pi(10)=60, pi(11)=10
assert.deepEqual([2, 3, 5, 7, 10, 11].map(R.pisano), [3, 8, 20, 16, 60, 10]); ok('Pisano periods 3, 8, 20, 16, 60, 10');
// 9 cat map periods (Dyson-Falk): 2->3, 3->4, 4->3, 5->10, 6->12, 7->8, 10->30, 11->5, 25->50, 100->150, 101->25
const exp = { 1: 1, 2: 3, 3: 4, 4: 3, 5: 10, 6: 12, 7: 8, 10: 30, 11: 5, 25: 50, 100: 150, 101: 25 };
for (const [N, p] of Object.entries(exp)) assert.equal(R.catPeriod(+N), p, `cat ${N}`); ok('Arnold cat map periods incl. 101 -> 25, 100 -> 150');
// 10 permuting an image Pi times returns it, and t < Pi does not
const N = 12, img = Array.from({ length: N * N }, (_, i) => i); assert.deepEqual(R.catIterate(img, N, R.catPeriod(N)), img); assert.notDeepEqual(R.catIterate(img, N, 5), img);
const once = R.catIterate(img, N, 1), twice = R.catIterate(R.catIterate(img, N, 1), N, 1); assert.deepEqual(R.catIterate(img, N, 2), twice); assert.equal(once.length, N * N); ok('cat map returns the image after exactly Pi steps; t=2 equals two steps');
// 11 complex roots: a_n = a_{n-1} - a_{n-2} has period 6 (sixth roots of unity), 1,1,0,-1,-1,0
assert.deepEqual(R.terms([1, -1], [1, 1], 0, 8), [1, 1, 0, -1, -1, 0, 1, 1]); const cp = R.closedForm([1, -1], [1, 1]); near(cp.rho, 1, 1e-12, 'rho1'); near(cp.at(5), 0, 1e-9, 'c5'); near(cp.at(8), 0, 1e-9, 'c8'); ok('period-6 recurrence from complex roots on the unit circle');
// 12 forward instability: decaying Fibonacci solution a1 = 1/phi blows up in doubles
const dec = R.terms([1, 1], [1, 1 / phi], 0, 80); assert.ok(Math.abs(dec[79]) > 1e3 && phi ** -79 < 1e-15); ok('forward recurrence for the decaying solution blows up (rounding error grows by phi each step)');
// (#175, #176) no negative zero in charPoly; integer rounding of the closed form for integer sequences. n_30 of the supergolden-ratio sequence a(n) = a(n-1) + a(n-3), a = 1, 1, 1 is exactly 58425 (BigInt recurrence); the floating closed form gives 58424.99999999994.
{ const cp = R.charPoly([1, 0, 1]); assert.ok(cp.every((v) => !Object.is(v, -0)) && cp.join() === '1,-1,0,-1'); ok('charPoly has no negative zero');
  assert.ok(R.charPoly([0, 0, 2]).every((v) => !Object.is(v, -0))); ok('charPoly of [0,0,2] has no negative zero');
  const cf = R.closedForm([1, 0, 1], [1, 1, 1]); assert.ok(cf.integer && cf.atRounded(30) === 58425 && Math.abs(cf.at(30) - 58425) < 1e-6 && cf.at(30) !== 58425); ok('closed form n_30: raw ' + cf.at(30) + ', rounded 58425');
  const exact = R.bigTerms([1n, 0n, 1n], [1n, 1n, 1n], 0n, 70); for (let k = 0; k < 70; k++) assert.equal(String(cf.atRounded(k)), String(exact[k])); ok('rounded closed form equals the exact BigInt term for n = 0..69');
  const g = R.closedForm([0.5, 0.25], [1, 2]); assert.ok(!g.integer && g.atRounded(5) === g.at(5)); ok('non-integer sequences are never rounded');
  const bad = R.closedForm([1, 1], [0, 1]); assert.ok(bad.integer && bad.atRounded(10) === 55); ok('Fibonacci F_10 = 55 after rounding'); }
console.log(`recurrence-explorer: ${n} checks passed`);
