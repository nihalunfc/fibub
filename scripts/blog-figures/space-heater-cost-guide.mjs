// Figure for src/blog/guides/space-heater-cost.md, from src/lib/everyday/space-heater-cost.ts.
// Run: node --experimental-transform-types scripts/blog-figures/space-heater-cost-guide.mjs
import fs from 'node:fs';
import { heaterCost } from '../../src/lib/everyday/space-heater-cost.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/space-heater-cost.md', import.meta.url);
const H = Array.from({ length: 13 }, (_, i) => i); // hours per day
const base = { dutyPct: 100, rate: 0.16, seasonDays: 120, cop: 3, gasPerTherm: 1.3, furnaceEff: 0.95 };
const m = (w, h, d = 100) => (h === 0 ? 0 : +heaterCost({ ...base, watts: w, dutyPct: d, hoursPerDay: h }).costMonth.toFixed(2));
const hi = H.map((h) => m(1500, h)), lo = H.map((h) => m(750, h)), cyc = H.map((h) => m(1500, h, 50));
const hp = H.map((h) => (h === 0 ? 0 : +heaterCost({ ...base, watts: 1500, hoursPerDay: h }).hpMonth.toFixed(2)));
console.log(hi[8], lo[8], cyc[8], hp[8]);
const fig = chart({
  title: 'Monthly cost by hours of use (0.16 per kWh)', xLabel: 'Hours per day', yLabel: 'Cost per month',
  series: [{ name: '1,500 W, always on', kind: 'line', x: H, y: hi }, { name: '1,500 W, on half the time', kind: 'line', x: H, y: cyc }, { name: '750 W, always on', kind: 'line', x: H, y: lo }, { name: 'Same heat, heat pump (COP 3)', kind: 'line', x: H, y: hp }],
  xDomain: [0, 12], yDomain: [0, 100], height: 280,
  desc: `At 8 hours a day: ${hi[8]} a month for 1,500 W always on, ${cyc[8]} on half the time, ${lo[8]} for 750 W and ${hp[8]} for the same heat from a heat pump.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'cost', figure(fig, `Monthly cost from heaterCost() in the space heater cost tool. At 8 hours a day a 1,500 W heater is ${hi[8]} a month; if the thermostat cuts the element half the time it is ${cyc[8]}, and a heat pump would give the same heat for ${hp[8]}.`));
fs.writeFileSync(ART, md); console.log('chart KB', (fig.length / 1024).toFixed(1));
