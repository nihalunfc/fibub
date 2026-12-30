// Paper checks for src/lib/sci/gravitational-lensing.ts (tested 2026-12-08, paper-tests/gravitational-lensing.md).
import * as L from '../../src/lib/sci/gravitational-lensing.ts';
import { cosmology } from '../../src/lib/sci/cosmo.ts';
export default async (check, h) => {
  const hh = (name, got, want, tol) => (h && h.near ? h.near(name, got, want, tol) : check(`${name} (got ${got})`, Math.abs(got - want) < tol));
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

  // New with /blog/discoveries/binary-microlens-published-medians-audit/ (A&A 704, A236, doi:10.1051/0004-6361/202555605).
  { // kappa = 4G/(c^2 au), the constant in theta_E^2 = kappa M pi_rel, read back out of einsteinPoint as a closed form (the paper rounds it to 8.14 mas/Msun).
    const AU = L.MPC / (1e6 * 206264.80624709636); // metres per au, from the tool's own Mpc and the radian-to-arcsec factor
    const kappaClosed = ((4 * L.GM_SUN) / (L.C_LIGHT ** 2 * AU)) / L.ARCSEC * 1e3; // mas per solar mass
    const th = L.einsteinPoint(1, { Dl: 4e-3, Ds: 8e-3, Dls: 4e-3 }) * 1e3;        // mas, for 1 Msun at 4 kpc with the source at 8 kpc
    hh('gl: kappa from einsteinPoint equals 4G/(c^2 au) in mas per solar mass', (th * th) / (1 / 4 - 1 / 8), kappaClosed, 1e-3);
    check(`gl: that kappa is ${((th * th) / (1 / 4 - 1 / 8)).toFixed(3)} mas/Msun, the 8.14 of A&A 704, A236`, Math.abs((th * th) / (1 / 4 - 1 / 8) - 8.144) < 0.01); }
  { // The six published binary brown dwarf lenses: total mass, lens distance and theta_E must imply a Galactic-bulge source distance.
    const EV = [[0.225, 6.72, 0.192], [0.132, 7.44, 0.154], [0.075, 6.95, 0.130], [0.078, 7.29, 0.0901], [0.127, 7.60, 0.115], [0.111, 7.61, 0.1103]];
    const ds = EV.map(([M, DL, thE]) => { let lo = DL * 1.0001, hi = 60; for (let k = 0; k < 80; k++) { const m = (lo + hi) / 2; (L.einsteinPoint(M, { Dl: DL / 1e3, Ds: m / 1e3, Dls: (m - DL) / 1e3 }) * 1e3 < thE) ? (lo = m) : (hi = m); } return (lo + hi) / 2; });
    check(`gl: all six microlens source distances land in the bulge, ${Math.min(...ds).toFixed(2)} to ${Math.max(...ds).toFixed(2)} kpc`, ds.every((d) => d > 7 && d < 9));
    hh('gl: KMT-2024-BLG-1518 implies a source at 8.04 kpc', ds[3], 8.04, 0.01); }

  // New with /blog/discoveries/mg-b2016-112-dual-black-holes-175-pc-apart-at-z-3-273-scale-flux-and-lens-checked/
  // (ApJ, doi:10.3847/1538-4357/aeaed4, CC BY 4.0): Planck 2020, source z = 3.273, lens z = 1.01, 175 pc = 0.022 arcsec.
  { const c = cosmology({ H0: 67.4, Om: 0.315, OL: 0.685, Or: 0 }, 3.273);
    hh('gl: 175 pc at z = 3.273 spans 22.8 mas (Planck 2020)', 175 / c.kpcPerArcsec, 22.82, 0.05);
    const d = L.distances(1.01, 3.273, { H0: 67.4, Om: 0.315 });
    hh('gl: MG B2016+112 SIS with sigma 346 km/s gives theta_E 1.70 arcsec', L.einsteinSIS(346, d), 1.70, 0.01); }

  // New with /blog/discoveries/roman-microlensing-survey-lens-masses-einstein-radius-parallax-and-cadence-checked/
  // (AJ 171, 212, doi:10.3847/1538-3881/ae43e6, CC BY 4.0): OGLE-2003-BLG-235, 0.56 Msun at 5.26 kpc, source 8.57 kpc (Table 5).
  { const th = L.einsteinPoint(0.56, { Dl: 5.26e-3, Ds: 8.57e-3, Dls: 3.31e-3 }) * 1e3, prel = 1 / 5.26 - 1 / 8.57, piE = prel / th;
    hh('gl: OGLE-2003-BLG-235 theta_E 0.579 mas', th, 0.5787, 5e-4);
    hh('gl: M = theta_E / (kappa pi_E) gives back 0.56 Msun', th / (8.1439 * piE), 0.56, 1e-3);
    hh('gl: 1/D_L = theta_E pi_E + 1/D_S gives back 5.26 kpc', 1 / (th * piE + 1 / 8.57), 5.26, 1e-3);
    const d = L.distances(0.0000012282, 0.0000020011, { H0: 70, Om: 0.3 });
    hh('gl: Galactic distances typed as tiny redshifts give the same theta_E', L.einsteinPoint(0.56, d) * 1e3, th, 1e-3); }

  // New with /blog/discoveries/fuzzy-dark-matter-granules-gravitational-lens-hs-0810-2554-image-positions-checked/ (ApJL 1008, L58):
  // the radio images of HS 0810+2554 (Hartley et al. 2019), two of them close to merging, where the linearised fit used to land 159 mas off.
  { const free = ['theta', 'q', 'phi', 'gamma', 'phig', 'bx', 'by'], start = { xl: 0.474, yl: 0.135 };
    const one = L.fitLensToImages([{ x: 0, y: 0 }, { x: 0.0875, y: -0.1618 }, { x: 0.8405, y: -0.1763 }, { x: 0.5851, y: 0.5799 }], { free, start });
    const two = L.fitLensToImages([{ x: 0.0258, y: -0.0472 }, { x: 0.2034, y: -0.2534 }, { x: 0.7179, y: -0.3001 }, { x: 0.6406, y: 0.5522 }], { free, start });
    hh('gl: HS 0810+2554 radio spot 1 fits to 1.33 mas', one.rms * 1000, 1.33, 0.02); hh('gl: its Einstein radius is 0.4771 arcsec', one.state.theta, 0.4771, 2e-4);
    hh('gl: radio spot 2 fits to 2.94 mas', two.rms * 1000, 2.94, 0.03);
    const s = { theta: 1.3, q: 0.7, phi: 35, slope: 2, gamma: 0.06, phig: 100, bx: 0.08, by: -0.05, xl: 0, yl: 0 }, ls = L.lensFromState(s), im = L.findImages(ls, s.bx, s.by, 3, 300);
    check('gl: imageNear returns each image findImages finds', im.length >= 4 && im.filter((i) => Math.hypot(i.x, i.y) > 0.1).every((i) => { const p = L.imageNear(ls, s.bx, s.by, i.x + 0.01, i.y - 0.01); return p && Math.hypot(p[0] - i.x, p[1] - i.y) < 1e-6; })); }
};
