// Figures for src/blog/discoveries/six-film-box-office-one-correlation-survives-correction.md
// Inputs: Tables 2, 3, 4, 5, 6 and 7 of Ren, Y. (2026), SHS Web of Conferences 242, 04009,
// doi:10.1051/shsconf/202624204009 (CC BY 4.0), and the paper's statement of six films.
// Maths: src/lib/sci/p-value-adjuster.ts (P-value adjuster), src/lib/sci/correlation-matrix.ts
// (Correlation matrix: the two-sided t tail), src/lib/sci/descriptive-stats.ts (Descriptive
// statistics), src/lib/sci/stats.ts (the F tail and quantile behind Hypothesis tests).
import { readFileSync, writeFileSync } from 'node:fs';
import { chart, figure, inject } from './svg.mjs';
import { adjust, run } from '../../src/lib/sci/p-value-adjuster.ts';
import { pT } from '../../src/lib/sci/correlation-matrix.ts';
import { describe } from '../../src/lib/sci/descriptive-stats.ts';
import { fSf, fInv } from '../../src/lib/sci/stats.ts';

const file = new URL('../../src/blog/discoveries/six-film-box-office-one-correlation-survives-correction.md', import.meta.url);
let md = readFileSync(file, 'utf8');

const N = 6, K = 5, DF = N - 2;
const tOf = (r, n) => (r * Math.sqrt(n - 2)) / Math.sqrt(1 - r * r);
const pOf = (r, n) => pT(tOf(r, n), n - 2);

// ---- Table 3: the five correlations, with the p-values the paper does not print -----------
const CORR = [
  ['Screening share', 0.92, 'P<0.01'],
  ['Promotion investment', 0.86, 'P<0.05'],
  ['Director influence index', 0.78, 'P<0.05'],
  ['Lead-actor popularity', 0.75, 'P<0.05'],
  ['Douban rating', 0.61, 'P>0.05'],
];
const ps = CORR.map(([, r]) => pOf(r, N));
console.log('--- Table 3 recomputed on six films (df = 4) ---');
CORR.forEach(([lab, r, said], i) => console.log(`${lab.padEnd(26)} r = ${r}  t = ${tOf(r, N).toFixed(4)}  p = ${ps[i].toFixed(5)}  paper says ${said}  ${(ps[i] < 0.05) === said.startsWith('P<') ? 'agrees' : 'DISAGREES'}`));
const critR = (n, alpha = 0.05) => { let lo = 0, hi = 0.999999; for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (pOf(m, n) > alpha) lo = m; else hi = m; } return (lo + hi) / 2; };
console.log(`critical |r| at alpha = 0.05: n = 6 -> ${critR(6).toFixed(4)}, n = 14 -> ${critR(14).toFixed(4)}, n = 20 -> ${critR(20).toFixed(4)}`);

const METHODS = [['bonferroni', 'Bonferroni'], ['holm', 'Holm'], ['sidak', 'Šidák'], ['bh', 'Benjamini–Hochberg'], ['by', 'Benjamini–Yekutieli']];
const adj = {};
console.log('\n--- after correcting for the five tests ---');
for (const [id, name] of METHODS) { adj[id] = adjust(ps, id); console.log(`${name.padEnd(22)} ${adj[id].map((v) => v.toFixed(4)).join('  ')}  -> ${adj[id].filter((v) => v < 0.05).length} of 5 below 0.05`); }
const storey = (() => { try { return run(ps.map((p, i) => ({ label: String(i), p, line: i })), 'storey', 0.05, 0.5); } catch (e) { return { err: e.message }; } })();
console.log("Storey's q-value:", storey.err ? 'refused — ' + storey.err : storey.rows.map((r) => r.adj.toFixed(4)).join('  '));

