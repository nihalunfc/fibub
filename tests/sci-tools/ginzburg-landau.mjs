// #ginzburg-landau checked against recent papers (one headline value each).
// Speight and Winyard (2025, arXiv 2406.16584): the isotropic model is type I below kappa = 1/sqrt(2) = 0.7071 and type II above.
// Xue, Wang, Ren, He and Silhanek (2024, arXiv 2403.03729): Hc2 = Phi0 / (2 pi xi^2); with Phi0 = 2 pi kappa xi^2 in the tool's units this is Hc2 = kappa H0 = sqrt(2) kappa Hc.
import * as G from '../../src/lib/sci/ginzburg-landau.ts';

export default async (check) => {
  check('ginzburg-landau: wall energy changes sign at kappa = 0.70711 (Speight and Winyard 2025)', Math.abs(G.kappaCritical() - Math.SQRT1_2) < 1e-6);
  check('ginzburg-landau: lattice Landau-level onset gives Hc2 = sqrt(2) kappa Hc (kappa = 3, spacing 0.05, within 5e-4) (Xue et al. 2024)', Math.abs(G.hc2Linearised(3, 0.05) / (3 * Math.SQRT2) - 1) < 5e-4);
  // Full superheating field with ripples along the surface: Transtrum, Catelani and Sethna, PRB 83, 094505 (2011), arXiv 1008.4553.
  // 1D instability below kappa_c = 1.1495, finite-k ripples above; their fits are accurate to about 1.5 % (below) and 1 % (above).
  const r1 = G.superheatingStable(1), r5 = G.superheatingStable(5), r01 = G.superheatingStable(0.1);
  check('ginzburg-landau: full-stability Hs(kappa = 1) = 1.276 Hc with k = 0, within 1.5 % of the Transtrum fit', Math.abs(r1.Hs - 1.276) < 0.003 && r1.kc === 0 && Math.abs(r1.Hs / r1.fit - 1) < 0.015);
  check('ginzburg-landau: full-stability Hs(kappa = 5) = 0.996 Hc via a ripple (kc ~ 2.8 per lambda), within 1 % of the fit and below the 1D fold', Math.abs(r5.Hs - 0.996) < 0.003 && r5.kc > 2 && r5.kc < 3.5 && Math.abs(r5.Hs / r5.fit - 1) < 0.01 && r5.Hs < G.superheatingField(5).Hsh - 0.03);
  check('ginzburg-landau: full-stability Hs(kappa = 0.1) = 2.828 Hc (small-kappa Pade fit)', Math.abs(r01.Hs / r01.fit - 1) < 0.002);
};
