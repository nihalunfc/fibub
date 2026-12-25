// Figure for src/blog/guides/401k-calculator.md, made with the 401(k) calculator's own maths (src/lib/money/k401.ts).
// Run: node scripts/blog-figures/401k-calculator-guide.mjs   (rechecks the worked example and rewrites the chart)
import fs from 'node:fs';
import { MATCHES, grow, yearNow } from '../../src/lib/money/k401.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/401k-calculator.md', import.meta.url);
const dana = { age: 40, retire: 67, salary: 80000, pct: 4, tiers: MATCHES.half6.tiers, balance: 40000, ret: 5, raise: 2, infl: 2.5, marginal: 12 };
for (const pct of [4, 6]) console.log(pct, JSON.stringify(yearNow({ ...dana, pct })), JSON.stringify({ ...grow({ ...dana, pct }), rows: undefined }));

// Balance at 67 for 0 % to 12 % of pay, with Dana's match (50 % of the first 6 %) and with no match at all.
const P = Array.from({ length: 13 }, (_, i) => i);
const withMatch = P.map((pct) => +(grow({ ...dana, pct }).balance / 1000).toFixed(1));
const noMatch = P.map((pct) => +(grow({ ...dana, pct, tiers: MATCHES.none.tiers }).balance / 1000).toFixed(1));
console.log('match', withMatch.join(','), '\nnone ', noMatch.join(','));
const fig = chart({
  title: 'Balance at 67 by percent of pay put in', xLabel: 'Percent of pay Dana puts in', yLabel: 'Balance at 67 ($ thousands)',
  series: [{ name: '50 % of the first 6 % match', kind: 'line', x: P, y: withMatch }, { name: 'No match', kind: 'line', x: P, y: noMatch, dash: '5 4' }],
  xDomain: [0, 12], yDomain: [0, 1200], vlines: [{ x: 6, text: 'match ends at 6 %' }], xFmt: (t) => t + ' %', height: 280,
  desc: `Dana's balance at 67 rises from $${withMatch[0]}k at 0 % to $${withMatch[4]}k at 4 %, $${withMatch[6]}k at 6 % and $${withMatch[12]}k at 12 %; without a match it would be $${noMatch[6]}k at 6 %.`,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'percent', figure(fig, 'Dana\'s balance at 67 for each percent of pay from 0 % to 12 %, from grow() in the 401(k) calculator, with her inputs from the worked example. The solid line is steeper up to 6 % because each dollar she adds there brings 50 cents of match; past 6 % both lines rise at the same pace. Returns are an assumption, not a forecast.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
