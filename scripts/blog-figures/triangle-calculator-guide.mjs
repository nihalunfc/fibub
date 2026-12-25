// Figure for src/blog/guides/triangle-calculator.md, made with the Triangle calculator's own code (src/lib/everyday/triangle-calculator.ts).
// Run: node --experimental-transform-types scripts/blog-figures/triangle-calculator-guide.mjs
import fs from 'node:fs';
import { solve, fmt } from '../../src/lib/everyday/triangle-calculator.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/triangle-calculator.md', import.meta.url);
const t = solve({ a: 3, b: 4, c: 5 }).solutions[0]; console.log(fmt(t.A, 2), fmt(t.B, 2), t.C, t.area);
const s = solve({ a: 10, A: 30, b: 15 }); console.log(s.solutions.map((x) => [x.c, x.B, x.C, x.area].map((v) => fmt(v)).join(' ')));
// SSA: a = 10, A = 30 degrees, other side b from 2 to 24. How many triangles, and how long is the third side?
const bs = Array.from({ length: 45 }, (_, i) => 2 + i * 0.5), c1 = [], c2 = [], x1 = [], x2 = [], count = [];
for (const b of bs) { const r = solve({ a: 10, A: 30, b }); const n = 'error' in r ? 0 : r.solutions.length; count.push(n);
  if (n >= 1) { x1.push(b); c1.push(r.solutions[0].c); } if (n === 2) { x2.push(b); c2.push(r.solutions[1].c); } }
console.log(bs.map((b, i) => `${b}:${count[i]}`).join(' '));
const fig = chart({
  title: 'Third side c when a = 10 and A = 30 degrees', xLabel: 'The other known side b', yLabel: 'Third side c', height: 280,
  series: [{ name: 'First triangle', kind: 'dots', x: x1, y: c1, size: 2.6 }, { name: 'Second triangle', kind: 'dots', x: x2, y: c2, size: 2.6 }],
  vlines: [{ x: 20, text: 'b = 20: one right triangle' }],
  desc: `With a = 10 and A = 30 degrees: b up to 10 gives one triangle (${count.filter((n) => n === 1).length} of the ${bs.length} values tried, including b = 20), b above 10 and below 20 gives two (${count.filter((n) => n === 2).length} values), and b above 20 gives none (${count.filter((n) => n === 0).length} values).`,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'ssa', figure(fig, 'For each b from 2 to 24, solve() finds every triangle that fits. Up to b = 10 there is one dot per b (one triangle); between 10 and 20 there are two dots (the ambiguous case, a sharp and a blunt angle B); at b = 20 the triangle is right-angled; above 20 there are no dots because no triangle closes.'));
  fs.writeFileSync(ART, md); console.log('Chart', (fig.length / 1024).toFixed(1), 'KB');
}
