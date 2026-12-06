// Figure for src/blog/guides/blur-faces.md, made with the Blur faces tool's own code
// (src/lib/image/redact.ts: applyBox, which calls blur() and pixelate()).
// Run: node scripts/blog-figures/blur-faces-guide.mjs   (rewrites the chart inside the guide)
import fs from 'node:fs';
import { applyBox } from '../../src/lib/image/redact.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/blur-faces.md', import.meta.url);
// Our own test picture: a 300 x 90 px box (a number plate in a 3000 x 2000 photo) filled with black and white
// vertical stripes 9 px wide, about the stroke width of plate letters at that size.
const BW = 300, BH = 90, STRIPE = 9;
const stripes = () => { const d = new Uint8ClampedArray(BW * BH * 4); for (let y = 0; y < BH; y++) for (let x = 0; x < BW; x++) { const v = Math.floor(x / STRIPE) % 2 ? 255 : 0, i = (y * BW + x) * 4; d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255; } return d; };
// Contrast left: biggest minus smallest grey along the middle row, away from the box ends, as % of full black-to-white.
const left = (mode, s) => { const d = stripes(); applyBox(d, BW, BH, { x: 0, y: 0, w: BW, h: BH }, mode, s); let lo = 255, hi = 0; for (let x = 60; x < 240; x++) { const v = d[((BH >> 1) * BW + x) * 4]; lo = Math.min(lo, v); hi = Math.max(hi, v); } return +((100 * (hi - lo)) / 255).toFixed(1); };
const S = [1, 2, 3, 5, 7, 10, 15, 20, 25, 30, 40, 50, 60, 70, 80, 90, 100];
const blurL = S.map((s) => left('blur', s));
// Pixelate: how many squares cover the plate across and down (same block size as pixelate() uses).
const m = Math.min(BW, BH), block = (s) => Math.max(2, Math.round(2 + (s / 100) * 0.3 * m));
const across = S.map((s) => Math.ceil(BW / block(s))), down = S.map((s) => Math.ceil(BH / block(s)));
console.log(JSON.stringify({ blur: Object.fromEntries(S.map((s, i) => [s, blurL[i]])), across: Object.fromEntries(S.map((s, i) => [s, across[i]])), down: Object.fromEntries(S.map((s, i) => [s, down[i]])), at60: { radius: Math.max(1, Math.round(1 + 0.6 * 0.25 * m)), block: block(60) } }));
const fig = chart({
  title: 'Blur: how much of a 9 px stripe pattern survives', xLabel: 'Strength setting', yLabel: 'Contrast left (%)',
  series: [{ name: 'Blur', kind: 'line', x: S, y: blurL }, { name: 'Black box', kind: 'line', x: [1, 100], y: [0, 0] }],
  xDomain: [1, 100], yDomain: [0, 100], height: 240,
  desc: 'On a 300 by 90 pixel box of 9 pixel stripes, blur leaves full contrast at strength 1 and 2, about a third at 15, and almost none from 20 up; the black box leaves none.',
});
const fig2 = chart({
  title: 'Pixelate: squares left on a 300 x 90 px plate', xLabel: 'Strength setting', yLabel: 'Squares',
  series: [{ name: 'Across', kind: 'step', x: S, y: across }, { name: 'Down', kind: 'step', x: S, y: down }],
  xDomain: [1, 100], yDomain: [0, 160], height: 240,
  desc: 'At strength 1 the plate is 150 squares across and 45 down, at 60 it is 17 across and 5 down, at 100 it is 11 across and 4 down.',
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'contrast', figure(fig, 'Black and white stripes 9 px wide in a 300 x 90 px box, run through the tool\'s applyBox() at each strength. Contrast is the gap between the lightest and darkest pixel along the middle row. A synthetic test pattern, not a real plate.'));
  md = inject(md, 'squares', figure(fig2, 'The square size pixelate() uses for a 300 x 90 px box at each strength, as squares across and down. Fewer squares means less detail left.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig, fig2].map((f) => (f.length / 1024).toFixed(1) + ' KB').join(', '));
}
