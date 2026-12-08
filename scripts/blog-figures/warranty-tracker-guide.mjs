// Figure for src/blog/guides/warranty-tracker.md, made with the tool's own code (src/lib/warranty-tracker.ts: rows, addMonths, leftText, warrantyIcs, SOON).
// Run: node --experimental-transform-types --no-warnings scripts/blog-figures/warranty-tracker-guide.mjs   (rechecks the numbers and rewrites the chart)
import fs from 'node:fs';
import { rows, addMonths, leftText, warrantyIcs, parseDay, isoDay, SOON, DAY } from '../../src/lib/warranty-tracker.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/warranty-tracker.md', import.meta.url);
const today = parseDay('2026-12-06');
// Our own items, "today" fixed at 6 December 2026.
const items = [
  { name: 'Oven', bought: '2025-12-31', months: 12, lead: 14 }, { name: 'Blender', bought: '2026-08-31', months: 6, lead: 7 },
  { name: 'Headphones', bought: '2024-05-10', months: 24, lead: 30 }, { name: 'Washing machine', bought: '2026-03-14', months: 60, lead: 60 },
  { name: 'Bad one', bought: '2026-02-30', months: 12, lead: 7 },
];
for (const r of rows(items, today)) console.log(r.it.name, isoDay(r.end), r.left, r.state, leftText(r.left));
console.log('SOON', SOON, ics());
function ics() { const rs = rows(items, today); return warrantyIcs(rs, today, '20261206T000000Z').split('\r\n').filter((l) => /^(DTSTART|SUMMARY:|TRIGGER)/.test(l)).join(' | '); }
// How many days "N months" really is, for three purchase dates.
const ms = Array.from({ length: 36 }, (_, i) => i + 1);
const starts = [['2026-01-15', 'Bought 15 Jan 2026'], ['2026-01-31', 'Bought 31 Jan 2026'], ['2027-12-01', 'Bought 1 Dec 2027']];
const ser = starts.map(([d, name]) => ({ name, kind: 'line', x: ms, y: ms.map((m) => Math.round((addMonths(parseDay(d), m) - parseDay(d)) / DAY)) }));
console.log(ser.map((s) => `${s.name}: 1m ${s.y[0]}, 2m ${s.y[1]}, 12m ${s.y[11]}, 24m ${s.y[23]}, 36m ${s.y[35]}`).join('\n'));
console.log('31 Jan +1 month', isoDay(addMonths(parseDay('2026-01-31'), 1)), '29 Feb 2028 +12', isoDay(addMonths(parseDay('2028-02-29'), 12)));
// Departure from a flat 30.4375 days a month, to make the wobble visible.
const avg = 365.25 / 12;
const wob = starts.map(([d, name]) => ({ name, kind: 'line', x: ms, y: ms.map((m) => +((addMonths(parseDay(d), m) - parseDay(d)) / DAY - m * avg).toFixed(2)) }));
console.log(wob.map((s) => `${s.name}: min ${Math.min(...s.y)} max ${Math.max(...s.y)}`).join('\n'));
const fig = chart({
  title: 'Days in "N months" of warranty', xLabel: 'Warranty length (months)', yLabel: 'Days from purchase to end date, minus N x 30.44',
  series: wob, xDomain: [1, 36], yDomain: [-4, 4], hlines: [{ y: 0 }], xTicks: [6, 12, 18, 24, 30, 36], height: 300,
  desc: `The number of days in N months differs from N times 30.44 by at most ${Math.max(...wob.flatMap((s) => s.y.map(Math.abs))).toFixed(1)} days for these three purchase dates; 12 months is ${ser[0].y[11]} days from 15 January 2026 and ${ser[2].y[11]} days from 1 December 2027.`,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'months', figure(fig, 'How far the real day count of an N-month warranty sits from N x 30.44 days, from addMonths() for three purchase dates. A month is a calendar month, not 30 days, so the end date lands on the same day number; a purchase on the 31st is moved to the last day of a shorter month. The wobble is only a few days, but it is the reason to type months and let the page count.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
