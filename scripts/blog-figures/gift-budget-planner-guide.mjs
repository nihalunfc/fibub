// Figure for src/blog/guides/gift-budget-planner.md. The planner's arithmetic lives only inside
// src/tools/gift-budget-planner/Tool.astro, so its `num()` reader and the sums in `totals()` are copied here
// line for line (the DOM writes are replaced by a returned object).
// Run: node scripts/blog-figures/gift-budget-planner-guide.mjs
import fs from 'node:fs';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/gift-budget-planner.md', import.meta.url);
// Copied from Tool.astro:
const num = (s) => { const v = Number(String(s).replace(/,/g, '')); return Number.isFinite(v) && v > 0 ? v : 0; };
const totals = (list, total) => {
  const tot = num(total);
  const planned = list.reduce((a, p) => a + num(p.budget), 0), spent = list.reduce((a, p) => a + num(p.spent), 0);
  const over = list.filter((p) => num(p.spent) > num(p.budget) && num(p.spent) > 0);
  return { tot, planned, spent, left: tot - spent, unplanned: tot - planned, over: over.map((p) => [p.name, num(p.spent) - num(p.budget)]) };
};

const list = [['Partner', 120, 95], ['Mum', 60, 72], ['Dad', 60, 0], ['Sister', 40, 38], ['Niece A', 25, 25], ['Niece B', 25, 0], ['Office swap', 20, 20]]
  .map(([name, budget, spent]) => ({ name, budget: String(budget), spent: String(spent), idea: '', status: 'Idea' }));
const t = totals(list, '400');
const landing = list.reduce((a, p) => a + Math.max(num(p.budget), num(p.spent)), 0); // the article's own extra sum, not shown by the tool
console.log(t, { landing });
const xs = list.map((_, i) => i + 1);
const svg = chart({
  title: `Gift budget 400: spent ${t.spent}, planned ${t.planned}`, xLabel: 'Person', yLabel: 'Amount',
  series: [
    { name: 'Budget', kind: 'dots', x: xs, y: list.map((p) => num(p.budget)), size: 6, colour: 'var(--muted)' },
    { name: 'Spent so far', kind: 'dots', x: xs, y: list.map((p) => num(p.spent)), size: 4, colour: 'var(--c-blog)' },
  ],
  xTicks: xs, xFmt: (i) => (list[i - 1]?.name ?? '').replace('Office swap', 'Office'), xDomain: [0.5, 7.5], yDomain: [0, 130], height: 260,
  desc: `Seven people with budgets totalling ${t.planned} and ${t.spent} spent so far; only ${t.over.map(([n, v]) => `${n} (over by ${v})`).join(', ')} is above budget.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'people', figure(svg, 'Budget (large grey dots) and amount spent so far (small dots) for each person in the worked example, from the planner\'s own sums. A spent dot above the budget dot means that person is over budget.'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (svg.length / 1024).toFixed(1) + ' KB');
