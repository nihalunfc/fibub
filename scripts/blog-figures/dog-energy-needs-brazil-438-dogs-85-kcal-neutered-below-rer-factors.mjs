// Figures for src/blog/discoveries/dog-energy-needs-brazil-438-dogs-85-kcal-neutered-below-rer-factors.md, made with the
// Pet food calculator's own maths (src/lib/everyday/pet-food-calculator.ts: rer, STAGES, plan).
// Run: node scripts/blog-figures/dog-energy-needs-brazil-438-dogs-85-kcal-neutered-below-rer-factors.mjs
import fs from 'node:fs';
import { rer, STAGES, plan } from '../../src/lib/everyday/pet-food-calculator.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/discoveries/dog-energy-needs-brazil-438-dogs-85-kcal-neutered-below-rer-factors.md', import.meta.url);

// Paper: Marchi et al. (2025), Animals 15(15): 2226, doi:10.3390/ani15152226 (CC BY 4.0). Mean energy factors, kcal per kg^0.75
// per day, for dogs whose weight stayed within 5 % over 30 days; group sizes where the paper gives them.
const G = {
  neutered: [353, 84.98], intact: [85, 95.68],
  bcs45: [221, 97.64], bcs67: [136, 80.87], bcs89: [81, 68.58],
  female: [null, 85.21], male: [null, 89.58],
};
const N = 438;
const K = 70; // the tool's RER constant: RER = 70 x kg^0.75
const stage = Object.fromEntries(STAGES.dog);
console.log('tool dog factors x 70:', STAGES.dog.map(([s, f]) => `${s} ${f} -> ${(f * K).toFixed(0)}`).join('; '));
for (const [k, [n, m]] of Object.entries(G)) console.log(k, n ?? '', m, '-> implied factor on RER', (m / K).toFixed(3));
const over = (f, m) => ((f * K) / m - 1) * 100;
console.log('tool neutered 1.6 over paper neutered', over(1.6, 84.98).toFixed(1), '%; intact 1.8 over paper intact', over(1.8, 95.68).toFixed(1), '%; intact 1.8 over BCS 4-5 intact 103.42', over(1.8, 103.42).toFixed(1), '%');
console.log('tool inactive 1.4 over paper neutered', over(1.4, 84.98).toFixed(1), '%; weight-loss 1.0 vs obese 68.58', over(1.0, 68.58).toFixed(1), '%');
console.log('NRC 95 over paper neutered', ((95 / 84.98 - 1) * 100).toFixed(1), '%; NRC 130 over paper intact', ((130 / 95.68 - 1) * 100).toFixed(1), '%');
// Three ways to the overall mean: weighted by neuter status, by body condition, and by sex under each of the paper's two sex counts.
const w = (p) => p.reduce((s, [n, m]) => s + n * m, 0) / p.reduce((s, [n]) => s + n, 0);
const byNeuter = w([G.neutered, G.intact]), byBcs = w([G.bcs45, G.bcs67, G.bcs89]);
const sexA = w([[253, G.male[1]], [185, G.female[1]]]), sexB = w([[253, G.female[1]], [185, G.male[1]]]);
console.log('overall mean: by neuter', byNeuter.toFixed(3), 'by BCS', byBcs.toFixed(3), '| by sex, abstract (253 males)', sexA.toFixed(3), ', results (253 females)', sexB.toFixed(3));
console.log('differences from by-neuter: BCS', (byBcs - byNeuter).toFixed(3), 'abstract sex', (sexA - byNeuter).toFixed(3), 'results sex', (sexB - byNeuter).toFixed(3));
console.log('shares', (353 / N * 100).toFixed(1), (221 / N * 100).toFixed(1), (136 / N * 100).toFixed(1), (81 / N * 100).toFixed(1), '| 47.12 % of 438 =', (0.4712 * N).toFixed(2), 'dogs; 206 and 207 dogs are', (206 / N * 100).toFixed(2), (207 / N * 100).toFixed(2), '%');
// Worked example: a 15 kg neutered adult dog, food 3600 kcal/kg, 2 meals, 10 % treats.
const ex = plan(15, 1.6, 3600, 'kg', 2, 10), exP = plan(15, 84.98 / K, 3600, 'kg', 2, 10);
console.log('15 kg: RER', ex.rer.toFixed(1), 'tool DER', ex.der.toFixed(1), 'food g', ex.amount.toFixed(1), '| paper-neutered DER', exP.der.toFixed(1), 'food g', exP.amount.toFixed(1), '| factor', (84.98 / K).toFixed(2), 'gives DER', plan(15, 1.21, 3600, 'kg', 2, 10).der.toFixed(1), 'food', plan(15, 1.21, 3600, 'kg', 2, 10).amount.toFixed(1));

