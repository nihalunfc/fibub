// kuramoto-model paper test (builder 11, 2026-12-07).
// Park and Park (2024), arXiv 2406.18904 (PRE 110, 034216): frequency density g(w) = (3/2)(1 - 4 w^2) on [-1/2, 1/2], Kc = 4/(3 pi).
// Kalloniatis and McLennan-Smith (2023), arXiv 2311.15228: rectangular distribution Kc = 4/pi per unit half-width, jump r = pi/4.
// Kirillov and Klinshov (2026), arXiv 2603.28523 (CC BY 4.0): Lorentzian Delta = 1 has Kc = 2 and r = sqrt((K - 2)/K).
import { kcTheory, rTheory, sampleFreqs } from '../../src/lib/sci/kuramoto-model.ts';

export default async (check) => {
  const par = { kind: 'parabola', width: 0.5, centre: 0, cap: 0 };
  check('parabola: Kc = 4/(3 pi) = 0.42441 (Park and Park 2024)', Math.abs(kcTheory(par) - 4 / (3 * Math.PI)) < 1e-9);
  // self-consistent r(K) solved with scipy.optimize.brentq on r = K r int g(w) cos^2 over |w| < K r
  const sci = [[0.45, 0.529894], [0.5, 0.777621], [0.6, 0.904432], [0.8, 0.954910], [1.0, 0.972772]];
  check('parabola: self-consistent r(K) at five K equals scipy within 5e-5', sci.every(([K, r]) => Math.abs(rTheory(par, K) - r) < 5e-5));
  check('parabola: below Kc incoherent', rTheory(par, 0.4) === 0);
  const f = sampleFreqs(par, 1000, 1, 'quantile');
  const sorted = Array.from(f).sort((a, b) => a - b);
  check('parabola: quantile samples lie in [-w, w] and are symmetric', sorted[0] > -0.5 && sorted[999] < 0.5 && Math.abs(sorted[0] + sorted[999]) < 1e-9);
  const uni = { kind: 'uniform', width: 1, centre: 0, cap: 0 };
  check('uniform: Kc = 4/pi (Kalloniatis and McLennan-Smith 2023)', Math.abs(kcTheory(uni) - 4 / Math.PI) < 1e-9);
  check('uniform: r at Kc is pi/4 (first-order jump)', Math.abs(rTheory(uni, 4 / Math.PI + 1e-6) - Math.PI / 4) < 2e-3);
  const lor = { kind: 'lorentz', width: 1, centre: 0, cap: 1e6 };
  check('lorentzian: Kc = 2 and r = sqrt((K - 2)/K) (Kirillov and Klinshov 2026)', Math.abs(kcTheory(lor) - 2) < 1e-5 && Math.abs(rTheory(lor, 4) - Math.sqrt(0.5)) < 1e-4);
};
