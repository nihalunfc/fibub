// Paper checks for src/lib/sci/plasma-waves.ts (tested 2026-12-08, paper-tests/plasma-waves.md).
import * as P from '../../src/lib/sci/plasma-waves.ts';
export default async (check) => {
  // Torres et al. (PETSc-PIC Landau damping study), arXiv 2303.12620: Langmuir wave at k lambda_D = 0.5, w = 1.416 wpe, gamma = -0.153 wpe (Canosa 1.4156, -0.15336).
  const se = { name: 'e', q: -P.QE, m: P.ME, n: 1e18, T: 10 * P.QE };
  const r = P.langmuirKinetic(se, 0.5 / P.debyeLength(se)), wp = P.omegaP(se);
  check('plasma-waves paper: Langmuir k lD = 0.5 gives 1.4157 and -0.15336 wpe (arXiv 2303.12620, Canosa)', Math.abs(r[0] / wp - 1.4156) < 5e-4 && Math.abs(r[1] / wp + 0.15336) < 5e-5);
  // arXiv 2406.03267 (nonlinear ion-acoustic waves, Landau damping): cold ions, mi/me = 1600, Maxwellian limit |gamma| = 0.01566 in units of k cs.
  const si = { name: 'i', q: P.QE, m: 1600 * P.ME, n: 1e18, T: 1e-3 * P.QE }, k = 0.01 / P.debyeLength(se), ia = P.ionAcousticKinetic(se, si, k), kcs = k * Math.sqrt(se.T / si.m);
  check('plasma-waves paper: ion-acoustic damping 0.01566 k cs at mi/me = 1600, cold ions (arXiv 2406.03267)', Math.abs(-ia[1] / kcs - 0.01566) < 1e-4);
  // Wang et al. (FDTD O-X mode conversion), arXiv 2603.29513: B = 2.0 T, 77 GHz, optimal launch angle 40.45 degrees: sin^2(theta) = Y/(1+Y) = L at the O cutoff (w = wpe).
  const w = 2 * Math.PI * 77e9, ne = (w * w * P.E0 * P.ME) / P.QE ** 2, L = P.stix(P.makePlasma(ne, [{ A: 1, Z: 1, frac: 1 }], 10, 10), 2, w).L;
  check('plasma-waves paper: O-X optimal angle sin^2 = L at w = wpe gives 40.42 deg vs 40.45 (arXiv 2603.29513)', Math.abs((Math.asin(Math.sqrt(L)) * 180) / Math.PI - 40.45) < 0.05);
};
