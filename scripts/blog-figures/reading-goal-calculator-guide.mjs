// Figure for src/blog/guides/reading-goal-calculator.md, from src/lib/everyday/reading-goal-calculator.ts.
// Run: node --experimental-transform-types scripts/blog-figures/reading-goal-calculator-guide.mjs
import fs from 'node:fs';
import { pace } from '../../src/lib/everyday/reading-goal-calculator.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/reading-goal-calculator.md', import.meta.url);
const M = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
const need = (goal, ppb) => M.map((m) => +pace({ goalKind: 'books', goal, pagesPerBook: ppb, year: 2027, month: m, day: 1, doneBooks: 0, donePages: 0, pagesPerHour: 40 }).needPerDay.toFixed(1));
const a = need(24, 300), b = need(12, 300);
console.log(a.join(','), b.join(','));
const fig = chart({
  title: 'Pages a day needed if you start on the 1st of each month', xLabel: 'Start month (1 = January)', yLabel: 'Pages a day',
  series: [{ name: '24 books of 300 pages', kind: 'line', x: M, y: a }, { name: '12 books of 300 pages', kind: 'line', x: M, y: b }],
  xDomain: [1, 11], yDomain: [0, 120], height: 280,
  desc: `Starting a 24 book goal in January takes ${a[0]} pages a day; starting in July takes ${a[6]}.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'late', figure(fig, 'From pace() in the reading goal calculator (2027, nothing read yet): the pages a day needed to still finish by 31 December. Waiting does not cost much early on, but the curve bends upward quickly in autumn because the days left shrink while the pages do not.'));
fs.writeFileSync(ART, md); console.log('chart KB', (fig.length / 1024).toFixed(1));
