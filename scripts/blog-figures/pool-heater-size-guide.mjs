// Figure for src/blog/guides/pool-heater-size.md, made with the tool's own maths (src/lib/everyday/pool-heater-size.ts).
// Run: node --experimental-transform-types scripts/blog-figures/pool-heater-size-guide.mjs
import fs from 'node:fs';
import { outputBtu, gasInput, gallons, heatNeeded } from '../../src/lib/everyday/pool-heater-size.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/pool-heater-size.md', import.meta.url);
console.log(outputBtu(512, 20), gasInput(122880, 0.82), gallons(512, 5), heatNeeded(gallons(512, 5), 15));
const R = Array.from({ length: 31 }, (_, i) => i);
const line = (a, name, dash) => ({ name, kind: 'line', x: R, y: R.map((r) => Math.round(outputBtu(a, r) / 1000)), dash });
const fig = chart({
  title: 'Heater output needed by temperature rise', xLabel: 'Water temperature minus coldest-month air temperature (F)', yLabel: 'Output (thousand Btu/h)',
  series: [line(300, '300 sq ft', '5 4'), line(512, '512 sq ft'), line(800, '800 sq ft')],
  xDomain: [0, 30], yDomain: [0, 300], height: 300,
  desc: 'Heater output needed grows in a straight line with the temperature rise and with pool area. A 512 sq ft pool with a 20 F rise needs about 123 thousand Btu per hour.',
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'rise', figure(fig, 'Output from outputBtu() in src/lib/everyday/pool-heater-size.ts: area x rise x 12, the US DOE rule. Doubling the rise or the area doubles the heater; a gas heater at 82% efficiency needs about 22% more input than this output.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
