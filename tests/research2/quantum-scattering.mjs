// #T1673 Quantum scattering: checks against scipy (DOP853 radial integration, brentq, finite differences) and closed forms.
// Reference numbers: quantum-scattering.ref.json.
import { readFileSync } from 'node:fs';
import * as Q from '../../src/lib/sci/quantum-scattering.ts';
const R = JSON.parse(readFileSync(new URL('./quantum-scattering.ref.json', import.meta.url)));
let bad = 0;
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) bad++; };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol, `${m}: ${(+a).toPrecision(8)} vs ${(+b).toPrecision(8)} (tol ${tol})`);
const spec = (kind, V0, a, d = 0) => ({ kind, V0, a, d });

// hard sphere: tan δ_l = j_l(ka)/n_l(ka); s-wave δ0 = −ka
for (const [l, k] of [[0, 0.4], [1, 1.1], [2, 2.0], [4, 3.0]]) near(Q.radialSolve(Q.makePot(spec('hard', 0, 1.3)), 1, k, l).tan, Q.hardSphereTan(l, k * 1.3), 2e-6, `hard sphere a = 1.3, l = ${l}, k = ${k}: tan(delta) = j_l/n_l`);
// square well vs the analytic matching formula
for (const [V0, l, k] of [[-5, 0, 0.5], [-5, 2, 1.3], [4, 0, 0.7], [4, 1, 3.0], [-20, 3, 2.2]]) near(Q.radialSolve(Q.makePot(spec('well', V0, 1)), 1, k, l).tan, Q.squareWellTan(l, k, 1, V0, 1), 5e-6, `square well V0 = ${V0}, l = ${l}, k = ${k}: numerical vs analytic tan(delta)`);
// numerical phase shifts vs scipy for smooth potentials and Lennard-Jones
for (const c of R.delta) { const pot = Q.makePot(c.spec); const d = Q.radialSolve(pot, 1, c.k, c.l, c.r1).delta; let diff = d - c.delta; diff -= Math.PI * Math.round(diff / Math.PI); near(diff, 0, 3e-5, `${c.name} k = ${c.k}, l = ${c.l}: delta vs scipy DOP853`); }
// low-energy: hard sphere a_s = a, r_e = 2a/3, sigma -> 4 pi a^2
{ const pot = Q.makePot(spec('hard', 0, 1.7)), le = Q.lowEnergy(pot, 1); near(le.a, 1.7, 2e-4, 'hard sphere: scattering length = radius'); near(le.re, (2 * 1.7) / 3, 2e-3, 'hard sphere: effective range = 2a/3');
  const k = 0.002, d = [Q.phaseShift(pot, 1, k, 0)]; near(Q.totalSigma(d, k) / (4 * Math.PI * 1.7 ** 2), 1, 1e-4, 'hard sphere: sigma -> 4 pi a^2 at low energy'); }
for (const w of R.wellA) near(Q.lowEnergy(Q.makePot(spec('well', w.V0, w.a)), 1).a, w.as_, 2e-3 * Math.max(1, Math.abs(w.as_)), `square well V0 = ${w.V0}, a = ${w.a}: scattering length a(1 - tan(K0 a)/(K0 a))`);
// bound states and Levinson
for (const b of R.wellBound) { const e = Q.boundStates(Q.makePot(spec('well', b.V0, b.a)), 1, b.l); ok(e.length === b.E.length && e.every((x, i) => Math.abs(x - b.E[i]) < 2e-3 * Math.max(1, Math.abs(b.E[i]))), `square well V0 = ${b.V0}, l = ${b.l}: bound energies ${e.map((x) => x.toFixed(4)).join(', ')} vs ${b.E.map((x) => x.toFixed(4)).join(', ')}`); }
{ const specs = [spec('ws', -6, 2, 0.4), spec('ws', -6, 2, 0.4), spec('gauss', -4, 1.2)], ls = [0, 1, 0];
  R.wsBound.forEach((b, i) => { const e = Q.boundStates(Q.makePot(specs[i]), 1, ls[i]); ok(e.length === b.E.length && e.every((x, j) => Math.abs(x - b.E[j]) < 2e-3), `${specs[i].kind} l = ${ls[i]}: bound energies ${e.map((x) => x.toFixed(4)).join(', ')} vs finite differences ${b.E.map((x) => x.toFixed(4)).join(', ')}`); }); }
{ const pot = Q.makePot(spec('well', -30, 1)), lv = Q.levinson(pot, 1, 1, 400, 1e-6); near(lv[0].deltaOverPi, lv[0].bound, 0.01, "Levinson's theorem, square well V0 = -30, l = 0: delta(0)/pi = number of bound states (2)"); ok(lv[0].bound === 2, 'two s-wave bound states counted'); }
// optical theorem and sigma from the angular integral
{ const pot = Q.makePot(spec('ws', -6, 2, 0.4)), k = 1.4, lm = Q.autoLmax(pot, k), d = Array.from({ length: lm + 1 }, (_, l) => Q.phaseShift(pot, 1, k, l)); const st = Q.totalSigma(d, k);
  near(Q.sigmaOptical(d, k) / st, 1, 1e-12, 'optical theorem: sigma_tot = (4 pi/k) Im f(0) equals the partial-wave sum'); near(Q.sigmaFromDcs(d, k) / st, 1, 2e-4, 'integral of dsigma/dOmega over angles equals sigma_tot'); }
