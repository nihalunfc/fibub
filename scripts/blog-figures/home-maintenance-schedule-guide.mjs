import fs from 'node:fs';
import { registerHooks } from 'node:module';
// the libs import siblings without an extension (fine for the site bundler); let Node find the .ts file too.
registerHooks({ resolve(s, c, next) { try { return next(s, c); } catch (e) { if (/^\.\.?\//.test(s) && !/\.\w+$/.test(s)) return next(s + '.ts', c); throw e; } } });
const { chart, figure, inject } = await import('./svg.mjs');
// Figures for src/blog/guides/home-maintenance-schedule.md, made with the Home maintenance schedule's own code (src/lib/home-maintenance-schedule.ts: DEFAULTS, rows, addMonths).
// Run: node --experimental-transform-types --no-warnings scripts/blog-figures/home-maintenance-schedule-guide.mjs   (rewrites the chart inside the guide)
const { DEFAULTS, rows, addMonths, parseDay, isoDay } = await import('../../src/lib/home-maintenance-schedule.ts');
const ART = new URL('../../src/blog/guides/home-maintenance-schedule.md', import.meta.url);

// Made-up case: every task in the starting list was last done on 1 December 2026. rows() gives each first due date;
// the repeat then adds the interval again and again (the same step the calendar file repeats).
const last = '2026-12-01', today = parseDay('2026-12-08');
const rs = rows(DEFAULTS.map((t) => ({ ...t, last })), today);
const months = Array.from({ length: 12 }, (_, i) => i + 1); // January to December 2027
const counts = months.map(() => 0);
for (const r of rs) {
  const n = Math.floor(r.t.months);
  for (let k = 0; ; k++) {
    const d = new Date(addMonths(parseDay(last), n * (k + 1)));
    if (d.getUTCFullYear() > 2027) break;
    if (d.getUTCFullYear() === 2027) counts[d.getUTCMonth()]++;
  }
}
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const fig = chart({
  title: 'Jobs falling due each month of 2027', xLabel: 'Month (all jobs last done 1 Dec 2026)', yLabel: 'Jobs due',
  series: [{ name: 'Jobs due', kind: 'line', x: months, y: counts }, { name: 'Jobs due', kind: 'dots', x: months, y: counts, size: 4, noLegend: true }],
  xTicks: months, xFmt: (t) => MON[t - 1], xDomain: [1, 12], yDomain: [0, 8], yTicks: [0, 2, 4, 6, 8],
  desc: `With the eleven starting jobs all last done on the same day, the number due per month in 2027 is ${counts.join(', ')}.`, height: 270,
});
const first = rs.map((r) => [r.t.months, isoDay(r.due)]);
const clamp = [1, 2, 3, 4].map((k) => isoDay(addMonths(parseDay('2027-01-31'), k)));
console.log(JSON.stringify({ counts, total: counts.reduce((a, b) => a + b, 0), first, clamp, size: fig.length }));
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'load', figure(fig, `The eleven starting jobs, all marked done on the same made-up day, and how many fall due in each month of 2027 once each repeats at its own interval. The monthly alarm test is in every month, the two 3-month jobs add to March, June, September and December, the 6-month jobs add to June and December, and all five 12-month jobs land together in December, making ten jobs on one day. Doing everything on one day piles the work up, which is a reason to spread the "last done" dates.`));
  fs.writeFileSync(ART, md);
  console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
