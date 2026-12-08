// Figure for src/blog/guides/compost-calculator.md. Imports the tool's own maths (src/lib/everyday/compost-calculator.ts).
// Run: node --experimental-transform-types scripts/blog-figures/compost-calculator-guide.mjs   (rewrites the chart inside the guide)
import fs from 'node:fs';
import { chart, figure, inject } from './svg.mjs';
import * as L from '../../src/lib/everyday/compost-calculator.ts';
const ART = new URL('../../src/blog/guides/compost-calculator.md', import.meta.url);
const kg = Array.from({ length: 41 }, (_, i) => i / 2);
const cn = kg.map((k) => L.mix([{ id: 'kitchen', kg: 10 }, { id: 'grass', kg: 5 }, ...(k > 0 ? [{ id: 'leaves', kg: k }] : [])]).cn);
console.log(cn[0].toFixed(1), cn[20].toFixed(1), cn[40].toFixed(1));
const svg = chart({
  title: 'C:N as dry leaves go into the pile', xLabel: 'Dry leaves added to 10 kg scraps and 5 kg grass (kg)', yLabel: 'Pile C:N',
  series: [{ name: 'Pile C:N', kind: 'line', x: kg, y: cn }],
  bands: [{ x0: 0, x1: 20, text: '' }].slice(0, 0), hlines: [{ y: 25, text: '25' }, { y: 30, text: '30' }], xDomain: [0, 20], yDomain: [0, 45], xTicks: [0, 5, 10, 15, 20], yTicks: [0, 10, 20, 25, 30, 40],
  desc: 'C:N of a pile of 10 kg vegetable scraps and 5 kg grass as 0 to 20 kg of dry leaves is added, with the 25 to 30 band marked.', height: 280,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'compost-calculator', figure(svg, 'The mix C:N from mix() as dry leaves are added. The pile starts near 16 (too much nitrogen), enters the 25 to 30 band at about 4 kg of leaves, leaves it near 7.5 kg and is at 33 with 10 kg. Dashed lines mark 25 and 30.'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (svg.length / 1024).toFixed(1) + ' KB');
