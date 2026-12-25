// Figure for src/blog/guides/feet-inches-calculator.md, from src/lib/everyday/feet-inches-calculator.ts.
// Run: node --experimental-transform-types scripts/blog-figures/feet-inches-calculator-guide.mjs
import fs from 'node:fs';
import { calc } from '../../src/lib/everyday/feet-inches-calculator.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/feet-inches-calculator.md', import.meta.url);
const D = [2, 4, 8, 16, 32, 64];
// Worst rounding gap (mm) over a spread of lengths: 1 inch divided by 1..400 gives many awkward fractions.
const worst = D.map((d) => { let m = 0; for (let k = 1; k <= 400; k++) { const r = calc('1\'', 'div', String(k), d); if (r.ok) m = Math.max(m, r.errMm); } return +m.toFixed(3); });
const ideal = D.map((d) => +(25.4 / d / 2).toFixed(3));
console.log(worst.join(','), ideal.join(','), JSON.stringify(calc('12\' 5"', 'div', '7', 16)));
const fig = chart({
  title: 'How far rounding can move a length', xLabel: 'Tape reads to 1/n inch (n)', yLabel: 'Worst gap (mm)',
  series: [{ name: 'Largest gap found', kind: 'line', x: D.map(Math.log2), y: worst }, { name: 'Half a step (the limit)', kind: 'line', x: D.map(Math.log2), y: ideal, dash: '5 4' }],
  xDomain: [1, 6], yDomain: [0, 7], xTicks: [1, 2, 3, 4, 5, 6], xFmt: (t) => String(2 ** t), height: 280,
  desc: `Rounding to the nearest 1/2 inch can be up to ${worst[0]} mm off, 1/16 inch up to ${worst[3]} mm and 1/64 inch up to ${worst[5]} mm.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'round', figure(fig, 'From calc() in the feet and inches calculator: 1 foot divided by every whole number from 1 to 400, rounded at each tape-measure step, and the biggest gap to the exact length. The gap never passes half a step, so each finer step cuts the worst error in half.'));
fs.writeFileSync(ART, md); console.log('chart KB', (fig.length / 1024).toFixed(1));
