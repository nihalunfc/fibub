// Figure for src/blog/guides/heloc-calculator.md, from src/lib/everyday/heloc-calculator.ts.
// Run: node --experimental-transform-types scripts/blog-figures/heloc-calculator-guide.mjs
import fs from 'node:fs';
import { heloc } from '../../src/lib/everyday/heloc-calculator.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/heloc-calculator.md', import.meta.url);
const M = Array.from({ length: 13 }, (_, i) => i * 50000); // mortgage balance 0..600,000
const lim = (cltv, hmax) => M.map((m) => heloc({ value: 600000, mortgage: m, maxCombinedPct: cltv, maxHelocPct: hmax, draw: 0, ratePct: 8, repayYears: 20 }).limit);
const us = lim(80, null), ca = lim(80, 65);
console.log(us.join(','), ca.join(','));
const fig = chart({
  title: 'HELOC limit on a 600,000 home', xLabel: 'Mortgage balance', yLabel: 'HELOC limit',
  series: [{ name: 'US style: 80% combined', kind: 'line', x: M, y: us }, { name: 'Canada: 65% cap, 80% combined', kind: 'line', x: M, y: ca }],
  xDomain: [0, 600000], yDomain: [0, 500000], xFmt: (t) => t / 1000 + 'k', yFmt: (t) => t / 1000 + 'k', height: 290,
  desc: `With no mortgage the Canadian limit is ${ca[0]} against ${us[0]} for an 80% rule; the lines meet at a mortgage of 90,000 and then fall together to 0 at 480,000.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'limit', figure(fig, 'From heloc() in the HELOC calculator. The limit is the smaller of the 65% cap (390,000 here, Canada only) and 80% of value minus the mortgage. Above a 90,000 mortgage both rules give the same answer.'));
fs.writeFileSync(ART, md); console.log('chart KB', (fig.length / 1024).toFixed(1));
