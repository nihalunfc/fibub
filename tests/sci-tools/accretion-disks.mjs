// #T1746 Accretion disks, pinned to recent papers:
//  - arXiv:2504.21207 ("The inner structure and thermodynamics of a thin accretion disc"), Sec. 2.3: "the Novikov-Thorne value of 0.18 for a spin of 0.9375" (radiative efficiency).
//  - Papavasileiou, Kosmas and Kosmas (2025), A&A, doi 10.1051/0004-6361/202451798, Eqs. 1-3 and 8: the ISCO runs from 1 r_g (prograde, spin 0.998 is about 1.24) to 9 r_g
//    (retrograde, maximal spin) and is 6 r_g for no spin; the temperature scale T0 = (3 G M Mdot / (8 pi sigma r_g^3))^(1/4) equals T_in r_in^(3/4) of the multicolour disk.
import { efficiency, disk, spectrum, G, MSUN, SIGMA, rg, eddington, C, YR } from '../../src/lib/sci/accretion-disks.ts';
import { cosmology } from '../../src/lib/sci/cosmo.ts';
import { isco } from '../../src/lib/sci/kerr-orbits.ts';

export default async (check, h) => {
  check(`accretion-disks: Novikov-Thorne efficiency at spin 0.9375 is ${efficiency(0.9375).toFixed(4)} (paper: 0.18)`, Math.abs(efficiency(0.9375) - 0.18) < 0.002);
  check(`accretion-disks: ISCO is ${isco(0, 1)} r_g without spin, ${isco(1, 1).toFixed(3)} prograde and ${isco(1, -1).toFixed(3)} retrograde at maximal spin (paper: 6, 1 and 9 r_g)`, isco(0, 1) === 6 && Math.abs(isco(1, 1) - 1) < 1e-6 && Math.abs(isco(1, -1) - 9) < 1e-6);
  { const M = 10, mdot = 3e18, d = disk({ mSun: M, mdot, spin: 0, rout: 1e4, profile: 'p75', fcol: 1, alpha: 0.1, X: 0.7 }), T0 = Math.pow((3 * G * M * MSUN * mdot) / (8 * Math.PI * SIGMA * rg(M) ** 3), 0.25);
    check(`accretion-disks: T0 = (3 G M Mdot / 8 pi sigma r_g^3)^(1/4) = ${T0.toFixed(0)} K equals T_in r_in^(3/4) = ${(d.T[0] * d.rin ** 0.75).toFixed(0)} K`, Math.abs(d.T[0] * d.rin ** 0.75 / T0 - 1) < 1e-4); }

  // 2026-12-08: Kyriopoulos et al. (2026), A&A, doi 10.1051/0004-6361/202557154 (CC BY). Its Table B.1 Eddington-ratio
  // column is never defined; it reproduces as 0.1 Mdot c^2 / L_Edd with L_Edd = 4 pi G m_p c M / sigma_T, while the
  // paper's own inner radius of 6 r_g (spin 0) gives the Novikov-Thorne efficiency 1 - sqrt(8/9).
  h.rel('accretion-disks: efficiency at spin 0 is the closed form 1 - sqrt(8/9)', efficiency(0), 1 - Math.sqrt(8 / 9), 1e-12);
  h.rel('accretion-disks: Eddington luminosity per solar mass is 1.257065e38 erg/s', eddington(1), 1.257065e38, 1e-6);
  h.rel('accretion-disks: log10(0.1 c^2 Msun/yr / L_Edd per Msun) is the paper column constant 7.653686',
    Math.log10((0.1 * (MSUN / YR) * C * C) / eddington(1)), 7.653686, 1e-7);
  { let lo = 0, hi = 0.998; for (let k = 0; k < 200; k++) { const m = (lo + hi) / 2; efficiency(m) < 0.1 ? (lo = m) : (hi = m); } const a = (lo + hi) / 2;
    h.near('accretion-disks: the spin whose efficiency is 0.1 is 0.6744', a, 0.6744, 1e-4);
    h.near('accretion-disks: its ISCO is 3.5088 r_g, not 6', isco(a, 1), 3.5088, 1e-3); }
  { const d = disk({ mSun: 10 ** 9.95, mdot: 10 ** 2.29 * (MSUN / YR), spin: 0, rout: 2000, profile: 'nt', fcol: 1, alpha: 0.1, X: 0.7 });
    h.rel('accretion-disks: S5 0014+813 with the paper inputs radiates 0.5675 L_Edd (paper quotes log lambda > -0.033)', d.lum / d.ledd, 0.5675, 2e-3);
    h.rel('accretion-disks: and eta Mdot c^2 there is 6.315e47 erg/s', d.lacc, 6.315e47, 2e-3); }

  // 2026-12-28: Wolf et al. (2026), A&A 715 A356 (CC BY), the quasar at z = 8.129: log M 8.56, log L_bol 46.08.
  h.near('accretion-disks: efficiency at spin 0.998 is 0.32099', efficiency(0.998), 0.32099, 1e-4);
  { const M = 10 ** 8.56, d = disk({ mSun: M, ledd: 10 ** 46.08 / eddington(M), spin: 0, rout: 1e4, profile: 'nt', fcol: 1, alpha: 0.1, X: 0.7 });
    h.near('accretion-disks: z = 8.13 quasar disk at 1450 A is 45.70 in log nu L_nu (measured 45.59)', Math.log10(spectrum(d, 1, [C / 1450e-8]).nuLnu[0]), 45.702, 5e-3); }
  h.near('cosmology: age at z = 8.129 is 0.6259 Gyr (paper: about 630 Myr)', cosmology({ H0: 67.66, Om: 0.3111, OL: 0.6889, Or: 0 }, 8.129).ageZ, 0.62593, 2e-4);
};
