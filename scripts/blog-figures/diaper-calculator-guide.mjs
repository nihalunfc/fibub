// Figure for src/blog/guides/diaper-calculator.md, made with src/lib/everyday/diaper-calculator.ts.
// Run: node --experimental-transform-types scripts/blog-figures/diaper-calculator-guide.mjs
import fs from 'node:fs';
import { BANDS, plan } from '../../src/lib/everyday/diaper-calculator.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/diaper-calculator.md', import.meta.url);
const M = Array.from({ length: 31 }, (_, i) => i);
const total = M.map((m) => plan(0, m, 30, 1, 60, 14).diapers);
const perDay = M.map((m) => (BANDS.find((b) => m >= b.from && m < b.to) ?? BANDS.at(-1)).perDay);
console.log(total[12], total[24], total[30], perDay[0], perDay[30]);
const fig = chart({
  title: 'Diapers used since birth', xLabel: 'Age (months)', yLabel: 'Diapers',
  series: [{ name: 'Running total', kind: 'line', x: M, y: total }],
  xDomain: [0, 30], yDomain: [0, Math.ceil(total[30] / 500) * 500], xTicks: [0, 6, 12, 18, 24, 30],
  desc: `Using the chart's changes per day, about ${total[12]} diapers by 12 months, ${total[24]} by 24 months and ${total[30]} by 30 months.`,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'running', figure(fig, 'Made with plan() in src/lib/everyday/diaper-calculator.ts, with the chart changes per day. The line bends as babies change less often. An estimate.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
