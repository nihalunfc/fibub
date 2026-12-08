// Figure for src/blog/guides/nail-size-chart.md, from src/lib/everyday/nail-size-chart.ts.
// Run: node --experimental-transform-types scripts/blog-figures/nail-size-chart-guide.mjs
import fs from 'node:fs';
import { NAILS, pickNail } from '../../src/lib/everyday/nail-size-chart.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/nail-size-chart.md', import.meta.url);
const x = NAILS.map((n) => n.len), y = NAILS.map((n) => n.perLb);
// Thickest board each nail serves under the 3x rule
const T = NAILS.map((n) => +(n.len / 3).toFixed(2));
console.log('0.75 ->', pickNail(0.75).nail.d, '1.5 ->', pickNail(1.5).nail.d, 'thickest per size', T.join(','));
const fig = chart({
  title: 'Nails per pound by nail length', xLabel: 'Nail length (inches)', yLabel: 'Nails per pound',
  series: [{ name: 'Common nails (typical)', kind: 'line', x, y }],
  xDomain: [1, 6], yDomain: [0, 900], xFmt: (t) => t + '"', height: 280,
  desc: `A 2d nail (1 in) is about ${y[0]} to the pound, 16d (3.5 in) about ${y[10]} and 60d (6 in) about ${y[15]}.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'perlb', figure(fig, 'From the NAILS table in the nail size chart code (typical common-nail counts, which vary by maker). The count falls steeply: the nail gets longer and thicker together, so weight rises much faster than length.'));
fs.writeFileSync(ART, md); console.log('chart KB', (fig.length / 1024).toFixed(1));
