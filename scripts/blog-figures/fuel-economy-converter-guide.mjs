// Chart for src/blog/guides/fuel-economy-converter.md, made with src/lib/everyday/fuel-economy-converter.ts (the converter's own maths).
// Run: node --experimental-transform-types scripts/blog-figures/fuel-economy-converter-guide.mjs
import fs from 'node:fs';
import { toL100, yearly, KM_MI } from '../../src/lib/everyday/fuel-economy-converter.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/fuel-economy-converter.md', import.meta.url);
const km = 12000 * KM_MI; // 12,000 miles a year
const litres = (m) => yearly(toL100(m, 'mpgus'), km, 0).litres;
const x = Array.from({ length: 51 }, (_, i) => 10 + i);
const fig = chart({
  title: 'Litres of fuel for 12,000 miles', xLabel: 'Miles per US gallon', yLabel: 'Litres in a year',
  series: [
    { name: 'Fuel used', kind: 'line', x, y: x.map((m) => Math.round(litres(m))) },
    { name: 'Examples', kind: 'dots', x: [10, 20, 40, 50], y: [10, 20, 40, 50].map((m) => Math.round(litres(m))), size: 4.5, colour: 'var(--c-tools)' },
  ],
  xDomain: [10, 60], yDomain: [0, 5000],
  desc: `Fuel used in a year falls steeply at low mpg and flattens: ${Math.round(litres(10))} L at 10 mpg, ${Math.round(litres(20))} L at 20, ${Math.round(litres(40))} L at 40, ${Math.round(litres(50))} L at 50.`, height: 300,
});
console.log(JSON.stringify({ l10: litres(10), l20: litres(20), l40: litres(40), l50: litres(50), save1020: litres(10) - litres(20), save4050: litres(40) - litres(50) }));
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'litres', figure(fig, 'Figure 1. Litres used to drive 12,000 miles (19,312 km) at each US mpg, from the converter\'s own code. The dots mark the two upgrades compared in the text: 10 to 20 mpg and 40 to 50 mpg.'));
  fs.writeFileSync(ART, md);
  console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
