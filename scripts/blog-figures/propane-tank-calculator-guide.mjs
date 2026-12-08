// Figure for src/blog/guides/propane-tank-calculator.md, made with src/lib/everyday/propane-tank-calculator.ts.
// Run: node --experimental-transform-types scripts/blog-figures/propane-tank-calculator-guide.mjs
import fs from 'node:fs';
import { hoursLeft } from '../../src/lib/everyday/propane-tank-calculator.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/propane-tank-calculator.md', import.meta.url);
const B = Array.from({ length: 12 }, (_, i) => 5000 + i * 5000);
const line = (lb, name, dash) => ({ name, kind: 'line', x: B, y: B.map((b) => +hoursLeft(lb, b).toFixed(2)), dash });
console.log(hoursLeft(10, 30000), hoursLeft(20, 30000), hoursLeft(5, 30000));
const fig = chart({
  title: 'Hours of burning from a 20 lb tank', xLabel: 'Appliance rating (BTU per hour)', yLabel: 'Hours at full burn',
  series: [line(20, 'Full (20 lb)'), line(10, 'Half (10 lb)', '5 4'), line(5, 'Quarter (5 lb)', '2 3')],
  xDomain: [5000, 60000], yDomain: [0, 90], xFmt: (v) => v / 1000 + 'k',
  desc: 'Hours fall as the burner gets hungrier. A 30,000 BTU/h barbecue empties a full 20 lb tank in 14.4 hours, half a tank in 7.2 and a quarter in 3.6.',
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'hours', figure(fig, 'Hours of burning from hoursLeft() in src/lib/everyday/propane-tank-calculator.ts, using 21,580 BTU per lb of propane. Double the burner rating and the hours halve. Real burners are rarely run flat out, so these are shortest cases.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
