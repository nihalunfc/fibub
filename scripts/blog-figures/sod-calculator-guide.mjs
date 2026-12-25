// Figure for src/blog/guides/sod-calculator.md, made with the tool's own maths (src/lib/everyday/sod-calculator.ts).
// Run: node --experimental-transform-types scripts/blog-figures/sod-calculator-guide.mjs
import fs from 'node:fs';
import { sod, netArea } from '../../src/lib/everyday/sod-calculator.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/sod-calculator.md', import.meta.url);
console.log(sod(1200, 5, 10, 450), sod(netArea([{ shape: 'rect', a: 30, b: 40 }, { shape: 'circle', a: 10, b: 0 }, { shape: 'triangle', a: 12, b: 8 }, { shape: 'rect', a: 20, b: 10, remove: true }]), 5, 10, 450).rolls, sod(1126.5398, 10, 10, 450).rolls);
const A = Array.from({ length: 10 }, (_, i) => 200 + i * 200);
const fig = chart({
  title: 'Rolls to order by lawn area', xLabel: 'Lawn area (sq ft)', yLabel: 'Rolls of 10 sq ft',
  series: [
    { name: '5% extra (simple shape)', kind: 'line', x: A, y: A.map((a) => sod(a, 5, 10, 450).rolls) },
    { name: '10% extra (curves)', kind: 'line', x: A, y: A.map((a) => sod(a, 10, 10, 450).rolls), colour: 'var(--ink)' },
    { name: 'No extra', kind: 'line', x: A, y: A.map((a) => sod(a, 0, 10, 450).rolls), dash: '5 4' },
  ],
  xDomain: [200, 2000], yDomain: [0, 240], height: 300,
  desc: 'Rolls grow in a straight line with area. A 2,000 sq ft lawn needs 200 rolls with no extra, 210 with 5 percent and 220 with 10 percent.',
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'rolls', figure(fig, 'Rolls from sod() in src/lib/everyday/sod-calculator.ts for lawns of 200 to 2,000 sq ft and 10 sq ft rolls, with no extra, 5 percent and 10 percent.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
