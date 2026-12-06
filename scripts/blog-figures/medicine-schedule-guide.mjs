// Figure for src/blog/guides/medicine-schedule.md, made with the Medicine schedule's own code
// (src/lib/health/medicine-schedule.ts: doseTimes, timetable, chart, toMin). It arranges times only; it never suggests a dose.
// Run: node scripts/blog-figures/medicine-schedule-guide.mjs   (rewrites the chart inside the guide)
import fs from 'node:fs';
import { doseTimes, timetable, chart as tickChart, toMin } from '../../src/lib/health/medicine-schedule.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/medicine-schedule.md', import.meta.url);
// Our own made-up example (names are placeholders, not real medicines).
const meds = [
  { name: 'Medicine A', dose: '', mode: 'perday', n: 2, first: '07:30', food: 'with', start: '2026-12-07', end: '2026-12-16' },
  { name: 'Medicine B', dose: '', mode: 'every', n: 8, first: '06:00', food: 'any', start: '2026-12-07', end: '2026-12-11' },
  { name: 'Medicine C', dose: '', mode: 'perday', n: 1, first: '21:00', food: 'any', start: '2026-12-07', end: '2026-12-16' },
];
const c = tickChart(meds);
console.log(JSON.stringify({ times: meds.map((m) => doseTimes(m)), day: timetable(meds).map((s) => `${s.time} ${s.name}`), cols: c.cols.length, rows: c.rows.length, boxes: c.rows.reduce((a, r) => a + r.cells.filter(Boolean).length, 0) }));

// "n times a day" from a first dose at 08:00: the gap between daytime doses and the gap overnight.
const ns = [2, 3, 4, 5, 6];
const gaps = ns.map((n) => {
  const t = doseTimes({ name: 'x', dose: '', mode: 'perday', n, first: '08:00', food: 'any', start: '', end: '' }).map(toMin);
  for (let i = 1; i < t.length; i++) if (t[i] < t[i - 1]) t[i] += 1440; // a dose at 00:00 is after 20:00, not before 08:00
  return { n, day: (t[1] - t[0]) / 60, night: (t[0] + 1440 - t[t.length - 1]) / 60, last: t[t.length - 1] / 60 };
});
console.log(JSON.stringify(gaps));
const fig = chart({
  title: '"Times a day" from 08:00: daytime gap and overnight gap', xLabel: 'Doses a day', yLabel: 'Hours between doses',
  series: [
    { name: 'Between daytime doses', kind: 'dots', x: ns, y: gaps.map((g) => g.day), size: 5 },
    { name: 'Overnight, last to first', kind: 'dots', x: ns, y: gaps.map((g) => g.night), size: 5 },
  ],
  xTicks: ns, xDomain: [1.5, 6.5], yDomain: [0, 14], hlines: [{ y: 24 / 3, text: '' }], height: 260,
  desc: `Spreading doses over the waking day leaves a longer gap at night: 3 a day from 08:00 gives 7 hours by day and ${gaps[1].night} hours overnight.`,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'gaps', figure(fig, 'Gaps produced by the tool\'s "Times a day" setting with the first dose at 08:00. The dashed line is 8 hours, the even spacing of "every 8 hours". Your own prescription decides which you need.'));
  fs.writeFileSync(ART, md);
  console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
