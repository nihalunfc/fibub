// Figure for src/blog/guides/schengen-calculator.md, from src/lib/everyday/schengen-calculator.ts.
// Run: node --experimental-transform-types scripts/blog-figures/schengen-calculator-guide.mjs
import fs from 'node:fs';
import { toDay, presence, usedOn, analyse, toIso } from '../../src/lib/everyday/schengen-calculator.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/schengen-calculator.md', import.meta.url);
const T = (a, b) => ({ entry: toDay(a), exit: toDay(b) });
const trips = [T('2026-09-01', '2026-10-15'), T('2026-11-10', '2026-11-29')];
const plan = [...trips, T('2026-12-08', '2027-01-01')];
const d0 = toDay('2026-09-01'), d1 = toDay('2027-03-15');
const X = [], A = [], B = [];
const sa = presence(trips), sb = presence(plan);
for (let d = d0; d <= d1; d += 2) { X.push(d - d0); A.push(usedOn(sa, d)); B.push(usedOn(sb, d)); }
const r = analyse(trips, toDay('2026-12-08'), toDay('2026-12-08'), 30);
console.log(r.used, r.stay, toIso(r.latestExit), toIso(r.earliest), Math.max(...B));
const fig = chart({
  title: 'Days used in the rolling 180 days', xLabel: 'Days since 1 Sep 2026', yLabel: 'Days used',
  series: [{ name: 'Two trips only', kind: 'line', x: X, y: A }, { name: 'Plus a 25-day stay from 8 Dec', kind: 'line', x: X, y: B }],
  xDomain: [0, d1 - d0], yDomain: [0, 100], hlines: [{ y: 90, text: 'limit: 90' }], height: 280,
  desc: `With trips of 45 and 20 days the count peaks at ${Math.max(...A)}. Adding a 25-day stay from 8 December brings it to exactly ${Math.max(...B)} on 1 January, then it falls as September drops out.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'window', figure(fig, 'From usedOn() in the Schengen calculator. The count is the days spent in the 180 days ending on each date. The 25-day stay reaches 90 on 1 January and no further, which is the latest legal exit the tool gives.'));
fs.writeFileSync(ART, md); console.log('chart KB', (fig.length / 1024).toFixed(1));
