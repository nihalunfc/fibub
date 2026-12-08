// Figure for src/blog/guides/gradebook.md, made with the Gradebook's own maths (src/lib/gradebook.ts: grade, catPercent, parseScale, sampleBook, summary).
// Run: node --experimental-transform-types --no-warnings scripts/blog-figures/gradebook-guide.mjs   (rechecks the numbers and rewrites the chart)
import fs from 'node:fs';
import { grade, parseScale, sampleBook, summary, catPercent, DEFAULT_SCALE, weightTotal } from '../../src/lib/gradebook.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/gradebook.md', import.meta.url);
const scale = parseScale(DEFAULT_SCALE).rows;
// Our own made-up class (not the page's sample): 3 homework (10 pts each, drop the lowest), 1 quiz (20), 1 midterm (100); weights 20 / 30 / 50.
const book = (drop) => ({ ...sampleBook(), cats: [{ name: 'Homework', weight: 20, drop }, { name: 'Quizzes', weight: 30, drop: 0 }, { name: 'Exams', weight: 50, drop: 0 }] });
const sam = sampleBook();
const results = sam.students.map((s) => grade(sam, s, scale));
sam.students.forEach((s, i) => console.log(s.name, results[i].cats.map((c) => +c.toFixed(2)).join(' / '), 'overall', +results[i].overall.toFixed(2), results[i].letter));
console.log('summary', JSON.stringify(summary(results, scale)), 'weights', weightTotal(sam));
// Maya: what dropping the lowest homework does.
const ava = (hw3, drop) => grade(book(drop), { name: 'Maya', scores: [9, 7, hw3, 16, 82] }, scale);
const xs = Array.from({ length: 11 }, (_, i) => i);
const keep = xs.map((h) => +ava(h, 0).overall.toFixed(2)), drop1 = xs.map((h) => +ava(h, 1).overall.toFixed(2));
console.log('hw3=3 keep', keep[3], 'drop', drop1[3], ava(3, 0).letter, ava(3, 1).letter, 'series', keep.join(), drop1.join());
console.log('hw3=2 keep', keep[2], 'drop', drop1[2], ava(2, 0).letter, ava(2, 1).letter, 'hw cat', catPercent([{ score: 10, max: 10 }, { score: 9, max: 10 }, { score: 2, max: 10 }], 1), catPercent([{ score: 10, max: 10 }, { score: 9, max: 10 }, { score: 2, max: 10 }], 0));
// Ungraded work is left out, not zero: Omar's exam not yet marked.
const dina = { name: 'Omar', scores: [8, 9, 7, 12, null] };
const withBlank = grade(sam, dina, scale), asZero = grade(sam, { ...dina, scores: dina.scores.map((v) => v ?? 0) }, scale);
console.log('Omar blank', +withBlank.overall.toFixed(2), withBlank.letter, 'as zero', +asZero.overall.toFixed(2), asZero.letter);
const fig = chart({
  title: 'Overall % as one homework score changes', xLabel: 'Score on the third homework (out of 10)', yLabel: 'Overall grade (%)',
  series: [{ name: 'Lowest homework dropped', kind: 'line', x: xs, y: drop1 }, { name: 'Every homework counts', kind: 'line', x: xs, y: keep, dash: '5 4' }],
  xDomain: [0, 10], xTicks: xs, yDomain: [70, 90], hlines: [{ y: 80, text: 'B starts at 80' }], height: 290,
  desc: `With the other marks fixed, a 3 out of 10 homework gives ${keep[3]} % if it counts and ${drop1[3]} % if the lowest homework is dropped.`,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'drop', figure(fig, 'One student\'s overall percent (homework 9, 7 and a changing third mark; quiz 16 of 20; exam 82 of 100; weights 20, 30, 50) from grade(), with and without "drop lowest 1" on Homework. While the third mark is the lowest (7 or less) dropping it holds the grade flat at 81 %; above 7 the 7 is dropped instead and the third mark starts to count.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
