// Paper checks for src/lib/sci/gravitational-lensing.ts (tested 2026-12-08, paper-tests/gravitational-lensing.md).
import * as L from '../../src/lib/sci/gravitational-lensing.ts';
export default async (check) => {
  // Euclid Einstein ring in NGC 6505, arXiv 2502.06505: theta_E = 2.500", zl = 0.042, zs = 0.406, H0 = 67.8, Om = 0.308: M(<theta_E) = 1.53e11 Msun, 2.1 kpc.
  const d = L.distances(0.042, 0.406, { H0: 67.8, Om: 0.308 });
  check('gl: NGC 6505 ring mass 1.53e11 Msun (arXiv 2502.06505)', Math.abs(L.massInEinstein(2.5, d) / 1.53e11 - 1) < 0.01);
  check('gl: NGC 6505 2.5 arcsec is 2.1 kpc', Math.abs(2.5 * L.ARCSEC * d.Dl * 1000 - 2.1) < 0.05);
  // SMACS J0723 low-mass lens, arXiv 2503.02086: theta_E = 0.424", zl = 0.397, zs = 1.4792, h = 0.7, Om = 0.3: M = (3.7 +- 0.2)e10.
  const e = L.distances(0.397, 1.4792, { H0: 70, Om: 0.3 });
  check('gl: SMACS J0723 mass 3.7e10 Msun within 0.2e10 (arXiv 2503.02086)', Math.abs(L.massInEinstein(0.424, e) - 3.7e10) < 0.2e10);
  // Saturn-mass free-floating-planet microlens, arXiv 2601.00057: M = 0.219 Jupiter masses, Dl = 3.05 kpc, Ds = 7.93 kpc: theta_E = 18.57 +- 0.88 uas; mu = theta_E / tE (tE = 0.8423 d) = 8.05 mas/yr.
  const dm = { Dl: 3.05e-3, Ds: 7.93e-3, Dls: 4.88e-3 }, th = L.einsteinPoint(0.219 * 9.5458e-4, dm) * 1e6;
  check('gl: FFP microlens theta_E 18.57 uas (arXiv 2601.00057)', Math.abs(th - 18.57) < 0.1);
  check('gl: FFP proper motion 8.05 mas/yr', Math.abs(th * 1e-3 / 0.8423 * 365.25 - 8.05) < 0.05);
};
