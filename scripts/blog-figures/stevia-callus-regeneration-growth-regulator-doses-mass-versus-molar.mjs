// Figures for src/blog/discoveries/stevia-callus-regeneration-growth-regulator-doses-mass-versus-molar.md.
// Figure 1: mg/L to µM for the five plant growth regulators in the paper. Figure 2: the mass you would weigh
// against the batch volume, with a four-figure balance's readability as a reference line. All conversions use the
// media scaler's own maths (src/lib/sci/recipe.ts: parseMolarMass, convert, solveRow).
// Run: node scripts/blog-figures/stevia-callus-regeneration-growth-regulator-doses-mass-versus-molar.mjs
import fs from 'node:fs';
import { parseMolarMass, convert, solveRow } from '../../src/lib/sci/recipe.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/stevia-callus-regeneration-growth-regulator-doses-mass-versus-molar.md', import.meta.url);

// Standard molecular formulas of the five regulators the paper uses.
const FORMULA = { BAP: 'C12H11N5', Kinetin: 'C10H9N5O', IAA: 'C10H9NO2', NAA: 'C12H10O2', '2,4-D': 'C8H6Cl2O3' };
const MW = Object.fromEntries(Object.entries(FORMULA).map(([k, f]) => [k, parseMolarMass(f).mw]));
const uM = (mgL, k) => convert(mgL, 'mg/L', 'molar', MW[k]).v * 1e6;

// Doses printed in the paper (mg/L).
const LADDER = [1, 1.5, 2, 2.5];
const CALLUS = [
  ['IAA 2 + NAA 0.5', uM(2, 'IAA') + uM(0.5, 'NAA'), 68.40],
  ['BAP 2 + IAA 0.5', uM(2, 'BAP') + uM(0.5, 'IAA'), 58.40],
  ['2,4-D 2 + NAA 0.5', uM(2, '2,4-D') + uM(0.5, 'NAA'), 89.20],
  ['BAP 2 + NAA 0.5', uM(2, 'BAP') + uM(0.5, 'NAA'), 63.00],
  ['2,4-D 2 alone', uM(2, '2,4-D'), 82.00],
];

// ---- Figure 1: the mass ladder is not a molar ladder ----------------------------------------------
const mgs = Array.from({ length: 51 }, (_, i) => i * 0.05);
const fig1 = chart({
  title: 'The same milligrams per litre, five different molarities', xLabel: 'Dose (mg/L)', yLabel: 'Concentration (µM)',
  series: [
    { name: 'IAA (175.19)', kind: 'line', x: mgs, y: mgs.map((m) => uM(m, 'IAA')) },
    { name: 'NAA (186.21)', kind: 'line', x: mgs, y: mgs.map((m) => uM(m, 'NAA')) },
    { name: 'Kinetin (215.22)', kind: 'line', x: mgs, y: mgs.map((m) => uM(m, 'Kinetin')), dash: '5 4' },
    { name: 'BAP (225.25)', kind: 'line', x: mgs, y: mgs.map((m) => uM(m, 'BAP')) },
    { name: '', noLegend: true, kind: 'dots', x: [...LADDER, ...LADDER], y: [...LADDER.map((d) => uM(d, 'Kinetin')), ...LADDER.map((d) => uM(d, 'BAP'))], size: 3.4, colour: 'var(--ink)' },
  ],
  xDomain: [0, 2.5], yDomain: [0, 15],
  desc: 'Micromolar concentration against dose in milligrams per litre for four growth regulators. The lines fan out because the molar masses differ by up to 28 per cent; the marked points are the four rungs of the paper’s BAP and kinetin ladders, which are 4.66 per cent apart at every rung.',
  height: 290,
});

