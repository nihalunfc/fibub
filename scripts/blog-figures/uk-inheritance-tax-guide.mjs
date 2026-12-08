// Figure for src/blog/guides/uk-inheritance-tax.md, from src/lib/money/uk-inheritance-tax.ts.
// Run: node --experimental-transform-types scripts/blog-figures/uk-inheritance-tax-guide.mjs
import fs from 'node:fs';
import { iht } from '../../src/lib/money/uk-inheritance-tax.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/uk-inheritance-tax.md', import.meta.url);
const X = []; for (let e = 0; e <= 3500; e += 50) X.push(e); // £ thousand
const t = (e, pct) => Math.round(iht({ estate: Math.max(1, e * 1000), homeToKids: Math.min(e * 1000, 500000), spouse: 0, charity: 0, unusedNrbPct: pct, unusedRnrbPct: pct }).tax / 1000);
const one = X.map((e) => t(e, 0)), two = X.map((e) => t(e, 100));
console.log(t(800, 0), t(2400, 0), t(2400, 100), t(3500, 100));
const fig = chart({
  title: 'Inheritance tax by estate size', xLabel: 'Estate value (£ thousand)', yLabel: 'Tax (£ thousand)',
  series: [{ name: 'One person', kind: 'line', x: X, y: one }, { name: 'Widow(er) with both bands transferred', kind: 'line', x: X, y: two }],
  xDomain: [0, 3500], yDomain: [0, 1500], height: 290,
  desc: `Tax on a £800,000 estate is £${t(800, 0)}k for one person and £${t(800, 100)}k with a transferred band; on £2.4 million it is £${t(2400, 0)}k and £${t(2400, 100)}k.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'tax', figure(fig, `From iht() in the UK inheritance tax tool: a £500,000 home to children (or the whole estate if smaller), no spouse or charity gift, 2026-27 bands. The kink near £2 million is the residence band shrinking by £1 for every £2.`));
fs.writeFileSync(ART, md); console.log('chart KB', (fig.length / 1024).toFixed(1));
