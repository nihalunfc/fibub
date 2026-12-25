// Figure for src/blog/guides/refinance-calculator.md, from src/lib/everyday/refinance-calculator.ts.
// Run: node --experimental-transform-types scripts/blog-figures/refinance-calculator-guide.mjs
import fs from 'node:fs';
import { refinance } from '../../src/lib/everyday/refinance-calculator.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/refinance-calculator.md', import.meta.url);
const base = { balance: 300000, oldRatePct: 7, yearsLeft: 25, newRatePct: 5.5, newYears: 25, costs: 4000, penalty: 0, rollIn: false, canada: false };
const r25 = refinance(base), r30 = refinance({ ...base, newYears: 30 });
console.log(r25.monthlySaving, r25.breakEven, r25.netSaved, r30.newPayment, r30.netSaved);
const M = Array.from({ length: 61 }, (_, i) => i);
// Cumulative position for the first five years: payment saving so far minus the cash paid at the start.
const pos = (r) => M.map((m) => +(m * r.monthlySaving - r.cash).toFixed(0));
const fig = chart({
  title: 'Where you stand after refinancing', xLabel: 'Months after refinancing', yLabel: 'Saved so far minus 4,000 costs',
  series: [{ name: '5.5%, 25 years', kind: 'line', x: M, y: pos(r25) }, { name: '5.5%, 30 years', kind: 'line', x: M, y: pos(r30) }],
  xDomain: [0, 60], hlines: [{ y: 0, text: 'break-even line' }], vlines: [{ x: r25.breakEven, text: `month ${r25.breakEven}`, dy: 0 }], height: 290,
  desc: `The 25-year refinance saves ${r25.monthlySaving.toFixed(2)} a month and breaks even in month ${r25.breakEven}.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'breakeven', figure(fig, `From refinance() in the refinance calculator: 300,000 at 7% with 25 years left against 5.5%. Lines show monthly payment savings minus the 4,000 paid in cash. The 30-year line climbs faster (payment ${r30.newPayment.toFixed(2)}) but, over the whole loan, saves only about ${Math.round(r30.netSaved).toLocaleString('en-US')} against ${Math.round(r25.netSaved).toLocaleString('en-US')}.`));
fs.writeFileSync(ART, md); console.log('chart KB', (fig.length / 1024).toFixed(1));
