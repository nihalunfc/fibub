// Figure for src/blog/guides/pool-calculator.md, made with the Pool calculator's own maths
// (src/lib/everyday/pool-calculator.ts: poolArea, poolLitres, chlorineDose, bicarbG, phSteps, PRODUCTS).
// Run: node scripts/blog-figures/pool-calculator-guide.mjs
import fs from 'node:fs';
import { poolArea, poolLitres, chlorineDose, bicarbG, phSteps, PRODUCTS, GAL_L, OZ_G } from '../../src/lib/everyday/pool-calculator.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/pool-calculator.md', import.meta.url);
// Our worked example: an oval pool 8 m x 4 m, 1.0 m to 1.6 m deep (metric units in the tool).
const L = poolLitres(poolArea('oval', 8, 4), 1.0, 1.6);
const phDose = +(12 * OZ_G).toFixed(1); // the tool's default 12 oz label dose, as converted when you switch to metric
const perStep = (L / (10000 * GAL_L)) * phDose;
console.log(JSON.stringify({ litres: L, gallons: L / GAL_L, dichlor: chlorineDose(L, 1.5, 56, false).g, liquid10: chlorineDose(L, 1.5, 10, true).ml, bicarb: bicarbG(L, 30), steps: phSteps(7.4 - 7.8), phDose, perStep }));
// Chart: product needed for +1 ppm of free chlorine in 10,000 US gallons, for each product the tool offers.
const L10k = 10000 * GAL_L;
const amt = PRODUCTS.map((p) => { const d = chlorineDose(L10k, 1, p.pct, p.liquid); return p.liquid ? d.ml : d.g; });
console.log(PRODUCTS.map((p, i) => `${p.id} ${amt[i].toFixed(1)}`).join(', '));
const short = ['Liquid 10%', 'Liquid 12.5%', 'Cal-hypo 65%', 'Dichlor 56%', 'Trichlor 90%'];
const svg = chart({
  title: 'Raising free chlorine 1 ppm in 10,000 US gallons', xLabel: 'Product', yLabel: 'mL (liquids) or g (solids)',
  series: [{ name: 'Amount', kind: 'dots', x: amt.map((_, i) => i + 1), y: amt.map((v) => +v.toFixed(1)), size: 5 }],
  xTicks: [1, 2, 3, 4, 5], xFmt: (t) => short[t - 1] ?? '', xDomain: [0.5, 5.5], yDomain: [0, 420],
  desc: `For 1 ppm in 10,000 gallons: ${short.map((s, i) => `${s} ${Math.round(amt[i])}`).join(', ')} (mL for liquids, g for solids).`, height: 270,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'products', figure(svg, 'How much of each product the calculator gives to raise free chlorine by 1 ppm in 10,000 US gallons (37,854 litres): millilitres for liquid chlorine, grams for granules and tablets. Worked out with chlorineDose() from the tool; real products vary, so follow the label.'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (svg.length / 1024).toFixed(1) + ' KB');
