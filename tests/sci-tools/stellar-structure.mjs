// Pinned headline values from recent papers (values only, see /mnt/project-files/fibub/ideas/paper-tests/stellar-structure.md).
import * as S from '../../src/lib/sci/stellar-structure.ts';
export default async (check) => {
  // arXiv 2507.03961 (2025), Lane-Emden eigenvalue problem: reference first zeros n = 2, 3, 4 are 4.35287, 6.89685, 14.97155
  { const z = [2, 3, 4].map((n) => S.laneEmden(n, 200).xi1); check('stellar: Lane-Emden first zeros n = 2, 3, 4 equal the 4.35287, 6.89685, 14.97155 reference column of arXiv 2507.03961', Math.abs(z[0] - 4.35287) < 1e-5 && Math.abs(z[1] - 6.89685) < 1e-5 && Math.abs(z[2] - 14.97155) < 1e-5); }
  // Symmetry 15(6), 1141 (2023): n = 3 has x_f = 6.896, mu(x_f) = 25.362 and K = 1.2435e15 / mu_e^(4/3) (cgs); Chandrasekhar limit 1.456 Msun for mu_e = 2
  { const le = S.laneEmden(3, 200), K = (1 / 8) * Math.cbrt(3 / Math.PI) * S.C.h * S.C.c / Math.pow(S.C.mu, 4 / 3) * 1e5; check('stellar: n = 3 mass integral 4 pi omega = 25.362, K = 1.2435e15 (cgs) and M_Ch = 1.456 Msun for mu_e = 2 (Symmetry 2023, 15, 1141)', Math.abs(4 * Math.PI * le.omega - 25.362) < 5e-4 && Math.abs(K / 1.2435e15 - 1) < 2e-4 && Math.abs(S.chandrasekharMass(2) - 1.456) < 5e-4); }
  // Braz. J. Phys. (2025), Chandrasekhar and TOV limits: 5.823 / mu_e^2 and 1.456 Msun (original Chandrasekhar equation of state)
  check('stellar: M_Ch for mu_e = 1 is within 0.1 % of the 5.823 of Braz. J. Phys. 2025', Math.abs(S.chandrasekharMass(1) / 5.823 - 1) < 1e-3);
  // arXiv 2408.16283 (2024): SLy has M_max about 2.1 Msun and R(1.4) between 11 and 13 km; Read et al. piecewise SLy parameters
  { const e = S.readEos(34.384, 3.005, 2.988, 2.851), m = S.maxMass(e); check('stellar: piecewise SLy maximum mass is about 2.1 Msun (arXiv 2408.16283), here 2.077', m.found && m.M > 2.0 && m.M < 2.15); }
};
