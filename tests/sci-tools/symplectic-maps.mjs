// #T2015 Symplectic maps, pinned to published results (builder 43, 2026-12-08).
// Zolkin et al. (2024), arXiv:2412.05541 (Isochronous and period-doubling diagrams for symplectic maps of the plane): Henon map with a = 2 cos psi has rotation number nu0 = arccos(a/2)/2pi at the origin;
//   the twist coefficient vanishes at a = -1/2 (twistless bifurcation, nu = arccos(-1/4)/2pi = 0.2902); standard map: the fixed point (pi, pi) is stable for 0 < K < 4 with nu0 = arccos(1 - K/2)/2pi.
// Zolkin et al. (2025), arXiv:2505.07224 (Geometry of almost-conserved quantities, Case III): quadratic Henon map at a = 1/2 has a 5-island chain near nu = 1/5, nu0 = arccos(1/4)/2pi = 0.2098.
// Zolkin et al. (2024), arXiv:2410.10380 (Dynamics of McMillan mappings III): nu0 = arccos(a/2)/2pi, a = -1 gives 1/3 and a = 0 gives 1/4.
import { henonRotation, periodicOrbits, stableResidue } from '../../src/lib/sci/symplectic-maps.ts';

export default async (check) => {
  const near = (a, b, t) => Math.abs(a - b) <= t;
  for (const a of [-1, 0, 0.5, 1]) check(`symplectic-maps: Henon rotation number at the origin = arccos(a/2)/2pi for a = ${a} (arXiv:2412.05541, 2410.10380)`, near(henonRotation(Math.acos(a / 2), 1e-5, 0, 6000), Math.acos(a / 2) / (2 * Math.PI), 1e-4));
  check('symplectic-maps: a = -1 gives 1/3 and a = 0 gives 1/4 (arXiv:2410.10380)', near(henonRotation(Math.acos(-0.5), 1e-5, 0, 6000), 1 / 3, 1e-4) && near(henonRotation(Math.PI / 2, 1e-5, 0, 6000), 0.25, 1e-4));
  const slope = (a) => { const al = Math.acos(a / 2); return (henonRotation(al, 0.05, 0, 40000) - henonRotation(al, 0.02, 0, 40000)) / (0.05 ** 2 - 0.02 ** 2); };
  check('symplectic-maps: twist changes sign across the twistless point a = -1/2 (arXiv:2412.05541)', slope(-0.6) > 0.003 && slope(-0.4) < -0.003 && Math.abs(slope(-0.5)) < 1e-3);
  check('symplectic-maps: twistless rotation number arccos(-1/4)/2pi = 0.2902 (arXiv:2412.05541)', near(henonRotation(Math.acos(-0.25), 1e-5, 0, 6000), 0.29021531, 1e-5));
  const al = Math.acos(0.25);
  check('symplectic-maps: a = 1/2 has nu0 = 0.2098 (arXiv:2505.07224 case III)', near(henonRotation(al, 1e-5, 0, 6000), 0.20978469, 1e-5));
  check('symplectic-maps: a = 1/2 orbits lock at nu = 1/5, the 5-island chain (arXiv:2505.07224 case III)', near(henonRotation(al, 0.5, 0, 20000), 0.2, 1e-4) && near(henonRotation(al, 0.6, 0, 20000), 0.2, 1e-4) && henonRotation(al, 0.8, 0, 20000) < 0.19);
  // standard map: fixed point (pi, 0) stable for 0 < K < 4, rotation number arccos(1 - K/2) / 2pi from its trace 2 - K
  const nu = (K) => { const o = periodicOrbits(K, 0, 1).find((x) => Math.abs(x.q0 - Math.PI) < 1e-9); return o ? Math.acos(o.trace / 2) / (2 * Math.PI) : NaN; };
  check('symplectic-maps: standard map fixed point rotation number arccos(1 - K/2)/2pi, K = 1 gives 1/6 (arXiv:2412.05541)', near(nu(1), 1 / 6, 1e-9) && near(nu(3), Math.acos(-0.5) / (2 * Math.PI), 1e-9));
  check('symplectic-maps: standard map fixed point is stable up to K = 4 and not beyond (arXiv:2412.05541)', Number.isFinite(stableResidue(3.9, 0, 1)) && Number.isNaN(stableResidue(4.1, 0, 1)));
};
