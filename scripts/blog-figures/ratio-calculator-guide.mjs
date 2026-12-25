// Figure for src/blog/guides/ratio-calculator.md, made with the Ratio calculator's own code (src/lib/everyday/ratio-calculator.ts).
// Run: node --experimental-transform-types scripts/blog-figures/ratio-calculator-guide.mjs
import fs from 'node:fs';
import { simplify, solveProportion, split, scaleTo, fmt } from '../../src/lib/everyday/ratio-calculator.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/ratio-calculator.md', import.meta.url);
console.log(solveProportion(2, 3, 10, undefined).value, simplify([12, 18, 30]).simple, split([2, 3], 100, 2).rounded, scaleTo([2, 3], 0, 10).out);
// Share 100.00 equally among n people, shown to the cent: how far do the rounded shares drift from the total?
const N = Array.from({ length: 29 }, (_, i) => i + 2), off = [];
for (const n of N) { const r = split(Array(n).fill(1), 100, 2); off.push(Math.round((r.sumRounded - 100) * 100)); }
console.log(N.map((n, i) => `${n}:${off[i]}`).join(' '));
const fig = chart({
  title: 'Splitting 100.00 equally: cents lost or gained', xLabel: 'Number of equal shares', yLabel: 'Rounded shares minus 100.00 (cents)', height: 280,
  series: [{ name: 'Difference', kind: 'dots', x: N, y: off, size: 3.4 }], yDomain: [Math.min(-4, ...off) - 1, Math.max(4, ...off) + 1],
  hlines: [{ y: 0, text: 'exact' }],
  desc: `Splitting 100.00 into n equal shares, rounded to cents. For 3 shares the total is off by ${off[1]} cent; for 6 it is ${off[4]}; the range over n = 2 to 30 is ${Math.min(...off)} to ${Math.max(...off)} cents.`,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'cents', figure(fig, 'Each dot is split() with n equal parts of 100.00 rounded to 2 decimals. Dots on zero divide exactly. Where the dot is not on zero, the rounded shares no longer add to the total and the spare cents have to be given to one share.'));
  fs.writeFileSync(ART, md); console.log('Chart', (fig.length / 1024).toFixed(1), 'KB');
}
