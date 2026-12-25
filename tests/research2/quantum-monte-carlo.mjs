// Quantum Monte Carlo: local energies at fixed configurations against an independent numpy implementation of ln psi with finite-difference
// derivatives (/tmp/b39/qmc_ref.py), analytic variational energies of simple trial functions, and DMC against exact energies.
import * as Q from '../../src/lib/sci/quantum-monte-carlo.ts';
let fails = 0, n = 0;
const check = (ok, msg) => { n++; if (!ok) fails++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); };
const S = (o) => ({ sys: 'h', a: 1, b: 0.5, jas: true, R: 1.4, omega: 0.5, ...o });
const EL = (s, R) => Q.localEnergy(Q.evalSys(s, Float64Array.from(R)));
const cfgs = [[0.3, -0.2, 0.5, -0.4, 0.6, 0.1], [1.1, 0.2, -0.3, 0.2, -0.9, 0.7]];
// 1. local energies against numpy (finite differences of ln psi)
{ const ref = [-2.570410936993824, -2.6634340185398164], s = S({ sys: 'he', a: 1.8, b: 0.35 }); check(cfgs.every((c, i) => Math.abs(EL(s, c) - ref[i]) < 1e-5), `He local energy ${cfgs.map((c) => EL(s, c).toFixed(6))} (numpy ${ref})`); }
{ const ref = [-1.4267743354934614, -1.1925781328867053], s = S({ sys: 'h2', a: 1.2, b: 0.5 }); check(cfgs.every((c, i) => Math.abs(EL(s, c) - ref[i]) < 1e-5), `H2 local energy ${cfgs.map((c) => EL(s, c).toFixed(6))} (numpy ${ref})`); }
{ const ref = [2.226154982412435, 2.091175899298081], s = S({ sys: 'hooke', a: 0.5, b: 0.5, omega: 0.5 }); check(cfgs.every((c, i) => Math.abs(EL(s, c) - ref[i]) < 1e-5), `Hooke local energy ${cfgs.map((c) => EL(s, c).toFixed(6))} (numpy ${ref})`); }
// 2. hydrogen: E(a) = a^2/2 - a, variance (a-1)^2 a^2, exact at a = 1
{ const r = Q.runVmc(S({ sys: 'h', a: 0.8 }), 120000, 5), ex = Q.hydrogenTrial(0.8); check(Math.abs(r.E - ex) < 4 * r.err + 1e-3 && r.variance > 0.005 && r.variance < 0.05, `H a=0.8: E ${r.E.toFixed(4)} +- ${r.err.toFixed(4)} (exact ${ex.toFixed(4)}), variance ${r.variance.toFixed(4)} (0.0256 exactly; heavy-tailed 1/r^2 so noisy)`); }
{ const r = Q.runVmc(S({ sys: 'h', a: 1 }), 5000, 2); check(Math.abs(r.E + 0.5) < 1e-9 && r.variance < 1e-18, `H a=1 is the exact state: E ${r.E}, variance ${r.variance}`); }
// 3. helium without Jastrow: E(a) = a^2 - 27 a / 8
{ const r = Q.runVmc(S({ sys: 'he', a: 1.6875, jas: false }), 150000, 9), ex = Q.heliumTrial(1.6875); check(Math.abs(r.E - ex) < 4 * r.err + 2e-3, `He exp(-a(r1+r2)), a = 27/16: E ${r.E.toFixed(4)} +- ${r.err.toFixed(4)} (exact -2.84765625)`); }
// 4. oscillator: zero variance at a = omega/2, E(a) = a/2 + w^2/(8a)
{ const r = Q.runVmc(S({ sys: 'sho1', a: 0.5, omega: 1 }), 3000, 1); check(Math.abs(r.E - 0.5) < 1e-9 && r.variance < 1e-18, `1D oscillator a=1/2: E ${r.E}, variance ${r.variance}`); }
{ const r = Q.runVmc(S({ sys: 'sho1', a: 0.35, omega: 1 }), 100000, 4), ex = Q.shoTrial(0.35, 1); check(Math.abs(r.E - ex) < 4 * r.err + 1e-3, `1D oscillator a=0.35: E ${r.E.toFixed(4)} +- ${r.err.toFixed(4)} (exact ${ex.toFixed(5)})`); }
// 5. VMC is variational, and optimisation lowers the energy (He with Jastrow: published two-parameter form gives about -2.89)
{ const s = S({ sys: 'he', a: 1.5, b: 0.2 }), o = Q.optimise(s, 'energy', 6000, 4, 11, 12000), r = Q.runVmc({ ...s, ...o.final }, 100000, 21), r0 = Q.runVmc(s, 100000, 21);
  check(r.E < r0.E && r.E > -2.9037244 - 4 * r.err && r.E < -2.885, `He optimised: a ${o.final.a.toFixed(3)}, b ${o.final.b.toFixed(3)}, E ${r.E.toFixed(4)} +- ${r.err.toFixed(4)} (start ${r0.E.toFixed(4)}; variational bound -2.90372)`); }
{ const s = S({ sys: 'h', a: 0.6 }), o = Q.optimise(s, 'variance', 3000, 3, 3, 5000); check(Math.abs(o.final.a - 1) < 0.03, `variance minimisation finds the exact hydrogen exponent: a = ${o.final.a.toFixed(4)}`); }
// 6. DMC against exact energies
{ const s = S({ sys: 'he', a: 1.8, b: 0.35 }), d = new Q.Dmc(s, 0.01, 300, 4); d.advance(400, false); d.advance(2500, true); const r = d.result(); check(Math.abs(r.E + 2.903724) < 4 * r.err + 0.004 && r.err < 0.004, `He DMC tau 0.01: ${r.E.toFixed(4)} +- ${r.err.toFixed(4)} (exact -2.903724)`); }
{ const s = S({ sys: 'hooke', a: 0.5, b: 0.5, omega: 0.5 }), d = new Q.Dmc(s, 0.01, 300, 5); d.advance(400, false); d.advance(2500, true); const r = d.result(); check(Math.abs(r.E - 2) < 4 * r.err + 0.004, `Hooke atom (omega 1/2) DMC: ${r.E.toFixed(4)} +- ${r.err.toFixed(4)} (exact 2)`); }
{ const s = S({ sys: 'h2', a: 1.2, b: 0.5 }), d = new Q.Dmc(s, 0.01, 300, 6); d.advance(400, false); d.advance(2500, true); const r = d.result(); check(Math.abs(r.E + 1.174476) < 4 * r.err + 0.005, `H2 (R=1.4) DMC: ${r.E.toFixed(4)} +- ${r.err.toFixed(4)} (exact -1.174476)`); }
// 7. helpers and edge cases
{ const f = Q.lineFit([0, 1, 2, 3], [1, 3, 5, 7], [1, 1, 1, 1]); check(Math.abs(f.a - 1) < 1e-12 && Math.abs(f.b - 2) < 1e-12, 'weighted line fit recovers y = 1 + 2x'); }
{ const m = Q.nelderMead((x) => (x[0] - 1) ** 2 + 3 * (x[1] + 2) ** 2, [0, 0], [0.5, 0.5]); check(Math.abs(m.x[0] - 1) < 1e-4 && Math.abs(m.x[1] + 2) < 1e-4, 'Nelder-Mead finds a quadratic minimum'); }
check(Q.validate(S({ sys: 'he', a: -1 }), {}).includes('above 0') && Q.validate(S({ sys: 'h2', R: 0 }), {}).includes('bond length') && Q.validate(S({ sys: 'he' }), { steps: 10 }).includes('steps') && Q.validate(S({ sys: 'he', a: 1.8 }), {}) === '', 'validation messages');
console.log(`${n - fails}/${n} passed`); process.exit(fails ? 1 : 0);
