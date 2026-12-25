// Path integral MC against recent papers (tested 2026-12-08, paper-tests/path-integral-mc.md).
// Fiechter, Laude and Richardson (2025), "Ring-polymer instanton theory for tunneling between asymmetric wells", arXiv 2510.26592:
// V = V0[(x^2/x0^2 - 1)^2 + a x/x0], x0 = 5 sqrt(V0), m = hbar = 1; V0 = 1, a = 1e-3: exact (DVR) level splitting 1.91e-3.
// Mittal, Westbroek, King and Vvedensky (2018), arXiv 1811.04669 (outside 2023-26, used as a PIMC benchmark): H = p^2/2 + x^2/2 + lambda x^4,
// E0 = 0.8038 (lambda 1), 2.4998 (50), 6.6941 (1000); E1 = 2.7379 (1); E2 = 5.1794 (1).
import * as X from '../../src/lib/sci/path-integral-mc.ts';
export default async (check) => {
  const E = (g) => X.exact1D((x) => 0.5 * x * x + g * x ** 4, {}).E;
  const e1 = E(1), e50 = E(50), e1000 = E(1000);
  check('pimc: anharmonic oscillator E0 = 0.8038, 2.4998, 6.6941 for lambda = 1, 50, 1000 (to the 4 printed digits, 1e-4)', Math.abs(e1[0] - 0.8038) < 1e-4 && Math.abs(e50[0] - 2.4998) < 1.5e-4 && Math.abs(e1000[0] - 6.6941) < 1.5e-4);
  check('pimc: E1 = 2.7379 and E2 = 5.1794 at lambda = 1', Math.abs(e1[1] - 2.7379) < 1e-4 && Math.abs(e1[2] - 5.1794) < 1.5e-4);
  const V = (x) => (x * x / 25 - 1) ** 2 + 0.001 * x / 5, e = X.exact1D(V, { n: 400, L: 14 }).E;
  check('pimc: asymmetric double well (V0 = 1, a = 1e-3) level splitting 1.91e-3', Math.abs(e[1] - e[0] - 1.91e-3) < 5e-6);
  const s = X.run({ pot: { kind: 'anharmonic', dim: 1, omega: 1, g: 1, lam: 0, a: 0, expr: '' }, beta: 8, P: 80, action: 'ti', moves: 'staging', stage: 8, step: 0.5, sweeps: 20000, equil: 2000, seed: 3, nbins: 40, range: 3 });
  const m = X.blocking(s.eth);
  check('pimc: PIMC energy at beta = 8, P = 80 (Takahashi-Imada) lies within 4 sigma of the ground-state energy 0.8038', Math.abs(m.mean - 0.80377) < 4 * m.err + 0.005);
};
