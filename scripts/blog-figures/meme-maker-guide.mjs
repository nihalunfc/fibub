// Figure for src/blog/guides/meme-maker.md, made with the Meme maker's own fitting code (src/lib/image/frame.ts: fitText)
// and the layout numbers copied from render() in src/tools/meme-maker/Tool.astro (margin 3 % of width, top/bottom text up
// to 34 % of the height with 1.1 line spacing, caption bar up to 60 % of the height, bar = lines x size x 1.2 + margin x 1.4).
// Run: node scripts/blog-figures/meme-maker-guide.mjs   (rewrites the chart inside the guide)
import fs from 'node:fs';
import { fitText } from '../../src/lib/image/frame.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/meme-maker.md', import.meta.url);
const W = 1200, H = 900, SIZE = (W * 8) / 100, pad = W * 0.03;
// n short lines (one word per line), so the line count is fixed and only the height limit decides the size.
const textOf = (n) => Array.from({ length: n }, (_, i) => 'L' + i).join('\n');
const narrow = (t, s) => t.length * s * 0.1;
const ns = [1, 2, 3, 4, 5, 6, 7, 8];
const classic = ns.map((n) => fitText(textOf(n), W - 2 * pad, H * 0.34, SIZE, narrow, 1.1).size);
const barFit = ns.map((n) => fitText(textOf(n), W - 2 * pad, H * 0.6, SIZE, narrow));
const bar = barFit.map((f) => f.size);
const barH = barFit.map((f) => Math.round(f.lines.length * f.size * 1.2 + pad * 1.4));
console.log(JSON.stringify({ classic, bar, barH }));
const svg = chart({
  title: 'Letter height on a 1200 x 900 photo, text size 8 %', xLabel: 'Lines of text', yLabel: 'Letter height (px)',
  series: [{ name: 'Top or bottom text', kind: 'line', x: ns, y: classic }, { name: 'Caption bar', kind: 'line', x: ns, y: bar, dash: '5 4' }],
  xTicks: ns, xDomain: [1, 8], yDomain: [0, 100],
  desc: `Top or bottom text keeps 96 px letters for 1 or 2 lines, then shrinks (${classic[2]} px at 3 lines, ${classic[5]} px at 6). The caption bar keeps 96 px up to 4 lines.`, height: 260,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'lines', figure(svg, 'Letter height the tool chooses as text grows, from fitText() with the page\'s own limits: top or bottom text may fill 34 % of the picture height, a caption bar 60 %.'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (svg.length / 1024).toFixed(1) + ' KB');
