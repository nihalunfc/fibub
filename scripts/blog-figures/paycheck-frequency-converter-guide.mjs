// Figure for src/blog/guides/paycheck-frequency-converter.md, from src/lib/everyday/paycheck-frequency-converter.ts.
// Run: node --experimental-transform-types scripts/blog-figures/paycheck-frequency-converter-guide.mjs
import fs from 'node:fs';
import { payDates, monthCounts } from '../../src/lib/everyday/paycheck-frequency-converter.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/paycheck-frequency-converter.md', import.meta.url);
const M = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
const bw = monthCounts(payDates('2026-01-02', 14, 2026)), wk = monthCounts(payDates('2026-01-02', 7, 2026));
console.log(bw.join(','), wk.join(','));
const mon = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];
const fig = chart({
  title: 'Pay dates in each month of 2026', xLabel: 'Month', yLabel: 'Cheques in the month',
  series: [{ name: 'Every two weeks', kind: 'dots', x: M, y: bw, size: 5 }, { name: 'Weekly', kind: 'dots', x: M, y: wk, size: 5 }],
  xDomain: [0.5, 12.5], yDomain: [0, 6], xTicks: M, xFmt: (t) => mon[t - 1], yTicks: [0, 1, 2, 3, 4, 5, 6], height: 280,
  desc: `Paid every two weeks from 2 January 2026, January and July get three cheques and every other month two. Paid weekly, January has ${wk[0]}, and months with five are ${M.filter((m) => wk[m - 1] === 5).join(', ')}.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'months', figure(fig, 'From payDates() and monthCounts() in the paycheck frequency converter, with 2 January 2026 as a pay date. Weekly pay has 52 dates and every-two-weeks pay has 26, so the extra cheques land in a few months only.'));
fs.writeFileSync(ART, md); console.log('chart KB', (fig.length / 1024).toFixed(1));
