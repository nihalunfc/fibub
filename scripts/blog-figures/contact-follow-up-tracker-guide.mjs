// Figure for src/blog/guides/contact-follow-up-tracker.md, made with the tracker's own code
// (src/lib/money/contact-follow-up-tracker.ts: due, addDays).
// Run: node scripts/blog-figures/contact-follow-up-tracker-guide.mjs   (rewrites the chart inside the guide)
import fs from 'node:fs';
import { due, addDays } from '../../src/lib/money/contact-follow-up-tracker.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/contact-follow-up-tracker.md', import.meta.url);
const START = '2026-12-07', DAYS = 21, N = 15;
// A made-up list: 15 open contacts, one follow-up falling due each day for the first 15 days.
const make = () => Array.from({ length: N }, (_, i) => ({ name: 'C' + i, company: '', stage: 'Contacted', last: '', next: addDays(START, i), notes: '' }));
const idle = make(), daily = make(), x = [], a = [], b = [];
for (let d = 0; d < DAYS; d++) {
  const today = addDays(START, d);
  x.push(d + 1);
  a.push(due(idle, today).length); // nobody acts
  const list = due(daily, today); b.push(list.length); // looked at each morning...
  for (const { c } of list) { c.last = today; c.next = addDays(today, 7); } // ...and every due contact gets "Done: +7 days"
}
console.log(JSON.stringify({ a, b }));
const svg = chart({
  title: 'Contacts on the Due now list each morning', xLabel: 'Day (from Monday 7 December 2026)', yLabel: 'Contacts due or overdue',
  series: [{ name: 'Nobody follows up', kind: 'step', x, y: a }, { name: 'Cleared every day with Done: +7 days', kind: 'step', x, y: b, dash: '5 4' }],
  xDomain: [1, DAYS], yDomain: [0, 16],
  desc: `With no action the list reaches ${a.at(-1)} contacts after ${DAYS} days; cleared each morning it never holds more than ${Math.max(...b)}.`, height: 270,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'due', figure(svg, 'A made-up list of 15 open contacts, one falling due each day, run through the tracker\'s due() and addDays() for three weeks. Solid: nobody acts. Dashed: every due contact is handled each morning and moved on 7 days.'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (svg.length / 1024).toFixed(1) + ' KB');
