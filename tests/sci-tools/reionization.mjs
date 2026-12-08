// #T2037 Reionization, pinned to published values (see /mnt/project-files/fibub/ideas/paper-tests/reionization.md):
//  - Planck 2018 results VI (A&A 641, A6, 2020), Table 2 TT,TE,EE+lowE+lensing: tau = 0.0544 +/- 0.0073 with z_re = 7.67 +/- 0.73 (H0 = 67.36, Omega_m = 0.3153, Omega_b h^2 = 0.02237, Y_P = 0.2454).
//  - arXiv:2508.21069 (2025): tanh history with width 0.75 (1+z_mid)^0.5, z_mid = 7.00 gives tau = 0.0492 (+0.0014 -0.0030) from the reconstruction, and the parametric fit tau = 0.0481 +/- 0.0018.
//  - arXiv:2505.15899 (2025): the lowest Planck-consistent tau (about 0.054) implies z_mid of about 7.5 to 8 (Weibull history, h = 0.7, Omega_m = 0.3, Omega_b = 0.045).
import { PLANCK18, tauOf, xeHistory, zreForTau } from '../../src/lib/sci/reionization.ts';
export default async (check) => {
  const c = PLANCK18, tau = (cc, zre) => tauOf(cc, (z) => xeHistory(cc, { kind: 'tanh', zre, dz: 0.5 }, z), 40);
  check(`reionization: tau at z_re = 7.67 is ${tau(c, 7.67).toFixed(4)} (Planck 2018: 0.0544 +/- 0.0073)`, Math.abs(tau(c, 7.67) - 0.0544) < 0.0007);
  check(`reionization: tau at z_mid = 7.00 is ${tau(c, 7).toFixed(4)} (arXiv:2508.21069: 0.0481 +/- 0.0018 and 0.0492 +0.0014 -0.0030)`, Math.abs(tau(c, 7) - 0.0481) < 0.0018);
  const c2 = { h: 0.7, Om: 0.3, Obh2: 0.045 * 0.49, Y: 0.245 }, z = zreForTau(c2, 0.054);
  check(`reionization: tau = 0.054 needs z_re = ${z.toFixed(2)} (arXiv:2505.15899: about 7.5 to 8)`, z > 7.4 && z < 8.1);
};
