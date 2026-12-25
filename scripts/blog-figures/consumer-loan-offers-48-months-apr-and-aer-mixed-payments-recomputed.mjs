// Figures for src/blog/discoveries/consumer-loan-offers-48-months-apr-and-aer-mixed-payments-recomputed.md,
// made with the maths of the EMI calculator (#T1107, src/lib/money3/emi.ts) and the Simple interest calculator's
// compound() (#T1110, src/lib/money3/simple.ts).
// Run: node scripts/blog-figures/consumer-loan-offers-48-months-apr-and-aer-mixed-payments-recomputed.mjs
import fs from 'node:fs';
import { chart, figure, inject } from './svg.mjs';
import { emi, schedule } from '../../src/lib/money3/emi.ts';
import { compound } from '../../src/lib/money3/simple.ts';

const ART = new URL('../../src/blog/discoveries/consumer-loan-offers-48-months-apr-and-aer-mixed-payments-recomputed.md', import.meta.url);

// From the paper's Tables 1 and 2: Frączek (2020), J. Risk Financial Manag. 13: 317, doi:10.3390/jrfm13120317 (CC BY 4.0).
// Every offer is 20,000 (PLN, or GBP for the last two) repaid in 48 equal monthly payments.
// [name, printed payment (null = not given), printed APR %, printed interest rate %, printed fee %]
const OFFERS = [
  ['Santander I', 487, 8.13, 7.84, 0],
  ['Credit Agricole II', 511.78, 10.47, 9.99, 0],
  ['CitiHandlowy I', null, 9.34, 7.49, 2.9],
  ['CitiHandlowy II', 500.75, 9.32, 7.49, 2.9],
  ['Alior Bank I', 536, 13.76, 7.49, 10.9],
  ['Alior Bank II', 511.1, 10.40, 9.50, 6.9],
  ['PNB Paribas I', 538, 13.92, 9.99, 6.0],
  ['PNB Paribas II', 514, 10.70, 6.99, 9.9],
  ['HSBC UK', 474.32, 6.7, 6.7, 0],
  ['Barclays', 475.19, 6.8, 6.8, 0],
];
const P = 20000, N = 48;
const r2 = (v) => Math.round(v * 100) / 100, r3 = (v) => Math.round(v * 1000) / 1000;
// Yearly rate (monthly rate x 12) that makes the EMI calculator's emi() equal a payment: bisection on the tool's own formula.
const rateFor = (loan, pay, n = N) => { let lo = 0, hi = 100; for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (emi(loan, m, n) > pay) hi = m; else lo = m; } return lo; };
// Effective annual rate of a nominal yearly rate compounded monthly: the Simple interest calculator's compound(), 100 for 1 year.
const aer = (nominal) => compound(100, nominal, 1, 12) - 100;
// Monthly rate from an effective annual rate (the UK convention): inverse of the line above.
const nominalOf = (A) => (Math.pow(1 + A / 100, 1 / 12) - 1) * 1200;

const rows = OFFERS.map(([name, pay, apr, rate, fee]) => {
  const plain = emi(P, rate, N);                         // fee 0 or paid separately
  const financed = emi(P * (1 + fee / 100), rate, N);    // fee added to the loan and charged interest (paper's 3rd case)
  const spread = plain + (P * fee) / 100 / N;            // fee added to the loan without interest (paper's 4th case)
  const out = { name, pay, apr, rate, fee, plain: r2(plain), financed: r2(financed), spread: r2(spread),
    aerFinanced: r3(aer(rateFor(P, financed))), aprFinanced: r3(rateFor(P, financed)) };
  if (pay) { const nom = rateFor(P, pay); out.nomFromPay = r3(nom); out.aerFromPay = r3(aer(nom)); }
  return out;
});
const uk = [6.7, 6.8].map((A) => ({ A, nominal: r3(nominalOf(A)), pay: r2(emi(P, nominalOf(A), N)), payAtApr: r2(emi(P, A, N)) }));
const pnb84 = r2(emi(P, 6.99, N) + (P * 0.084) / N);
const totals = { santander: (() => { const s = schedule(P, 7.84, N, [], 'tenure'); return { emi: r2(s.emi), interest: r2(s.totalInterest), paid: r2(s.totalPaid) }; })() };
const gap = [5, 10, 15, 20, 30].map((x) => ({ nominal: x, aer: r3(aer(x)), diff: r3(aer(x) - x) }));
console.log(JSON.stringify({ rows, uk, pnb84, totals, gap }, null, 1));

// Figure 1: printed "APR" against the two rates it could mean, offer by offer.
const idx = OFFERS.map((_, i) => i + 1);
const fig1 = chart({
  title: 'What the printed APR matches, offer by offer',
  xLabel: 'Offer (1-8 PLN, 9-10 GBP)', yLabel: 'Rate (% a year)',
  series: [
    { name: 'Printed APR', x: idx, y: rows.map((o) => o.apr), kind: 'dots', colour: 'var(--ink)', size: 5 },
    { name: 'Nominal rate of the printed payment', x: idx, y: rows.map((o) => o.nomFromPay ?? NaN), kind: 'dots', size: 3.2 },
    { name: 'Effective (AER) of it', x: idx, y: rows.map((o) => o.aerFromPay ?? NaN), kind: 'dots', size: 3.2 },
  ],
  xDomain: [0.5, 10.5], yDomain: [6, 15], xTicks: idx, xFmt: (t) => String(t),
  desc: 'For offers 2, 4, 6 and 8 the printed APR sits on the nominal rate of the printed payment; for offers 1, 5, 7, 9 and 10 it sits on the effective annual rate. Offer 3 prints no payment.',
});
// Figure 2: how far the effective annual rate runs above the nominal rate with monthly payments.
const xs = Array.from({ length: 61 }, (_, i) => i * 0.5);
const fig2 = chart({
  title: 'Monthly compounding: effective rate minus nominal rate',
  xLabel: 'Nominal rate (% a year, monthly rate x 12)', yLabel: 'AER minus nominal (points)',
  series: [{ name: 'AER - nominal', x: xs, y: xs.map((x) => r3(aer(x) - x)), kind: 'line' }],
  xDomain: [0, 30], yDomain: [0, 4.5],
  bands: [{ x0: 6.5, x1: 13.2, text: 'rates in the offers' }],
  desc: 'The gap between the effective annual rate and the nominal rate grows from 0 at 0 % to about 0.2 points at 6.5 %, 0.8 points at 13.2 % and 4.5 points at 30 %.',
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'apr', figure(fig1, 'Figure 1. Each offer’s printed APR (large dots) beside the nominal yearly rate that makes the EMI calculator’s formula give the printed payment, and that rate turned into an effective annual rate with the Simple interest calculator’s monthly compounding. Offer 3 prints no payment.'));
md = inject(md, 'gap', figure(fig2, 'Figure 2. How far the effective annual rate (AER) runs above the nominal rate when interest is charged monthly, from the same compounding formula. The shaded band covers the offers’ rates.'));
fs.writeFileSync(ART, md);
