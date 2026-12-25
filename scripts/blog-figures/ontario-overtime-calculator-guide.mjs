// Figures for src/blog/guides/ontario-overtime-calculator.md, made with the Ontario overtime checker's own code
// (src/lib/money/ontario-pay.ts: ontarioPay, splitHours).
// Run: node scripts/blog-figures/ontario-overtime-calculator-guide.mjs   (rewrites the charts inside the guide)
import fs from 'node:fs';
import { ontarioPay } from '../../src/lib/money/ontario-pay.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/ontario-overtime-calculator.md', import.meta.url);
const RATE = 18.5; // our example wage, $ an hour

// Figure 1: one week's gross pay at $18.50 for 30 to 60 hours, with Ontario overtime and at straight time.
const hrs = Array.from({ length: 31 }, (_, i) => 30 + i);
const withOt = hrs.map((h) => ontarioPay({ rate: RATE, weeks: [h], averaging: false }).expected);
const flat = hrs.map((h) => +(h * RATE).toFixed(2));
// Figure 2: two weeks that add up to 90 hours, split differently; overtime pay with and without an averaging agreement.
const w1 = Array.from({ length: 11 }, (_, i) => 40 + i); // week 1: 40 to 50 hours, week 2: the rest of 90
const sep = w1.map((h) => ontarioPay({ rate: RATE, weeks: [h, 90 - h], averaging: false }).otPay);
const avg = w1.map((h) => ontarioPay({ rate: RATE, weeks: [h, 90 - h], averaging: true }).otPay);
console.log(JSON.stringify({ ex: ontarioPay({ rate: RATE, weeks: [48, 42], averaging: false, paid: 1665 }), exAvg: ontarioPay({ rate: RATE, weeks: [48, 42], averaging: true }), at50: withOt[20], flat50: flat[20], sep, avg }));
const fig1 = chart({
  title: `One week's gross pay at $${RATE.toFixed(2)} an hour`, xLabel: 'Hours worked in the week', yLabel: 'Gross pay ($)',
  series: [{ name: 'With overtime after 44 h', kind: 'line', x: hrs, y: withOt }, { name: 'All hours at the regular rate', kind: 'line', x: hrs, y: flat, dash: '5 4' }],
  xDomain: [30, 60], yDomain: [500, 1300], vlines: [{ x: 44, text: '44 h' }], height: 270,
  desc: 'Pay rises by 18.50 dollars an hour up to 44 hours and by 27.75 dollars an hour after; at 60 hours it is 1,258 dollars instead of 1,110.',
});
const fig2 = chart({
  title: 'Overtime pay for 90 hours over two weeks', xLabel: 'Hours in week 1 (week 2 is 90 minus this)', yLabel: 'Overtime pay ($)',
  series: [{ name: 'Weeks judged one by one', kind: 'line', x: w1, y: sep }, { name: 'Averaging agreement', kind: 'line', x: w1, y: avg }],
  xDomain: [40, 50], yDomain: [0, 200], height: 250,
  desc: 'With averaging, 90 hours over two weeks always give 2 overtime hours, 55.50 dollars. Judged week by week, overtime pay grows from 55.50 dollars at a 45 and 45 split to 166.50 dollars at a 50 and 40 split.',
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'week', figure(fig1, 'Gross pay for one week from the checker\'s ontarioPay() at $18.50 an hour, overtime at 1.5 times after 44 hours, against the same hours all at the regular rate.'));
  md = inject(md, 'averaging', figure(fig2, 'The same 90 hours split differently between two weeks, run through ontarioPay() with and without averaging. Judged week by week, whichever week goes over 44 hours earns overtime, so an uneven split pays more.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
