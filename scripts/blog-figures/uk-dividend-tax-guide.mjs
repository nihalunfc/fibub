// Figure for src/blog/guides/uk-dividend-tax.md, from src/lib/money/uk-dividend-tax.ts.
// Run: node --experimental-transform-types scripts/blog-figures/uk-dividend-tax-guide.mjs
import fs from 'node:fs';
import { divTax } from '../../src/lib/money/uk-dividend-tax.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/uk-dividend-tax.md', import.meta.url);
const X = []; for (let o = 0; o <= 200; o += 2.5) X.push(o); // £ thousand of other income
const tax = (o, d) => +divTax({ other: o * 1000, dividends: d }).tax.toFixed(2);
const a = X.map((o) => tax(o, 10000)), b = X.map((o) => tax(o, 3000));
console.log(tax(0, 10000), tax(50, 10000), tax(130, 10000), tax(50, 3000));
const fig = chart({
  title: 'Dividend tax as your other income rises', xLabel: 'Other income (£ thousand)', yLabel: 'Dividend tax (£)',
  series: [{ name: '£10,000 of dividends', kind: 'line', x: X, y: a }, { name: '£3,000 of dividends', kind: 'line', x: X, y: b }],
  xDomain: [0, 200], yDomain: [0, 4000], height: 290,
  desc: `£10,000 of dividends costs £${tax(0, 10000)} with no other income, £${tax(50, 10000)} on £50,000 pay and £${tax(130, 10000)} on £130,000 pay.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'income', figure(fig, `From divTax() in the UK dividend tax tool, 2026-27 rates and the £500 allowance. The steps come where dividends cross into the higher band (about £50,270 of income) and the additional band (£125,140); between £100,000 and £125,140 the shrinking personal allowance bends the line.`));
fs.writeFileSync(ART, md); console.log('chart KB', (fig.length / 1024).toFixed(1));
