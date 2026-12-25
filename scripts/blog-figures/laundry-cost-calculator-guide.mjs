// Figure for src/blog/guides/laundry-cost-calculator.md, made with the tool's own maths (src/lib/everyday/laundry-cost-calculator.ts).
// Run: node --experimental-transform-types scripts/blog-figures/laundry-cost-calculator-guide.mjs
import fs from 'node:fs';
import { calc, DEFAULTS } from '../../src/lib/everyday/laundry-cost-calculator.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/laundry-cost-calculator.md', import.meta.url);
const D = DEFAULTS;
console.log(calc(D).year.toFixed(2), calc({ ...D, temp: 'cold' }).year.toFixed(2), calc({ ...D, dryer: 'none' }).year.toFixed(2), calc({ ...D, temp: 'cold', dryer: 'none' }).year.toFixed(2), calc(D).load.total.toFixed(3));
const X = Array.from({ length: 14 }, (_, i) => i + 1);
const ser = (name, f, dash) => ({ name, kind: 'line', x: X, y: X.map((l) => +f(l).toFixed(0)), dash });
const fig = chart({
  title: 'A year of laundry, by loads a week', xLabel: 'Loads a week', yLabel: 'Cost a year',
  series: [
    ser('Laundromat', (l) => calc({ ...D, loads: l }).laundromatYear, '5 4'),
    ser('Warm wash, electric dryer', (l) => calc({ ...D, loads: l }).year),
    ser('Cold wash, electric dryer', (l) => calc({ ...D, loads: l, temp: 'cold' }).year),
    ser('Warm wash, line-dry', (l) => calc({ ...D, loads: l, dryer: 'none' }).year),
  ],
  xDomain: [1, 14], yDomain: [0, 4000], height: 320,
  desc: 'Yearly laundry cost grows in a straight line with loads. At 5 loads a week: laundromat 1,560, warm wash with electric dryer 253, cold wash with dryer 213, warm wash line-dried 155.',
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'year', figure(fig, 'Yearly cost from calc() in src/lib/everyday/laundry-cost-calculator.ts with its default prices (0.15 a kWh, 3 per 1,000 litres, 0.25 detergent, laundromat 3.50 + 2.50). The tool\'s defaults are estimates, so move the lines to match your own bills.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
