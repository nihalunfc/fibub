// Figures for src/blog/guides/background-remover.md, made with the Background remover's own code
// (src/lib/image/bgremove.ts: edgeColour, floodBackground, makeAlpha).
// Run: node scripts/blog-figures/background-remover-guide.mjs   (rewrites the charts inside the guide)
import fs from 'node:fs';
import { edgeColour, floodBackground, makeAlpha } from '../../src/lib/image/bgremove.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/background-remover.md', import.meta.url);
// The guide's test photo: 200 x 150 px, grey background, a 60 x 80 red mug with a 20 x 20 white label,
// and a 70 x 20 px grey shadow under the mug.
const w = 200, h = 150, d = new Uint8ClampedArray(w * h * 4);
const paint = (x0, y0, x1, y1, c) => { for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const i = (y * w + x) * 4; d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255; } };
paint(0, 0, w, h, [235, 235, 235]);
paint(65, 110, 135, 130, [205, 205, 205]); // shadow
paint(70, 30, 130, 110, [180, 40, 40]); // mug
paint(90, 60, 110, 80, [250, 250, 250]); // label
const bg = edgeColour(d, w, h);
const cleared = (t) => floodBackground(d, w, h, bg, t).reduce((a, v) => a + v, 0);
const tols = Array.from({ length: 101 }, (_, i) => i);
const pct = tols.map((t) => +((100 * cleared(t)) / (w * h)).toFixed(2));
console.log(JSON.stringify({ bg, at: [5, 10, 11, 12, 63, 64].map((t) => [t, cleared(t)]) }));

const fig1 = chart({
  title: 'How much of the test photo is cleared', xLabel: 'Tolerance (%)', yLabel: 'Pixels cleared (%)',
  series: [{ name: 'Cleared', kind: 'step', x: tols, y: pct }], xDomain: [0, 100], yDomain: [70, 100],
  vlines: [{ x: 12, text: 'shadow goes' }, { x: 64, text: 'mug goes', left: true }], height: 250,
  desc: 'Below tolerance 12 about 79 percent of the photo is cleared; from 12 to 63 it is 84 percent; from 64 everything is cleared.',
});
// Figure 2: alpha across the mug's left edge (row 70) with soft edge 0 and 2 px.
const mask = floodBackground(d, w, h, bg, 30);
const xs = Array.from({ length: 21 }, (_, i) => 60 + i);
const row = (f) => { const a = makeAlpha(mask, null, w, h, f); return xs.map((x) => a[70 * w + x]); };
const hard = row(0), soft = row(2);
console.log(JSON.stringify({ soft: soft.filter((v, i) => i > 0 && (v !== soft[i - 1] || v === 255)).slice(0, 9) }));
const fig2 = chart({
  title: 'The mug’s left edge, hard and soft', xLabel: 'Pixel column', yLabel: 'Opacity (0 to 255)',
  series: [{ name: 'Soft edge 0', kind: 'line', x: xs, y: hard, dash: '5 4' }, { name: 'Soft edge 2 px', kind: 'line', x: xs, y: soft }],
  xDomain: [60, 80], yDomain: [0, 255], yTicks: [0, 64, 128, 192, 255], vlines: [{ x: 70, text: 'mug starts' }], height: 250,
  desc: 'With no soft edge the opacity jumps from 0 to 255 at the mug edge; with a 2 pixel soft edge it rises over about six pixels.',
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'tolerance', figure(fig1, 'The test photo run through floodBackground() at every tolerance from 0 to 100. The two steps are the shadow (distance 11.8 %) and the mug (63.8 %); the label goes with the mug.'));
  md = inject(md, 'edge', figure(fig2, 'Opacity along one row across the mug\'s left edge, from makeAlpha() with soft edge 0 and 2 px.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
