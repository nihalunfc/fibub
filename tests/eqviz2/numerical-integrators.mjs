// Checks for src/lib/sci/numerical-integrators.ts (node tests/eqviz2/numerical-integrators.mjs)
import assert from 'node:assert/strict';
import * as N from '../../src/lib/sci/numerical-integrators.ts';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${m}: got ${a}, want ${b}`);

// 1. Orders of accuracy 1 / 2 / 4 measured on the oscillator with exact answer
const hs = [0.1, 0.05, 0.025, 0.0125]; const osc = N.harmonic(1);
for (const [m, o] of [['euler', 1], ['sympeuler', 1], ['rk2', 2], ['leapfrog', 2], ['imid', 2], ['beuler', 1], ['rk4', 4]]) {
  const r = N.observedOrder(osc, m, hs, 4); ok(Math.abs(r.slope - o) < 0.15, `order of ${m}: ${r.slope}`);
}
// 2. Euler multiplies the oscillator energy by exactly (1+h^2) each step
{ const h = 0.1, r = N.integrate(osc, 'euler', h, 10); const k = r.t.length - 1; near(r.H[k] / r.H[0], Math.pow(1 + h * h, k), 1e-9, 'Euler energy growth'); }
// 3. Leapfrog energy stays bounded on the pendulum while Euler drifts away (T = 200)
{ const p = N.pendulum(2, 0); const L = N.integrate(p, 'leapfrog', 0.05, 200), E = N.integrate(p, 'euler', 0.05, 200);
  const dev = (r) => Math.max(...r.H.map((v) => Math.abs(v - r.H[0]))) / r.H[0];
  ok(dev(L) < 0.01, 'leapfrog energy error ' + dev(L)); ok(dev(E) > 1, 'Euler energy error ' + dev(E));
  const L2 = N.integrate(p, 'leapfrog', 0.05, 2000); ok(Math.max(...L2.H.map((v) => Math.abs(v - L2.H[0]))) / L2.H[0] < 0.01, 'leapfrog stays bounded 10x longer'); }
// 4. RK4 stability on the real axis: boundary at about -2.785293563; Euler -2; RK2 -2; implicit methods have none
near(N.stabilityLimit('rk4', 'real'), 2.7852935634, 1e-8, 'RK4 real limit');
near(N.stabilityLimit('euler', 'real'), 2, 1e-9, 'Euler real limit'); near(N.stabilityLimit('rk2', 'real'), 2, 1e-9, 'RK2 real limit');
ok(N.stabilityLimit('beuler', 'real') === Infinity && N.stabilityLimit('imid', 'real') === Infinity, 'implicit methods are A-stable');
near(N.stabilityLimit('rk4', 'imag'), 2 * Math.SQRT2, 1e-8, 'RK4 imaginary limit 2 sqrt 2'); ok(N.stabilityLimit('euler', 'imag') < 1e-2, 'Euler has no imaginary stability');
// 5. Simulation agrees with the boundary: y' = -y with h = 2.7 decays under RK4, h = 2.9 grows; Euler h = 1.9 decays, 2.1 grows
{ const d = N.dahlquist(-1); const f = (m, h) => N.integrate(d, m, h, 1200).y.at(-1)[0];
  ok(Math.abs(f('rk4', 2.7)) < 1e-3, 'RK4 h=2.7 stable'); ok(Math.abs(f('rk4', 2.9)) > 1e3, 'RK4 h=2.9 unstable'); ok(Math.abs(f('euler', 1.9)) < 1e-3 && Math.abs(f('euler', 2.1)) > 1e3, 'Euler boundary 2'); }
// 6. Leapfrog on the oscillator is stable exactly for h w < 2 (trace of the map 2 - h^2)
near(N.oscillatorLimit('leapfrog'), 2, 1e-6, 'leapfrog limit'); ok(N.oscillatorRadius('leapfrog', 1.5) < 1 + 1e-12 && N.oscillatorRadius('leapfrog', 2.1) > 1.01, 'leapfrog either side of 2');
near(N.oscillatorRadius('euler', 0.5), Math.sqrt(1.25), 1e-12, 'Euler oscillator radius sqrt(1+h^2)');
// 7. Phase-space area: symplectic maps preserve it, Euler multiplies by (1+h^2)^n, implicit midpoint preserves it, RK4 shrinks it a little
{ const h = 0.1, T = 10, n = 100;
  near(N.phaseBlob(osc, 'leapfrog', h, T).ratio, 1, 1e-9, 'leapfrog area'); near(N.phaseBlob(osc, 'sympeuler', h, T).ratio, 1, 1e-9, 'symplectic Euler area');
  near(N.phaseBlob(osc, 'imid', h, T).ratio, 1, 1e-9, 'implicit midpoint area'); near(N.phaseBlob(osc, 'euler', h, T).ratio, Math.pow(1 + h * h, n), 1e-6, 'Euler area');
  const r4 = N.phaseBlob(osc, 'rk4', h, T).ratio; ok(r4 < 1 && r4 > 0.99, 'RK4 area ' + r4); }
// 8. Kepler: RK4 closes the orbit after one period, energy -1/2, leapfrog keeps angular momentum to rounding
{ const k = N.kepler(0.6); near(k.H(k.y0), -0.5, 1e-12, 'Kepler H0');
  const r = N.integrate(k, 'rk4', 0.002, 2 * Math.PI); const e = r.y.at(-1); ok(Math.hypot(e[0] - k.y0[0], e[1] - k.y0[1], e[2] - k.y0[2], e[3] - k.y0[3]) < 1e-6, 'RK4 closes the orbit');
  const L = N.integrate(k, 'leapfrog', 0.01, 6 * Math.PI); const L0 = N.angularMomentum(k.y0); ok(Math.max(...L.y.map((y) => Math.abs(N.angularMomentum(y) - L0))) < 1e-12, 'leapfrog angular momentum');
  const E = N.integrate(k, 'euler', 0.01, 6 * Math.PI); ok(E.H.at(-1) > -0.4 || E.blown, 'Euler spirals out of the orbit (energy rises from -0.5)'); }
// 9. Stiff problem: explicit methods fail above their limit, implicit ones do not
{ const s = N.stiff(1000); const err = (m, h) => N.errorAtT(s, m, h, 6);
  ok(err('euler', 0.0025) === Infinity || err('euler', 0.0025) > 1e3, 'Euler h*lambda = 2.5 blows up'); ok(err('euler', 0.0015) < 1e-2, 'Euler h*lambda = 1.5 fine');
  ok(err('rk4', 0.003) > 1e3 || err('rk4', 0.003) === Infinity, 'RK4 h*lambda = 3 blows up'); ok(err('beuler', 0.05) < 0.05, 'Backward Euler at h*lambda = 50 is fine ' + err('beuler', 0.05));
  ok(err('imid', 0.05) < 0.01, 'implicit midpoint at h*lambda = 50 ' + err('imid', 0.05)); }
// 10. Leapfrog and implicit midpoint conserve the oscillator energy to the modified-energy bound, and midpoint conserves quadratic H exactly
{ const r = N.integrate(osc, 'imid', 0.3, 300); near(r.H.at(-1), r.H[0], 1e-9, 'implicit midpoint conserves quadratic energy exactly'); }
// 11. (#161, #162) blow-up details and the stability-straddle guard. Reference: a plain python Euler loop on the same stiff problem (lambda 1000, T 1, h about 0.003) blows up at step 60 with y = -1.8942e12.
{ const st = N.stiff(1000), r = N.integrate(st, 'euler', 0.003, 1);
  ok(r.blown && r.blowup && r.blowup.step === 60 && r.steps === 59 && r.blowup.component === 0, 'blowup records the step (60), steps completed (59) and component 0');
  near(r.blowup.value, -1894183815737.4497, 1e-9, 'blowup value matches an independent python Euler loop'); near(r.blowup.h, 1 / 333, 1e-12, 'blowup records the step size'); near(r.blowup.t, 60 / 333, 1e-12, 'blowup records the time');
  ok(/step 60 of 333/.test(r.blowup.message) && /component 0/.test(r.blowup.message), 'blowup message names the step and component');
  ok(N.integrate(osc, 'rk4', 0.1, 1).blowup === undefined, 'a healthy run has no blowup record');
  const o = N.observedOrder(st, 'euler', [0.0005, 0.001, 0.0015, 0.003, 0.006], 0.5);
  ok(o.straddles && o.errs[3] === Infinity && o.errs[4] === Infinity && Number.isFinite(o.errs[2]), 'observedOrder detects a range straddling the stability limit');
  near(o.slope, 1, 0.01, 'straddling range: slope is fitted to the stable steps only (Euler order 1)');
  ok(o.stabilityEdge > 0.0015 && o.stabilityEdge < 0.003 && /stability ends near h = 0\.00\d+/.test(o.warning), 'warning names the step size where stability ends (' + o.stabilityEdge + ')');
  const clean = N.observedOrder(osc, 'rk4', [0.1, 0.05, 0.025], 4); ok(!clean.straddles && clean.warning === undefined, 'no warning when every step is stable'); }
console.log(`numerical-integrators: ${n} checks passed`);
