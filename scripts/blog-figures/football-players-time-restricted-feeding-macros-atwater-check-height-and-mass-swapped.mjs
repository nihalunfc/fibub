// Figures and numbers for src/blog/discoveries/football-players-time-restricted-feeding-macros-atwater-check-height-and-mass-swapped.md,
// made with the Macro calculator's own maths (src/lib/health/macros.ts: macros, KCAL).
// Run: node scripts/blog-figures/football-players-time-restricted-feeding-macros-atwater-check-height-and-mass-swapped.mjs
import fs from 'node:fs';
import { chart, figure, inject } from './svg.mjs';
import { macros, KCAL } from '../../src/lib/health/macros.ts';
const ART = new URL('../../src/blog/discoveries/football-players-time-restricted-feeding-macros-atwater-check-height-and-mass-swapped.md', import.meta.url);

// Paper: Ghazzawi et al. (2026), Front. Sports Act. Living 7: 1657828, doi:10.3389/fspor.2025.1657828 (CC BY 4.0).
// Table 2, 7-day food records, 15 + 15 male players. E kcal, Ek kcal/kg, P g, Pk g/kg, C g, Ck g/kg, F g, Fk g/kg, % energy p/c/f.
const G = [
  { id: 'TRF before', E: 2502, Ek: 33, P: 132, Pk: 1.73, C: 307, Ck: 4.02, F: 91, Fk: 1.19, pp: 21, pc: 48, pf: 31 },
  { id: 'TRF after', E: 2735, Ek: 36, P: 132, Pk: 1.73, C: 326, Ck: 4.27, F: 109, Fk: 1.43, pp: 19, pc: 48, pf: 33 },
  { id: 'Control before', E: 2890, Ek: 38, P: 169, Pk: 1.84, C: 350, Ck: 4.58, F: 98, Fk: 1.29, pp: 22, pc: 48, pf: 30 },
  { id: 'Control after', E: 3240, Ek: 42, P: 141, Pk: 1.71, C: 392, Ck: 5.13, F: 131, Fk: 1.72, pp: 17, pc: 48, pf: 35 },
];
// Table 1: "Weight (kg)" 176.6 (SD 4.5) and 177.3 (4.7); "Height (cm)" 73.5 (6.9) and 72.9 (7.3).
const f = (v, d = 1) => v.toFixed(d);
const masses = [];
for (const g of G) {
  const atw = KCAL.p * g.P + KCAL.c * g.C + KCAL.f * g.F;
  const sh = [KCAL.p * g.P, KCAL.c * g.C, KCAL.f * g.F].map((k) => k / g.E * 100), shA = [KCAL.p * g.P, KCAL.c * g.C, KCAL.f * g.F].map((k) => k / atw * 100);
  const m = [g.E / g.Ek, g.P / g.Pk, g.C / g.Ck, g.F / g.Fk]; masses.push(m);
  console.log(`${g.id}: Atwater ${atw} kcal vs printed ${g.E} (${f((atw / g.E - 1) * 100)} %); shares of printed energy p/c/f ${sh.map((x) => f(x)).join('/')} ; of Atwater ${shA.map((x) => f(x)).join('/')} ; printed ${g.pp}/${g.pc}/${g.pf}`);
  console.log(`   implied body mass from E, P, C, F ratios: ${m.map((x) => f(x)).join(', ')} kg`);
  // Macro calculator: same energy, protein grams (as weight x g/kg) and fat share -> carbohydrate
  const r = macros({ kcal: g.E, weightKg: g.P / g.Pk, proteinPerKg: g.Pk, fatPct: g.pf, meals: 3, snacks: 0, snackPct: 10 });
  console.log(`   tool with E, protein ${g.P} g and fat ${g.pf} %: fat ${f(r.total.f)} g (printed ${g.F}), carbs ${f(r.total.c)} g (printed ${g.C}), carb share ${f(r.carbPct)} %`);
}
for (const kg of [76.1, 76.4, 77.1]) console.log('control protein g/kg at', kg, 'kg:', f(169 / kg, 2), f(141 / kg, 2));
console.log('abstract TRF protein 2.21 g/kg with 132 g implies', f(132 / 2.21), 'kg; 1.84 implies', f(132 / 1.84), 'kg');
const all = masses.flat(); console.log('implied mass range', f(Math.min(...all)), 'to', f(Math.max(...all)), 'mean', f(all.reduce((a, b) => a + b) / all.length));
console.log('BMI if 73.5 kg and 176.6 cm:', f(73.5 / 1.766 ** 2), '; if 176.6 kg and 73.5 cm:', f(176.6 / 0.735 ** 2, 0));
// The prescription in Table 2: 45 kcal/kg, protein 1.6-1.8 g/kg, fat 25-35 %, carbohydrate 6-8 g/kg. Does it close?
for (const kg of [73.5, 76]) for (const [pk, fp] of [[1.6, 25], [1.7, 30], [1.8, 35]]) {
  const r = macros({ kcal: 45 * kg, weightKg: kg, proteinPerKg: pk, fatPct: fp, meals: 4, snacks: 1, snackPct: 10 });
  console.log(`prescription ${kg} kg: ${f(45 * kg, 0)} kcal, protein ${pk} g/kg, fat ${fp} % -> carbs ${f(r.total.c, 0)} g = ${f(r.total.c / kg, 2)} g/kg; p ${f(r.total.p, 0)} f ${f(r.total.f, 0)}`);
}
// Carbohydrate the tool returns for the observed energy, at the paper's 1.7 g/kg and 30 % fat (73.5 kg).
for (const g of G) { const r = macros({ kcal: g.E, weightKg: 73.5, proteinPerKg: 1.7, fatPct: 30, meals: 3, snacks: 0, snackPct: 10 }); console.log(`${g.id}: at 73.5 kg, 1.7 g/kg, 30 % fat -> carbs ${f(r.total.c / 73.5, 2)} g/kg`); }
// Energy needed for 6 g/kg carbs at 73.5 kg with 1.7 g/kg protein and 30 % fat: E = 4(P + C) / 0.7
const need = (ck, kg = 73.5) => 4 * (1.7 + ck) * kg / 0.7;
console.log('energy for 5 / 6 / 7 g/kg carbs at 73.5 kg:', [5, 6, 7].map((c) => f(need(c), 0)).join(', '), 'kcal =', [5, 6, 7].map((c) => f(need(c) / 73.5, 1)).join(', '), 'kcal/kg');
// Check-it-yourself rows (tool rounds grams to whole numbers).
const ciy = macros({ kcal: 2502, weightKg: 76.3, proteinPerKg: 1.73, fatPct: 31, meals: 3, snacks: 0, snackPct: 10 });
console.log('CIY TRF before:', Math.round(ciy.total.p), Math.round(ciy.total.f), Math.round(ciy.total.c), 'shares', Math.round(ciy.proteinPct), Math.round(ciy.fatPct), Math.round(ciy.carbPct));
const ciy2 = macros({ kcal: 3308, weightKg: 73.5, proteinPerKg: 1.7, fatPct: 30, meals: 3, snacks: 0, snackPct: 10 });
console.log('CIY 45 kcal/kg:', Math.round(ciy2.total.p), Math.round(ciy2.total.f), Math.round(ciy2.total.c), f(ciy2.total.c / 73.5, 2));

