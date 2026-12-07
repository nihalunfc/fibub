// Figure for src/blog/guides/pregnancy-week-by-week.md, made with the tool's own maths (src/lib/everyday/pregnancy.ts).
// Run: node scripts/blog-figures/pregnancy-week-by-week-guide.mjs   (rechecks the worked example and rewrites the chart)
import fs from 'node:fs';
import { pregnancy, addDays, diffDays, MILESTONES, weekStart, weekEnd } from '../../src/lib/everyday/pregnancy.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/pregnancy-week-by-week.md', import.meta.url);
const TODAY = '2026-12-05';
const p = pregnancy('lmp', '2026-08-10', TODAY, 32), c = pregnancy('conception', '2026-08-28', TODAY), p28 = pregnancy('lmp', '2026-08-10', TODAY, 28);
console.log(JSON.stringify(p), c.dueDate, p28.dueDate);
for (const m of MILESTONES) console.log(m.name, weekStart(p.zero, m.from), weekEnd(p.zero, m.to));

// Weeks pregnant on each day from day 1 to the due date, by the tool, with the windows from MILESTONES shaded.
const D = Array.from({ length: 57 }, (_, i) => i * 5);
const W = D.map((d) => { const r = pregnancy('lmp', '2026-08-10', addDays(p.zero, d), 32); return +(r.weeks + r.days / 7).toFixed(3); });
const pick = { 'Dating or 12-week scan': 'dating', 'Mid-pregnancy (anomaly) scan': 'anomaly', 'Glucose screening for gestational diabetes': 'glucose', 'Full term': 'term' };
const bands = MILESTONES.filter((m) => pick[m.name]).map((m) => ({ x0: diffDays(p.zero, weekStart(p.zero, m.from)), x1: diffDays(p.zero, weekEnd(p.zero, m.to)) + 1, text: pick[m.name] }));
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const ticks = []; for (let d = 0; d <= 290; d++) { const s = addDays(p.zero, d); if (s.endsWith('-01')) ticks.push(d); }
const fig = chart({
  title: "Ritu's pregnancy on the calendar", xLabel: 'Date (day 1 = 14 Aug 2026)', yLabel: 'Weeks pregnant',
  series: [{ name: 'Weeks', kind: 'line', x: D, y: W }],
  xDomain: [0, 290], yDomain: [0, 42], xTicks: ticks, xFmt: (d) => MON[+addDays(p.zero, d).slice(5, 7) - 1],
  bands, vlines: [{ x: p.daysIn, text: '5 Dec: 16w 1d', dy: 16 }], height: 280,
  desc: `From day 1 on ${p.zero} to the due date ${p.dueDate}. On ${TODAY} Ritu is ${p.weeks} weeks ${p.days} day. Shaded: ${bands.map((b) => `${b.text} ${addDays(p.zero, b.x0)} to ${addDays(p.zero, b.x1 - 1)}`).join('; ')}.`,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'calendar', figure(fig, "Weeks pregnant on each date for Ritu (32-day cycle), from pregnancy(), with four of the typical windows from the tool's table shaded: dating scan, anomaly scan, glucose screening and full term. Typical dates only, an estimate and not medical advice; your care team sets your own."));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
