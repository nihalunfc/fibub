// Figure for src/blog/guides/potluck-planner.md, made with the tool's own maths (src/lib/everyday/potluck-planner.ts).
// Run: node --experimental-transform-types scripts/blog-figures/potluck-planner-guide.mjs
import fs from 'node:fs';
import { COURSES, slots } from '../../src/lib/everyday/potluck-planner.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/potluck-planner.md', import.meta.url);
console.log(COURSES.map((c) => slots(20, c.per, 8)), COURSES.map((c) => slots(8, c.per, 8)), COURSES.reduce((a, c) => a + slots(20, c.per, 8), 0));
const X = Array.from({ length: 29 }, (_, i) => 4 + i * 2);
const s = (c, dash) => ({ name: c.name, kind: 'line', x: X, y: X.map((g) => slots(g, c.per, 8)), dash });
const fig = chart({
  title: 'Dishes to ask for, by number of guests (8 servings a dish)', xLabel: 'Guests', yLabel: 'Dishes',
  series: [s(COURSES[1]), s(COURSES[3], '5 4'), s(COURSES[0]), s(COURSES[2], '2 3')],
  xDomain: [4, 60], yDomain: [0, 12], height: 320,
  desc: 'Dishes needed per course by guests: at 20 guests it is 3 mains, 4 sides, 3 desserts and 4 drinks; at 60 guests it is 8 mains, 12 sides, 8 desserts and 12 drinks. Sides and drinks share one line shape and mains and desserts another.',
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'dishes', figure(fig, 'Dish slots from slots() in src/lib/everyday/potluck-planner.ts: guests times servings per guest (mains 1, sides 1.5, desserts 1, drinks 1.5) divided by 8 servings a dish, rounded up. Sides and drinks overlap on the chart because they use the same 1.5 servings; so do mains and desserts at 1.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
