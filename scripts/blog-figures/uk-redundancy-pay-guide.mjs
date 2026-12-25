// Figure for src/blog/guides/uk-redundancy-pay.md, made with the calculator's own maths (src/lib/money/uk-redundancy-pay.ts).
// Run: node --experimental-transform-types scripts/blog-figures/uk-redundancy-pay-guide.mjs
import fs from 'node:fs';
import { redundancy } from '../../src/lib/money/uk-redundancy-pay.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/uk-redundancy-pay.md', import.meta.url);
console.log(redundancy({ age: 52, years: 15, weekly: 700 }));
const Y = Array.from({ length: 19 }, (_, i) => i + 2);
const at = (weekly) => Y.map((years) => +(redundancy({ age: 45, years, weekly }).total / 1000).toFixed(2));
const a = at(500), b = at(900);
const fig = chart({
  title: 'Statutory redundancy pay by years of service, age 45', xLabel: 'Full years of service', yLabel: 'Pay (£ thousands)',
  series: [{ name: '£500 a week', kind: 'line', x: Y, y: a }, { name: '£900 a week (capped at £751)', kind: 'line', x: Y, y: b, dash: '5 4' }],
  xDomain: [2, 20], yDomain: [0, 24], xFmt: (t) => t + ' yrs', height: 280,
  desc: `For a 45-year-old, pay at 10 years is £${a[8]}k on £500 a week and £${b[8]}k on £900 a week; at 20 years it is £${a[18]}k and £${b[18]}k.`,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'years', figure(fig, 'Statutory redundancy pay from redundancy() in the redundancy pay tool for a 45-year-old, 2 to 20 years of service. The £900 line uses the £751 cap, so it is only 1.5 times the £500 line.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
