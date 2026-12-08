// Checks for src/lib/sci/vqe-playground.ts against numpy/scipy references and exact results. Run: node tests/research2/vqe-playground.mjs
import { readFileSync } from 'node:fs';
import * as V from '../../src/lib/sci/vqe-playground.ts';
const ref = JSON.parse(readFileSync(new URL('./vqe-playground.ref.json', import.meta.url), 'utf8'));
let fails = 0;
const ok = (c, m) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${m}`); if (!c) fails++; };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol, `${m} (got ${a}, want ${b})`);
// 1 exact ground energies against numpy eigvalsh
for (const [name, h, n] of [['tfim4', V.tfim(4, 1, 0.7, true)], ['heis4', V.heisenberg(4, 1, true)], ['heis6', V.heisenberg(6, 1, false)], ['tfim8', V.tfim(8, 1, 1.1, false)], ['tfim2', V.tfim(2, 1, 0.5, false)]]) { const g = V.exactGround(h); near(g.e0, ref[name].e0, 1e-8, `exact ground energy of ${name} (${g.method}) equals numpy eigvalsh`); }
ok(V.exactGround(V.tfim(4, 1, 0.7, true)).vectors.length === ref.tfim4.deg, 'non-degenerate ground state is found once');
// 2 ansatz energy against numpy circuit
{ const a = V.hardwareEfficient(3, 2); near(V.costOf(a, V.tfim(3, 1, 0.8, false), ref.hea.theta), ref.hea.E, 1e-10, 'hardware-efficient ansatz energy equals the numpy circuit simulation'); ok(a.nParams === 18, 'hardware-efficient 3 qubits 2 layers has 18 parameters'); }
// 3 parameter shift against finite differences and against numpy-checkable analytic derivative
for (const [a, h, name] of [[V.hardwareEfficient(3, 2), V.tfim(3, 1, 0.8, false), 'hardware-efficient'], [V.uccLike(4), V.heisenberg(4, 1, true), 'UCC-like'], [V.qaoa(V.maxcutHam(5, V.graphEdges('ring', 5)), 2), V.maxcutHam(5, V.graphEdges('ring', 5)), 'QAOA']]) {
  const th = Array.from({ length: a.nParams }, (_, i) => 0.3 + 0.17 * i - 0.05 * i * i), g1 = V.paramShiftGrad(a, h, th), g2 = V.finiteDiffGrad(a, h, th); let w = 0; g1.forEach((v, i) => { w = Math.max(w, Math.abs(v - g2[i])); }); ok(w < 1e-7, `parameter-shift gradient equals finite differences for ${name} (${a.nParams} parameters, worst ${w.toExponential(1)})`); }
{ const a = V.hardwareEfficient(1, 0), h = V.parseHam('1 Z'); const th = [0.7, 0.2]; near(V.costOf(a, h, th), Math.cos(0.7), 1e-12, 'one qubit RY(t)|0>: <Z> = cos t'); near(V.paramShiftGrad(a, h, th)[0], -Math.sin(0.7), 1e-12, 'parameter shift gives -sin t'); }
// 4 QAOA p = 1 on a ring: analytic formula and numpy
{ const e = V.graphEdges('ring', 6), h = V.maxcutHam(6, e), a = V.qaoa(h, 1), off = V.cutOffset(e); let w = 0, w2 = 0;
  for (const r of ref.qaoa) { const E = V.costOf(a, h, [r.g, r.b]); w = Math.max(w, Math.abs(E - r.E)); w2 = Math.max(w2, Math.abs(off - E - V.ringQaoaCut(6, r.g, r.b))); }
  ok(w < 1e-10, `QAOA p = 1 on a 6-ring equals the numpy simulation at 4 points (worst ${w.toExponential(1)})`); ok(w2 < 1e-10, `QAOA p = 1 on a ring equals the closed form n(1/2 + sin 4b sin 2g / 4) (worst ${w2.toExponential(1)})`);
  near(off - V.costOf(a, h, [Math.PI / 4, Math.PI / 8]), 4.5, 1e-10, 'ring p = 1 optimum: expected cut 4.5 of 6 edges, ratio 3/4');
  const ek = V.graphEdges('complete', 4), hk = V.maxcutHam(4, ek), ak = V.qaoa(hk, 1); let w3 = 0; for (const r of ref.qaoaK4) w3 = Math.max(w3, Math.abs(V.costOf(ak, hk, [r.g, r.b]) - r.E)); ok(w3 < 1e-10, 'QAOA p = 1 on K4 equals numpy'); near(V.maxCutBrute(4, ek).best, 4, 0, 'brute-force MaxCut of K4 is 4'); near(V.maxCutBrute(6, e).best, 6, 0, 'brute-force MaxCut of an even ring is all edges'); near(V.maxCutBrute(5, V.graphEdges('ring', 5)).best, 4, 0, 'odd ring of 5 cuts 4'); }
// 5 optimisers
{ const h = V.heisenberg(2, 1, false), a = V.uccLike(2), x0 = [0.3];
  for (const opt of ['nm', 'adam', 'spsa']) { const r = V.optimise(a, h, { opt, iters: opt === 'spsa' ? 300 : 150, lr: opt === 'spsa' ? 0.3 : 0.1, shots: 0, seed: 3, x0 }); near(r.best, ref.heis2, 5e-3, `${opt}: 2-qubit Heisenberg with the UCC-like ansatz reaches the exact -3`); }
  const hh = V.tfim(2, 1, 0.5, false), ah = V.hardwareEfficient(2, 1), exact = V.exactGround(hh).e0, r2 = V.optimise(ah, hh, { opt: 'spsa', iters: 400, lr: 0.5, shots: 0, seed: 5, x0: V.initialParams(ah, 'random', 5, false) }); ok(r2.best - exact < 0.02, `SPSA converges on a 2-qubit transverse-field Ising problem (error ${(r2.best - exact).toExponential(1)})`);
  const r3 = V.optimise(ah, hh, { opt: 'spsa', iters: 400, lr: 0.5, shots: 200, seed: 5, x0: V.initialParams(ah, 'random', 5, false) }); ok(r3.best - exact < 0.12, `SPSA with 200 shots per term still gets close (error ${(r3.best - exact).toFixed(3)})`);
  const r4 = V.optimise(V.hardwareEfficient(4, 4), V.tfim(4, 1, 0.7, true), { opt: 'adam', iters: 400, lr: 0.1, shots: 0, seed: 1, x0: V.initialParams(V.hardwareEfficient(4, 4), 'random', 1, false) }); ok(r4.best - ref.tfim4.e0 < 0.001 && r4.best >= ref.tfim4.e0 - 1e-9, `Adam with 4 layers on a 4-qubit TFIM ring is within 0.001 of the exact ${ref.tfim4.e0.toFixed(4)} and never below it (${r4.best.toFixed(4)})`); }
// 6 variational principle and fidelity
{ const h = V.tfim(4, 1, 0.7, true), a = V.hardwareEfficient(4, 2), g = V.exactGround(h); let min = Infinity; for (let s = 0; s < 30; s++) min = Math.min(min, V.costOf(a, h, V.initialParams(a, 'random', s, false))); ok(min >= g.e0 - 1e-9, 'every trial energy is at or above the exact ground energy'); near(V.fidelity(g.vectors, V.runAnsatz(a, 4, V.initialParams(a, 'zero', 1, false))), V.fidelity(g.vectors, V.zeroState(4)), 1e-12, 'fidelity of the all-zero parameter state equals the overlap of |0000> with the ground state'); }
// 7 parser and edge cases
{ const h = V.parseHam('-1.0 ZZI + 0.5*XII - 0.25 IYY'); ok(h.n === 3 && h.terms.length === 3 && h.terms[0].c === -1 && h.terms[2].c === -0.25, 'Pauli sum parser reads signs and coefficients'); let m = ''; try { V.parseHam('ZZ + XXX'); } catch (e) { m = e.message; } ok(m.includes('same length'), 'mixed lengths give a message'); m = ''; try { V.parseHam('2 AB'); } catch (e) { m = e.message; } ok(m.includes('could not read'), 'bad Pauli letters give a message'); m = ''; try { V.qaoa(V.tfim(3, 1, 1, false), 1); } catch (e) { m = e.message; } ok(m.includes('only of Z'), 'QAOA on a non-diagonal Hamiltonian gives a message');
  const hy = V.parseHam('1 Y'); near(V.energy(hy, V.runAnsatz(V.hardwareEfficient(1, 0), 1, [Math.PI / 2, 0])), 0, 1e-12, 'Y expectation of RY(pi/2)|0> (the +X state) is 0'); }
// 8 Lanczos agrees with dense above 7 qubits (tfim8 above), and the shot-noise estimate is unbiased
{ const h = V.tfim(3, 1, 0.8, false), a = V.hardwareEfficient(3, 1), th = V.initialParams(a, 'random', 2, false), s = V.runAnsatz(a, 3, th), ex = V.energy(h, s), r = V.rng(9); let tot = 0; const N = 400; for (let i = 0; i < N; i++) tot += V.noisyEnergy(h, s, 100, r); near(tot / N, ex, 0.02, 'shot-noise energy estimate averages to the exact energy'); }
// 9 uniform fields (Heisenberg: +hz Z + hx X, as in the VQE papers; Ising: -hz Z) against numpy eigvalsh
{ const g = (h) => V.exactGround(h).e0;
  near(g(V.heisenberg(5, 1, true, 1)), -8.472135954999585, 1e-9, 'Heisenberg ring N = 5 with hz = 1: -8.47214 (Pankkonen et al. 2025; the field-free ring has -7.47214)');
  near(g(V.heisenberg(5, 1, true)), -7.472135954999585, 1e-9, '... and without the field exactly 1 higher'); near(g(V.heisenberg(6, 1, true, 1)), -11.211102550927983, 1e-9, 'Heisenberg ring N = 6 with hz = 1: -11.21110 (an even ring is a singlet, no field effect)');
  near(g(V.heisenberg(3, 1, false, 0.4, 0.7)), -4.806225774829856, 1e-9, 'open Heisenberg chain with hz = 0.4 and hx = 0.7 equals numpy');
  near(g(V.tfim(4, 1, 0.7, true, 0.3)), -5.631529003494482, 1e-9, 'Ising ring with a longitudinal field hz = 0.3 equals numpy'); near(g(V.tfim(5, 1, 1.1, false, -0.5)), -8.016129508516185, 1e-9, 'Ising chain with hz = -0.5 equals numpy');
  ok(V.heisenberg(4, 1, true).terms.length === V.heisenberg(4, 1, true, 0, 0).terms.length && V.tfim(4, 1, 1, true).terms.length === 8, 'zero fields add no terms'); }
console.log(fails ? `${fails} FAILED` : 'ALL PASSED'); process.exit(fails ? 1 : 0);
