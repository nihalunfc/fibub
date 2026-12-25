// Figure for src/blog/guides/india-property-capital-gains.md, from src/lib/money/india-property-capital-gains.ts.
// Run: node --experimental-transform-types scripts/blog-figures/india-property-capital-gains-guide.mjs
import fs from 'node:fs';
import { indiaGains } from '../../src/lib/money/india-property-capital-gains.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/india-property-capital-gains.md', import.meta.url);
const X = []; for (let s = 50; s <= 250; s += 5) X.push(s); // sale price, lakh
const run = (s) => indiaGains({ buyDate: '2015-05-10', sellDate: '2025-01-15', salePrice: s * 1e5, stampValue: 0, buyPrice: 50e5, improvements: 0, sellCosts: 0, ciiBuy: 254, ciiImp: 0, ciiSell: 363, slabPct: 30, surchargePct: 0, reinvestHouse: 0, reinvest54ec: 0 });
const plain = X.map((s) => +(run(s).plainTax / 1e5).toFixed(2)), idx = X.map((s) => +(run(s).indexedTax / 1e5).toFixed(2));
// the sale price where the two routes cost the same: 0.125(S-50) = 0.2(S-50*363/254)
const cross = (0.2 * 50 * 363 / 254 - 0.125 * 50) / (0.2 - 0.125);
console.log(cross.toFixed(1), plain[X.indexOf(150)], idx[X.indexOf(150)]);
const fig = chart({
  title: 'Long-term gains tax: two routes', xLabel: 'Sale price (₹ lakh)', yLabel: 'Tax before cess (₹ lakh)',
  series: [{ name: '12.5% no indexation', kind: 'line', x: X, y: plain }, { name: '20% with indexation', kind: 'line', x: X, y: idx }],
  xDomain: [50, 250], yDomain: [0, 26], vlines: [{ x: cross, text: 'routes equal', left: false }], height: 290,
  desc: `Bought for ₹50 lakh in May 2015 and sold in January 2025, using example index values 254 and 363. At ₹150 lakh the tax is ₹${plain[X.indexOf(150)]} lakh without indexation and ₹${idx[X.indexOf(150)]} lakh with it; the lines cross near ₹${cross.toFixed(0)} lakh.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'routes', figure(fig, `From indiaGains() in the India property gains tool: ₹50 lakh bought, example index values 254 and 363 (type the official ones), no selling costs. Indexation only wins when the price is below the crossing point, here about ₹${cross.toFixed(0)} lakh.`));
fs.writeFileSync(ART, md); console.log('chart KB', (fig.length / 1024).toFixed(1));
