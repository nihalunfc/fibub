// Figure for src/blog/guides/mulch-calculator.md. The Mulch calculator's maths lives only inside
// src/tools/mulch-calculator/Tool.astro (calc()), so the lines below are copied from it line for line.
// Run: node scripts/blog-figures/mulch-calculator-guide.mjs
import fs from 'node:fs';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/mulch-calculator.md', import.meta.url);
// --- copied from Tool.astro ---
const FT = 0.3048, IN = 0.0254, YD3 = 0.764555, FT3 = 0.0283168;
function calc(I, bedsIn, depth, ex, bag, dens, pb, pm) {
  const lf = I ? FT : 1;
  const beds = bedsIn.map(([s, a, b]) => ({ s, a: a * lf, b: b * lf }));
  const d = depth * (I ? IN : 0.01);
  const areas = beds.map((b) => (b.s === 'r' ? b.a * b.b : b.s === 'c' ? Math.PI * (b.a / 2) ** 2 : (b.a * b.b) / 2));
  const area = areas.reduce((x, y) => x + y, 0), v0 = area * d, v = v0 * (1 + ex / 100);
  const bags = Math.ceil(v * 1000 / bag - 1e-9), t = v * dens;
  const cb = pb > 0 ? bags * pb : NaN, cm = pm > 0 ? v * pm : NaN;
  return { area, areaFt: area / (FT * FT), v0, v, yd3: v / YD3, ft3: v / FT3, L: v * 1000, bags, t, ustons: t * 1000 / 907.185, cb, cm };
}
// --- end of copy ---
// Our example (imperial): a 12 ft x 3 ft border and a 6 ft x 4 ft triangle (base x height), 3 in of compost, 10% extra, 2 cu ft bags.
const BEDS = [['r', 12, 3], ['t', 6, 4]];
const r = calc(true, BEDS, 3, 10, 56.634, 0.6, 7.5, 0);
console.log(JSON.stringify(r, (k, v) => (typeof v === 'number' ? +v.toFixed(3) : v)));
const r2 = calc(true, BEDS, 2, 10, 56.634, 0.3, 0, 0); console.log('2 in bark', r2.bags, r2.yd3.toFixed(3), r2.t.toFixed(3));
// Figure: bags of 2 cu ft against depth, for the example beds.
const ds = [1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5, 5.5, 6];
const bags = ds.map((d) => calc(true, BEDS, d, 10, 56.634, 0.6, 0, 0).bags), yd = ds.map((d) => +calc(true, BEDS, d, 10, 56.634, 0.6, 0, 0).yd3.toFixed(3));
console.log(ds.join(' '), '\n', bags.join(' '), '\n', yd.join(' '));
const fig = chart({
  title: 'Depth drives the order', xLabel: 'Depth (inches)', yLabel: '2 cu ft bags (rounded up)',
  series: [{ name: 'Bags', kind: 'dots', x: ds, y: bags, size: 4.5 }],
  xDomain: [1, 6], yDomain: [0, Math.max(...bags) + 2], vlines: [{ x: 2, text: 'usual mulch 2 to 3 in' }],
  desc: `For 48 sq ft of beds with 10% extra: ${bags[0]} bags at 1 inch, ${bags[4]} at 3 inches, ${bags.at(-1)} at 6 inches.`, height: 250,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'depth', figure(fig, 'Bags of 2 cubic feet for the example beds (48 sq ft, 10% extra) at depths from 1 to 6 inches, worked out with the calculator\'s own formula. Every extra inch adds about 4.4 cubic feet.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
