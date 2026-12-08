// Figure for src/blog/guides/storage-unit-size.md, made with the tool's own maths (src/lib/everyday/storage-unit-size.ts).
// Run: node --experimental-transform-types scripts/blog-figures/storage-unit-size-guide.mjs
import fs from 'node:fs';
import { UNITS, usable, totalCuFt, pickUnit } from '../../src/lib/everyday/storage-unit-size.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/storage-unit-size.md', import.meta.url);
const v = totalCuFt({ 'box-m': 20, 'mattress-queen': 1, dresser: 1, sofa: 1 });
console.log(v, pickUnit(v).unit.name, UNITS.map((u) => u.name + ' ' + usable(u)).join(', '));
const x = UNITS.map((u) => u.area);
const line = (p, name, dash) => ({ name, kind: 'line', x, y: UNITS.map((u) => +usable(u, 8, p).toFixed(0)), dash });
const fig = chart({
  title: 'What fits, by unit floor area (8 ft high)', xLabel: 'Floor area (sq ft)', yLabel: 'Cubic feet you can fill',
  series: [line(0.6, '60% full', '5 4'), line(0.7, '70% full'), line(0.8, '80% full'), { name: 'Example load, 169 cu ft', kind: 'line', x: [25, 300], y: [+v.toFixed(0), +v.toFixed(0)], colour: 'var(--muted)', dash: '2 3' }],
  xDomain: [0, 300], yDomain: [0, 2000], height: 300,
  desc: 'Cubic feet you can fill grows in a straight line with the unit floor area. At 70 percent full a 5 by 10 holds 280 and a 10 by 10 holds 560. The 169 cubic foot example load is above the 5 by 5 line and below the 5 by 10.',
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'capacity', figure(fig, 'Usable cubic feet from usable() in src/lib/everyday/storage-unit-size.ts for the six common unit sizes (25 to 300 sq ft) at three fill shares. The dotted line is the 168.5 cu ft example load.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
