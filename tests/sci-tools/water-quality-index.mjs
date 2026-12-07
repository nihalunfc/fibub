// #T156 Water quality index (src/lib/sci/wqi.ts), CCME WQI 1.0 structure: scope F1, frequency F2, amplitude F3 and
// 100 - sqrt(F1^2 + F2^2 + F3^2)/1.732. Also the Weighted Arithmetic WQI arithmetic of the Cheffia dam article,
// from Bordjihene F, Tachi SE, Bouguerra H, Arrar J (2026), Frontiers in Earth Science 14: 1761770,
// doi:10.3389/feart.2026.1761770 (CC BY 4.0), Tables 2 and 3. That index is NOT implemented by the tool; these
// checks pin the article's own arithmetic beside the tool's CCME result for the same limits.
import { wqi, excursion, fails, category, CATS } from '../../src/lib/sci/wqi.ts';

export default async (check) => {
  const abs = (a, b, tol) => Math.abs(a - b) <= tol; // absolute, so it also works at zero

  // --- General checks on the CCME maths --------------------------------------------------------
  const up = { name: 'COD', min: NaN, max: 20 };
  const lo = { name: 'DO', min: 5, max: NaN };
  const both = { name: 'pH', min: 6.5, max: 8.5 };
  check('wqi: an upper-limit excursion is value/limit - 1', abs(excursion(up, 24.04), 0.202, 1e-12) && abs(excursion(up, 20), 0, 1e-12) && abs(excursion(up, 10), 0, 1e-12));
  check('wqi: a lower-limit excursion is limit/value - 1', abs(excursion(lo, 4), 0.25, 1e-12) && abs(excursion(lo, 5), 0, 1e-12) && abs(excursion(lo, 9), 0, 1e-12));
  check('wqi: a two-sided objective fails on either side only', fails(both, 6.4) && fails(both, 8.6) && !fails(both, 7.0) && abs(excursion(both, 6.5 / 2), 1, 1e-12));
  check('wqi: a zero measurement against a lower limit is an infinite excursion', !Number.isFinite(excursion(lo, 0)));

  const four = [up, lo, both, { name: 'TP', min: NaN, max: 0.05 }];
  const clean = four.map((o, i) => ({ v: i, value: [10, 9, 7.2, 0.02][i] }));
  const R0 = wqi(four, clean);
  check('wqi: a data set with no failures is exactly 100, Excellent', abs(R0.index, 100, 1e-12) && R0.F1 === 0 && R0.F2 === 0 && R0.F3 === 0 && R0.category === 'Excellent');
  check('wqi: it counts the variables and tests it was given', R0.nVar === 4 && R0.nTest === 4 && R0.failedVars === 0 && R0.failedTests === 0);

  // One variable of four failing once out of four tests: F1 = F2 = 25, F3 from the single excursion.
  const one = four.map((o, i) => ({ v: i, value: [24.04, 9, 7.2, 0.02][i] }));
  const R1 = wqi(four, one);
  const nse1 = 0.202 / 4, f3 = nse1 / (0.01 * nse1 + 0.01);
  check('wqi: one failure in four gives F1 = F2 = 25 and the CCME amplitude', abs(R1.F1, 25, 1e-12) && abs(R1.F2, 25, 1e-12) && abs(R1.nse, nse1, 1e-12) && abs(R1.F3, f3, 1e-12));
  check('wqi: the index is 100 - sqrt(F1² + F2² + F3²)/1.732', abs(R1.index, 100 - Math.sqrt(25 * 25 + 25 * 25 + f3 * f3) / 1.732, 1e-12));

  // A huge excursion drives F3 to 100 and the index to its floor.
  const awful = wqi([up], [{ v: 0, value: 1e9 }]);
  check('wqi: an enormous excursion pushes F3 to 100 and the index to 0, Poor', abs(awful.F3, 100, 1e-4) && abs(awful.index, Math.max(0, 100 - Math.sqrt(3 * 1e4) / 1.732), 1e-4) && awful.category === 'Poor');
  check('wqi: the index is clamped at 0, never negative', wqi([up, up], [{ v: 0, value: 1e12 }, { v: 1, value: 1e12 }]).index >= 0);

  check('wqi: the category boundaries are 95, 80, 65 and 45, inclusive at the lower edge',
    category(100) === 'Excellent' && category(95) === 'Excellent' && category(94.999) === 'Good' && category(80) === 'Good'
    && category(79.9) === 'Fair' && category(65) === 'Fair' && category(64.9) === 'Marginal' && category(45) === 'Marginal'
    && category(44.9) === 'Poor' && category(0) === 'Poor' && CATS.length === 5);
  check('wqi: a variable with no tests is left out of the variable count', wqi(four, [{ v: 0, value: 10 }, { v: 1, value: 9 }]).nVar === 2);

  // --- New with the Cheffia dam article --------------------------------------------------------
  // Ten parameters, their WHO 1993 limits (the paper's Table 2) and the measured means (its Table 3).
  const NAMES = ['pH', 'DR', 'DO', 'NO3', 'NO2', 'NH4', 'PO4', 'BOD5', 'COD', 'OM'];
  const SN = [8.5, 1500, 5, 50, 0.1, 0.5, 0.5, 5, 20, 7];
  const VI0 = [7.0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
  const MEAN = [7.92, 299.02, 8.52, 4.41, 0.04, 0.06, 0.29, 3.07, 24.04, 6.43];
  // The tool's CCME form: an upper limit for each pollutant, a LOWER limit for dissolved oxygen, both for pH.
  const CHEFFIA = NAMES.map((name, i) => (name === 'pH' ? { name, min: 6.5, max: 8.5 } : name === 'DO' ? { name, min: 5, max: NaN } : { name, min: NaN, max: SN[i] }));
  const Rm = wqi(CHEFFIA, MEAN.map((v, i) => ({ v: i, value: v })));
  check('wqi: the Cheffia means fail only COD, giving F1 = F2 = 10 and nse 0.02020', Rm.failedVars === 1 && Rm.per[8].failed === 1 && abs(Rm.F1, 10, 1e-12) && abs(Rm.F2, 10, 1e-12) && abs(Rm.nse, 0.0202, 1e-9));
  check('wqi: their CCME index is 91.75516, Good (F3 = 1.98000)', abs(Rm.index, 91.75516, 1e-5) && abs(Rm.F3, 1.98, 1e-5) && Rm.category === 'Good');
  const Rn = wqi(CHEFFIA, MEAN.map((v, i) => ({ v: i, value: i === 4 ? 0.2 : v })));
  check('wqi: nitrite at 0.2 mg/L makes it 2 failures of 10 and an index of 82.53392', Rn.failedVars === 2 && abs(Rn.F1, 20, 1e-12) && abs(Rn.index, 82.53392, 1e-5));
  const Rok = wqi(CHEFFIA, MEAN.map((v, i) => ({ v: i, value: i === 8 ? 19 : v })));
  check('wqi: with COD inside its limit every variable passes and the index is exactly 100', abs(Rok.index, 100, 1e-12) && Rok.category === 'Excellent');

  // The Weighted Arithmetic WQI the paper uses: w = 1/Sn, W = w/sum(w), Q = 100 (V - Vi0)/(Sn - Vi0).
  const w = SN.map((s) => 1 / s);
  const sumW = w.reduce((a, b) => a + b, 0);
  const Wi = w.map((v) => v / sumW);
  const Q = MEAN.map((v, i) => (100 * (v - VI0[i])) / (SN[i] - VI0[i]));
  const wa = Q.reduce((s, q, i) => s + Wi[i] * q, 0);
  const nEff = sumW ** 2 / w.reduce((a, v) => a + v * v, 0);
  check('wqi (weighted arithmetic): the sum of 1/Sn is 14.731171, as the paper prints (14.7312)', abs(sumW, 14.731171, 1e-6));
  check('wqi (weighted arithmetic): the relative weights sum to 1 and nitrite carries 0.6788327', abs(Wi.reduce((a, b) => a + b, 0), 1, 1e-12) && abs(Wi[4], 0.6788327, 1e-7));
  check('wqi (weighted arithmetic): nitrite, ammonium and phosphate are 95.04 % of the weight', abs(100 * (Wi[4] + Wi[5] + Wi[6]), 95.04, 0.01));
  check('wqi (weighted arithmetic): the index at the measured means is 41.60551', abs(wa, 41.60551, 1e-5));
  check('wqi (weighted arithmetic): the effective number of parameters is 2.00715, not 10', abs(nEff, 2.00715, 1e-5));
  check('wqi (weighted arithmetic): it moves 678.8 units per mg/L of nitrite and 0.0027 per mg/L of nitrate', abs((100 * Wi[4]) / SN[4], 678.8, 0.05) && abs((100 * Wi[3]) / SN[3], 0.0027, 5e-5));
  // The paper's Vi0 = 0 for dissolved oxygen turns 8.52 mg/L of healthy oxygen into 5.56 % of the index.
  check('wqi (weighted arithmetic): the paper\'s oxygen rating is 170.4, contributing 5.56 % of the index', abs(Q[2], 170.4, 1e-9) && abs((100 * Wi[2] * Q[2]) / wa, 5.56, 0.01));
};
