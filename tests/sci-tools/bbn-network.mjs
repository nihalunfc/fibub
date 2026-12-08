// #T1744 BBN network, pinned to recent papers:
//  - Yeh, Shelton, Olive and Fields (2022), arXiv:2207.13133, Sec. 2.1 (Eqs. 2.2-2.3) and Sec. 1: standard BBN at the Planck baryon density (eta = 6.104e-10),
//    tau_n = 878.4 s, N_eff = 3.044 gives Yp = 0.2467 and D/H = (2.506 +- 0.083)e-5; abundances scale as Yp ~ N_nu^0.163 and D/H ~ N_nu^0.405.
//  - PDG Review "Big-Bang Nucleosynthesis" (2025), Sec. 24: Delta Yp = 0.013 Delta N_nu; predicted 7Li/H = (4.72 +- 0.7)e-10 (its Eq. 24.10, ref. 45).
//  - "The 2024 BBN baryon abundance update", arXiv:2401.15054 (2024), Eq. 5.1: from D/H = 2.547e-5 (their Table 1) the baryon density is 0.02218 +- 0.00055.
import { runBBN, STANDARD_BBN } from '../../src/lib/sci/bbn-network.ts';

export default async (check) => {
  const a = runBBN({ eta10: 6.104, neff: 3.044, taun: 878.4, n: 8000 });
  check(`bbn-network: Yeh 2022 Planck baryon density gives Yp ${a.Yp.toFixed(4)} (paper 0.2467)`, Math.abs(a.Yp - 0.2467) < 0.001);
  check(`bbn-network: ... and D/H ${(a.DH * 1e5).toFixed(3)}e-5 (paper 2.506 +- 0.083)`, Math.abs(a.DH * 1e5 - 2.506) < 0.083 * 1.5);
  const hi = runBBN({ ...STANDARD_BBN, neff: 3.344, n: 5000 }), lo = runBBN({ ...STANDARD_BBN, neff: 2.744, n: 5000 }), s = (k) => Math.log(hi[k] / lo[k]) / Math.log(3.344 / 2.744);
  check(`bbn-network: Yp ~ N^${s('Yp').toFixed(3)} (paper 0.163), D/H ~ N^${s('DH').toFixed(3)} (paper 0.405)`, Math.abs(s('Yp') - 0.163) < 0.01 && Math.abs(s('DH') - 0.405) < 0.02);
  const p = runBBN({ ...STANDARD_BBN, neff: 4.044, n: 5000 }), s0 = runBBN({ ...STANDARD_BBN, n: 5000 });
  check(`bbn-network: PDG 2025 Delta Yp = 0.013 per species (tool ${(p.Yp - s0.Yp).toFixed(4)})`, Math.abs(p.Yp - s0.Yp - 0.013) < 0.0015);
  check(`bbn-network: PDG 2025 predicted 7Li/H 4.72 +- 0.7e-10 (tool ${(s0.Li7H * 1e10).toFixed(2)}e-10)`, Math.abs(s0.Li7H * 1e10 - 4.72) < 0.7);
  let lo2 = 3, hi2 = 9; for (let i = 0; i < 24; i++) { const m = (lo2 + hi2) / 2; if (runBBN({ ...STANDARD_BBN, eta10: m, n: 4000 }).DH * 1e5 > 2.547) lo2 = m; else hi2 = m; }
  check(`bbn-network: D/H = 2.547e-5 implies Omega_b h^2 = ${(lo2 / 273.9).toFixed(5)} (arXiv:2401.15054: 0.02218 +- 0.00055)`, Math.abs(lo2 / 273.9 - 0.02218) < 0.00055);
};
