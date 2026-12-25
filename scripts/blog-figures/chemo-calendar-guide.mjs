// Figure for src/blog/guides/chemo-calendar.md: start day of each cycle, with and without a 7-day delay at cycle 3,
// from schedule() in src/lib/health/chemo.ts. Run: node scripts/blog-figures/chemo-calendar-guide.mjs
import fs from 'node:fs';
import { chart, figure, inject } from './svg.mjs';
import { schedule } from '../../src/lib/health/chemo.ts';

const ART = new URL('../../src/blog/guides/chemo-calendar.md', import.meta.url);
const plan = { name: 'Chemo', start: '2027-01-04', length: 21, cycles: 6, days: [1, 8], bloodBefore: 1, low: [7, 14], extras: [], delays: {} };
const day = (iso) => (Date.parse(iso) - Date.parse(plan.start)) / 864e5;
const a = schedule(plan), b = schedule({ ...plan, delays: { 3: 7 } });
const n = a.cycles.map((c) => c.n);
const svg = chart({
  title: 'When each cycle starts', xLabel: 'Cycle', yLabel: 'Days after the first treatment',
  series: [{ name: 'As planned', kind: 'line', x: n, y: a.cycles.map((c) => day(c.start)) }, { name: 'Cycle 3 delayed 7 days', kind: 'line', x: n, y: b.cycles.map((c) => day(c.start)), dash: '5 4' }, { name: 'Starts', kind: 'dots', x: n, y: b.cycles.map((c) => day(c.start)) }],
  xDomain: [0.5, 6.5], yDomain: [0, 120], xTicks: [1, 2, 3, 4, 5, 6],
  desc: 'Planned starts are 0, 21, 42, 63, 84 and 105 days; with the delay, cycles 3 to 6 start 7 days later.', height: 270,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'cycles', figure(svg, `Day each cycle starts for the made-up plan (21-day cycles from 4 January 2027). The course ends on ${a.end} as planned and ${b.end} with the delay.`));
fs.writeFileSync(ART, md);
console.log('Chart written:', (svg.length / 1024).toFixed(1) + ' KB');
