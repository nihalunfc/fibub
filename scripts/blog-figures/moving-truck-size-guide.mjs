// Figure for src/blog/guides/moving-truck-size.md, made with the tool's own maths (src/lib/everyday/moving-truck-size.ts).
// Run: node --experimental-transform-types scripts/blog-figures/moving-truck-size-guide.mjs
import fs from 'node:fs';
import { TRUCKS, PRESETS, total, plan } from '../../src/lib/everyday/moving-truck-size.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/moving-truck-size.md', import.meta.url);
const caps = TRUCKS.map((t) => t.cuft);
const keys = ['studio', 'one', 'two', 'three', 'four'];
const need = keys.map((k) => Math.round(total(PRESETS[k], {}, 15).need));
console.log(need, keys.map((k) => plan(PRESETS[k], {}, 15, caps).truck));
const x = [0, 1, 2, 3, 4];
const fig = chart({
  title: 'Cubic feet needed by home size', xLabel: 'Bedrooms (0 = studio)', yLabel: 'Cubic feet with 15% margin',
  series: [{ name: 'You need', kind: 'dots', x, y: need }, { name: 'You need (line)', kind: 'line', x, y: need, noLegend: true }],
  hlines: TRUCKS.map((t) => ({ y: t.cuft, text: `${t.ft} ft truck ${t.cuft}` })),
  xDomain: [0, 4], yDomain: [0, 1800], xTicks: [0, 1, 2, 3, 4], height: 320,
  desc: 'The cubic feet needed grow with the number of bedrooms: about 328 for a studio, 489 for one bedroom, 667 for two, 874 for three and 1,242 for four. The four truck sizes are marked: 402, 764, 1,016 and 1,682 cubic feet.',
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'need', figure(fig, 'Totals from total() in src/lib/everyday/moving-truck-size.ts for the five presets, including the 15% safety margin, against the truck capacities (402, 764, 1,016, 1,682 cubic feet, U-Haul figures checked 2026-12-08). Each dot sits under the line of the truck that fits it.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
