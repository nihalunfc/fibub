// Figures for src/blog/discoveries/friedman-nemenyi-resolution-nine-datasets-seventeen-methods.md, made with the
// maths of the Friedman test tool (src/lib/sci/friedman-test.ts: the tie-corrected Friedman statistic, Kendall's W,
// the Nemenyi critical difference and the Holm-adjusted pairwise Wilcoxon tests).
// Run: node scripts/blog-figures/friedman-nemenyi-resolution-nine-datasets-seventeen-methods.mjs
import fs from 'node:fs';
import * as F from '../../src/lib/sci/friedman-test.ts';
import { chi2Sf, chi2Inv } from '../../src/lib/sci/epistat.ts';
import { fSf } from '../../src/lib/sci/stats.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/friedman-nemenyi-resolution-nine-datasets-seventeen-methods.md', import.meta.url);

// Inputs from the paper: Tynchenko et al. (2026), Mach. Learn. Knowl. Extr. 8(8): 224, doi:10.3390/make8080224
// (CC BY 4.0). Its statistical audit of DHG-Bench: K = 17 hypergraph networks compared over N = 9 datasets that
// every method completed, Kendall's W = 0.45, 136 method pairs tested, and no pair surviving Holm correction.
const K = 17, N = 9, W = 0.45, PAIRS = (K * (K - 1)) / 2;
// Its recomputation audit: 222 comparable cells, mean absolute gap 6.7 pp, median 1.8 pp; one method (HJRL)
// deviates by a mean 34.5 pp over its 9 cells; excluding it the paper reports a mean of 5.5 pp.
const AUDIT = { cells: 222, mean: 6.7, median: 1.8, hjrlCells: 9, hjrlMean: 34.5, exclMean: 5.5, within1: 0.32, within3: 0.64, grid: [20, 13], completed: 225 };

// ---- the omnibus test, recovered from Kendall's W alone (chi2 = W x N x (K - 1))
const chi2 = W * N * (K - 1);
const pOmnibus = chi2Sf(chi2, K - 1);
const fImanDavenport = ((N - 1) * chi2) / (N * (K - 1) - chi2);
const pF = fSf(fImanDavenport, K - 1, (N - 1) * (K - 1));
const chi2Crit = chi2Inv(0.95, K - 1);
const wNeeded = chi2Crit / (N * (K - 1));

// ---- the post hoc tests the design can and cannot support
const cd05 = F.criticalDifference(K, N), cd01 = F.criticalDifference(K, N, 0.01);
const span = K - 1;
const nFor = (target) => { for (let m = 3; m <= 5000; m++) if (F.criticalDifference(K, m) < target) return m; return null; };
// The smallest two-sided exact Wilcoxon p on n paired datasets is 2 / 2^n (one method ahead on every dataset).
const floorHolm = (n, pairs) => Math.min(1, (2 / 2 ** n) * pairs);
const minDatasetsForHolm = (() => { for (let n = 3; n <= 40; n++) if (floorHolm(n, PAIRS) <= 0.05) return n; return null; })();

// ---- the extreme case, run through the real tool: one method ahead of the next on every dataset
const extreme = Array.from({ length: N }, (_, i) => Array.from({ length: K }, (_, j) => 90 - j * 3 + i * 0.37 - j * i * 0.011));
const fitExtreme = F.friedman(extreme);
const wilcoxExtreme = F.pairwiseWilcoxon(extreme, 'holm');
const minRaw = Math.min(...wilcoxExtreme.map((r) => r.p));
const minHolm = Math.min(...wilcoxExtreme.map((r) => r.padj));
const nemExtreme = F.nemenyi(fitExtreme);
const nemExtremeHits = nemExtreme.filter((r) => r.p < 0.05).length;

