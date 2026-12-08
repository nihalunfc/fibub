// #T1940 phase field: pinned checks against two recent papers (numbers computed by the tool's library).
// Yu, Zhou and Zhang (2026), arXiv:2609.07764: Cahn-Hilliard with f = r phi^2/2 + phi^4/4, kappa = M = 1; sigma_max = (r + 3 phibar^2)^2 / 4
//   and t_amp = ln(50) / sigma_max, quoted as about 63-296, 16-29 and 7-10 for r = -0.5, -1, -1.5. The tool's units are those of r = -1 after
//   phi = sqrt|r| psi, eps^2 = kappa / |r|, time unit 1 / |r|.
// Chen et al. (2026), arXiv:2601.15134: 1D Cahn-Hilliard, F = alpha phi^4/4 - beta phi^2/2 + beta^2/(4 alpha), alpha = beta = 1: kink energy
//   2 E_min = 0.0596, 0.0189, 0.0060 for kappa = 1e-3, 1e-4, 1e-5; spinodal periods 0.2810, 0.5620, 1.4050 (= 2 pi sqrt(2 kappa)).
import * as P from '../../src/lib/sci/phase-field.ts';
export default async (check, h) => {
  const tamp = (r, pb) => { const eps = Math.sqrt(1 / -r), phi0 = pb / Math.sqrt(-r), k = P.fastestK(phi0, eps); return Math.log(50) / (P.growthRate('ch', phi0, eps, k) * -r); };
  for (const [r, lo, hi] of [[-0.5, 63, 296], [-1, 16, 29], [-1.5, 7, 10]]) { check(`phase-field paper 2609.07764: t_amp at r = ${r}, phibar = 0 rounds to ${lo}`, Math.round(tamp(r, 0)) === lo); check(`phase-field paper 2609.07764: t_amp at r = ${r}, phibar = 0.30 rounds to ${hi}`, Math.round(tamp(r, 0.3)) === hi); }
  h.near('phase-field paper 2609.07764: k* = sqrt(-a/2) = 0.6828 at r = -1, phibar = 0.15', P.fastestK(0.15, 1), 0.6828, 1e-4);
  // simulated peak of S(k) after about t_amp (their setup: r = -1, phibar = 0.15, N = 128, dt = 0.05, noise 0.02) sits within one grid wave number of k*
  { const s = new P.PhaseField({ n: 128, dx: 1, eps: 1, phi0: 0.15, dt: 0.05, model: 'ch', noise: 0.02, seed: 5 }); while (s.t < 30) s.step(); const S = s.structure(); let b = 0; for (let i = 0; i < S.S.length; i++) if (S.S[i] > S.S[b]) b = i; const dk = (2 * Math.PI) / 128;
    check('phase-field paper 2609.07764: simulated S(k) peak within one grid step of k*', Math.abs(S.k[b] - P.fastestK(0.15, 1)) <= dk * 1.01); }
  for (const [k, e2, ps] of [[1e-3, 0.0596, 0.2810], [1e-4, 0.0189, 0.0595], [1e-5, 0.0060, 0.0199]]) h.near(`phase-field paper 2601.15134: 2 E_min at kappa = ${k}`, 2 * P.surfaceTension(Math.sqrt(k)), e2, 5e-5);
  for (const [k, ps] of [[1e-3, 0.2810], [4e-3, 0.5620], [2.5e-2, 1.4050]]) h.near(`phase-field paper 2601.15134: spinodal period at kappa = ${k}`, (2 * Math.PI) / P.fastestK(0, Math.sqrt(k)), ps, 5e-5);
  h.near('phase-field paper 2601.15134: minimum period 2 pi sqrt(kappa) at kappa = 1e-3', (2 * Math.PI) / (1 / Math.sqrt(1e-3)), 0.1987, 5e-5);
};
