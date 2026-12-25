// Figure for src/blog/guides/can-size-chart.md, from src/lib/everyday/can-size-chart.ts.
// Run: node --experimental-transform-types scripts/blog-figures/can-size-chart-guide.mjs
import fs from 'node:fs';
import { cansFor, ML_PER_CUP, CANS } from '../../src/lib/everyday/can-size-chart.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/can-size-chart.md', import.meta.url);
const cups = Array.from({ length: 33 }, (_, i) => 1 + i * 0.25); // 1 to 9 cups
const n = (id) => cups.map((c) => cansFor(id, c * ML_PER_CUP).n);
const s = [['n303', '#303 (2 cups)'], ['n25', '#2.5 (3.5 cups)'], ['m400', '400 g tin']].map(([id, name]) => ({ name, kind: 'step', x: cups, y: n(id) }));
console.log(s.map((x) => x.name + ':' + x.y.filter((_, i) => i % 4 === 0).join(',')).join(' | '), CANS.length);
const fig = chart({ title: 'Cans to buy for a recipe amount', xLabel: 'Amount the recipe needs (US cups)', yLabel: 'Cans to buy', series: s, xDomain: [1, 9], yDomain: [0, 6], height: 280,
  desc: `For 4 cups you need ${n('n303')[12]} of the #303 cans, ${n('n25')[12]} of the #2.5 or ${n('m400')[12]} of the 400 g tins.` });
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'cans', figure(fig, 'From cansFor() in the can size chart: cans are always rounded up, so the lines step. A bigger can needs fewer cans but leaves more over.'));
fs.writeFileSync(ART, md); console.log('KB', (fig.length / 1024).toFixed(1));
