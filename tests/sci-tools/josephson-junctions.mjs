// #T2022 Josephson junctions, pinned to recent papers:
//  - Seleznev and Fominov (2024), arXiv:2407.05670, Eqs. 12 and 38 (A = 0): retrapping current j_r = 4 eps / pi with eps = 1 / sqrt(beta_c) for small eps; and Eq. 51:
//    resonant switching current j_sw = sqrt(1 - (Omega / omega_p)^4), i.e. omega_0(i) = omega_p (1 - i^2)^(1/4) equals the drive frequency.
//  - Kammerer et al. (2024), arXiv:2411.15048, Eq. 7: the barrier in the cubic approximation (4 sqrt(2) / 3) E_J (1 - I/Ic)^(3/2); Ic = 242 uA, f_p = 138.3 GHz.
import { ivSweep, retrapApprox, plasmaFreq, barrier, betaC, EJ, KB, EC, E_CHARGE, escapeRate } from '../../src/lib/sci/josephson-junctions.ts';

export default async (check, h) => {
  const r = await ivSweep({ betaC: 25, imax: 1.6, n: 160 });
  check(`josephson: simulated retrapping current at betaC = 25 is ${r.ir.toFixed(3)} Ic (paper formula 4/(pi sqrt(betaC)) = ${retrapApprox(25).toFixed(3)})`, Math.abs(r.ir - retrapApprox(25)) < 0.02);
  const c = { Ic: 242e-6, R: 1, C: 9.738e-13 }, Om = 0.6 * plasmaFreq(c), i = Math.sqrt(1 - 0.6 ** 4);
  check(`josephson: plasma frequency at the resonant switching bias sqrt(1 - 0.6^4) = ${i.toFixed(4)} equals the drive (ratio ${(plasmaFreq(c, i) / Om).toFixed(6)})`, Math.abs(plasmaFreq(c, i) / Om - 1) < 1e-12);
  check(`josephson: f_p = ${(plasmaFreq(c) / 2 / Math.PI / 1e9).toFixed(1)} GHz for Ic = 242 uA and C = 0.974 pF (paper: 138.3)`, Math.abs(plasmaFreq(c) / 2 / Math.PI / 1e9 - 138.3) < 0.1);
  const ratio = barrier(0.99) / ((4 * Math.SQRT2) / 3 * Math.pow(0.01, 1.5));
  check(`josephson: exact barrier over the paper's cubic approximation at i = 0.99 is ${ratio.toFixed(4)} (should be 1)`, Math.abs(ratio - 1) < 1e-3);

  // 2026-12-08: Lu et al. (2023), Electronics 12(2): 416, doi 10.3390/electronics12020416 (CC BY 4.0).
  // EJ = 0.76 K per junction, ICAB = 33 nA, ISW = 9 nA, charging energy 8 mK written as (2e)^2 / 2Cg,
  // and a shunt capacitance printed as 0.5 nF in one caption and about 0.5 pF in another.
  {
    const pairEC = (C) => (4 * EC(C)) / KB; // the paper's (2e)^2 / 2C, in kelvin
    h.rel('josephson: (2e)^2/2C is exactly 4 x the tool EC at C = 0.5 pF', pairEC(0.5e-12), (4 * E_CHARGE ** 2) / (2 * 0.5e-12 * KB), 1e-12);
    h.rel('josephson: the paper two capacitance captions differ by exactly 1000', pairEC(0.5e-12) / pairEC(0.5e-9), 1000, 1e-12);
    h.rel('josephson: 8 mK in the Cooper-pair convention needs Cg = 0.4648 pF', (4 * E_CHARGE ** 2) / (2 * KB * 8e-3) * 1e12, 0.4648, 1e-3);
    h.rel('josephson: EJ/kB at Ic = 33 nA is 0.7866 K (paper quotes 0.76 K, 3.5 % away)', EJ(33e-9) / KB, 0.7866, 1e-4);
    const c = { Ic: 33e-9, R: 5e8, C: 0.5e-12 };
    h.rel('josephson: washboard barrier at i = 0.273 is 1.2173 EJ', barrier(0.273), 1.2173, 1e-4);
    check(`josephson: Kramers rate at the paper measured 9/33 bias and 30 mK is ${escapeRate(c, 0.273, 0.03).toExponential(2)} per second, under 1e-4`, escapeRate(c, 0.273, 0.03) < 1e-4);
    h.rel('josephson: the bias reaching 1000 escapes per second at 30 mK is 0.5647 Ic', escapeRate(c, 0.5647, 0.03), 1e3, 0.05);
  }
  void betaC;
};
