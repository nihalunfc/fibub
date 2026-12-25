// Figure for src/blog/guides/car-lease-calculator.md, made with src/lib/everyday/car-lease-calculator.ts.
// Run: node --experimental-transform-types scripts/blog-figures/car-lease-calculator-guide.mjs
import fs from 'node:fs';
import { lease } from '../../src/lib/everyday/car-lease-calculator.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/car-lease-calculator.md', import.meta.url);
const R = [50, 52, 54, 56, 58, 60, 62, 64, 66, 68, 70];
const base = { msrp: 35000, price: 33000, rateIsApr: false, months: 36, down: 2000, fees: 900, feesInLease: true, taxPct: 7 };
const pay = (mf, r) => lease({ ...base, rate: mf, residualPct: r }).payment;
const s = (mf, dash) => ({ name: `Money factor ${mf}`, kind: 'line', x: R, y: R.map((r) => pay(mf, r)), dash });
console.log(pay(0.0015, 60).toFixed(2), pay(0.0025, 60).toFixed(2), pay(0.0035, 60).toFixed(2), pay(0.0025, 65).toFixed(2));
const fig = chart({
  title: 'Monthly payment by residual value', xLabel: 'Residual (% of sticker price)', yLabel: 'Payment a month (incl. tax)',
  series: [s(0.0015), s(0.0025, '5 4'), s(0.0035, '2 3')], xDomain: [50, 70], xTicks: [50, 55, 60, 65, 70],
  desc: `At a 60% residual the payment is ${pay(0.0015, 60).toFixed(0)}, ${pay(0.0025, 60).toFixed(0)} or ${pay(0.0035, 60).toFixed(0)} a month for money factors 0.0015, 0.0025 and 0.0035.`,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'resid', figure(fig, 'Made with lease() in src/lib/everyday/car-lease-calculator.ts: 33,000 price, 35,000 sticker, 36 months, 2,000 down, 900 fees rolled in, 7% tax.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
