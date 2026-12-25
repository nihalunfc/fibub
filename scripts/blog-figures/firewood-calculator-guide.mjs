// Figure for src/blog/guides/firewood-calculator.md. Imports the tool's own maths (src/lib/everyday/firewood-calculator.ts).
// Run: node --experimental-transform-types scripts/blog-figures/firewood-calculator-guide.mjs   (rewrites the chart inside the guide)
import fs from 'node:fs';
import { chart, figure, inject } from './svg.mjs';
import * as L from '../../src/lib/everyday/firewood-calculator.ts';
const ART = new URL('../../src/blog/guides/firewood-calculator.md', import.meta.url);
const sp = [...L.SPECIES].sort((a, b) => a.mbtu - b.mbtu);
const cords = sp.map((s) => L.cordsPerWinter(60, s.mbtu, 0.65));
console.log(sp.map((s, i) => s.name + ' ' + cords[i].toFixed(2)).join(', '));
const short = { 'White oak': 'W oak', 'Hickory (shagbark)': 'Hickory', Beech: 'Beech', 'Sugar maple': 'S maple', 'Red oak': 'R oak', 'Red maple': 'R maple', 'White ash': 'Ash', 'Yellow birch': 'Y birch', 'Black cherry': 'Cherry', 'Douglas fir': 'D fir', 'White pine': 'W pine' };
const svg = chart({
  title: 'Cords for a 60 million BTU winter', xLabel: 'Wood (lightest to densest)', yLabel: 'Full cords',
  series: [{ name: 'Cords', kind: 'dots', x: sp.map((_, i) => i + 1), y: cords, size: 5 }],
  xDomain: [0.5, sp.length + 0.5], yDomain: [0, 7], xTicks: sp.map((_, i) => i + 1), xFmt: (t) => short[sp[t - 1]?.name] ?? '', yTicks: [0, 1, 2, 3, 4, 5, 6, 7], width: 640,
  desc: 'Full cords needed to deliver 60 million BTU through a 65 percent efficient stove, for eleven woods from white pine (about 6.5) to white oak (about 3.2).', height: 290,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'firewood-calculator', figure(svg, 'Cords for 60 million BTU delivered through a 65% stove, from each wood\'s heat value in the tool. Dense hardwoods need about half the cords that white pine does. Heat values are rounded and differ by up to 10% between tables.'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (svg.length / 1024).toFixed(1) + ' KB');
