// Figure for src/blog/guides/photo-watermark.md, made with the Photo watermark tool's own placement code
// (src/lib/web/watermark.ts: anchor, tileCentres, safeName). The logo size and gap rules (mw = W x size %, gap = gap % of the
// longer side) are copied from draw() in src/tools/photo-watermark/Tool.astro.
// Run: node --experimental-transform-types scripts/blog-figures/photo-watermark-guide.mjs
import fs from 'node:fs';
import { anchor, tileCentres, safeName } from '../../src/lib/web/watermark.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/photo-watermark.md', import.meta.url);
const LOGO = 600 / 200;
const mark = (W, size) => { const mw = W * size / 100; return [mw, mw / LOGO]; }; // from draw() in Tool.astro
const [lw, lh] = mark(4000, 25), [pw, ph] = mark(3000, 25);
const used = new Set();
console.log({ land: [lw, lh.toFixed(2), anchor('br', 4000, 3000, lw, lh, 0.03 * 3000)], port: [pw, ph, anchor('br', 3000, 4000, pw, ph, 0.03 * 3000)], tiles: tileCentres(4000, 3000, lw, lh, 0.2 * Math.max(lw, lh), 0).length, names: [safeName('IMG 2041.jpg', used, 'jpg'), safeName('IMG 2041.jpg', used, 'jpg')] });

const S = Array.from({ length: 88 }, (_, i) => i + 3);
const count = (size, gapPct) => { const [w, h] = mark(4000, size); return tileCentres(4000, 3000, w, h, gapPct / 100 * Math.max(w, h), 0).length; };
const fig = chart({
  title: 'Copies laid when tiling a 4,000 x 3,000 px photo', xLabel: 'Logo size (% of photo width)', yLabel: 'Copies drawn (log scale)',
  series: [
    { name: 'Gap 20%', kind: 'line', x: S, y: S.map((s) => Math.log10(count(s, 20))) },
    { name: 'Gap 60%', kind: 'line', x: S, y: S.map((s) => Math.log10(count(s, 60))), dash: '6 4' },
  ],
  xDomain: [3, 90], yDomain: [1, 4], yTicks: [1, 2, 3, 4], yFmt: (t) => String(10 ** t), height: 260,
  desc: `With a 3 to 1 logo and a 20% gap, the tool lays ${count(3, 20)} copies at size 3%, ${count(25, 20)} at 25% and ${count(90, 20)} at 90%. A 60% gap lays ${count(25, 60)} at 25%.`,
});
console.log([3, 10, 25, 50, 90].map((s) => [s, count(s, 20), count(s, 60)]));
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'tiles', figure(fig, 'How many copies of a 600 x 200 px logo the tool\'s tileCentres() lays over a 4,000 x 3,000 px photo, by logo size, at gaps of 20% and 60%. Copies that fall off the edge are counted, because they are what fill the corners when the layer is turned.'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
