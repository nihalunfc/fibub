// #T103 DSC TGA analyser: the TGA side of src/lib/sci/thermal.ts (DTG, step finder, residue, T5/T10 and the
// lost-fragment matcher), pinned to closed-form molar-mass ratios and to the cases in the blog article
// src/blog/discoveries/recycled-pvc-tga-steps-exceed-its-own-chlorine.md.
import { prep, tga, matchFragment, exampleTGA } from '../../src/lib/sci/thermal.ts';
import { parseFormula, molarMass } from '../../src/lib/sci/chem.ts';

export default async (check, h) => {
  const M = (s) => molarMass(parseFormula(s));

  // --- Closed forms: the share of a formula mass that each leaving molecule takes ---
  const OX = M('CaC2O4·H2O'); // calcium oxalate monohydrate, the tool's own worked example
  h.rel('thermal: H2O is M(H2O)/M(CaC2O4.H2O) of the oxalate', (100 * M('H2O')) / OX, 12.3297, 2e-5);
  h.rel('thermal: CO is M(CO)/M(CaC2O4.H2O) of the oxalate', (100 * M('CO')) / OX, 19.1704, 2e-5);
  h.rel('thermal: CO2 is M(CO2)/M(CaC2O4.H2O) of the oxalate', (100 * M('CO2')) / OX, 30.1203, 2e-5);
  h.rel('thermal: the CaO left is M(CaO)/M(CaC2O4.H2O)', (100 * M('CaO')) / OX, 38.3797, 2e-5);
  // The three losses plus the residue are the whole formula, exactly.
  h.near('thermal: the oxalate losses and residue add to 100 %',
    (100 * (M('H2O') + M('CO') + M('CO2') + M('CaO'))) / OX, 100, 1e-9);

  // --- The step finder on the tool's simulated oxalate scan ---
  const ox = exampleTGA();
  const g = tga(prep(ox.map((r) => r[0]), ox.map((r) => r[1])), 5, 0.5);
  check('thermal: the oxalate example gives three steps', g.steps.length === 3);
  h.near('thermal: oxalate step 1 loses the water, 12.33 %', g.steps[0].loss, 12.326, 0.01);
  h.near('thermal: oxalate step 2 loses the CO, 19.17 %', g.steps[1].loss, 19.171, 0.01);
  h.near('thermal: oxalate step 3 loses the CO2, 30.12 %', g.steps[2].loss, 30.118, 0.01);
  h.near('thermal: the oxalate residue is the CaO, 38.38 %', g.residue, 38.385, 0.01);
  h.near('thermal: the oxalate loses 5 % by 171.6 degC', g.T5, 171.58, 0.05);
  h.near('thermal: the oxalate loses 10 % by 188.1 degC', g.T10, 188.13, 0.05);

  // --- The fragment matcher must name the molecule whose molar-mass ratio it is given ---
  const names = g.steps.map((s) => matchFragment(s.loss, OX));
  check('thermal: the matcher names H2O, CO then CO2 for the oxalate steps',
    names.every((m, i) => m && m.n === 1 && m.frag === ['H2O', 'CO', 'CO2'][i]));
  const hcl = matchFragment((100 * M('HCl')) / M('C2H3Cl'), M('C2H3Cl'));
  check('thermal: 58.337 % of a vinyl chloride unit is named as one HCl', !!hcl && hcl.frag === 'HCl' && hcl.n === 1);
  h.rel('thermal: HCl is 58.337 % of C2H3Cl', hcl.pct, 58.337, 2e-5);
  const co2 = matchFragment((100 * M('CO2')) / M('CaCO3'), M('CaCO3'));
  check('thermal: 43.971 % of calcite is named as one CO2', !!co2 && co2.frag === 'CO2' && co2.n === 1);
  h.rel('thermal: CO2 is 43.971 % of CaCO3', co2.pct, 43.971, 2e-5);
  // A formulated plastic is not a single compound, so nothing should match within the 1 % tolerance.
  check('thermal: a 68.0 % step is matched to no fragment of C2H3Cl', matchFragment(68, M('C2H3Cl')) === null);

  // --- Blog article: recycled-pvc-tga-steps-exceed-its-own-chlorine ---
  // The stoichiometric ceiling the article turns on, from molar masses alone.
  h.rel('pvc: 80.6 % PVC can lose at most 47.019 % of the sample as HCl', 80.6 * (M('HCl') / M('C2H3Cl')), 47.019, 1e-4);
  h.rel('pvc: a 3.0 % CO2 step comes from 6.823 % calcite', 3 / (M('CO2') / M('CaCO3')), 6.823, 1e-4);
  h.rel('pvc: a 68.0 % HCl step would need 116.57 % PVC', 68 / (M('HCl') / M('C2H3Cl')), 116.57, 1e-4);

  // The curve the paper's three steps imply (the article's reconstruction).
  const S = (T, c, w) => 1 / (1 + Math.exp(-(T - c) / w));
  const shape = (w3) => [{ c: 308.7, w: 9, l: 68 }, { c: 450, w: 14, l: 12.6 }, { c: 693.37, w: w3, l: 3 }];
  const curve = (dT, w3) => {
    const T = [], y = [];
    for (let t = 30; t <= 900 + 1e-9; t += dT) { T.push(+t.toFixed(1)); y.push(+((10 * (100 - shape(w3).reduce((s, k) => s + k.l * S(t, k.c, k.w), 0))) / 100).toFixed(4)); }
    return prep(T, y);
  };
  const pvc = tga(curve(1, 6), 6, 0.5);
  check('pvc: the reconstruction reads back as three steps', pvc.steps.length === 3);
  h.near('pvc: step 1 reads back as 68.04 %', pvc.steps[0].loss, 68.04, 0.01);
  h.near('pvc: step 2 reads back as 12.56 %', pvc.steps[1].loss, 12.56, 0.01);
  h.near('pvc: step 3 reads back as 3.00 %', pvc.steps[2].loss, 3, 0.005);
  h.near('pvc: the residue reads back as 16.40 %', pvc.residue, 16.4, 0.005);
  h.near('pvc: 5 % of the mass is gone by 285.9 degC', pvc.T5, 285.9, 0.1);
  h.near('pvc: 10 % of the mass is gone by 292.9 degC', pvc.T10, 292.9, 0.1);

  // The 44-row, 20 degC table printed in the article's "Check it yourself".
  const coarse = tga(curve(20, 6), 25, 0.5);
  check('pvc: the 20 degC table gives three steps', coarse.steps.length === 3);
  h.near('pvc: on the 20 degC table step 1 is 68.16 %', coarse.steps[0].loss, 68.16, 0.01);
  h.near('pvc: on the 20 degC table step 2 is 12.44 %', coarse.steps[1].loss, 12.44, 0.01);
  h.near('pvc: on the 20 degC table step 3 is 3.00 %', coarse.steps[2].loss, 3, 0.005);
  h.near('pvc: on the 20 degC table the residue is 16.40 %', coarse.residue, 16.4, 0.005);

  // Limit 1: smoothing narrower than the point spacing makes the local slope zero, so no step is found at all,
  // while the residue and the 5 %/10 % temperatures still come out. Documented in the article.
  const starved = tga(curve(10, 6), 5, 0.5);
  check('pvc: smoothing (5 degC) under the 10 degC spacing finds no steps', starved.steps.length === 0);
  h.near('pvc: and still reports the 16.40 % residue', starved.residue, 16.4, 0.005);
  check('pvc: smoothing wider than the spacing recovers all three', tga(curve(10, 6), 15, 0.5).steps.length === 3);

  // Limit 2: a DTG peak below 5 % of the tallest peak is merged into its neighbour.
  const broad = tga(curve(1, 11), 6, 0.5);
  check('pvc: a 65 degC carbonate step falls under the 5 % DTG floor and merges', broad.steps.length === 2);
  h.near('pvc: the merged step carries both losses, 15.56 %', broad.steps[1].loss, 15.56, 0.01);
  h.near('pvc: the DTG floor here is 0.0921 % per degC', 0.05 * Math.max(...pvc.dtg), 0.0921, 0.0002);
};
