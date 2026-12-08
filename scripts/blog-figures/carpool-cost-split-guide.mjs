// Figure for src/blog/guides/carpool-cost-split.md, made with the tool's own maths (src/lib/everyday/carpool-cost-split.ts).
// Run: node --experimental-transform-types scripts/blog-figures/carpool-cost-split-guide.mjs
import fs from 'node:fs';
import { energyPerUnit, splitCost } from '../../src/lib/everyday/carpool-cost-split.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/carpool-cost-split.md', import.meta.url);
const per = energyPerUnit('l100', 7, 1.8);
const base = { dist: 30, perUnit: per, tolls: 3, parking: 5 };
const bd = splitCost({ ...base, riders: [null, 10], byDistance: true });
console.log(per, splitCost({ ...base, riders: [null, null] }).driver, bd.driver, bd.riders);
const X = Array.from({ length: 7 }, (_, i) => i * 5);
const rb = X.map((d) => +splitCost({ ...base, riders: [null, d], byDistance: true }).riders[1].toFixed(2));
const dr = X.map((d) => +splitCost({ ...base, riders: [null, d], byDistance: true }).driver.toFixed(2));
const eq = +splitCost({ ...base, riders: [null, null] }).driver.toFixed(2);
const fig = chart({
  title: 'What the third person pays (30 km trip)', xLabel: 'How far the third person rides (km)', yLabel: 'Share of the trip',
  series: [{ name: 'Rider B, by distance', kind: 'line', x: X, y: rb }, { name: 'Driver, by distance', kind: 'line', x: X, y: dr, dash: '5 4' }, { name: 'Equal split (each)', kind: 'line', x: [0, 30], y: [eq, eq], colour: 'var(--muted)', dash: '2 3' }],
  xDomain: [0, 30], yDomain: [0, 6], height: 300,
  desc: 'The third rider pays 2.67 with no distance (just a third of tolls and parking) rising to the equal share of 3.93 at 30 km. At 10 km the rider pays 3.09 and the driver 4.35.',
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'share', figure(fig, 'splitCost() in src/lib/everyday/carpool-cost-split.ts for a 30 km trip, 7 L/100 km at 1.80, tolls 3 and parking 5 (total 11.78) with the driver and one rider on the whole trip. As the third person rides further, their share rises to the equal split of 3.93 and the others pay less.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
