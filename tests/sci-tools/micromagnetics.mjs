// #micromagnetics checked against recent papers (one headline value each).
// Savin and Koksharov (2025, arXiv 2505.10029): coercive field of randomly oriented Stoner-Wohlfarth particles h_c = 0.48 H_K.
// Gong, Xiong and Zhu (2025, arXiv 2510.10230): wall width pi sqrt(A/Keff) (slope model); A = 3e-11 J/m, Ku = 5e6 J/m3, Ms = 1e6 A/m gives 8.23 nm.
import * as M from '../../src/lib/sci/micromagnetics.ts';

export default async (check, hh) => {
  const n = 120, N = 400; let acc = new Array(N + 1).fill(0), w = 0, H = [];
  for (let i = 0; i < n; i++) { const psi = ((i + 0.5) * Math.PI) / 2 / n, L = M.swLoop(psi, 1.5, N), wt = Math.sin(psi); for (let k = 0; k <= N; k++) acc[k] += wt * L.mH[k]; w += wt; H = L.h; }
  let hc = NaN; for (let k = 1; k <= N; k++) if (acc[k - 1] > 0 && acc[k] <= 0) { const t = acc[k - 1] / (acc[k - 1] - acc[k]); hc = -(H[k - 1] + (t * (H[k] - H[k - 1]))); break; }
  check('micromagnetics: random-orientation Stoner-Wohlfarth coercive field 0.48 H_K (Savin and Koksharov 2025)', Math.abs(hc - 0.48) < 0.01);
  const Keff = 5e6 - (M.MU0 * 1e6 * 1e6) / 2;
  check('micromagnetics: wall width pi sqrt(A/Keff) = 8.23 nm (Gong et al. 2025)', Math.abs(M.wallParams(3e-11, Keff, 1e6).width * 1e9 - 8.23) < 0.01);

  // Ge et al. (2026), Applied Sciences 16(14), 7165 (doi:10.3390/app16147165, CC BY 4.0): a YIG film FMR fit quoting
  // gamma/2pi = 2.01 GHz/kOe. See src/blog/discoveries/yig-film-fmr-gyromagnetic-ratio.md.
  {
    const GPK = 1.3996244937; // GHz per kOe for g = 1, i.e. mu_B / h with 1 kOe = 0.1 T
    hh.rel('micromagnetics: 2.01 GHz/kOe is g = 1.43610 (Ge et al. 2026)', 2.01 / GPK, 1.43610, 1e-5);
    hh.rel('micromagnetics: 2.8 GHz/kOe (textbook YIG) is g = 2.00053', 2.8 / GPK, 2.00053, 1e-5);
    M.setGFactor(2.0047);
    hh.rel('micromagnetics: setGFactor(2.0047) gives gamma/2pi = 28.0583 GHz/T', M.GAMMA / (2 * Math.PI) / 1e9, 28.0583, 1e-5);
    const Ms = 0.176 / M.MU0; // 4 pi Ms = 1.76 kOe, the tool's own YIG preset to 0.05 %
    hh.rel('micromagnetics: 4 pi Ms = 1.76 kOe is Ms = 140.06 kA/m', Ms / 1e3, 140.06, 1e-4);
    const B = M.resonanceField({ Ms, K1: 0, N: [0, 1, 0], alpha: 0 }, 7e9, Math.PI / 2, 0.8);
    hh.rel('micromagnetics: in-plane YIG resonates at 7 GHz in 176.546 mT', B * 1e3, 176.546, 1e-5);
    // the general Smit-Beljers solver and the textbook Kittel form must agree for a film with the field in its plane
    hh.rel('micromagnetics: Smit-Beljers equals Kittel in-plane at that field', M.kittel.filmInPlane(B, M.MU0 * Ms) / 1e9, 7, 1e-6);
    // the linewidth is 2 alpha omega / gamma exactly, so alpha times gamma is what a dH/df slope measures
    const a = 4.2e-3;
    hh.rel('micromagnetics: linewidthFWHM is 2 alpha omega / gamma', M.linewidthFWHM(7e9, a), (2 * a * 2 * Math.PI * 7e9) / M.GAMMA, 1e-12);
    hh.rel('micromagnetics: FWHM over peak-to-peak is sqrt(3)', M.linewidthFWHM(7e9, a) / M.linewidthPP(7e9, a), Math.sqrt(3), 1e-12);
    M.setGFactor(M.G_FREE);
  }
};
