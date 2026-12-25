// Figure for src/blog/guides/baluster-spacing.md, made with src/lib/everyday/baluster-spacing.ts.
// Run: node --experimental-transform-types scripts/blog-figures/baluster-spacing-guide.mjs
import fs from 'node:fs';
import { balusterPlan } from '../../src/lib/everyday/baluster-spacing.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/baluster-spacing.md', import.meta.url);
const rails = Array.from({ length: 101 }, (_, i) => 20 + i);
const gaps = (w) => rails.map((L) => +balusterPlan(L, w, 4).gap.toFixed(3));
const fig = chart({
  title: 'Gap between balusters as the rail gets longer', xLabel: 'Clear length between posts (in)', yLabel: 'Gap (in)',
  series: [{ name: '1 1/2 in balusters (2x2)', kind: 'line', x: rails, y: gaps(1.5) }, { name: '3 1/2 in balusters (2x4 flat)', kind: 'line', x: rails, y: gaps(3.5) }],
  xDomain: [20, 120], yDomain: [0, 4.5], hlines: [{ y: 4, text: '4 in limit' }],
  desc: 'The gap climbs towards 4 in as the rail grows, then drops each time one more baluster is added; it never reaches 4 in.', height: 300,
});
console.log(JSON.stringify({ at72: balusterPlan(72, 1.5, 4), maxGap: Math.max(...gaps(1.5), ...gaps(3.5)) }));
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'gap', figure(fig, 'Figure 1. The gap the tool gives for rails from 20 in to 120 in, for two baluster widths. Each drop is where one more baluster is added; the dashed line is the 4 in sphere limit. Recomputed from the tool\'s own code.'));
  fs.writeFileSync(ART, md); console.log('Chart written', (fig.length / 1024).toFixed(1), 'KB');
}
