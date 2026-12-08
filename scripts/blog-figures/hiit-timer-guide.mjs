// Figure for src/blog/guides/hiit-timer.md, made with the HIIT timer's own maths (src/lib/everyday/hiit-timer.ts).
// Run: node --experimental-transform-types scripts/blog-figures/hiit-timer-guide.mjs
import fs from 'node:fs';
import { buildPlan, totalSec, workSec, mmss, PRESETS } from '../../src/lib/everyday/hiit-timer.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/hiit-timer.md', import.meta.url);
const base = { prep: 0, sets: 1, setRest: 60, cool: 0, skipLastRest: true };
const pats = [[20, 10], [30, 30], [40, 20]];
const R = Array.from({ length: 20 }, (_, i) => i + 1);
const series = pats.map(([w, r]) => ({ name: `${w} s work, ${r} s rest`, kind: 'line', x: R, y: R.map((n) => +(totalSec(buildPlan({ ...base, work: w, rest: r, rounds: n })) / 60).toFixed(2)) }));
for (const [w, r] of pats) { const g = buildPlan({ ...base, work: w, rest: r, rounds: 8 }); console.log(w, r, mmss(totalSec(g)), mmss(workSec(g))); }
for (const p of PRESETS) { const g = buildPlan(p.plan); console.log(p.id, mmss(totalSec(g)), mmss(workSec(g))); }
const fig = chart({
  title: 'How long a session lasts by number of rounds', xLabel: 'Rounds in one set', yLabel: 'Session length (minutes)', series,
  xDomain: [1, 20], yDomain: [0, 20], vlines: [{ x: 8, text: '8 rounds' }], height: 280,
  desc: 'With the last rest left out, 8 rounds of 20 s work and 10 s rest take 3 minutes 50 seconds; 8 rounds of 30/30 take 7 minutes 30; 8 rounds of 40/20 take 7 minutes 40.',
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'length', figure(fig, 'Session length from buildPlan() in the HIIT timer for three work and rest patterns, with no get-ready, one set, and no rest after the last round. Equal work and rest gives the steepest climb per round; Tabata is the shortest.'));
  fs.writeFileSync(ART, md); console.log('Chart', (fig.length / 1024).toFixed(1) + ' KB');
}
