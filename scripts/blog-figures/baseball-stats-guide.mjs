// Figures for src/blog/guides/baseball-stats.md, made with the maths of the Baseball stats tool
// (src/lib/sports/baseball-stats.ts: ipToOuts, batting, pitching).
// Run: node --experimental-transform-types scripts/blog-figures/baseball-stats-guide.mjs
import fs from 'node:fs';
import { ipToOuts, batting, pitching } from '../../src/lib/sports/baseball-stats.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/baseball-stats.md', import.meta.url);
// Fig 1: 3 earned runs. ERA with innings read properly (6.2 = 6 2/3) against innings wrongly read as a decimal.
const ips = []; for (let w = 4; w <= 9; w++) for (const o of [0, 1, 2]) ips.push(`${w}.${o}`);
const good = ips.map((s) => +pitching(ipToOuts(s), 3, 0, 0, 0).era.toFixed(2));
const naive = ips.map((s) => +(3 * 9 / Number(s)).toFixed(2));
const xi = ips.map((_, i) => i);
const worst = Math.max(...ips.map((_, i) => Math.abs(good[i] - naive[i])));
// Fig 2: 420 at-bats, 45 walks, 3 hit by pitch, 4 sacrifice flies; hits go up as singles only.
const hs = []; for (let h = 80; h <= 180; h += 5) hs.push(h);
const bat = hs.map((h) => batting({ ab: 420, h, d: 0, t: 0, hr: 0, bb: 45, hbp: 3, sf: 4 }));
console.log(JSON.stringify({ worst: +worst.toFixed(2), at62: [good[ips.indexOf('6.2')], naive[ips.indexOf('6.2')]], at: [bat[0].avg, bat[0].obp, bat[0].slg] }));
const fig1 = chart({
  title: 'ERA for 3 earned runs, innings read two ways', xLabel: 'Innings pitched (4.0 to 9.2, in the order of outs)', yLabel: 'Earned run average',
  series: [{ name: 'Outs / 3 (correct)', kind: 'line', x: xi, y: good }, { name: 'Decimal (wrong)', kind: 'line', x: xi, y: naive, dash: '5 3' }],
  xDomain: [0, ips.length - 1], xTicks: [0, 3, 6, 9, 12, 15], xFmt: (t) => ips[t] ?? '', yDomain: [2, 7.5], height: 290,
  desc: `Reading 6.2 innings as 6.2 instead of 6 and 2/3 gives an ERA of ${naive[ips.indexOf('6.2')]} instead of ${good[ips.indexOf('6.2')]}; the wrong line is higher at every .1 and .2.`,
});
const fig2 = chart({
  title: 'Singles only: AVG, OBP and SLG as hits grow', xLabel: 'Hits in 420 at-bats', yLabel: 'Rate',
  series: [{ name: 'AVG', kind: 'line', x: hs, y: bat.map((b) => +b.avg.toFixed(3)) }, { name: 'OBP', kind: 'line', x: hs, y: bat.map((b) => +b.obp.toFixed(3)) }, { name: 'OPS', kind: 'line', x: hs, y: bat.map((b) => +b.ops.toFixed(3)), dash: '5 3' }],
  xDomain: [80, 180], yDomain: [0.15, 0.9], yFmt: (t) => t.toFixed(2), height: 290,
  desc: 'With walks and hit by pitch fixed, on-base percentage sits above batting average, and OPS adds slugging on top.',
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'innings', figure(fig1, 'Figure 1. pitching() with ipToOuts() for 3 earned runs and 4.0 to 9.2 innings, against the common slip of dividing by the decimal. The gap is at most ' + worst.toFixed(2) + ' runs per nine.'));
  md = inject(md, 'rates', figure(fig2, 'Figure 2. batting() for a made-up hitter whose hits are all singles, with 45 walks, 3 hit by pitch and 4 sacrifice flies fixed. OBP counts walks, so it is above AVG while AVG is low.'));
  fs.writeFileSync(ART, md); console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
