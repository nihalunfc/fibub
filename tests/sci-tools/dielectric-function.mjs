// Pinned check of src/lib/sci/dielectric-function.ts against an ENZ wavelength quoted by Dey et al. (2024), arXiv:2411.02934:
// as-coated ITO with n_e = 4.8e20 cm^-3 has Re(eps) = 0 near 1790 nm. Assumed here: typical ITO m* = 0.35, eps_inf = 3.9, gamma = 0.1 eV (not given in the paper).
import * as D from '../../src/lib/sci/dielectric-function.ts';
export default async (check, h) => {
const ok = (c, m) => check(`${'dielectric-function'}: ${m}`, c);
const wp = D.plasmaFromDensity(4.8e26, 0.35), M = { einf: 3.9, comps: [{ kind: 'drude', p: [wp, 0.1] }] }, Es = D.logGrid(0.2, 3, 3000), e = D.epsSpectrum(M, Es), z = D.zeroCrossings(Es, e.map((x) => x[0]));
ok(z.length === 1 && Math.abs(D.HC / z[0].x - 1790) < 30, `Drude ENZ wavelength ${(D.HC / z[0].x).toFixed(0)} nm vs about 1790 nm`);

// Mazaheri et al. (2024), EPJ Web of Conferences 309, 09006 (doi:10.1051/epjconf/202430909006, CC BY 4.0), Table 1,
// wafer #14, reading its frequency column as angular frequency in rad/ps: omega_p = 0.08405 eV, gamma = 0.0030936 eV,
// eps_inf = 12. See src/blog/discoveries/doped-silicon-terahertz-drude-carrier-density.md.
{
  const wp = 0.08405, g = 0.0030936, einf = 12, M = { einf, comps: [{ kind: 'drude', p: [wp, g] }] };
  const Es = D.logGrid(0.02 / D.THZ, 400 / D.THZ, 20000), sp = D.epsSpectrum(M, Es);
  const z = D.zeroCrossings(Es, sp.map((x) => x[0])).filter((q) => q.rising);
  ok(z.length === 1, 'doped silicon wafer #14 has exactly one rising eps1 zero crossing');
  // closed form: eps1 = 0 at E = sqrt(wp^2/eps_inf - gamma^2), not at the undamped wp/sqrt(eps_inf)
  h.rel('dielectric-function: wafer #14 eps1 zero at sqrt(wp^2/einf - gamma^2)', z[0].x, Math.sqrt((wp * wp) / einf - g * g), 1e-5);
  h.rel('dielectric-function: wafer #14 plasma edge in THz', z[0].x * D.THZ, 5.8189, 1e-4);
  // the Drude d.c. resistivity does not involve the effective mass: rho = gamma / (eps0 wp^2)
  const E = 1e-5, lo = D.epsAt(M, E);
  h.rel('dielectric-function: wafer #14 d.c. resistivity 0.003255 ohm cm from sigma1', 1 / D.sigma1(lo[1], E), 0.0032554, 1e-4);
  // the paper's printed 5.13e18 cm^-3 comes back only with m* = m_e, not with its stated 0.39 m_e
  h.rel('dielectric-function: wp 0.08405 eV is 5.124e18 cm-3 with m = m_e', D.plasmaFromDensity(5.124e18 * 1e6, 1), wp, 1e-4); // 5.124e18 is rounded to 4 figures (±0.01 %), which moves wp by up to ±5e-5 relative: 2e-5 was tighter than the input allows
  h.rel('dielectric-function: the same wp needs 2.00e18 cm-3 at m* = 0.39 m_e', D.plasmaFromDensity(1.9984e18 * 1e6, 0.39), wp, 2e-4);
}
};
