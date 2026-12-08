// Figures for src/blog/guides/fasting-timer.md, made with the tool's own code (src/lib/everyday/fasting-timer.ts: PLANS, percent, window24, fmtDur).
// Run: node --experimental-transform-types scripts/blog-figures/fasting-timer-guide.mjs   (rewrites the chart inside the guide)
// A timing aid only: it shows what the clock says, not what any fast does to the body. Not medical advice.
import fs from 'node:fs';
import { PLANS, percent, window24, fmtDur, endsAt, remainingMs } from '../../src/lib/everyday/fasting-timer.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/fasting-timer.md', import.meta.url);
const H = 3600000;
const hrs = Array.from({ length: 97 }, (_, i) => i / 4); // 0 to 24 hours, every 15 minutes
const fig = chart({
  title: 'Progress bar against the clock', xLabel: 'Hours since the fast started', yLabel: 'Progress bar (%)',
  series: PLANS.map((p) => ({ name: p.name.replace(' (one meal a day)', ''), kind: 'line', x: hrs, y: hrs.map((h) => +percent({ start: 0, goalH: p.fast }, h * H).toFixed(2)) })),
  xDomain: [0, 24], yDomain: [0, 100], vlines: [{ x: 12, text: '12 h' }], desc: 'The bar fills in a straight line and stops at 100 percent when the goal hour is reached: 16, 18, 20 or 23 hours.', height: 300,
});
const f = { start: Date.UTC(2026, 0, 5, 19, 0), goalH: 18 }, at6 = Date.UTC(2026, 0, 6, 6, 0);
console.log(JSON.stringify({ windows: PLANS.map((p) => [p.name, window24(p.fast)]), pctAt6am: +percent(f, at6).toFixed(1), left: fmtDur(remainingMs(f, at6)), goal: new Date(endsAt(f)).toISOString(), p20at12: +percent({ start: 0, goalH: 20 }, 12 * H).toFixed(1), p16at12: +percent({ start: 0, goalH: 16 }, 12 * H).toFixed(1) }));
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'bar', figure(fig, 'Figure 1. percent() from the fasting timer for each plan, every 15 minutes over the first 24 hours. This only shows how the timer counts. It says nothing about what a fast does to the body, and it is not medical advice.'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (fig.length / 1024).toFixed(1), 'KB');
