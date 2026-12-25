// Figures for src/blog/guides/contraction-timer.md, made with the tool's own code (src/lib/contraction-timer.ts: lastHour, rule511).
// Run: node --experimental-transform-types scripts/blog-figures/contraction-timer-guide.mjs   (rewrites the chart inside the guide)
// Made-up timings only. The tool is a stopwatch with arithmetic, not medical advice: follow your midwife's or maternity unit's advice.
import fs from 'node:fs';
import { lastHour, rule511 } from '../../src/lib/contraction-timer.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/contraction-timer.md', import.meta.url);
// Contractions every `gap` minutes, each lasting `dur` seconds, timed for `mins` minutes.
const make = (gap, dur, mins) => { const out = []; for (let t = 0; t <= mins * 60; t += gap * 60) out.push({ start: t * 1000, end: (t + dur) * 1000 }); return out; };
const gaps = [2, 3, 4, 5, 6, 7, 8, 9, 10];
const rows = gaps.map((g) => { const s = lastHour(make(g, 65, 120)); return { g, n: s.count, state: rule511(s).state }; });
const rows3 = gaps.map((g) => { const s = lastHour(make(g, 65, 120)); return { g, state: rule511(s, 3).state }; });
const gx = Array.from({ length: 33 }, (_, i) => 2 + i * 0.25);
const fig = chart({
  title: 'Contractions in the last hour for each gap', xLabel: 'Time apart, start to start (minutes)', yLabel: 'Contractions in the last hour',
  series: [{ name: 'Count', kind: 'line', x: gx, y: gx.map((g) => lastHour(make(g, 65, 120)).count), noLegend: true }],
  xDomain: [2, 10], yDomain: [0, 32], vlines: [{ x: 5, text: '5 min', left: true }], desc: 'A gap of 2 minutes gives about 31 contractions in an hour, 5 minutes gives 13 and 10 minutes gives 7.', height: 280,
});
const ex = lastHour(make(4, 70, 36)), ex2 = lastHour(make(4, 70, 62));
console.log(JSON.stringify({ rows, rows3: rows3.map((r) => r.g + ':' + r.state).join(' '), ex, exRule: rule511(ex).text, ex2, ex2Rule: rule511(ex2).state }));
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'count', figure(fig, "Figure 1. lastHour() from the contraction timer on made-up timings: contractions lasting 65 seconds, repeated at each gap for two hours, counting those that start in the hour before the latest. It shows how the count falls as the gap grows. It is not a guide to when to call; follow your midwife's advice."));
fs.writeFileSync(ART, md);
console.log('Chart written:', (fig.length / 1024).toFixed(1), 'KB');
