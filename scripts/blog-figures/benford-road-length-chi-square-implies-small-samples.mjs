// Figures for src/blog/discoveries/benford-road-length-chi-square-implies-small-samples.md, made with the
// maths of the Benford's law tool (src/lib/sci/benford-law.ts: benford1, expected, fit, chiSquareP,
// counts, lead and the MAD conformity bands).
// Run: node scripts/blog-figures/benford-road-length-chi-square-implies-small-samples.mjs
import fs from 'node:fs';
import { benford1, expected, fit, chiSquareP, lead, MAD_BANDS, CHI_CRIT } from '../../src/lib/sci/benford-law.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/benford-road-length-chi-square-implies-small-samples.md', import.meta.url);
const E = expected(1);

// ---- the paper: Ivanova, Feckova Skrabulakova, Jandera, Sarosiova and Skovranek (2025),
// ISPRS International Journal of Geo-Information 14(11), 450, doi:10.3390/ijgi14110450 (CC BY 4.0).
// The chi-square, p and Kolmogorov-Smirnov values it prints for named countries.
const ROWS = [
  { code: 'BEL', name: 'Belgium', chi2: 0.0449, D: 0.0074 },
  { code: 'POL', name: 'Poland', chi2: 0.0511, D: 0.0097 },
  { code: 'AUT', name: 'Austria', chi2: 0.0918, D: 0.0112 },
  { code: 'CYP', name: 'Cyprus', chi2: 0.0927, D: 0.0071 },
  { code: 'NLD', name: 'Netherlands', chi2: 0.0952, D: 0.0082 },
  { code: 'PRT', name: 'Portugal', chi2: 1.1101, D: 0.0319 },
  { code: 'MLT', name: 'Malta', chi2: 1.5100, D: 0.0333 },
];
const PAPER_T1 = [30.1, 17.6, 12.5, 9.7, 7.9, 6.7, 5.8, 5.1, 4.6];
const CRIT = CHI_CRIT[8][0];   // 15.507 at 5 % on 8 degrees of freedom

// ---- Control check: does the tool's log10(1 + 1/d) round to the paper's Table 1?
const toolPct = E.map((v) => 100 * v);
console.log('tool  :', toolPct.map((v) => v.toFixed(3)).join(' '));
console.log('paper :', PAPER_T1.join('    '));
console.log('rounds to the paper exactly:', toolPct.every((v, i) => Math.abs(Number(v.toFixed(1)) - PAPER_T1[i]) < 1e-9));
console.log('sum of the nine expected proportions:', E.reduce((a, b) => a + b, 0).toFixed(12));

// ---- Are the printed p-values the right p-values for the printed chi-squares?
for (const r of ROWS) console.log(`${r.name.padEnd(12)} chi2 ${r.chi2} -> p ${chiSquareP(r.chi2, 8).toFixed(4)}`);
console.log('paper states p from 0.9829 to 1.0000');

// ---- The bound. 2D <= sum|p - e| <= sqrt(chi2 on proportions), so chi2_prop >= 4 D^2
// and a count-based Pearson chi2 of X on n observations forces n <= X / (4 D^2).
for (const r of ROWS) { r.nMax = r.chi2 / (4 * r.D * r.D); r.nSig = CRIT / (r.chi2 / 100); r.madLo = (2 * r.D) / 9; r.madHi = Math.sqrt(r.chi2 / 100) / 9; }
console.log('\ncountry      chi2     D       n ceiling  n for significance  MAD window');
for (const r of ROWS) console.log(`${r.name.padEnd(12)} ${String(r.chi2).padEnd(8)} ${String(r.D).padEnd(7)} ${r.nMax.toFixed(0).padStart(9)} ${r.nSig.toFixed(0).padStart(19)}   ${r.madLo.toFixed(5)} to ${r.madHi.toFixed(5)}`);

// ---- A worked distribution: numbers spread log-uniformly over L decades, L chosen so that the
// chi-square on proportions equals Austria's printed value divided by 100.
function propsFor(L, N = 400000) { const c = new Array(9).fill(0); for (let i = 0; i < N; i++) c[lead((L * (i + 0.5)) / N, 1) - 1]++; return c.map((v) => v / N); }
const chiProp = (p) => p.reduce((s, v, i) => s + (v - E[i]) ** 2 / E[i], 0);
const cumMax = (p) => { let c = 0, m = 0; for (let i = 0; i < 9; i++) { c += p[i] - E[i]; m = Math.max(m, Math.abs(c)); } return m; };
let lo = 1.0001, hi = 1.9999;
for (let i = 0; i < 70; i++) { const mid = (lo + hi) / 2; chiProp(propsFor(mid, 120000)) > 0.000918 ? (lo = mid) : (hi = mid); }
const DEC = (lo + hi) / 2, P = propsFor(DEC, 2000000);
console.log('\nworked example: log-uniform over', DEC.toFixed(4), 'decades; chi2 on proportions', chiProp(P).toExponential(4), '; D', cumMax(P).toFixed(5));
// Feed samples of that distribution to the tool's own fit() at several sample sizes.
const sample = (p, n) => { const logs = []; let left = n; for (let d = 1; d <= 9; d++) { const k = d === 9 ? left : Math.round(n * p[d - 1]); left -= k; for (let i = 0; i < k; i++) logs.push(Math.log10(d + 0.5)); } return Float64Array.from(logs); };
const SIZES = [5000, 20000, 100000];
console.log('\n n        chi2     p        MAD      verdict');
for (const n of [100, 1000, ...SIZES]) { const f = fit(sample(P, n), 1); console.log(String(n).padEnd(9), f.chi2.toFixed(3).padEnd(8), f.p.toFixed(4).padEnd(8), f.mad.toFixed(5).padEnd(8), f.verdict); }

