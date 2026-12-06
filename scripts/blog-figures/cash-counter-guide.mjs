// Figure for src/blog/guides/cash-counter.md, made with the counter's own code (src/lib/money/cash-counter.ts: CASH, tally).
// Run: node scripts/blog-figures/cash-counter-guide.mjs   (rewrites the chart inside the guide)
import fs from 'node:fs';
import { CASH, tally } from '../../src/lib/money/cash-counter.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/cash-counter.md', import.meta.url);
const cad = CASH.find((c) => c.code === 'CAD');
// The guide's made-up café till: $100, $50, $20, $10, $5 notes, then $2, $1, 25c, 10c, 5c coins.
const counts = [0, 3, 11, 9, 14, 6, 17, 23, 18, 12];
const t = tally(cad.denoms, counts, 100, 100);
const lines = t.lines.filter((l) => l.count);
const pieces = t.notes + t.coins;
let v = 0, p = 0; const x = [], val = [], pcs = [];
lines.forEach((l, i) => { v += l.minor; p += l.count; x.push(i + 1); val.push(+(100 * v / t.totalMinor).toFixed(1)); pcs.push(+(100 * p / pieces).toFixed(1)); });
const lab = (l) => (l.value >= 1 ? '$' + l.value : Math.round(l.value * 100) + '¢');
console.log(JSON.stringify({ total: t.totalMinor, notes: [t.notes, t.noteMinor], coins: [t.coins, t.coinMinor], bundles: t.bundles, val, pcs }));
const svg = chart({
  title: 'Counting from the largest note down: money vs pieces', xLabel: 'Counted up to and including', yLabel: 'Running share (%)',
  series: [{ name: 'Share of the money', kind: 'line', x, y: val }, { name: 'Share of the pieces', kind: 'line', x, y: pcs, dash: '5 4' }],
  xTicks: x, xFmt: (i) => lab(lines[i - 1]), xDomain: [0.7, x.length + 0.3], yDomain: [0, 100],
  desc: `After the $50 and $20 notes, ${val[1]}% of the money is counted but only ${pcs[1]}% of the pieces.`, height: 270,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'share', figure(svg, 'The made-up café till from the worked example ($567.15 in 113 pieces), counted with the cash counter\'s tally() from the largest denomination down. The solid line is the running share of the money, the dashed line the running share of notes and coins.'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (svg.length / 1024).toFixed(1) + ' KB');
