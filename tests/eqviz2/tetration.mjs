// Checks for src/lib/sci/tetration.ts against closed forms and published values.
import assert from 'node:assert/strict';
import * as T from '../../src/lib/sci/tetration.ts';
const near = (a, b, tol, m) => assert.ok(Math.abs(a - b) <= tol, `${m}: ${a} vs ${b}`);
let n = 0; const ok = (m) => { n++; console.log('ok', m); };
// 1 Lambert W: omega constant, W(e) = 1, W(-1/e) = -1, W(-ln2/2) = -ln2
near(T.lambertW0(1), 0.5671432904097838, 1e-14, 'omega'); near(T.lambertW0(Math.E), 1, 1e-14, 'W(e)'); near(T.lambertW0(-1 / Math.E), -1, 1e-12, 'W(-1/e)');
near(T.lambertW0(-Math.LN2 / 2), -Math.LN2, 1e-13, 'W(-ln2/2)'); near(T.lambertW0(1000), 5.2496028, 1e-6, 'W(1000)');
ok('Lambert W: omega 0.5671432904097838, W(e)=1, W(-1/e)=-1, W(-ln2/2)=-ln2, W(1000)=5.2496');
// 2 integer heights: 3^3^3 = 3^27, 2^2^2^2 = 65536, ^2 3 = 27
assert.equal(T.tower(3, 3), 7625597484987); assert.equal(T.tower(2, 4), 65536); assert.equal(T.tower(3, 2), 27); assert.equal(T.tower(5, 0), 1); assert.equal(T.tower(2, 5), Infinity);
ok('^3 3 = 7625597484987, ^4 2 = 65536, ^2 3 = 27, ^0 x = 1, ^5 2 overflows');
// 3 sqrt(2) tower tends to 2 (the classic puzzle), and equals the W formula
near(T.tower(Math.SQRT2, 200), 2, 1e-12, 'sqrt2 tower'); near(T.towerLimit(Math.SQRT2), 2, 1e-12, 'sqrt2 limit');
ok('the tower of sqrt(2) tends to 2 and -W(-ln x)/ln x gives 2');
// 4 the two ends of the range and x = 1
near(T.towerLimit(T.E_INV_E), Math.E, 1e-6, 'top end e'); near(T.towerLimit(T.E_NEG_E), 1 / Math.E, 1e-6, 'bottom end 1/e'); near(T.towerLimit(1), 1, 1e-12, 'x = 1');
near(T.E_INV_E, 1.4446678610097661, 1e-15, 'e^(1/e)'); near(T.E_NEG_E, 0.06598803584531254, 1e-15, 'e^-e');
ok('limit is e at x = e^(1/e), 1/e at x = e^-e, 1 at x = 1');
// 5 the limit solves y = x^y for many x, and slow convergence at the top end
for (const x of [0.07, 0.1, 0.5, 0.9, 1.1, 1.3, 1.44]) { const L = T.towerLimit(x); near(Math.pow(x, L), L, 1e-10, `x^L = L at ${x}`); near(T.tower(x, 5000), L, 1e-6, `iteration at ${x}`); }
assert.ok(T.stepsToConverge(1.1) < 200 && T.stepsToConverge(1.4446) > 1000); assert.equal(T.stepsToConverge(2), -1);
ok('the limit solves y = x^y for seven x; convergence is slow near e^(1/e) (1.4446 needs over 1000 steps)');
// 6 classification and period 2
assert.equal(T.fate(1.5), 'diverges'); assert.equal(T.fate(0.05), 'period2'); assert.equal(T.fate(0.5), 'converges'); assert.equal(T.fate(-1), 'invalid'); assert.equal(T.fate(0), 'invalid');
for (const x of [0.01, 0.05, 0.06]) { const [a, b] = T.period2(x); assert.ok(b - a > 1e-3); near(Math.pow(x, a), b, 1e-9, 'x^a = b'); near(Math.pow(x, b), a, 1e-9, 'x^b = a'); }
assert.ok(T.period2(0.01)[0] < 0.02 && T.period2(0.01)[1] > 0.9); // for tiny x the tower alternates near 0 and near 1
ok('x > e^(1/e) diverges, x < e^-e splits into a 2-cycle a = x^b, b = x^a, otherwise converges');
// 7 multiplier: stable fixed point iff |W(-ln x)| < 1, boundary at both ends
near(T.multiplier(T.E_INV_E), 1, 1e-6, 'multiplier at top'); near(T.multiplier(T.E_NEG_E), -1, 1e-6, 'multiplier at bottom'); near(T.multiplier(Math.SQRT2), Math.LN2, 1e-12, 'multiplier at sqrt2 = ln 2');
ok('multiplier -W(-ln x) is +1 at e^(1/e) and -1 at e^-e (the bifurcations)');
// 8 real heights
near(T.realTet(2, 0), 1, 1e-15, 'h0'); near(T.realTet(2, 1), 2, 1e-15, 'h1'); near(T.realTet(2, 2), 4, 1e-15, 'h2'); near(T.realTet(2, 3), 16, 1e-12, 'h3'); near(T.realTet(2, 0.5), Math.SQRT2, 1e-15, 'linear half');
for (const k of ['linear', 'quadratic']) for (const h of [-1.3, -0.4, 0.3, 1.7]) near(T.realTet(2, h + 1, k), Math.pow(2, T.realTet(2, h, k)), 1e-12, `a^(^h a) = ^(h+1) a ${k}`);
near(T.realTet(2, -1, 'quadratic'), 0, 1e-12, 'f(-1) = 0');
assert.ok(Math.abs(T.realTet(2, 0.5, 'quadratic') - T.realTet(2, 0.5)) > 0.04); assert.ok(Number.isNaN(T.realTet(2, -2)));
ok('real heights: ^0.5 2 = sqrt2 (linear) vs 1.459 (quadratic): the two extensions disagree; both obey a^(^h a) = ^(h+1) a');
// 9 complex escape
assert.ok(T.escapeCount(1.5, 0) >= 0 && T.escapeCount(1.5, 0) < 40); assert.equal(T.escapeCount(1.4, 0), -1); assert.equal(T.escapeCount(1, 0), -1); assert.equal(T.escapeCount(0.1, 0), -1); assert.equal(T.escapeCount(0.5, 0.5), -1);
assert.ok(T.escapeCount(2, 0) < T.escapeCount(1.46, 0)); assert.ok(T.escapeCount(0, 0) === -1);
ok('c^z orbit of 1: escapes for c = 1.5 and 2 (faster), stays for c = 1.4, 1, 0.1 (period 2) and 0.5+0.5i');
console.log(`tetration: ${n} checks passed`);
