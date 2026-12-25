// Figure for src/blog/guides/shower-cost-calculator.md, made with the tool's own maths (src/lib/everyday/shower-cost-calculator.ts).
// Run: node --experimental-transform-types scripts/blog-figures/shower-cost-calculator-guide.mjs
import fs from 'node:fs';
import { calc, perShower, DEFAULTS } from '../../src/lib/everyday/shower-cost-calculator.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/shower-cost-calculator.md', import.meta.url);
const ex = { ...DEFAULTS, flow: 7.6, minutes: 10, perWeek: 28, coldC: 10, showerC: 41, heater: 'gas', eff: 0.8, gas: 0.08, water: 3.5, lowFlow: 6, cut: 3 };
const r = calc(ex); console.log(perShower(ex), r.year.toFixed(2), r.lowSave.toFixed(2), r.shortSave.toFixed(2), r.bothSave.toFixed(2), r.bothLitres);
const X = Array.from({ length: 19 }, (_, i) => i + 2);
const D = DEFAULTS;
const ser = (name, o, dash) => ({ name, kind: 'line', x: X, y: X.map((m) => +calc({ ...D, ...o, minutes: m }).year.toFixed(2)), dash });
const fig = chart({
  title: 'A year of showers by length (7 a week)', xLabel: 'Minutes a shower', yLabel: 'Cost a year',
  series: [ser('Electric 90%', { heater: 'electric', eff: 0.9 }), ser('Gas 80%', { heater: 'gas', eff: 0.8 }, '5 4'), ser('Heat pump', { heater: 'heatpump', eff: 3 })],
  xDomain: [2, 20], yDomain: [0, 650], yTicks: [0, 100, 200, 300, 400, 500, 600], height: 300,
  desc: 'Yearly cost of 7 showers a week at 9 litres a minute. At 8 minutes: electric 247, gas 169, heat pump 147. At 20 minutes: electric 618, gas 422, heat pump 369.',
});
console.log([8, 20].map((m) => ['electric', 'gas', 'heatpump'].map((h) => calc({ ...D, heater: h, eff: { electric: 0.9, gas: 0.8, heatpump: 3 }[h], minutes: m }).year.toFixed(0))));
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'minutes', figure(fig, 'calc() from src/lib/everyday/shower-cost-calculator.ts with its starting numbers: 9 L/min, 12 to 40 °C, electricity 0.15 and gas 0.06 a kWh, water 4 per 1,000 litres. These are estimates; put in your own bills.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
