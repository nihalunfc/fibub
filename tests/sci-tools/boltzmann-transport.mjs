// #T2017 Boltzmann transport: headline values from recent papers.
// Parzer et al. (2024), SeeBand, arXiv 2409.06261, Eq. 5: single parabolic band with tau ~ E^(-1/2) has S = (kB/e)[eta - 2 F1/F0]
//   (we compare the size; the paper's sign is for its own charge convention). Values from scipy quad of the Fermi integrals at 300 K.
//   Eq. 6 and 7 use Sigma = D v^2 tau, so for the same tau(E) their conductivity is 3 times ours (we use v_x^2 = v^2/3) and their R_H one third.
// Kumar (2024), Appl. Phys. Lett. (arXiv 2410.00141): degenerate Lorenz number 2.44e-8 W Ohm/K^2; Kim et al.'s single-parabolic-band
//   approximation L = 1.5 + exp(-|S|/116) (L in 1e-8, S in microvolt/K) is within 5 % of the full calculation.
import { evaluate, KB, L0 } from '../../src/lib/sci/boltzmann-transport.ts';

export default async (check) => {
  const mat = { type: 'metal', kappaL: 0, bands: [{ kind: 'parabolic', dim: 3, m: 0.49, gv: 1, c: 1e-9, tau0: 1e-14, r: -0.5, edge: 0, dir: 1, name: 'b' }] };
  const at = (eta) => evaluate(mat, eta * KB * 300, 300);
  const S = { '-3': 432.97, 0: 204.50, 2: 112.39, 5: 55.81 };
  check('boltzmann-transport: Seebeck against the Fermi-integral formula of Parzer 2024 (eta = -3, 0, 2, 5)', Object.entries(S).every(([e, v]) => Math.abs(Math.abs(at(Number(e)).S) * 1e6 - v) < 0.01 * v));
  check('boltzmann-transport: Lorenz number at eta = 0 is 1.613e-8 (exact single-band value 3F2/F0 - (2F1/F0)^2)', Math.abs(at(0).L * 1e8 - 1.6130) < 5e-4);
  check('boltzmann-transport: Kim approximation L = 1.5 + exp(-|S|/116) is within 5 % of the tool for eta = -3 ... 5', [-3, -1, 0, 2, 5].every((e) => { const p = at(e); const k = 1.5 + Math.exp(-Math.abs(p.S * 1e6) / 116); return Math.abs(k / (p.L * 1e8) - 1) < 0.05; }));
  check('boltzmann-transport: degenerate limit of the Lorenz number is 2.44e-8', Math.abs(L0 * 1e8 - 2.44) < 0.005 && Math.abs(at(40).L * 1e8 - 2.44) < 0.02);
  { const p = at(-1); const rhoTool = 1 / p.sigma; check('boltzmann-transport: Parzer Eq. 6 resistivity is one third of ours for the same tau(E) (v^2 against v_x^2)', Math.abs(rhoTool / 8.5729e-4 - 1) < 2e-3 && Math.abs(p.RH / -2.5596e-6 - 1) < 2e-3); }
};
