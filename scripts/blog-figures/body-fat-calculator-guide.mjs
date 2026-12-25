// Figure for src/blog/guides/body-fat-calculator.md, made with the calculator's own maths
// (src/lib/everyday/bodyfat.ts: navy, deurenberg, category, masses).
// Run: node --experimental-transform-types scripts/blog-figures/body-fat-calculator-guide.mjs
import fs from 'node:fs';
import { navy, deurenberg, category, masses } from '../../src/lib/everyday/bodyfat.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/body-fat-calculator.md', import.meta.url);
const f1 = (v) => +v.toFixed(1);
const k = navy('f', 165, 33, 76, 98), d = deurenberg('f', 64, 165, 42);
console.log({ navy: f1(k), cat: category('f', k), ...masses(64, k), bmi: f1(64 / 1.65 ** 2), deur: f1(d), deurCat: category('f', d) });
console.log({ w78: f1(navy('f', 165, 33, 78, 98)), w74: f1(navy('f', 165, 33, 74, 98)), n34: f1(navy('f', 165, 34, 76, 98)) });
const later = navy('f', 165, 33, 73, 96); console.log({ later: f1(later), ...masses(62, later) });
// Kavya's Navy estimate as her waist changes, hip and neck held; and a man of the same height (neck 38) for contrast.
const waists = Array.from({ length: 31 }, (_, i) => 65 + i);
const fem = waists.map((w) => f1(navy('f', 165, 33, w, 98)));
const svg = chart({
  title: 'Navy estimate as the waist changes', xLabel: 'Waist (cm)', yLabel: 'Body fat (%)',
  series: [{ name: 'Kavya: 165 cm, neck 33, hip 98', kind: 'line', x: waists, y: fem }],
  xDomain: [65, 95], yDomain: [20, 40], height: 250,
  hlines: [{ y: 25, text: 'Average band from 25%' }, { y: 32, text: 'Top band from 32%' }], vlines: [{ x: 76, text: '76 cm' }],
  desc: `Holding Kavya's height, neck and hip fixed, the Navy formula gives ${fem[0]}% at a 65 cm waist, ${fem[11]}% at 76 cm and ${fem[30]}% at 95 cm, about half a point per centimetre.`,
});
console.log(fem[0], fem[11], fem[30]);
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'waist', figure(svg, 'The US Navy body fat estimate for a woman 165 cm tall with a 33 cm neck and 98 cm hip, for waists from 65 to 95 cm, with the tool\'s women\'s band edges. Worked out with the calculator\'s navy() function. An estimate, not a measurement.'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (svg.length / 1024).toFixed(1) + ' KB');
