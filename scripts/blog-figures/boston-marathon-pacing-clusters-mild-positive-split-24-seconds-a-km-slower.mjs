// Figures for src/blog/discoveries/boston-marathon-pacing-clusters-mild-positive-split-24-seconds-a-km-slower.md, made with
// the Pace band's own maths (splits and fmt in src/lib/everyday/pace-band.ts, which uses cumTime from body.ts).
// Run: node scripts/blog-figures/boston-marathon-pacing-clusters-mild-positive-split-24-seconds-a-km-slower.mjs
import fs from 'node:fs';
import { chart, figure, inject } from './svg.mjs';
import { splits, fmt } from '../../src/lib/everyday/pace-band.ts';
import { cumTime } from '../../src/lib/everyday/body.ts';
const ART = new URL('../../src/blog/discoveries/boston-marathon-pacing-clusters-mild-positive-split-24-seconds-a-km-slower.md', import.meta.url);

// Paper: Dong Q, Li Z (2026), PLOS ONE, doi:10.1371/journal.pone.0352808 (CC BY 4.0). 78,912 Boston Marathon finishers
// 2015-2017, four K-means pacing clusters. From the running text: cluster sizes; even-pacing mean finish 216.9 min; the
// other clusters 17.4 (mild), 59.5 (strong) and 39.7 (variable) min slower; second half longer than the first by 16.7 min
// (mild) and 27.0 min (strong); R_half < 0.95 positive split, > 1.05 negative; "hit the wall" if the pace from 35 km to
// the finish is more than 20 % slower than the mean pace over the first 35 km; 11,973 walls (15.2 %), 0.2 % of even
// pacers and 85.4 % of variable pacers.
const D = 42.195, H = D / 2;
const G = [
  { k: 'Even pacing', n: 37827, T: 216.9, gap: null, pct: 47.9 },
  { k: 'Mild positive split', n: 25135, T: 216.9 + 17.4, gap: 16.7, pct: 31.9 },
  { k: 'Strong positive split', n: 9600, T: 216.9 + 59.5, gap: 27.0, pct: 12.2 },
  { k: 'Variable pacing', n: 6350, T: 216.9 + 39.7, gap: null, pct: 8.0 },
];
const N = G.reduce((s, g) => s + g.n, 0);
console.log('sum of clusters', N, '(paper 78,912)'); for (const g of G) console.log(g.k, 'share', (100 * g.n / N).toFixed(2), '% (paper', g.pct, ')');
console.log('weighted mean finish of all runners', (G.reduce((s, g) => s + g.n * g.T, 0) / N).toFixed(2), 'min =', fmt(60 * G.reduce((s, g) => s + g.n * g.T, 0) / N));

// Each cluster's mean runner as a two-pace race: halves H1 = (T - gap)/2 and H2 = (T + gap)/2. In the Pace band a
// difference between halves is a shift of gap / distance seconds per km (each half moves by gap/2 over D/2 km).
const wallRatio = (r) => (35 * r) / (H + (35 - H) * r); // pace 35 km-finish over mean pace 0-35 km, for a two-pace race with p2/p1 = r
for (const g of G) {
  const p = (60 * g.T) / D;
  if (g.gap == null) { console.log(g.k, 'finish', fmt(60 * g.T), 'mean pace', fmt(p), 'per km'); continue; }
  const h1 = (g.T - g.gap) / 2, h2 = (g.T + g.gap) / 2, sh = (60 * g.gap) / D, r = (p + sh) / (p - sh);
  const sp = splits(D, 60 * g.T, 'neg', sh);
  Object.assign(g, { h1, h2, sh, p, R: h1 / h2, r, wall: wallRatio(r), sp });
  console.log(g.k, 'finish', fmt(60 * g.T), 'halves', fmt(60 * h1), fmt(60 * h2), 'R_half', (h1 / h2).toFixed(4), 'shift', sh.toFixed(2), 's/km; paces', fmt(p - sh), 'then', fmt(p + sh), `(${(100 * (r - 1)).toFixed(1)} % slower); wall ratio ${wallRatio(r).toFixed(4)}`);
  console.log('   tool (negative split, the mirror image):', sp.length, 'rows; km 1 split', fmt(sp[0].split), '; km 21', fmt(sp[20].total), '; km 22 split', fmt(sp[21].split), '; finish', fmt(sp[sp.length - 1].total));
}
// How big a gap the paper's own thresholds mean at the even pacers' 3:36:54.
for (const R0 of [0.98, 0.95]) { const h2 = 216.9 / (1 + R0); console.log('R_half', R0, 'at 216.9 min: second half longer by', (2 * h2 - 216.9).toFixed(2), 'min =', ((60 * (2 * h2 - 216.9)) / D).toFixed(2), 's/km shift'); }
// The halves alone cannot make a wall: solve wallRatio(r) = 1.2.
const rWall = (1.2 * H) / (35 - 1.2 * (35 - H));
console.log('two-pace race hits the 20 % wall at p2/p1 =', rWall.toFixed(4), '-> R_half', (1 / rWall).toFixed(4));
// The wall counts by cluster.
const vW = 0.854 * 6350, eW = 0.002 * 37827, rest = 11973 - vW - eW;
console.log('walls: variable', vW.toFixed(0), 'even', eW.toFixed(0), 'left for mild+strong', rest.toFixed(0), `= ${(100 * rest / (25135 + 9600)).toFixed(1)} % of them; if all were strong-split runners ${(100 * rest / 9600).toFixed(1)} % of that cluster; overall ${(100 * 11973 / N).toFixed(2)} %`);

