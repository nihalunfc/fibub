// Figure for src/blog/guides/watts-to-lumens.md. Imports the tool's own maths (src/lib/everyday/watts-to-lumens.ts).
// Run: node --experimental-transform-types scripts/blog-figures/watts-to-lumens-guide.mjs   (rewrites the chart inside the guide)
import fs from 'node:fs';
import { chart, figure, inject } from './svg.mjs';
import * as L from '../../src/lib/everyday/watts-to-lumens.ts';
const ART = new URL('../../src/blog/guides/watts-to-lumens.md', import.meta.url);
const hrs = Array.from({ length: 25 }, (_, i) => i / 2 + 0.5).filter((h) => h <= 12);
const lm = 800, price = 0.15;
const ser = (t) => hrs.map((h) => L.yearlyCost(L.wattsForLumens(t, lm), h, price));
for (const h of [1, 3, 8]) console.log(h, 'h:', ['incandescent', 'halogen', 'cfl', 'led'].map((t) => L.yearlyCost(L.wattsForLumens(t, lm), h, price).toFixed(2)).join(' / '));
const svg = chart({
  title: 'A year of one 800 lumen bulb', xLabel: 'Hours on per day', yLabel: 'Cost a year (at 0.15 per kWh)',
  series: [
    { name: 'Incandescent', kind: 'line', x: hrs, y: ser('incandescent') }, { name: 'Halogen', kind: 'line', x: hrs, y: ser('halogen'), dash: '5 4' },
    { name: 'CFL', kind: 'line', x: hrs, y: ser('cfl'), colour: 'var(--ink)' }, { name: 'LED', kind: 'line', x: hrs, y: ser('led'), colour: 'var(--muted)' },
  ],
  xDomain: [0, 12], yDomain: [0, 40], xTicks: [0, 2, 4, 6, 8, 10, 12], yTicks: [0, 10, 20, 30, 40],
  desc: 'Yearly running cost of a bulb giving 800 lumens against hours on per day, for incandescent, halogen, CFL and LED at 0.15 per kWh.', height: 280,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'watts-to-lumens', figure(svg, 'Yearly running cost of one 800 lumen bulb (60 W incandescent, 47 W halogen, 13.3 W CFL, 8.9 W LED), from the tool\'s own watts and cost functions at 0.15 per kWh. The gap grows with every hour the light is on.'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (svg.length / 1024).toFixed(1) + ' KB');
