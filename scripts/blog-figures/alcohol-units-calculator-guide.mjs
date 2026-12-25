// Figure for src/blog/guides/alcohol-units-calculator.md. The maths lives only inside
// src/tools/alcohol-units-calculator/Tool.astro (calc()), so its lines are copied here: pure mL = mL x ABV/100 x number;
// g = pure x 0.789; units = pure / 10; US = g / 14; Canada = pure / 17.05; kcal = g x 7; per-drink units = mL x ABV / 1000.
// Run: node scripts/blog-figures/alcohol-units-calculator-guide.mjs   (rewrites the chart inside the guide)
import fs from 'node:fs';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/alcohol-units-calculator.md', import.meta.url);
// --- copied from calc() in src/tools/alcohol-units-calculator/Tool.astro ---
const totals = (rows) => {
  const pure = rows.reduce((s, r) => s + r.ml * (r.abv / 100) * r.q, 0); // mL pure ethanol
  const g = pure * 0.789, units = pure / 10, us = g / 14, ca = pure / 17.05;
  return { pure, g, units, us, ca, kcal: g * 7 };
};
const perDrink = (ml, abv) => (ml * abv) / 1000;
// --- end of copy ---
const week = totals([{ ml: 250, abv: 13.5, q: 2 }, { ml: 330, abv: 5, q: 3 }, { ml: 30, abv: 40, q: 2 }]);
console.log(JSON.stringify(Object.fromEntries(Object.entries(week).map(([k, v]) => [k, +v.toFixed(2)]))));
const abv = Array.from({ length: 31 }, (_, i) => 3 + i * 0.5); // 3 % to 18 %
const pours = [['Pint, 568 mL', 568], ['Large glass, 250 mL', 250], ['Can, 330 mL', 330], ['Wine glass, 175 mL', 175]];
const svg = chart({
  title: 'UK units in one drink', xLabel: 'Strength (ABV %)', yLabel: 'UK units per drink',
  series: pours.map(([name, ml], i) => ({ name, kind: 'line', x: abv, y: abv.map((a) => +perDrink(ml, a).toFixed(3)), dash: i > 1 ? '5 4' : undefined })),
  xDomain: [3, 18], yDomain: [0, 6],
  desc: 'Units rise in a straight line with strength; a 568 mL pint of 5 % beer is 2.84 units and a 250 mL glass of 14 % wine is 3.5 units.', height: 280,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'pours', figure(svg, 'Units = volume (mL) x ABV / 1,000, the formula copied from the tool, for four pour sizes from 3 % to 18 % ABV. An estimate for comparing drinks, not medical advice.'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (svg.length / 1024).toFixed(1) + ' KB');
