// Figure for src/blog/guides/rowing-split-calculator.md, from src/lib/everyday/rowing-split-calculator.ts.
// Run: node --experimental-transform-types scripts/blog-figures/rowing-split-calculator-guide.mjs
import fs from 'node:fs';
import { wattsFromSplit } from '../../src/lib/everyday/rowing-split-calculator.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/rowing-split-calculator.md', import.meta.url);
const S = []; for (let s = 100; s <= 160; s += 5) S.push(s);
const w = S.map((s) => +wattsFromSplit(s).toFixed(1));
console.log(S.map((s, i) => s + ':' + w[i]).join(' '));
const fig = chart({
  title: 'Power needed at each 500 m split', xLabel: 'Split per 500 m (seconds)', yLabel: 'Watts',
  series: [{ name: 'Watts', kind: 'line', x: S, y: w }],
  xDomain: [100, 160], yDomain: [0, 400], height: 280,
  desc: `A 110 second split needs ${wattsFromSplit(110).toFixed(0)} watts and a 150 second split needs ${wattsFromSplit(150).toFixed(0)} watts.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'watts', figure(fig, 'From wattsFromSplit() in the rowing split tool: watts = 2.80 / (split / 500)^3. The curve falls steeply because power follows the cube of speed. 2:00 (120 s) gives 202.5 W, matching the Concept2 formula.'));
fs.writeFileSync(ART, md); console.log('chart KB', (fig.length / 1024).toFixed(1));