// ---- Figure 1: chi-square against sample size, for three of the printed countries.
const ns = Array.from({ length: 161 }, (_, i) => (i * 40000) / 160);
const capY = (v) => (v > 40 ? NaN : v);   // chart() clips on x but not on y
const pick = ['BEL', 'AUT', 'MLT'].map((c) => ROWS.find((r) => r.code === c));
const fig1 = chart({
  title: 'The same digit deviation, at different sample sizes',
  desc: 'Pearson chi-square grows in proportion to the number of records. The deviations behind three of the paper’s printed values cross the five per cent critical line at samples of a thousand, seventeen thousand and thirty-five thousand.',
  xLabel: 'Number of road segments', yLabel: 'Pearson chi-square (8 df)',
  xDomain: [0, 40000], yDomain: [0, 40], width: 560, height: 300,
  xFmt: (v) => (v ? `${Math.round(v / 1000)}k` : '0'),
  hlines: [{ y: CRIT, text: `5 % critical value ${CRIT}` }],
  series: pick.map((r) => ({ name: r.name, x: ns, y: ns.map((n) => capY((n * r.chi2) / 100)) })),
});

// ---- Figure 2: what the scale-free statistic says, country by country.
const xs = ROWS.map((_, i) => i + 1);
const fig2 = chart({
  title: 'Mean absolute deviation, bounded from the printed pair',
  desc: 'For each country the printed chi-square and Kolmogorov-Smirnov values bound the mean absolute deviation between two values. Five countries sit wholly inside the close-conformity band; two do not.',
  xLabel: 'Country', yLabel: 'Mean absolute deviation',
  xDomain: [0.5, 7.5], yDomain: [0, 0.016], width: 560, height: 300,
  xTicks: xs, xFmt: (t) => (ROWS[t - 1] ? ROWS[t - 1].code : ''),
  yFmt: (v) => v.toFixed(3),
  hlines: [{ y: MAD_BANDS[1][0], text: 'close 0.006' }, { y: MAD_BANDS[1][1], text: 'acceptable 0.012' }, { y: MAD_BANDS[1][2], text: 'marginal 0.015' }],
  series: [{ name: 'MAD window', kind: 'dots', size: 3, x: xs, y: ROWS.map((r) => (r.madLo + r.madHi) / 2), errors: ROWS.map((r) => (r.madHi - r.madLo) / 2) }],
});

// ---- Figure 3: the worked distribution's digits against Benford.
const digits = Array.from({ length: 9 }, (_, i) => i + 1);
const fig3 = chart({
  title: 'A deviation small enough to look like nothing',
  desc: 'First-digit percentages of numbers spread log-uniformly over just under two decades, against Benford’s law. The largest gap is six tenths of a percentage point, at the digit nine.',
  xLabel: 'First digit', yLabel: 'Share of numbers (%)',
  xDomain: [0.6, 9.4], yDomain: [0, 33], width: 560, height: 300,
  xTicks: digits,
  series: [
    { name: 'Benford', x: digits, y: digits.map((d) => 100 * benford1(d)) },
    { name: 'Just under 2 decades', kind: 'dots', size: 3.6, x: digits, y: P.map((v) => 100 * v) },
  ],
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'scaling', figure(fig1, `Figure 1. Pearson's chi-square for a fixed set of first-digit proportions, as the number of records grows. The three curves use the paper's own printed values for Belgium, Austria and Malta, read as statistics computed from percentages, which is the same as a count-based test on a hundred observations. Each one crosses the five per cent critical value for eight degrees of freedom: Malta at 1,030 records, Austria at 16,900 and Belgium at 34,500. Malta's line leaves the top of the chart almost immediately.`));
md = inject(md, 'madwindow', figure(fig2, `Figure 2. The mean absolute deviation for each of the seven countries whose chi-square and Kolmogorov–Smirnov values are both printed, bounded above and below from that pair alone (the bar is the whole range the printed pair allows, not an uncertainty interval). The three dashed lines are the conformity thresholds the tool uses. BEL Belgium, POL Poland, AUT Austria, CYP Cyprus, NLD Netherlands, PRT Portugal, MLT Malta.`));
md = inject(md, 'digits', figure(fig3, `Figure 3. First-digit percentages for numbers spread log-uniformly over 1.987 decades, chosen so that the chi-square on proportions equals Austria's printed value divided by a hundred, against Benford's law from the tool's log10(1 + 1/d). The deviation is invisible by eye and the tool calls it close conformity at every sample size — while its chi-square runs from 0.6 to 92.`));
fs.writeFileSync(ART, md);
console.log('figure sizes (bytes):', fig1.length, fig2.length, fig3.length);
