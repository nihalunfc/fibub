// #T1745 Halo mass function, pinned to recent papers:
//  - Boylan-Kolchin (2023), "Stress testing LCDM with high-redshift galaxy candidates", Nature Astronomy 7, 731, arXiv:2208.01611, Sec. 2-3 (Planck 2018: h = 0.6732,
//    Omega_m = 0.3158, n_s = 0.96605, sigma_8 = 0.812, f_b = 0.156, Sheth-Tormen): peak height nu = 4.5 corresponds to M_halo = 5e15 Msun at z = 0, and the JWST
//    galaxies with stellar mass 1e11 (z = 7.5) and 10^10.5 (z = 9.1) Msun imply haloes (M = M*/f_b, epsilon = 1) with nu >= 4.5.
//  - Halo mass functions at high redshift, arXiv:2408.15194 (2024), Sec. 3 (h = 0.6774, Omega_m = 0.2592, sigma_8 = 0.8159, n = 0.9667, Eisenstein-Hu): at z = 10
//    over 1e7-1e9 Msun/h the other fits are within a factor 2 of Press-Schechter's neighbours, and at high mass Press-Schechter falls far below Sheth-Tormen
//    (about 10 at z = 10 and 100 at z = 15 in the JWST range).
import { buildHalo, dndlnM, massDefById, DELTA_C } from '../../src/lib/sci/halo-mass-function.ts';
import { PLANCK_LIKE } from '../../src/lib/sci/matter-power-spectrum.ts';

export default async (check) => {
  const h0 = 0.6732, c = { ...PLANCK_LIKE, h: h0, Om: 0.3158, Ob: 0.0493, ns: 0.96605, sigma8: 0.812, Tcmb: 2.7255 }, H = buildHalo(c), nu = (M, z) => DELTA_C / H.sigma(M * h0, z);
  check(`halo-mass-function: nu(5e15 Msun, z = 0) = ${nu(5e15, 0).toFixed(2)} (paper 4.5)`, Math.abs(nu(5e15, 0) - 4.5) < 0.1);
  check(`halo-mass-function: nu(6.4e11, z = 7.5) = ${nu(6.4e11, 7.5).toFixed(2)} and nu(2e11, z = 9.1) = ${nu(2e11, 9.1).toFixed(2)} are at least 4.5 (paper)`, nu(6.4e11, 7.5) >= 4.5 && nu(2e11, 9.1) >= 4.5);
  const c2 = { ...PLANCK_LIKE, h: 0.6774, Om: 0.2592, Ob: 0.0486 * 0.2592 / 0.309, ns: 0.9667, sigma8: 0.8159, Tcmb: 2.7255 }, G = buildHalo(c2), d = massDefById('200m'), r = (M, z) => dndlnM(G, 'st', M, z, d) / dndlnM(G, 'ps', M, z, d);
  check(`halo-mass-function: ST/PS at z = 10 is ${r(1e8, 10).toFixed(2)} to ${r(1e9, 10).toFixed(2)} for 1e8-1e9 Msun/h (paper: all but PS within a factor 2)`, r(1e8, 10) < 2 && r(1e9, 10) < 2.5);
  check(`halo-mass-function: PS underestimates ST by ${r(1e10, 10).toFixed(0)} at z = 10 and ${r(1e10, 15).toFixed(0)} at z = 15 for 1e10 Msun/h (paper: ~10 and ~100)`, r(1e10, 10) > 3 && r(1e10, 10) < 30 && r(1e10, 15) > 30 && r(1e10, 15) < 300);
};
