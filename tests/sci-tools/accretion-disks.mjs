// #T1746 Accretion disks, pinned to recent papers:
//  - arXiv:2504.21207 ("The inner structure and thermodynamics of a thin accretion disc"), Sec. 2.3: "the Novikov-Thorne value of 0.18 for a spin of 0.9375" (radiative efficiency).
//  - Papavasileiou, Kosmas and Kosmas (2025), A&A, doi 10.1051/0004-6361/202451798, Eqs. 1-3 and 8: the ISCO runs from 1 r_g (prograde, spin 0.998 is about 1.24) to 9 r_g
//    (retrograde, maximal spin) and is 6 r_g for no spin; the temperature scale T0 = (3 G M Mdot / (8 pi sigma r_g^3))^(1/4) equals T_in r_in^(3/4) of the multicolour disk.
import { efficiency, disk, G, MSUN, SIGMA, rg } from '../../src/lib/sci/accretion-disks.ts';
import { isco } from '../../src/lib/sci/kerr-orbits.ts';

export default async (check) => {
  check(`accretion-disks: Novikov-Thorne efficiency at spin 0.9375 is ${efficiency(0.9375).toFixed(4)} (paper: 0.18)`, Math.abs(efficiency(0.9375) - 0.18) < 0.002);
  check(`accretion-disks: ISCO is ${isco(0, 1)} r_g without spin, ${isco(1, 1).toFixed(3)} prograde and ${isco(1, -1).toFixed(3)} retrograde at maximal spin (paper: 6, 1 and 9 r_g)`, isco(0, 1) === 6 && Math.abs(isco(1, 1) - 1) < 1e-6 && Math.abs(isco(1, -1) - 9) < 1e-6);
  { const M = 10, mdot = 3e18, d = disk({ mSun: M, mdot, spin: 0, rout: 1e4, profile: 'p75', fcol: 1, alpha: 0.1, X: 0.7 }), T0 = Math.pow((3 * G * M * MSUN * mdot) / (8 * Math.PI * SIGMA * rg(M) ** 3), 0.25);
    check(`accretion-disks: T0 = (3 G M Mdot / 8 pi sigma r_g^3)^(1/4) = ${T0.toFixed(0)} K equals T_in r_in^(3/4) = ${(d.T[0] * d.rin ** 0.75).toFixed(0)} K`, Math.abs(d.T[0] * d.rin ** 0.75 / T0 - 1) < 1e-4); }
};
