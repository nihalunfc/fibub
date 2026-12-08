// Figure for src/blog/guides/reward-chart.md. The reward chart's counting lives inside src/tools/reward-chart/Tool.astro (no lib file),
// so these functions are copied line for line from its <script>: days() (box columns per chart length), the box count `cells`
// (tasks x days), goalOk(), and the percent in summary(): Math.min(100, Math.round((n / g) * 100)).
// Run: node scripts/blog-figures/reward-chart-guide.mjs   (rechecks the numbers and rewrites the chart)
import fs from 'node:fs';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/reward-chart.md', import.meta.url);
const WEEK = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const days = (len) => (len === 'week' ? WEEK : len === 'school' ? WEEK.slice(0, 5) : Array.from({ length: len === '30' ? 30 : 14 }, (_, i) => String(i + 1)));
const goalOk = (goal) => { const g = Math.floor(Number(goal)); return g >= 1 && g <= 500 ? g : 0; };
const pct = (n, goal) => Math.min(100, Math.round((n / goalOk(goal)) * 100));
const cells = (tasks, len) => tasks * days(len).length;

// Worked example: 4 tasks, school days (5 columns), goal 12 stars.
console.log('boxes', cells(4, 'school'), 'pct at 5 of 12:', pct(5, 12), 'at 9:', pct(9, 12), 'at 12:', pct(12, 12), 'at 20:', pct(20, 12));
console.log('2 tasks school', cells(2, 'school'), '3 tasks week', cells(3, 'week'), '3 tasks 14', cells(3, '14'), 'goalOk(0)', goalOk(0), 'goalOk(501)', goalOk(501), 'pct 4/15', pct(4, 15));
const tasks = Array.from({ length: 8 }, (_, i) => i + 1);
const lens = [['school', 'School days (5)'], ['week', 'One week (7)'], ['14', '14 days'], ['30', '30 days']];
const fig = chart({
  title: 'Boxes on the chart, by number of tasks', xLabel: 'Tasks on the chart', yLabel: 'Boxes (possible stars)',
  series: lens.map(([k, name]) => ({ name, kind: 'line', x: tasks, y: tasks.map((t) => cells(t, k)) })),
  xDomain: [1, 8], xTicks: tasks, yDomain: [0, 80], hlines: [{ y: 15, text: 'a goal of 15 stars' }], height: 300,
  desc: `Boxes are tasks times days. With 2 tasks, a week has ${cells(2, 'week')} boxes, which cannot reach a goal of 15; 3 tasks over school days give ${cells(3, 'school')}, which just can.`,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'boxes', figure(fig, 'The most stars a chart can ever hold (tasks times day columns), for the four chart lengths, copied from the page\'s own counting. A goal above the line for your tasks and length can never be reached, which is why the page warns "this chart only has N boxes".'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
