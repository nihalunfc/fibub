// Figure for src/blog/guides/printing-cost-calculator.md, from src/lib/everyday/printing-cost-calculator.ts.
// Run: node --experimental-transform-types scripts/blog-figures/printing-cost-calculator-guide.mjs
import fs from 'node:fs';
import { costPerPage, runningCost } from '../../src/lib/everyday/printing-cost-calculator.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/printing-cost-calculator.md', import.meta.url);
const C = [2, 5, 8, 10, 15, 20, 25, 30, 35, 40];
const a = C.map((c) => +(costPerPage(30, 1500, c) * 100).toFixed(2)), b = C.map((c) => +(costPerPage(20, 6000, c) * 100).toFixed(2));
const A = { price: 90, blackPrice: 30, blackYield: 1500, colourPrice: 60, colourYield: 700 }, B = { price: 250, blackPrice: 20, blackYield: 6000, colourPrice: 90, colourYield: 6000 };
const u = { blackPages: 1000, colourPages: 200, blackCoverage: 5, colourCoverage: 5, paperPerSheet: 0.01, years: 3 };
console.log(a.join(','), b.join(','), runningCost(A, u).total, runningCost(B, u).total);
const fig = chart({ title: 'Black page cost as coverage rises', xLabel: 'Ink coverage of the page (%)', yLabel: 'Cost per 100 pages', series: [{ name: 'Printer A (30 for 1,500 pages)', kind: 'line', x: C, y: a }, { name: 'Printer B (20 for 6,000 pages)', kind: 'line', x: C, y: b }], xDomain: [2, 40], yDomain: [0, 16], height: 280,
  xFmt: (t) => t + '%', desc: `At 5% coverage A costs ${a[1]} and B ${b[1]} per 100 pages; at 40% A costs ${a[9]} and B ${b[9]}.` });
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'coverage', figure(fig, 'From costPerPage() in the printing cost calculator, with the example cartridges. Cost per page grows in proportion to coverage: a page with 40% ink costs eight times a 5% page.'));
fs.writeFileSync(ART, md); console.log('KB', (fig.length / 1024).toFixed(1));
