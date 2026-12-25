// Figure for src/blog/guides/gross-up-calculator.md, from src/lib/everyday/gross-up-calculator.ts.
// Run: node --experimental-transform-types scripts/blog-figures/gross-up-calculator-guide.mjs
import fs from 'node:fs';
import { grossUp } from '../../src/lib/everyday/gross-up-calculator.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/gross-up-calculator.md', import.meta.url);
const X = [0, 10, 20, 30, 40, 50, 60];
const g = X.map((t) => grossUp({ net: 1000, taxPct: t, otherPct: 0, fixed: 0, employerPct: 0 }).gross);
const naive = X.map((t) => +(1000 * (1 + t / 100)).toFixed(2));
console.log(g.join(','), naive.join(','));
const fig = chart({
  title: 'Gross needed to take home 1,000', xLabel: 'Tax rate on the extra money', yLabel: 'Gross amount',
  series: [{ name: 'Gross-up (divide by what you keep)', kind: 'line', x: X, y: g }, { name: 'Simple add-on (1,000 + tax %)', kind: 'line', x: X, y: naive, dash: '5 4' }],
  xDomain: [0, 60], yDomain: [800, 2600], xFmt: (t) => t + '%', height: 290,
  desc: `At 30% tax you need ${g[3]} gross, not ${naive[3]}; at 50% you need ${g[5]} against ${naive[5]}.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'curve', figure(fig, 'From grossUp() in the gross-up calculator, tax only, no other deductions. The gross rises faster than the rate because tax is also due on the gross-up itself: 1 / (1 - rate), not 1 + rate.'));
fs.writeFileSync(ART, md); console.log('chart KB', (fig.length / 1024).toFixed(1));
