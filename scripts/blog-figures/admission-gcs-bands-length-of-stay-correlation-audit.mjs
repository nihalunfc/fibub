// Figures for src/blog/discoveries/admission-gcs-bands-length-of-stay-correlation-audit.md, made with the maths of
// the APGAR and GCS tool (src/lib/sci/clinscores.ts: gcs(), its totals and its bands) plus the normal distribution
// from src/lib/sci/stats.ts for the Fisher-z intervals.
// Run: node scripts/blog-figures/admission-gcs-bands-length-of-stay-correlation-audit.mjs
import fs from 'node:fs';
import { gcs } from '../../src/lib/sci/clinscores.ts';
import { normCdf, normInv } from '../../src/lib/sci/stats.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/admission-gcs-bands-length-of-stay-correlation-audit.md', import.meta.url);

// ---------------------------------------------------------------------------
// 1. Every Glasgow Coma Scale combination, through the tool.
const count = Array(16).fill(0), band = { severe: 0, moderate: 0, mild: 0 }, bandOfTotal = {};
for (let e = 1; e <= 4; e++) for (let v = 1; v <= 5; v++) for (let m = 1; m <= 6; m++) {
  const r = gcs(e, v, m);
  count[r.total]++; band[r.band]++; bandOfTotal[r.total] = r.band;
}
const TOTALS = Array.from({ length: 13 }, (_, i) => i + 3);
console.log('--- the 120 combinations ---');
console.log('combinations per total 3..15:', TOTALS.map((t) => count[t]).join(', '));
console.log('band sizes (combinations): severe', band.severe, 'moderate', band.moderate, 'mild', band.mild);
console.log('mild band is', (100 * band.mild / 120).toFixed(1), '% of the combinations');
console.log('totals in each band:', TOTALS.filter((t) => bandOfTotal[t] === 'mild').join(','), '| ',
  TOTALS.filter((t) => bandOfTotal[t] === 'moderate').join(','), '| ', TOTALS.filter((t) => bandOfTotal[t] === 'severe').join(','));

// ---------------------------------------------------------------------------
// 2. Recovering the cohort's total GCS points. The paper reports n = 119 and a mean of 14.09.
const N = 119, MEAN_TXT = 14.09, MILD_N = 106, LOW_N = N - MILD_N;
const sums = [];
for (let s = 3 * N; s <= 15 * N; s++) if (Math.abs(Math.round((s / N) * 100) / 100 - MEAN_TXT) < 1e-9) sums.push(s);
console.log('\n--- recovering the total ---');
console.log('integer totals whose mean rounds to', MEAN_TXT, ':', sums.join(', '));
const SUM = sums[0];
console.log('so the 119 admission scores add to exactly', SUM, '(mean', (SUM / N).toFixed(4) + ')');

// With 106 patients scoring 13 to 15 and 13 scoring 3 to 12, the 13 must total at least:
const lowMin = Math.max(3 * LOW_N, SUM - 15 * MILD_N), lowMax = Math.min(12 * LOW_N, SUM - 13 * MILD_N);
console.log(`the ${LOW_N} non-mild scores must total between ${lowMin} and ${lowMax} (mean ${(lowMin / LOW_N).toFixed(2)} to ${(lowMax / LOW_N).toFixed(2)})`);
console.log(`so the ${MILD_N} mild scores total between ${SUM - lowMax} and ${SUM - lowMin}, a mean of ${((SUM - lowMax) / MILD_N).toFixed(3)} to ${((SUM - lowMin) / MILD_N).toFixed(3)}`);
// Of the mild patients, how many must have scored a full 15?
const min15 = (mildSum) => Math.max(0, mildSum - 14 * MILD_N);
console.log(`at least ${min15(SUM - lowMax)} of the ${MILD_N} mild patients must have scored a full 15 (worst case ${min15(SUM - lowMin)})`);

// ---------------------------------------------------------------------------
// 3. How little the score can vary. Mean is fixed, so the SD depends only on the sum of squares.
const minSq = (n, S, lo, hi) => { const q = Math.floor(S / n), r = S - q * n; return r * (q + 1) ** 2 + (n - r) * q ** 2; };
const maxSq = (n, S, lo, hi) => { const k = Math.floor((S - n * lo) / (hi - lo)), rem = S - n * lo - k * (hi - lo);
  return k * hi ** 2 + (k < n ? (lo + rem) ** 2 + (n - k - 1) * lo ** 2 : 0); };
