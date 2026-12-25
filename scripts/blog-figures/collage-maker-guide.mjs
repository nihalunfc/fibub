// Figure for src/blog/guides/collage-maker.md, made with the collage maker's own layout code
// (src/lib/image/collage.ts: layoutsFor, cellRect, SIZES; the cover-crop scale is the one in draw()).
// Run: node --experimental-transform-types scripts/blog-figures/collage-maker-guide.mjs
import fs from 'node:fs';
import { layoutsFor, cellRect, SIZES } from '../../src/lib/image/collage.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/collage-maker.md', import.meta.url);
const { w: W, h: H } = SIZES.wide, BORDER = 15;
const L = layoutsFor(5);
console.log(L.map((l) => l.name));
const hero = L.find((l) => l.id === 'hero');
const rects = hero.cells.map((c) => cellRect(c, W, H, BORDER));
console.log('g', BORDER / 1000 * Math.min(W, H), rects.slice(0, 3).map((r) => [r.w.toFixed(1), r.h.toFixed(1)]));
// Share of each photo that stays visible: draw() scales by max(boxW / iw, boxH / ih) and crops the rest.
const kept = (r, iw, ih) => { const s = Math.max(r.w / iw, r.h / ih); return (r.w / s) * (r.h / s) / (iw * ih); };
const big = rects[0], small = rects[1];
console.log('big crop', (4000 - big.w / Math.max(big.w / 4000, big.h / 3000)) / 2, 'small crop', (3000 - small.h / Math.max(small.w / 4000, small.h / 3000)) / 2);
const avg = (l, iw, ih) => { const rs = l.cells.map((c) => cellRect(c, W, H, BORDER)); return +(100 * rs.reduce((s, r) => s + kept(r, iw, ih), 0) / rs.length).toFixed(1); };
const land = L.map((l) => avg(l, 4000, 3000)), port = L.map((l) => avg(l, 3000, 4000));
console.log(L.map((l, i) => [l.id, land[i], port[i]]));
const short = { grid: 'Grid', cols: 'Columns', row: 'Row', col: 'Column', hero: 'Big+rest', banner: 'Wide top' };
const svg = chart({
  title: 'Five photos on a 16:9 wide collage', xLabel: 'Layout', yLabel: 'Photo kept on average (%)',
  series: [{ name: 'Landscape 4:3 photos', kind: 'dots', x: L.map((_, i) => i + 1), y: land, size: 5 }, { name: 'Portrait 3:4 photos', kind: 'dots', x: L.map((_, i) => i + 1), y: port, size: 5 }],
  xTicks: L.map((_, i) => i + 1), xFmt: (t) => short[L[t - 1]?.id] ?? '', xDomain: [0.5, L.length + 0.5], yDomain: [0, 100], height: 260,
  desc: `Average share of each photo left after cropping, landscape then portrait: ${L.map((l, i) => `${short[l.id]} ${land[i]}% and ${port[i]}%`).join('; ')}.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'kept', figure(svg, 'For each of the six layouts the tool offers for five photos, the average share of each photo that stays in view on the 2,400 x 1,350 px canvas with border 15, for 4:3 landscape and 3:4 portrait photos. Worked out with the tool\'s cellRect() and the cover-crop rule in its draw().'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (svg.length / 1024).toFixed(1) + ' KB');