// Figure 1: per-km pace of each cluster's mean runner, from cumTime (the Pace band's own split maths) with the shift
// signed the other way (slow half second), against the even pacers.
const km = Array.from({ length: 43 }, (_, i) => Math.min(i + 1, D));
const paceAt = (g, sign) => km.map((x, i) => { const a = i === 0 ? 0 : km[i - 1]; const s = (g.gap == null ? 0 : sign * -g.sh); return +((cumTime(x, D, (60 * g.T) / D, s) - cumTime(a, D, (60 * g.T) / D, s)) / (x - a) / 60).toFixed(4); });
const xs = km.flatMap((x, i) => [i === 0 ? 0 : km[i - 1], x]);
const st = (ys) => ys.flatMap((y) => [y, y]);
const fig1 = chart({
  title: 'Pace of each cluster\'s mean runner, two halves at even effort',
  xLabel: 'Distance (km)', yLabel: 'Pace (minutes per km)',
  series: [
    { name: 'Even, 3:36:54', kind: 'line', x: xs, y: st(paceAt(G[0], 1)) },
    { name: 'Mild positive, 3:54:18', kind: 'line', x: xs, y: st(paceAt(G[1], 1)), dash: '6 4' },
    { name: 'Strong positive, 4:36:24', kind: 'line', x: xs, y: st(paceAt(G[2], 1)), colour: 'var(--ink)' },
  ],
  xDomain: [0, D], yDomain: [4.5, 7.5], xTicks: [0, 5, 10, 15, 20, 25, 30, 35, 40], yTicks: [4.5, 5, 5.5, 6, 6.5, 7, 7.5],
  yFmt: (v) => fmt(v * 60), vlines: [{ x: H, text: 'halfway' }, { x: 35, text: '35 km' }],
  desc: 'Per-km pace from the Pace band maths. Even pacers hold 5:08 per km. The mild positive-split cluster runs 5:09 then 5:57 per km, the strong cluster 5:55 then 7:11.',
});
// Figure 2: the wall ratio a two-pace race produces, against R_half, with the paper's thresholds and the clusters.
const Rs = Array.from({ length: 61 }, (_, i) => 0.65 + i * 0.006);
const fig2 = chart({
  title: 'Can a slower second half alone make a wall?',
  xLabel: 'R_half, first-half time ÷ second-half time', yLabel: 'Pace after 35 km ÷ mean pace to 35 km',
  series: [
    { name: 'Two-pace race', kind: 'line', x: Rs, y: Rs.map((R) => +wallRatio(1 / R).toFixed(4)) },
    { name: 'Cluster means', kind: 'dots', x: [G[1].R, G[2].R], y: [G[1].wall, G[2].wall].map((v) => +v.toFixed(4)), size: 4, colour: 'var(--ink)', noLegend: true },
  ],
  xDomain: [0.65, 1.01], yDomain: [0.95, 1.4], xTicks: [0.65, 0.7, 0.75, 0.8, 0.85, 0.9, 0.95, 1], yTicks: [1, 1.1, 1.2, 1.3, 1.4],
  hlines: [{ y: 1.2, text: 'paper\'s wall line, 20 % slower' }], vlines: [{ x: 0.95, text: 'positive split below 0.95', left: true, dy: 150 }, { x: 1 / rWall, text: 'R 0.72', dy: 0 }],
  desc: 'For a race run as two even halves, the pace after 35 km is 8.7 % above the mean to 35 km at the mild cluster\'s R_half of 0.867 and 12.0 % at the strong cluster\'s 0.822. The 20 % wall line needs R_half below 0.72.',
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'pace', figure(fig1, 'Figure 1. Per-km pace of the mean runner in three of the paper\'s clusters, each half run at an even pace (our assumption), from the Pace band\'s own split maths with the slow half second. Finish times and half gaps are the paper\'s.'));
md = inject(md, 'wall', figure(fig2, 'Figure 2. For a race run as two even halves, how much slower the last 7.195 km is than the mean pace to 35 km, against R_half. Dots: the mild (0.867) and strong (0.822) clusters\' mean runners. Only R_half below 0.72 crosses the paper\'s 20 % wall line.'));
fs.writeFileSync(ART, md);