const sdOf = (sq) => Math.sqrt((sq - SUM ** 2 / N) / (N - 1));
const LOWS = [];
for (let s = lowMin; s <= lowMax; s++) LOWS.push(s);
const sdLo = LOWS.map((s) => sdOf(minSq(LOW_N, s, 3, 12) + minSq(MILD_N, SUM - s, 13, 15)));
const sdHi = LOWS.map((s) => sdOf(maxSq(LOW_N, s, 3, 12) + maxSq(MILD_N, SUM - s, 13, 15)));
console.log('\n--- how much the score can vary ---');
console.log('smallest possible SD across all consistent cohorts:', Math.min(...sdLo).toFixed(3));
console.log('largest possible SD across all consistent cohorts:', Math.max(...sdHi).toFixed(3));
console.log('SD when the 13 non-mild scores total', lowMin, ':', sdLo[0].toFixed(3), 'to', sdHi[0].toFixed(3));

// ---------------------------------------------------------------------------
// 4. The Spearman intervals, by Fisher's z on n - 3 degrees of freedom.
const z95 = normInv(0.975);
const fisher = (rho, n) => {
  const zr = Math.atanh(rho), se = 1 / Math.sqrt(n - 3), zs = zr / se;
  return { ci: [Math.tanh(zr - z95 * se), Math.tanh(zr + z95 * se)], z: zs, p: 2 * (1 - normCdf(Math.abs(zs))) };
};
console.log('\n--- the reported correlations ---');
for (const [lab, rho, n, printed] of [
  ['GCS vs age, whole cohort', -0.175, 119, '-0.344 to 0.004'],
  ['GCS vs length of stay, whole cohort', -0.229, 119, '-0.392 to -0.051'],
  ['GCS vs age, mild subgroup', -0.159, 106, '-0.340 to 0.032'],
  ['GCS vs length of stay, mild subgroup', -0.313, 106, '-0.475 to -0.130'],
]) {
  const f = fisher(rho, n);
  console.log(`  ${lab.padEnd(38)} rho ${rho}  n ${n}  CI ${f.ci[0].toFixed(3)} to ${f.ci[1].toFixed(3)}  (paper ${printed})  z ${f.z.toFixed(4)}  p ${f.p.toFixed(4)}`);
}

// ---------------------------------------------------------------------------
const fig1 = chart({
  title: 'The 120 Glasgow Coma Scale combinations, by total',
  xLabel: 'GCS total (eyes + verbal + motor)',
  yLabel: 'Number of E/V/M combinations',
  width: 560, height: 300,
  desc: 'How many of the 120 possible eye, verbal and motor combinations give each Glasgow Coma Scale total. The count peaks at 18 combinations for a total of 10 and falls to one at each end. The mild band, totals 13 to 15, holds only 10 of the 120 combinations.',
  xDomain: [2.5, 15.5], xTicks: TOTALS,
  yDomain: [0, 19],
  bands: [{ x0: 2.5, x1: 8.5, text: 'severe 3 to 8' }, { x0: 12.5, x1: 15.5, text: 'mild' }],
  series: [{ name: 'Combinations', x: TOTALS, y: TOTALS.map((t) => count[t]), kind: 'step' },
    { name: 'Combinations', x: TOTALS, y: TOTALS.map((t) => count[t]), kind: 'dots', size: 3, noLegend: true, colour: 'var(--c-blog)' }],
});

const fig2 = chart({
  title: 'What the published mean allows the scores to be',
  xLabel: 'Total GCS points of the 13 non-mild patients',
  yLabel: 'Possible standard deviation of the 119 scores',
  width: 560, height: 300,
  desc: 'The narrowest and widest standard deviation a cohort of 119 admission scores can have, given 106 patients in the mild band, 13 below it and a total of 1677 points. The spread never exceeds 2.96 points and can be as little as 0.86.',
  series: [
    { name: 'Widest possible spread', x: LOWS, y: sdHi, kind: 'line' },
    { name: 'Narrowest possible spread', x: LOWS, y: sdLo, kind: 'line' },
  ],
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'combos', figure(fig1, 'Figure 1. Every one of the 120 Glasgow Coma Scale combinations, grouped by its total, worked out with the tool’s own gcs() function. Ten combinations give a mild total, 59 a moderate one and 51 a severe one — the opposite shape to a head-injury ward, where most patients are mild.'));
md = inject(md, 'spread', figure(fig2, 'Figure 2. Standard deviation of the 119 admission scores, as narrow and as wide as the published mean of 14.09 and the mild-band count of 106 allow. The spread can never be more than 2.96 points, and nine patients in ten sit inside a three-point window whatever the real distribution.'));
fs.writeFileSync(ART, md);
console.log('\nfigure sizes (bytes):', fig1.length, fig2.length);
