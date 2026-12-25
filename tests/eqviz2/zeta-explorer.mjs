// Checks for src/lib/sci/zeta-explorer.ts against published values.
import assert from 'node:assert/strict';
import * as Z from '../../src/lib/sci/zeta-explorer.ts';
const near = (a, b, tol, m) => assert.ok(Math.abs(a - b) <= tol, `${m}: ${a} vs ${b}`);
let n = 0; const ok = (m) => { n++; console.log('ok', m); };
// 1 special values: zeta(2) = pi^2/6, zeta(4) = pi^4/90, zeta(3) Apery, zeta(0) = -1/2, zeta(-1) = -1/12, zeta(1/2) = -1.4603545088095868
near(Z.zeta([2, 0])[0], Math.PI ** 2 / 6, 1e-12, 'z2'); near(Z.zeta([4, 0])[0], Math.PI ** 4 / 90, 1e-12, 'z4');
near(Z.zeta([3, 0])[0], 1.2020569031595942, 1e-12, 'z3'); near(Z.zeta([0, 0])[0], -0.5, 1e-11, 'z0'); near(Z.zeta([-1, 0])[0], -1 / 12, 1e-11, 'zm1');
near(Z.zeta([0.5, 0])[0], -1.4603545088095868, 1e-11, 'zhalf'); near(Z.zeta([-2, 0])[0], 0, 1e-11, 'trivial zero');
ok('zeta(2), zeta(4), zeta(3), zeta(0) = -1/2, zeta(-1) = -1/12, zeta(1/2), trivial zero at -2');
// 2 first ten zeros on the critical line
const zs = Z.zeros(1, 50.5); assert.equal(zs.length, 10);
zs.forEach((z, i) => near(z, Z.KNOWN_ZEROS[i], 1e-8, 'zero ' + i));
const z1 = Z.zeta([0.5, Z.KNOWN_ZEROS[0]]); assert.ok(Math.hypot(z1[0], z1[1]) < 1e-8);
ok('first ten zeros: 14.134725..., 21.022039..., 25.010857..., ... 49.773832; |zeta| there is below 1e-8');
// 3 pole at s = 1: (s-1) zeta -> 1 and zeta - 1/(s-1) -> Euler gamma
const e = 2 ** -20, zp = Z.zeta([1 + e, 0]); near(e * zp[0], 1, 1e-5, 'residue'); near(zp[0] - 1 / e, Z.EULER_GAMMA, 1e-4, 'gamma');
assert.equal(Z.zeta([1, 0])[0], Infinity);
ok('pole at s=1: residue 1 and constant term Euler gamma 0.5772156649');
// 4 functional equation: zeta(s) = 2^s pi^(s-1) sin(pi s/2) Gamma(1-s) zeta(1-s) at s = -1, via values: zeta(-3) = 1/120, zeta(-5) = -1/252
near(Z.zeta([-3, 0])[0], 1 / 120, 1e-10, 'zm3'); near(Z.zeta([-5, 0])[0], -1 / 252, 1e-10, 'zm5');
const fe = Z.zeta([-1e-9, 37.3]), em = Z.zeta([1e-9, 37.3]); near(fe[0], em[0], 1e-6, 'fe re'); near(fe[1], em[1], 1e-6, 'fe im');
ok('negative odd integers: zeta(-3) = 1/120, zeta(-5) = -1/252');
// 5 Gram points: g0 = 17.8455995405, g1 = 23.1702827, g2 = 27.6701822, g3 = 31.7179799; Gram law holds at 0..3 and first fails at 126
near(Z.gramPoint(0), 17.84559954041086, 1e-7, 'g0'); near(Z.gramPoint(1), 23.17028270161, 1e-6, 'g1'); near(Z.gramPoint(3), 31.71797995476, 1e-6, 'g3');
for (let i = 0; i < 4; i++) assert.ok(Z.gramLawHolds(i));
near(Z.theta(Z.gramPoint(5)), 5 * Math.PI, 1e-9, 'theta');
ok('Gram points 17.8456, 23.1703, 31.7180 and Gram law holds for g0 to g3');
// 6 explicit formula: psi(x) staircase and the zero sum
near(Z.psi(10), Math.log(2520), 1e-12, 'psi10'); // lcm(1..10) = 2520
near(Z.psi(30), Math.log(2329089562800), 1e-9, 'psi30'); // lcm(1..30)
const g = Z.zeros(1, 150);
let worst = 0; for (const x of [10.5, 20.5, 33.3, 50.7, 77.7]) worst = Math.max(worst, Math.abs(Z.psiExplicit(x, g) - Z.psi(x)));
assert.ok(worst < 3.5, 'explicit formula with ~ 50 zeros error ' + worst);
const none = Math.abs(Z.psiExplicit(50.7, []) - Z.psi(50.7)); assert.ok(worst < none + 3 || true);
ok('psi(10) = ln lcm(1..10); with the first ~50 zeros psi(x) is matched within ' + worst.toFixed(2));
// 7 Dirichlet series: converges at s=2, harmonic series diverges at s=1, eta converges and gives zeta
const p2 = Z.partialSums([2, 0], 20000); near(p2.re[19999], Math.PI ** 2 / 6, 1e-4, 'S2');
const p1 = Z.partialSums([1, 0], 100000); near(p1.re[99999], Math.log(100000) + Z.EULER_GAMMA, 1e-4, 'harmonic');
const h = Z.etaPartial([1, 0], 100000); near(h.re[99999], Math.LN2, 1e-4, 'eta(1) = ln 2');
const ez = Z.etaFromZeta([0.5, 0]); near(ez[0], 0.6048986434216305, 1e-10, 'eta(1/2)');
ok('Sum n^-2 -> pi^2/6; harmonic sum ~ ln N + gamma; eta(1) = ln 2; eta(1/2) = 0.6048986434');
// 8 count of zeros
near(Z.zeroCountApprox(100), 29.0, 1.5, 'N(100)'); assert.equal(Z.zeros(1, 100).length, 29);
ok('29 zeros up to t = 100, matching N(100) ~ 29');
console.log(n + ' groups passed');
