// Figure for src/blog/guides/daily-delivery-bill.md, made with the tool's own maths (src/lib/everyday/daily-delivery-bill.ts).
// Run: node --experimental-transform-types scripts/blog-figures/daily-delivery-bill-guide.mjs
import fs from 'node:fs';
import { itemBill } from '../../src/lib/everyday/daily-delivery-bill.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/daily-delivery-bill.md', import.meta.url);
// February 2027 (28 days): 1 litre of milk at 60 a day, and help at 4,200 a month with 2 paid days off
const offDays = (n) => Object.fromEntries(Array.from({ length: n }, (_, i) => [i + 1, 0]));
const milk = (n) => itemBill({ name: 'Milk', kind: 'unit', qty: 1, rate: 60, days: 'all', paidLeave: 0, marks: offDays(n) }, 2027, 2).total;
const help = (n) => itemBill({ name: 'Help', kind: 'monthly', qty: 1, rate: 4200, days: 'all', paidLeave: 2, marks: offDays(n) }, 2027, 2).total;
console.log(milk(0), milk(4), help(0), help(2), help(5), help(5) - help(2));
const X = Array.from({ length: 11 }, (_, i) => i);
const fig = chart({
  title: 'February 2027 bill as days are skipped', xLabel: 'Days skipped or off in the month', yLabel: 'Amount',
  series: [
    { name: 'House help (2 paid days off)', kind: 'line', x: X, y: X.map((n) => +help(n).toFixed(2)) },
    { name: 'Milk, 1 litre a day', kind: 'line', x: X, y: X.map((n) => +milk(n).toFixed(2)) },
  ],
  xDomain: [0, 10], yDomain: [0, 4500], height: 300,
  desc: 'Milk falls by 60 for every skipped day, from 1,680. House help stays at 4,200 for the first 2 days off, then falls by 150 (4,200 / 28) for each further day, to 3,000 at 10 days.',
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'skip', figure(fig, 'Amounts from itemBill() in src/lib/everyday/daily-delivery-bill.ts for February 2027 (28 days). Prices are made-up examples.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
