// Figure for src/blog/guides/times-tables-practice.md, made with the Times tables tool's own code
// (src/lib/everyday/times-tables-practice.ts: allFacts, build, record, percent, tricky).
// Run: node scripts/blog-figures/times-tables-practice-guide.mjs   (rewrites the chart inside the guide)
import fs from 'node:fs';
import { allFacts, build, newScore, record, percent, tricky, ans } from '../../src/lib/everyday/times-tables-practice.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/times-tables-practice.md', import.meta.url);
// Worked example: the 6 and 8 tables in order; the learner answers 6 x 7 as 48 and 8 x 7 as 54, everything else right.
const qs = build('order', [6, 8], 12), sc = newScore();
for (const q of qs) record(sc, q, q.a === 6 && q.b === 7 ? 48 : q.a === 8 && q.b === 7 ? 54 : ans(q));
console.log(qs.length, `${sc.right} out of ${sc.asked} (${percent(sc)}%)`, tricky(sc));

// Figure: facts in the 1 to n tables (each up to x n), all of them, without repeats (6 x 7 = 7 x 6), and without the
// easy 1, 2, 5 and 10 tables as well.
const ns = Array.from({ length: 19 }, (_, i) => i + 2);
const count = (n, skip = []) => {
  const f = allFacts(Array.from({ length: n }, (_, i) => i + 1), n);
  const uniq = new Set(f.filter((q) => !skip.includes(q.a) && !skip.includes(q.b)).map((q) => `${Math.min(q.a, q.b)}x${Math.max(q.a, q.b)}`));
  return { all: f.length, uniq: new Set(f.map((q) => `${Math.min(q.a, q.b)}x${Math.max(q.a, q.b)}`)).size, hard: uniq.size };
};
const c = ns.map((n) => count(n, [1, 2, 5, 10]));
console.log('12:', count(12, [1, 2, 5, 10]), '20:', count(20, [1, 2, 5, 10]));
const fig = chart({
  title: 'How many facts are really in the times tables', xLabel: 'Tables 1 to n, each up to × n', yLabel: 'Facts to learn',
  series: [
    { name: 'Every question', kind: 'line', x: ns, y: c.map((v) => v.all) },
    { name: 'Without repeats', kind: 'line', x: ns, y: c.map((v) => v.uniq) },
    { name: 'Also without 1, 2, 5, 10', kind: 'line', dash: '4 4', x: ns, y: c.map((v) => v.hard) },
  ],
  xDomain: [2, 20], yDomain: [0, 400], height: 280, vlines: [{ x: 12, text: '12 × 12' }],
  desc: `Tables 1 to 12 have ${c[10].all} questions, ${c[10].uniq} once repeats are removed, and ${c[10].hard} once the easy 1, 2, 5 and 10 tables are known.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'facts', figure(fig, `Figure 1. Counted with the tool's own allFacts(): the 1 to 12 tables hold ${c[10].all} questions, but only ${c[10].uniq} different facts because 6 × 7 and 7 × 6 are the same, and ${c[10].hard} once the 1, 2, 5 and 10 tables are known. Up to 20 × 20 the same counts are ${c.at(-1).all}, ${c.at(-1).uniq} and ${c.at(-1).hard}.`));
fs.writeFileSync(ART, md);
console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
