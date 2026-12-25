// #tokamak-equilibrium checked against a recent paper (one headline value).
// Abate (2026, arXiv 2609.15074): Solov'ev equilibrium, Miller boundary eps 0.32, kappa 1.7, delta 0.5, source A = 0.11 (beta0 = 1 - A):
// poloidal beta 0.890 and Shafranov shift (axis minus geometric centre)/a = 0.114.
import * as T from '../../src/lib/sci/tokamak-equilibrium.ts';

export default async (check) => {
  const poly = T.millerBoundary({ R0: 1, a: 0.32, kappa: 1.7, delta: 0.5 });
  const eq = T.solveEquilibrium(poly, { Ip: 1e6, B0: 1, R0: 1, prof: { alpha: 2, gamma: 0 }, beta0: 0.89, cells: 90 });
  const s = T.summarize(eq, T.surfaces(eq));
  check("tokamak-equilibrium: Solov'ev betap = 0.890 and shift/a = 0.114 for kappa 1.7, delta 0.5 (Abate 2026)", Math.abs(s.betaP - 0.89) < 3e-3 && Math.abs(s.shift / 0.32 - 0.114) < 2e-3);
};
