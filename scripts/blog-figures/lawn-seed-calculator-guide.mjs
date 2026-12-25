// Figure for src/blog/guides/lawn-seed-calculator.md, made with the Lawn seed calculator's own maths
// (src/lib/everyday/lawn-seed-calculator.ts: productFor, seedNeeded, GRASSES, LB_1000_TO_KG_100M2, SQFT_PER_M2, bags).
// Run: node scripts/blog-figures/lawn-seed-calculator-guide.mjs   (rewrites the chart inside the guide)
import fs from 'node:fs';
import { productFor, seedNeeded, GRASSES, mid, bags, LB_1000_TO_KG_100M2, SQFT_PER_M2 } from '../../src/lib/everyday/lawn-seed-calculator.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/lawn-seed-calculator.md', import.meta.url);
// Worked example, done the way the page does it in metric (rate box rounded to 2 decimals, maths in lb and sq ft).
const AREA = 150; // m2, our example
const seedKg = (id, over) => { const g = GRASSES.find((x) => x.id === id); const r = +(mid(...(over ? g.r.slice(2) : g.r.slice(0, 2))) * LB_1000_TO_KG_100M2).toFixed(2); return { rate: r, kg: seedNeeded(AREA * SQFT_PER_M2, r / LB_1000_TO_KG_100M2) * 0.45359237 }; };
const rye = seedKg('ryegrass', true), fescue = seedKg('tall-fescue', false);
const fertKg = productFor((AREA * SQFT_PER_M2) / 1000, 0.5 / LB_1000_TO_KG_100M2, 29) * 0.45359237;
console.log(JSON.stringify({ rye, ryeBags: bags(rye.kg, 2.5), fescue, fescueBags: bags(fescue.kg, 2.5), fertKg, fertBags: bags(fertKg, 10) }));

// Product needed per 100 m2 to put down 0.5 kg of nitrogen, for label N from 5 % to 46 %.
const ns = Array.from({ length: 42 }, (_, i) => 5 + i);
const fig = chart({
  title: 'Fertiliser needed for 0.5 kg of nitrogen per 100 m²', xLabel: 'Nitrogen on the label (first N-P-K number, %)', yLabel: 'kg of product per 100 m²',
  series: [{ name: 'Product', kind: 'line', x: ns, y: ns.map((n) => +productFor(1, 0.5, n).toFixed(3)) }],
  xDomain: [5, 46], yDomain: [0, 10], height: 270,
  vlines: [{ x: 10, text: '10-10-10' }, { x: 29, text: '29-0-4' }],
  desc: `The weaker the label, the more you spread: ${productFor(1, 0.5, 10).toFixed(1)} kg of a 10 % product but ${productFor(1, 0.5, 29).toFixed(2)} kg of a 29 % product for the same nitrogen.`,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'npk', figure(fig, 'Product = nitrogen wanted ÷ nitrogen share, worked out with the calculator\'s own productFor(). Halving the nitrogen percentage doubles the weight to spread.'));
  fs.writeFileSync(ART, md);
  console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