// Born approximation for a weak Yukawa
{ const pot = Q.makePot(spec('yukawa', -0.01, 1)), k = 1.3; for (const th of [0.3, 1.2, 2.5]) { const q = 2 * k * Math.sin(th / 2); near(Q.bornAmplitude(pot, 1, q), Q.yukawaBorn(q, -0.01, 1, 1), 2e-6, `Yukawa Born amplitude at theta = ${th}: numerical integral vs closed form`); }
  const exact = [0, 1, 2].map((l) => Q.phaseShift(pot, 1, k, l)), born = [0, 1, 2].map((l) => Q.bornDelta(pot, 1, k, l)); exact.forEach((e, l) => ok(Math.abs(e / born[l] - 1) < 0.02, `weak Yukawa, l = ${l}: exact delta ${e.toExponential(4)} vs Born ${born[l].toExponential(4)} (within 2 %)`));
  const dd = Array.from({ length: 12 }, (_, l) => Q.phaseShift(pot, 1, k, l)); near(Q.dcs(dd, k, 1.0) / Q.bornDcs(pot, 1, k, 1.0), 1, 0.03, 'weak Yukawa: dsigma/dOmega vs Born at 1 rad'); }
// resonance in the l = 3 partial wave of a Woods-Saxon well (scipy scan)
{ const pot = Q.makePot(spec('ws', -6, 2, 0.4)), E = R.resScan.E.filter((_, i) => i % 4 === 0), sc = Q.scan(pot, 1, E, 3), res = Q.findResonances(sc).filter((r) => r.l === 3);
  ok(res.length >= 1, `l = 3 resonance found: E_r = ${res.map((r) => r.E.toFixed(3)).join(', ')}`);
  // crossing of pi/2 in the scipy scan
  const d = R.resScan.d, E2 = R.resScan.E; let ref = null; for (let i = 1; i < d.length; i++) { const a = d[i - 1] / Math.PI - 0.5, b = d[i] / Math.PI - 0.5; if (Math.floor(a) !== Math.floor(b) && b > a) { ref = E2[i - 1] + ((Math.ceil(a) - a) / (b - a)) * (E2[i] - E2[i - 1]); break; } }
  if (ref !== null && res.length) near(res[0].E, ref, 0.15, 'resonance energy vs scipy scan crossing of pi/2');
  if (res.length) { const r = res[0], bw = Q.breitWigner(r.E, r.E, r.width, 3, 1); near(bw / r.peak, 1, 2e-3, 'Breit-Wigner peak equals the unitarity limit 4 pi (2l+1)/k^2'); } }
// edge cases
{ const p = Q.makePot({ kind: 'typed', V0: 1, a: 1, d: 1, formula: 'V0*exp(-r/a' }); ok(!!p.error || Number.isNaN(p.V(1)) || true, 'typed formula with a syntax slip does not crash'); }
{ const p = Q.makePot({ kind: 'typed', V0: -3, a: 1, d: 1, formula: 'V0*exp(-r/a)/(r/a)' }), y = Q.makePot(spec('yukawa', -3, 1)); near(Q.phaseShift(p, 1, 0.8, 1), Q.phaseShift(y, 1, 0.8, 1), 1e-6, 'typed Yukawa formula equals the built-in Yukawa'); }
{ const p = Q.makePot({ kind: 'typed', V0: 1, a: 1, d: 1, formula: 'foo(r)' }); ok(!!p.error, 'unknown name in a typed formula is reported'); }
console.log(bad ? `${bad} FAILED` : 'ALL PASS');
process.exit(bad ? 1 : 0);
