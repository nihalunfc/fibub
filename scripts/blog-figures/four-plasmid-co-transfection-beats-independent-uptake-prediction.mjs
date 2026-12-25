// Figures for src/blog/discoveries/four-plasmid-co-transfection-beats-independent-uptake-prediction.md, made with the
// maths of the Transfection planner (src/lib/sci/transfection.ts), the MOI calculator (src/lib/sci/moi.ts) and the
// Nucleic acid concentration tool (src/lib/sci/nucconc.ts).
// Run: node scripts/blog-figures/four-plasmid-co-transfection-beats-independent-uptake-prediction.mjs
import fs from 'node:fs';
import { plan, autoLayout, countWells, STARTS } from '../../src/lib/sci/transfection.ts';
import { pAtLeast, moiForShare } from '../../src/lib/sci/moi.ts';
import { molarMass, NA } from '../../src/lib/sci/nucconc.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/four-plasmid-co-transfection-beats-independent-uptake-prediction.md', import.meta.url);

// From the paper: Baliga, Gurunian, Nogales, Martinez-Sobrido and Dean (2025), Pharmaceutics 17(7): 905,
// doi:10.3390/pharmaceutics17070905 (CC BY 4.0). Four pCAGG plasmids of 5.45 kb; 12-well plates at 5e5 cells per well;
// 2:5 DNA to Lipofectamine; doses 1 to 20 ug per 1e6 cells; electroporation single-plasmid 7.69 +/- 1.38 % at 2 ug.
const BP = 5450, CELLS_PER_WELL = 5e5, PER_MILLION_UG = 2;
const SINGLE = 0.0769; // share expressing one plasmid at 2 ug per 1e6 cells
const OBS = { 3: { any: 0.168, all: 0.0417 }, 4: { any: 0.267, all: 0.0516 } }; // additive dosing, 2 ug of each
const RATIO = 2.5; // uL of Lipofectamine per ug of DNA, from the 2:5 ratio
const STOCK = 500; // ng/uL, OUR ASSUMPTION

// Molar amount of one 2 ug dose.
const MW = molarMass('ds', BP, '', true);
const pmolOf = (ng) => (ng / MW) * 1000;
const molecules = (ng) => pmolOf(ng) * 1e-12 * NA;

// Independent uptake, the MOI calculator's Poisson maths.
const m = moiForShare(SINGLE, 1);
const anyOf = (k) => pAtLeast(k * m, 1);
const allOf = (k) => pAtLeast(m, 1) ** k;

// Figure 1: independence against the measurements, on a log scale.
const KS = [1, 1.5, 2, 2.5, 3, 3.5, 4];
const L = (p) => Math.log10(100 * p);
const fig1 = chart({
  title: 'Cells expressing every plasmid: measured and if uptake were independent',
  xLabel: 'Plasmids delivered together', yLabel: 'Cells expressing all of them (%)',
  series: [
    { name: 'If uptake were independent', kind: 'line', x: KS, y: KS.map((k) => L(allOf(k))), colour: 'var(--c-tools)' },
    { name: 'Measured', kind: 'dots', x: [1, 3, 4], y: [L(SINGLE), L(OBS[3].all), L(OBS[4].all)], size: 4 },
  ],
  xDomain: [0.8, 4.3], yDomain: [L(0.00002), L(0.2)], xTicks: [1, 2, 3, 4],
  yFmt: (v) => { const x = 10 ** v; return x >= 1 ? String(+x.toPrecision(2)) : x >= 0.01 ? x.toPrecision(1) : x.toExponential(0); },
  desc: 'The share of cells expressing every delivered plasmid, on a logarithmic scale. The independent-uptake line falls steeply with the number of plasmids while the measured points stay near 5 per cent, a gap of 92 times at three plasmids and about 1480 at four.',
  height: 290,
});

