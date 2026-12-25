// Figure for src/blog/guides/baby-feeding-log.md, made with the Baby log's own maths (src/lib/everyday/babylog.ts: totals, hm, OZ_ML).
// The log below is made up for the example; it is not data about any real baby.
// Run: TZ=UTC node --experimental-transform-types scripts/blog-figures/baby-feeding-log-guide.mjs
import fs from 'node:fs';
import { totals, hm, OZ_ML } from '../../src/lib/everyday/babylog.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/baby-feeding-log.md', import.meta.url);
// Local times on 1 to 3 March 2026 (the script runs with TZ=UTC so days split at midnight UTC).
const T = (d, h, m = 0) => new Date(2026, 2, d, h, m).getTime();
let id = 0;
const E = (o) => ({ id: ++id, ...o });
const log = [
  // Day 1
  E({ kind: 'sleep', t: T(1, 0, 30), end: T(1, 3, 0) }),
  E({ kind: 'breast', t: T(1, 3, 10), side: 'left', min: 12 }),
  E({ kind: 'nappy', t: T(1, 3, 30), nappy: 'wet' }),
  E({ kind: 'sleep', t: T(1, 3, 40), end: T(1, 7, 10) }),
  E({ kind: 'bottle', t: T(1, 7, 20), ml: 120 }),
  E({ kind: 'nappy', t: T(1, 7, 40), nappy: 'both' }),
  E({ kind: 'sleep', t: T(1, 9, 0), end: T(1, 10, 30) }),
  E({ kind: 'breast', t: T(1, 11, 0), side: 'right', min: 15 }),
  E({ kind: 'sleep', t: T(1, 13, 0), end: T(1, 15, 0) }),
  E({ kind: 'bottle', t: T(1, 15, 15), ml: 90 }),
  E({ kind: 'nappy', t: T(1, 15, 30), nappy: 'wet' }),
  E({ kind: 'breast', t: T(1, 19, 0), side: 'left', min: 18 }),
  E({ kind: 'sleep', t: T(1, 22, 0), end: T(2, 3, 0) }),
  // Day 2
  E({ kind: 'bottle', t: T(2, 3, 10), ml: 120 }),
  E({ kind: 'nappy', t: T(2, 3, 30), nappy: 'wet' }),
  E({ kind: 'sleep', t: T(2, 4, 0), end: T(2, 7, 0) }),
  E({ kind: 'breast', t: T(2, 7, 15), side: 'right', min: 14 }),
  E({ kind: 'sleep', t: T(2, 10, 0), end: T(2, 11, 15) }),
  E({ kind: 'bottle', t: T(2, 12, 0), ml: 150 }),
  E({ kind: 'nappy', t: T(2, 12, 20), nappy: 'dirty' }),
  E({ kind: 'sleep', t: T(2, 14, 0), end: T(2, 16, 30) }),
  E({ kind: 'breast', t: T(2, 18, 30), side: 'left', min: 20 }),
  E({ kind: 'nappy', t: T(2, 19, 0), nappy: 'wet' }),
  E({ kind: 'sleep', t: T(2, 21, 30), end: T(3, 1, 30) }),
  // Day 3
  E({ kind: 'breast', t: T(3, 1, 40), side: 'right', min: 10 }),
  E({ kind: 'sleep', t: T(3, 2, 0), end: T(3, 6, 30) }),
  E({ kind: 'bottle', t: T(3, 6, 40), ml: 120 }),
  E({ kind: 'nappy', t: T(3, 7, 0), nappy: 'both' }),
  E({ kind: 'sleep', t: T(3, 9, 30), end: T(3, 11, 0) }),
  E({ kind: 'breast', t: T(3, 12, 0), side: 'left', min: 16 }),
  E({ kind: 'nappy', t: T(3, 12, 30), nappy: 'wet' }),
  E({ kind: 'sleep', t: T(3, 15, 0), end: T(3, 16, 0) }),
  E({ kind: 'bottle', t: T(3, 18, 0), ml: 90 }),
  E({ kind: 'sleep', t: T(3, 20, 0), end: T(4, 2, 0) }),
];
const days = [1, 2, 3].map((d) => ({ d, ...totals(log, T(d, 12)) }));
for (const x of days) console.log(`Day ${x.d}: feeds ${x.feeds} (breast ${x.breastFeeds}, ${x.breastMin} min; bottle ${x.bottleFeeds}, ${x.bottleMl} ml = ${(x.bottleMl / OZ_ML).toFixed(1)} oz), sleep ${hm(x.sleepMin)} in ${x.sleeps} started, nappies ${x.nappies} (wet ${x.wet}, dirty ${x.dirty})`);

// Figure: hours of sleep counted for each day, with the part that came from a sleep that started the evening before.
const carried = [1, 2, 3].map((d) => {
  const a = T(d, 0);
  return log.filter((e) => e.kind === 'sleep' && e.t < a && e.end > a).reduce((s, e) => s + (Math.min(e.end, T(d + 1, 0)) - a) / 3.6e6, 0);
});
console.log('carried over midnight (h):', carried.join(','));
const X = [1, 2, 3], sleepH = days.map((x) => +(x.sleepMin / 60).toFixed(2));
const fig = chart({
  title: 'Sleep counted on each day of a made-up 3-day log', xLabel: 'Day', yLabel: 'Hours of sleep',
  series: [
    { name: 'All sleep counted that day', kind: 'line', x: X, y: sleepH },
    { name: 'Part from a sleep that began the night before', kind: 'line', x: X, y: carried, dash: '5 4' },
    { name: '', kind: 'dots', x: X, y: sleepH, size: 4, noLegend: true, colour: 'var(--c-blog)' },
    { name: '', kind: 'dots', x: X, y: carried, size: 4, noLegend: true, colour: 'var(--c-tools)' },
  ],
  xDomain: [0.8, 3.2], yDomain: [0, 16], xTicks: X, xFmt: (t) => `Day ${t}`, height: 250,
  desc: `Sleep counted per day: ${sleepH.join(', ')} hours, of which ${carried.join(', ')} hours came from a sleep that started before midnight.`,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'sleep', figure(fig, 'A made-up 3-day log run through totals() from the Baby log. A night sleep that crosses midnight is split: the hours after midnight count on the next day, so no day gets them twice. Example data, not a target for any baby.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
