// Figure for src/blog/guides/gutter-size-calculator.md, made with the tool's own maths (src/lib/everyday/gutter-size-calculator.ts).
// Run: node --experimental-transform-types scripts/blog-figures/gutter-size-calculator-guide.mjs
import fs from 'node:fs';
import { GUTTERS, areaHandled } from '../../src/lib/everyday/gutter-size-calculator.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/gutter-size-calculator.md', import.meta.url);
const R = Array.from({ length: 10 }, (_, i) => 1 + i * 0.5);
const fig = chart({
  title: 'Roof area a gutter drains, by rainfall', xLabel: 'Heaviest rain (in/hr)', yLabel: 'Roof area handled (sq ft)',
  series: GUTTERS.map((g, i) => ({ name: g.name, kind: 'line', x: R, y: R.map((r) => Math.round(areaHandled(g.cap, r))), dash: i > 1 ? '5 4' : undefined })),
  xDomain: [1, 5.5], yDomain: [0, 8000], height: 300,
  desc: 'Every gutter drains less roof as rain gets heavier. A 5 inch K-style drains 5,520 sq ft at 1 in/hr but 1,577 sq ft at 3.5 in/hr.',
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'capacity', figure(fig, 'Roof area (sq ft) each gutter handles as rainfall rises, from areaHandled() in src/lib/everyday/gutter-size-calculator.ts. Capacity falls in proportion to rainfall: double the rain, half the roof.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
