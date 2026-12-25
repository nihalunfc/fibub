// Figure for src/blog/guides/formula-amount-calculator.md, made with src/lib/everyday/formula-amount-calculator.ts.
// Run: node --experimental-transform-types scripts/blog-figures/formula-amount-calculator-guide.mjs
import fs from 'node:fs';
import { formula } from '../../src/lib/everyday/formula-amount-calculator.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/formula-amount-calculator.md', import.meta.url);
for (const [w, m] of [[10, 2], [16, 6], [9.92, 1]]) { const r = formula({ weightLb: w, months: m }); console.log(w, m, r.dailyOz.toFixed(2), r.feeds, r.perFeedOz.toFixed(2), Math.round(r.dailyMl), Math.round(r.perFeedMl), r.capped); }
const W = Array.from({ length: 33 }, (_, i) => 4 + i * 0.5);
const daily = W.map((w) => formula({ weightLb: w, months: 3 }).dailyOz);
const raw = W.map((w) => formula({ weightLb: w, months: 3 }).rawOz);
const fig = chart({
  title: 'Daily formula by baby weight', xLabel: 'Weight (pounds)', yLabel: 'Fluid ounces a day',
  series: [{ name: 'Rule (2.5 oz a pound)', kind: 'line', x: W, y: raw, dash: '5 4', colour: 'var(--muted)' }, { name: 'Shown by the tool', kind: 'line', x: W, y: daily }],
  xDomain: [4, 20], yDomain: [0, 50], hlines: [{ y: 32, text: 'usual limit 32 oz' }], height: 280,
  desc: `The rule climbs from 10 oz at 4 lb to 50 oz at 20 lb; the tool's answer stops at 32 oz from 12.8 lb.`,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'daily', figure(fig, 'Daily formula from formula() for babies of 4 to 20 pounds. The dashed line is the plain 2.5 fl oz per pound rule; the solid line is held at the usual 32 fl oz limit from 12.8 pounds. An estimate, not medical advice.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
