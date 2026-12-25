// Figure for src/blog/guides/hockey-stick-size.md, made with the Hockey stick size tool's maths (src/lib/everyday/hockey-stick-size.ts).
// Run: node --experimental-transform-types scripts/blog-figures/hockey-stick-size-guide.mjs
import fs from 'node:fs';
import { stickSize } from '../../src/lib/everyday/hockey-stick-size.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/hockey-stick-size.md', import.meta.url);
const H = Array.from({ length: 17 }, (_, i) => 120 + i * 5); // 120 to 200 cm
const len = (fit, h) => stickSize(h, 0, fit, 'shoes').lengthIn;
for (const h of [150, 165, 177.8, 190]) console.log(h, len('short', h), len('standard', h), len('long', h), stickSize(h, 0, 'standard', 'shoes').group);
const fig = chart({
  title: 'Stick length by height (in skates, to the chin)', xLabel: 'Height in shoes (cm)', yLabel: 'Stick length (inches)',
  series: [{ name: 'Shorter', kind: 'line', x: H, y: H.map((h) => len('short', h)), dash: '5 4' }, { name: 'Standard', kind: 'line', x: H, y: H.map((h) => len('standard', h)) }, { name: 'Longer', kind: 'line', x: H, y: H.map((h) => len('long', h)), dash: '5 4' }],
  xDomain: [120, 200], yDomain: [35, 70], hlines: [{ y: 54.5, text: 'junior / intermediate' }], height: 300,
  desc: `Standard stick length rises from ${len('standard', 120)} inches at 120 cm to ${len('standard', 200)} inches at 200 cm; the shorter and longer fits sit about 2 inches either side.`,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'length', figure(fig, 'Stick length from stickSize() for heights of 120 to 200 cm, measured in shoes (the tool adds 2.5 cm for skates). The shorter and longer options sit about 2 inches either side of standard, matching the 1 to 2 inch rule of thumb.'));
  fs.writeFileSync(ART, md); console.log('Chart', (fig.length / 1024).toFixed(1) + ' KB');
}
