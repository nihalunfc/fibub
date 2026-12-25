// Figure for src/blog/guides/plant-spacing-calculator.md, made with the tool's own maths (src/lib/everyday/plant-spacing-calculator.ts).
// Run: node --experimental-transform-types scripts/blog-figures/plant-spacing-calculator-guide.mjs
import fs from 'node:fs';
import { grid, byArea } from '../../src/lib/everyday/plant-spacing-calculator.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/plant-spacing-calculator.md', import.meta.url);
const IN = 2.54, L = 96 * IN, W = 48 * IN, S = Array.from({ length: 21 }, (_, i) => 4 + i);
const sq = S.map((s) => grid('square', L, W, s * IN, (s * IN) / 2).plants), tri = S.map((s) => grid('triangular', L, W, s * IN, (s * IN) / 2).plants);
console.log(sq[8], tri[8], grid('square', 96 * IN, 96 * IN, 12 * IN, 6 * IN).plants, grid('triangular', 96 * IN, 96 * IN, 12 * IN, 6 * IN).plants);
const fig = chart({
  title: 'Plants in an 8 ft by 4 ft bed', xLabel: 'Spacing (in)', yLabel: 'Plants',
  series: [
    { name: 'Square grid', kind: 'line', x: S, y: sq },
    { name: 'Staggered', kind: 'line', x: S, y: tri, colour: 'var(--ink)' },
    { name: 'Area estimate (no edges)', kind: 'line', x: S, y: S.map((s) => +byArea('square', L * W, s * IN).toFixed(1)), dash: '5 4' },
  ],
  xDomain: [4, 24], yDomain: [0, 120], height: 300,
  desc: 'The number of plants falls quickly as spacing grows: at 12 inches a square grid fits 32 and a staggered one 30, at 6 inches 128 and 140, at 24 inches 8 and 7.',
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'grid', figure(fig, 'Plant counts from grid() in src/lib/everyday/plant-spacing-calculator.ts for an 8 ft by 4 ft bed with the edge gap at half a spacing, spacing 4 to 24 inches. The dashed line is area divided by spacing squared.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