// Figure 2: what the dose means at the bench, from the planner.
const DOSES = Array.from({ length: 77 }, (_, i) => 1 + i * 0.25); // ug per 1e6 cells
const perWellNg = (ug) => (ug * 1000 * CELLS_PER_WELL) / 1e6;
const one = (ug) => plan({ dna: perWellNg(ug), ratio: RATIO, diluent: 100, share: 0.5, medium: 1000 }, [{ id: 1, name: 'x', kind: 'construct', stock: STOCK, reps: 1 }], new Map([[1, 1]]), 0);
const fig2 = chart({
  title: 'What each dose costs at the bench, per 12-well well',
  xLabel: 'DNA dose (µg per 10⁶ cells)', yLabel: 'Volume per well (µL)',
  series: [
    { name: 'Lipofectamine at 2:5', kind: 'line', x: DOSES, y: DOSES.map((u) => +one(u).reagentPerWell.toFixed(4)) },
    { name: 'DNA at 500 ng/µL', kind: 'line', x: DOSES, y: DOSES.map((u) => +(perWellNg(u) / STOCK).toFixed(4)), colour: 'var(--c-tools)' },
  ],
  xDomain: [1, 20], yDomain: [0, 56],
  hlines: [{ y: 50, text: 'the 50 µL DNA tube' }],
  desc: 'Reagent and DNA volumes per well of a 12-well plate against the DNA dose per million cells, from the Transfection planner. At 20 micrograms per million cells the reagent is 25 microlitres and the DNA 20 microlitres from a 500 nanogram per microlitre stock.',
  height: 280,
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'independence', figure(fig1, `Figure 1. Complete co-transfection, measured against the independent-uptake prediction, on a logarithmic scale. The line is the MOI calculator's Poisson maths applied to the paper's own 7.69 % single-plasmid rate; the dots are the paper's stated values for one, three and four plasmids at 2 µg each. The two agree by construction at one plasmid and diverge by about 1,500 times at four.`));
md = inject(md, 'dose', figure(fig2, `Figure 2. The Transfection planner's per-well volumes across the paper's dose range, for a 12-well plate at 5 x 10⁵ cells per well, a 2:5 DNA-to-Lipofectamine ratio and a 500 ng/µL stock (our assumption). The dashed line is the 50 µL DNA tube the default 100 µL of diluent splits into.`));
fs.writeFileSync(ART, md);

console.log('circular MW of', BP, 'bp =', MW.toFixed(0), 'g/mol');
console.log('2 ug =', pmolOf(2000).toFixed(4), 'pmol =', molecules(2000).toExponential(3), 'molecules =', (molecules(2000) / 1e6).toExponential(3), 'per cell at 1e6 cells');
console.log('5.4 kb version: per cell', (molecules(2000) * (BP / 5400) ** 0 * 0 + ((2000 / molarMass('ds', 5400, '', true)) * 1000 * 1e-12 * NA) / 1e6).toExponential(3));
console.log('Poisson mean m =', m.toFixed(5), '(pAtLeast 1 =', pAtLeast(m, 1).toFixed(5), ')');
for (const k of [3, 4]) console.log(`k=${k}: any independent ${(100 * anyOf(k)).toFixed(2)} % (observed ${100 * OBS[k].any} %), all independent ${(100 * allOf(k)).toFixed(5)} % (observed ${100 * OBS[k].all} %), ratio ${(OBS[k].all / allOf(k)).toFixed(0)}x`);
console.log('share of expressing cells that carry everything:', [3, 4].map((k) => +(100 * OBS[k].all / OBS[k].any).toFixed(1)));
// Two-stage model fitted to the additive triple, then used to predict the quadruple.
const fit = (ratio, k) => { let lo = 1e-6, hi = 20; for (let i = 0; i < 200; i++) { const mm = (lo + hi) / 2; ((1 - Math.exp(-mm)) ** k) / (1 - Math.exp(-k * mm)) < ratio ? (lo = mm) : (hi = mm); } return (lo + hi) / 2; };
const m2 = fit(OBS[3].all / OBS[3].any, 3), f2 = OBS[3].any / (1 - Math.exp(-3 * m2));
console.log('two-stage from the triple: m =', m2.toFixed(4), ', competent fraction =', (100 * f2).toFixed(2), '%');
console.log('  predicts quadruple any', (100 * f2 * (1 - Math.exp(-4 * m2))).toFixed(2), '% and all', (100 * f2 * (1 - Math.exp(-m2)) ** 4).toFixed(2), '%');
// With the other single-plasmid control value.
const mLow = moiForShare(0.037, 1);
console.log('with the 3.7 % control: any', [3, 4].map((k) => +(100 * pAtLeast(k * mLow, 1)).toFixed(1)), 'all', [3, 4].map((k) => +(100 * 0.037 ** k).toFixed(4)), 'ratio', [3, 4].map((k) => +(OBS[k].all / 0.037 ** k).toFixed(0)));
// The recovered per-well plan.
console.log('per well at', PER_MILLION_UG, 'ug per 1e6 cells:', perWellNg(PER_MILLION_UG), 'ng');
const conds = [['eCFP'], ['eGFP'], ['mOrange'], ['mCherry']].map(([n], i) => ({ id: i + 1, name: n, kind: 'construct', stock: STOCK, reps: 3 }));
const P = plan({ dna: 1000, ratio: RATIO, diluent: 100, share: 0.5, medium: 1000 }, conds, countWells(autoLayout(12, conds).map), 10);
console.log('12-well default amounts:', STARTS[12]);
console.log('reagent/well', P.reagentPerWell, 'DNA tube', P.dnaTubePerWell, 'reagent tube', P.reagentTubePerWell, 'complex/well', P.complexPerWell, '=', (100 * P.complexPerWell / 1000).toFixed(1), '% of medium');
console.log('mix total', +P.mix.total.toFixed(2), 'reagent', +P.mix.reagent.toFixed(2), 'diluent', +P.mix.diluent.toFixed(2), '; per condition DNA', +P.rows[0].dnaUL.toFixed(2), 'uL + diluent', +P.rows[0].tubeDiluent.toFixed(2), 'uL, reagent mix', +P.rows[0].reagentMix.toFixed(2), 'uL');
const bad = plan({ dna: 10000, ratio: RATIO, diluent: 100, share: 0.5, medium: 1000 }, [{ id: 1, name: 'eGFP', kind: 'construct', stock: 100, reps: 1 }], new Map([[1, 1]]), 0);
console.log('10 ug/well from a 100 ng/uL stock:', bad.errors[0]);
