// Figure for src/blog/guides/photo-print-sizer.md, made with the Photo print sizer's own layout code (src/lib/docs/printsizer.ts: bestGrid, PHOTO_SIZES, SHEETS).
// Run: node scripts/blog-figures/photo-print-sizer-guide.mjs   (rewrites the chart inside the guide)
import fs from 'node:fs';
import { PHOTO_SIZES, SHEETS, bestGrid, paginate } from '../../src/lib/docs/printsizer.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/photo-print-sizer.md', import.meta.url);
const P = (id) => PHOTO_SIZES.find((s) => s.id === id), S = (id) => SHEETS.find((s) => s.id === id);
const MARGIN = 5; // mm all round, our choice for a home printer
const cases = [['wallet', 'letter', 'Wallet on Letter'], ['35x45', 'a4', '35 x 45 mm on A4'], ['2x2', 'letter', '2 x 2 in on Letter']];
const gaps = Array.from({ length: 61 }, (_, i) => i / 10);
const per = (p, s, g) => bestGrid(S(s).w, S(s).h, P(p).w, P(p).h, MARGIN, g, 'best').count;
console.log(JSON.stringify({
  wallet: [0, 2].map((g) => bestGrid(S('letter').w, S('letter').h, P('wallet').w, P('wallet').h, MARGIN, g, 'best')),
  sheets: paginate(3, 4, 8, true), table: cases.map(([p, s]) => [p, s, per(p, s, 0), per(p, s, 2), per(p, s, 5)]),
}));
const fig = chart({
  title: 'Photos per sheet as the gap between prints grows', xLabel: 'Gap between prints (mm), 5 mm margin', yLabel: 'Prints per sheet',
  series: cases.map(([p, s, name]) => ({ name, kind: 'line', x: gaps, y: gaps.map((g) => per(p, s, g)) })),
  xDomain: [0, 6], yDomain: [0, 36], height: 280,
  desc: `With a 5 mm margin, wallet prints on Letter drop from ${per('wallet', 'letter', 0)} to ${per('wallet', 'letter', 2)} per sheet once there is any gap; 35 x 45 mm on A4 go from ${per('35x45', 'a4', 0)} to ${per('35x45', 'a4', 6)}.`,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'gap', figure(fig, 'Prints per sheet from the tool\'s own layout code with a 5 mm margin and "Best fit" direction. Counts fall in steps: a fraction of a millimetre can cost a whole row.'));
  fs.writeFileSync(ART, md);
  console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
