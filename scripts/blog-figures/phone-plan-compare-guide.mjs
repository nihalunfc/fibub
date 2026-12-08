// Figure for src/blog/guides/phone-plan-compare.md, made with the tool's own maths (src/lib/everyday/phone-plan-compare.ts).
// Run: node --experimental-transform-types scripts/blog-figures/phone-plan-compare-guide.mjs
import fs from 'node:fs';
import { planCost } from '../../src/lib/everyday/phone-plan-compare.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/phone-plan-compare.md', import.meta.url);
// Made-up plans for the guide: a phone on a 24-month payment plan vs the same phone bought outright with a SIM-only plan
const P = [
  { name: 'Bundle', fee: 50, dataGb: 20, extraPerGb: 0, devicePerMonth: 35, deviceMonths: 24, upfront: 0, oneTime: 40 },
  { name: 'SIM-only', fee: 25, dataGb: 15, extraPerGb: 0, devicePerMonth: 0, deviceMonths: 0, upfront: 800, oneTime: 0 },
];
const at = (p, months) => planCost(p, { months, useGb: 12, taxPct: 0, plans: P });
for (const m of [12, 24, 36]) console.log(m, P.map((p) => at(p, m).total.toFixed(2)), P.map((p) => at(p, m).perMonth.toFixed(2)));
const X = Array.from({ length: 37 }, (_, i) => i);
const fig = chart({
  title: 'Total paid, month by month', xLabel: 'Months', yLabel: 'Total paid',
  series: P.map((p) => ({ name: p.name, kind: 'line', x: X.slice(1), y: X.slice(1).map((m) => +at(p, m).total.toFixed(2)) })),
  xDomain: [0, 36], yDomain: [0, 3000], height: 300, xTicks: [0, 6, 12, 18, 24, 30, 36],
  desc: 'The SIM-only line starts at 825 because the phone is paid up front, then rises slowly. The bundle starts low and rises at 85 a month until the phone is paid off at 24 months. They cross at about 13 months; at 24 months the bundle is 2,080 and SIM-only 1,400.',
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'total', figure(fig, 'Totals from planCost() in src/lib/everyday/phone-plan-compare.ts for two made-up plans, tax left at 0. No real company or price.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
