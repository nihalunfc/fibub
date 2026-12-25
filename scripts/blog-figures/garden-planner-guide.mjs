// Figure for src/blog/guides/garden-planner.md, made with the Garden planner's own code (src/lib/everyday/garden-planner.ts: CROPS, plantsFor, planDates).
// Run: node scripts/blog-figures/garden-planner-guide.mjs   (rewrites the chart inside the guide)
import fs from 'node:fs';
import { CROPS, plantsFor, planDates } from '../../src/lib/everyday/garden-planner.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/garden-planner.md', import.meta.url);
const ex = ['tomato', 'pepper', 'spinach'].map((id) => CROPS.find((c) => c.id === id));
console.log(JSON.stringify({ sqft: ex.map((c) => plantsFor(c, 10, 'sqft')), row: ex.map((c) => plantsFor(c, 10, 'row')), cal: planDates(ex.map((c) => c.id), '2027-05-15', '2027-09-25') }));
const ids = ['tomato', 'pepper', 'lettuce', 'bush-beans', 'spinach', 'onion', 'carrot'];
const crops = ids.map((id) => CROPS.find((c) => c.id === id));
const x = crops.map((_, i) => i + 1);
const sq = crops.map((c) => plantsFor(c, 10, 'sqft')), rw = crops.map((c) => plantsFor(c, 10, 'row'));
console.log(JSON.stringify({ ids, sq, rw }));
const svg = chart({
  title: 'Plants that fit in 10 sq ft of bed', xLabel: 'Crop', yLabel: 'Plants',
  series: [{ name: 'Square-foot method', kind: 'dots', x, y: sq, size: 5 }, { name: 'Row method', kind: 'dots', x, y: rw, size: 5 }],
  xTicks: x, xFmt: (t) => (crops[t - 1]?.name ?? '').replace('Bush beans', 'Beans'), xDomain: [0.5, 7.5], yDomain: [0, 170],
  desc: `In 10 sq ft: ${crops.map((c, i) => `${c.name} ${sq[i]} by squares, ${rw[i]} in rows`).join('; ')}.`, height: 280,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'methods', figure(svg, 'plantsFor() from the tool for 10 sq ft of each crop. Square-foot counts use plants per square; row counts divide the area by in-row gap times row gap, rounded down.'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (svg.length / 1024).toFixed(1) + ' KB');
