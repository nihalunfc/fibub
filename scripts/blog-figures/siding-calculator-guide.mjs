// Figure for src/blog/guides/siding-calculator.md, made with the tool's own maths (src/lib/everyday/siding-calculator.ts).
// Run: node --experimental-transform-types scripts/blog-figures/siding-calculator-guide.mjs
import fs from 'node:fs';
import { siding } from '../../src/lib/everyday/siding-calculator.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/siding-calculator.md', import.meta.url);
const W = [0, 5, 10, 15, 20];
const base = { perimeter: 108, height: 18, gables: 2, gableW: 24, gableRise: 8, doors: 2, doorW: 3, doorH: 6.67, windows: 12, winW: 3, winH: 5, coverage: 6.25, corners: 4, trimLen: 12.5 };
const fig = chart({
  title: 'Siding squares to order, by waste allowance', xLabel: 'Waste (%)', yLabel: 'Squares (100 sq ft)',
  series: [{ name: 'Example house', kind: 'line', x: W, y: W.map((w) => +siding({ ...base, waste: w }).squares.toFixed(2)) }],
  xDomain: [0, 20], yDomain: [15, 25], height: 300,
  desc: 'The example house needs 19.2 squares with no waste, 21.5 squares at 12% and 23 squares at 20%.',
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'waste', figure(fig, 'Squares to order for the worked-example house from siding() in src/lib/everyday/siding-calculator.ts as the waste percentage rises. Each extra 5% adds about one square.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
