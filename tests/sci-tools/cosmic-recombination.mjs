// #T1743 Cosmic recombination, pinned to recent papers:
//  - "Some Times in Standard Cosmology", arXiv:2411.07703 (2024), Sec. 3.2-3.3 and Table 1 (omega_b = 0.02225, omega_c = 0.1190, N_eff = 3.044,
//    one 0.06 eV neutrino, T0 = 2.7255 K): z_* = 1090.00 +- 0.23, t_* = 372.6 +- 1.0 kyr, and baryon-temperature decoupling 1 + z_T = T_gamma0 / T_baryon0 (their
//    Eq. 3.3) with z_T = 124.07 +- 0.26.
//  - "Reconstructing the recombination history by combining early and late cosmological probes", arXiv:2404.05715 (2024), Table II and Table III (Planck 2018: H0 = 67.36, omega_b = 0.02237, omega_cdm = 0.1200):
//    mean 1064.1 and variance 9592 of the visibility function. Their moments are those of g = dtau/deta exp(-tau) sampled uniformly in z over 500 < z < 2000
//    (the definition is not stated; this one reproduces the CAMB visibility to the stated precision).
import { PLANCK_RECOMB, solveRecombination, crossing, ageAt, background } from '../../src/lib/sci/cosmic-recombination.ts';

export default async (check) => {
  const mk = (h, wb, wc) => { const wm = wb + wc + 0.06 / 93.14; return { ...PLANCK_RECOMB, h, Om: wm / h / h, Ob: wb / h / h, Neff: 3.044, Yp: 0.2454, zre: 0 }; };
  const p = mk(0.6736, 0.02225, 0.1190), T = solveRecombination(p), zs = crossing(T, T.tauRec, 1), tK = ageAt(p, zs) / 1e3, zT = p.Tcmb / T.Tm[T.Tm.length - 1] - 1;
  check(`cosmic-recombination: z_* = ${zs.toFixed(2)} (paper 1090.00 +- 0.23, tool allowed 0.6)`, Math.abs(zs - 1090) < 0.6);
  check(`cosmic-recombination: t_* = ${tK.toFixed(1)} kyr (paper 372.6 +- 1.0)`, Math.abs(tK - 372.6) < 1.5);
  check(`cosmic-recombination: baryon-temperature decoupling z_T = ${zT.toFixed(2)} (paper 124.07 +- 0.26; needs the gas temperature to keep cooling to z = 0)`, Math.abs(zT - 124.07) < 0.5);
  const q = { ...mk(0.6736, 0.02237, 0.1200), zre: 7.67 }, U = solveRecombination(q), bg = background(q); let s0 = 0, s1 = 0, s2 = 0;
  const w = (i) => U.g[i] * bg.Hz(U.z[i]), inR = (i) => U.z[i] >= 500 && U.z[i] <= 2000;
  for (let i = 0; i < U.z.length - 1; i++) if (inR(i)) { const dz = U.z[i] - U.z[i + 1], g = 0.5 * (w(i) + w(i + 1)), z = 0.5 * (U.z[i] + U.z[i + 1]); s0 += g * dz; s1 += g * z * dz; }
  const mean = s1 / s0; for (let i = 0; i < U.z.length - 1; i++) if (inR(i)) { const dz = U.z[i] - U.z[i + 1], g = 0.5 * (w(i) + w(i + 1)), z = 0.5 * (U.z[i] + U.z[i + 1]); s2 += g * (z - mean) ** 2 * dz; }
  check(`cosmic-recombination: visibility mean ${mean.toFixed(1)} (paper 1064.1) and variance ${(s2 / s0).toFixed(0)} (paper 9592)`, Math.abs(mean - 1064.1) < 1.5 && Math.abs(s2 / s0 / 9592 - 1) < 0.03);
};
