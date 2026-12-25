// Figure for src/blog/guides/car-maintenance-log.md. The log's arithmetic lives only inside
// src/tools/car-maintenance-log/Tool.astro, so addMonths(), iso(), the "next due" rule (last odometer + distance,
// last date + months) and the cost line (total / (end - first)) are copied here line for line from that file.
// Run: node scripts/blog-figures/car-maintenance-log-guide.mjs   (rewrites the chart inside the guide)
import fs from 'node:fs';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/car-maintenance-log.md', import.meta.url);
// --- copied from src/tools/car-maintenance-log/Tool.astro ---
const addMonths = (d, m) => { const t = new Date(d + 'T00:00:00'), day = t.getDate(); t.setDate(1); t.setMonth(t.getMonth() + m); t.setDate(Math.min(day, new Date(t.getFullYear(), t.getMonth() + 1, 0).getDate())); return t; };
const iso = (t) => `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
const due = (last, dist, mo) => ({ dueO: dist ? last.o + dist : 0, dueD: mo ? iso(addMonths(last.d, mo)) : '' });
const costPer = (logs, odo) => { const tot = logs.reduce((a, l) => a + (l.c || 0), 0); const first = Math.min(...logs.map((l) => l.o)), end = Math.max(odo, ...logs.map((l) => l.o), 0); return { tot, dist: end - first, per: tot / (end - first) }; };
// --- end of copy ---
const logs = [{ d: '2025-04-02', o: 24000, c: 95 }, { d: '2025-10-15', o: 27800, c: 60 }, { d: '2026-08-31', o: 31200, c: 110 }];
const cp = costPer(logs, 33400);
console.log(JSON.stringify({ oil: due(logs[2], 5000, 6), brake: due(logs[0], 0, 24), cost: cp, per100: +(cp.per * 100).toFixed(2) }));
// Oil at 10,000 km or 12 months: months until due = the earlier of 12 months and the months it takes to drive 10,000 km.
const yearly = Array.from({ length: 26 }, (_, i) => 5000 + i * 1000);
const months = yearly.map((y) => +Math.min(12, 10000 / (y / 12)).toFixed(2));
const byKm = yearly.map((y) => +(10000 / (y / 12)).toFixed(2));
const svg = chart({
  title: 'Oil change at 10,000 km or 12 months: when is it due?', xLabel: 'Distance driven a year (km)', yLabel: 'Months until due',
  series: [{ name: 'Due (whichever first)', kind: 'line', x: yearly, y: months }, { name: 'Distance limit alone', kind: 'line', x: yearly, y: byKm, dash: '5 4' }],
  xDomain: [5000, 30000], yDomain: [0, 26], hlines: [{ y: 12, text: '12-month limit' }], xFmt: (t) => (t / 1000) + 'k',
  desc: 'Below 10,000 km a year the 12-month limit comes first; at 20,000 km a year the oil is due after 6 months, at 30,000 km after 4.', height: 270,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'first', figure(svg, 'The log\'s starting oil interval, 10,000 km or 12 months, for steady drivers of 5,000 to 30,000 km a year. Follow your own manual; these intervals are examples.'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (svg.length / 1024).toFixed(1) + ' KB');
