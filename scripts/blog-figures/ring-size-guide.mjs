// Figures for src/blog/guides/ring-size.md, made with the tool's own code (src/lib/everyday/ring-size.ts: all, circFromUS).
// Run: node --experimental-transform-types scripts/blog-figures/ring-size-guide.mjs   (rewrites the chart inside the guide)
import fs from 'node:fs';
import { all, circFromUS, JP_CIRC } from '../../src/lib/everyday/ring-size.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/ring-size.md', import.meta.url);
const cs = Array.from({ length: 57 }, (_, i) => 44 + i * 0.5); // 44 to 72 mm round the finger
const rows = cs.map((c) => all(c));
const fig = chart({
  title: 'Finger circumference against four size scales', xLabel: 'Inside circumference (mm)', yLabel: 'Size number',
  series: [
    { name: 'US', kind: 'line', x: cs, y: rows.map((r) => r.us) },
    { name: 'India', kind: 'line', x: cs, y: rows.map((r) => r.india) },
    { name: 'Japan', kind: 'line', x: cs, y: rows.map((r) => r.jp) },
    { name: 'EU (ISO)', kind: 'line', x: cs, y: rows.map((r) => r.eu - 40), dash: '4 3' },
  ],
  xDomain: [44, 72], desc: 'US sizes rise by one for about every 2.55 mm of circumference, India by one for every 1 mm, and Japan sizes rise unevenly from 1.3 mm to 0.6 mm per size. EU (ISO) is drawn minus 40 so it sits on the same axis.', height: 300,
});
const w = (c) => all(c);
console.log(JSON.stringify({ c61: w(61), c58: w(58), usStepMm: +(circFromUS(8) - circFromUS(7)).toFixed(2), jpSteps: JP_CIRC.slice(1).map((v, i) => +(v - JP_CIRC[i]).toFixed(1)).join(' ') }));
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'scales', figure(fig, 'Figure 1. Every 0.5 mm from 44 to 72 mm of circumference, run through all() from the ring size tool. US and Japan are drawn as a step line because the tool rounds to a quarter size and to the nearest table row. EU (ISO) is the circumference rounded, shown minus 40 (the India rule) so it fits the axis.'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (fig.length / 1024).toFixed(1), 'KB');
