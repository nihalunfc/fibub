// Figure for src/blog/guides/home-inventory-list.md, made with the tool's own code (src/lib/home-inventory-list.ts: byRoom, grand, csvRows, safe).
// Run: node --experimental-transform-types --no-warnings scripts/blog-figures/home-inventory-list-guide.mjs   (rechecks the numbers and rewrites the chart)
import fs from 'node:fs';
import { byRoom, grand, csvRows, safe } from '../../src/lib/home-inventory-list.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/home-inventory-list.md', import.meta.url);
const it = (room, name, value, serial = '', bought = '2024-01-01', notes = '') => ({ room, name, bought, value, serial, notes });
// Our own made-up flat (values in any currency).
const items = [
  it('Living room', 'Television', 640, 'SN-48213'), it('Living room', 'Sofa', 900), it('Living room', 'Bookshelf', 120.5),
  it('Kitchen', 'Fridge', 750, 'F-7731'), it('Kitchen', 'Microwave', 95.99), it('Kitchen', 'Knife set', 60), it('kitchen ', 'Coffee machine', 180),
  it('Bedroom', 'Laptop', 1100, 'LT-99120'), it('Bedroom', 'Bed and mattress', 850), it('Bedroom', 'Wardrobe', 300),
  it('', 'Bicycle', 420), it('Hall', 'Umbrella stand and coats', 145),
];
const rooms = byRoom(items);
for (const r of rooms) console.log(r.room, r.count, r.total);
console.log('grand', grand(items), 'csv header', csvRows(items)[0].join('|'), 'rows', csvRows(items).length - 1, 'safe', safe('=SUM(A1)'), safe('-5 off'), safe('Sofa'));
console.log('first csv rows', JSON.stringify(csvRows(items).slice(1, 4)));
const share = rooms.map((r) => +(100 * r.total / grand(items)).toFixed(1));
console.log('share', share.join());
const fig = chart({
  title: 'Where the value sits, room by room', xLabel: 'Room (largest total first)', yLabel: 'Room total (replacement value)',
  series: [{ name: 'Room total', kind: 'dots', x: rooms.map((_, i) => i + 1), y: rooms.map((r) => r.total), size: 5 }],
  xTicks: rooms.map((_, i) => i + 1), xFmt: (t) => rooms[t - 1]?.room ?? '', xDomain: [0.5, rooms.length + 0.5], yDomain: [0, 2600], height: 290,
  desc: `Room totals from byRoom(): ${rooms.map((r) => `${r.room} ${r.total}`).join(', ')}; whole home ${grand(items)}.`,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'rooms', figure(fig, 'Room totals for a made-up flat of 12 items, from byRoom(). Rooms are grouped without regard to capitals or stray spaces ("Kitchen" and "kitchen " are one room), an item with no room goes under "No room", and the dots add up to the figure grand() gives for the whole home.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
