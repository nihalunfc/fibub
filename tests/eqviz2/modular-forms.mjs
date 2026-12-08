// Checks for src/lib/sci/modular-forms.ts against published values.
import assert from 'node:assert/strict';
import * as M from '../../src/lib/sci/modular-forms.ts';
const near = (a, b, tol, m) => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${m}: ${a} vs ${b}`);
const nearC = (a, b, tol, m) => { near(a[0], b[0], tol, m + ' re'); near(a[1], b[1], tol, m + ' im'); };
let n = 0; const ok = (m) => { n++; console.log('ok', m); };
const G14 = 3.625609908221908;
// 1 special points: j(i) = 1728, j(rho) = 0, E6(i) = 0, E4(rho) = 0
const I = [0, 1], RHO = [-0.5, Math.sqrt(3) / 2];
near(M.form('j', I)[0], 1728, 1e-12, 'j(i)'); assert.ok(Math.abs(M.form('j', I)[1]) < 1e-9);
assert.ok(Math.hypot(...M.form('j', RHO)) < 1e-6); assert.ok(Math.hypot(...M.form('E6', I)) < 1e-12); assert.ok(Math.hypot(...M.form('E4', RHO)) < 1e-12);
ok('j(i) = 1728, j(rho) = 0, E6(i) = 0, E4(rho) = 0');
// 2 closed forms at i: E4(i) = 3 Gamma(1/4)^8 / (2 pi)^6, eta(i) = Gamma(1/4) / (2 pi^(3/4)), Delta(i) = eta(i)^24
near(M.form('E4', I)[0], (3 * G14 ** 8) / (2 * Math.PI) ** 6, 1e-12, 'E4(i)');
const eta = G14 / (2 * Math.PI ** 0.75); near(M.form('eta', I)[0], eta, 1e-12, 'eta(i)'); near(M.form('delta', I)[0], eta ** 24, 1e-10, 'Delta(i)');
ok('E4(i) = 3 Gamma(1/4)^8/(2pi)^6 = 1.4557628923, eta(i) = Gamma(1/4)/(2 pi^(3/4)) = 0.7682254223');
// 3 class number one values: j((1+sqrt(-7))/2) = -3375, j(sqrt(-2) i) = 8000, j(2i) = 287496, j((1+sqrt(-163))/2) = -640320^3 (+744 lost in doubles)
near(M.form('j', [0.5, Math.sqrt(7) / 2])[0], -3375, 1e-11, 'j7'); near(M.form('j', [0, Math.SQRT2])[0], 8000, 1e-11, 'j2'); near(M.form('j', [0, 2])[0], 287496, 1e-11, 'j(2i)');
near(M.form('j', [0.5, Math.sqrt(163) / 2])[0], -(640320 ** 3), 1e-14, 'j163');
ok('j = -3375, 8000, 287496 and -640320^3 at the class-number-one points');
// 4 exact coefficients: tau(n), j = 1/q + 744 + 196884 q + ..., E4 = 1 + 240 q + 2160 q^2 + 6720 q^3, E6 = 1 - 504q - 16632 q^2
const tau = M.qExpansion('delta', 12).coeffs.map(Number); assert.deepEqual(tau, [1, -24, 252, -1472, 4830, -6048, -16744, 84480, -113643, -115920, 534612, -370944]);
const j = M.qExpansion('j', 6).coeffs.map(String); assert.deepEqual(j, ['1', '744', '196884', '21493760', '864299970', '20245856256']);
assert.deepEqual(M.qExpansion('E4', 3).coeffs.map(Number), [1, 240, 2160, 6720]); assert.deepEqual(M.qExpansion('E6', 2).coeffs.map(Number), [1, -504, -16632]);
ok('Ramanujan tau(1..12), j coefficients 744, 196884, 21493760, 864299970, 20245856256, E4 and E6 coefficients');
// 5 multiplicativity and Mordell: tau(6) = tau(2) tau(3); tau(p) = sigma_11(p) mod 691
assert.equal(tau[5], tau[1] * tau[2]); assert.equal(M.ramanujanTau(30), M.ramanujanTau(2) * M.ramanujanTau(3) * M.ramanujanTau(5));
const sig11 = (m) => { let s = 0n; for (let d = 1n; d <= BigInt(m); d++) if (BigInt(m) % d === 0n) s += d ** 11n; return s; };
for (const p of [2, 3, 5, 7, 11]) assert.equal(((BigInt(M.ramanujanTau(p)) - sig11(p)) % 691n + 691n) % 691n, 0n);
ok('tau(6) = tau(2)tau(3), tau(30) = tau(2)tau(3)tau(5), tau(p) = sigma_11(p) mod 691');
// 6 modularity checked with the direct q-series (no reduction): Delta(-1/t) = t^12 Delta(t); Delta(t+1) = Delta(t); E4(-1/t) = t^4 E4(t); j(-1/t) = j(t)
const t = [0.21, 0.83], st = M.mobius(M.S, t); const cm = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
const pw = (a, k) => { let r = [1, 0]; for (let i = 0; i < k; i++) r = cm(r, a); return r; };
nearC(M.formDirect('delta', st, 80), cm(pw(t, 12), M.formDirect('delta', t, 80)), 1e-9, 'Delta S');
nearC(M.formDirect('delta', [t[0] + 1, t[1]], 80), M.formDirect('delta', t, 80), 1e-12, 'Delta T');
nearC(M.formDirect('E4', st, 80), cm(pw(t, 4), M.formDirect('E4', t, 80)), 1e-9, 'E4 S');
nearC(M.formDirect('j', st, 80), M.formDirect('j', t, 80), 1e-9, 'j S');
ok('Delta(-1/t) = t^12 Delta(t), E4(-1/t) = t^4 E4(t), j(-1/t) = j(t), Delta(t+1) = Delta(t)');
// 7 reduction: the reduced value equals the direct value away from the real axis, and general SL2(Z) matrices act correctly
for (const tt of [[0.3, 0.4], [1.7, 0.22], [-3.3, 0.35]]) { nearC(M.form('delta', tt), M.formDirect('delta', tt, 400), 1e-8, 'reduce delta'); nearC(M.form('E6', tt), M.formDirect('E6', tt, 400), 1e-8, 'reduce E6'); nearC(M.form('eta', tt), M.formDirect('eta', tt, 400), 1e-8, 'reduce eta'); }
const r = M.reduce([0.3, 0.4]); assert.ok(M.inFundamental(r.tau)); nearC(M.mobius(r.m, [0.3, 0.4]), r.tau, 1e-12, 'matrix'); assert.equal(r.m[0] * r.m[3] - r.m[1] * r.m[2], 1);
const g = [2, 1, 5, 3]; nearC(M.form('j', M.mobius(g, [0.1, 0.9])), M.form('j', [0.1, 0.9]), 1e-9, 'j invariant');
ok('reduction agrees with the direct series; reduction matrix has determinant 1 and lands in the fundamental domain; j is SL2(Z)-invariant');
// 8 eta^24 = Delta and the pentagonal number theorem; E4^2 = E8 = 1 + 480 sum sigma_7 q^n
const tt = [0.1, 0.7]; const e = M.form('eta', tt); const e24 = pw(e, 24); nearC(e24, M.form('delta', tt), 1e-9, 'eta24');
assert.deepEqual(M.etaSeries(12), [1, -1, -1, 0, 0, 1, 0, 1, 0, 0, 0, 0, -1]);
const e4 = M.formDirect('E4', [0.2, 0.9], 60), s7 = M.sigmaTable(7, 60), q = M.qOf([0.2, 0.9]); let re = 1, im = 0, qn = [1, 0]; for (let k = 1; k <= 60; k++) { qn = cm(qn, q); re += 480 * s7[k] * qn[0]; im += 480 * s7[k] * qn[1]; }
nearC(cm(e4, e4), [re, im], 1e-10, 'E4^2 = E8');
ok('eta^24 = Delta, pentagonal number theorem, E4^2 = E8');
console.log(n + ' groups passed');
