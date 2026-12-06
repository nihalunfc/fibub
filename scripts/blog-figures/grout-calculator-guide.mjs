// Figure for src/blog/guides/grout-calculator.md, made with the Grout and caulk calculator's own maths
// (src/lib/everyday/grout-calculator.ts: groutLitres, groutBags, caulk, boardFeet).
// Run: node --experimental-transform-types scripts/blog-figures/grout-calculator-guide.mjs
import fs from 'node:fs';
import { groutLitres, groutBags, caulk, boardFeet } from '../../src/lib/everyday/grout-calculator.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/grout-calculator.md', import.meta.url);
// Worked example (metric, as the page takes it: area m², tiles cm, joints mm, bag kg). The page turns cm to mm and m² to mm².
const g = (areaM2, tlCm, twCm, jw, jd, bagKg = 5) => { const L = groutLitres(areaM2 * 1e6, tlCm * 10, twCm * 10, jw, jd); return { L: +L.toFixed(2), ...groutBags(L, 1.6, 10, bagKg) }; };
console.log('floor 8 m2 30x60, 3x9:', JSON.stringify(g(8, 30, 60, 3, 9)));
console.log('wall 6 m2 10x10, 2x7:', JSON.stringify(g(6, 10, 10, 2, 7)));
console.log('mosaic 2 m2 2.5x2.5, 2x4:', JSON.stringify(g(2, 2.5, 2.5, 2, 4)));
console.log('caulk 4.5 m 6x6, 300 mL:', JSON.stringify(caulk(4500, 6, 6, 300, 10)), '| 10x10 bead:', JSON.stringify(caulk(4500, 10, 10, 300, 10)));
const fa = 12 * 10.7639, ft = 50 / 25.4; console.log('foam 12 m2 at 50 mm: bf', boardFeet(fa, ft).toFixed(1), 'kits of 600', Math.ceil(boardFeet(fa, ft) / 600 - 1e-9));

// Figure: kg of mixed grout per m² (with 10 % waste, 1.6 kg/L) for square tiles 5 to 60 cm, joints 2, 3 and 5 mm, 8 mm deep.
const S = Array.from({ length: 56 }, (_, i) => 5 + i);
const kgm2 = (jw) => S.map((s) => +groutBags(groutLitres(1e6, s * 10, s * 10, jw, 8), 1.6, 10, 1).kg.toFixed(3));
const k3 = kgm2(3);
console.log('3 mm joints: 10 cm', k3[5], ' 30 cm', k3[25], ' 60 cm', k3[55]);
const fig = chart({
  title: 'Grout for one square metre, by tile size and joint width', xLabel: 'Square tile side (cm)', yLabel: 'Mixed grout (kg per m²)',
  series: [{ name: '2 mm joints', kind: 'line', x: S, y: kgm2(2) }, { name: '3 mm joints', kind: 'line', x: S, y: k3, dash: '5 4' }, { name: '5 mm joints', kind: 'line', x: S, y: kgm2(5), dash: '2 3' }],
  xDomain: [5, 60], yDomain: [0, 3], height: 270,
  desc: `Joints 8 mm deep, grout 1.6 kg per litre plus 10 % waste. With 3 mm joints: ${k3[5]} kg per m² for 10 cm tiles, ${k3[25]} for 30 cm and ${k3[55]} for 60 cm.`,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'per-m2', figure(fig, 'Mixed grout per square metre for square tiles with joints 8 mm deep, worked out with groutLitres() and groutBags() from the Grout and caulk calculator (1.6 kg per litre and 10 % waste, the page\'s defaults). Small tiles and wide joints use far more.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