// ---- how often each route fires, as a function of how different the methods really are.
// Model (OURS): method j has true quality spaced evenly over a range, each dataset adds standard normal noise.
let seed = 7; const u = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
const gauss = () => Math.sqrt(-2 * Math.log(u() + 1e-12)) * Math.cos(2 * Math.PI * u());
function study(n, spread, reps) {
  const mu = Array.from({ length: K }, (_, j) => -spread * (j / (K - 1) - 0.5));
  const cd = F.criticalDifference(K, n);
  let sw = 0, rej = 0, anyPair = 0, gap = 0;
  for (let t = 0; t < reps; t++) {
    const f = F.friedman(Array.from({ length: n }, () => mu.map((m) => m + gauss())));
    sw += f.W; if (f.p < 0.05) rej++;
    const g = Math.max(...f.meanRanks) - Math.min(...f.meanRanks); gap += g;
    if (g > cd) anyPair++;
  }
  return { spread, W: sw / reps, reject: (100 * rej) / reps, anyPair: (100 * anyPair) / reps, gap: gap / reps };
}
const SPREADS = [0.6, 0.9, 1.2, 1.5, 1.8, 2.1, 2.4, 2.7, 3.0, 3.4, 3.8];
const CURVE = SPREADS.map((s) => study(N, s, 2000));
const atW = CURVE.reduce((a, b) => (Math.abs(b.W - W) < Math.abs(a.W - W) ? b : a));

// ---------------------------------------------------------------- figure 1: the Holm floor
const ns = []; for (let n = 5; n <= 20; n++) ns.push(n);
const fig1 = chart({
  title: 'Smallest post hoc p the design can reach',
  xLabel: 'Datasets compared (n)', yLabel: 'Smallest Holm-adjusted p',
  xDomain: [5, 20], yDomain: [-3.2, 0.1],
  xTicks: [5, 8, 9, 11, 13, 16, 20],
  yTicks: [0, -1, -2, -3], yFmt: (v) => (v === 0 ? '1' : `0.${'0'.repeat(-v - 1)}1`),
  series: [
    { name: '17 methods', x: ns, y: ns.map((n) => Math.log10(floorHolm(n, PAIRS))) },
    { name: '5 methods', x: ns, y: ns.map((n) => Math.log10(floorHolm(n, 10))), dash: '5 4' },
  ],
  hlines: [{ y: Math.log10(0.05), text: 'p = 0.05' }],
  vlines: [{ x: N, text: `n = ${N}`, dy: 10 }],
  desc: 'The smallest Holm-adjusted p value that pairwise Wilcoxon signed-rank tests can produce, against the number of datasets. With 17 methods the 136 pairs put a floor of 0.53 at nine datasets, so no pair can be declared different at any sensible level; thirteen datasets is the first value that can reach 0.05.',
});

// ---------------------------------------------------------------- figure 2: Nemenyi resolution
const ns2 = []; for (let n = 5; n <= 60; n++) ns2.push(n);
const frac = (k) => (n) => (100 * F.criticalDifference(k, n)) / (k - 1);
const fig2 = chart({
  title: 'Nemenyi resolution: the gap needed, as a share of the rank scale',
  xLabel: 'Datasets compared (n)', yLabel: 'Critical difference (% of rank span)',
  xDomain: [5, 60], yDomain: [0, 80],
  series: [
    { name: 'k = 17', x: ns2, y: ns2.map(frac(17)) },
    { name: 'k = 10', x: ns2, y: ns2.map(frac(10)), dash: '5 4' },
    { name: 'k = 5', x: ns2, y: ns2.map(frac(5)), dash: '2 3' },
  ],
  vlines: [{ x: N, text: `${((100 * cd05) / span).toFixed(0)} % at n = 9`, dy: 10 }],
  desc: 'The Nemenyi critical difference expressed as a percentage of the whole rank span, for five, ten and seventeen methods. With seventeen methods and nine datasets a pair must be more than half the rank scale apart before it counts as different.',
});

