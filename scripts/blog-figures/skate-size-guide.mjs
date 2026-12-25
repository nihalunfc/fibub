// Figure for src/blog/guides/skate-size.md, made with the Skate size tool's maths (src/lib/everyday/skate-size.ts).
// Run: node --experimental-transform-types scripts/blog-figures/skate-size-guide.mjs
import fs from 'node:fs';
import { skateSize, widthShape } from '../../src/lib/everyday/skate-size.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/skate-size.md', import.meta.url);
const S = Array.from({ length: 17 }, (_, i) => 6 + i * 0.5); // US men's 6 to 14
const g = (k, key) => S.map((s) => skateSize(s, 'men')[k][key]);
console.log(skateSize(11, 'men').hockey, skateSize(10, 'uk').hockey, widthShape(270, 100), widthShape(270, 85));
const fig = chart({
  title: 'Skate size to try, by shoe size (US men\'s)', xLabel: 'Shoe size (US men\'s)', yLabel: 'Skate size',
  series: [{ name: 'Hockey, 1.5 down', kind: 'line', x: S, y: g('hockey', 'lo') }, { name: 'Hockey, 1 down', kind: 'line', x: S, y: g('hockey', 'hi'), dash: '5 4' }],
  xDomain: [6, 14], yDomain: [4, 14], height: 300,
  desc: 'For a shoe size of 11 the hockey skate to try is 9.5 or 10; both lines climb one size for every shoe size.',
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'sizes', figure(fig, 'The two hockey skate sizes from skateSize() for shoe sizes 6 to 14 (US men\'s). The band between the lines is the half-size window to try on; a figure skate starts at the lower line.'));
  fs.writeFileSync(ART, md); console.log('Chart', (fig.length / 1024).toFixed(1) + ' KB');
}
