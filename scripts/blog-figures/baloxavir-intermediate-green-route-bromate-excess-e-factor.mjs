// Figures for src/blog/discoveries/baloxavir-intermediate-green-route-bromate-excess-e-factor.md, made with the
// maths of the Green chemistry metrics tool (src/lib/sci/green.ts: atomEconomy, carbonEconomy, metrics,
// parseOthers) and the Equation balancer / Molar mass calculator (src/lib/sci/chem.ts).
// Run: node scripts/blog-figures/baloxavir-intermediate-green-route-bromate-excess-e-factor.mjs
import fs from 'node:fs';
import { parseEquation, balance, parseFormula, molarMass } from '../../src/lib/sci/chem.ts';
import { atomEconomy, carbonEconomy, metrics, parseOthers } from '../../src/lib/sci/green.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/baloxavir-intermediate-green-route-bromate-excess-e-factor.md', import.meta.url);
const M = (s) => molarMass(parseFormula(s));
const mol = (mmol, f) => (mmol / 1000) * M(f);

// --- Reagent amounts and product masses, all stated in the paper (Wang et al. 2023, E3S Web Conf. 406: 02033) ---
// Structures are OURS, read from the reaction names; the paper prints no formula or molar mass for any compound.
const PAPER_E = [1.28, 1.21, 2.11], PAPER_Y = [82.2, 90.7, 87.1], PAPER_AVG_E = 1.53, PAPER_AVG_Y = 86.7;

// Solvent and work-up volumes stated in the paper, turned into masses with handbook densities (OUR assumption).
const DENS = { dce: 1.253, dcm: 1.326, water: 1.0, petrol: 0.65, hexane: 0.659, brine: 1.2, bicarb: 1.04 };
const SOLVENT = [
  // step 1: 240 mL DCE, 200 + 60 mL water, 3 x 100 mL CH2Cl2, 100 mL saturated NaCl, 100 mL petroleum ether
  240 * DENS.dce + 260 * DENS.water + 300 * DENS.dcm + 100 * DENS.brine + 100 * DENS.petrol,
  // step 2: 100 mL water, 3 x 50 mL CH2Cl2, 80 mL petroleum ether (the 1 N HCl volume is not stated)
  100 * DENS.water + 150 * DENS.dcm + 80 * DENS.petrol,
  // step 3: 200 + 200 mL DCE, 80 mL water, 3 x 80 mL CH2Cl2, 50 mL saturated NaHCO3, 100 mL n-hexane
  400 * DENS.dce + 80 * DENS.water + 240 * DENS.dcm + 50 * DENS.bicarb + 100 * DENS.hexane,
];

const STEPS = [
  {
    name: 'Step 1, bromination',
    eq: 'C8H6F2O2 + Br2 = C8H5BrF2O2 + HBr',
    product: 2, productMass: 12.39,
    // weighed: 10.32 g of the acid; the bromine is generated in situ and never weighed
    reactantMass: [10.32, undefined, undefined, undefined],
    others: `Sodium bromate, ${mol(240, 'NaBrO3').toFixed(3)}\nSodium bisulfite, ${mol(120, 'NaHSO3').toFixed(3)}`,
  },
  {
    name: 'Step 2, thioether',
    eq: 'C8H5BrF2O2 + C6H5SNa = C14H10F2O2S + NaBr',
    product: 2, productMass: 10.16,
    reactantMass: [10.04, mol(48, 'C6H5SNa'), undefined, undefined],
    others: `Potassium carbonate, ${mol(60, 'K2CO3').toFixed(3)}`,
  },
  {
    name: 'Step 3, cyclisation',
    eq: 'C14H10F2O2S + C2O2Cl2 = C14H8F2OS + CO + CO2 + 2 HCl',
    product: 2, productMass: 9.14,
    reactantMass: [11.2, mol(72, 'C2O2Cl2'), undefined, undefined, undefined, undefined],
    others: `Aluminium chloride, ${mol(60, 'AlCl3').toFixed(3)}`,
  },
];

