// Figure for src/blog/guides/rent-split-calculator.md, from src/lib/everyday/rent-split-calculator.ts.
// Run: node --experimental-transform-types scripts/blog-figures/rent-split-calculator-guide.mjs
import fs from 'node:fs';
import { split } from '../../src/lib/everyday/rent-split-calculator.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/rent-split-calculator.md', import.meta.url);
const people = [{ name: 'Alex', size: 200, bath: true, parking: false, use: 1 }, { name: 'Sam', size: 150, bath: false, parking: false, use: 1 }, { name: 'Jo', size: 120, bath: false, parking: true, use: 1 }];
const X = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100];
const at = (c, k) => split({ rent: 2400, utilities: 150, commonPct: c, bathPct: 10, parkingFee: 100, utilBy: 'even', people }).rows[k].rent;
const a = X.map((c) => at(c, 0)), s = X.map((c) => at(c, 1)), j = X.map((c) => at(c, 2));
console.log(a.join(','), s.join(','), j.join(','));
const fig = chart({
  title: 'Monthly rent as the shared-space share grows', xLabel: 'Shared space, % of the rent', yLabel: 'Rent per person',
  series: [
    { name: 'Alex (200, bath)', kind: 'line', x: X, y: a }, { name: 'Sam (150)', kind: 'line', x: X, y: s }, { name: 'Jo (120, parking)', kind: 'line', x: X, y: j },
  ],
  xDomain: [0, 100], yDomain: [500, 1100], xFmt: (t) => t + '%', height: 290,
  desc: `Alex pays ${a[0]} when everything is split by room size and ${a[10]} when it is all shared space; Sam goes from ${s[0]} to ${s[10]}; Jo from ${j[0]} to ${j[10]}.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'common', figure(fig, 'From split() in the rent split calculator: 2,400 rent, a 100 parking fee for Jo, and a bath worth 10% extra. At 100% shared space the room sizes stop mattering, so Alex and Sam pay the same 766.67 and Jo pays 866.66, the same share plus the 100 parking fee.'));
fs.writeFileSync(ART, md); console.log('chart KB', (fig.length / 1024).toFixed(1));
