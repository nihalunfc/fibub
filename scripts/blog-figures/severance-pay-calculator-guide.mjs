// Figure for src/blog/guides/severance-pay-calculator.md, made with the Severance pay calculator's own code (src/lib/everyday/severance-pay-calculator.ts).
// Run: node --experimental-transform-types scripts/blog-figures/severance-pay-calculator-guide.mjs
import fs from 'node:fs';
import { severance, service, fm } from '../../src/lib/everyday/severance-pay-calculator.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/severance-pay-calculator.md', import.meta.url);
const run = (region, years) => severance({ region, totalMonths: years * 12, weekly: 1000, noticeGiven: 0, payroll: 'yes', daysPerWeek: 5, vacPct: 4 });
console.log(service('2019-03-08', '2026-12-08'), fm(run('ON', 7).total), fm(run('FED', 7).total));
const Y = Array.from({ length: 31 }, (_, i) => i);
const fig = chart({
  title: 'Minimum owed on $1,000 a week, by years of service', xLabel: 'Years of service', yLabel: 'Minimum owed ($)',
  series: [
    { name: 'Ontario: notice + 4% + severance', kind: 'step', x: Y, y: Y.map((y) => run('ON', y).total) },
    { name: 'Ontario: notice and vacation pay only', kind: 'step', x: Y, y: Y.map((y) => run('ON', y).terminationPay + run('ON', y).vacOnNotice), dash: '6 3' },
    { name: 'Federal: notice + severance', kind: 'step', x: Y, y: Y.map((y) => run('FED', y).total), dash: '2 3' },
  ],
  xDomain: [0, 30], yDomain: [0, 40000], height: 300,
  desc: `At 7 years Ontario owes ${fm(run('ON', 7).total)} and the Canada Labour Code ${fm(run('FED', 7).total)}; Ontario's jump at 5 years is severance pay starting.`,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'severance-years', figure(fig, 'Legal minimums for an employee on $1,000 a week fired without cause, from the calculator\'s severance() function with no notice given and an Ontario employer with a payroll of $2.5 million or more. Ontario notice stops at 8 weeks, but severance keeps growing to 26 weeks; the federal line adds 2 days of pay for each year. These are minimums, not what a court may award. Check the official source.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
