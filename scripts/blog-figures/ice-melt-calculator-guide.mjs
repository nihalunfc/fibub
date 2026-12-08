// Figure for src/blog/guides/ice-melt-calculator.md, from src/lib/everyday/ice-melt-calculator.ts.
// Run: node --experimental-transform-types scripts/blog-figures/ice-melt-calculator-guide.mjs
import fs from 'node:fs';
import { saltRate, PRODUCTS } from '../../src/lib/everyday/ice-melt-calculator.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/ice-melt-calculator.md', import.meta.url);
const T = Array.from({ length: 10 }, (_, i) => i * 5 - 5); // -5 .. 40 F
const line = (ice, f) => T.map((t) => +(saltRate(t, ice) * f).toFixed(2));
const snow = line(false, 1), ice = line(true, 1), ca = line(true, PRODUCTS.cacl2.factor);
console.log(snow, ice, ca);
const fig = chart({
  title: 'Salt per 1,000 sq ft by pavement temperature', xLabel: 'Pavement temperature (F)', yLabel: 'Pounds per 1,000 sq ft',
  series: [{ name: 'Rock salt, ice', kind: 'line', x: T, y: ice }, { name: 'Rock salt, snow', kind: 'line', x: T, y: snow }, { name: 'Calcium chloride, ice', kind: 'line', x: T, y: ca }],
  xDomain: [-5, 40], yDomain: [0, 5], height: 280,
  desc: `Rock salt for snow rises from ${snow[9]} lb at 40 F to ${snow[0]} lb at -5 F; for ice ${ice[9]} to ${ice[0]} lb.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'rate', figure(fig, 'Pounds per 1,000 sq ft from saltRate() in the ice melt calculator. The need rises about sixfold between a mild 35 F and a bitter -5 F, and below 15 F rock salt stops working at all, so the right-hand part of the curve is where product choice matters.'));
fs.writeFileSync(ART, md); console.log('chart KB', (fig.length / 1024).toFixed(1));
