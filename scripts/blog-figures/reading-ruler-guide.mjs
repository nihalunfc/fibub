// Figure for src/blog/guides/reading-ruler.md. The ruler and lens maths lives only in the page script, so the lines below are
// copied from draw() in src/tools/reading-ruler/Tool.astro (shade heights and the lens transform), with the DOM replaced by
// plain numbers. The lens shows the page through translate(size/2 - lx*zoom, ...) scale(zoom), so a circle `size` px wide
// shows size / zoom px of the page.
// Run: node scripts/blog-figures/reading-ruler-guide.mjs   (rewrites the chart inside the guide)
import fs from 'node:fs';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/reading-ruler.md', import.meta.url);
// --- from draw() in src/tools/reading-ruler/Tool.astro ---
const shades = (H, bandY, h) => ({ top: bandY, bot: Math.max(0, H - bandY - h) }); // top.style.height = bandY; bot.style.height = max(0, H - bandY - S.h)
const lensView = (size, zoom, lx = 0) => { const tx = size / 2 - lx * zoom; const left = (0 - tx) / zoom, right = (size - tx) / zoom; return right - left; }; // lensIn transform
// --- end ---
console.log(JSON.stringify({ letter: shades(1200, 300, 40), v25: lensView(180, 2.5, 400), v4: lensView(180, 4, 400), v300: lensView(300, 4, 400) }));
const zooms = Array.from({ length: 8 }, (_, i) => 1.5 + i * 0.5); // the page's slider: 1.5x to 5x in steps of 0.5
const series = [100, 180, 300].map((s) => ({ name: `${s} px lens${s === 180 ? ' (default)' : ''}`, kind: 'line', x: zooms, y: zooms.map((z) => +lensView(s, z, 400).toFixed(1)), dash: s === 180 ? undefined : s === 100 ? '2 3' : '6 4' }));
const svg = chart({
  title: 'How much of the page the magnifier shows', xLabel: 'Magnifier zoom (x)', yLabel: 'Page width inside the lens (px)',
  series, xDomain: [1.5, 5], yDomain: [0, 210], xTicks: zooms, xFmt: (z) => z + 'x',
  desc: 'A 180 px lens shows 120 px of the page at 1.5x, 72 px at 2.5x and 36 px at 5x.', height: 270,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'lens', figure(svg, 'The width of the page seen through the reading ruler\'s magnifier, from the lens transform copied from the page script, for the three lens sizes and every zoom step the sliders allow.'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (svg.length / 1024).toFixed(1) + ' KB');
