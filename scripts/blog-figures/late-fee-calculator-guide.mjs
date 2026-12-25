// Figure for src/blog/guides/late-fee-calculator.md, from src/lib/everyday/late-fee-calculator.ts.
// Run: node --experimental-transform-types scripts/blog-figures/late-fee-calculator-guide.mjs
import fs from 'node:fs';
import { series } from '../../src/lib/everyday/late-fee-calculator.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/late-fee-calculator.md', import.meta.url);
const D = Array.from({ length: 13 }, (_, i) => i * 30 + 1);
const base = { amount: 1000, due: '', asOf: '', method: 'statutory', rate: 0, baseRate: 4, premium: 8, flatFee: 0, fixedSum: true };
const stat = series(base, D), statNoFixed = series({ ...base, fixedSum: false }, D), monthly = series({ ...base, method: 'monthly', rate: 1.5, fixedSum: false }, D);
console.log(stat.join(','), monthly.join(','));
const fig = chart({
  title: 'Added to a 1,000 invoice by days late', xLabel: 'Days late', yLabel: 'Interest and fees added',
  series: [
    { name: 'UK 8% + 4% base, with the 70 fixed sum', kind: 'line', x: D, y: stat },
    { name: 'UK 8% + 4% base, interest only', kind: 'line', x: D, y: statNoFixed },
    { name: '1.5% a month, no fixed fee', kind: 'line', x: D, y: monthly },
  ],
  xDomain: [1, 361], yDomain: [0, 200], height: 290,
  desc: `After 90 days: UK rule ${stat[3]} with the fixed sum, interest only ${statNoFixed[3]}; 1.5% a month ${monthly[3]}. After a year: ${stat[12]}, ${statNoFixed[12]}, ${monthly[12]}.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'late', figure(fig, 'From series() in the Late fee calculator, base rate 4% as an example (type the current rate on the page). The fixed sum is a one-off step at the start; after that every line grows by the same amount each day, because the interest is simple, not compounded.'));
fs.writeFileSync(ART, md); console.log('chart KB', (fig.length / 1024).toFixed(1));