// ---------------------------------------------------------------- figure 3: what each route detects
const fig3 = chart({
  title: 'How often each test fires, against how consistent the ranking is',
  xLabel: "Kendall's W (agreement between datasets)", yLabel: 'Fires in % of simulated studies',
  yDomain: [0, 105],
  series: [
    { name: 'Omnibus', kind: 'dots', size: 2.8, x: CURVE.map((c) => c.W), y: CURVE.map((c) => c.reject) },
    { name: 'A Nemenyi pair', kind: 'dots', size: 2.8, x: CURVE.map((c) => c.W), y: CURVE.map((c) => c.anyPair) },
    { name: 'Holm pair', x: [CURVE[0].W, CURVE[CURVE.length - 1].W], y: [0, 0], dash: '4 3' },
  ],
  vlines: [{ x: W, text: "paper's W", dy: 10, left: true }],
  desc: 'Simulated studies of seventeen methods on nine datasets. As the true differences grow, the omnibus Friedman test and the Nemenyi post hoc both start firing; the Holm-corrected pairwise Wilcoxon route never can, whatever the data.',
});

// ---------------------------------------------------------------- write the article
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'holm', figure(fig1, `Figure 1. The floor on the smallest Holm-adjusted p value, which is 2/2^n multiplied by the number of pairs. With 136 pairs and nine datasets it is ${minHolm.toFixed(5)}: no pair can reach 0.05, or even 0.5. Thirteen datasets is the first number that could.`));
md = inject(md, 'cd', figure(fig2, `Figure 2. The Nemenyi critical difference as a share of the rank span. At seventeen methods and nine datasets it is ${cd05.toFixed(3)} rank units out of ${span}, or ${((100 * cd05) / span).toFixed(1)} %.`));
md = inject(md, 'power', figure(fig3, `Figure 3. 2,000 simulated studies per point, seventeen methods on nine datasets, with evenly spaced true quality and standard normal dataset noise (our model). Around the paper's own Kendall's W of 0.45 the omnibus test fires every time and a Nemenyi pair fires in about 99 % of studies (99.3 % at W = 0.42, ${atW.anyPair.toFixed(1)} % at W = ${atW.W.toFixed(2)}), while the Holm route is flat at zero by construction.`));
fs.writeFileSync(ART, md);

// ---------------------------------------------------------------- numbers quoted in the article
console.log(JSON.stringify({
  omnibus: { chi2, df: K - 1, p: pOmnibus.toExponential(3), maxChi2: N * (K - 1), chi2Crit: +chi2Crit.toFixed(3), wNeeded: +wNeeded.toFixed(4) },
  imanDavenport: { F: +fImanDavenport.toFixed(4), df1: K - 1, df2: (N - 1) * (K - 1), p: pF.toExponential(3) },
  nemenyi: { cd05: +cd05.toFixed(4), cd01: +cd01.toFixed(4), span, pctOfSpan: +((100 * cd05) / span).toFixed(1), nFor6: nFor(6), nFor4: nFor(4), nFor3: nFor(3), nFor2: nFor(2) },
  pairs: PAIRS,
  holm: { floorAt9: +floorHolm(9, PAIRS).toFixed(5), floorAt12: +floorHolm(12, PAIRS).toFixed(4), floorAt13: +floorHolm(13, PAIRS).toFixed(4), minDatasets: minDatasetsForHolm },
  extreme: { W: fitExtreme.W, chi2: fitExtreme.chi2, minRawWilcoxon: minRaw.toExponential(5), minHolm: +minHolm.toFixed(5), nemenyiHits: nemExtremeHits, nemenyiMinP: Math.min(...nemExtreme.map((r) => r.p)).toExponential(3) },
  simulation: { atW: { W: +atW.W.toFixed(3), reject: atW.reject, anyPair: atW.anyPair, meanMaxGap: +atW.gap.toFixed(2) }, curve: CURVE.map((c) => ({ W: +c.W.toFixed(3), reject: c.reject, anyPair: c.anyPair, gap: +c.gap.toFixed(2) })) },
  audit: {
    gridCells: AUDIT.grid[0] * AUDIT.grid[1],
    exclMeanRecomputed: +(((AUDIT.mean * AUDIT.cells) - (AUDIT.hjrlMean * AUDIT.hjrlCells)) / (AUDIT.cells - AUDIT.hjrlCells)).toFixed(3),
    exclMeanPrinted: AUDIT.exclMean,
    within1Cells: +(AUDIT.within1 * AUDIT.cells).toFixed(2),
    within3Cells: +(AUDIT.within3 * AUDIT.cells).toFixed(2),
  },
}, null, 1));
