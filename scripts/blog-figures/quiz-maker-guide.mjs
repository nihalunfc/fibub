// Figure for src/blog/guides/quiz-maker.md, made with the Quiz maker's own logic (src/lib/quiz-maker.ts: shuffleOpts, isRight, norm).
// Run: node scripts/blog-figures/quiz-maker-guide.mjs   (rewrites the chart inside the guide)
import fs from 'node:fs';
import { shuffleOpts, isRight } from '../../src/lib/quiz-maker.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/quiz-maker.md', import.meta.url);
// A small seeded random generator (mulberry32) so the chart is the same every run.
const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const rnd = rng(2026);
// A question written with the right answer always in place B (index 1), as people often do without noticing.
const q = { type: 'mc', q: 'Which planet is largest?', opts: ['Saturn', 'Jupiter', 'Neptune', 'Earth'], correct: 1, answers: '' };
const N = 4000, landed = [0, 0, 0, 0];
for (let i = 0; i < N; i++) { const s = shuffleOpts(q, rnd); if (s.opts[s.correct] !== 'Jupiter') throw new Error('right answer lost'); landed[s.correct]++; }
const pct = landed.map((c) => +((100 * c) / N).toFixed(1));
const short = (a, r) => isRight({ type: 'short', q: 'x', opts: [], correct: 0, answers: a }, r);
console.log(JSON.stringify({ landed, pct, checks: [short('Mount Everest', 'mount everest.'), short('Ottawa', 'Ottawá'), short('fifty-six', 'fifty six'), short('3.5', '3.50'), short('Pacific Ocean\nPacific', 'Pacific')] }));

const pos = [1, 2, 3, 4];
const fig = chart({
  title: `Where the right answer lands after ${N.toLocaleString('en')} shuffles`, xLabel: 'Position of the right answer', yLabel: 'Share of shuffles (%)',
  series: [
    { name: 'Written order', kind: 'dots', x: pos, y: [0, 100, 0, 0], size: 4 },
    { name: 'After Shuffle choices', kind: 'dots', x: pos, y: pct, size: 5 },
  ],
  xTicks: pos, xFmt: (t) => 'ABCD'[t - 1], xDomain: [0.5, 4.5], yDomain: [0, 100], hlines: [{ y: 25, text: '25 %' }], height: 260,
  desc: `Written with the answer always B, the shuffled quiz put it in A, B, C and D ${pct.join(', ')} per cent of the time.`,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'shuffle', figure(fig, 'One four-choice question written with the right answer in B, shuffled 4,000 times with the tool\'s own shuffleOpts() and a fixed random seed. Each place gets about a quarter, and the right answer is never lost.'));
  fs.writeFileSync(ART, md);
  console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
