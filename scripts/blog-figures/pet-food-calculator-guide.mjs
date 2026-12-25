// Figure for src/blog/guides/pet-food-calculator.md, made with the Pet food calculator's own maths
// (src/lib/everyday/pet-food-calculator.ts: rer, STAGES, plan). Run: node scripts/blog-figures/pet-food-calculator-guide.mjs
import fs from 'node:fs';
import { rer, STAGES, plan } from '../../src/lib/everyday/pet-food-calculator.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/pet-food-calculator.md', import.meta.url);
// Our worked example: an 11 lb intact adult cat (factor 1.4), dry food 400 kcal per cup, 3 meals, 5% treats.
const kg = 11 * 0.45359237;
const ex = plan(kg, STAGES.cat.find(([l]) => l === 'Intact adult')[1], 400, 'cup', 3, 5);
const exKg = plan(kg, 1.4, 3900, 'kg', 3, 5);
console.log(JSON.stringify({ kg, ex, gramsIf3900: exKg.amount, double: rer(2 * kg) / rer(kg) }));
// Chart: daily energy for a neutered adult dog (factor 1.6) by body weight, and the same energy per kg of body weight.
const w = Array.from({ length: 50 }, (_, i) => i + 1);
const day = w.map((x) => +(rer(x) * 1.6).toFixed(1));
const svg = chart({
  title: 'Neutered adult dog: daily energy by body weight', xLabel: 'Body weight (kg)', yLabel: 'kcal a day',
  series: [
    { name: '70 × kg^0.75 × 1.6', kind: 'line', x: w, y: day },
    { name: 'If it grew in proportion to weight', kind: 'line', dash: '5 4', x: w, y: w.map((x) => +(day[9] / 10 * x).toFixed(1)) },
  ],
  xDomain: [1, 50], yDomain: [0, 3200],
  desc: `A 10 kg dog gets ${day[9]} kcal, a 20 kg dog ${day[19]} kcal and a 40 kg dog ${day[39]} kcal a day: doubling the weight raises energy by about 68%, not 100%.`, height: 280,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'weight', figure(svg, 'Daily energy for a neutered adult dog (factor 1.6) from 1 to 50 kg, worked out with rer() from the tool, against a straight line that scales the 10 kg figure in proportion to weight. Bigger dogs need fewer calories per kilogram. A starting point, not a feeding plan; ask your vet.'));
fs.writeFileSync(ART, md);
console.log(day[0], day[4], day[9], day[19], day[39], (day[0]).toFixed(0), (day[49] / 50).toFixed(1));
console.log('Chart written:', (svg.length / 1024).toFixed(1) + ' KB');
