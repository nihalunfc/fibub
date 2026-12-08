// Figure for src/blog/guides/epoxy-resin-calculator.md, made with the tool's own maths (src/lib/everyday/epoxy-resin-calculator.ts).
// Run: node --experimental-transform-types scripts/blog-figures/epoxy-resin-calculator-guide.mjs
import fs from 'node:fs';
import { pieceMl, mix } from '../../src/lib/everyday/epoxy-resin-calculator.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/epoxy-resin-calculator.md', import.meta.url);
const need = (a, b, d) => mix({ ml: pieceMl({ shape: 'rect', a, b, depth: d, unit: 'cm', customMl: 0, qty: 1 }), wastePct: 10, ratioA: 1, ratioB: 1, by: 'volume', densA: 1.1, densB: 1 }).needMl;
const D = Array.from({ length: 21 }, (_, i) => i); // depth in mm
const t1 = D.map((d) => (d ? +(need(120, 60, d / 10) / 1000).toFixed(3) : 0)), t2 = D.map((d) => (d ? +(need(60, 60, d / 10) / 1000).toFixed(3) : 0));
console.log('120x60 at 5 mm:', need(120, 60, 0.5), 'coasters:', pieceMl({ shape: 'round', a: 10, b: 0, depth: 0.6, unit: 'cm', customMl: 0, qty: 1 }) * 4, '20 mm:', t1[20], t2[20]);
const fig = chart({
  title: 'Resin to mix (with 10 % extra) by depth', xLabel: 'Depth of resin (mm)', yLabel: 'Resin to mix (litres)',
  series: [{ name: '120 x 60 cm top', kind: 'line', x: D, y: t1 }, { name: '60 x 60 cm top', kind: 'line', x: D, y: t2, dash: '5 4' }],
  xDomain: [0, 20], yDomain: [0, 17], height: 280,
  desc: `Resin needed rises in a straight line with depth: for the 120 x 60 cm top it is ${t1[5]} litres at 5 mm and ${t1[20]} litres at 20 mm; for the 60 x 60 cm top ${t2[5]} and ${t2[20]} litres.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'depth', figure(fig, 'Litres of mixed resin (10 % extra included) for two rectangular tops as the pour gets deeper, from mix() and pieceMl() in the epoxy tool. Both lines are straight: twice as deep needs twice the resin.'));
fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
