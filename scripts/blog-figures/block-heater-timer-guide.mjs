// Figure for src/blog/guides/block-heater-timer.md, from src/lib/everyday/block-heater-timer.ts.
// Run: node --experimental-transform-types scripts/blog-figures/block-heater-timer-guide.mjs
import fs from 'node:fs';
import { heater } from '../../src/lib/everyday/block-heater-timer.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/block-heater-timer.md', import.meta.url);
const H = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
const kwh = (w) => H.map((h) => +heater({ tempC: -22, leave: 450, watts: w, price: 0.15, coldBelowC: -15, veryColdBelowC: -25, hours: h, hoursVery: h, overnightHours: 10, coldDays: 40 }).kwh.toFixed(2));
const s = [400, 600, 1000].map(kwh);
console.log(s.map((x) => x.join(',')).join(' | '));
const fig = chart({
  title: 'Power used in one morning by hours plugged in', xLabel: 'Hours plugged in', yLabel: 'kWh',
  series: [{ name: '400 W', kind: 'line', x: H, y: s[0] }, { name: '600 W', kind: 'line', x: H, y: s[1] }, { name: '1000 W', kind: 'line', x: H, y: s[2] }],
  xDomain: [0, 12], yDomain: [0, 12], height: 280,
  desc: `A 600 W heater uses ${s[1][2]} kWh in 2 hours and ${s[1][10]} kWh in 10 hours.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'kwh', figure(fig, 'From heater() in the block heater timer at -22 degrees C. The energy is simply watts times hours, so it is a straight line; the 2 hour and 10 hour points are the timer and all-night cases. The heater wattages are examples; read yours on its label.'));
fs.writeFileSync(ART, md); console.log('chart KB', (fig.length / 1024).toFixed(1));
