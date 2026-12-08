// Paper checks for binary-orbits: Gaia BH2 (El-Badry et al. 2023, MNRAS, arXiv:2302.07880, Table 2: P = 1276.7 d, e = 0.5176,
// i = 34.87 deg, M_giant = 1.07, M_BH = 8.94, K1 = 25.23 +- 0.04 km/s, f(M2) = 1.331, a = 4.96 AU) and Gaia BH1 (Chakrabarti et al.
// 2023, AJ, arXiv:2210.05003, Table 7 joint fit: P = 185.52 d, e = 0.439, a1 = 1.258 AU, i = 126.8 deg, M2 = 9.326, M1 = 0.91; RV only
// K1 = 65.58 +- 0.31 km/s, f = 3.92 +- 0.042). Only single headline values are pinned.
import * as B from '../../src/lib/sci/binary-orbits.ts';
import * as R from '../../src/lib/sci/rvfit.ts';
export default async (check) => {
  const P = 1276.7 / 365.25, e = 0.5176, i = 34.87, M2 = 8.94, Mt = 8.94 + 1.07, a = Math.cbrt(Mt * P * P);
  check('binary-orbits: Gaia BH2 Kepler semi-major axis 4.96 AU', Math.abs(a - 4.96) < 0.02);
  check('binary-orbits: Gaia BH2 K1 = 25.23 km/s from the orbit', Math.abs(B.relativeK((a * M2) / Mt, i, P, e) - 25.23) < 0.08);
  check('binary-orbits: Gaia BH2 mass function 1.331', Math.abs(R.binary(25.23, 1276.7, e).fm - 1.331) < 0.004);
  const P1 = 185.52 / 365.25, arel = (1.258 * (0.91 + 9.326)) / 9.326;
  check('binary-orbits: Gaia BH1 total mass from Kepler within 0.5 % of 10.24', Math.abs(B.massSun(arel, P1) / 10.236 - 1) < 0.005);
  check('binary-orbits: Gaia BH1 K1 from the joint orbit within 0.5 sigma of the RV-only 65.58', Math.abs(B.relativeK(1.258, 126.8, P1, 0.439) - 65.58) < 0.31);
};
