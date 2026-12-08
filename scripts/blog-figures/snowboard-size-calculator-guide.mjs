// Chart for src/blog/guides/snowboard-size-calculator.md, made with src/lib/everyday/snowboard-size-calculator.ts (the tool's own maths).
// Run: node --experimental-transform-types scripts/blog-figures/snowboard-size-calculator-guide.mjs
import fs from 'node:fs';
import { boardSize } from '../../src/lib/everyday/snowboard-size-calculator.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/snowboard-size-calculator.md', import.meta.url);
const W = Array.from({ length: 14 }, (_, i) => 40 + i * 7); // 40 to 131 kg
const ser = (st, name) => ({ name, kind: 'line', x: W, y: W.map((w) => boardSize(0, w, 0, 'us-men', st, false).lengthCm) });
console.log(JSON.stringify([55, 70, 85].map((w) => ['freestyle', 'allmountain', 'freeride'].map((s) => boardSize(0, w, 0, 'us-men', s, false).lengthCm))));
const fig = chart({
  title: 'Board length by weight and riding style', xLabel: 'Rider weight (kg)', yLabel: 'Board length (cm)',
  series: [ser('freestyle', 'Park'), ser('allmountain', 'All-mountain'), ser('freeride', 'Freeride')], xDomain: [40, 131],
  desc: 'Snowboard length in cm against rider weight 40 to 131 kg for park, all-mountain and freeride riding.', height: 300,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'weight', figure(fig, 'Figure 1. Board length against weight for three styles, from the tool\'s own code. The curve flattens for heavy riders: a heavier rider needs a wider, stiffer board more than a much longer one.'));
fs.writeFileSync(ART, md); console.log('chart', (fig.length / 1024).toFixed(1), 'KB');
