// Figure for src/blog/guides/subscription-tracker.md. The Subscription tracker's maths lives inside
// src/tools/subscription-tracker/Tool.astro, so perMonth and perYear are copied from it line for line; money is
// formatted with the tool's own fmt() from src/lib/money/quick.ts.
// Run: node scripts/blog-figures/subscription-tracker-guide.mjs   (rewrites the chart inside the guide)
import fs from 'node:fs';
import { fmt } from '../../src/lib/money/quick.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/subscription-tracker.md', import.meta.url);
// Copied from Tool.astro:
const perMonth = (s) => (s.cycle === 'weekly' ? s.cost * 52 / 12 : s.cycle === 'monthly' ? s.cost : s.cost / 12);
const perYear = (s) => (s.cycle === 'weekly' ? s.cost * 52 : s.cycle === 'monthly' ? s.cost * 12 : s.cost);
// Our own made-up list for this guide.
const subs = [
  { name: 'Streaming A', cost: 17.99, cycle: 'monthly', keep: true },
  { name: 'Streaming B', cost: 7.99, cycle: 'monthly', keep: false },
  { name: 'Phone storage', cost: 2.99, cycle: 'monthly', keep: true },
  { name: 'Photo editor', cost: 119, cycle: 'yearly', keep: true },
  { name: 'Coffee club', cost: 6.5, cycle: 'weekly', keep: false },
  { name: 'Gym', cost: 29.99, cycle: 'monthly', keep: true },
];
const sum = (xs, f) => xs.reduce((a, s) => a + f(s), 0);
const all = sum(subs, perMonth), kept = sum(subs.filter((s) => s.keep), perMonth);
console.log(JSON.stringify({ rows: subs.map((s) => [s.name, fmt(perMonth(s)), fmt(perYear(s))]), month: fmt(all), year: fmt(sum(subs, perYear)), cutMonth: fmt(all - kept), cutYear: fmt(sum(subs.filter((s) => !s.keep), perYear)), keptMonth: fmt(kept), five: [fmt(all * 60), fmt(kept * 60)] }));

const months = Array.from({ length: 61 }, (_, i) => i);
const fig = chart({
  title: 'Running total paid over five years', xLabel: 'Months from today', yLabel: 'Total paid',
  series: [
    { name: 'Keep all six', kind: 'line', x: months, y: months.map((m) => +(all * m).toFixed(2)) },
    { name: 'After cutting two', kind: 'line', x: months, y: months.map((m) => +(kept * m).toFixed(2)) },
  ],
  xTicks: [0, 12, 24, 36, 48, 60], xDomain: [0, 60], yDomain: [0, 6000], height: 280,
  desc: `At ${fmt(all)} a month the list costs ${fmt(all * 60)} over five years; cutting two subscriptions brings it to ${fmt(kept * 60)}.`,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'total', figure(fig, 'The example list as an average monthly cost (weekly x 52 / 12, yearly / 12, as the tracker counts it), added up month by month. Real charges land on renewal days, so the true line has small steps.'));
  fs.writeFileSync(ART, md);
  console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
