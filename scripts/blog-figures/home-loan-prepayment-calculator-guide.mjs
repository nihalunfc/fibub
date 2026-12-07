// Figure for src/blog/guides/home-loan-prepayment-calculator.md, made with the calculator's own maths
// (src/lib/money/prepayment.ts: compare(), on the schedule in src/lib/money3/emi.ts).
// Run: node --experimental-transform-types scripts/blog-figures/home-loan-prepayment-calculator-guide.mjs
import fs from 'node:fs';
import { compare } from '../../src/lib/money/prepayment.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/home-loan-prepayment-calculator.md', import.meta.url);
const deepa = { principal: 3000000, rate: 8.75, months: 180, oneOff: 0, oneOffMonth: 1, regular: 50000, every: 12, from: 12, mode: 'tenure', invest: 8.75, taxRate: 20 };
const c = compare(deepa);
const r0 = (v) => Math.round(v);
console.log({ emi: c.base.emi.toFixed(2), baseInt: r0(c.base.totalInterest), months: c.after.months, saved: c.monthsSaved, preps: c.after.rows.filter((r) => r.prepay > 0).length, prepaid: r0(c.prepaid), afterInt: r0(c.after.totalInterest), intSaved: r0(c.interestSaved), year1: r0(c.baseYears[0].interest), taxLost: r0(c.taxLost) });
for (const inv of [7, 8.75, 9.5]) console.log(inv, r0(compare({ ...deepa, invest: inv }).race.diff));
const e = compare({ ...deepa, mode: 'emi' }); console.log({ emiModeSaved: r0(e.interestSaved), lastEmi: r0(e.newEmi) });
// Balance at the end of each year, with and without the prepayments, and with the lower-EMI choice.
const yearEnd = (rows) => Array.from({ length: 16 }, (_, y) => (y === 0 ? 30 : +((rows[y * 12 - 1]?.balance ?? 0) / 1e5).toFixed(2)));
const yrs = Array.from({ length: 16 }, (_, y) => y);
const a = yearEnd(c.base.rows), b = yearEnd(c.after.rows), m = yearEnd(e.after.rows);
console.log(a, b, m);
const svg = chart({
  title: '₹30 lakh at 8.75% over 15 years, ₹50,000 prepaid a year', xLabel: 'Years from now', yLabel: 'Balance left (₹ lakh)',
  series: [{ name: 'No prepayment', kind: 'line', x: yrs, y: a, dash: '6 4', colour: 'var(--muted)' }, { name: 'Prepay, same EMI', kind: 'line', x: yrs, y: b }, { name: 'Prepay, lower EMI', kind: 'line', x: yrs, y: m, dash: '2 3', colour: 'var(--c-tools)' }],
  xDomain: [0, 15], yDomain: [0, 32], height: 260, xTicks: [0, 3, 6, 9, 12, 15],
  desc: `After 5 years the balance is ₹${a[5]} lakh without prepaying, ₹${b[5]} lakh prepaying with the same EMI and ₹${m[5]} lakh with a lower EMI; with the same EMI the loan is gone after 12 years.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'balance', figure(svg, 'Deepa\'s loan balance at the end of each year: no prepayment, ₹50,000 a year from month 12 keeping the EMI, and the same prepayments lowering the EMI instead. Worked out with the calculator\'s compare() function.'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (svg.length / 1024).toFixed(1) + ' KB');
