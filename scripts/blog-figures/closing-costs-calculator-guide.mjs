// Figure for src/blog/guides/closing-costs-calculator.md, made with the tool's own maths (src/lib/everyday/closing-costs-calculator.ts).
// Run: node --experimental-transform-types scripts/blog-figures/closing-costs-calculator-guide.mjs
import fs from 'node:fs';
import { calc } from '../../src/lib/everyday/closing-costs-calculator.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/closing-costs-calculator.md', import.meta.url);
console.log(calc('ca', 500000, 20).closing, calc('ca', 500000, 20).cash, calc('us', 500000, 20).closing, calc('uk', 500000, 20).closing, calc('ca', 500000, 20, { tax: 1.5 }).cash);
const X = [];
for (let p = 100000; p <= 1000000; p += 50000) X.push(p);
const s = (name, c, dash) => ({ name, kind: 'line', x: X, y: X.map((p) => +calc(c, p, 20).closingPct.toFixed(2)), dash });
const fig = chart({
  title: 'Closing costs as a share of the price (20% down)', xLabel: 'Home price', yLabel: 'Closing costs (% of price)',
  series: [s('United Kingdom', 'uk'), s('United States', 'us', '5 4'), s('Canada', 'ca')],
  xDomain: [100000, 1000000], yDomain: [0, 8], height: 320, xFmt: (v) => v / 1000 + 'k',
  desc: 'With fixed fees and a percent-of-price transfer tax placeholder, closing costs are a larger share on cheaper homes: at 500,000 they are 1.67% in Canada, 2.21% in the US and 2.75% in the UK, and at 100,000 they are 4.35%, 6.65% and 5.75%, and at 1,000,000 1.33%, 1.65% and 2.38%.',
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'share', figure(fig, 'Closing costs as a percent of the price from calc() in src/lib/everyday/closing-costs-calculator.ts with the tool\'s default estimates. The curves fall because most fees are fixed amounts; only the transfer tax placeholder and US lender fees grow with the price. Your real fees will differ.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
