// Figure for src/blog/guides/exam-countdown.md, made with the Exam countdown planner's own code
// (src/lib/exam-countdown.ts: plan, dayNum, daysBetween).
// Run: node scripts/blog-figures/exam-countdown-guide.mjs   (rewrites the chart inside the guide)
import fs from 'node:fs';
import { plan, dayNum, daysBetween } from '../../src/lib/exam-countdown.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/exam-countdown.md', import.meta.url);
// Worked example (our own): today Monday 15 February 2027, three exams, one session a day, Sundays off.
const TODAY = '2027-02-15';
const exams = [
  { name: 'Physics', date: '2027-02-24', topics: ['Motion', 'Forces', 'Energy', 'Waves', 'Electricity'] },
  { name: 'Chemistry', date: '2027-02-26', topics: ['Atoms', 'Bonding', 'Reactions', 'Acids'] },
  { name: 'Maths', date: '2027-03-02', topics: ['Algebra', 'Geometry', 'Trigonometry', 'Statistics', 'Probability', 'Calculus'] },
];
const one = plan(exams, TODAY, 1, [0]), noRest = plan(exams, TODAY, 1, []), two = plan(exams, TODAY, 2, [0]);
console.log(JSON.stringify({ daysLeft: exams.map((e) => daysBetween(TODAY, e.date)), one: one.sessions.map((s) => `${s.date.slice(5)} ${s.exam} ${s.topic}`), unplaced: one.unplaced, noRest: [noRest.sessions.length, noRest.unplaced.length], two: [two.sessions.length, two.sessions.at(-1).date] }));

// Topics covered so far for each exam, day by day, with no Sunday rest (all 15 fit).
const d0 = dayNum(TODAY), days = Array.from({ length: 15 }, (_, i) => i); // 15 Feb to 1 Mar
const series = exams.map((e) => ({ name: e.name, kind: 'step', x: days, y: days.map((i) => noRest.sessions.filter((s) => s.exam === e.name && dayNum(s.date) <= d0 + i).length) }));
const fig = chart({
  title: 'Topics revised so far, one session a day, no rest day', xLabel: 'Days from Monday 15 February', yLabel: 'Topics done',
  series, xDomain: [0, 14], yDomain: [0, 7], yTicks: [0, 1, 2, 3, 4, 5, 6], xTicks: [0, 2, 4, 6, 8, 10, 12, 14],
  vlines: exams.map((e) => ({ x: daysBetween(TODAY, e.date), text: e.name.slice(0, 4) + '.', left: true })), height: 260,
  desc: 'Physics reaches its 5 topics before its exam on day 9, Chemistry its 4 before day 11 and Maths its 6 before day 15; the planner moves between subjects instead of finishing one first.',
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'progress', figure(fig, 'The example\'s 15 topics placed by the planner\'s plan() with one session a day and no rest day. Each step is one session; dashed lines mark the exam days.'));
  fs.writeFileSync(ART, md);
  console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
