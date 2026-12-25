// Figure for src/blog/guides/countertop-calculator.md, made with the tool's own maths (src/lib/everyday/countertop-calculator.ts).
// Run: node --experimental-transform-types scripts/blog-figures/countertop-calculator-guide.mjs
import fs from 'node:fs';
import { area } from '../../src/lib/everyday/countertop-calculator.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/countertop-calculator.md', import.meta.url);
const O = [0, 0.5, 1, 1.5, 2, 2.5, 3];
const sf = (shape) => O.map((o) => +(area(shape, 96, 144, 96, 24 + o) / 144).toFixed(2));
const fig = chart({
  title: 'Countertop area by overhang (24 in cabinets)', xLabel: 'Front overhang (in)', yLabel: 'Area (sq ft)',
  series: [{ name: 'U-shape 96/144/96 in', kind: 'line', x: O, y: sf('u') }, { name: 'L-shape 96 and 144 in', kind: 'line', x: O, y: sf('l') }, { name: 'Straight 144 in', kind: 'line', x: O, y: sf('straight'), dash: '5 4' }],
  xDomain: [0, 3], yDomain: [0, 60], height: 300,
  desc: 'More overhang adds a little area on every run. The U-shape example grows from 48 sq ft at no overhang to 52.9 sq ft at 3 inches.',
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'overhang', figure(fig, 'Area from area() in src/lib/everyday/countertop-calculator.ts for three layouts as the overhang grows. Overhang adds area along every run, so the biggest layout gains the most.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
