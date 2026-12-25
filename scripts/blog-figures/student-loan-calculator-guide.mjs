// Figures for src/blog/guides/student-loan-calculator.md, made with the Student loan calculator's own code
// (src/lib/money/uk-student-loan.ts: simulate, monthlyDeduction; thresholds from src/lib/money/uk-income-tax.ts).
// Run: node scripts/blog-figures/student-loan-calculator-guide.mjs   (rewrites the charts inside the guide)
import fs from 'node:fs';
import { simulate, monthlyDeduction } from '../../src/lib/money/uk-student-loan.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/student-loan-calculator.md', import.meta.url);
const run = (salary, growth = 3, thresholdGrowth = 3) => simulate({ salary, growth, thresholdGrowth, loans: [{ plan: 'plan5', balance: 50000, rate: 4.1, yearsUsed: 0 }] });
const pick = (r) => ({ paid: r.loans[0].paid, interest: r.loans[0].interest, years: r.loans[0].years, off: r.loans[0].writtenOff });
console.log(JSON.stringify({ m32: monthlyDeduction('plan5', 32000), m45: monthlyDeduction('plan5', 45000), a32: pick(run(32000)), a45: pick(run(45000)), a32b: pick(run(32000, 4, 2)) }));

// Figure: total repaid and written off by starting salary.
const sal = Array.from({ length: 31 }, (_, i) => 20000 + i * 2000); // £20,000 to £80,000
const res = sal.map((s) => pick(run(s)));
const k = (v) => +(v / 1000).toFixed(2);
const top = res.reduce((b, r, i) => (r.paid > res[b].paid ? i : b), 0);
const fig = chart({
  title: 'Plan 5, £50,000: what you repay by starting salary', xLabel: 'Starting salary (£ thousand)', yLabel: '£ thousand over the loan',
  series: [{ name: 'Repaid', kind: 'line', x: sal.map(k), y: res.map((r) => k(r.paid)) }, { name: 'Written off', kind: 'line', x: sal.map(k), y: res.map((r) => k(r.off)) }],
  xDomain: [20, 80], yDomain: [0, 275], hlines: [{ y: 50, text: 'amount borrowed' }], height: 270,
  desc: `With pay and thresholds both rising 3 percent a year, total repayments climb from £${k(res[0].paid)}k at £20,000 to a peak of about £${Math.round(k(res[top].paid))}k at £${k(sal[top])}k, then fall as higher earners clear the loan sooner.`,
});
console.log(JSON.stringify(res.map((r, i) => [sal[i], r.paid, r.off, r.years])));
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'salary', figure(fig, 'simulate() run for a £50,000 Plan 5 loan at 4.1 % interest, with pay and thresholds both rising 3 % a year, at every £2,000 of starting salary from £20,000 to £80,000. Guesses, not forecasts; check the official source for current rates.'));
  fs.writeFileSync(ART, md);
  console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
