// Paper checks for src/lib/sci/radiative-transfer.ts (tested 2026-12-08, paper-tests/radiative-transfer.md).
import * as R from '../../src/lib/sci/radiative-transfer.ts';
export default async (check) => {
  // Exo Skryer (arXiv 2602.19687): classic grey atmosphere q(0) = 1/sqrt(3), q(infinity) = 0.71, and skin temperature q0 = (4/3)(Tskin/Tint)^4.
  const g = R.hopf(40, 220), q0 = g.q[0];
  check('radiative-transfer paper: Hopf q(0) = 0.57735 and q(inf) = 0.71045 (Exo Skryer 2602.19687)', Math.abs(q0 - 1 / Math.sqrt(3)) < 2e-4 && Math.abs(g.q[g.q.length - 1] - 0.7104461) < 1e-6);
  check('radiative-transfer paper: skin temperature ratio (3 q0/4)^(1/4) = 0.8112, Eddington 0.8409 (Exo Skryer 2602.19687)', Math.abs(Math.pow(0.75 * q0, 0.25) - 0.8112) < 5e-4 && Math.abs(Math.pow(0.5, 0.25) - 0.8409) < 5e-4);
  // Stace, Smith, Lorinc and Nebrin (arXiv 2511.20580): Lyman alpha at T = 1e4 K has Voigt damping parameter a = 4.71e-4.
  const dnu = (299792458 * R.dopplerWidth(1215.67e-10, 1e4, 1.00783)) / (1215.67e-10) ** 2, a = 6.2649e8 / (4 * Math.PI * dnu);
  check(`radiative-transfer paper: Lyman alpha damping parameter ${a.toExponential(3)} vs 4.71e-4 (arXiv 2511.20580)`, Math.abs(a / 4.71e-4 - 1) < 0.005);
};