// Figure: body mass implied by each printed ratio, against the Table 1 labels.
const fig1 = chart({
  title: 'Body mass implied by each intake ratio in Table 2',
  xLabel: 'Group and time', yLabel: 'Implied body mass (kg)',
  series: ['Energy', 'Protein', 'Carbohydrate', 'Fat'].map((name, j) => ({ name, kind: 'dots', x: G.map((_, i) => i + 1 + (j - 1.5) * 0.08), y: masses.map((m) => +m[j].toFixed(2)), size: 4 })),
  xDomain: [0.5, 4.5], yDomain: [60, 100], xTicks: [1, 2, 3, 4], yTicks: [60, 70, 80, 90, 100],
  xFmt: (v) => ['', 'TRF before', 'TRF after', 'Control before', 'Control after'][v],
  hlines: [{ y: 73.5, text: 'Table 1 "height" 73.5' }],
  desc: 'Fourteen of the 16 printed intake pairs, grams per day divided by grams per kilogram, imply a body mass of 75.8 to 77.1 kg, close to the 73.5 printed as height in Table 1 and nowhere near the 176.6 kg printed as weight. The control group protein pairs stand out at 91.8 and 82.5 kg.',
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'mass', figure(fig1, 'Figure 1. Dividing each daily intake by the same intake per kilogram gives the body mass behind it. Fourteen of the 16 pairs land at 75.8 to 77.1 kg, near the 73.5 printed as "height" in Table 1 and far from the 176.6 printed as "weight" (off the top of the chart). The two odd points are the control group\'s protein.'));
fs.writeFileSync(ART, md);
console.log('figure bytes', fig1.length);
