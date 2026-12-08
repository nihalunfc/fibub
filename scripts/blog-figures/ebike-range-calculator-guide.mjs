// Figure for src/blog/guides/ebike-range-calculator.md, from src/lib/everyday/ebike-range-calculator.ts.
// Run: node --experimental-transform-types scripts/blog-figures/ebike-range-calculator-guide.mjs
import fs from 'node:fs';
import { ebike } from '../../src/lib/everyday/ebike-range-calculator.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/ebike-range-calculator.md', import.meta.url);
const base = { wh: 500, level: 'tour', kg: 100, terrain: 'rolling', tempC: 20, healthPct: 100, usablePct: 90, cdA: 0.6, crr: 0.008, price: 0.15 };
const T = [-10, -5, 0, 5, 10, 15, 20, 25];
const r = (o) => T.map((tempC) => +ebike({ ...base, tempC, ...o }).km.toFixed(1));
const tour = r({}), eco = r({ level: 'eco' }), turbo = r({ level: 'turbo' });
console.log(tour.join(','), eco.join(','), turbo.join(','));
const fig = chart({
  title: 'E-bike range against temperature (500 Wh)', xLabel: 'Temperature (C)', yLabel: 'Range (km)',
  series: [{ name: 'Eco', kind: 'line', x: T, y: eco }, { name: 'Tour', kind: 'line', x: T, y: tour }, { name: 'Turbo', kind: 'line', x: T, y: turbo }],
  xDomain: [-10, 25], yDomain: [0, 200], height: 280,
  desc: `At 20 C Tour mode gives ${tour[6]} km; at -10 C it gives ${tour[0]} km. Eco gives ${eco[6]} km at 20 C and Turbo ${turbo[6]} km.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'cold', figure(fig, 'From ebike() in the e-bike range calculator: 500 Wh battery, 100 kg total, rolling terrain, 90% of the battery usable. The cold-weather capacity table is a rule of thumb, so treat the left side as a guide, not a measurement.'));
fs.writeFileSync(ART, md); console.log('chart KB', (fig.length / 1024).toFixed(1));
