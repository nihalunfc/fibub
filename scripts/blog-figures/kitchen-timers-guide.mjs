// Figure for src/blog/guides/kitchen-timers.md, made with the timers' own code (src/lib/everyday/kitchentimer.ts: remaining, fmt, PRESETS).
// Start, pause, resume and finish copied line for line from src/tools/kitchen-timers/Tool.astro (lines marked "Tool.astro").
// Run: node scripts/blog-figures/kitchen-timers-guide.mjs   (rechecks the worked example and rewrites the chart)
import fs from 'node:fs';
import { remaining, fmt, PRESETS } from '../../src/lib/everyday/kitchentimer.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/kitchen-timers.md', import.meta.url);
const MIN = 60000, T0 = 0; // T0 = 7:05 pm, in made-up milliseconds; all times below are minutes after 7:05
const start = (id, name, sec, now) => ({ id, name: name || 'Timer ' + id, total: sec, end: now + sec * 1000, left: sec, state: 'run' }); // Tool.astro
const pp = (t, now) => { if (t.state === 'run') { t.left = remaining(t, now); t.state = 'pause'; } else if (t.state === 'pause') { t.end = now + t.left * 1000; t.state = 'run'; } }; // Tool.astro
const tick = (t, now) => { if (t.state === 'run' && t.end <= now) { t.state = 'done'; t.left = 0; } }; // Tool.astro

const rice = PRESETS.find((p) => p.name === 'Rice (white)');
const curry = start(1, 'Curry', 25 * 60, T0);
let riceT = null;
const X = [], cy = [], ry = [], notes = [];
for (let m = 0; m <= 30; m += 0.25) {
  const now = T0 + m * MIN;
  if (m === 7) { notes.push('curry at 7 min: ' + fmt(remaining(curry, now))); riceT = start(2, rice.name, rice.sec, now); }
  if (m === 10) { pp(curry, now); notes.push('paused at ' + fmt(remaining(curry, now))); }
  if (m === 13) { const before = curry.end; pp(curry, now); notes.push('resumed, shows ' + fmt(remaining(curry, now)) + ', end moved ' + (curry.end - (T0 + 25 * MIN)) / 1000 + ' s'); }
  tick(curry, now); if (riceT) tick(riceT, now);
  X.push(m); cy.push(+(remaining(curry, now) / 60).toFixed(3)); ry.push(riceT ? +(remaining(riceT, now) / 60).toFixed(3) : NaN);
}
console.log(notes.join(' | '), '| curry done at', X[cy.findIndex((v, i) => i > 40 && v === 0)], 'min, rice done at', X[ry.findIndex((v) => v === 0)], 'min');
const clock = (m) => { const t = 7 * 60 + 5 + m; return `${Math.floor(t / 60) - 12}:${String(t % 60).padStart(2, '0')}`; };
const fig = chart({
  title: "Sam's two timers, with the doorbell pause", xLabel: 'Clock time (pm)', yLabel: 'Minutes left on the timer',
  series: [{ name: 'Curry (25 min)', kind: 'line', x: X, y: cy }, { name: 'Rice preset (18 min)', kind: 'line', x: X, y: ry, dash: '5 4' }],
  xDomain: [0, 30], yDomain: [0, 26], xTicks: [0, 5, 10, 15, 20, 25, 28], xFmt: clock, bands: [{ x0: 10, x1: 13, text: 'paused' }], height: 280,
  desc: 'The curry timer starts at 25 minutes at 7:05; the rice preset starts at 18 minutes at 7:12 and ends at 7:30. The curry is paused from 7:15 to 7:18 at 15 minutes left, so it ends at 7:33.',
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'pause', figure(fig, "Minutes left on each timer from 7:05 to 7:35 pm, from remaining() with the start, pause and resume steps copied from the page. While paused the curry line stays flat at 15:00, so it reaches zero 3 minutes after the rice."));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
