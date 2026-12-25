// Figure for src/blog/guides/breathing-exercise.md, made with the Breathing exercise's own pacer maths
// (src/lib/everyday/breathing.ts: PATTERNS, cycleLen, breathsPerMin, phaseAt). Run: node scripts/blog-figures/breathing-exercise-guide.mjs
import fs from 'node:fs';
import { PATTERNS, cycleLen, breathsPerMin, phaseAt } from '../../src/lib/everyday/breathing.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/breathing-exercise.md', import.meta.url);
for (const k of ['box', '478', 'coherent']) { const p = PATTERNS[k]; console.log(p.name, cycleLen(p), breathsPerMin(p).toFixed(2), 'out share', (p.out / cycleLen(p)).toFixed(2)); }
// Our example: in 4, hold 2, out 6, rest 0 (the tool's custom default), and in 4, out 8.
const mine = { name: 'My own pattern', in: 4, hold1: 2, out: 6, hold2: 0 }, slow = { name: 'x', in: 4, hold1: 0, out: 8, hold2: 0 };
console.log('custom', cycleLen(mine), breathsPerMin(mine), '10 min breaths', Math.floor(600 / cycleLen(mine)));
console.log('4-8', cycleLen(slow), breathsPerMin(slow), '5 min', Math.floor(300 / cycleLen(slow)));
console.log('478 for 3 min', Math.floor(180 / 19), 'coherent 5 min', Math.floor(300 / 11), 'box 3 min', Math.floor(180 / 16));
for (const t of [0, 3, 4.5, 6, 9, 12, 13]) { const s = phaseAt(t, mine); console.log(t, s.phase, Math.ceil(s.left), s.size.toFixed(2)); }
// Figure: the circle's size (0 = empty, 1 = full) over 40 seconds, for three patterns.
const ts = Array.from({ length: 161 }, (_, i) => i * 0.25);
const ser = [['Box 4-4-4-4', PATTERNS.box], ['4-7-8', PATTERNS['478']], ['Coherent 5.5-5.5', PATTERNS.coherent]].map(([name, p]) => ({ name, kind: 'line', x: ts, y: ts.map((t) => +phaseAt(t, p).size.toFixed(3)) }));
const fig = chart({
  title: 'What the pacer circle does, second by second', xLabel: 'Seconds from Start', yLabel: 'Circle size (0 empty, 1 full)',
  series: ser, xDomain: [0, 40], yDomain: [0, 1], yTicks: [0, 0.5, 1],
  desc: 'Box breathing rises, holds, falls and rests every 16 s; 4-7-8 holds full for 7 s and falls over 8 s; coherent rises and falls every 11 s with no holds.', height: 260,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'pacer', figure(fig, 'The size of the breathing circle over the first 40 seconds for three built-in patterns, from the pacer\'s own phaseAt(). Flat tops are holds with full lungs; flat bottoms are rests.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
