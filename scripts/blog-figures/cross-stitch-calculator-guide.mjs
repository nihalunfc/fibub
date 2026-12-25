// Figure for src/blog/guides/cross-stitch-calculator.md, made with the tool's own maths (src/lib/everyday/cross-stitch-calculator.ts).
// Run: node --experimental-transform-types scripts/blog-figures/cross-stitch-calculator-guide.mjs
import fs from 'node:fs';
import { size } from '../../src/lib/everyday/cross-stitch-calculator.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/cross-stitch-calculator.md', import.meta.url);
const s = size({ w: 140, h: 180, cloth: 'aida', count: 14, margin: 3, marginUnit: 'in' });
console.log('worked example:', s.wIn, s.hIn, s.cutWIn, s.cutHIn, size({ w: 140, h: 180, cloth: 'aida', count: 18, margin: 0, marginUnit: 'in' }).wIn);
const C = [11, 12, 14, 16, 18, 20, 22];
const w = C.map((c) => +size({ w: 140, h: 180, cloth: 'aida', count: c, margin: 0, marginUnit: 'in' }).wIn.toFixed(2));
const h = C.map((c) => +size({ w: 140, h: 180, cloth: 'aida', count: c, margin: 0, marginUnit: 'in' }).hIn.toFixed(2));
const fig = chart({
  title: 'Finished size of a 140 x 180 stitch design by Aida count', xLabel: 'Aida count (stitches per inch)', yLabel: 'Finished size (inches)',
  series: [{ name: 'Height (180 stitches)', kind: 'line', x: C, y: h }, { name: 'Width (140 stitches)', kind: 'line', x: C, y: w, dash: '5 4' }],
  xDomain: [11, 22], yDomain: [0, 18], height: 280,
  desc: `On 11 count Aida the design is ${w[0]} x ${h[0]} in; on 14 count ${w[2]} x ${h[2]} in; on 22 count ${w[6]} x ${h[6]} in.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'count', figure(fig, 'Width and height in inches of a 140 x 180 stitch design on Aida from 11 to 22 count, from size() in the cross stitch tool. Size is the stitch count divided by the count, so doubling the count halves the size.'));
fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
