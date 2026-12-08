// Figure for src/blog/guides/thermostat-setback-savings.md, made with src/lib/everyday/thermostat-setback-savings.ts.
// Run: node --experimental-transform-types scripts/blog-figures/thermostat-setback-savings-guide.mjs
import fs from 'node:fs';
import { setbackSavings } from '../../src/lib/everyday/thermostat-setback-savings.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/thermostat-setback-savings.md', import.meta.url);
const deg = Array.from({ length: 10 }, (_, i) => i + 1);
const line = (h) => deg.map((d) => +setbackSavings([{ degrees: d, hours: h }], 1, 1200).saving.toFixed(1));
const fig = chart({
  title: 'Yearly saving on a 1,200 heating bill', xLabel: 'Degrees F lower', yLabel: 'Saving a year',
  series: [4, 8, 12].map((h) => ({ name: `${h} h a day`, kind: 'line', x: deg, y: line(h) })),
  xDomain: [1, 10], yDomain: [0, 200], desc: 'With the default 1% per degree F for 8 hours, savings grow in a straight line with degrees and with hours.', height: 300,
});
console.log(JSON.stringify({ a: setbackSavings([{ degrees: 7, hours: 8 }], 1, 1200), b: setbackSavings([{ degrees: 7, hours: 8 }, { degrees: 5, hours: 9 }], 1, 1200), c: setbackSavings([{ degrees: 4, hours: 8 }], 1.8, 1200) }));
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'saving', figure(fig, 'Figure 1. The tool\'s saving for 1 to 10 degree F setbacks held 4, 8 or 12 hours a day, at the default 1% per degree F. The rule is a straight line by design, an editable rule of thumb, not measured data.'));
  fs.writeFileSync(ART, md); console.log('Chart written', (fig.length / 1024).toFixed(1), 'KB');
}
