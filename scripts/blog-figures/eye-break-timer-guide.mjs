// Figure for src/blog/guides/eye-break-timer.md, made with the Eye break timer's own helpers
// (src/lib/everyday/eyebreak.ts: breaksIn, toMin, inHours, feet).
// Run: node scripts/blog-figures/eye-break-timer-guide.mjs   (rewrites the chart inside the guide)
import fs from 'node:fs';
import { breaksIn, toMin, inHours, feet } from '../../src/lib/everyday/eyebreak.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/eye-break-timer.md', import.meta.url);
const day = toMin('16:00') - toMin('08:30'), night = toMin('06:00') + 1440 - toMin('22:00');
console.log('day', day, breaksIn(day, 20), breaksIn(day, 20) * 20, 's; night', night, breaksIn(night, 20), inHours(toMin('03:00'), toMin('22:00'), toMin('06:00')), inHours(toMin('07:00'), toMin('22:00'), toMin('06:00')), feet(6).toFixed(2));
const WORK = 480, LEN = 20, gaps = [];
for (let g = 10; g <= 60; g += 1) gaps.push(g);
const br = gaps.map((g) => breaksIn(WORK, g)), away = gaps.map((g) => +(breaksIn(WORK, g) * LEN / 60).toFixed(2));
console.log(br[0], away[0], br[10], away[10], br[50]);
const svg = chart({
  title: 'Breaks in an 8-hour day, by the gap between them', xLabel: 'Minutes between breaks', yLabel: 'Breaks, or minutes away',
  series: [{ name: 'Breaks', kind: 'line', x: gaps, y: br }, { name: 'Minutes looking away (20 s each)', kind: 'line', x: gaps, y: away, dash: '5 4' }],
  xDomain: [10, 60], yDomain: [0, 50], vlines: [{ x: 20, text: '20-20-20: 24 breaks, 8 min' }],
  desc: `At a 10-minute gap ${br[0]} breaks (${away[0]} minutes away); at 20 minutes 24 breaks (8 minutes); at 60 minutes ${br[50]} breaks.`, height: 280,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'breaks', figure(svg, 'Reminders in a 480-minute working day for gaps of 10 to 60 minutes, and the minutes spent looking away at 20 seconds each, worked out with the timer\'s breaksIn(). A count of breaks, not a health measure.'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (svg.length / 1024).toFixed(1) + ' KB');
