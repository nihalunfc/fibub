// Figure for src/blog/guides/heat-pump-cost.md. Imports the tool's own maths (src/lib/everyday/heat-pump-cost.ts).
// Run: node --experimental-transform-types scripts/blog-figures/heat-pump-cost-guide.mjs   (rewrites the chart inside the guide)
import fs from 'node:fs';
import { chart, figure, inject } from './svg.mjs';
import * as L from '../../src/lib/everyday/heat-pump-cost.ts';
const ART = new URL('../../src/blog/guides/heat-pump-cost.md', import.meta.url);
const Q = L.annualHeatBtu(50000, 70, 10, 6000);
const price = Array.from({ length: 31 }, (_, i) => 0.05 + i * 0.005);
const eff = { cop: 2.5, afueGas: 0.95, afueOil: 0.85 };
const at = (p) => L.costs(Q, { elec: p, gas: 1.5, gasUnit: 'therm', oil: 4, oilUnit: 'gal' }, eff);
const hp = price.map((p) => at(p).heatPump.cost), gas = price.map(() => at(0.1).gas.cost), oil = price.map(() => at(0.1).oil.cost);
console.log('crossover per kWh', (at(0.1).gas.cost / at(0.1).heatPump.cost * 0.1).toFixed(4), 'oil crossover', (at(0.1).oil.cost / at(0.1).heatPump.cost * 0.1).toFixed(4));
const svg = chart({
  title: 'Yearly heating cost against the electricity price', xLabel: 'Electricity price per kWh', yLabel: 'Cost a year',
  series: [{ name: 'Heat pump (COP 2.5)', kind: 'line', x: price, y: hp }, { name: 'Gas furnace', kind: 'line', x: price, y: gas, colour: 'var(--ink)' }, { name: 'Oil boiler', kind: 'line', x: price, y: oil, dash: '5 4', colour: 'var(--muted)' }],
  xDomain: [0.05, 0.2], yDomain: [0, 5000], xTicks: [0.05, 0.1, 0.15, 0.2], yTicks: [0, 1000, 2000, 3000, 4000, 5000], xFmt: (t) => t.toFixed(2),
  desc: 'Yearly heating cost of a 120 million BTU home for a COP 2.5 heat pump as electricity goes from 0.05 to 0.20 per kWh, against a 95 percent gas furnace at 1.50 per therm and an 85 percent oil boiler at 4.00 per gallon.', height: 290,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'heat-pump-cost', figure(svg, 'Yearly cost for the worked example home (120 million BTU) from costs(). The heat pump line crosses gas at about 0.135 per kWh and oil at about 0.29 per kWh, so it is cheaper than gas below the first and always cheaper than oil here.'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (svg.length / 1024).toFixed(1) + ' KB');