const out = STEPS.map((s, i) => {
  const b = balance(parseEquation(s.eq));
  const o = parseOthers(s.others).rows;
  const r = metrics(b, s.product, s.reactantMass, s.productMass, o);
  return { ...s, b, r, ae: atomEconomy(b, s.product), ce: carbonEconomy(b, s.product), solvent: SOLVENT[i],
    pmiFull: (r.totalIn + SOLVENT[i]) / s.productMass };
});

const ourE = out.map((o) => o.r.eFactor), ourY = out.map((o) => o.r.yieldPct);
const avg = (a) => a.reduce((x, y) => x + y, 0) / a.length;

// --- Chart 1: the printed E-factors against the recomputed ones ---
const X = [1, 2, 3, 4];
const fig1 = figure(
  chart({
    title: 'E-factor per step: printed and recomputed',
    xLabel: 'Step (4 = the three-step average)', yLabel: 'E-factor (kg waste per kg product)',
    xDomain: [0.7, 4.3], yDomain: [0, 4.2], xTicks: X,
    series: [
      { name: 'Printed in the paper', x: X, y: [...PAPER_E, PAPER_AVG_E], kind: 'dots', size: 5 },
      { name: 'From the paper’s own masses', x: X, y: [...ourE, avg(ourE)], kind: 'dots', size: 5 },
    ],
    desc: 'Two sets of points per step. The printed E-factors are 1.28, 1.21 and 2.11; the recomputed ones are 3.76, 1.43 and 2.10.',
  }),
  `Figure 1. The paper's own definition of the E-factor — reagent mass in, minus product, over product — applied to the amounts it states. Step 3 reproduces (${ourE[2].toFixed(2)} against a printed 2.11), which fixes the definition; step 1 then comes out at ${ourE[0].toFixed(2)} against a printed 1.28.`,
);

// --- Chart 2: step 1's E-factor against the bromate/bisulfite charge ---
const eqs = []; for (let n = 0.5; n <= 4.5 + 1e-9; n += 0.125) eqs.push(+n.toFixed(3));
const perEquiv = (n) => {
  const o = parseOthers(`Sodium bromate, ${mol(60 * n, 'NaBrO3')}\nSodium bisulfite, ${mol(30 * n, 'NaHSO3')}`).rows;
  return metrics(out[0].b, 2, out[0].reactantMass, out[0].productMass, o).eFactor;
};
// The charge that would give the printed 1.28, by bisection (the relation is linear, so this is exact).
let lo = 0.1, hi = 10; for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; perEquiv(m) < PAPER_E[0] ? (lo = m) : (hi = m); }
const nPrinted = (lo + hi) / 2;
const fig2 = figure(
  chart({
    title: 'Step 1: waste against how much bromate is charged',
    xLabel: 'Equivalents of sodium bromate (bisulfite at half that)', yLabel: 'E-factor (kg per kg)',
    xDomain: [0.5, 4.5], yDomain: [0, 4.2],
    series: [
      { name: 'E-factor', x: eqs, y: eqs.map(perEquiv) },
      { name: 'The paper’s charge', x: [4], y: [ourE[0]], kind: 'dots', size: 5 },
    ],
    hlines: [{ y: PAPER_E[0], text: 'printed 1.28' }],
    vlines: [{ x: nPrinted, text: `${nPrinted.toFixed(2)} equiv`, left: true }, { x: 4, text: '4 equiv used', dy: 16, left: true }],
    desc: 'A straight rising line. At four equivalents the E-factor is 3.76; the printed 1.28 corresponds to about 1.47 equivalents.',
  }),
  `Figure 2. The E-factor of the bromination is almost all reagent excess. At the four equivalents of sodium bromate the paper charges it is ${ourE[0].toFixed(2)}; the printed 1.28 is what ${nPrinted.toFixed(2)} equivalents would give.`,
);

