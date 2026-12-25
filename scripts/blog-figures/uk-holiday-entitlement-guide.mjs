// Figure for src/blog/guides/uk-holiday-entitlement.md, made with the calculator's own maths (src/lib/money/uk-holiday-entitlement.ts).
// Run: node --experimental-transform-types scripts/blog-figures/uk-holiday-entitlement-guide.mjs
import fs from 'node:fs';
import { regular, irregular } from '../../src/lib/money/uk-holiday-entitlement.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/uk-holiday-entitlement.md', import.meta.url);
console.log(regular({ daysPerWeek: 4 }), regular({ daysPerWeek: 5, fraction: 7 / 12 }), irregular({ hours: 1500 }));
const D = [1, 2, 3, 4, 5, 6, 7];
const days = D.map((d) => regular({ daysPerWeek: d }).days);
const uncapped = D.map((d) => +(d * 5.6).toFixed(1));
const fig = chart({
  title: 'Statutory holiday days by days worked a week', xLabel: 'Days worked a week', yLabel: 'Days of holiday',
  series: [{ name: 'Statutory holiday (capped at 28)', kind: 'line', x: D, y: days }, { name: '5.6 x days, no cap', kind: 'line', x: D, y: uncapped, dash: '5 4' }],
  xDomain: [1, 7], yDomain: [0, 40], height: 280,
  desc: `Statutory holiday is ${days[0]} day at 1 day a week, ${days[2]} at 3, ${days[4]} at 5 and still ${days[6]} at 7 days, because of the 28-day cap.`,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'days', figure(fig, 'Days of statutory holiday from regular() in the holiday tool, for one to seven days a week. The line rises 5.6 days per extra working day and flattens at the 28-day cap; the dashed line shows 5.6 x days without the cap.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
