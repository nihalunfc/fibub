// #T2022 Josephson junctions, pinned to recent papers:
//  - Seleznev and Fominov (2024), arXiv:2407.05670, Eqs. 12 and 38 (A = 0): retrapping current j_r = 4 eps / pi with eps = 1 / sqrt(beta_c) for small eps; and Eq. 51:
//    resonant switching current j_sw = sqrt(1 - (Omega / omega_p)^4), i.e. omega_0(i) = omega_p (1 - i^2)^(1/4) equals the drive frequency.
//  - Kammerer et al. (2024), arXiv:2411.15048, Eq. 7: the barrier in the cubic approximation (4 sqrt(2) / 3) E_J (1 - I/Ic)^(3/2); Ic = 242 uA, f_p = 138.3 GHz.
import { ivSweep, retrapApprox, plasmaFreq, barrier, betaC, EJ, KB } from '../../src/lib/sci/josephson-junctions.ts';

export default async (check) => {
  const r = await ivSweep({ betaC: 25, imax: 1.6, n: 160 });
  check(`josephson: simulated retrapping current at betaC = 25 is ${r.ir.toFixed(3)} Ic (paper formula 4/(pi sqrt(betaC)) = ${retrapApprox(25).toFixed(3)})`, Math.abs(r.ir - retrapApprox(25)) < 0.02);
  const c = { Ic: 242e-6, R: 1, C: 9.738e-13 }, Om = 0.6 * plasmaFreq(c), i = Math.sqrt(1 - 0.6 ** 4);
  check(`josephson: plasma frequency at the resonant switching bias sqrt(1 - 0.6^4) = ${i.toFixed(4)} equals the drive (ratio ${(plasmaFreq(c, i) / Om).toFixed(6)})`, Math.abs(plasmaFreq(c, i) / Om - 1) < 1e-12);
  check(`josephson: f_p = ${(plasmaFreq(c) / 2 / Math.PI / 1e9).toFixed(1)} GHz for Ic = 242 uA and C = 0.974 pF (paper: 138.3)`, Math.abs(plasmaFreq(c) / 2 / Math.PI / 1e9 - 138.3) < 0.1);
  const ratio = barrier(0.99) / ((4 * Math.SQRT2) / 3 * Math.pow(0.01, 1.5));
  check(`josephson: exact barrier over the paper's cubic approximation at i = 0.99 is ${ratio.toFixed(4)} (should be 1)`, Math.abs(ratio - 1) < 1e-3);
  void betaC; void EJ; void KB;
};