// --- Chart 3: process mass intensity with and without solvent ---
const fig3 = figure(
  chart({
    title: 'Process mass intensity: reagents, then everything',
    xLabel: 'Step', yLabel: 'kg of material per kg of product',
    xDomain: [0.7, 3.3], yDomain: [0, 130], xTicks: [1, 2, 3],
    series: [
      { name: 'Reagents only (the paper’s basis)', x: [1, 2, 3], y: out.map((o) => o.r.pmi), kind: 'dots', size: 5 },
      { name: 'With solvents and work-up', x: [1, 2, 3], y: out.map((o) => o.pmiFull), kind: 'dots', size: 5 },
    ],
    desc: 'Three steps. Counting reagents only the intensity is about 2 to 5 kg per kg; counting the stated solvents it is 37 to 114 kg per kg.',
  }),
  `Figure 3. The same three steps, with the solvent and work-up volumes the paper states converted to mass at handbook densities (our assumption). Reagents alone give ${out.map((o) => o.r.pmi.toFixed(1)).join(', ')} kg per kg; including solvent, ${out.map((o) => o.pmiFull.toFixed(0)).join(', ')}.`,
);

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'efactor', fig1);
md = inject(md, 'equiv', fig2);
md = inject(md, 'pmi', fig3);
fs.writeFileSync(ART, md);

// --- Numbers quoted in the article ---
const p = (k, v) => console.log(k.padEnd(46), v);
for (const f of ['C8H6F2O2', 'C8H5BrF2O2', 'C14H10F2O2S', 'C14H8F2OS', 'NaBrO3', 'NaHSO3', 'K2CO3', 'C6H5SNa', 'C2O2Cl2', 'AlCl3']) p(`M(${f})`, M(f).toFixed(3));
p('10.32 g of the acid, in mmol', ((10.32 / M('C8H6F2O2')) * 1000).toFixed(2));
p('10.04 g of compound II, in mmol', ((10.04 / M('C8H5BrF2O2')) * 1000).toFixed(2));
p('11.2 g of compound III, in mmol', ((11.2 / M('C14H10F2O2S')) * 1000).toFixed(2));
out.forEach((o, i) => {
  p(`${o.name}: balanced`, o.b.equation);
  p('  atom economy / carbon economy %', `${o.ae.toFixed(2)} / ${(o.ce ?? NaN).toFixed(2)}`);
  p('  limiting / theoretical g / yield %', `${o.b.species[o.r.limiting].text} / ${o.r.theoretical.toFixed(3)} / ${o.r.yieldPct.toFixed(2)} (printed ${PAPER_Y[i]})`);
  p('  reagent mass in g / E / printed E', `${o.r.totalIn.toFixed(3)} / ${o.r.eFactor.toFixed(3)} / ${PAPER_E[i]}`);
  p('  E over printed', (o.r.eFactor / PAPER_E[i]).toFixed(3));
  p('  RME % / PMI (reagents)', `${o.r.rme.toFixed(2)} / ${o.r.pmi.toFixed(3)}`);
  p('  solvent g / PMI with solvent', `${o.solvent.toFixed(0)} / ${o.pmiFull.toFixed(1)}`);
});
p('average E: ours / printed', `${avg(ourE).toFixed(3)} / ${PAPER_AVG_E}`);
p('average yield: ours / printed', `${avg(ourY).toFixed(2)} / ${PAPER_AVG_Y}`);
p('overall yield from the three', (((ourY[0] / 100) * (ourY[1] / 100) * (ourY[2] / 100)) * 100).toFixed(2));
p('overall atom economy %', ((out[0].ae * out[1].ae * out[2].ae) / 1e4).toFixed(2));
p('bromate equivalents that give 1.28', nPrinted.toFixed(3));
p('E at 1 equivalent of bromate', perEquiv(1).toFixed(3));
p('bromine atoms charged per C-H brominated', (240 / 60).toFixed(0));
p('solvent share of all material, step 1 %', ((100 * out[0].solvent) / (out[0].solvent + out[0].r.totalIn)).toFixed(1));
p('solvent share of all material, step 3 %', ((100 * out[2].solvent) / (out[2].solvent + out[2].r.totalIn)).toFixed(1));
