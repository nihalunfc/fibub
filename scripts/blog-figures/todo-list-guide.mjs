// Figure for src/blog/guides/todo-list.md. The To-do list's sort rules live only inside its page
// (src/tools/todo-list/Tool.astro), so the comparison functions are copied here line for line:
//   due: (a, b) => (a.due || '9999').localeCompare(b.due || '9999') || a.pri - b.pri,
//   pri: (a, b) => a.pri - b.pri || (a.due || '9999').localeCompare(b.due || '9999'),
//   new: (a, b) => b.at - a.at,
//   az:  (a, b) => a.text.localeCompare(b.text),
// It sorts the guide's five example tasks each way and draws where each task lands.
// Run: node scripts/blog-figures/todo-list-guide.mjs   (rewrites the chart inside the guide)
import fs from 'node:fs';
import { chart, figure, inject } from './svg.mjs';

const cmp = {
  due: (a, b) => (a.due || '9999').localeCompare(b.due || '9999') || a.pri - b.pri,
  pri: (a, b) => a.pri - b.pri || (a.due || '9999').localeCompare(b.due || '9999'),
  new: (a, b) => b.at - a.at,
  az: (a, b) => a.text.localeCompare(b.text),
};
const ART = new URL('../../src/blog/guides/todo-list.md', import.meta.url);
// The example: today is Sunday 6 December 2026. pri 1 = High, 2 = Medium, 3 = Low; `at` is the order they were added.
const tasks = [
  { text: 'Renew passport', pri: 1, due: '2027-01-20', at: 1 },
  { text: 'Return library books', pri: 3, due: '2026-12-08', at: 2 },
  { text: 'Send invoice', pri: 1, due: '2026-12-10', at: 3 },
  { text: 'Fix bike light', pri: 2, due: '', at: 4 },
  { text: 'Book flu jab', pri: 2, due: '2026-12-04', at: 5 },
];
const modes = ['due', 'pri', 'new', 'az'], names = ['Due date', 'Priority', 'Newest', 'A to Z'];
const order = Object.fromEntries(modes.map((m) => [m, tasks.slice().sort(cmp[m]).map((t) => t.text)]));
console.log(order);

const x = modes.map((_, i) => i + 1);
const fig = chart({
  title: 'Where each task lands under the four sorts', xLabel: 'Sort by', yLabel: 'Place in the list',
  series: tasks.map((t, i) => ({ name: t.text, noLegend: true, kind: 'line', x, y: modes.map((m) => order[m].indexOf(t.text) + 1), colour: ['var(--c-blog)', 'var(--c-tools)', 'var(--ink)', 'var(--muted)', 'var(--c-blog)'][i], dash: i === 4 ? '5 4' : undefined, label: { text: t.text, at: [1, order.due.indexOf(t.text) + 1], dx: -8, anchor: 'end' } })),
  xDomain: [-0.6, 4.2], yDomain: [1, 5], yReverse: true, xTicks: x, yTicks: [1, 2, 3, 4, 5], xFmt: (t) => names[t - 1] ?? '',
  desc: `Due date: ${order.due.join(', ')}. Priority: ${order.pri.join(', ')}.`, height: 300, width: 600,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'sorts', figure(fig, 'Figure 1. The five example tasks sorted four ways by the comparison functions copied from the To-do list page. Place 1 is the top of the list. Names sit at their place in the due-date sort; follow each line to see it move.'));
  fs.writeFileSync(ART, md);
  console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
