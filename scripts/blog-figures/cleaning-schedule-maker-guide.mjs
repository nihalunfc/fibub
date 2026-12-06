// Figure for src/blog/guides/cleaning-schedule-maker.md, made with the Cleaning schedule maker's own code
// (src/lib/everyday/cleaning-schedule-maker.ts: parseTasks, parsePeople, build).
// Run: node scripts/blog-figures/cleaning-schedule-maker-guide.mjs   (rewrites the chart inside the guide)
import fs from 'node:fs';
import { parseTasks, parsePeople, build } from '../../src/lib/everyday/cleaning-schedule-maker.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/cleaning-schedule-maker.md', import.meta.url);
const tasks = parseTasks('Cook dinner | daily | 30\nWash up | daily | 15\nBins out | weekly\nClean bathroom | weekly | 30\nVacuum | weekly | 20\nGroceries | weekly | 45\nDeep clean kitchen | monthly | 60');
const NAMES = ['Maya', 'Leo', 'Sam', 'Priya', 'Ana', 'Kofi'];
const n = [], avg = [], hi = [], lo = [];
for (let k = 2; k <= 6; k++) {
  const r = build(tasks, parsePeople(NAMES.slice(0, k).join(', '))), mins = Object.values(r.load).map((x) => x.mins);
  const total = r.occ.reduce((s, o) => s + o.task.mins, 0);
  console.log(k, r.occ.length, total, JSON.stringify(r.load));
  n.push(k); avg.push(+(total / k).toFixed(1)); hi.push(Math.max(...mins)); lo.push(Math.min(...mins));
}
const svg = chart({
  title: 'Minutes per person over four weeks, 2 to 6 people', xLabel: 'People sharing', yLabel: 'Minutes in four weeks',
  series: [{ name: 'Busiest', kind: 'line', x: n, y: hi }, { name: 'Fair share', kind: 'line', x: n, y: avg, dash: '5 4', colour: 'var(--ink)' }, { name: 'Least busy', kind: 'line', x: n, y: lo, colour: 'var(--c-tools)' }],
  xTicks: n, xDomain: [2, 6], yDomain: [200, 900], yTicks: [200, 400, 600, 800],
  desc: n.map((k, i) => `${k} people: ${lo[i]} to ${hi[i]} minutes, fair share ${avg[i]}`).join('; '), height: 280,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'fair', figure(svg, 'The seven jobs of the worked example (1,740 minutes over four weeks) shared by 2 to 6 people with the tool\'s build(): the busiest and least busy person\'s minutes, and the even share. Our own example, recomputed with the tool\'s code.'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (svg.length / 1024).toFixed(1) + ' KB');
