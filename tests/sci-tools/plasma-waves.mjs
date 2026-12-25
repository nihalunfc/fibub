// Paper checks for src/lib/sci/plasma-waves.ts (tested 2026-12-08, paper-tests/plasma-waves.md).
import * as P from '../../src/lib/sci/plasma-waves.ts';
export default async (check, hh) => {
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

  // added 2026-12-08 with the article "ST40's 104 GHz heating beam sits at its own cutoff density"
  // (Lopez et al. 2026, EPJ Web Conf 346, 02018, doi:10.1051/epjconf/202634602018). Closed forms only:
  // at a second-harmonic layer f_ce = f/2, so the R cutoff condition f(f - f_ce) = f_pe^2 gives f_pe^2 = f^2/2,
  // which is exactly half the ordinary-mode cutoff density at the same frequency.
  {
    const TP = 2 * Math.PI, ions = [{ A: 2, Z: 1, frac: 1 }];
    hh.rel('plasma-waves: cyclotron constant omega_ce/B is e/m_e exactly', Math.abs(P.omegaC(P.makePlasma(1e19, ions, 1000, 1000)[0], 1)), P.QE / P.ME, 1e-12);
    for (const f of [104e9, 137e9]) {
      const nO = (TP * f) ** 2 * P.E0 * P.ME / (P.QE * P.QE), nX = nO / 2, B2 = (TP * f / 2) / (P.QE / P.ME);
      const sp = P.makePlasma(nX, ions, 1000, 1000), cut = P.characteristics(sp, B2).find((c) => c.name === 'R cutoff');
      hh.rel(`plasma-waves: X2 R cutoff at ${f / 1e9} GHz sits at exactly half the O-mode cutoff density`, cut.w / TP, f, 2e-4); // the scan's own resolution, plus the small deuterium term
      hh.rel(`plasma-waves: ... and the electron cyclotron resonance there is f/2`, P.characteristics(sp, B2).find((c) => /electron cyclotron/.test(c.name)).w / TP, f / 2, 1e-12);
    }
  }
  // added 2026-12-10 with the article on Solar Orbiter O6+ temperatures (Rivera et al. 2025, ApJL 990, L60,
  // doi:10.3847/2041-8213/adfa97): at 5 nT, protons gyrate at 0.0762 Hz and O6+ (15.9916 u, Z 6) at 0.0288 Hz;
  // a temperature ratio of 16 gives O6+ a thermal speed 1.004 times the proton's (exact mass ratio 15.88).
  {
    const sp = P.makePlasma(5e6, [{ A: 1.007276, Z: 1, frac: 0.99 }, { A: 15.9916, Z: 6, frac: 0.01 }], 10, 10);
    const cy = P.characteristics(sp, 5e-9).filter((c) => c.kind === 'cyclotron').map((c) => c.w / (2 * Math.PI)).sort((a, b) => a - b);
    check(`plasma-waves: O6+ and proton cyclotron frequencies at 5 nT ${cy[0].toFixed(4)} and ${cy[1].toFixed(4)} Hz (O6+ article)`, Math.abs(cy[0] - 0.028808) < 2e-6 && Math.abs(cy[1] - 0.076226) < 2e-6);
    const o = { ...sp[2], T: 16 * sp[1].T };
    check(`plasma-waves: thermal speed ratio O6+/p at T ratio 16 is ${(P.vth(o) / P.vth(sp[1])).toFixed(4)} (O6+ article)`, Math.abs(P.vth(o) / P.vth(sp[1]) - 1.0039) < 2e-4);
  }
};
