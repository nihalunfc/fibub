// Figure for src/blog/guides/image-splitter.md, made with the Image splitter's own maths (src/lib/web/split.ts: gridTiles, posterPlan, PAPERS, mmToPt).
// Run: node scripts/blog-figures/image-splitter-guide.mjs   (prints the worked-example numbers and rewrites the chart inside the guide)
import fs from 'node:fs';
import { gridTiles, posterPlan, PAPERS, mmToPt, tileName } from '../../src/lib/web/split.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/image-splitter.md', import.meta.url);
const ptToMm = (pt) => (pt / 72) * 25.4;

// Worked example: a 2000 x 2000 px photo cut 3 x 3, and a 3000 x 2000 px photo as a poster on A4.
const g = gridTiles(2000, 2000, 3, 3);
console.log('3x3 of 2000:', g.map((t) => `${t.w}x${t.h}`).join(' '), 'area', g.reduce((s, t) => s + t.w * t.h, 0));
console.log('post names:', g.map((t) => tileName('beach.jpg', t, 9, 3, 3, true, 'png')).join(' '));
const pano = gridTiles(4000, 1000, 1, 3); console.log('3x1 of 4000x1000:', pano.map((t) => `${t.w}x${t.h}`).join(' '));
const [aw, ah] = PAPERS.a4, m = mmToPt(10), ov = mmToPt(10);
for (const cols of [2, 3, 4]) {
  const p = posterPlan(3000, 2000, aw, ah, m, ov, cols), l = posterPlan(3000, 2000, ah, aw, m, ov, cols);
  console.log(`A4 portrait ${cols} across: ${p.rows} rows, ${p.rows * cols} sheets, ${ptToMm(p.posterW).toFixed(1)} x ${ptToMm(p.posterH).toFixed(1)} mm, ${(3000 / (ptToMm(p.posterW) / 25.4)).toFixed(0)} ppi | landscape: ${l.rows} rows, ${l.rows * cols} sheets, ${ptToMm(l.posterW).toFixed(1)} x ${ptToMm(l.posterH).toFixed(1)} mm`);
}

// Figure: sheets of A4 against finished poster width, for 1 to 6 sheets across, upright and sideways paper.
const across = [1, 2, 3, 4, 5, 6];
const plans = (land) => across.map((c) => posterPlan(3000, 2000, land ? ah : aw, land ? aw : ah, m, ov, c));
const P = plans(false), L = plans(true);
const wcm = (pl) => pl.map((p) => +(ptToMm(p.posterW) / 10).toFixed(1)), n = (pl) => pl.map((p) => p.rows * p.cols);
console.log('upright', P.map((p) => `${(ptToMm(p.posterW) / 10).toFixed(1)}cm:${p.rows * p.cols}`).join(' '), '| sideways', L.map((p) => `${(ptToMm(p.posterW) / 10).toFixed(1)}cm:${p.rows * p.cols}`).join(' '));
const fig = chart({
  title: 'Sheets of A4 for a 3:2 photo printed as a poster', xLabel: 'Finished poster width (cm)', yLabel: 'Sheets in all',
  series: [
    { name: 'Paper upright (portrait)', kind: 'line', x: wcm(P), y: n(P) },
    { name: 'Paper sideways (landscape)', kind: 'line', x: wcm(L), y: n(L), dash: '5 4' },
    { name: '', kind: 'dots', x: wcm(P), y: n(P), size: 3.5, noLegend: true, colour: 'var(--c-blog)' },
    { name: '', kind: 'dots', x: wcm(L), y: n(L), size: 3.5, noLegend: true, colour: 'var(--c-tools)' },
  ],
  xDomain: [0, 170], yDomain: [0, 36], height: 260,
  desc: `A 3000 by 2000 pixel photo on A4 with a 10 mm edge and 10 mm overlap. Upright paper, 1 to 6 across: ${n(P).join(', ')} sheets. Sideways paper: ${n(L).join(', ')} sheets.`,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'sheets', figure(fig, 'Sheets needed for a 3000 by 2000 pixel photo on A4 with a 10 mm blank edge and a 10 mm glue overlap, worked out with posterPlan() from the Image splitter. Each dot is one more sheet across; the sheet count grows with the area of the poster, so doubling the width roughly quadruples the paper.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
