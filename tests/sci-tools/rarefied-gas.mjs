// #T2020 Rarefied gas, pinned to a recent paper:
//  - arXiv:2611.20302 (Roohi, 2026), Sec. 2.4 and tables: DSMC with hard spheres at Mach 8 gives a maximum-slope density shock thickness of 3.0 in the length
//    unit l1 = sqrt(R T1) mu1 / p1 (= 1.277 mean free paths for hard spheres) and a peak temperature anisotropy T_parallel / T_perp of 2.61.
import { Dsmc, rankineHugoniot, shockStats } from '../../src/lib/sci/rarefied-gas.ts';

export default async (check) => {
  const M = 8, s = new Dsmc({ kase: 'shock', kn: 0.1, w: 0.5, alpha: 1, uw: 0.5, th: 1.3, tc: 0.7, mach: M, shockLen: 30, nCells: 100, perCell: 20, seed: 4 });
  const { warm } = s.plan(); for (let i = 0; i < warm; i++) s.step(); s.resetSampling(); for (let i = 0; i < 14000; i++) { s.step(); s.sample(); }
  const st = shockStats(s.profile(), s.dx, rankineHugoniot(M), 0.5);
  check(`rarefied-gas: Mach 8 hard-sphere shock thickness ${st.thicknessMu.toFixed(2)} in mu1/(rho1 sqrt(R T1)) units (paper: 3.0)`, Math.abs(st.thicknessMu - 3.0) < 0.35);
  check(`rarefied-gas: peak T_parallel/T_perp ${st.anisoRatio.toFixed(2)} (paper: 2.61)`, Math.abs(st.anisoRatio - 2.61) < 0.15);
  check(`rarefied-gas: Mach 8 density ratio ${st.nRatio.toFixed(2)} (Rankine-Hugoniot 3.82, paper's reservoir state)`, Math.abs(st.nRatio - 3.82) < 0.08);
};