// ---- Table 7: the descriptive statistics recomputed from the actual box offices ------------
const actual = [402600, 454400, 577500, 352300, 159300, 503500];
const resid = [-2610.5, 2577.2, 3533.7, 2444.3, -2815.2, 1884.4];
const fitted = [405210.5, 451822.8, 573966.3, 349855.7, 162115.2, 501615.6];
const d = describe(actual);
console.log('\n--- Table 7 against Table 2 ---');
console.log(`n = ${d.n}, mean = ${d.mean.toFixed(2)} (Table 2 prints 408266.67), min = ${d.min} (159300), max = ${d.max} (577500), median = ${d.median}`);
console.log(`sample SD = ${d.sd.toFixed(2)}, population SD = ${(d.sd * Math.sqrt((N - 1) / N)).toFixed(2)}, Table 2 prints 147412.53`);
console.log(`residual = actual - fitted holds in ${actual.filter((y, i) => Math.abs(y - fitted[i] - resid[i]) < 0.051).length} of 6 rows`);
console.log(`residuals sum to ${resid.reduce((s, r) => s + r, 0).toFixed(1)}; ordinary least squares with an intercept forces exactly 0`);
const ybar = d.mean, ssTot = actual.reduce((s, y) => s + (y - ybar) ** 2, 0), ssRes = resid.reduce((s, r) => s + r * r, 0);
console.log(`SS total from Table 7 = ${ssTot.toExponential(4)}; SS residual = ${ssRes.toExponential(4)}; R2 = ${(1 - ssRes / ssTot).toFixed(6)} (Table 6 prints 0.89)`);

// ---- Tables 4 and 5: two one-way ANOVAs on the same six films -----------------------------
console.log('\n--- Tables 4 and 5 ---');
for (const [name, ssb, dfb, ssw, dfw, tot, printed] of [['Table 4 (schedule)', 4.52e10, 3, 3.52e9, 2, 4.87e10, 12.86], ['Table 5 (type)', 3.86e10, 4, 2.21e9, 1, 4.08e10, 8.72]]) {
  const msb = ssb / dfb, msw = ssw / dfw, F = msb / msw;
  console.log(`${name}: SS add up to ${(ssb + ssw).toExponential(4)} against a printed total ${tot.toExponential(2)}; MS = SS/df gives ${msb.toExponential(4)} and ${msw.toExponential(4)}`);
  console.log(`   F = MS/MS = ${F.toFixed(4)}, printed ${printed}; SS/SS = ${(ssb / ssw).toFixed(4)}; SS/(2.SS) = ${(ssb / (2 * ssw)).toFixed(4)}`);
  console.log(`   p for F = ${F.toFixed(3)} on (${dfb}, ${dfw}) df is ${fSf(F, dfb, dfw).toFixed(4)}; the 5 % critical F is ${fInv(0.95, dfb, dfw).toFixed(1)}; p for the printed F is ${fSf(printed, dfb, dfw).toFixed(4)}`);
}
console.log(`the two tables' own totals differ by ${((4.87e10 - 4.08e10) / 1e9).toFixed(1)} x 10^9, and Table 7's data give ${(ssTot / 1e9).toFixed(1)} x 10^9`);

// ---- Table 6: what sample size the fit statistics imply -----------------------------------
const R2 = 0.89, ADJ = 0.85;
const adjR2 = (n) => 1 - (1 - R2) * (n - 1) / (n - K - 1);
const Fof = (n) => (R2 / K) / ((1 - R2) / (n - K - 1));
const nFromAdj = ((1 - R2) - (1 - ADJ) * (K + 1)) / ((1 - R2) - (1 - ADJ));
console.log('\n--- Table 6 ---');
console.log(`at n = 6 with 5 predictors the residual degrees of freedom are ${N - K - 1}, so the fit is exact and adjusted R2 divides by zero`);
console.log(`adjusted R2 = ${ADJ} with R2 = ${R2} and 5 predictors needs n = ${nFromAdj.toFixed(2)}`);
console.log(`beta / SE against the printed t: ${[[-85620.34, 12560.12, -6.82], [3.52, 1.26, 2.79], [5.10, 1.53, 3.33], [4.81, 1.48, 3.25], [8.23, 2.11, 3.90], [12.51, 2.35, 5.32]].map(([b, se, t]) => (b / se).toFixed(2) + ' vs ' + t).join(', ')}`);

