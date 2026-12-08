// Figure for src/blog/guides/cooking-timeline-planner.md, from src/lib/everyday/cooking-timeline-planner.ts.
// Run: node --experimental-transform-types scripts/blog-figures/cooking-timeline-planner-guide.mjs
import fs from 'node:fs';
import { plan } from '../../src/lib/everyday/cooking-timeline-planner.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/cooking-timeline-planner.md', import.meta.url);
const R = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60];
const over = R.map((rest) => {
  const p = plan([{ name: 'Chicken', prep: 20, cook: 90, rest, oven: true, temp: 200 }, { name: 'Potatoes', prep: 25, cook: 50, rest: 0, oven: true, temp: 220 }], 18 * 60 + 30, 15);
  return p.ok && p.clashes.length ? p.clashes[0].to - p.clashes[0].from : 0;
});
console.log(R.join(','), over.join(','));
const fig = chart({
  title: 'Minutes both dishes sit in the oven at different heats', xLabel: 'Chicken rest time (min)', yLabel: 'Clash (min)',
  series: [{ name: 'Oven overlap', kind: 'line', x: R, y: over }],
  xDomain: [0, 60], yDomain: [0, 55], height: 260,
  desc: `With a 50 minute potato roast, the overlap is ${over[0]} minutes with no rest and ${over[4]} minutes with 20 minutes of rest.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'rest', figure(fig, 'From plan() in the cooking timeline planner: a 90 minute chicken at 200 degrees and a 50 minute potato roast at 220 degrees, served together. Every extra minute the chicken rests is a minute off the clash, until at 50 minutes of rest the two never share the oven.'));
fs.writeFileSync(ART, md); console.log('chart KB', (fig.length / 1024).toFixed(1));
