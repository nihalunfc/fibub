// Figure for src/blog/guides/habit-tracker.md. The habit tracker's streak rule lives only inside its page script, so the
// helpers below (pad, ymd, dayOf, streaks) are copied line for line from src/tools/habit-tracker/Tool.astro, with `today`
// passed in as an argument instead of read from the clock.
// Run: node scripts/blog-figures/habit-tracker-guide.mjs   (rewrites the chart inside the guide)
import fs from 'node:fs';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/habit-tracker.md', import.meta.url);
// --- copied from src/tools/habit-tracker/Tool.astro ---
const pad = (n) => String(n).padStart(2, '0');
const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const dayOf = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const streaks = (days, today) => {
  const set = new Set(days);
  let cur = 0; const d = new Date(today);
  if (!set.has(ymd(d))) d.setDate(d.getDate() - 1);
  while (set.has(ymd(d))) { cur++; d.setDate(d.getDate() - 1); }
  const sorted = [...set].sort(); let best = 0, run = 0, prev = null;
  for (const s of sorted) {
    const dt = dayOf(s);
    run = prev && Math.round((dt.getTime() - prev.getTime()) / 86400000) === 1 ? run + 1 : 1;
    if (run > best) best = run; prev = dt;
  }
  return { cur, best };
};
// --- end of copy ---

// The guide's made-up November: every day ticked except the 10th, 21st and 22nd. Each day is read in the evening,
// after that day's tick (a missed day is still "open", so the streak counts from yesterday).
const missed = new Set([10, 21, 22]);
const x = [], cur = [], best = [], rate = [];
for (let day = 1; day <= 30; day++) {
  const today = new Date(2026, 10, day);
  const ticks = []; for (let d = 1; d <= day; d++) if (!missed.has(d)) ticks.push(`2026-11-${pad(d)}`);
  const s = streaks(ticks, today);
  x.push(day); cur.push(s.cur); best.push(s.best); rate.push(Math.round((ticks.length / day) * 100));
}
console.log(JSON.stringify({ cur, best, rate }));
const svg = chart({
  title: 'One month of "Read 10 pages": streak and best streak', xLabel: 'Day of November', yLabel: 'Days in a row',
  series: [{ name: 'Current streak', kind: 'line', x, y: cur }, { name: 'Best streak', kind: 'line', x, y: best, dash: '5 4' }],
  xDomain: [1, 30], yDomain: [0, 12], vlines: [{ x: 10, text: 'missed' }, { x: 21.5, text: 'missed 2', dy: 14 }],
  desc: `Current streak ends the month at ${cur.at(-1)} days, best ${best.at(-1)}, with ${rate.at(-1)}% of days ticked.`, height: 270,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'streak', figure(svg, `A made-up month with three missed days (the 10th, 21st and 22nd), run through the tracker's own streak rule copied from its page. The month rate stays between ${Math.min(...rate)}% and 100% throughout.`));
fs.writeFileSync(ART, md);
console.log('Chart written:', (svg.length / 1024).toFixed(1) + ' KB');
