// Figure for src/blog/guides/student-loan-repayment-calculator.md, made with the tool's own maths
// (src/lib/money/student-loan.ts: loanPlans, poverty, rapPercent).
// Run: node --experimental-transform-types scripts/blog-figures/student-loan-repayment-calculator-guide.mjs
import fs from 'node:fs';
import { loanPlans, poverty, rapPercent } from '../../src/lib/money/student-loan.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/student-loan-repayment-calculator.md', import.meta.url);
const jordan = { balance: 45000, apr: 6.8, agi: 42000, household: 2, dependents: 1, oldIbr: false, raise: 3 };
console.log(poverty(2), rapPercent(42000), loanPlans(jordan).map((p) => [p.id, p.first.toFixed(2), p.last.toFixed(2), p.total.toFixed(2), p.months, Math.round(p.forgiven)]));

const A = Array.from({ length: 51 }, (_, i) => 20000 + i * 2000);
const plan = (agi, id) => loanPlans({ ...jordan, agi }).find((p) => p.id === id);
const k = (v) => +(v / 1000).toFixed(2);
const fig = chart({
  title: 'Jordan\'s $45,000 loan: total paid by starting income', xLabel: 'Starting AGI ($ thousand), rising 3% a year', yLabel: 'Total paid ($ thousand)',
  series: [
    { name: 'RAP', kind: 'line', x: A.map(k), y: A.map((a) => k(plan(a, 'rap').total)) },
    { name: 'IBR', kind: 'line', x: A.map(k), y: A.map((a) => k(plan(a, 'ibr').total)), dash: '6 4' },
    { name: 'Standard 10 years', kind: 'line', x: A.map(k), y: A.map((a) => k(plan(a, 'std10').total)), dash: '2 3' },
  ],
  xDomain: [20, 120], yDomain: [0, 100], vlines: [{ x: 42, text: '$42k' }], height: 270,
  desc: `At a $42,000 starting income Jordan pays $${Math.round(plan(42000, 'rap').total).toLocaleString('en-US')} on RAP, $${Math.round(plan(42000, 'ibr').total).toLocaleString('en-US')} on IBR (the rest forgiven) and $${Math.round(plan(42000, 'std10').total).toLocaleString('en-US')} on the 10-year standard plan. At $100,000, RAP totals $${Math.round(plan(100000, 'rap').total).toLocaleString('en-US')} and IBR $${Math.round(plan(100000, 'ibr').total).toLocaleString('en-US')}.`,
});
console.log([20000, 30000, 42000, 60000, 80000, 100000, 120000].map((a) => [a, Math.round(plan(a, 'rap').total), plan(a, 'rap').months, Math.round(plan(a, 'ibr').total), Math.round(plan(a, 'ibr').forgiven)]));
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'income', figure(fig, 'Total paid on $45,000 at 6.8% (household of 2, 1 dependent, income up 3% a year) under RAP, IBR and the 10-year standard plan, from the tool\'s loanPlans() for starting incomes of $20,000 to $120,000. Where IBR sits low, much of the balance is forgiven instead. Rules are still changing; check the official source (studentaid.gov).'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
