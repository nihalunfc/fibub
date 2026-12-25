// Figure for src/blog/guides/stud-calculator.md, from src/lib/everyday/stud-calculator.ts.
// Run: node --experimental-transform-types scripts/blog-figures/stud-calculator-guide.mjs
import fs from 'node:fs';
import { studs, IN } from '../../src/lib/everyday/stud-calculator.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/stud-calculator.md', import.meta.url);
const L = []; for (let f = 4; f <= 40; f += 2) L.push(f);
const n = (ft, sp) => studs({ lengthMm: ft * 12 * IN, heightMm: 96 * IN, spacingMm: sp * IN, corners: 0, openings: [], thicknessMm: 1.5 * IN, doubleTop: true, wastePct: 0, plateStockMm: 144 * IN }).fullStuds;
const a = L.map((f) => n(f, 12)), b = L.map((f) => n(f, 16)), c = L.map((f) => n(f, 24));
console.log(a.join(','), b.join(','), c.join(','));
const fig = chart({
  title: 'Studs in a plain wall by spacing', xLabel: 'Wall length (feet)', yLabel: 'Full-length studs',
  series: [{ name: '12 in', kind: 'line', x: L, y: a }, { name: '16 in', kind: 'line', x: L, y: b }, { name: '24 in', kind: 'line', x: L, y: c }],
  xDomain: [4, 40], yDomain: [0, 45], height: 280,
  desc: `A 20 ft wall needs ${n(20, 12)} studs at 12 in, ${n(20, 16)} at 16 in and ${n(20, 24)} at 24 in; a 40 ft wall needs ${n(40, 12)}, ${n(40, 16)} and ${n(40, 24)}.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'spacing', figure(fig, `From studs() in the stud calculator: no corners or openings, 8 ft wall, rounded up plus 1 for the end stud. Moving from 16 in to 24 in saves about a third of the studs; 20 ft takes ${n(20, 16)} at 16 in and ${n(20, 24)} at 24 in.`));
fs.writeFileSync(ART, md); console.log('chart KB', (fig.length / 1024).toFixed(1));
