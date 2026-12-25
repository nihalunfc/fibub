// Figure for src/blog/guides/spin-the-wheel.md.
// Spin the wheel keeps its code inside src/tools/spin-the-wheel/Tool.astro, so rand() and the chance line are copied
// from that file. Run: node scripts/blog-figures/spin-the-wheel-guide.mjs
import fs from 'node:fs';
import { webcrypto as crypto } from 'node:crypto';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/spin-the-wheel.md', import.meta.url);
// --- copied from Tool.astro ---
const rand = (n) => { const a = new Uint32Array(1); const lim = Math.floor(4294967296 / n) * n; do { crypto.getRandomValues(a); } while (a[0] >= lim); return a[0] % n; };
const chance = (n) => `Each has a 1 in ${n} chance (${(100 / n).toFixed(n > 20 ? 1 : 0).replace(/\.0$/, '')}%), a slice of ${(360 / n).toFixed(1).replace(/\.0$/, '')} degrees.`;
// --- end of copy ---
console.log(chance(25), '|', chance(15), '|', chance(7));
// Fairness check: 70,000 spins of a 7-name wheel with the tool's rand().
const counts = new Array(7).fill(0); for (let i = 0; i < 70000; i++) counts[rand(7)]++;
console.log('7 names, 70,000 spins:', counts.join(' '), 'min', Math.min(...counts), 'max', Math.max(...counts));
// Chart: a class of 25. Chance that one given student has been picked at least once after k spins.
const N = 25, k = Array.from({ length: 51 }, (_, i) => i);
const keep = k.map((x) => +(100 * (1 - ((N - 1) / N) ** x)).toFixed(2));
const remove = k.map((x) => +(100 * Math.min(1, x / N)).toFixed(2));
console.log('keep at 25:', keep[25], 'at 50:', keep[50], 'expected never picked after 25 spins:', (N * ((N - 1) / N) ** 25).toFixed(1));
const svg = chart({
  title: 'A class of 25: has a given student had a turn yet?', xLabel: 'Spins so far', yLabel: 'Chance picked at least once (%)',
  series: [
    { name: 'Remove the winner', kind: 'line', x: k, y: remove },
    { name: 'Keep everyone on', kind: 'line', x: k, y: keep },
  ],
  xDomain: [0, 50], yDomain: [0, 100],
  desc: `After 25 spins: certain with "Remove the winner", ${keep[25]}% if names stay on the wheel.`, height: 280,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'turns', figure(svg, 'Chance that one particular student out of 25 has been picked at least once, after each spin. With "Remove the winner" ticked everyone is picked within 25 spins; with names left on, about 9 students on average are still waiting after 25 spins. Worked out from the tool\'s equal slices (1 in n per spin).'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (svg.length / 1024).toFixed(1) + ' KB');
