// Figure for src/blog/guides/glove-size.md, from src/lib/everyday/glove-size.ts.
// Run: node --experimental-transform-types scripts/blog-figures/glove-size-guide.mjs
import fs from 'node:fs';
import { chart, figure, inject } from './svg.mjs';
import { gloveSize } from '../../src/lib/everyday/glove-size.ts';
const X = [], A = [], B = [];
for (let i = 5.5; i <= 11.5001; i += 0.05) { X.push(+i.toFixed(2)); A.push(gloveSize(i * 25.4, null).size); B.push(gloveSize(i * 25.4, 215).size); }
console.log(gloveSize(218.44, 190.5).size, gloveSize(203, null).size);
const fig = chart({ title: 'Glove size from hand width, with and without a long hand', xLabel: 'Round the hand at the knuckles (in)', yLabel: 'Glove size',
  series: [{ name: 'Width alone', kind: 'step', x: X, y: A }, { name: 'Width with a 215 mm (size 11) hand length', kind: 'step', x: X, y: B }], xDomain: [5.5, 11.5], yDomain: [5, 12], height: 300,
  desc: 'Size follows hand width in inches (8.0 in is size 8), and a long hand raises the size up to 11 in the second line.' });
const ART = new URL('../../src/blog/guides/glove-size.md', import.meta.url);
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'steps', figure(fig, "From gloveSize() in the glove size tool's code. The size steps up every inch of hand width; the second line shows a hand with long fingers, where the length decides the size until the width catches up."));
fs.writeFileSync(ART, md); console.log('chart KB', (fig.length / 1024).toFixed(1));
