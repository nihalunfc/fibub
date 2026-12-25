// #T2110 CMB acoustic peaks, pinned to recent papers (headline values only):
//  - Tristram et al. (2024), A&A 682, A37, arXiv:2309.10034, Table 3 (HiLLiPoP V4.2 TT,TE,EE): 100 theta_* = 1.04108 for Omega_b h^2 = 0.02226, Omega_c h^2 = 0.1188, H0 = 67.64.
//  - Camphuis et al. (2025), SPT-3G D1, arXiv:2506.20707, Table I: r_drag = 146.92 Mpc for Omega_b h^2 = 0.02221, Omega_c h^2 = 0.1214, H0 = 66.66.
import { summarise, PLANCK_CMB, recombFor } from '../../src/lib/sci/cmb-acoustic-peaks.ts';
import { dragEpoch, soundHorizonAt } from '../../src/lib/sci/cosmic-recombination.ts';

export default async (check) => {
  { const p = { ...PLANCK_CMB, h: 0.6764, ombh2: 0.02226, omch2: 0.1188, Neff: 3.044 }, th = summarise(p).sum.theta * 100;
    check(`cmb-acoustic-peaks: 100 theta_* = ${th.toFixed(5)} for the HiLLiPoP PR4 parameters (paper 1.04108)`, Math.abs(th / 1.04108 - 1) < 5e-4);
    const p0 = { ...p, mnu: 0 }, th0 = summarise(p0).sum.theta * 100;
    check(`cmb-acoustic-peaks: neglecting the 0.06 eV neutrino mass would shift 100 theta_* to ${th0.toFixed(5)}, about 0.16 % low (the reason mnu is a setting)`, th0 < th * 0.9990 && th0 > th * 0.9975); }
  { const p = { ...PLANCK_CMB, h: 0.6666, ombh2: 0.02221, omch2: 0.1214, Neff: 3.044 }, { T } = summarise(p), rd = soundHorizonAt(recombFor(p), dragEpoch(T));
    check(`cmb-acoustic-peaks: r_drag = ${rd.toFixed(2)} Mpc for the SPT-3G D1 parameters (paper 146.92)`, Math.abs(rd / 146.92 - 1) < 5e-4); }
};
