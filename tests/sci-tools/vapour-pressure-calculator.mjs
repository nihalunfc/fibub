// #T120 Vapour pressure: Antoine vapour pressure and ideal (Raoult's law) binary VLE.
// Reference values: the published normal boiling points of the eight example compounds (general facts), the
// classic benzene-toluene ideal-mixture results, and the Antoine constants printed by Visesa et al. (2024),
// E3S Web of Conf. 481: 06009 (CC BY 4.0), rewritten into the one form this tool uses, checked against the
// pure-component boiling temperatures that same paper measured at 20.0 and 50.0 kPa.
import * as V from '../../src/lib/sci/vle.ts';
import { fenske } from '../../src/lib/sci/mccabe.ts';
export default async (check) => {
  const abs = (a, b, tol) => Math.abs(a - b) <= tol; // absolute difference, not relative
  const near = (a, b, rel) => Math.abs(a - b) <= rel * Math.max(Math.abs(b), 1e-300);

  // --- Pure components: every example must boil at its published normal boiling point.
  check('vle: all 8 example compounds boil within 0.15 °C of their published normal boiling point',
    V.EXAMPLES.every((e) => abs(V.tsat(e, 101.325), e.bp, 0.15)));
  check('vle: psat and tsat invert each other for every example',
    V.EXAMPLES.every((e) => near(V.psat(e, V.tsat(e, 60)), 60, 1e-10) && near(V.tsat(e, V.psat(e, 70)), 70, 1e-10)));
  check('vle: the pressure-unit factors are right (1 atm = 760 mmHg = 101.325 kPa = 1.01325 bar)',
    near(V.TO_KPA.mmHg * 760, 101.325, 1e-12) && near(V.TO_KPA.atm, 101.325, 1e-12) && near(V.TO_KPA.bar, 100, 1e-12) && near(V.TO_KPA.Pa * 1000, 1, 1e-12));
  const water = V.EXAMPLES[0];
  check('vle: heat of vaporisation of water near 100 °C is 41 to 42 kJ/mol', V.dHvap(water, 100) > 41 && V.dHvap(water, 100) < 42.5);

  // --- Ideal benzene (1) + toluene (2) at 1 atm: the textbook mixture.
  const B = V.EXAMPLES.find((e) => e.name === 'Benzene'), T = V.EXAMPLES.find((e) => e.name === 'Toluene');
  const bt = V.bubbleT(B, T, 0.5, 101.325);
  check('vle: benzene-toluene bubble point at x1 = 0.5 is 92.07 °C with y1 = 0.7137', abs(bt.t, 92.0658, 2e-3) && abs(bt.y1, 0.7137, 2e-4));
  check('vle: bubbleT returns each pure boiling point at x1 = 0 and 1',
    abs(V.bubbleT(B, T, 1, 101.325).t, V.tsat(B, 101.325), 1e-6) && abs(V.bubbleT(B, T, 0, 101.325).t, V.tsat(T, 101.325), 1e-6));
  check('vle: dewT at y1 = 0.7137 returns the same temperature as the bubble point above', abs(V.dewT(B, T, bt.y1, 101.325).t, bt.t, 2e-3));
  check('vle: bubbleP at the bubble temperature gives back 101.325 kPa', near(V.bubbleP(B, T, 0.5, bt.t).P, 101.325, 1e-8));
  const fl = V.flash(B, T, 0.5, 95, 101.325);
  check('vle: flash of a 50:50 feed at 95 °C and 1 atm is 43.7 % vapour (x1 0.4030, y1 0.6249)',
    fl.state === 'two-phase' && abs(fl.V, 0.43709, 1e-4) && abs(fl.x1, 0.40302, 1e-4) && abs(fl.y1, 0.62490, 1e-4));
  check('vle: a cold feed flashes to all liquid and a hot one to all vapour',
    V.flash(B, T, 0.5, 60, 101.325).state === 'liquid' && V.flash(B, T, 0.5, 130, 101.325).state === 'vapour');
  const am = V.alphaMean(B, T, 101.325);
  check('vle: benzene-toluene mean relative volatility is 2.471', abs(am.mean, 2.47139, 1e-4) && abs(am.top, 2.60094, 1e-4) && abs(am.bottom, 2.34829, 1e-4));
  const curve = V.txy(B, T, 101.325, 20);
  check('vle: the Txy curve rises in volatility and runs from toluene to benzene',
    curve.length === 21 && abs(curve[0].t, V.tsat(T, 101.325), 1e-6) && abs(curve[20].t, V.tsat(B, 101.325), 1e-6) && curve.slice(1, 20).every((r) => r.y > r.x));

  // --- New with the article salicylate-pinene-antoine-constants-vle-check (2026-11-30).
  // The paper's Table 5 constants, converted into log10 P = A - B/(C + t) with t in °C: methyl salicylate was
  // printed as ln(P/Pa) (so A and B are divided by ln 10 and C shifted by 273.15), ethyl salicylate as
  // log10(P/kPa) with T in K (so only C shifts), alpha-pinene already in this form with mmHg and °C.
  const L10 = Math.LN10;
  const MS = { name: 'Methyl salicylate', A: 21.751 / L10, B: 4323.8 / L10, C: -71.19 + 273.15, unit: 'Pa' };
  const ES = { name: 'Ethyl salicylate', A: 6.983, B: 2315.827, C: -39.595 + 273.15, unit: 'kPa' };
  const AP = { name: 'alpha-Pinene', A: 7.061, B: 1621.22, C: 231.645, unit: 'mmHg' };
  check('vle: the ln-to-log10 conversion is exact (A = 9.44634, B = 1877.802 for methyl salicylate)',
    abs(MS.A, 9.44634, 1e-5) && abs(MS.B, 1877.8025, 1e-3));
  check('vle: the three sets reproduce the measured pure boiling points at 20.0 kPa (436.14, 447.17, 373.39 K)',
    abs(V.tsat(MS, 20) + 273.15, 436.144, 2e-3) && abs(V.tsat(ES, 20) + 273.15, 447.170, 2e-3) && abs(V.tsat(AP, 20) + 273.15, 373.391, 2e-3));
  check('vle: and at 50.0 kPa (466.74, 477.86, 402.83 K)',
    abs(V.tsat(MS, 50) + 273.15, 466.736, 2e-3) && abs(V.tsat(ES, 50) + 273.15, 477.864, 2e-3) && abs(V.tsat(AP, 50) + 273.15, 402.825, 2e-3));
  check('vle: all ten agree with the paper’s own measurements to 0.1 K',
    [[MS, 20, 436.15], [MS, 20, 436.05], [ES, 20, 447.15], [AP, 20, 373.35], [MS, 50, 466.75], [MS, 50, 466.65], [ES, 50, 477.85], [AP, 50, 402.75]]
      .every(([c, p, Tm]) => abs(V.tsat(c, p) + 273.15, Tm, 0.1)));
  const b5 = V.bubbleT(MS, ES, 0.4816, 20);
  check('vle: ideal bubble point of the salicylate pair at x1 = 0.4816 and 20 kPa is 441.42 K with y1 = 0.5701',
    abs(b5.t + 273.15, 441.418, 3e-3) && abs(b5.y1, 0.5701, 2e-4));
  check('vle: mean relative volatility 1.427 (salicylates) and 8.368 (pinene over methyl salicylate) at 20 kPa',
    abs(V.alphaMean(MS, ES, 20).mean, 1.4270, 5e-4) && abs(V.alphaMean(AP, MS, 20).mean, 8.3677, 5e-3));
  check('vle: Fenske minimum stages for 99 % both ends: 26 salicylate stages against 5 for the pinene pair',
    abs(fenske(0.99, 0.01, V.alphaMean(MS, ES, 20).mean), 25.846, 0.01) && abs(fenske(0.99, 0.01, V.alphaMean(AP, MS, 20).mean), 4.326, 0.01));
  check('vle: heats of vaporisation at the 20 kPa boiling points are 51.3, 53.4 and 39.3 kJ/mol',
    abs(V.dHvap(MS, V.tsat(MS, 20)), 51.343, 0.02) && abs(V.dHvap(ES, V.tsat(ES, 20)), 53.369, 0.02) && abs(V.dHvap(AP, V.tsat(AP, 20)), 39.286, 0.02));
};
