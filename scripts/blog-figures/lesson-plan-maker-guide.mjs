// Figure for src/blog/guides/lesson-plan-maker.md, made with the Lesson plan maker's own maths (src/lib/lesson-plan-maker.ts: timing, fitLast, schedule, total, samplePlan).
// Run: node --experimental-transform-types --no-warnings scripts/blog-figures/lesson-plan-maker-guide.mjs   (rechecks the numbers and rewrites the chart)
import fs from 'node:fs';
import { timing, fitLast, schedule, total } from '../../src/lib/lesson-plan-maker.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/lesson-plan-maker.md', import.meta.url);
// Our own plan: a 50-minute science lesson with four activities; the middle one (the experiment) is the one we change.
const plan = (len, exp) => ({ title: 'Float or sink', subject: 'Science', level: 'Year 4', date: '', length: len, objectives: '', materials: '', assessment: '', support: '', extension: '', notes: '',
  activities: [{ name: 'Starter', mins: 5, details: '' }, { name: 'Explain', mins: 10, details: '' }, { name: 'Experiment', mins: exp, details: '' }, { name: 'Wrap-up', mins: 10, details: '' }] });
const p0 = plan(50, 20);
console.log('schedule', schedule(p0.activities).join(' | '), 'total', total(p0.activities), JSON.stringify(timing(p0)));
const p1 = plan(50, 30);
console.log('exp 30:', JSON.stringify(timing(p1)), '-> fitLast', fitLast(p1).map((a) => a.mins).join(','), schedule(fitLast(p1)).join(' | '));
const p2 = plan(50, 20); p2.activities[3].mins = 5; console.log('wrap 5:', JSON.stringify(timing(p2)));
const exps = Array.from({ length: 31 }, (_, i) => i + 5); // 5 to 35 minutes
const diff = exps.map((e) => timing(plan(50, e)).diff), after = exps.map((e) => { const q = plan(50, e); q.activities = fitLast(q); return timing(q).diff; });
const lastMin = exps.map((e) => { const q = plan(50, e); return fitLast(q)[3].mins; });
console.log('diff', diff.join(), '\nafter fitLast', after.join(), '\nlast', lastMin.join());
const fig = chart({
  title: 'Minutes left to plan, and the wrap-up that fixes it', xLabel: 'Minutes given to the experiment', yLabel: 'Minutes',
  series: [{ name: 'Unplanned (+) or too many (-)', kind: 'line', x: exps, y: diff }, { name: 'Wrap-up length after "Fit last"', kind: 'line', x: exps, y: lastMin, dash: '5 4' }],
  xDomain: [5, 35], yDomain: [-20, 40], hlines: [{ y: 0, text: 'exactly 50 minutes' }], height: 300,
  desc: `In a 50-minute lesson with 5, 10 and 10 minutes around the experiment, an experiment of 25 minutes fills the lesson exactly; 30 minutes is ${-timing(plan(50, 30)).diff} minutes too many, and "Fit last" shortens the wrap-up to ${fitLast(plan(50, 30))[3].mins} minutes.`,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'timing', figure(fig, 'A 50-minute lesson with a 5-minute starter, a 10-minute explanation, a changing experiment and a 10-minute wrap-up, from timing() and fitLast(). The solid line is the lesson length minus the planned minutes; the dashed line is the wrap-up length fitLast() would set. Below 1 minute the wrap-up stops at 1.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
