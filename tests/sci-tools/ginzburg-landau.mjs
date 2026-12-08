// #ginzburg-landau checked against recent papers (one headline value each).
// Speight and Winyard (2025, arXiv 2406.16584): the isotropic model is type I below kappa = 1/sqrt(2) = 0.7071 and type II above.
// Xue, Wang, Ren, He and Silhanek (2024, arXiv 2403.03729): Hc2 = Phi0 / (2 pi xi^2); with Phi0 = 2 pi kappa xi^2 in the tool's units this is Hc2 = kappa H0 = sqrt(2) kappa Hc.
import * as G from '../../src/lib/sci/ginzburg-landau.ts';

export default async (check) => {
  check('ginzburg-landau: wall energy changes sign at kappa = 0.70711 (Speight and Winyard 2025)', Math.abs(G.kappaCritical() - Math.SQRT1_2) < 1e-6);
  check('ginzburg-landau: lattice Landau-level onset gives Hc2 = sqrt(2) kappa Hc (kappa = 3, spacing 0.05, within 5e-4) (Xue et al. 2024)', Math.abs(G.hc2Linearised(3, 0.05) / (3 * Math.SQRT2) - 1) < 5e-4);
};
