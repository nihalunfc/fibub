// Figure for src/blog/guides/recipe-cost-calculator.md, made with the tool's own maths (src/lib/everyday/recipe-cost-calculator.ts).
// Run: node --experimental-transform-types scripts/blog-figures/recipe-cost-calculator-guide.mjs
import fs from 'node:fs';
import { recipeCost } from '../../src/lib/everyday/recipe-cost-calculator.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/recipe-cost-calculator.md', import.meta.url);
// The guide's example: a tray of 12 brownies.
const ITEMS = [
  { name: 'Dark chocolate', packPrice: 2.4, packSize: 200, packUnit: 'g', used: 200, usedUnit: 'g' },
  { name: 'Butter', packPrice: 3.2, packSize: 250, packUnit: 'g', used: 175, usedUnit: 'g' },
  { name: 'Sugar', packPrice: 1.8, packSize: 1, packUnit: 'kg', used: 250, usedUnit: 'g' },
  { name: 'Eggs', packPrice: 3.6, packSize: 12, packUnit: 'each', used: 3, usedUnit: 'each' },
  { name: 'Flour', packPrice: 2.5, packSize: 1.5, packUnit: 'kg', used: 100, usedUnit: 'g' },
];
const r = recipeCost(ITEMS, 0.8, 12, 150, 0.05);
console.log(r.lines.map((l) => l.cost.toFixed(4)), r.ingredients.toFixed(4), r.batch.toFixed(4), r.perServing.toFixed(4), r.price, r.foodCostPct.toFixed(1));
for (const m of [100, 200]) console.log(m, recipeCost(ITEMS, 0.8, 12, m, 0.05).price);
const X = Array.from({ length: 11 }, (_, i) => 4 + i * 2);
const per = X.map((n) => recipeCost(ITEMS, 0.8, n, 150, 0).perServing);
const price = X.map((n) => recipeCost(ITEMS, 0.8, n, 150, 0.05).price);
console.log(X, per.map((v) => v.toFixed(3)), price);
const fig = chart({
  title: 'Brownie tray cut into more pieces: cost and price per piece', xLabel: 'Pieces from one tray', yLabel: 'Per piece',
  series: [
    { name: 'Price at 150% markup (rounded up to 0.05)', x: X, y: price, kind: 'step-mid' },
    { name: 'Cost per piece', x: X, y: per, dash: '5 4' },
  ],
  xDomain: [4, 24], yDomain: [0, 5], height: 300, yFmt: (v) => v.toFixed(2),
  desc: `Cost per piece falls from ${per[0].toFixed(2)} at 4 pieces to ${per[4].toFixed(2)} at 12 and ${per[10].toFixed(2)} at 24; the price at 150% markup falls from ${price[0].toFixed(2)} to ${price[4].toFixed(2)} and ${price[10].toFixed(2)}.`,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'pieces', figure(fig, 'Cost and price per piece from recipeCost() in src/lib/everyday/recipe-cost-calculator.ts for the brownie batch in this guide (ingredients plus 0.80 packaging), cut into 4 to 24 pieces.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
