// Figure for src/blog/guides/uk-maternity-pay.md, made with the calculator's own maths (src/lib/money/uk-maternity-pay.ts).
// Run: node --experimental-transform-types scripts/blog-figures/uk-maternity-pay-guide.mjs
import fs from 'node:fs';
import { smp } from '../../src/lib/money/uk-maternity-pay.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/uk-maternity-pay.md', import.meta.url);
console.log(smp({ avg: 300, weeksEmployed: 52 }).total);
const X = Array.from({ length: 12 }, (_, i) => 130 + i * 130);
const total = X.map((avg) => smp({ avg, weeksEmployed: 52 }).total);
const all90 = X.map((avg) => +(avg * 0.9 * 39).toFixed(2));
const k = (v) => +(v / 1000).toFixed(1);
const fig = chart({
  title: 'Total SMP over 39 weeks by average weekly pay', xLabel: 'Average weekly earnings (£)', yLabel: 'Total before tax (£ thousands)',
  series: [{ name: 'SMP (6 weeks at 90%, then lower of £194.32 or 90%)', kind: 'line', x: X, y: total.map(k) }, { name: '90% for all 39 weeks', kind: 'line', x: X, y: all90.map(k), dash: '5 4' }],
  xDomain: [130, 1560], yDomain: [0, 55], xFmt: (t) => '£' + t, height: 280,
  desc: `Total SMP is £${total[0]} at £130 a week, £${total[2]} at £390 a week and £${total[11]} at £1,560 a week; paying 90% for all 39 weeks would be £${all90[11]}.`,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'total', figure(fig, 'Total Statutory Maternity Pay for 2026/27 from smp() in the maternity pay tool, for weekly pay from £130 to £1,560. The solid line is the real rule; the dashed line is what 90% for all 39 weeks would give. The gap grows with pay because only the first 6 weeks rise with it.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
