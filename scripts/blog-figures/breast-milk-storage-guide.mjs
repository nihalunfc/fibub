// Figure for src/blog/guides/breast-milk-storage.md, made with the storage tool's own code (src/lib/everyday/breast-milk-storage.ts).
// Run: node --experimental-transform-types scripts/blog-figures/breast-milk-storage-guide.mjs
import fs from 'node:fs';
import { FRESH, lines, hoursLeft } from '../../src/lib/everyday/breast-milk-storage.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/breast-milk-storage.md', import.meta.url);
const start = new Date(2026, 11, 8, 8, 0).getTime();
console.log(lines(start, FRESH).map((l) => `${l.id}: ${l.by.toString().slice(0, 21)}`).join('\n'));
const T = Array.from({ length: 101 }, (_, i) => i);
const left = (id) => T.map((t) => Math.max(0, Math.round(hoursLeft(lines(start, FRESH).find((l) => l.id === id).by, start + t * 3600_000) * 10) / 10));
const room = left('room'), cooler = left('cooler'), fridge = left('fridge');
console.log(room[0], cooler[0], fridge[0], fridge[100]);
const fig = chart({
  title: 'Hours left for freshly pumped milk', xLabel: 'Hours since pumped', yLabel: 'Hours left',
  series: [{ name: 'Room temperature', kind: 'line', x: T, y: room }, { name: 'Cooler with ice packs', kind: 'line', x: T, y: cooler }, { name: 'Fridge', kind: 'line', x: T, y: fridge, dash: '5 4' }],
  xDomain: [0, 100], yDomain: [0, 100], height: 280,
  desc: `Hours left fall by one each hour: room temperature starts at ${room[0]} and ends at 0 after 4 hours, the cooler starts at ${cooler[0]} and the fridge at ${fridge[0]}.`,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'left', figure(fig, 'Time left for milk pumped at hour 0, from FRESH and hoursLeft() in the storage tool. Each line drops one hour for every hour that passes; room temperature reaches zero after 4 hours, the cooler after 24 and the fridge after 96 (4 days). Milk in the freezer is not shown: its limit is months.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
