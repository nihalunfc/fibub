// Figure for src/blog/guides/dehumidifier-size.md, made with the tool's own maths (src/lib/everyday/dehumidifier-size.ts).
// Run: node --experimental-transform-types scripts/blog-figures/dehumidifier-size-guide.mjs
import fs from 'node:fs';
import { CHART, LEVELS, size } from '../../src/lib/everyday/dehumidifier-size.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/dehumidifier-size.md', import.meta.url);
const ex = size(CHART.damp, 1000, 8, 0, 1), tall = size(CHART.damp, 1000, 9, 0, 1), laundry = size(CHART.wet, 1500, 8, 5, 1);
console.log(ex.need, ex.litres.toFixed(1), ex.label, tall.need, laundry.need, laundry.label, size(CHART.damp, 1000, 8, 0, 0.7).need);
const A = Array.from({ length: 11 }, (_, i) => 500 + i * 200);
const series = LEVELS.map((l, i) => ({ name: l.name, kind: 'line', x: A, y: A.map((a) => +size(CHART[l.id], a, 8, 0, 1).base.toFixed(1)), dash: i === 0 ? '5 4' : undefined }));
const fig = chart({
  title: 'Pints a day by floor area and dampness', xLabel: 'Floor area (sq ft)', yLabel: 'Pints a day', series, xDomain: [500, 2500], yDomain: [0, 50], height: 300,
  desc: `Pints a day from the tool's chart for an 8 ft ceiling: a 1,000 sq ft room needs ${series[0].y[2]} to ${series[3].y[2]} pints depending on dampness; 2,500 sq ft needs 26 to 44.`,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'pints', figure(fig, 'Pints a day the tool gives for 500 to 2,500 sq ft at an 8 ft ceiling, for each dampness level, from size() in src/lib/everyday/dehumidifier-size.ts. The lines are straight between the chart rows, so a room that sits between rows gets a figure in between. A wetter room needs about 60 to 70 percent more water removed than a moderately damp one of the same size.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
