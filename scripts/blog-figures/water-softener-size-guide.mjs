// Figure for src/blog/guides/water-softener-size.md, from size() in src/lib/everyday/water-softener-size.ts.
// Run: node --experimental-transform-types scripts/blog-figures/water-softener-size-guide.mjs
import fs from 'node:fs';
import { size } from '../../src/lib/everyday/water-softener-size.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/water-softener-size.md', import.meta.url);
const H = []; for (let h = 5; h <= 30; h += 1) H.push(h);
const days = (people, hardness) => size({ people, waterPerPerson: 75, hardness, iron: 0, ironFactor: 5, setting: 'mid', targetDays: 7 }).options.find((o) => o.rating === 40000).days;
const series = [2, 4, 6].map((p) => ({ name: `${p} people`, kind: 'line', x: H, y: H.map((h) => +days(p, h).toFixed(2)) }));
console.log([2, 4, 6].map((p) => [10, 15, 20].map((h) => days(p, h).toFixed(1)).join('/')).join(' | '));
const fig = chart({
  title: 'Days between regenerations, 40,000 grain unit', xLabel: 'Water hardness (grains per gallon)', yLabel: 'Days',
  series, xDomain: [5, 30], yDomain: [0, 20], xTicks: [5, 10, 15, 20, 25, 30], yTicks: [0, 5, 10, 15, 20],
  hlines: [{ y: 7, text: 'about weekly' }], height: 300,
  desc: 'A 40,000 grain softener at the 9 lb setting regenerates less often in softer water and in smaller households.',
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'main', figure(fig, 'size() for a 40,000 grain unit at the standard 9 lb salt setting (32,000 grains per cycle), 75 gallons per person per day and no iron. Doubling the hardness or the people halves the days between regenerations.'));
fs.writeFileSync(ART, md);
