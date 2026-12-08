// #T1820 Small-angle scattering, checked against two recent papers (headline numbers only):
// - arXiv:2611.16587 (2026), Bayesian SAS of silica nanoparticles in D2O: spheres with a Gaussian radius distribution, mean radius 106.5 A
//   (and 79 A, 139 A for two mixed batches). The paper's scale normalisation N0 = 1/(R^3 + 3 R sigma^2) is the Gaussian mean of R^3, which our
//   volume average must equal; the first zero of the sphere form factor is at q R = 4.4934; a simulated curve is fitted back to its radius.
// - arXiv:2301.04976 (2023), Shape2SAS: sphere R = 50 A, cylinder R = 50 A, L = 400 A, ellipsoid axes 50 and 100 A, core-shell cylinder
//   (core 20 x 360 A, shell 20 A, contrasts -1 and +1). Their Rg definition gives the textbook values sqrt(3/5) R, sqrt(R^2/2 + L^2/12) and
//   sqrt((2 a^2 + c^2)/5), which Guinier fits of our own curves must return; the core-shell cylinder is refitted from a simulated curve.
import * as T from '../../src/lib/sci/small-angle-scattering.ts';

export default async (check) => {
  const near = (a, b, tol) => Math.abs(a - b) <= tol * Math.abs(b);
  const sph = (R, extra = {}) => ({ ...T.defaults(T.modelOf('sphere')), radius: R, ...extra });
  { const R = 106.5, pd = 0.1, g = T.sizeGrid(R, pd, 'gaussian', 201), m3 = g.r.reduce((a, r, i) => a + g.w[i] * r ** 3, 0), sigma = pd * R;
    check('sas: Gaussian mean of R^3 equals R^3 + 3 R sigma^2 (arXiv:2611.16587 normalisation)', near(m3, R ** 3 + 3 * R * sigma ** 2, 2e-3)); }
  for (const R of [79, 106.5, 139]) {
    const q0 = 4.4934 / R, lo = T.intensity([q0 * 0.97, q0, q0 * 1.03], { model: 'sphere', p: sph(R), pd: 0, dist: 'gaussian', bkg: 0, hs: false });
    check(`sas: sphere R = ${R} A has its first minimum at q = ${q0.toFixed(4)} per A`, lo[1] < lo[0] * 1e-4 && lo[1] < lo[2] * 1e-4);
  }
  { const q = Array.from({ length: 80 }, (_, i) => 0.004 * Math.pow(0.4 / 0.004, i / 79)), I = T.intensity(q, { model: 'sphere', p: sph(106.5, { phi: 0.01 }), pd: 0.1, dist: 'gaussian', bkg: 0.01, hs: false }), sg = I.map((v) => 0.03 * v + 1e-4);
    const out = T.fitData({ q, I, sigma: sg, setup: { model: 'sphere', p: sph(95, { phi: 0.01 }), pd: 0.05, dist: 'gaussian', bkg: 0, hs: false }, fitIds: ['radius'], fitPd: true, fitBkg: true, relative: 0.1 });
    check('sas: a simulated 106.5 A silica curve fitted back gives 106.5 A and 10 % spread', near(out.values[0], 106.5, 0.003) && near(out.values[1], 0.1, 0.02)); }
  const rgOf = (model, p) => { const q = Array.from({ length: 160 }, (_, i) => 0.0002 + i * 0.00006), I = T.intensity(q, { model, p, pd: 0, dist: 'gaussian', bkg: 0, hs: false }), rg = T.modelOf(model).rg(p), g = T.guinier(q.filter((x) => x * rg < 0.4), I.filter((_, i) => q[i] * rg < 0.4), [], 0, 1); return [g.rg, rg]; };
  { const [g, e] = rgOf('sphere', sph(50)); check('sas: Shape2SAS sphere R = 50 A: Guinier Rg 38.73 A', near(g, 38.73, 0.01) && near(e, 38.73, 0.001)); }
  { const [g, e] = rgOf('cylinder', { ...T.defaults(T.modelOf('cylinder')), radius: 50, length: 400 }); check('sas: Shape2SAS cylinder R = 50, L = 400 A: Guinier Rg 120.8 A', near(g, 120.8, 0.01) && near(e, 120.8, 0.001)); }
  { const [g, e] = rgOf('ellipsoid', { ...T.defaults(T.modelOf('ellipsoid')), r_equatorial: 50, r_polar: 100 }); check('sas: Shape2SAS ellipsoid 50 and 100 A: Guinier Rg 54.77 A', near(g, 54.77, 0.01) && near(e, 54.77, 0.001)); }
  { const p = { ...T.defaults(T.modelOf('coreshellcyl')), core_radius: 20, thickness: 20, length: 360, rho_core: -1, rho_shell: 1, rhos: 6.36, phi: 0.01 }, q = Array.from({ length: 90 }, (_, i) => 0.004 * Math.pow(0.5 / 0.004, i / 89)), I = T.intensity(q, { model: 'coreshellcyl', p, pd: 0, dist: 'gaussian', bkg: 0, hs: false }), sg = I.map((v) => 0.02 * v);
    const out = T.fitData({ q, I, sigma: sg, setup: { model: 'coreshellcyl', p: { ...p, core_radius: 20.5, thickness: 19.5, length: 355 }, pd: 0, dist: 'gaussian', bkg: 0, hs: false }, fitIds: ['core_radius', 'thickness', 'length'], fitPd: false, fitBkg: false, relative: 0.1 });
    check('sas: Shape2SAS core-shell cylinder (20, 20, 360 A) simulated and refitted to within 1 %', near(out.values[0], 20, 0.01) && near(out.values[1], 20, 0.01) && near(out.values[2], 360, 0.01)); }
  check('sas: Bragg spacing 2 pi / 0.215 = 29.2 A (rhamnolipid lamellar peak, arXiv:2306.14612) is plain arithmetic', near((2 * Math.PI) / 0.215, 29.2, 0.002));
};
