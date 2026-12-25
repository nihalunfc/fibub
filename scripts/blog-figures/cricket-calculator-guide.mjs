// Figures for src/blog/guides/cricket-calculator.md, made with the maths of the Cricket calculator
// (src/lib/sports/cricket-calculator.ts: oversToBalls, runRate, required, netRunRate).
// Run: node --experimental-transform-types scripts/blog-figures/cricket-calculator-guide.mjs
import fs from 'node:fs';
import { oversToBalls, runRate, required, netRunRate } from '../../src/lib/sports/cricket-calculator.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/cricket-calculator.md', import.meta.url);
const QUOTA = oversToBalls('20.0');
// Fig 1: a side bowled out for 120 in x overs. Its own run rate, against what net run rate counts.
const balls = []; for (let b = 60; b <= 119; b++) balls.push(b);
const own = balls.map((b) => +runRate(120, b).toFixed(2));
const counted = balls.map((b) => +netRunRate([{ runsFor: 120, ballsFaced: b, outFor: true, runsAgainst: 0, ballsBowled: 120, outAgainst: false }], QUOTA).forRate.toFixed(2));
// Fig 2: required run rate during a chase of 160 off 20 overs at 6 or 8 an over.
const overs = Array.from({ length: 20 }, (_, i) => i + 1);
const rrr = (perOver) => overs.map((o) => +required(160, perOver * o, o * 6, QUOTA).rrr.toFixed(2));
console.log(JSON.stringify({ own: [own[0], own[59 - 0]], counted: counted[0], rrr6: rrr(6).slice(0, 4), rrr8: rrr(8).slice(0, 4), at15: [rrr(6)[14], rrr(8)[14]] }));
const fig1 = chart({
  title: 'All out for 120: rate you scored vs rate counted', xLabel: 'Balls faced before being all out (of 120)', yLabel: 'Runs per over',
  series: [{ name: 'Actual run rate', kind: 'line', x: balls, y: own }, { name: 'Counted in net run rate', kind: 'line', x: balls, y: counted, dash: '5 3' }],
  xDomain: [60, 119], yDomain: [4, 13], height: 290,
  desc: 'Bowled out for 120 after 60 balls the real run rate is 12 an over, but net run rate counts the full 20 overs, so it stays 6.',
});
const fig2 = chart({
  title: 'Run rate needed to chase 160 in 20 overs', xLabel: 'Overs bowled', yLabel: 'Required runs per over',
  series: [{ name: 'Scoring 6 an over', kind: 'line', x: overs.slice(0, 19), y: rrr(6).slice(0, 19) }, { name: 'Scoring 8 an over', kind: 'line', x: overs.slice(0, 19), y: rrr(8).slice(0, 19) }],
  xDomain: [1, 19], yDomain: [0, 16], hlines: [{ y: 8, text: 'needed from the start: 8' }], height: 290,
  desc: 'Scoring 6 an over lets the required rate climb past 12 near the end; scoring 8 an over keeps it at 8 then falls.',
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'allout', figure(fig1, 'Figure 1. runRate() for a made-up innings of 120 all out, against netRunRate() with the all-out rule that charges the full 20 overs (120 balls). The two meet only when the side lasts the whole innings.'));
  md = inject(md, 'chase', figure(fig2, 'Figure 2. required() for a made-up chase of 160 in 20 overs, after each over, for a side scoring a steady 6 or 8 runs an over. Scoring 8 an over holds the requirement level; falling behind lets it grow quickly late on.'));
  fs.writeFileSync(ART, md); console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
