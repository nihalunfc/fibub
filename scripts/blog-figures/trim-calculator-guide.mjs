// Figure for src/blog/guides/trim-calculator.md. Imports the tool's own maths (src/lib/everyday/trim-calculator.ts).
// Run: node --experimental-transform-types scripts/blog-figures/trim-calculator-guide.mjs   (rewrites the chart inside the guide)
import fs from 'node:fs';
import { chart, figure, inject } from './svg.mjs';
import * as L from '../../src/lib/everyday/trim-calculator.ts';
const ART = new URL('../../src/blog/guides/trim-calculator.md', import.meta.url);
const rooms = [{ name: 'a', l: 15, w: 12, doors: 1 }, { name: 'b', l: 12, w: 10, doors: 1 }];
const runs = rooms.flatMap((r) => L.baseRuns(r, 2.67));
const w = Array.from({ length: 26 }, (_, i) => i);
const buy = w.map((p) => L.plan(runs, 8, p).buy);
console.log(L.sum(runs), buy.join(','), 'packed', L.plan(runs, 8, 0).packed);
const svg = chart({
  title: 'Pieces to buy as waste allowance grows', xLabel: 'Waste allowance (%)', yLabel: '8 ft pieces to buy',
  series: [{ noLegend: true, kind: 'step', x: w, y: buy }, { noLegend: true, kind: 'dots', x: w, y: buy, size: 3 }],
  xDomain: [0, 25], yDomain: [10, 18], xTicks: [0, 5, 10, 15, 20, 25], yTicks: [10, 12, 14, 16, 18],
  desc: 'Number of 8 ft baseboard pieces for 92.66 ft of wall runs against the waste allowance from 0 to 25 percent.', height: 270,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'trim-calculator', figure(svg, 'Stock pieces for the worked example (92.66 ft of baseboard from plan()). The cut list alone needs 13 pieces, so 0 to 12% waste still buys 13; the count rises to 14 at 13% and keeps climbing.'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (svg.length / 1024).toFixed(1) + ' KB');
