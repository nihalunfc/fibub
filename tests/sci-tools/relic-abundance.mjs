// #T1674 Relic abundance. The solver is checked against SciPy in tests/research2/relic-abundance.mjs; the cases below pin the numbers
// published in src/blog/discoveries/primordial-black-hole-dark-matter-fine-tuning-relic-hawking-and-collapse-checked.md (2026-12-16):
// a 2 TeV real scalar needs <sigma v> = 2.02e-26 cm3/s for Omega h^2 = 0.12, freezes out at x_f = 24.7, and its Barbieri-Giudice
// sensitivity to a coupling (<sigma v> ∝ lambda^2) is 1.92 (Profumo 2026, PRD 114, 063025: Delta = 2).
import { requiredSigma, solveBoltzmann } from '../../src/lib/sci/relic-abundance.ts';

export default async (check) => {
  const r = requiredSigma({ m: 2000, g: 1, a: 2.2e-26, b: 0 });
  const xf = solveBoltzmann({ m: 2000, g: 1, a: r.value, b: 0 }).xf;
  check('relic-abundance: 2 TeV real scalar needs 2.02e-26 cm3/s and freezes out at x_f 24.7', Math.abs(r.value / 2.0204e-26 - 1) < 2e-3 && Math.abs(xf - 24.67) < 0.05);
  const om = (k) => solveBoltzmann({ m: 2000, g: 1, a: r.value * k * k, b: 0 }).omega;
  const d = Math.abs((Math.log(om(1.01)) - Math.log(om(0.99))) / (Math.log(1.01) - Math.log(0.99)));
  check('relic-abundance: sensitivity to a coupling (sigma v ∝ lambda^2) is 1.92, just under the paper\'s 2', Math.abs(d - 1.916) < 0.01);
};
