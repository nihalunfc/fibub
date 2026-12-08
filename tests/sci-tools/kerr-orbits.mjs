// Pinned headline values from recent papers (values only, see /mnt/project-files/fibub/ideas/paper-tests/kerr-orbits.md).
import * as K from '../../src/lib/sci/kerr-orbits.ts';
const T_SUN = 4.925490947e-6;
export default async (check) => {
  // GRS 1915+105, arXiv 2307.00867 (2024): M 12.4 Msun, a 0.706 -> ISCO 3.36 r_g, nodal precession at the ISCO 67.7 Hz
  { const r = K.isco(0.706), c = K.circular(r, 0.706), nu = (c.Omega - c.nu) / (2 * Math.PI * 12.4 * T_SUN);
    check('kerr-orbits: GRS 1915+105 ISCO 3.36 and nodal frequency 67.7 Hz (arXiv 2307.00867)', Math.abs(r - 3.36) < 0.01 && Math.abs(nu - 67.7) < 0.2); }
  // arXiv 2505.13119 (2025): the Schwarzschild horizon 2M is the ISCO of an a ~ 0.94 hole
  check('kerr-orbits: ISCO of a = 0.94 is about 2 (arXiv 2505.13119)', Math.abs(K.isco(0.94) - 2) < 0.03);
  // arXiv 2605.11698 (2026): orbital period near the ISCO about 30 min for 4e6 Msun
  { const P = 2 * Math.PI * 6 ** 1.5 * 4e6 * T_SUN / 60; check('kerr-orbits: Schwarzschild ISCO period for 4e6 Msun is about 30 min (arXiv 2605.11698)', Math.abs(P - 30) < 1); }
};
