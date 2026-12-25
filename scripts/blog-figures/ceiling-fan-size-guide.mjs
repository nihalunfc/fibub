// Figure for src/blog/guides/ceiling-fan-size.md, made with the tool's own maths (src/lib/everyday/ceiling-fan-size.ts).
// Run: node --experimental-transform-types scripts/blog-figures/ceiling-fan-size-guide.mjs
import fs from 'node:fs';
import { downrod, spanFor } from '../../src/lib/everyday/ceiling-fan-size.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/ceiling-fan-size.md', import.meta.url);
console.log(spanFor(168), downrod(120, 102, 12), downrod(108, 102, 12), downrod(144, 102, 12));
const H = Array.from({ length: 13 }, (_, i) => 84 + i * 6); // 7 ft to 13 ft, in inches
const exact = H.map((h) => Math.max(0, downrod(h, 102, 12).exact));
const sold = H.map((h) => downrod(h, 102, 12).rod);
const blades = H.map((h) => +(downrod(h, 102, 12).blades / 12).toFixed(2));
const stepify = (x, y) => ({ x: x.flatMap((v, i) => (i ? [v, v] : [v])), y: y.flatMap((v, i) => (i < y.length - 1 ? [v, v] : [v])) });
const sx = stepify(H.map((h) => h / 12), sold);
const fig = chart({
  title: 'Downrod needed by ceiling height', xLabel: 'Ceiling height (ft)', yLabel: 'Downrod (in)',
  series: [{ name: 'Length worked out', kind: 'line', x: H.map((h) => h / 12), y: exact }, { name: 'Length sold', kind: 'line', x: sx.x, y: sx.y, dash: '5 4' }],
  xDomain: [7, 13], yDomain: [0, 50], height: 300,
  desc: `For blades 8.5 ft up and a 12 in fan body: a 9 ft ceiling needs no rod, 10 ft needs 6 in, 11 ft needs 18 in and 12 ft needs 30 in so a 36 in rod is bought, with blades at ${blades[10]} ft.`,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'rod', figure(fig, 'The solid line is ceiling height minus blade height (8.5 ft) minus the 12 in fan body, from downrod() in src/lib/everyday/ceiling-fan-size.ts; the dashed line is the next standard rod length. Because rods come in steps, the blades end up a little lower than the target on some ceilings. Below about 9 ft the sum is zero or negative and a flush-mount fan is the choice.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
