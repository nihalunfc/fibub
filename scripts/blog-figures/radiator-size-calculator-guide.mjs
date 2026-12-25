// Figure for src/blog/guides/radiator-size-calculator.md (blog guide slug = tool id), made with src/lib/everyday/radiator-size-calculator.ts.
// Run: node --experimental-transform-types scripts/blog-figures/radiator-size-calculator-guide.mjs
import fs from 'node:fs';
import { correction, meanExcess, count, heatNeed, WATER } from '../../src/lib/everyday/radiator-size-calculator.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/radiator-size-calculator.md', import.meta.url);
const need = heatNeed({ area: 14, height: 2.4, level: 'avg', walls: 1, glazed: 2, glazing: 'double', tIn: 21, tOut: -1, extraPct: 0 });
console.log(need.w, WATER.map((w) => [w.id, meanExcess(w.flow, w.ret, 21), correction(meanExcess(w.flow, w.ret, 21)).toFixed(3), count(need.w, 1000, correction(meanExcess(w.flow, w.ret, 21)))]));
const xs = Array.from({ length: 29 }, (_, i) => 15 + i * 1.25); // excess 15..50 K
const fig = chart({
  title: 'Share of catalogue output by water temperature', xLabel: 'Mean water temperature above the room (K)', yLabel: 'Output (% of catalogue)',
  series: [{ name: 'n = 1.3', kind: 'line', x: xs, y: xs.map((x) => correction(x, 1.3) * 100) }, { name: 'n = 1.2', kind: 'line', x: xs, y: xs.map((x) => correction(x, 1.2) * 100), dash: '5 4' }, { name: 'n = 1.4', kind: 'line', x: xs, y: xs.map((x) => correction(x, 1.4) * 100), dash: '2 3' }],
  xDomain: [15, 50], yDomain: [0, 100], height: 300,
  vlines: WATER.map((w, i) => ({ x: meanExcess(w.flow, w.ret, 21), text: w.id.replace(/(\d\d)(\d\d)/, '$1/$2'), left: true, dy: i * 14 })),
  desc: 'In a 21 degree room a radiator on 75/65 water keeps 97% of its catalogue output, on 70/50 water 72%, on 55/45 water 49% and on 45/35 water 28%.',
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'dt', figure(fig, 'Output as a share of the catalogue figure (rated at 50 K above the room), from correction() in src/lib/everyday/radiator-size-calculator.ts. The dotted vertical lines are the four water temperature presets in a 21 degree room; the dashed curves show how the answer moves if the radiator has a different exponent n.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
