// Figure for src/blog/guides/backpack-weight.md, from src/lib/everyday/backpack-weight.ts.
// Run: node --experimental-transform-types scripts/blog-figures/backpack-weight-guide.mjs
import fs from 'node:fs';
import { pack } from '../../src/lib/everyday/backpack-weight.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/backpack-weight.md', import.meta.url);
const B = [20, 30, 40, 50, 60, 70, 80, 90];
const lim = (pct) => B.map((kg) => +pack({ bodyKg: kg, baseKg: 1, foodKg: 0, waterL: 0, fuelKg: 0, lo: pct, hi: pct }).hiKg.toFixed(2));
const a = lim(10), b = lim(15), c = lim(20);
console.log(a.join(','), b.join(','), c.join(','));
const fig = chart({
  title: 'Pack weight at 10, 15 and 20% of body weight', xLabel: 'Body weight (kg)', yLabel: 'Pack weight (kg)',
  series: [{ name: '10%', kind: 'line', x: B, y: a }, { name: '15%', kind: 'line', x: B, y: b }, { name: '20%', kind: 'line', x: B, y: c }],
  xDomain: [20, 90], yDomain: [0, 20], height: 280,
  desc: `At 30 kg body weight the limits are ${a[1]}, ${b[1]} and ${c[1]} kg; at 70 kg they are ${a[5]}, ${b[5]} and ${c[5]} kg.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'limits', figure(fig, 'From pack() in the backpack weight tool: limit = body weight x percent. The lines are straight, so each extra 10 kg of body adds 1, 1.5 or 2 kg to the limit. 10 to 15% is the school bag guidance; 10 to 20% is the hiking range.'));
fs.writeFileSync(ART, md); console.log('chart KB', (fig.length / 1024).toFixed(1));
