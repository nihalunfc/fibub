// Figures for src/blog/guides/image-colour-picker.md, made with the maths of the Image colour picker
// (src/lib/everyday/image-colour-picker.ts: medianCut, toHex, toHsl).
// Run: node --experimental-transform-types scripts/blog-figures/image-colour-picker-guide.mjs
import fs from 'node:fs';
import { medianCut } from '../../src/lib/everyday/image-colour-picker.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/image-colour-picker.md', import.meta.url);
// A made-up 60 x 40 picture: pale sky fading to blue, a green hill, an orange sun and a little repeatable "noise".
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const W = 60, H = 40, data = [];
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
  let c;
  if ((x - 44) ** 2 + (y - 9) ** 2 < 30) c = [255, 140, 0];
  else if (y > 26 + 4 * Math.sin(x / 7)) c = [46, 139, 87];
  else c = [120 + y * 3, 180 + y * 2, 255];
  data.push(...c.map((v) => Math.max(0, Math.min(255, Math.round(v + (rnd() - 0.5) * 16)))), 255);
}
// Average distance (in RGB steps, straight-line) from each pixel to its nearest palette colour.
const err = (pal) => { let s = 0; for (let i = 0; i < data.length; i += 4) { let best = 1e9; for (const p of pal) { const d = Math.hypot(data[i] - p.rgb[0], data[i + 1] - p.rgb[1], data[i + 2] - p.rgb[2]); if (d < best) best = d; } s += best; } return s / (data.length / 4); };
const ns = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const errs = ns.map((n) => +err(medianCut(data, n)).toFixed(1));
const pal3 = medianCut(data, 3).map((p) => [p.rgb.join(','), +(100 * p.share).toFixed(1)]);
console.log(JSON.stringify({ errs, pal3 }));
const fig = chart({
  title: 'How close a palette gets to the picture', xLabel: 'Colours asked for in the palette', yLabel: 'Average colour error (0 to 441)',
  series: [{ name: 'Palette', kind: 'line', x: ns, y: errs }, { name: '', kind: 'dots', x: ns, y: errs, size: 3.5, noLegend: true }],
  xDomain: [1, 10], xTicks: ns, yDomain: [0, Math.ceil(Math.max(...errs) / 10) * 10], height: 280,
  desc: `For a made-up picture, one colour leaves an average error of ${errs[0]} RGB steps; ten colours bring it down to ${errs[9]}.`,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'palette', figure(fig, 'Figure 1. medianCut() run on a made-up 60 by 40 picture (sky, hill, sun, light noise) for 1 to 10 colours. The error is the average straight-line distance in red, green, blue steps from each pixel to the nearest palette colour.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1), 'KB');
}
