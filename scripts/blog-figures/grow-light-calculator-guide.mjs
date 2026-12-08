// Figure for src/blog/guides/grow-light-calculator.md, made with the tool's own maths (src/lib/everyday/grow-light-calculator.ts).
// Run: node --experimental-transform-types scripts/blog-figures/grow-light-calculator-guide.mjs
import fs from 'node:fs';
import { dli, hoursFor, toPpfd, LIGHTS } from '../../src/lib/everyday/grow-light-calculator.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/grow-light-calculator.md', import.meta.url);
console.log(toPpfd(15000, 'lux', LIGHTS.led.f), dli(225, 16).toFixed(2), hoursFor(14.5, 225).toFixed(2), dli(400, 12).toFixed(2), hoursFor(25, 400).toFixed(2));
const X = Array.from({ length: 25 }, (_, i) => i);
const ser = (p) => ({ name: `${p} µmol`, kind: 'line', x: X, y: X.map((h) => +dli(p, h).toFixed(2)) });
const fig = chart({
  title: 'Daily light from hours on, at four brightnesses', xLabel: 'Hours on a day', yLabel: 'DLI (mol/m²/day)',
  series: [ser(100), ser(200), ser(300), ser(400)],
  xDomain: [0, 24], yDomain: [0, 35], height: 300, xTicks: [0, 4, 8, 12, 16, 20, 24],
  hlines: [{ y: 12, text: 'lettuce 12' }, { y: 17, text: 'lettuce 17' }],
  desc: 'DLI rises in a straight line with hours. Lettuce (12 to 17 mol) needs about 17 to 24 hours at 200 µmol, 11 to 16 hours at 300 and 8 to 12 hours at 400; 100 µmol never gets there.',
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'dli', figure(fig, 'DLI from dli() in src/lib/everyday/grow-light-calculator.ts for 0 to 24 hours at 100, 200, 300 and 400 µmol/m²/s. The dashed lines are the lettuce range from Virginia Tech SPES-720.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
