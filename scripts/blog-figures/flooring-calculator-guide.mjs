// Figure for src/blog/guides/flooring-calculator.md, made with the Flooring calculator's own code
// (src/lib/everyday/flooring.ts: totalArea, boxesFor, carpetRun, carpetLength).
// Run: node --experimental-transform-types scripts/blog-figures/flooring-calculator-guide.mjs
import fs from 'node:fs';
import { totalArea, boxesFor, carpetRun, carpetLength } from '../../src/lib/everyday/flooring.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/flooring-calculator.md', import.meta.url);
const rooms = [{ name: 'Living', parts: [{ l: 5, w: 4 }, { l: 2, w: 1.5 }] }];
const A = totalArea(rooms), bought = (roll) => carpetLength(rooms, roll) * 1.05 * roll;
console.log({ A, boxes: boxesFor(A, 10, 2.2), run4: carpetLength(rooms, 4), cuts4: rooms[0].parts.map((p) => carpetRun(p, 4)), run366: carpetLength(rooms, 3.66), cuts366: rooms[0].parts.map((p) => carpetRun(p, 3.66)), m2_4: bought(4).toFixed(2), m2_366: bought(3.66).toFixed(2), underlay: Math.ceil(A * 1.1 / 9.29) });

const W = Array.from({ length: 121 }, (_, i) => +(2 + i * 0.025).toFixed(3)); // 2 m to 5 m
const fig = chart({
  title: 'Carpet to buy for the same 23 m² L-shaped room', xLabel: 'Roll width (m)', yLabel: 'Carpet bought (m²)',
  series: [{ name: 'Carpet bought, 5% waste', kind: 'line', x: W, y: W.map((w) => +bought(w).toFixed(2)) }],
  xDomain: [2, 5], yDomain: [20, 45], hlines: [{ y: A, text: 'floor area 23 m²' }], vlines: [{ x: 3.66, text: '12 ft' }, { x: 4, text: '4 m' }, { x: 4.57, text: '15 ft' }], height: 260,
  desc: `For a 5 x 4 m room with a 2 x 1.5 m nook, a 4 m roll means buying ${bought(4).toFixed(1)} m² of carpet, a 3.66 m roll ${bought(3.66).toFixed(1)} m² and a 4.57 m roll ${bought(4.57).toFixed(1)} m².`,
});
console.log(W.map((w) => [w, bought(w).toFixed(1)]).filter((_, i) => i % 12 === 0));
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'roll', figure(fig, 'Carpet bought (roll length from carpetLength() times roll width, plus 5% waste) for the worked-example room at every roll width from 2 to 5 m. The saw-tooth comes from strips: a slightly narrower roll can force one more strip.'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
