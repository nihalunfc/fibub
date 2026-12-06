// Figure for src/blog/guides/image-to-svg.md, made with the Image to SVG tool's own tracer
// (src/lib/image/trace.ts: trace, DEFAULTS). Run: node scripts/blog-figures/image-to-svg-guide.mjs
// The test picture is our own: a black ring (a round stamp) drawn into a square picture of each size,
// outer radius 40% of the side and inner radius 20%, the same way tests/tools/image-to-svg.mjs draws its ring.
import fs from 'node:fs';
import { trace, DEFAULTS } from '../../src/lib/image/trace.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/image-to-svg.md', import.meta.url);
function stamp(S) {
  const px = new Uint8ClampedArray(S * S * 4).fill(255), c = S / 2, ro = 0.4 * S, ri = 0.2 * S;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const d2 = (x + 0.5 - c) ** 2 + (y + 0.5 - c) ** 2; if (d2 <= ro * ro && d2 > ri * ri) px.set([0, 0, 0, 255], (y * S + x) * 4); }
  return px;
}
const sizes = [100, 200, 300, 400, 600, 800, 1000, 1200];
const rows = sizes.map((S) => {
  const px = stamp(S), r = [0, 1, 2, 3].map((s) => trace(px, S, S, { ...DEFAULTS, smooth: s }));
  return { S, png_raw_kb: +(S * S * 4 / 1024).toFixed(0), kb: r.map((x) => +(x.svg.length / 1024).toFixed(2)), pts: r.map((x) => x.points), shapes: r.map((x) => x.shapes) };
});
console.log(JSON.stringify(rows));
const names = ['Exact pixel corners', 'Smooth', 'Smoother'];
const svg = chart({
  title: 'SVG size of a traced round stamp', xLabel: 'Detail: picture side in pixels', yLabel: 'SVG file size (KB)',
  series: [0, 1, 2].map((s) => ({ name: names[s], kind: 'line', x: sizes, y: rows.map((r) => r.kb[s]) })),
  xDomain: [0, 1250], desc: `At 1200 px the exact trace is ${rows.at(-1).kb[0]} KB, Smooth ${rows.at(-1).kb[1]} KB and Smoother ${rows.at(-1).kb[2]} KB.`, height: 280,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'size', figure(svg, 'File size of the SVG for the same ring drawn at different picture sizes, traced with three smoothness settings. Exact corners keep every pixel step, so the file grows with the picture; smoothing grows much more slowly. Our own test picture, traced with trace() from the tool.'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (svg.length / 1024).toFixed(1) + ' KB');
