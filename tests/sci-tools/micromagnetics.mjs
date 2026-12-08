// #micromagnetics checked against recent papers (one headline value each).
// Savin and Koksharov (2025, arXiv 2505.10029): coercive field of randomly oriented Stoner-Wohlfarth particles h_c = 0.48 H_K.
// Gong, Xiong and Zhu (2025, arXiv 2510.10230): wall width pi sqrt(A/Keff) (slope model); A = 3e-11 J/m, Ku = 5e6 J/m3, Ms = 1e6 A/m gives 8.23 nm.
import * as M from '../../src/lib/sci/micromagnetics.ts';

export default async (check) => {
  const n = 120, N = 400; let acc = new Array(N + 1).fill(0), w = 0, H = [];
  for (let i = 0; i < n; i++) { const psi = ((i + 0.5) * Math.PI) / 2 / n, L = M.swLoop(psi, 1.5, N), wt = Math.sin(psi); for (let k = 0; k <= N; k++) acc[k] += wt * L.mH[k]; w += wt; H = L.h; }
  let hc = NaN; for (let k = 1; k <= N; k++) if (acc[k - 1] > 0 && acc[k] <= 0) { const t = acc[k - 1] / (acc[k - 1] - acc[k]); hc = -(H[k - 1] + (t * (H[k] - H[k - 1]))); break; }
  check('micromagnetics: random-orientation Stoner-Wohlfarth coercive field 0.48 H_K (Savin and Koksharov 2025)', Math.abs(hc - 0.48) < 0.01);
  const Keff = 5e6 - (M.MU0 * 1e6 * 1e6) / 2;
  check('micromagnetics: wall width pi sqrt(A/Keff) = 8.23 nm (Gong et al. 2025)', Math.abs(M.wallParams(3e-11, Keff, 1e6).width * 1e9 - 8.23) < 0.01);
};
