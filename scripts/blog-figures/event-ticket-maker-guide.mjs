// Figure for src/blog/guides/event-ticket-maker.md, made with the ticket maker's own code (src/lib/everyday/event-ticket-maker.ts).
// Run: node --experimental-transform-types scripts/blog-figures/event-ticket-maker-guide.mjs
import fs from 'node:fs';
import { grid, numbers, pageCount, autoDigits } from '../../src/lib/everyday/event-ticket-maker.ts';
import { chart, figure, inject } from './svg.mjs';
// Turn a series into a staircase: hold the old value until x, then jump.
const stair = (x, y) => ({ x: x.flatMap((v, i) => (i ? [v, v] : [v])), y: y.flatMap((v, i) => (i ? [y[i - 1], v] : [v])) });
const ART = new URL('../../src/blog/guides/event-ticket-maker.md', import.meta.url);
const C = Array.from({ length: 151 }, (_, i) => i); // 0..150 tickets
const pages = (w, h) => { const per = grid(w, h, 'a4', 35).per; return C.map((n) => pageCount(n, per)); };
const big = pages(150, 55), small = pages(120, 45);
console.log('150x55 A4 per', grid(150, 55, 'a4', 35).per, '120x45 per', grid(120, 45, 'a4', 35).per, 'pages for 120:', pageCount(120, 5), pageCount(120, 6), 'for 250:', pageCount(250, 5));
console.log(numbers(1, 3, 3).join(), numbers(998, 4, 3).join(), 'digits for 1..250', autoDigits(1, 250));
const fig = chart({
  title: 'A4 pages needed by number of tickets', xLabel: 'Tickets', yLabel: 'Pages to print',
  series: [{ name: '150 x 55 mm (5 per page)', kind: 'line', ...stair(C, big) }, { name: '120 x 45 mm (6 per page)', kind: 'line', ...stair(C, small), dash: '5 4' }],
  xDomain: [0, 150], yDomain: [0, 32], height: 280,
  desc: `120 tickets need ${pageCount(120, 5)} A4 pages at 5 per page or ${pageCount(120, 6)} pages at 6 per page; 150 tickets need ${pageCount(150, 5)} pages or ${pageCount(150, 6)}.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'pages', figure(fig, 'Pages to print from pageCount() and grid(), with a 35 mm stub, for two ticket sizes on A4. The count rises one page every 5 or 6 tickets, so it pays to order in multiples of a full page.'));
fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
