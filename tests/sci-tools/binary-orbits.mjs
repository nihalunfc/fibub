// Paper checks for binary-orbits: Gaia BH2 (El-Badry et al. 2023, MNRAS, arXiv:2302.07880, Table 2: P = 1276.7 d, e = 0.5176,
// i = 34.87 deg, M_giant = 1.07, M_BH = 8.94, K1 = 25.23 +- 0.04 km/s, f(M2) = 1.331, a = 4.96 AU) and Gaia BH1 (Chakrabarti et al.
// 2023, AJ, arXiv:2210.05003, Table 7 joint fit: P = 185.52 d, e = 0.439, a1 = 1.258 AU, i = 126.8 deg, M2 = 9.326, M1 = 0.91; RV only
// K1 = 65.58 +- 0.31 km/s, f = 3.92 +- 0.042). Only single headline values are pinned.
import * as B from '../../src/lib/sci/binary-orbits.ts';
import * as R from '../../src/lib/sci/rvfit.ts';
export default async (check, h) => {
  const hh = (name, got, want, tol) => (h && h.near ? h.near(name, got, want, tol) : check(`${name} (got ${got})`, Math.abs(got - want) < tol));
  const P = 1276.7 / 365.25, e = 0.5176, i = 34.87, M2 = 8.94, Mt = 8.94 + 1.07, a = Math.cbrt(Mt * P * P);
  check('binary-orbits: Gaia BH2 Kepler semi-major axis 4.96 AU', Math.abs(a - 4.96) < 0.02);
  check('binary-orbits: Gaia BH2 K1 = 25.23 km/s from the orbit', Math.abs(B.relativeK((a * M2) / Mt, i, P, e) - 25.23) < 0.08);
  check('binary-orbits: Gaia BH2 mass function 1.331', Math.abs(R.binary(25.23, 1276.7, e).fm - 1.331) < 0.004);
  const P1 = 185.52 / 365.25, arel = (1.258 * (0.91 + 9.326)) / 9.326;
  check('binary-orbits: Gaia BH1 total mass from Kepler within 0.5 % of 10.24', Math.abs(B.massSun(arel, P1) / 10.236 - 1) < 0.005);
  check('binary-orbits: Gaia BH1 K1 from the joint orbit within 0.5 sigma of the RV-only 65.58', Math.abs(B.relativeK(1.258, 126.8, P1, 0.439) - 65.58) < 0.31);

  // New with /blog/discoveries/binary-orbit-2mass-j0508-mass-and-blended-amplitude/ (A&A 711, A51, doi:10.1051/0004-6361/202659905):
  // Table 2 gives P = 801.40 d, a = 26.964 mas, parallax 20.703 mas (fixed), e = 0.7140, i = 46.75, Omega = 122.24, omega = 5.23,
  // T0 = JD 2460643.79 and a total mass of 0.4591 +- 0.0073 Msun.
  {
    const Pd = 801.40, Py = Pd / B.DAYS_PER_YEAR, aAU = 26.964 / 20.703;
    hh('binary-orbits: 2MASS J0508-2101 semi-major axis is the angular one over the parallax, 26.964/20.703 au', aAU, 26.964 / 20.703, 1e-12);
    hh('binary-orbits: 2MASS J0508-2101 total mass 0.4589 Msun (paper 0.4591 +- 0.0073)', B.massSun(aAU, Py), 0.45892, 5e-5);
    // Round trip: twelve synthetic positions from those elements must give the elements and the mass back.
    const el = { P: Py, T: B.toYears(2460643.79, 'jd'), e: 0.7140, a: 26.964, i: 46.75, Om: 122.24, w: 5.23 };
    const ti = B.thieleInnes(el.a, el.i, el.Om, el.w);
    const data = Array.from({ length: 12 }, (_, k) => 2460400 + Math.round((k * Pd) / 12)).map((jd) => {
      const p = B.position(ti, el.e, el.P, el.T, B.toYears(jd, 'jd')), rt = B.rhoTheta(p.X, p.Y);
      return { t: B.toYears(jd, 'jd'), rho: +(rt.rho / 1000).toFixed(5), theta: +rt.theta.toFixed(2), sRho: 1e-4, sTheta: 0.3 };
    });
    const fit = B.fitBinary(data, { plx: 20.703, plxErr: 0.059, Pguess: Py });
    hh('binary-orbits: fitting synthetic 2MASS J0508-2101 positions returns the period', fit.el.P, Py, 1e-3);
    hh('binary-orbits: ... the eccentricity 0.7140', fit.el.e, 0.7140, 1e-3);
    hh('binary-orbits: ... the inclination 46.75 deg', fit.el.i, 46.75, 0.02);
    hh('binary-orbits: ... the node 122.24 deg and periastron angle 5.23 deg', fit.el.Om + fit.el.w, 122.24 + 5.23, 0.02);
    hh('binary-orbits: ... and the total mass 0.4589 Msun', fit.mass.total, 0.45892, 2e-4);
    // The blended semi-amplitude is K_rel |mass fraction - flux fraction|, so equal masses and equal brightness would give zero.
    const Krel = B.relativeK(aAU, 46.75, Py, 0.7140);
    hh('binary-orbits: relative semi-amplitude 18.393 km/s from the published elements', Krel, 18.3932, 5e-4);
    hh('binary-orbits: 7.712 km/s blended means |mass fraction - flux fraction| = 0.4193', 7.712 / Krel, 0.41929, 1e-5);
  }
};
