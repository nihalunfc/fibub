// Figure for src/blog/guides/plant-watering-schedule.md, made with the tool's own code (src/lib/plant-watering-schedule.ts: schedule, when, wateringIcs, parseDay, isoDay).
// Run: node --experimental-transform-types --no-warnings scripts/blog-figures/plant-watering-schedule-guide.mjs   (rechecks the numbers and rewrites the chart)
import fs from 'node:fs';
import { schedule, when, wateringIcs, parseDay, isoDay, DAY } from '../../src/lib/plant-watering-schedule.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/plant-watering-schedule.md', import.meta.url);
const today = parseDay('2026-06-20');
// Our own plants: fern every 4 days (last 2026-06-17), cactus every 21 days (last 2026-06-01), mint every 2 days (last 2026-06-17), basil every 3 days (2026-06-16).
const plants = [
  { name: 'Fern', every: 4, last: '2026-06-17' }, { name: 'Cactus', every: 21, last: '2026-06-01' },
  { name: 'Mint', every: 2, last: '2026-06-17' }, { name: 'Basil', every: 3, last: '2026-06-16' }, { name: 'Broken', every: 0, last: '2026-06-16' },
];
const rows = schedule(plants, today);
for (const r of rows) console.log(r.p.name, isoDay(r.next), r.diff, r.state, when(r.diff));
const ics = wateringIcs(rows, today, '20260620T000000Z');
console.log(ics.split('\r\n').filter((l) => /^(DTSTART|RRULE|SUMMARY)/.test(l)).join(' | '));
// Days to the next watering against days since the last one, for three intervals.
const since = Array.from({ length: 25 }, (_, i) => i);
const ser = [[3, 'Every 3 days'], [7, 'Every 7 days'], [14, 'Every 14 days']].map(([n, name]) => ({
  name, kind: 'line', x: since, y: since.map((s) => schedule([{ name: 'p', every: n, last: isoDay(today - s * DAY) }], today)[0].diff),
}));
console.log(ser.map((s) => s.y.join()).join('\n'));
const fig = chart({
  title: 'Days until the next watering', xLabel: 'Days since the last watering', yLabel: 'Days to next watering (negative = overdue)',
  series: ser, xDomain: [0, 24], yDomain: [-22, 14], hlines: [{ y: 0, text: 'due today' }], height: 300,
  desc: 'Each plant counts down one day at a time from its interval to zero (due today), then goes negative: a 7-day plant last watered 10 days ago is 3 days overdue.',
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'countdown', figure(fig, 'Days to the next watering against days since the last, from schedule() for three intervals with today fixed. Every line is a straight diagonal: next date = last watered + interval, so each day that passes takes one day off. Below the dashed line a plant is overdue and the page sorts it to the top.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
