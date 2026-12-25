// Figure for src/blog/guides/driving-test-practice.md, counted from the Driving test practice tool's own question sets
// and shuffle (src/lib/everyday/driving-test-practice.ts: REGIONS, shuffle). The answer-order step is copied from
// src/tools/driving-test-practice/Tool.astro (order = shuffle of the choice positions when "Shuffle" is ticked).
// Run: node scripts/blog-figures/driving-test-practice-guide.mjs   (rewrites the chart inside the guide)
import fs from 'node:fs';
import { REGIONS, shuffle } from '../../src/lib/everyday/driving-test-practice.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/driving-test-practice.md', import.meta.url);
const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const rnd = rng(1268);
const all = Object.values(REGIONS).flatMap((r) => r.qs);
const written = [0, 0, 0];
for (const q of all) written[q.a]++;
// Shuffle on: where the right answer is shown, over 1,000 rounds of every region.
const shown = [0, 0, 0]; let n = 0;
for (let k = 0; k < 1000; k++) for (const q of all) { const order = shuffle(q.c.map((_, j) => j), rnd); shown[order.indexOf(q.a)]++; n++; }
const per = Object.fromEntries(Object.entries(REGIONS).map(([id, r]) => [id, [0, 1, 2].map((p) => r.qs.filter((q) => q.a === p).length)]));
console.log(JSON.stringify({ questions: all.length, choices: [...new Set(all.map((q) => q.c.length))], written, per, shownPct: shown.map((c) => +((100 * c) / n).toFixed(1)) }));

const pos = [1, 2, 3];
const fig = chart({
  title: 'Where the right answer sits among the three choices', xLabel: 'Position of the right answer on screen', yLabel: 'Share of questions (%)',
  series: [
    { name: 'Shuffle off (written order)', kind: 'dots', x: pos, y: written.map((c) => +((100 * c) / all.length).toFixed(1)), size: 5 },
    { name: 'Shuffle on (1,000 rounds)', kind: 'dots', x: pos, y: shown.map((c) => +((100 * c) / n).toFixed(1)), size: 5 },
  ],
  xTicks: pos, xFmt: (t) => ['First', 'Second', 'Third'][t - 1], xDomain: [0.5, 3.5], yDomain: [0, 70], hlines: [{ y: 100 / 3, text: 'a third' }], height: 260,
  desc: `In written order the right answer is first in ${written[0]} of ${all.length} questions, second in ${written[1]} and third in ${written[2]}; with Shuffle on each place gets about a third.`,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'order', figure(fig, `All ${all.length} questions in the tool (4 regions of 12). Shuffle is on by default, which spreads the right answer evenly; with it off, the answer is never in the third place.`));
  fs.writeFileSync(ART, md);
  console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
