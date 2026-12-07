// Figures for src/blog/guides/random-number-generator.md. The Random number generator's picking code lives inside its
// page script (src/tools/random-number-generator/Tool.astro), so below() and the no-repeats loop from pickNumbers() are
// copied here line for line. They use the same crypto.getRandomValues, so every run gives new counts: after re-running,
// copy the printed numbers into the guide's "Checked with the tools" paragraph.
// Run: node scripts/blog-figures/random-number-generator-guide.mjs   (rewrites the charts inside the guide)
import fs from 'node:fs';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/random-number-generator.md', import.meta.url);
// --- copied from Tool.astro ---
const below = (n) => {
  const buf = new Uint32Array(1);
  const limit = 4294967296 - (4294967296 % n);
  do crypto.getRandomValues(buf); while (buf[0] >= limit);
  return buf[0] % n;
};
const noRepeats = (span, count) => {
  const ints = [];
  const pool = new Map();
  for (let i = 0; i < count; i++) {
    const j = i + below(span - i);
    const vi = pool.has(i) ? pool.get(i) : i, vj = pool.has(j) ? pool.get(j) : j;
    pool.set(j, vi); pool.set(i, vj); ints.push(vj);
  }
  return ints;
};
// --- end of copy ---
const chi = (obs, exp) => obs.reduce((a, o) => a + (o - exp) ** 2 / exp, 0);
const die = Array(6).fill(0); for (let i = 0; i < 600000; i++) die[below(6)]++;
const ten = Array(10).fill(0); for (let i = 0; i < 100000; i++) for (const v of noRepeats(10, 3)) ten[v]++;
const stats = { die, dieChi: +chi(die, 100000).toFixed(2), ten, tenChi: +chi(ten, 30000).toFixed(2), rem6: 2 ** 32 % 6, rem250: 2 ** 32 % 250 };
console.log(JSON.stringify(stats));
const n = (v) => v.toLocaleString('en-US');

const fig1 = chart({
  title: '600,000 die rolls through below(6)', xLabel: 'Face', yLabel: 'Times rolled',
  series: [{ name: 'Rolls', kind: 'dots', x: [1, 2, 3, 4, 5, 6], y: die, size: 5 }], xTicks: [1, 2, 3, 4, 5, 6],
  xDomain: [0.5, 6.5], yDomain: [99000, 101000], hlines: [{ y: 100000, text: '100,000 expected' }], height: 240,
  desc: `Each face came up between ${n(Math.min(...die))} and ${n(Math.max(...die))} times out of 600,000; chi-squared ${stats.dieChi} with 5 degrees of freedom.`,
});
const fig2 = chart({
  title: 'Drawing 3 of 10 without repeats, 100,000 times', xLabel: 'Value', yLabel: 'Times picked',
  series: [{ name: 'Picks', kind: 'dots', x: ten.map((_, i) => i + 1), y: ten, size: 5 }], xTicks: ten.map((_, i) => i + 1),
  xDomain: [0.5, 10.5], yDomain: [29000, 31000], hlines: [{ y: 30000, text: '30,000 expected' }], height: 240,
  desc: `Each of the 10 values was picked between ${n(Math.min(...ten))} and ${n(Math.max(...ten))} times; chi-squared ${stats.tenChi} with 9 degrees of freedom.`,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'die', figure(fig1, `One run of the copied below() with Node's crypto.getRandomValues. The vertical scale covers only 99,000 to 101,000, so the gaps look bigger than they are: the largest is ${(Math.max(...die.map((c) => Math.abs(c - 100000))) / 1000).toFixed(2)} % of 100,000.`));
  md = inject(md, 'norepeat', figure(fig2, 'The copied no-repeats loop from pickNumbers() (a partial shuffle), asked for 3 of the values 1 to 10, 100,000 times. One run; yours would differ a little.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
