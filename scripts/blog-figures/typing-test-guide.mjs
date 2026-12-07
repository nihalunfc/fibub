// Figure for src/blog/guides/typing-test.md, made with the test's own maths (src/lib/money3/typing.ts: typingStats).
// Run: node --experimental-transform-types scripts/blog-figures/typing-test-guide.mjs
import fs from 'node:fs';
import { typingStats } from '../../src/lib/money3/typing.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/typing-test.md', import.meta.url);
const T = 'Rain fell on the old tin roof all night, and by morning the garden path had turned to mud.';
const f = (s) => ({ ...s, accuracy: +s.accuracy.toFixed(1), gross: +s.gross.toFixed(1), net: +s.net.toFixed(1) });
console.log(T.length, f(typingStats(T, T.replace('night', 'nigth'), 20)), f(typingStats(T, T.replace('night', 'nght'), 20)));
// One skipped letter, never corrected: accuracy depending on where in the 90 characters it happens.
const where = [], acc = [], net = [];
for (let i = 0; i < T.length; i += 1) { if (T[i] === ' ') continue; const typed = T.slice(0, i) + T.slice(i + 1); const s = typingStats(T, typed, 20); where.push(i + 1); acc.push(+s.accuracy.toFixed(1)); net.push(+s.net.toFixed(1)); }
// One swapped pair instead (two wrong characters, length kept), for comparison.
const swapAcc = where.map(() => +(100 * 88 / 90).toFixed(1));
const at = (p) => acc[where.findIndex((x) => x >= p)];
console.log({ first: [where[0], acc[0]], mid: [45, at(45)], late: [85, at(85)], netZeroUntil: where.filter((_, j) => net[j] === 0).at(-1) });
const svg = chart({
  title: 'One skipped letter in a 90-character test', xLabel: 'Where the letter was skipped (character number)', yLabel: 'Accuracy (%)',
  series: [{ name: 'Skipped letter', kind: 'line', x: where, y: acc }, { name: 'Two letters swapped', kind: 'line', x: where, y: swapAcc, dash: '6 4', colour: 'var(--muted)' }],
  xDomain: [1, 90], yDomain: [0, 100], height: 250,
  desc: `If one letter is skipped and not fixed, accuracy is ${acc[0]}% when it is the first letter, ${at(45)}% halfway and ${at(85)}% near the end; two swapped letters always give 97.8%.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'skip', figure(svg, 'Accuracy when the passage is typed perfectly except for one letter left out (at each position in turn) and never corrected, against a swapped pair. Worked out with the test\'s typingStats(), which compares position by position, so every character after a gap counts as wrong.'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (svg.length / 1024).toFixed(1) + ' KB');
