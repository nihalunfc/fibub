// Figures for src/blog/discoveries/jordan-infant-growth-charts-0-2-years-shorter-than-who-z-score-check.md, made with
// the Baby growth tool's own code (src/lib/everyday/growth.ts: lms, zScore, with the WHO LMS tables in whogrowth.ts).
// Run: node scripts/blog-figures/jordan-infant-growth-charts-0-2-years-shorter-than-who-z-score-check.mjs
import fs from 'node:fs';
import { register } from 'node:module';
// growth.ts imports its table without the .ts ending (as Astro allows); add it so plain Node can load it.
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s, c, next) { try { return await next(s, c); } catch (e) { if (/^\\.{1,2}\\//.test(s) && !/\\.\\w+$/.test(s)) return next(s + '.ts', c); throw e; } }`));
const { lms, zScore } = await import('../../src/lib/everyday/growth.ts');
const { chart, figure, inject } = await import('./svg.mjs');
const ART = new URL('../../src/blog/discoveries/jordan-infant-growth-charts-0-2-years-shorter-than-who-z-score-check.md', import.meta.url);

// Paper: Al-Qerem et al. (2025), Front. Pediatr. 13: 1547581, doi:10.3389/fped.2025.1547581 (CC BY 4.0), Table 1:
// age band in days, then mean length (cm) and mean weight (kg) for boys, then for girls; and n for boys and girls.
const T = [
  [0, 44, 51.7, 3.94, 50.9, 3.7, 17577, 16563], [45, 89, 58.2, 5.63, 57.0, 5.2, 17533, 16780], [90, 134, 62.2, 6.66, 60.7, 6.1, 21357, 20185],
  [135, 179, 65.1, 7.4, 63.5, 6.8, 13016, 12572], [180, 224, 67.8, 8.09, 66.0, 7.5, 5158, 4964], [225, 269, 70.0, 8.68, 68.2, 8.0, 2112, 2128],
  [270, 314, 72.4, 9.36, 70.9, 8.7, 18138, 17638], [315, 359, 73.7, 9.6, 72.3, 9.0, 3255, 3379], [360, 404, 76.0, 10.2, 74.6, 9.6, 15781, 15346],
  [405, 449, 77.3, 10.5, 76.0, 9.9, 2112, 2197], [450, 494, 78.7, 10.7, 77.3, 10.1, 680, 600], [495, 539, 81.1, 11.3, 79.8, 10.6, 562, 578],
  [540, 584, 82.2, 11.6, 80.9, 11.0, 9893, 9653], [585, 629, 83.1, 11.8, 82.1, 11.3, 3313, 3288], [630, 674, 84.0, 12.0, 83.0, 11.5, 1253, 1065],
  [675, 719, 85.2, 12.3, 84.1, 11.7, 551, 568],
];
const TOP = [132, 100]; // the open-ended band of 720 days or more (n only; it lies past the WHO 24-month table)
const DPM = 30.4375; // days per month (the WHO tables' own month)
const z = (ind, sex, x, days) => zScore(x, lms(ind, sex, Math.min(24, days / DPM)));
const rows = T.map(([a, b, lb, wb, lg, wg]) => {
  const mid = (a + b) / 2;
  const r = { a, b, m: mid / DPM, lb, lg, wb, wg,
    zlb: z('lfa', 'b', lb, mid), zlg: z('lfa', 'g', lg, mid), zwb: z('wfa', 'b', wb, mid), zwg: z('wfa', 'g', wg, mid),
    cmb: lb - lms('lfa', 'b', mid / DPM)[1], cmg: lg - lms('lfa', 'g', mid / DPM)[1] };
  // Sensitivity: the same comparison if every child in the band were at its first or its last day.
  r.gap = [a, mid, b].map((d) => z('lfa', 'g', lg, d) - z('lfa', 'b', lb, d));
  return r;
});
const f = (v, d = 2) => (v >= 0 ? '+' : '−') + Math.abs(v).toFixed(d);
for (const r of rows) console.log(`${r.a}-${r.b} d (${r.m.toFixed(2)} mo): length z boys ${f(r.zlb)} girls ${f(r.zlg)} | cm vs WHO median boys ${f(r.cmb, 1)} girls ${f(r.cmg, 1)} | weight z boys ${f(r.zwb)} girls ${f(r.zwg)} | girls-minus-boys z at start/mid/end ${r.gap.map((g) => f(g)).join(' ')}`);
const mean = (k) => rows.reduce((s, r) => s + r[k], 0) / rows.length;
console.log('mean length z boys', mean('zlb').toFixed(3), 'girls', mean('zlg').toFixed(3), '| mean cm boys', mean('cmb').toFixed(2), 'girls', mean('cmg').toFixed(2));
console.log('bands where boys are further below than girls (mid, start, end):', rows.filter((r) => r.gap[1] > 0).length, rows.filter((r) => r.gap[0] > 0).length, rows.filter((r) => r.gap[2] > 0).length, 'of', rows.length);
console.log('smallest gap anywhere', Math.min(...rows.flatMap((r) => r.gap)).toFixed(3), 'largest', Math.max(...rows.flatMap((r) => r.gap)).toFixed(3));
console.log('first band with weight z > 0: boys', rows.find((r) => r.zwb > 0).a, 'girls', rows.find((r) => r.zwg > 0).a);
const nb = T.reduce((s, r) => s + r[6], 0) + TOP[0], ng = T.reduce((s, r) => s + r[7], 0) + TOP[1];
console.log('n boys', nb, 'girls', ng, 'all', nb + ng);
// Weight-for-length medians the paper quotes against the WHO table.
for (const [s, L] of [['b', 45], ['b', 95], ['g', 45], ['g', 60], ['g', 65], ['b', 65]]) console.log('WHO wfl median', s, L, 'cm', lms('wfl', s, L)[1].toFixed(3));
console.log('z of a boy of 45 cm at 3.8 kg', zScore(3.8, lms('wfl', 'b', 45)).toFixed(2), '| 2.8 kg', zScore(2.8, lms('wfl', 'b', 45)).toFixed(2), '| girl 45 cm 2.72 kg', zScore(2.72, lms('wfl', 'g', 45)).toFixed(2));
// Check-it-yourself inputs: 12 months, girls 74.6 cm 9.6 kg and boys 76.0 cm 10.2 kg.
for (const [s, l, w] of [['g', 74.6, 9.6], ['b', 76.0, 10.2]]) console.log('12 mo', s, 'length z', zScore(l, lms('lfa', s, 12)).toFixed(2), 'median', lms('lfa', s, 12)[1].toFixed(1), 'weight z', zScore(w, lms('wfa', s, 12)).toFixed(2), 'median', lms('wfa', s, 12)[1].toFixed(2));

const xs = rows.map((r) => +r.m.toFixed(2));
const fig1 = chart({
  title: 'Jordanian mean length against the WHO standard',
  xLabel: 'Age (months, middle of each band)', yLabel: 'Length-for-age z-score',
  series: [
    { name: 'Boys', kind: 'line', x: xs, y: rows.map((r) => +r.zlb.toFixed(3)) },
    { name: 'Boys', kind: 'dots', x: xs, y: rows.map((r) => +r.zlb.toFixed(3)), noLegend: true, colour: 'var(--c-blog)' },
    { name: 'Girls', kind: 'line', x: xs, y: rows.map((r) => +r.zlg.toFixed(3)), dash: '6 4' },
    { name: 'Girls', kind: 'dots', x: xs, y: rows.map((r) => +r.zlg.toFixed(3)), noLegend: true, colour: 'var(--c-tools)' },
  ],
  xDomain: [0, 24], yDomain: [-1, 0.2], xTicks: [0, 3, 6, 9, 12, 15, 18, 21, 24], yTicks: [-1, -0.8, -0.6, -0.4, -0.2, 0],
  hlines: [{ y: 0, text: 'WHO median' }],
  desc: 'Length-for-age z-scores of the Jordanian mean lengths in Table 1, boys and girls, from 0 to 24 months. Both lie below zero in every band, and the boys lie lower than the girls in every band.',
});
const fig2 = chart({
  title: 'Jordanian mean weight against the WHO standard',
  xLabel: 'Age (months, middle of each band)', yLabel: 'Weight-for-age z-score',
  series: [
    { name: 'Boys', kind: 'line', x: xs, y: rows.map((r) => +r.zwb.toFixed(3)) },
    { name: 'Girls', kind: 'line', x: xs, y: rows.map((r) => +r.zwg.toFixed(3)), dash: '6 4' },
  ],
  xDomain: [0, 24], yDomain: [-0.6, 0.6], xTicks: [0, 3, 6, 9, 12, 15, 18, 21, 24], yTicks: [-0.6, -0.4, -0.2, 0, 0.2, 0.4, 0.6],
  hlines: [{ y: 0, text: 'WHO median' }], vlines: [{ x: 7, text: '7 months' }],
  desc: 'Weight-for-age z-scores of the Jordanian mean weights, boys and girls. Both are below zero until about 7 months and above zero after.',
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'length', figure(fig1, 'Figure 1. Each Jordanian age band\'s mean length from Table 1, turned into a WHO length-for-age z-score with the Baby growth tool\'s maths at the middle of the band. Below zero means shorter than the WHO median. A recomputation from the paper\'s table, not its fitted centile curves.'));
md = inject(md, 'weight', figure(fig2, 'Figure 2. The same for mean weight. The z-scores cross zero between the 6.6-month and 8.1-month bands, which matches the paper\'s "heavier from about 7 months".'));
fs.writeFileSync(ART, md);
