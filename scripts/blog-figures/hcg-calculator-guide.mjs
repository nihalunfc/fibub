// Figure for src/blog/guides/hcg-calculator.md, from src/lib/everyday/hcg-calculator.ts.
// Run: node --experimental-transform-types scripts/blog-figures/hcg-calculator-guide.mjs
import fs from 'node:fs';
import { hcg } from '../../src/lib/everyday/hcg-calculator.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/hcg-calculator.md', import.meta.url);
const P = [20, 30, 40, 50, 60, 70, 80, 90, 100, 120, 150];
const y = P.map((p) => +hcg(1000, 1000 * (1 + p / 100), 48).doublingHours.toFixed(1));
console.log(JSON.stringify(hcg(3400, 6100, 60)), P.map((p, i) => p + ':' + y[i]).join(' '));
const fig = chart({
  title: 'Doubling time against the rise over 48 hours', xLabel: 'Rise over 48 hours (%)', yLabel: 'Doubling time (hours)',
  series: [{ name: 'Doubling time', kind: 'line', x: P, y }],
  xDomain: [20, 150], yDomain: [0, 200], xFmt: (t) => t + '%', height: 280,
  desc: `A 30% rise in 48 hours means a doubling time of ${y[1]} hours, 50% is ${y[3]} hours, 100% is ${y[8]} hours and 150% is ${y[10]} hours.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'doubling', figure(fig, 'From hcg() in the hCG calculator: doubling time = 48 x ln 2 / ln(1 + rise). It is arithmetic on two numbers only. The chart marks no "normal" zone, because this page does not claim to know one.'));
fs.writeFileSync(ART, md); console.log('chart KB', (fig.length / 1024).toFixed(1));
