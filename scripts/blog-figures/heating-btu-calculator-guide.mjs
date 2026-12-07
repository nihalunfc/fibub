// Figure for src/blog/guides/heating-btu-calculator.md, made with the Heating BTU calculator's own maths
// (src/lib/everyday/heatbtu.ts: heatNeed, furnaceInput, nextUp, toKw).
// Run: node --experimental-transform-types scripts/blog-figures/heating-btu-calculator-guide.mjs
import fs from 'node:fs';
import { heatNeed, furnaceInput, nextUp, toKw, SQFT, FT, FURNACE_INPUT, TONS } from '../../src/lib/everyday/heatbtu.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/heating-btu-calculator.md', import.meta.url);
const F = (c) => c * 9 / 5 + 32;
const house = { sqft: 110 * SQFT, hFt: 2.7 * FT, zone: 6, inF: F(21) };
const need = (ins, outC) => heatNeed({ ...house, ins, mode: 'temp', outF: F(outC) });
const b = need('avg', -20), inp = furnaceInput(b, 96);
console.log({ btu: b.toFixed(0), kw: toKw(b).toFixed(2), tons: (b / 12000).toFixed(2), input: inp.toFixed(0), furnace: nextUp(FURNACE_INPUT, inp), hp: nextUp(TONS, b / 12000), zone: heatNeed({ ...house, ins: 'avg', mode: 'zone', outF: 0 }).toFixed(0), good: need('good', -20).toFixed(0), poor: need('poor', -20).toFixed(0) });

const T = Array.from({ length: 46 }, (_, i) => -40 + i);
const k = (v) => +(v / 1000).toFixed(2);
const fig = chart({
  title: 'Heat a 110 m² bungalow needs on the coldest normal night', xLabel: 'Outdoor design temperature (°C)', yLabel: 'Heat needed (thousand BTU/h)',
  series: [
    { name: 'Poor insulation', kind: 'line', x: T, y: T.map((t) => k(need('poor', t))), dash: '2 3' },
    { name: 'Average', kind: 'line', x: T, y: T.map((t) => k(need('avg', t))) },
    { name: 'Good', kind: 'line', x: T, y: T.map((t) => k(need('good', t))), dash: '6 4' },
  ],
  xDomain: [-40, 5], yDomain: [0, 120], vlines: [{ x: -20, text: '−20 °C' }], height: 270,
  desc: `Kept at 21 °C, the house needs ${Math.round(need('avg', -20)).toLocaleString('en-CA')} BTU/h at −20 °C with average insulation, ${Math.round(need('good', -20)).toLocaleString('en-CA')} with good and ${Math.round(need('poor', -20)).toLocaleString('en-CA')} with poor; at −40 °C average insulation needs ${Math.round(need('avg', -40)).toLocaleString('en-CA')}.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'design', figure(fig, 'The worked-example bungalow (110 m², 2.7 m ceilings, kept at 21 °C) through the tool\'s heatNeed() in temperature mode, for design temperatures from −40 to +5 °C. The heat needed rises in a straight line with the gap between inside and outside. A rule of thumb, not a Manual J load calculation.'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
