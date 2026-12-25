// Figure for src/blog/guides/running-plan-maker.md, made with the Running plan maker's own generator (src/lib/everyday/runplan.ts: generate).
// Run: node scripts/blog-figures/running-plan-maker-guide.mjs   (rewrites the chart inside the guide)
import fs from 'node:fs';
import { generate, iso } from '../../src/lib/everyday/runplan.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/running-plan-maker.md', import.meta.url);
// Worked example: half marathon on Sunday 25 April 2027, 12 weeks, 4 runs a week, longest run now 10 km.
const { plan } = generate({ goal: 'half', mode: 'race', date: '2027-04-25', weeks: 12, runs: 4, longDay: 6, currentKm: 10 });
const wk = plan.weeks.map((w) => ({ n: w.n, monday: iso(w.monday), km: w.km, long: w.sessions.find((s) => s.kind === 'long' || s.kind === 'race').km, note: w.note }));
console.log(JSON.stringify({ race: iso(plan.raceDate), warnings: plan.warnings, wk }));
const n = wk.map((w) => w.n);
const svg = chart({
  title: '12-week half marathon plan, from a 10 km long run', xLabel: 'Week', yLabel: 'Kilometres',
  series: [
    { name: 'Week total', kind: 'line', x: n, y: wk.map((w) => w.km) },
    { name: 'Long run (race in week 12)', kind: 'line', x: n, y: wk.map((w) => +w.long.toFixed(1)) },
    { name: '+10% every week', kind: 'line', x: n, y: n.map((i) => +(wk[0].km * 1.1 ** (i - 1)).toFixed(1)), dash: '5 4' },
  ],
  xTicks: n, xDomain: [1, 12], yDomain: [0, 80],
  desc: `Weekly distance rises from ${wk[0].km} km to ${Math.max(...wk.map((w) => w.km))} km, dips in weeks 4 and 8, and falls in the two taper weeks; ten percent more every week would reach ${(wk[0].km * 1.1 ** 9).toFixed(0)} km by week 10.`, height: 290,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'build', figure(svg, 'Weekly distance and long run in the plan the Running plan maker writes for a half marathon on 25 April 2027 (12 weeks, 4 runs a week, longest run now 10 km), against a steady 10% rise each week. Worked out with the tool\'s own generate().'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (svg.length / 1024).toFixed(1) + ' KB');
