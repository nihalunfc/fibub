// Figure for src/blog/guides/rug-size-calculator.md, made with the tool's own maths (src/lib/everyday/rug-size-calculator.ts).
// Run: node --experimental-transform-types scripts/blog-figures/rug-size-calculator-guide.mjs
import fs from 'node:fs';
import { SIZES_FT, livingSpace, largestFit, diningNeed, smallestCover, bedNeed } from '../../src/lib/everyday/rug-size-calculator.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/rug-size-calculator.md', import.meta.url);
const ls = livingSpace(144, 180, 18), dn = diningNeed(42, 72, 24), bn = bedNeed(60, 80, 24, 24, false);
console.log(ls, largestFit(SIZES_FT, ...ls), dn, smallestCover(SIZES_FT, ...dn), bn, smallestCover(SIZES_FT, ...bn));
// Area of the biggest standard rug that fits a 12 x 15 ft room, for a bare border of 0 to 40 in.
const B = Array.from({ length: 21 }, (_, i) => i * 2);
const area = B.map((b) => { const [w, l] = livingSpace(144, 180, b); const r = largestFit(SIZES_FT, w, l); return r ? +((r[0] * r[1]) / 144).toFixed(0) : 0; });
console.log(area.join(','));
const stepify = (x, y) => ({ x: x.flatMap((v, i) => (i ? [v, v] : [v])), y: y.flatMap((v, i) => (i < y.length - 1 ? [v, v] : [v])) });
const st = stepify(B, area);
const fig = chart({
  title: 'Biggest rug for a 12 x 15 ft room', xLabel: 'Bare floor at each wall (in)', yLabel: 'Rug area (sq ft)',
  series: [{ name: 'Largest standard size', kind: 'line', x: st.x, y: st.y }], xDomain: [0, 40], yDomain: [0, 150], height: 300,
  desc: 'With 18 in of bare floor at each wall the biggest standard rug is 9 x 12 ft (108 sq ft); at 20 in it drops to 8 x 10 ft (80 sq ft) and at 26 in to 6 x 9 ft (54 sq ft).',
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'border', figure(fig, 'Area of the largest standard rug that fits a 12 x 15 ft room as the bare border grows from 0 to 40 in, from largestFit() and livingSpace() in src/lib/everyday/rug-size-calculator.ts. Standard sizes come in jumps, so a few inches of border can change the answer by a whole size.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
