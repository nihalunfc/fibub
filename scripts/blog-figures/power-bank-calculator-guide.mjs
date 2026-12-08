// Figure for src/blog/guides/power-bank-calculator.md, from src/lib/everyday/power-bank-calculator.ts.
// Run: node --experimental-transform-types scripts/blog-figures/power-bank-calculator-guide.mjs
import fs from 'node:fs';
import { charges, bankWh, flight } from '../../src/lib/everyday/power-bank-calculator.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/power-bank-calculator.md', import.meta.url);
const E = [50, 55, 60, 65, 70, 75, 80, 85, 90];
const ch = E.map((e) => +charges(20000, 3.7, e / 100, 4500, 3.85).charges.toFixed(2));
console.log(ch.join(','), bankWh(20000), bankWh(27000), flight(bankWh(27000)).level, flight(bankWh(30000)).level);
const label = +(20000 / 4500).toFixed(2);
const fig = chart({
  title: 'Phone charges from a 20,000 mAh bank', xLabel: 'Share of the energy that reaches the phone (%)', yLabel: 'Full phone charges',
  series: [{ name: 'Real charges (74 Wh bank, 17.3 Wh phone)', kind: 'line', x: E, y: ch }],
  xDomain: [50, 90], yDomain: [0, 5], hlines: [{ y: label, text: `label maths: 20,000 ÷ 4,500 = ${label}` }], vlines: [{ x: 70, text: '70% example' }], xFmt: (t) => t + '%', height: 280,
  desc: `Charges rise from ${ch[0]} at 50% to ${ch[8]} at 90%; at 70% it is ${ch[4]}. Dividing the mAh figures directly would claim ${label}.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'charges', figure(fig, `From charges() in the power bank calculator: a 20,000 mAh bank at 3.7 V (74 Wh) charging a 4,500 mAh, 3.85 V phone (17.325 Wh). Even at 90% it falls short of the ${label} you get by dividing the mAh figures, because the two batteries run at different voltages.`));
fs.writeFileSync(ART, md); console.log('chart KB', (fig.length / 1024).toFixed(1));
