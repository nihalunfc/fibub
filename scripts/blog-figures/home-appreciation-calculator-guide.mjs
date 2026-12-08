// Figure for src/blog/guides/home-appreciation-calculator.md, from src/lib/everyday/home-appreciation-calculator.ts.
// Run: node --experimental-transform-types scripts/blog-figures/home-appreciation-calculator-guide.mjs
import fs from 'node:fs';
import { path, futureValue, deflate, cagr, realRate } from '../../src/lib/everyday/home-appreciation-calculator.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/home-appreciation-calculator.md', import.meta.url);
const p = path(400000, 4, 2.5, 10), X = p.map((r) => r.year);
console.log(futureValue(400000, 4, 10), deflate(futureValue(400000, 4, 10), 2.5, 10), cagr(400000, 520000, 10), realRate(cagr(400000, 520000, 10), 2.5));
const fig = chart({
  title: '400,000 home growing 4% a year', xLabel: 'Years', yLabel: 'Value',
  series: [{ name: 'Price then', kind: 'line', x: X, y: p.map((r) => Math.round(r.nominal)) }, { name: "In today's money (2.5% inflation)", kind: 'line', x: X, y: p.map((r) => Math.round(r.real)) }],
  xDomain: [0, 10], yDomain: [350000, 620000], xTicks: [0, 2, 4, 6, 8, 10], yFmt: (t) => t / 1000 + 'k', height: 290,
  desc: `After 10 years the price is ${Math.round(p[10].nominal)} but worth ${Math.round(p[10].real)} in today's money.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'path', figure(fig, 'From path() in the home appreciation calculator. The gap between the lines is inflation: 592,098 after ten years is 462,546 in the money of year 0.'));
fs.writeFileSync(ART, md); console.log('chart KB', (fig.length / 1024).toFixed(1));
