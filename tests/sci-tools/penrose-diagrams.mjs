// #T2220 Penrose diagrams, pinned to recent papers:
//  - Re Fiorentin and Re Fiorentin (2025), "Cosmological horizons", arXiv:2507.09322: flat LCDM with Omega_m = 0.3111, H0 = 67.66 gives
//    eta0 = 47.10 Gyr (particle horizon 47.10 Glyr), eta_max = 63.69 Gyr, event horizon today 16.59 Glyr, age 13.80 Gyr.
//  - de Haro (2026), "Novikov coordinates and the physical description of gravitational collapse", arXiv:2601.18660, Eq. 49: proper time of free
//    fall from rest at R, s = sqrt(R^3/2M)[arccos sqrt(r/R) + sqrt(r/R) sqrt(1 - r/R)]. The tool used to read the horizon crossing off a sampled
//    track (7.275 M for R = 4M instead of 7.271 M); it now uses this closed form.
import { eta, etaInf, cosmicTime, infallTauAt, infall } from '../../src/lib/sci/penrose-diagrams.ts';

export default async (check) => {
  const c = { om: 0.3111, or: 0, ol: 0.6889, h: 0.6766 }, gyr = 977.792 / 67.66, e0 = eta(c, 1) * gyr, em = etaInf(c) * gyr;
  check(`penrose-diagrams: eta0 = ${e0.toFixed(2)} Gyr, eta_max = ${em.toFixed(2)} Gyr, event horizon ${(em - e0).toFixed(2)} Glyr, age ${(cosmicTime(c, 1) * gyr).toFixed(2)} Gyr (paper: 47.10, 63.69, 16.59, 13.80)`,
    Math.abs(e0 / 47.10 - 1) < 0.002 && Math.abs(em / 63.69 - 1) < 0.002 && Math.abs((em - e0) / 16.59 - 1) < 0.003 && Math.abs(cosmicTime(c, 1) * gyr - 13.80) < 0.02);
  const tr = infall(4, 0, 4000), k = tr.findIndex((p) => p.r < 2), a = tr[k - 1], b = tr[k], tauNum = a.tau + (b.tau - a.tau) * (a.r - 2) / (a.r - b.r);
  check(`penrose-diagrams: free fall from 4M crosses the horizon at tau = ${infallTauAt(4, 2).toFixed(4)} M (closed form 4 sqrt(2) (pi/4 + 1/2) = ${(4 * Math.SQRT2 * (Math.PI / 4 + 0.5)).toFixed(4)}; integrated track ${tauNum.toFixed(4)})`,
    Math.abs(infallTauAt(4, 2) - 4 * Math.SQRT2 * (Math.PI / 4 + 0.5)) < 1e-12 && Math.abs(tauNum - infallTauAt(4, 2)) < 1e-3);
};
