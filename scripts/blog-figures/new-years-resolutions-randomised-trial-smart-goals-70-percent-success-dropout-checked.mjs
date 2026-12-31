// Figures for src/blog/discoveries/new-years-resolutions-randomised-trial-smart-goals-70-percent-success-dropout-checked.md,
// made with the maths of the Odds and risk ratio tool (src/lib/sci/oddsratio.ts), Hypothesis tests (hyptest.ts),
// Sample size (power.ts) and P-value adjuster (p-value-adjuster.ts).
// Run: node scripts/blog-figures/new-years-resolutions-randomised-trial-smart-goals-70-percent-success-dropout-checked.mjs
import fs from 'node:fs';
import { single } from '../../src/lib/sci/oddsratio.ts';
import { chiIndep } from '../../src/lib/sci/hyptest.ts';
import { powerProp, solveN } from '../../src/lib/sci/power.ts';
import { adjust } from '../../src/lib/sci/p-value-adjuster.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/new-years-resolutions-randomised-trial-smart-goals-70-percent-success-dropout-checked.md', import.meta.url);
// Oscarsson et al. (2026), PLOS One 21(12), e0356164. Order: control, support person, subgoals, SMART.
const KEPT = [74, 54, 66, 75];
const DEN = { answered: [128, 101, 117, 107], started: [154, 133, 140, 127], randomised: [164, 154, 159, 152] };
const sum = (a) => a.reduce((x, y) => x + y, 0);
const res = Object.fromEntries(Object.entries(DEN).map(([k, n]) => {
  const all = chiIndep(KEPT.map((s, i) => [s, n[i] - s]), false);
  const pairs = [1, 2, 3].map((i) => single(KEPT[i], n[i] - KEPT[i], KEPT[0], n[0] - KEPT[0]));
  return [k, { overall: (100 * sum(KEPT)) / sum(n), pct: KEPT.map((s, i) => (100 * s) / n[i]), chi2: all.chi2, p: all.p,
    or: pairs.map((r) => [r.or, ...r.orCI]), rd: pairs.map((r) => [r.rd, ...r.rdCI].map((x) => 100 * x)), pPairs: pairs.map((r) => r.chi.p), holm: adjust(pairs.map((r) => r.chi.p), 'holm') }];
}));
const n0 = DEN.randomised, lost = n0.map((n, i) => n - DEN.started[i]), miss = n0.map((n, i) => n - DEN.answered[i]);
let detect = 0.6; while (powerProp(117, 0.578, detect) < 0.8) detect += 0.0005;
console.log(JSON.stringify({
  ...res, lost, lostPct: lost.map((x, i) => (100 * x) / n0[i]), lostTest: chiIndep(lost.map((x, i) => [x, n0[i] - x]), false).p,
  power: powerProp(117, 0.578, 0.701), n80: solveN((n) => powerProp(n, 0.578, 0.701), 0.8, 1), detect,
  n80all: solveN((n) => powerProp(n, 0.451, 0.493), 0.8, 1),
  bounds: [KEPT[3] / n0[3] - (KEPT[0] + miss[0]) / n0[0], (KEPT[3] + miss[3]) / n0[3] - KEPT[0] / n0[0]].map((x) => 100 * x),
  slopes: [[73.2, 55.1], [72.3, 54.3], [74.9, 56.3], [72.3, 60.7]].map(([a, b]) => (b - a) / 11),
}, (k, v) => (typeof v === 'number' ? +v.toPrecision(4) : v), 1));

const labels = ['', 'Answered at 12 months', 'Filled in first form', 'Everyone randomised'];
const keys = ['answered', 'started', 'randomised'];
const fig1 = chart({
  title: 'SMART group minus control, three ways of counting', xLabel: 'Who is counted', yLabel: 'Gap (percentage points)',
  series: [{ name: 'gap', kind: 'dots', size: 5, x: [1, 2, 3], y: keys.map((k) => +res[k].rd[2][0].toFixed(2)), errors: keys.map((k) => +((res[k].rd[2][2] - res[k].rd[2][1]) / 2).toFixed(2)) }],
  xDomain: [0.4, 3.6], yDomain: [-10, 30], xTicks: [1, 2, 3], xFmt: (v) => labels[v], hlines: [{ y: 0, text: 'no difference' }],
  desc: 'The SMART group leads the control group by 12.3 points among people who answered at 12 months, by 11.0 among people who filled in the first form and by 4.2 among everyone randomised. The 95 percent intervals are 0.1 to 24.5, minus 0.6 to 22.6 and minus 6.8 to 15.2.', height: 300,
});
const ns = Array.from({ length: 60 }, (_, i) => 10 + i * 10);
const fig2 = chart({
  title: 'Chance of detecting a rise from 57.8 %', xLabel: 'People in each group', yLabel: 'Power (%)',
  series: [[0.751, 'to 75.1 %'], [0.701, 'to 70.1 %'], [0.65, 'to 65 %']].map(([p, name], i) => ({ name, x: ns, y: ns.map((n) => +(100 * powerProp(n, 0.578, p)).toFixed(1)), dash: [undefined, '7 4', '2 3'][i] })),
  xDomain: [0, 600], yDomain: [0, 100], hlines: [{ y: 80, text: '' }], vlines: [{ x: 117, text: 'about 117 here', dy: 200 }],
  desc: 'With about 117 people per group the power is 80 percent for a rise to 75.1 percent and 50 percent for a rise to 70.1 percent, which needs about 239 people per group.', height: 300,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'gap', figure(fig1, 'Figure 1. The same 75 and 74 successes, divided by three different group sizes. Bars are 95 % intervals from the Odds and risk ratio tool’s maths. People with no 12-month answer count as not keeping their resolution at the second and third points.'));
  md = inject(md, 'power', figure(fig2, 'Figure 2. Power of a two-group comparison at the 5 % level, from the Sample size tool’s maths. The dashed horizontal line is the usual 80 % target.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