// ---- Figure 2: what you would weigh --------------------------------------------------------------
const vols = Array.from({ length: 100 }, (_, i) => 0.01 + i * ((2 - 0.01) / 99)); // litres
const weighMg = (mgL) => vols.map((V) => solveRow({ name: 'x', amount: mgL, unit: 'mg/L', source: 'weigh' }, V).grams * 1000);
const fig2 = chart({
  title: 'Mass to weigh, against the size of the batch', xLabel: 'Medium made (L)', yLabel: 'Mass to weigh (mg)',
  series: [
    { name: 'BAP 2.5 mg/L', kind: 'line', x: vols, y: weighMg(2.5) },
    { name: 'IAA 0.2 mg/L', kind: 'line', x: vols, y: weighMg(0.2) },
    { name: 'NAA 0.1 mg/L', kind: 'line', x: vols, y: weighMg(0.1), dash: '5 4' },
  ],
  xDomain: [0, 2], yDomain: [0, 5],
  hlines: [{ y: 0.1, text: '0.1 mg: a four-figure balance' }],
  vlines: [{ x: 0.01, text: 'one 10 mL tube', dy: 0 }],
  yFmt: (v) => v.toFixed(1),
  desc: 'Mass to weigh against the volume of medium made, for the largest and two smallest doses in the paper. The 0.1 mg readability of a four-figure balance is not reached by the NAA dose until a full litre of medium.',
  height: 290,
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'ladders', figure(fig1, 'Figure 1. Dose in mg/L against concentration in µM, from the media scaler’s own conversion. The marked points are the paper’s two cytokinin ladders: at every rung, kinetin carries 4.66 % more molecules than BAP at the same mg/L.'));
md = inject(md, 'weigh', figure(fig2, 'Figure 2. The mass to weigh for three of the paper’s doses against the batch volume. Below the dashed line a four-figure balance cannot read the amount, which is why these doses are made from stock solutions.'));
fs.writeFileSync(ART, md);

// ---- The numbers quoted in the article -----------------------------------------------------------
for (const [k, f] of Object.entries(FORMULA)) console.log(k, f, 'molar mass', MW[k].toFixed(2), '| 1 mg/L =', uM(1, k).toFixed(2), 'µM | 2 mg/L =', uM(2, k).toFixed(2), 'µM');
console.log('kinetin / BAP molar ratio at equal mg/L:', ((MW.BAP / MW.Kinetin - 1) * 100).toFixed(2), '% more molecules for kinetin');
console.log('IAA / BAP molar ratio at equal mg/L:', (MW.BAP / MW.IAA).toFixed(3));
for (const [name, tot, pct] of CALLUS) console.log('callus:', name, '=', tot.toFixed(2), 'µM total regulator,', pct, '%');
console.log('the two 11.73 µM treatments differ by', Math.abs(CALLUS[1][1] - CALLUS[2][1]).toExponential(2), 'µM and', (CALLUS[2][2] - CALLUS[1][2]).toFixed(1), 'percentage points');
for (const [mgL, name] of [[2, 'BAP'], [0.2, 'IAA'], [0.1, 'NAA']]) {
  const w = solveRow({ name, amount: mgL, unit: 'mg/L', source: 'weigh' }, 0.01);
  const s = solveRow({ name, amount: mgL, unit: 'mg/L', source: 'stock', stock: 1, stockUnit: 'mg/mL' }, 0.01);
  console.log(`${name} ${mgL} mg/L in 10 mL: weigh ${(w.grams * 1e6).toFixed(1)} µg, or ${(s.litres * 1e6).toFixed(1)} µL of a 1 mg/mL stock (1 in ${s.fold})`);
}
console.log('BAP 2 mg/L in 1 L: weigh', (solveRow({ name: 'BAP', amount: 2, unit: 'mg/L', source: 'weigh' }, 1).grams * 1000).toFixed(2), 'mg; stock', (solveRow({ name: 'BAP', amount: 2, unit: 'mg/L', source: 'stock', stock: 1, stockUnit: 'mg/mL' }, 1).litres * 1000).toFixed(1), 'mL');

// Smallest-sample recovery: the smallest n for which every printed percentage is a whole number of explants.
const T1 = [68.40, 63.00, 58.40, 82.00, 89.20], T2 = [52.85, 71.89, 87.77, 71.06, 43.51, 50.38, 60.25, 53.82], T3 = [78.60, 81.60, 88.40];
const smallest = (vals, max = 200000) => { for (let n = 1; n <= max; n++) if (vals.every((v) => Math.abs((v * n) / 100 - Math.round((v * n) / 100)) < 1e-9)) return n; return null; };
for (const [nm, v] of [['callus induction', T1], ['shoot regeneration', T2], ['rooting', T3]]) console.log('smallest whole-count sample size for', nm, '=', smallest(v), 'explants');
const ses = new Set();
for (let a = 0; a <= 10; a++) for (let b = a; b <= 10; b++) for (let c = b; c <= 10; c++) { const m = ((a + b + c) / 3) * 10; ses.add(+(Math.sqrt(((a * 10 - m) ** 2 + (b * 10 - m) ** 2 + (c * 10 - m) ** 2) / 2) / Math.sqrt(3)).toFixed(4)); }
console.log('standard errors reachable from three replicates of ten explants:', [...ses].sort((x, y) => x - y).slice(0, 6).join(', '), '...');
