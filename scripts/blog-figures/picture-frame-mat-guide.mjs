// Figure for src/blog/guides/picture-frame-mat.md, from src/lib/everyday/picture-frame-mat.ts.
// Run: node --experimental-transform-types scripts/blog-figures/picture-frame-mat-guide.mjs
import fs from 'node:fs';
import { mat } from '../../src/lib/everyday/picture-frame-mat.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/picture-frame-mat.md', import.meta.url);
const W = [5, 5.5, 6, 6.5, 7, 7.5, 8, 8.5, 9, 9.5, 10];
const m = (w, weighted) => mat({ frameW: 11, frameH: 14, printW: w, printH: w * 1.25, overlap: 0.25, weighted, extraPct: 10 });
const side = W.map((w) => +m(w, true).side.toFixed(3)), top = W.map((w) => +m(w, true).top.toFixed(3)), bot = W.map((w) => +m(w, true).bottom.toFixed(3));
console.log('8x10', JSON.stringify(m(8, true)), side.join(','), top.join(','), bot.join(','));
const fig = chart({
  title: 'Borders in an 11 x 14 in frame as the print grows (4:5 prints)', xLabel: 'Print width (inches)', yLabel: 'Border (inches)',
  series: [{ name: 'Sides', kind: 'line', x: W, y: side }, { name: 'Top', kind: 'line', x: W, y: top }, { name: 'Bottom (10% wider)', kind: 'line', x: W, y: bot }],
  xDomain: [5, 10], yDomain: [0, 5], xFmt: (t) => t + '"', height: 290,
  desc: `For an 8 x 10 in print the sides are ${side[6]} in, the top ${top[6]} in and the bottom ${bot[6]} in.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'borders', figure(fig, 'From mat() in the picture frame mat code, with 1/4 in overlap and the bottom 10% wider than the top. The bottom is always a little above the top, and all borders shrink as the print fills the frame.'));
fs.writeFileSync(ART, md); console.log('chart KB', (fig.length / 1024).toFixed(1));
