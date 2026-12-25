// #T98 Green chemistry metrics: src/lib/sci/green.ts (atom and carbon economy from a balanced equation; yield,
// RME, carbon efficiency, E-factor with and without water, and PMI from the masses used), pinned to closed-form
// molar-mass ratios and to the cases in the blog article
// src/blog/discoveries/baloxavir-intermediate-green-route-bromate-excess-e-factor.md.
import { parseEquation, balance, parseFormula, molarMass } from '../../src/lib/sci/chem.ts';
import { atomEconomy, carbonEconomy, metrics, parseOthers } from '../../src/lib/sci/green.ts';

export default async (check, h) => {
  const M = (s) => molarMass(parseFormula(s));
  const bal = (eq) => balance(parseEquation(eq));

  // --- Closed forms on the tool's own example: ethyl acetate from acetic acid and ethanol ---
  const est = bal('CH3COOH + C2H5OH = CH3COOC2H5 + H2O');
  const esterIdx = est.species.findIndex((s) => s.text === 'CH3COOC2H5');
  h.rel('green: ester atom economy is M(ester)/(M(acid)+M(alcohol))',
    atomEconomy(est, esterIdx), (100 * M('CH3COOC2H5')) / (M('CH3COOH') + M('C2H5OH')), 1e-12);
  h.rel('green: ester atom economy is 83.027 %', atomEconomy(est, esterIdx), 83.027, 1e-4);
  h.near('green: no carbon leaves the esterification, so carbon economy is exactly 100 %',
    carbonEconomy(est, esterIdx), 100, 1e-12);

  // --- Article: the three steps of the baloxavir intermediate route ---
  const S1 = bal('C8H6F2O2 + Br2 = C8H5BrF2O2 + HBr');
  const S2 = bal('C8H5BrF2O2 + C6H5SNa = C14H10F2O2S + NaBr');
  const S3 = bal('C14H10F2O2S + C2O2Cl2 = C14H8F2OS + CO + CO2 + HCl');
  check('green: the cyclisation balances with two HCl', S3.coefficients[S3.species.findIndex((s) => s.text === 'HCl')] === 2);

  h.rel('green: bromination atom economy is 75.62 %', atomEconomy(S1, 2), 75.62, 1e-4);
  h.rel('green: thioether atom economy is 73.15 %', atomEconomy(S2, 2), 73.15, 1e-4);
  h.rel('green: cyclisation atom economy is 64.41 %', atomEconomy(S3, 2), 64.41, 1e-4);
  h.rel('green: and each is the molar-mass ratio of its own equation',
    atomEconomy(S3, 2), (100 * M('C14H8F2OS')) / (M('C14H10F2O2S') + M('C2O2Cl2')), 1e-12);
  // Two of the sixteen carbons leave as CO and CO2, so the carbon economy is exactly 14/16.
  h.near('green: the cyclisation keeps exactly 7/8 of the carbon', carbonEconomy(S3, 2), (100 * 7) / 8, 1e-12);
  h.rel('green: the three atom economies multiply to a 35.63 % ceiling',
    (atomEconomy(S1, 2) * atomEconomy(S2, 2) * atomEconomy(S3, 2)) / 1e4, 35.63, 1e-4);

  const mol = (mmol, f) => (mmol / 1000) * M(f);
  const run = (b, p, rm, prod, others) => metrics(b, p, rm, prod, parseOthers(others).rows);
  const r1 = run(S1, 2, [10.32, undefined, undefined, undefined], 12.39,
    `Sodium bromate, ${mol(240, 'NaBrO3')}\nSodium bisulfite, ${mol(120, 'NaHSO3')}`);
  const r2 = run(S2, 2, [10.04, mol(48, 'C6H5SNa'), undefined, undefined], 10.16,
    `Potassium carbonate, ${mol(60, 'K2CO3')}`);
  const r3 = run(S3, 2, [11.2, mol(72, 'C2O2Cl2'), undefined, undefined, undefined, undefined], 9.14,
    `Aluminium chloride, ${mol(60, 'AlCl3')}`);

  // Yields, against the paper's printed 82.2, 90.7 and 87.1 %.
  h.near('green: bromination yield 82.32 % (printed 82.2)', r1.yieldPct, 82.32, 0.01);
  h.near('green: thioether yield 90.63 % (printed 90.7)', r2.yieldPct, 90.63, 0.01);
  h.near('green: cyclisation yield 87.21 % (printed 87.1)', r3.yieldPct, 87.21, 0.01);
  // E-factors, against the printed 1.28, 1.21 and 2.11.
  h.near('green: bromination E-factor 3.764, not the printed 1.28', r1.eFactor, 3.764, 0.001);
  h.near('green: thioether E-factor 1.429, not the printed 1.21', r2.eFactor, 1.429, 0.001);
  h.near('green: cyclisation E-factor 2.100, matching the printed 2.11', r3.eFactor, 2.1, 0.001);
  h.near('green: the three-step average E-factor is 2.431, not 1.53',
    (r1.eFactor + r2.eFactor + r3.eFactor) / 3, 2.431, 0.001);

  // The E-factor and PMI identities, exact when nothing is water.
  h.rel('green: E = (mass in)/(product) - 1 on the cyclisation', r3.eFactor, r3.totalIn / 9.14 - 1, 1e-12);
  h.near('green: PMI is always the E-factor plus one', r3.pmi - r3.eFactor, 1, 1e-12);
  h.near('green: with no water line, the water-free E-factor is the same', r3.eFactorNoWater, r3.eFactor, 1e-12);

  // An in-situ reagent that was never weighed pushes RME above 100 %, which is the signal to look for.
  check('green: the bromination RME exceeds 100 % because the bromine was never weighed', r1.rme > 100);
  h.near('green: that RME is 120.06 %', r1.rme, 120.06, 0.01);
  check('green: the other two steps have an RME under 100 %', r2.rme < 100 && r3.rme < 100);

  // Water is counted in the E-factor but not in the water-free one; PMI counts it either way.
  const wet = run(S3, 2, [11.2, mol(72, 'C2O2Cl2'), undefined, undefined, undefined, undefined], 9.14,
    `Aluminium chloride, ${mol(60, 'AlCl3')}\nwater, 100`);
  h.near('green: 100 g of water adds 100/9.14 to the E-factor', wet.eFactor - r3.eFactor, 100 / 9.14, 1e-9);
  h.near('green: but leaves the water-free E-factor untouched', wet.eFactorNoWater, r3.eFactor, 1e-9);
  h.near('green: and the water is reported as 100 g', wet.water, 100, 1e-12);

  // The E-factor is linear in a reagent charge, so 1.473 equivalents of bromate give the printed 1.28.
  const atEquiv = (n) => run(S1, 2, [10.32, undefined, undefined, undefined], 12.39,
    `Sodium bromate, ${mol(60 * n, 'NaBrO3')}\nSodium bisulfite, ${mol(30 * n, 'NaHSO3')}`).eFactor;
  h.near('green: 1.473 equivalents of bromate give the printed E-factor of 1.28', atEquiv(1.473), 1.28, 0.001);
  h.near('green: one equivalent would give 0.816', atEquiv(1), 0.816, 0.001);
  h.near('green: and the charge enters linearly', atEquiv(3) - atEquiv(2), atEquiv(2) - atEquiv(1), 1e-9);

  // parseOthers: a bad line is reported by line number rather than silently dropped.
  const po = parseOthers('water, 100\nnonsense line\ntoluene, 86.8 g');
  check('green: parseOthers reads two good lines and flags line 2', po.rows.length === 2 && po.bad.length === 1 && po.bad[0] === 2);
  check('green: and marks the water line as water', po.rows[0].water === true && po.rows[1].water === false);
};
