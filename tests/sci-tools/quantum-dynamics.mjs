// #T1302 Quantum dynamics against numbers in recent open papers (headline values only, not tables).
//  - Suttorp (2024), "Eigenmode analysis of the damped Jaynes-Cummings model" (University of Amsterdam, arXiv 2401.13348):
//    modes of the cavity-damped resonant JC model decay as exp(lambda tau) with lambda = -1 +- sqrt(1 - 4a), tau = kappa t, a = f^2/kappa^2 = 5,
//    where the paper's dissipator is kappa (2 a rho a+ - ...), i.e. the tool's kappa = 2 kappa_paper.
//  - Mousavi (2024), "Quantum correlations under environmental decoherence" (arXiv 2402.04086): two qubits, T = 0 amplitude damping gamma,
//    concurrence of w|01><01| + (1-w)|Phi+><Phi+| (Eq. 64), and the steady state of the anisotropic XY pair with a field (Eqs. 49-50).
import * as Q from '../../src/lib/sci/quantum-dynamics.ts';
const run = (m, tEnd, nt) => { const s = new Q.Solver(m, tEnd, nt, 1e-10, 1e-12); while (!s.run(1000)); return s; };
export default async (check, hh) => {
  { const f = Math.sqrt(5), kap = 2, m = Q.buildModel('jc', { N: 12, delta: 0, g: f, kappa: kap, gamma: 0, nth: 0, are: 0, aim: 0, nfock: 0 }, 'e-fock'), s = run(m, 3, 60), W = Math.sqrt(f * f - kap * kap / 16);
    let worst = 0; s.t.forEach((t, i) => { const ce = Math.exp(-kap * t / 4) * (Math.cos(W * t) + kap / (4 * W) * Math.sin(W * t)); worst = Math.max(worst, Math.abs(Q.expect(s.rho[i], m.obs[1].op) - ce * ce)); });
    check('quantum-dynamics paper: Suttorp 2024, damped JC population follows the eigenmode pair -1 +- i sqrt(19) (oscillation 2W = 4.3589)', worst < 1e-7 && Math.abs(2 * W - Math.sqrt(19)) < 1e-12); }
  { const w = 0.5, gam = 0.1, P = { d1: 0, d2: 0, o1: 0, o2: 0, J: 0, Jan: 0, T1: 1 / gam, T2: 0, nth: 0 }, A = run(Q.buildModel('two', P, 'eg'), 20, 40), B = run(Q.buildModel('two', P, 'phi+'), 20, 40);
    const C = (t) => { const sh = Math.sinh(gam * t / 2), ch = Math.cosh(gam * t / 2); return Math.max(0, Math.exp(-gam * t) * ((1 - w) - 2 * Math.exp(-gam * t / 2) * Math.sqrt((1 - w) * sh * (sh + w * ch)))); };
    let worst = 0; for (let i = 0; i <= 40; i += 4) { const r = { re: new Float64Array(16), im: new Float64Array(16) }; for (let k = 0; k < 16; k++) { r.re[k] = w * A.rho[i].re[k] + (1 - w) * B.rho[i].re[k]; r.im[k] = w * A.rho[i].im[k] + (1 - w) * B.rho[i].im[k]; } worst = Math.max(worst, Math.abs(Q.concurrence(r) - C(A.t[i]))); }
    check('quantum-dynamics paper: Mousavi 2024 Eq. 64, concurrence of the mixed start state under decay (largest difference ' + worst.toExponential(1) + ')', worst < 1e-5); }
  { const m = Q.buildModel('two', { d1: 1, d2: 1, o1: 0, o2: 0, J: 0.1, Jan: 0.5, T1: 10, T2: 0, nth: 0 }, 'gg'), r = Q.steadyState(m), d = Q.diag(r, 4);
    check('quantum-dynamics paper: Mousavi 2024 steady state, populations Delta^2/(gamma^2 + 4 Omega^2) = 0.04990 and concurrence 0.2999', Math.abs(d[0] - 0.0499002) < 1e-6 && Math.abs(Q.concurrence(r) - 0.2999) < 1e-4); }
  // added 2026-12-08: log-negativity of the same steady state, and the Werner start state (Mousavi 2024, Eq. 16 and Eq. 41)
  { const m = Q.buildModel('two', { d1: 1, d2: 1, o1: 0, o2: 0, J: 0.1, Jan: 0.5, T1: 10, T2: 0, nth: 0 }, 'gg'), r = Q.steadyState(m);
    check('quantum-dynamics paper: Mousavi 2024 steady-state log-negativity 0.3784', Math.abs(Q.negativity(r, 2, 2).logN - 0.3784) < 1e-4); }
  { const w = 0.6, r = Q.buildModel('two', { d1: 0, d2: 0, o1: 0, o2: 0, J: 1, Jan: 0, T1: 0, T2: 0, nth: 0, wmix: w }, 'psi-').rho0;
    check('quantum-dynamics paper: Mousavi 2024 Werner state p|Psi-><Psi-| + (1-p)/4: C(0) = max(0, |p| - (1-p)/2) = 0.4 at p = 0.6', Math.abs(Q.concurrence(r) - 0.4) < 1e-9); }

  // added 2026-12-08 with the article "A transmon's published parameters all follow from two measured numbers"
  // (D'Elia et al. 2024, Applied Sciences 14(4) 1478, doi:10.3390/app14041478): Delta01/2pi = -839 MHz,
  // g01/2pi = 92.5084 MHz (the value the paper's own chain implies). Pinned to closed forms, not decimals.
  { const g = 92.5084, dl = 839;
    const m = Q.buildModel('jc', { N: 2, delta: dl, g, eps: 0, kappa: 0, gamma: 0, nth: 0, are: 0, aim: 0, nfock: 0 }, 'g-fock');
    const w = Q.hermEig({ re: m.H.re, im: m.H.im }, m.d);
    hh.rel('quantum-dynamics paper: D\'Elia 2024, exact cavity pull is (sqrt(Delta^2+4g^2) - Delta)/2', w[1] - w[0], (Math.hypot(dl, 2 * g) - dl) / 2, 1e-10);
    hh.rel('quantum-dynamics paper: ... and the second-order chi = g^2/Delta is high by (g/Delta)^2 to first order', (g * g / dl) / (w[1] - w[0]) - 1, (g / dl) ** 2, 0.02);
    const mr = Q.buildModel('jc', { N: 2, delta: 0, g, eps: 0, kappa: 0, gamma: 0, nth: 0, are: 0, aim: 0, nfock: 0 }, 'e-fock');
    const sr = new Q.Solver(mr, Math.PI / (2 * g), 1, 1e-11, 1e-13); while (!sr.run(2000));
    hh.near('quantum-dynamics paper: ... resonant vacuum-Rabi swap is complete at t = pi/(2g)', Q.expect(sr.rho[1], mr.obs[1].op), 0, 1e-9);
  }
};
