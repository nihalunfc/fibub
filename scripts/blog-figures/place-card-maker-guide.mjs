// Figure for src/blog/guides/place-card-maker.md, made with the place card maker's own code (src/lib/everyday/place-card-maker.ts).
// Run: node --experimental-transform-types scripts/blog-figures/place-card-maker-guide.mjs
import fs from 'node:fs';
import { grid, parseGuests, sheetCount } from '../../src/lib/everyday/place-card-maker.ts';
import { chart, figure, inject } from './svg.mjs';
// Turn a series into a staircase: hold the old value until x, then jump.
const stair = (x, y) => ({ x: x.flatMap((v, i) => (i ? [v, v] : [v])), y: y.flatMap((v, i) => (i ? [y[i - 1], v] : [v])) });
const ART = new URL('../../src/blog/guides/place-card-maker.md', import.meta.url);
const H = Array.from({ length: 41 }, (_, i) => 20 + i); // folded height 20..60 mm
const per = (w, paper) => H.map((h) => { const g = grid(w, h, paper); return 'error' in g ? 0 : g.per; });
const w90 = per(90, 'a4'), w60 = per(60, 'a4'), w90l = per(90, 'letter');
console.log('90 mm A4 at h=45:', w90[25], ' 60 mm A4 at h=45:', w60[25], ' 90 mm Letter at h=45:', w90l[25]);
console.log('guests', JSON.stringify(parseGuests('name,table,meal\n"Doe, Jane",4,Vegetarian\nRam Singh,,', 'Welcome')), 'sheets for 60 guests at 6/sheet', sheetCount(60, 6));
const fig = chart({
  title: 'Cards per sheet by folded height', xLabel: 'Folded card height (mm)', yLabel: 'Cards on one sheet',
  series: [{ name: '60 mm wide, A4', kind: 'line', ...stair(H, w60) }, { name: '90 mm wide, A4', kind: 'line', ...stair(H, w90), dash: '5 4' }, { name: '90 mm wide, US Letter', kind: 'line', ...stair(H, w90l), colour: 'var(--muted)' }],
  xDomain: [20, 60], yDomain: [0, 14], vlines: [{ x: 45, text: '45 mm' }], height: 290,
  desc: `At 45 mm folded height an A4 sheet takes ${w60[25]} cards 60 mm wide or ${w90[25]} cards 90 mm wide; US Letter takes ${w90l[25]} of the 90 mm ones.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'sheet', figure(fig, 'Cards per sheet from grid(): the flat card is as wide as the folded one and twice as tall, with an 8 mm printer margin all round. The line drops each time a whole row or column no longer fits. 90 x 45 mm tents give 6 on A4 and 4 on US Letter.'));
fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
