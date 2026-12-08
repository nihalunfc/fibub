// #T2221 Sedov-Taylor blast, pinned to recent papers:
//  - Chi et al. (2024), "An X-ray shell reveals the supernova explosion for Galactic microquasar SS 433", arXiv:2410.06510, Appendix D: kT = 1 keV
//    gives v_s = 923 km/s (mu = 0.6), R = 41 pc gives t = 2R/5v_s = 17.4 kyr and, with n0 = n/4 = 0.0075 cm^-3 and xi = 2.025, E = 9.3e50 erg.
//  - Mone and Seshadri (2024), "Revisiting Taylor and the Trinity test", arXiv:2403.19657, Table 1: Taylor's estimate 16.8 kt (gamma = 1.4).
import { sedov, shockT, energyFrom, fitTaylor, PC, YR, MH } from '../../src/lib/sci/sedov-taylor.ts';

export default async (check) => {
  const P = sedov(5 / 3), v = Math.sqrt(1 / 8.617333262e-8 / shockT(1, 5 / 3, 0.6)), R = 41 * PC, t = (0.4 * R) / v, E = energyFrom(P.xi0, 1.4 * MH * 0.0075, R, t);
  check(`sedov-taylor: SS 433 shell: v_s = ${(v / 1e5).toFixed(0)} km/s, t = ${(t / YR / 1e3).toFixed(2)} kyr, xi0^5 = ${(P.xi0 ** 5).toFixed(3)}, E = ${E.toExponential(2)} erg (paper: 923, 17.4, 2.025, 9.3e50)`,
    Math.abs(v / 1e5 - 923) < 2 && Math.abs(t / YR / 1e3 - 17.4) < 0.05 && Math.abs(P.xi0 ** 5 - 2.025) < 0.002 && Math.abs(E / 9.3e50 - 1) < 0.01);
  const d = [[0.10, 11.1], [0.24, 19.9], [0.38, 25.4], [0.52, 28.8], [0.66, 31.9], [0.80, 34.2], [0.94, 36.3], [1.08, 38.9], [1.22, 41.0], [1.36, 42.8], [1.50, 44.4], [1.65, 46.0], [1.79, 46.9], [1.93, 48.7], [3.26, 59.0], [3.53, 61.1], [3.80, 62.9], [4.07, 64.3], [4.34, 65.6], [4.61, 67.3], [15.0, 106.5], [25.0, 130.0], [34.0, 145.0], [53.0, 175.0], [62.0, 185.0]];
  const f = fitTaylor(d.map((r) => r[0] * 1e-3), d.map((r) => r[1]), 1.25, sedov(1.4).xi0), kt = f.E / 4.184e12;
  check(`sedov-taylor: Trinity radii (Taylor 1950) fitted with gamma = 1.4, rho = 1.25 kg/m^3 give ${kt.toFixed(1)} kt (Taylor's own estimate 16.8 kt)`, Math.abs(kt / 16.8 - 1) < 0.05);
};
