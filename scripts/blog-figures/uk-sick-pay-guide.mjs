// Figure for src/blog/guides/uk-sick-pay.md, made with the calculator's own maths (src/lib/money/uk-sick-pay.ts).
// Run: node --experimental-transform-types scripts/blog-figures/uk-sick-pay-guide.mjs
import fs from 'node:fs';
import { ssp } from '../../src/lib/money/uk-sick-pay.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/uk-sick-pay.md', import.meta.url);
console.log(ssp({ avg: 140, daysPerWeek: 4, daysOff: 8 }).total, ssp({ avg: 400, daysPerWeek: 4, daysOff: 8 }).total);
const X = Array.from({ length: 16 }, (_, i) => i * 20);
const weekly = X.map((avg) => ssp({ avg, daysPerWeek: 5, daysOff: 5 }).weekly);
const fig = chart({
  title: 'Weekly SSP by average weekly earnings', xLabel: 'Average weekly earnings (£)', yLabel: 'Weekly SSP (£)',
  series: [{ name: 'SSP a week', kind: 'line', x: X, y: weekly }],
  xDomain: [0, 300], yDomain: [0, 140], vlines: [{ x: 154.06, text: '£154.06: 80% meets £123.25' }], xFmt: (t) => '£' + t, height: 280,
  desc: `Weekly SSP is £${weekly[2]} at £40 a week, £${weekly[5]} at £100 a week and £${weekly[15]} at £300 a week, flat at £123.25 above about £154 a week.`,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'weekly', figure(fig, 'Weekly Statutory Sick Pay for 2026/27 from ssp() in the sick pay tool. Below about £154 a week of pay, SSP is 80% of pay; above it, SSP stays at the flat £123.25.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
