// Figure for src/blog/guides/moving-checklist.md, made with the tool's own task list (src/lib/everyday/moving-checklist.ts).
// Run: node --experimental-transform-types scripts/blog-figures/moving-checklist-guide.mjs
import fs from 'node:fs';
import { plan, PHASES, daysBetween } from '../../src/lib/everyday/moving-checklist.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/moving-checklist.md', import.meta.url);
const MOVE = '2027-06-01', TODAY = '2027-03-01';
const a = plan(MOVE, TODAY, { renting: true, movers: true, kids: false, pets: false, longDistance: false });
const b = plan(MOVE, TODAY, { renting: false, movers: false, kids: true, pets: true, longDistance: true });
const X = PHASES.map((p) => p.offset);
const cum = (pl) => { let s = 0; return pl.map((p) => (s += p.tasks.length)); };
const A = cum(a), B = cum(b);
console.log(a.map((p) => [p.name, p.date, p.tasks.length]), A, B, daysBetween(TODAY, MOVE));
const fig = chart({
  title: 'Tasks done by each point if you keep to the plan', xLabel: 'Days from moving day (0 = moving day)', yLabel: 'Tasks done',
  series: [
    { name: 'Renting, with movers', x: X, y: A, kind: 'step' },
    { name: 'Owner, DIY move, kids, pets, long distance', x: X, y: B, kind: 'step', dash: '5 4' },
  ],
  xDomain: [-56, 7], yDomain: [0, 40], xTicks: [-56, -42, -28, -14, -7, 0, 7], height: 300,
  desc: `Running total of tasks by group: renting with movers ${A.join(', ')}; owner moving themselves with children, pets and a long-distance move ${B.join(', ')}. Groups fall 56, 42, 28, 14, 7 and 1 days before, on the day and 7 days after.`,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'tasks', figure(fig, 'Running task totals from plan() in src/lib/everyday/moving-checklist.ts for two kinds of move; the change-of-address and utilities lists are not included.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
