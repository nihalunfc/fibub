// Figure for src/blog/guides/moving-box-calculator.md, made with the Moving box calculator's own rules
// (src/lib/everyday/moving-box-calculator.ts: ROOMS, FILL, totals, TRUCKS). Run: node scripts/blog-figures/moving-box-calculator-guide.mjs
import fs from 'node:fs';
import { ROOMS, FILL, TRUCKS, totals } from '../../src/lib/everyday/moving-box-calculator.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/moving-box-calculator.md', import.meta.url);
const home = (counts) => ROOMS.map((r) => ({ ...r, count: counts[r.id] ?? 0 }));
// Our example: 3 bedrooms, living room, kitchen, 2 bathrooms, office, basement, hall; no dining room.
const EX = { bed: 3, living: 1, kitchen: 1, bath: 2, dining: 0, office: 1, garage: 1, other: 1 };
for (const f of ['light', 'average', 'heavy']) { const t = totals(home(EX), FILL[f]); console.log(f, t.S, t.M, t.L, t.W, t.boxes, 'tape', t.tape, 'paper', t.paper, 'cuft', t.cuft.toFixed(1), 'truck', t.truck?.ft); }
// Figure: cubic feet to move, by number of bedrooms (with 1 living room, kitchen, bathroom and hall), for each fill level.
const beds = [1, 2, 3, 4, 5, 6];
const ser = ['light', 'average', 'heavy'].map((f) => ({ name: f[0].toUpperCase() + f.slice(1), kind: 'line', x: beds, y: beds.map((b) => +totals(home({ bed: b, living: 1, kitchen: 1, bath: 1, other: 1 }), FILL[f]).cuft.toFixed(1)) }));
ser.forEach((s) => console.log(s.name, s.y.join(' ')));
const fig = chart({
  title: 'How much space a home takes in a truck', xLabel: 'Bedrooms (plus living room, kitchen, bathroom, hall)', yLabel: 'Boxes + furniture (cu ft)',
  series: ser, xDomain: [1, 6], yDomain: [0, 1800], hlines: TRUCKS.map((t) => ({ y: t.cuft, text: `${t.ft} ft truck` })),
  desc: 'Space needed rises by roughly 100 to 200 cubic feet per bedroom depending on how full the home is; dashed lines are typical truck capacities.', height: 300,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'truck', figure(fig, 'Estimated load (boxes plus furniture, plus 15% for gaps) for homes of 1 to 6 bedrooms, from the calculator\'s own totals(). Dashed lines are the typical truck capacities it uses (402 to 1,682 cu ft). Rules of thumb, not a mover\'s survey.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
