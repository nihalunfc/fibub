// Pinned check of src/lib/sci/dielectric-function.ts against an ENZ wavelength quoted by Dey et al. (2024), arXiv:2411.02934:
// as-coated ITO with n_e = 4.8e20 cm^-3 has Re(eps) = 0 near 1790 nm. Assumed here: typical ITO m* = 0.35, eps_inf = 3.9, gamma = 0.1 eV (not given in the paper).
import * as D from '../../src/lib/sci/dielectric-function.ts';
export default async (check) => {
const ok = (c, m) => check(`${'dielectric-function'}: ${m}`, c);
const wp = D.plasmaFromDensity(4.8e26, 0.35), M = { einf: 3.9, comps: [{ kind: 'drude', p: [wp, 0.1] }] }, Es = D.logGrid(0.2, 3, 3000), e = D.epsSpectrum(M, Es), z = D.zeroCrossings(Es, e.map((x) => x[0]));
ok(z.length === 1 && Math.abs(D.HC / z[0].x - 1790) < 30, `Drude ENZ wavelength ${(D.HC / z[0].x).toFixed(0)} nm vs about 1790 nm`);
};