// Figure 1: kcal per kg^0.75 by group (paper) against the tool's life-stage factors x 70.
const labels = ['Neutered', 'Intact', 'BCS 4-5', 'BCS 6-7', 'BCS 8-9'];
const vals = [G.neutered[1], G.intact[1], G.bcs45[1], G.bcs67[1], G.bcs89[1]];
const fig1 = chart({
  title: 'Energy eaten at stable weight, 438 dogs, against the tool\'s factors',
  xLabel: 'Group in the paper', yLabel: 'kcal per kg^0.75 per day',
  series: [{ name: 'Paper', kind: 'dots', x: [1, 2, 3, 4, 5], y: vals, size: 5 }],
  xDomain: [0.5, 5.5], yDomain: [60, 135], xTicks: [1, 2, 3, 4, 5], xFmt: (t) => labels[t - 1], yTicks: [60, 70, 80, 90, 100, 110, 120, 130],
  hlines: [{ y: 1.8 * K, text: 'Intact adult 1.8 = 126' }, { y: 1.6 * K, text: 'Neutered adult 1.6 = 112' }, { y: 1.4 * K, text: 'Inactive 1.4 = 98' }, { y: 1.0 * K, text: 'Weight loss 1.0 = 70' }],
  desc: 'Mean energy intakes per kg^0.75 for neutered, intact and three body-condition groups of dogs, all below the tool\'s neutered-adult factor of 112 and its inactive factor of 98, the ideal-condition group only just.',
});
const kg = Array.from({ length: 50 }, (_, i) => 1 + i);
const fig2 = chart({
  title: 'Daily energy for a dog by weight',
  xLabel: 'Body weight (kg)', yLabel: 'kcal per day',
  series: [
    { name: 'Tool, neutered adult (1.6)', kind: 'line', x: kg, y: kg.map((k) => +plan(k, 1.6, 3600, 'kg', 2, 0).der.toFixed(1)) },
    { name: 'Paper, neutered mean (84.98)', kind: 'line', x: kg, y: kg.map((k) => +(84.98 * Math.pow(k, 0.75)).toFixed(1)), dash: '6 4' },
    { name: 'Paper, BCS 8-9 (68.58)', kind: 'line', x: kg, y: kg.map((k) => +(68.58 * Math.pow(k, 0.75)).toFixed(1)), dash: '2 3' },
  ],
  xDomain: [0, 50], yDomain: [0, 2000], xTicks: [0, 10, 20, 30, 40, 50], yTicks: [0, 500, 1000, 1500, 2000],
  desc: 'Daily energy against body weight from the tool\'s neutered-adult setting and from the paper\'s neutered and obese means. The tool\'s line runs 32 percent above the paper\'s neutered mean at every weight.',
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'groups', figure(fig1, 'Figure 1. The paper\'s mean energy factors (dots) against the Pet food calculator\'s dog life-stage factors, each times the RER constant 70 (dashed lines). Every group ate less than the tool\'s neutered-adult setting.'));
md = inject(md, 'weights', figure(fig2, 'Figure 2. Daily energy by body weight from the Pet food calculator\'s maths (neutered adult, factor 1.6) and from the paper\'s neutered and body-condition 8 to 9 means. Same 0.75 power, different constant, so the gap is a fixed 32 % at every weight.'));
fs.writeFileSync(ART, md);
