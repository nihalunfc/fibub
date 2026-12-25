// Figure for src/blog/guides/screen-break-planner.md. The Screen break planner's maths lives inside
// src/tools/screen-break-planner/Tool.astro, so the break loop, the standing share and the time format are copied from it line for line.
// Run: node scripts/blog-figures/screen-break-planner-guide.mjs   (rewrites the chart inside the guide)
import fs from 'node:fs';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/screen-break-planner.md', import.meta.url);
// Copied from Tool.astro (calc):
const mins = (s) => { const m = /^(\d{1,2}):(\d{2})$/.exec(s); return m ? +m[1] * 60 + +m[2] : NaN; };
const hm = (m) => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(Math.round(m % 60)).padStart(2, '0')}`;
function plan(start, end, gap, brk, stand) {
  const s = mins(start), e = mins(end);
  const cyc = gap + brk, br = [];
  for (let k = 1; ; k++) { const t = s + k * gap + (k - 1) * brk; if (t + brk > e) break; br.push(t); }
  const perCycle = stand / ((e - s) / cyc);
  return { breaks: br.map(hm), n: br.length, cycles: (e - s) / cyc, perCycle, perHour: (stand / (e - s)) * 60 };
}
const ex = plan('08:30', '16:30', 30, 3, 90), ex2 = plan('08:30', '16:30', 55, 5, 90);
console.log(JSON.stringify({ ex, ex2 }));

const blocks = Array.from({ length: 31 }, (_, i) => 30 + i);
const lens = [2, 5, 10];
const fig = chart({
  title: 'Breaks in an 8-hour day (09:00 to 17:00)', xLabel: 'Minutes of work between breaks', yLabel: 'Breaks in the day',
  series: lens.map((b) => ({ name: `${b} min breaks`, kind: 'line', x: blocks, y: blocks.map((g) => plan('09:00', '17:00', g, b, 0).n) })),
  xDomain: [30, 60], yDomain: [0, 16], height: 270,
  desc: `With 5 minute breaks, a 30 minute work block gives ${plan('09:00', '17:00', 30, 5, 0).n} breaks in an 8-hour day and a 60 minute block gives ${plan('09:00', '17:00', 60, 5, 0).n}.`,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'breaks', figure(fig, 'Breaks that fit between 09:00 and 17:00, counted with the planner\'s own loop. A break only counts if it ends by the end of the working day.'));
  fs.writeFileSync(ART, md);
  console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
