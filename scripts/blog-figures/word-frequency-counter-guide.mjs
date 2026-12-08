// Figure for src/blog/guides/word-frequency-counter.md, from src/lib/everyday/word-frequency-counter.ts.
// Run: node --experimental-transform-types scripts/blog-figures/word-frequency-counter-guide.mjs
import fs from 'node:fs';
import { count, sortRows, DEFAULTS } from '../../src/lib/everyday/word-frequency-counter.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/word-frequency-counter.md', import.meta.url);
const TEXT = `A good lesson plan starts with a clear aim. The teacher states the aim, and the class works toward the aim in small steps. Each step builds on the step before it, and the teacher checks that the class has understood before moving on. When the class has understood, the teacher gives a task that uses the new idea in a different way. A task that is too easy teaches little, and a task that is too hard makes the class lose heart. The best tasks sit between the two. At the end of the lesson the teacher asks the class to say what they have learned, and the answers show whether the aim was reached. If the aim was not reached, the plan for the next lesson changes. A plan is a guide, and a good teacher changes the plan when the class needs it.`;
const all = sortRows(count(TEXT, DEFAULTS).rows, 'count'), c = count(TEXT, DEFAULTS);
const noStop = sortRows(count(TEXT, { ...DEFAULTS, stop: true }).rows, 'count');
const N = 15, rank = Array.from({ length: N }, (_, i) => i + 1);
const A = all.slice(0, N).map((r) => r.count), B = noStop.slice(0, N).map((r) => r.count);
console.log(c.total, c.uniqueWords, all.slice(0, 5).map((r) => r.phrase + r.count).join(), noStop.slice(0, 5).map((r) => r.phrase + r.count).join(), A.join(), B.join());
const fig = chart({
  title: 'Word counts by rank, with and without common words', xLabel: 'Rank (1 = most used word)', yLabel: 'Times used',
  series: [{ name: 'All words', kind: 'line', x: rank, y: A }, { name: 'Common words hidden', kind: 'line', x: rank, y: B }],
  xDomain: [1, N], yDomain: [0, Math.ceil(A[0] / 5) * 5], height: 280,
  desc: `In a ${c.total}-word text, "${all[0].phrase}" is used ${A[0]} times and the tenth most used word only ${A[9]} times; with common words hidden the top word, "${noStop[0].phrase}", is used ${B[0]} times.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'ranks', figure(fig, `From count() in the word frequency counter, run on a ${c.total}-word sample paragraph (${c.uniqueWords} different words). A few words are used very often and most words once or twice, a pattern called a long tail. Hiding common words removes the steep start.`));
fs.writeFileSync(ART, md); console.log('chart KB', (fig.length / 1024).toFixed(1));
