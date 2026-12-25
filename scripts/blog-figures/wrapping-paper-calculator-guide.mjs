// Figure for src/blog/guides/wrapping-paper-calculator.md, from src/lib/everyday/wrapping-paper-calculator.ts.
// Run: node --experimental-transform-types scripts/blog-figures/wrapping-paper-calculator-guide.mjs
import fs from 'node:fs';
import { wrap } from '../../src/lib/everyday/wrapping-paper-calculator.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/wrapping-paper-calculator.md', import.meta.url);
const L = []; for (let l = 10; l <= 60; l += 5) L.push(l);
const g = (rollW, ov) => L.map((l) => wrap({ shape: 'box', a: l, b: 20, c: 10, overlap: ov, extra: 0, rollW, rollL: 300, ribbonBow: 30, ribbonCross: true }).giftsPerRoll);
const a = g(70, 3), b = g(50, 3);
console.log(L.join(','), a.join(','), b.join(','));
const fig = chart({
  title: 'Gifts per 3 m roll as the box gets longer', xLabel: 'Box length (cm), 20 cm wide, 10 cm high', yLabel: 'Gifts per roll',
  series: [{ name: '70 cm wide roll', kind: 'line', x: L, y: a }, { name: '50 cm wide roll', kind: 'line', x: L, y: b }],
  xDomain: [10, 60], yDomain: [0, 12], height: 280,
  desc: `On a 70 cm wide roll a 30 cm long box gets ${a[4]} gifts a roll; on a 50 cm roll it gets ${b[4]}.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'roll', figure(fig, 'From wrap() in the wrapping paper calculator: a box 20 cm wide and 10 cm high on a 300 cm roll, 3 cm overlap. The count falls as the box lengthens; on the 50 cm roll it reaches 0 once neither way round of the sheet fits across the roll.'));
fs.writeFileSync(ART, md); console.log('chart KB', (fig.length / 1024).toFixed(1));
