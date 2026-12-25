// Figure for src/blog/guides/mortgage-stress-test.md, made with the stress test's own maths (src/lib/money/mortgage-stress-test.ts).
// Run: node --experimental-transform-types scripts/blog-figures/mortgage-stress-test-guide.mjs
import fs from 'node:fs';
import { stress } from '../../src/lib/money/mortgage-stress-test.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/mortgage-stress-test.md', import.meta.url);
const base = { income: 120000, debts: 500, tax: 350, heat: 120, condo: 0, rate: 4.5, years: 25, down: 100000 };
const s = stress(base);
console.log(s.qRate, s.loan.toFixed(2), s.price.toFixed(2), s.payContract.toFixed(2));
// Largest mortgage by contract rate, with the test and with the test switched off (buffer 0, floor 0).
const R = [2, 2.5, 3, 3.5, 4, 4.5, 5, 5.5, 6, 6.5, 7, 7.5, 8];
const tested = R.map((rate) => +(stress({ ...base, rate }).loan / 1000).toFixed(1));
const untested = R.map((rate) => +(stress({ ...base, rate, buffer: 0, floor: 0 }).loan / 1000).toFixed(1));
console.log(tested.join(','), '\n', untested.join(','));
const fig = chart({
  title: 'Largest mortgage by contract rate', xLabel: 'Contract rate', yLabel: 'Largest mortgage ($ thousands)',
  series: [{ name: 'With the stress test', kind: 'line', x: R, y: tested }, { name: 'Without it', kind: 'line', x: R, y: untested, dash: '5 4' }],
  xDomain: [2, 8], yDomain: [0, 900], xFmt: (t) => t + ' %', height: 280,
  desc: `For income of $120,000 the largest mortgage at a 4.5 % contract rate is $${tested[5]}k with the test and $${untested[5]}k without it; at 2 % the test is the 5.25 % floor, giving $${tested[0]}k against $${untested[0]}k.`,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'rate', figure(fig, 'Largest mortgage for the worked example (income $120,000, $500 of debts, $470 a month of tax and heat, 25 years) at contract rates from 2 % to 8 %, from stress() in the stress test tool. The solid line qualifies you at the greater of the rate plus 2 % or 5.25 %, so it is flat below 3.25 % where the floor applies. The dashed line tests the same limits at the contract rate itself. Limits and rules can change: check the official source.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
