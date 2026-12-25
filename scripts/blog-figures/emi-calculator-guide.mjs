// Figures for src/blog/guides/emi-calculator.md, made with the EMI calculator's own maths
// (src/lib/money3/emi.ts: emi, schedule, yearly).
// Run: node --experimental-transform-types scripts/blog-figures/emi-calculator-guide.mjs
import fs from 'node:fs';
import { emi, schedule, yearly } from '../../src/lib/money3/emi.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/emi-calculator.md', import.meta.url);
const P = 2500000, R = 9, N = 180, prep = [{ month: 24, amount: 200000 }];
const base = schedule(P, R, N, [], 'tenure'), keepEmi = schedule(P, R, N, prep, 'tenure'), keepEnd = schedule(P, R, N, prep, 'emi');
const y1 = yearly(base.rows)[0];
console.log({ emi: emi(P, R, N).toFixed(2), paid: base.totalPaid.toFixed(2), int: base.totalInterest.toFixed(2), first: base.rows[0], lastInt: base.rows.at(-1).interest.toFixed(2), y1pay: y1.pay.toFixed(2), y1int: y1.interest.toFixed(2),
  bal24: base.rows[23].balance.toFixed(2), keepEmi: [keepEmi.months, keepEmi.lastEmi.toFixed(2), keepEmi.totalInterest.toFixed(2), (base.totalInterest - keepEmi.totalInterest).toFixed(2)],
  keepEnd: [keepEnd.months, keepEnd.rows[24].pay.toFixed(2), keepEnd.totalInterest.toFixed(2), (base.totalInterest - keepEnd.totalInterest).toFixed(2)] });

const m = base.rows.map((r) => r.month);
const fig1 = chart({
  title: 'Inside each EMI of ₹25,356.66', xLabel: 'Month', yLabel: 'Rupees',
  series: [
    { name: 'Interest', kind: 'line', x: m, y: base.rows.map((r) => +r.interest.toFixed(2)) },
    { name: 'Principal', kind: 'line', x: m, y: base.rows.map((r) => +r.principal.toFixed(2)), dash: '6 4' },
  ],
  xDomain: [1, 180], yDomain: [0, 26000], height: 250,
  desc: `Month 1 is ₹18,750 interest and ₹6,606.66 principal; the two cross in month ${base.rows.find((r) => r.principal > r.interest).month}; month 180 is ₹188.76 interest.`,
});
const lak = (rows) => rows.map((r) => +(r.balance / 100000).toFixed(3));
const fig2 = chart({
  title: 'Balance owed, with and without a ₹2 lakh prepayment', xLabel: 'Month', yLabel: 'Balance (₹ lakh)',
  series: [
    { name: 'No prepayment', kind: 'line', x: m, y: lak(base.rows), colour: 'var(--muted)' },
    { name: 'Keep the EMI', kind: 'line', x: keepEmi.rows.map((r) => r.month), y: lak(keepEmi.rows) },
    { name: 'Keep the end date', kind: 'line', x: keepEnd.rows.map((r) => r.month), y: lak(keepEnd.rows), dash: '6 4' },
  ],
  xDomain: [1, 180], yDomain: [0, 26], height: 260,
  desc: `After a ₹2,00,000 prepayment at month 24, keeping the EMI clears the loan in ${keepEmi.months} months; keeping the end date lowers the EMI to ₹${keepEnd.rows[24].pay.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} and still ends at month 180.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'split', figure(fig1, 'Interest and principal in each of Priya\'s 180 EMIs (₹25,00,000 at 9% for 15 years), from the calculator\'s schedule(). Interest falls as the balance falls, so principal takes a bigger share every month.'));
md = inject(md, 'balance', figure(fig2, 'The same loan\'s balance month by month with no prepayment, and with ₹2,00,000 paid after EMI 24 in each of the two modes. Worked out with schedule().'));
fs.writeFileSync(ART, md);
console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