// ---- Figure 1: how big a correlation has to be on six points ------------------------------
const rs = []; for (let r = 0; r <= 0.995; r += 0.01) rs.push(r);
md = inject(md, 'critical', figure(chart({
  title: 'What a correlation has to reach to be significant',
  xLabel: 'Correlation coefficient r',
  yLabel: 'Two-sided p-value',
  series: [
    { name: 'n = 6 (this paper)', x: rs, y: rs.map((r) => pOf(r, 6)) },
    { name: 'n = 20', x: rs, y: rs.map((r) => pOf(r, 20)) },
    { name: "The paper's five", x: CORR.map(([, r]) => r), y: ps, kind: 'dots', size: 4.5, colour: 'var(--ink)' },
  ],
  yDomain: [0, 0.6], xDomain: [0, 1],
  hlines: [{ y: 0.05, text: 'p = 0.05' }],
  vlines: [{ x: critR(6), text: 'r = ' + critR(6).toFixed(3) }],
  desc: 'Two falling curves of p-value against correlation, one for six observations and one for twenty. The six-observation curve crosses p = 0.05 at r = 0.811. Four of the paper five correlations sit above that p threshold.',
}), `Figure 1. On six observations a correlation must reach |r| = ${critR(6).toFixed(4)} before its two-sided p-value falls below 0.05; on twenty observations ${critR(20).toFixed(4)} is enough. The dots are the paper's five correlations at their own six-film p-values. Only the strongest is below the line.`));

// ---- Figure 2: raw and adjusted p-values --------------------------------------------------
const xs = [1, 2, 3, 4, 5];
md = inject(md, 'adjusted', figure(chart({
  title: 'The five correlations before and after correction',
  xLabel: 'Correlation, strongest first',
  yLabel: 'p-value',
  xTicks: xs, xFmt: (v) => ['0.92', '0.86', '0.78', '0.75', '0.61'][v - 1] ?? '',
  series: [
    { name: 'Raw', x: xs, y: ps, kind: 'dots', size: 4.5 },
    { name: 'Holm', x: xs, y: adj.holm, kind: 'dots', size: 4.5 },
    { name: 'Benjamini–Hochberg', x: xs, y: adj.bh, kind: 'dots', size: 4.5 },
    { name: 'Bonferroni', x: xs, y: adj.bonferroni, kind: 'dots', size: 3, colour: 'var(--muted)' },
  ],
  xDomain: [0.6, 5.4], yDomain: [0, 1],
  hlines: [{ y: 0.05, text: '0.05' }],
  desc: 'Four sets of dots for the five correlations: raw p-values and three corrected versions. Only the strongest correlation stays below 0.05 after any correction; every other point rises well above the line.',
}), 'Figure 2. The same five correlations before and after correcting for the fact that five were tested. Only the strongest stays under 0.05, and it does so with almost nothing to spare: Bonferroni puts it at 0.0467.'));

// ---- Figure 3: the sample size the adjusted R-squared implies ------------------------------
const ns = []; for (let n = 7; n <= 40; n += 0.25) ns.push(n);
md = inject(md, 'adjr2', figure(chart({
  title: 'Adjusted R² against sample size, for R² = 0.89 and five predictors',
  xLabel: 'Observations (n)',
  yLabel: 'Adjusted R²',
  series: [{ name: 'Adjusted R²', x: ns, y: ns.map(adjR2) }],
  yDomain: [0, 1],
  hlines: [{ y: ADJ, text: 'printed 0.85' }],
  vlines: [{ x: nFromAdj, text: 'n = ' + nFromAdj.toFixed(2) }, { x: 6, text: 'six films', dy: 16 }],
  desc: 'A rising curve of adjusted R-squared against sample size for R-squared 0.89 and five predictors. It passes the printed 0.85 at just under twenty observations, and is undefined at six.',
}), `Figure 3. With R² = 0.89 and five predictors, the adjusted R² the paper prints is reached at n = ${nFromAdj.toFixed(2)}. At the six films the paper describes the residual degrees of freedom are zero, so the curve does not exist there at all and the unadjusted R² would be exactly 1.`));

writeFileSync(file, md);
console.log('\nfigures written');
