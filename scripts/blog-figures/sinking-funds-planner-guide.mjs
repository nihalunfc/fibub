// Figure for src/blog/guides/sinking-funds-planner.md. The planner's maths lives only in
// src/tools/sinking-funds-planner/Tool.astro, so monthsBetween(), parse() and calc() are copied from there line for line
// (only the DOM-free parts, with "today" passed in instead of read from the clock).
// Run: node scripts/blog-figures/sinking-funds-planner-guide.mjs   (rewrites the chart inside the guide)
import fs from 'node:fs';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/sinking-funds-planner.md', import.meta.url);
// --- copied from Tool.astro ---
const parse = (s) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s); if (!m) return null; const d = new Date(+m[1], +m[2] - 1, +m[3]); return d.getMonth() === +m[2] - 1 ? d : null; };
const monthsBetween = (a, b) => { if (b <= a) return 0; const m = (b.getFullYear() - a.getFullYear()) * 12 + b.getMonth() - a.getMonth() + (b.getDate() > a.getDate() ? 1 : 0); return Math.max(1, m); };
const calc = (g, today) => {
  const due = parse(g.due), start = parse(g.start) ?? today;
  const remaining = Math.max(0, g.target - g.saved);
  const done = remaining <= 0.005;
  if (!due) return { done, remaining, left: 0, monthly: 0, orig: 0, behind: 0, overdue: false, nodate: true };
  const overdue = due <= today && !done;
  const left = monthsBetween(today, due), total = monthsBetween(start, due);
  const monthly = done || overdue ? 0 : remaining / left;
  const orig = total > 0 ? g.target / total : 0;
  let behind = 0;
  if (!done && !overdue && g.start && start < today && due > start) { const frac = Math.min(1, (today.getTime() - start.getTime()) / (due.getTime() - start.getTime())); behind = Math.max(0, g.target * frac - g.saved); }
  return { done, remaining, left, monthly, orig, behind, overdue, nodate: false };
};
// --- end of copy ---
const TODAY = new Date(2026, 11, 6);
const ex = [
  { name: 'Holiday', target: 1800, saved: 400, due: '2027-08-06', start: '2026-08-06' },
  { name: 'Gifts', target: 600, saved: 0, due: '2027-03-06', start: '' },
  { name: 'Gifts a day later', target: 600, saved: 0, due: '2027-03-07', start: '' },
  { name: 'Car tax', target: 240, saved: 0, due: '2026-12-20', start: '' },
];
for (const g of ex) { const c = calc(g, TODAY); console.log(g.name, c.left, c.monthly.toFixed(2), c.orig.toFixed(2), c.behind.toFixed(2)); }
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const n = [], fresh = [], part = [];
for (let k = 1; k <= 18; k++) { const due = iso(new Date(2026, 11 + k, 6)); n.push(k); fresh.push(+calc({ target: 1800, saved: 0, due, start: '' }, TODAY).monthly.toFixed(2)); part.push(+calc({ target: 1800, saved: 400, due, start: '' }, TODAY).monthly.toFixed(2)); }
const svg = chart({
  title: 'Monthly amount for a 1,800 holiday, by months left', xLabel: 'Months until the due date', yLabel: 'Set aside each month',
  series: [{ name: 'Nothing saved yet', kind: 'line', x: n, y: fresh }, { name: '400 already saved', kind: 'line', x: n, y: part }],
  xDomain: [1, 18], yDomain: [0, 2000], yTicks: [0, 500, 1000, 1500, 2000], vlines: [{ x: 8, text: '8 months: 175' }],
  desc: `From ${fresh[0]} (1 month) to ${fresh[17]} (18 months) with nothing saved; with 400 saved, 175 at 8 months.`, height: 280,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'months', figure(svg, 'The holiday goal (1,800) with the due date moved from 1 to 18 months after 6 December 2026, worked out with the planner\'s own calc() copied from its page.'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (svg.length / 1024).toFixed(1) + ' KB', fresh.slice(0, 3), part.slice(0, 3));
