// #T2016 Classical DFT: headline values from recent papers.
// Sammueller, Hermann and Schmidt (2023), Phys. Rev. E 107, 034109 (arXiv 2212.01780): hard spheres at a hard wall, Rosenfeld
// functional, reservoir chemical potentials beta mu = 3, 5, 7 give bulk densities 0.4890, 0.6032 (we get 0.6033), 0.6908; the
// simulated chemical potentials at those densities (2.9572, 4.8930, 6.7983) lie closer to White Bear than to Rosenfeld.
// Pihlajamaa, van de Pol and Janssen (2025), arXiv 2508.14642: the main hard-sphere state point is eta = 0.49, rho = 0.94; WBII at that state converges and obeys the contact theorem.
// Sammueller et al. (2024), arXiv 2408.15835: a mean-field attraction on a hard-sphere reference has coexistence-curve exponent 1/2.
import { makeCtx, bulk, coexistence, solve } from '../../src/lib/sci/classical-dft.ts';

export default async (check) => {
  const mu = (f, r) => bulk(makeCtx({ functional: f, m: 24, L: 4, rhoB: 0.5, right: 'bulk' }), r).mu;
  const rho = (f, target) => { const c = makeCtx({ functional: f, m: 24, L: 4, rhoB: 0.5, right: 'bulk' }); let lo = 0.01, hi = 0.9; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (bulk(c, m).mu < target) lo = m; else hi = m; } return (lo + hi) / 2; };
  check('classical-dft: Rosenfeld bulk densities for beta mu = 3, 5, 7 match Sammueller 2023 (0.4890, 0.6032, 0.6908)', Math.abs(rho('rf', 3) - 0.4890) < 2e-4 && Math.abs(rho('rf', 5) - 0.6032) < 2e-4 && Math.abs(rho('rf', 7) - 0.6908) < 2e-4);
  const sim = [[0.4890, 2.9572], [0.6032, 4.8930], [0.6908, 6.7983]];
  check('classical-dft: White Bear chemical potential is closer than Rosenfeld to the simulated one at all three densities', sim.every(([r, m]) => Math.abs(mu('wb', r) - m) < Math.abs(mu('rf', r) - m)) && sim.every(([r, m]) => Math.abs(mu('wb2', r) - m) < 0.03));
  { const r = solve({ functional: 'wb2', m: 96, L: 12, rhoB: 0.94, right: 'bulk' }); check(`classical-dft: White Bear II converges at rho = 0.94 (eta = ${(Math.PI * 0.94 / 6).toFixed(3)}) and the contact theorem holds within 0.5 %`, r.converged && Math.abs(r.contact / r.P - 1) < 5e-3); }
  const T0 = 1.41, gap = (f) => { const co = coexistence(makeCtx({ functional: 'wb2', m: 24, L: 4, rhoB: 0.1, right: 'bulk', attract: { epsOverKT: 1 / (T0 * f), sigmaOverD: 1, rc: 5 } })); return co.rhoL - co.rhoV; };
  const fs = [0.99, 0.97, 0.94, 0.9], x = fs.map((f) => Math.log(1 - f)), y = fs.map((f) => Math.log(gap(f))), mx = x.reduce((a, b) => a + b) / 4, my = y.reduce((a, b) => a + b) / 4;
  const slope = x.reduce((s, v, i) => s + (v - mx) * (y[i] - my), 0) / x.reduce((s, v) => s + (v - mx) ** 2, 0);
  check(`classical-dft: mean-field coexistence-curve exponent is 1/2 (got ${slope.toFixed(3)})`, Math.abs(slope - 0.5) < 0.03);
};
