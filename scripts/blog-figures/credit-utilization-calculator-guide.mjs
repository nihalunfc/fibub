// Figure for src/blog/guides/credit-utilization-calculator.md, from src/lib/everyday/credit-utilization-calculator.ts.
// Run: node --experimental-transform-types scripts/blog-figures/credit-utilization-calculator-guide.mjs
import fs from 'node:fs';
import { utilization } from '../../src/lib/everyday/credit-utilization-calculator.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/credit-utilization-calculator.md', import.meta.url);
const X = [0, 250, 500, 750, 1000, 1250, 1500, 1750, 2000, 2250, 2500, 2750, 3000];
const pct = (paid) => +utilization([{ name: 'A', balance: 3300 - paid, limit: 14500 }], 30).rows[0].pct.toFixed(2);
const y = X.map(pct);
const r = utilization([{ name: 'Visa', balance: 2400, limit: 5000 }, { name: 'Store', balance: 600, limit: 1500 }, { name: 'MC', balance: 300, limit: 8000 }], 10);
console.log(y.join(','), r.payOverall, r.overall);
const fig = chart({
  title: 'Overall utilization as you pay down 3,300 of balances', xLabel: 'Total paid before the statement closes', yLabel: 'Overall utilization',
  series: [{ name: 'Overall', kind: 'line', x: X, y }],
  xDomain: [0, 3000], yDomain: [0, 25], yFmt: (t) => t + '%', hlines: [{ y: 10, text: '10% rule of thumb' }], height: 280,
  desc: `With 3,300 owed on 14,500 of limits you start at ${y[0]}% and reach 10% after paying ${r.payOverall}.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'paydown', figure(fig, 'From utilization() in the credit utilization calculator: 3,300 owed across three cards with 14,500 of limits. Each 145 paid lowers the overall figure by one percentage point, and 1,850 reaches 10%. The overall figure starts below 30%, which is why the per-card view matters: two cards are still above it.'));
fs.writeFileSync(ART, md); console.log('chart KB', (fig.length / 1024).toFixed(1));
