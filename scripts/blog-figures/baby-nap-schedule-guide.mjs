// Chart for src/blog/guides/baby-nap-schedule.md, made with src/lib/everyday/baby-nap-schedule.ts (the planner's own maths).
// Run: node --experimental-transform-types scripts/blog-figures/baby-nap-schedule-guide.mjs
import fs from 'node:fs';
import { bandFor, schedule } from '../../src/lib/everyday/baby-nap-schedule.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/baby-nap-schedule.md', import.meta.url);
const ages = Array.from({ length: 72 }, (_, i) => i * 0.5);
const win = ages.map((a) => +(bandFor(a).wake / 60).toFixed(2));
const bed = ages.map((a) => +((schedule({ months: a, wakeAt: 420 }).slots.at(-1).start / 60)).toFixed(2));
const fig = chart({
  title: 'Typical wake window by age', xLabel: 'Age (months)', yLabel: 'Hours awake between sleeps',
  series: [{ name: 'Wake window', kind: 'step', x: ages, y: win }],
  xDomain: [0, 35.5], yDomain: [0, 6], desc: 'The typical wake window grows from 1 hour for a newborn to 5.5 hours at 2 to 3 years, in steps.', height: 280,
});
const fig2 = chart({
  title: 'Bedtime if the day starts at 7:00 am', xLabel: 'Age (months)', yLabel: 'Bedtime (24-hour clock)',
  series: [{ name: 'Bedtime', kind: 'step', x: ages, y: bed }],
  xDomain: [0, 35.5], yDomain: [16, 21], desc: 'With a 7:00 am wake-up the plan puts bedtime between about 5:45 pm and 7:45 pm, changing each time the number of naps changes.', height: 280,
});
const show = [1, 3, 5, 7, 9, 12, 16, 20, 30].map((a) => [a, bandFor(a).wake, schedule({ months: a, wakeAt: 420 }).slots.at(-1).start / 60]);
console.log(JSON.stringify(show));
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'window', figure(fig, 'Figure 1. The typical wake window the planner uses at each age (a step each time the age band changes).'));
  md = inject(md, 'bedtime', figure(fig2, 'Figure 2. The bedtime the planner gives for a 7:00 am wake-up. It jumps down when a nap is dropped and the longer windows start. An estimate from typical wake windows, not a medical rule.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
