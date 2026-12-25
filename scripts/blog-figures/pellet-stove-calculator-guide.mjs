// Figure for src/blog/guides/pellet-stove-calculator.md, from src/lib/everyday/pellet-stove-calculator.ts.
// Run: node --experimental-transform-types scripts/blog-figures/pellet-stove-calculator-guide.mjs
import fs from 'node:fs';
import { seasonHeat, pellets } from '../../src/lib/everyday/pellet-stove-calculator.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/pellet-stove-calculator.md', import.meta.url);
const DD = [2000, 3000, 4000, 5000, 6000, 7000, 8000];
const bags = (load, dd) => +pellets(seasonHeat(1200, load, 60, dd, 70), 40, 8000, 0.75, 0).bags.toFixed(0);
console.log(bags(15, 5000), bags(25, 5000), bags(35, 5000));
const ex = seasonHeat(2000, 30, 65, 6000, 50); console.log((ex / 1e6).toFixed(1), pellets(ex, 40, 8000, 0.8, 0).bags.toFixed(1), pellets(ex, 40, 8000, 0.7, 0).bags.toFixed(1));
const fig = chart({
  title: 'Bags a winter for 1,200 sq ft, stove covering 70%', xLabel: 'Heating degree days a year (°F-days)', yLabel: '40 lb bags a winter',
  series: [{ name: 'Tight (15)', kind: 'line', x: DD, y: DD.map((d) => bags(15, d)), dash: '5 4' }, { name: 'Average (25)', kind: 'line', x: DD, y: DD.map((d) => bags(25, d)) }, { name: 'Draughty (35)', kind: 'line', x: DD, y: DD.map((d) => bags(35, d)) }],
  xDomain: [2000, 8000], yDomain: [0, 450], height: 290,
  desc: `Bags rise in a straight line with degree days. At 5,000 degree days a tight house needs ${bags(15, 5000)} bags, an average one ${bags(25, 5000)} and a draughty one ${bags(35, 5000)}.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'bags', figure(fig, 'Bags from seasonHeat() and pellets() in src/lib/everyday/pellet-stove-calculator.ts: 1,200 sq ft, 60 °F coldest-day difference, the stove supplying 70% of the heat, 40 lb bags at 8,000 BTU per lb and 75% efficiency. The number in brackets is BTU per hour per sq ft on the coldest day.'));
fs.writeFileSync(ART, md); console.log('chart KB', (fig.length / 1024).toFixed(1));
