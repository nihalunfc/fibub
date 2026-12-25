// Figure for src/blog/guides/belt-size.md, from src/lib/everyday/belt-size.ts.
// Run: node --experimental-transform-types scripts/blog-figures/belt-size-guide.mjs
import fs from 'node:fs';
import { chart, figure, inject } from './svg.mjs';
import { beltSize } from '../../src/lib/everyday/belt-size.ts';
const X = [], L = [], W = [];
for (let v = 28; v <= 44; v += 0.5) { X.push(v); L.push(beltSize('label', v, 'in').size); W.push(beltSize('waist', v, 'in').size); }
console.log(beltSize('label', 34, 'in').size, beltSize('waist', 86, 'cm').size);
const fig = chart({ title: 'Belt size from the number you start with', xLabel: 'Trouser size or waist (in)', yLabel: 'Belt size (in)',
  series: [{ name: 'From the trouser label (+2 in)', kind: 'step', x: X, y: L }, { name: 'From a measured waist (rounded up)', kind: 'step', x: X, y: W, dash: '4 3' }], xDomain: [28, 44], yDomain: [28, 48], height: 300,
  desc: 'A size 34 trouser needs a size 36 belt; a measured 34 in waist needs a size 34, two inches lower.' });
const ART = new URL('../../src/blog/guides/belt-size.md', import.meta.url);
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'rule', figure(fig, "From beltSize() in the belt size tool's code. Starting from a trouser label the belt is 2 inches bigger; starting from a measured waist the belt equals the waist rounded up, so the lines are 2 inches apart."));
fs.writeFileSync(ART, md); console.log('chart KB', (fig.length / 1024).toFixed(1));
