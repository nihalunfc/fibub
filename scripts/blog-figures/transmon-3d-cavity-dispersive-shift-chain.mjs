// Figures for src/blog/discoveries/transmon-3d-cavity-dispersive-shift-chain.md
// Maths: src/lib/sci/quantum-dynamics.ts (the Quantum dynamics tool). Figure 1 uses the tool's own Hamiltonian
// eigenvalues; Figure 2 uses its Lindblad solver. Every input is a value printed in the paper's text.
import { readFileSync, writeFileSync } from 'node:fs';
import * as Q from '../../src/lib/sci/quantum-dynamics.ts';
import { chart, figure, inject } from './svg.mjs';

const FILE = new URL('../../src/blog/discoveries/transmon-3d-cavity-dispersive-shift-chain.md', import.meta.url);
const G = 92.5084;            // MHz, the coupling the paper's own chain implies (it prints 92.5 +- 1)
const D0 = 839;               // MHz, the paper's |Delta_01|/2pi
const TWOPI = 2 * Math.PI;

// ---- the exact dispersive shift from the tool's Jaynes-Cummings Hamiltonian ----
// H = delta/2 sigma_z + g (a sigma+ + a+ sigma-): the cavity pull with the atom in its ground state is
// E_low(n=1) - E_low(n=0) = -(sqrt(delta^2 + 4 g^2) - delta)/2.
function exactShift(delta, g) {
  // With two Fock levels the four states are |g,0> = -delta/2, the one-excitation pair at -+ sqrt(delta^2+4g^2)/2
  // and |e,1> = +delta/2, so sorted ascending w[0] is the lower dressed branch and w[1] is |g,0>.
  const m = Q.buildModel('jc', { N: 2, delta, g, eps: 0, kappa: 0, gamma: 0, nth: 0, are: 0, aim: 0, nfock: 0 }, 'g-fock');
  const w = Q.hermEig({ re: m.H.re, im: m.H.im }, m.d);
  return w[1] - w[0];
}
const ex0 = exactShift(D0, G), pert0 = (G * G) / D0;
console.log('exact |chi| at the paper detuning =', ex0.toFixed(4), 'MHz; second order g^2/Delta =', pert0.toFixed(4),
  'MHz; the formula is high by', ((pert0 / ex0 - 1) * 100).toFixed(3), '% and (g/Delta)^2 =', ((G / D0) ** 2 * 100).toFixed(3), '%');

const ds = [];
for (let d = 300; d <= 3000.001; d += 30) ds.push(d);
const err = ds.map((d) => +((exactShift(d, G) ? (G * G) / d / exactShift(d, G) - 1 : 0) * 100).toFixed(4));
const gd2 = ds.map((d) => +(((G / d) ** 2) * 100).toFixed(4));
const fig1 = figure(chart({
  title: 'How far the dispersive formula χ = g²/Δ is from the exact shift',
  xLabel: 'Qubit-cavity detuning |Δ|/2π (MHz)', yLabel: 'Second-order formula is high by (%)',
  xTicks: [500, 1000, 1500, 2000, 2500, 3000],
  yDomain: [0, 10],
  vlines: [{ x: D0, text: 'paper: 839 MHz' }],
  series: [
    { name: 'exact two-level shift', x: ds, y: err },
    { name: '(g/Δ)²', x: ds, y: gd2, dash: '5 4' },
  ],
  desc: 'The second-order dispersive formula is about 1.2 per cent high at the paper detuning of 839 MHz and rises steeply below about 600 MHz.',
}), `Figure 1. The dispersive shift from the tool's exact Jaynes-Cummings eigenvalues against the second-order formula the paper uses, at g/2π = 92.5 MHz. At the paper's detuning of 839 MHz the formula is ${((pert0 / ex0 - 1) * 100).toFixed(2)} % high, which the simple estimate (g/Δ)² = ${((G / D0) ** 2 * 100).toFixed(2)} % predicts almost exactly.`);

// ---- vacuum Rabi exchange on resonance and at the paper's detuning ----
// Units: g and delta are entered as angular rates in rad per microsecond, so time comes out in microseconds.
const run = (delta, g, kappa, gamma, tEnd, nt) => {
  const m = Q.buildModel('jc', { N: 4, delta, g, eps: 0, kappa, gamma, nth: 0, are: 0, aim: 0, nfock: 0 }, 'e-fock');
  const s = new Q.Solver(m, tEnd, nt, 1e-11, 1e-13); while (!s.run(2000));
  return { t: s.t.map((v) => +(v * 1000).toFixed(4)), p: s.rho.map((r) => +Q.expect(r, m.obs[1].op).toFixed(5)) };
};
const res = run(0, TWOPI * 92.5084, 0, 0, 0.006, 200);
const dis = run(TWOPI * D0, TWOPI * 92.5084, 0, 0, 0.006, 200);
const minRes = Math.min(...res.p), minDis = Math.min(...dis.p);
console.log('resonant swap: minimum P(e) =', minRes.toExponential(2), 'at t =', res.t[res.p.indexOf(minRes)], 'ns (1/(4 x 92.5 MHz) = 2.7027 ns)');
console.log('dispersive: minimum P(e) =', minDis.toFixed(5), ' predicted 1 - 4g^2/(delta^2+4g^2) =', (1 - 4 * G * G / (D0 * D0 + 4 * G * G)).toFixed(5),
  '; wiggle period 1/sqrt(delta^2+4g^2) =', (1000 / Math.hypot(D0, 2 * G)).toFixed(4), 'ns');
const fig2 = figure(chart({
  title: 'One excitation in the cavity: on resonance and at 839 MHz detuning',
  xLabel: 'Time (ns)', yLabel: 'Probability the qubit is still excited',
  xTicks: [0, 1, 2, 3, 4, 5, 6],
  yDomain: [0, 1.05],
  series: [
    { name: 'on resonance (δ = 0)', x: res.t, y: res.p },
    { name: 'δ/2π = 839 MHz', x: dis.t, y: dis.p },
  ],
  desc: 'On resonance the excitation moves fully into the cavity in 2.7 nanoseconds; at the paper detuning the qubit only dips to about 0.954 and returns every 1.16 nanoseconds.',
}), `Figure 2. The same coupling, g/2π = 92.5 MHz, run with the tool's Lindblad solver. On resonance the excitation swaps into the cavity completely in ${res.t[res.p.indexOf(minRes)]} ns. At the paper's detuning it never leaves: the qubit dips only to ${minDis.toFixed(3)} and comes back every ${(1000 / Math.hypot(D0, 2 * G)).toFixed(2)} ns. That is what "dispersive" means, and it is why reading the cavity does not destroy the qubit.`);

let md = readFileSync(FILE, 'utf8');
md = inject(md, 'chi', fig1);
md = inject(md, 'rabi', fig2);
writeFileSync(FILE, md);
console.log('fig1 bytes', fig1.length, 'fig2 bytes', fig2.length);
