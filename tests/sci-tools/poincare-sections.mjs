// Pinned headline values from recent papers (see /mnt/project-files/fibub/ideas/paper-tests/poincare-sections.md).
import * as P from '../../src/lib/sci/poincare-sections.ts';
export default async (check) => {
  const hh = P.makeFlow('hh');
  // arXiv 2401.04519-style SINDy paper for Henon-Heiles (arXiv 2401.05374, 2024): quasi-periodic start (0, 0.15, 0.479322, 0) at E = 3/4 of E_c = 1/8
  const z = P.initialOnSection(hh, 0.125, 0.15, 0); check('poincare: Henon-Heiles px for E = 1/8, y = 0.15 is 0.479322 (arXiv 2401.05374)', Math.abs(z[2] - 0.479322) < 1e-6);
  const r = P.runFlowOrbit(hh, Float64Array.from([0, 0.1, 0.520545, 0.23]), { h: 0.05, tMax: 1500, maxCross: 1e9 }); check('poincare: the paper\'s "chaotic" start near E_c is chaotic with lambda > 0.05', r.chaotic === true && r.lyap > 0.05);
  // arXiv 2312.13436 (2024): double pendulum, g = 9.81, section chaotic share ~0 at E = 5 J above the minimum, large at 20 J (tool units g = 1, E_tool = -3 + E/9.81)
  const pen = P.makeFlow('pendulum'), lo = P.chaoticFraction(pen, -3 + 5 / 9.81, 5, { tMax: 300 }).fraction, hi = P.chaoticFraction(pen, -3 + 30 / 9.81, 5, { tMax: 300 }).fraction;
  check('poincare: double pendulum chaotic share is ~0 at 5 J and ~1 at 30 J (arXiv 2312.13436)', lo < 0.1 && hi > 0.85);
};
