// Figures for src/blog/discoveries/lotka-law-exponent-least-squares-bias-author-productivity.md, made with the maths of
// the Power laws tool (src/lib/sci/power-laws.ts: the discrete MLE, the Hurwitz zeta, the KS distance and the
// likelihood-ratio comparisons).
// Run: node scripts/blog-figures/lotka-law-exponent-least-squares-bias-author-productivity.mjs
import fs from 'node:fs';
import * as L from '../../src/lib/sci/power-laws.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/lotka-law-exponent-least-squares-bias-author-productivity.md', import.meta.url);

// Inputs from the paper: Kayhalak et al. (2026), Front. Res. Metr. Anal. 11: 1884197, doi:10.3389/frma.2026.1884197
// (CC BY 4.0). Table 8, the author-productivity distribution: [publications per author, number of authors].
// Only these 21 productivity classes appear; the others hold no authors.
const T = [[1, 16498], [2, 1728], [3, 474], [4, 176], [5, 82], [6, 55], [7, 29], [8, 24], [9, 15], [10, 11],
  [11, 5], [12, 6], [13, 4], [14, 3], [16, 2], [18, 2], [19, 2], [22, 2], [23, 1], [28, 1], [37, 1]];
// The proportion column the paper prints beside those counts, to four decimals.
const PROP = [0.8628, 0.0904, 0.0248, 0.0092, 0.0043, 0.0029, 0.0015, 0.0013, 0.0008, 0.0006,
  0.0003, 0.0003, 0.0002, 0.0002, 0.0001, 0.0001, 0.0001, 0.0001, 0.0001, 0.0001, 0.0001];
// The paper's own fitted Lotka parameters and fit statistics (its text, section 3.6).
const PAPER = { beta: 2.888, C: 0.509, r2: 0.975, D: 0.379, oneProp: 0.8628, oneAuthors: 16498 };

const N = T.reduce((s, r) => s + r[1], 0);                 // 19,121 authors
const APPEARANCES = T.reduce((s, r) => s + r[0] * r[1], 0); // 23,919 author slots

// Expand the table into one value per author, which is what the tool's fitter reads.
const vals = []; for (const [x, c] of T) for (let i = 0; i < c; i++) vals.push(x);
const sorted = Float64Array.from(vals).sort();

const mle = L.fitTail(sorted, 1, true);                 // discrete MLE with x_min fixed at 1
const scan = L.scan(sorted, true);                      // the tool's own x_min search
const ls = L.lsAlpha(sorted, 1);                        // the two log-log regression estimates
const cmp = L.compare(sorted, mle, true);               // power law against log-normal and exponential

// Ordinary least squares, the way a Lotka fit is normally done: log10(share) on log10(publications).
function ols(xs, ys) {
  const n = xs.length, mx = xs.reduce((a, b) => a + b) / n, my = ys.reduce((a, b) => a + b) / n;
  let sxy = 0, sxx = 0, syy = 0;
  for (let i = 0; i < n; i++) { sxy += (xs[i] - mx) * (ys[i] - my); sxx += (xs[i] - mx) ** 2; syy += (ys[i] - my) ** 2; }
  const b = sxy / sxx;
  return { beta: -b, C: 10 ** (my - b * mx), r2: (sxy * sxy) / (sxx * syy) };
}
const rowsUpTo = (k) => T.slice(0, k);
const fitRows = (k) => ols(rowsUpTo(k).map((r) => Math.log10(r[0])), rowsUpTo(k).map((r) => Math.log10(r[1] / N)));
const all21 = fitRows(21);
const cover = (k) => rowsUpTo(k).reduce((s, r) => s + r[1], 0) / N;

// Empirical and theoretical cumulative distributions, for the KS distance.
const emp = (x) => { let c = 0; for (const [v, k] of T) if (v <= x) c += k; return c / N; };
const cumLS = (x) => { let s = 0; for (let i = 1; i <= x; i++) s += PAPER.C * Math.pow(i, -PAPER.beta); return s; };
const cumZeta = (a) => (x) => L.plCdf(x, a, 1, true);
const ksAgainst = (cdf) => { let D = 0, at = 0; for (const [x] of T) { const d = Math.abs(emp(x) - cdf(x)); if (d > D) { D = d; at = x; } } return { D, at }; };
const ksLS = ksAgainst(cumLS), ksPaperNorm = ksAgainst(cumZeta(PAPER.beta)), ksMle = ksAgainst(cumZeta(mle.alpha));

const lsMass = PAPER.C * L.zetaH(PAPER.beta, 1);        // total mass under the published curve
const predLS = (x) => PAPER.C * Math.pow(x, -PAPER.beta) * N;
const predMle = (x) => (Math.pow(x, -mle.alpha) / L.zetaH(mle.alpha, 1)) * N;
const predPaperNorm = (x) => (Math.pow(x, -PAPER.beta) / L.zetaH(PAPER.beta, 1)) * N;

// ---------------------------------------------------------------- figure 1: the Lotka plot
const gx = []; for (let v = 0; v <= 1.6; v += 0.02) gx.push(v);
const logTick = (v) => { const p = Math.pow(10, v); return p >= 1 ? String(Math.round(p)) : p.toExponential(0).replace('e', 'e'); };
const fig1 = chart({
  title: 'Authors by number of publications (log-log)',
  xLabel: 'Publications per author', yLabel: 'Share of authors',
  xDomain: [0, 1.6], yDomain: [-4.6, 0.1],
  xTicks: [0, Math.log10(2), Math.log10(3), Math.log10(5), 1, Math.log10(20), Math.log10(37)],
  yTicks: [0, -1, -2, -3, -4],
  xFmt: logTick, yFmt: logTick,
  series: [
    { name: 'Table 8', kind: 'dots', size: 3, x: T.map((r) => Math.log10(r[0])), y: T.map((r) => Math.log10(r[1] / N)) },
    { name: 'Paper, LS', x: gx, y: gx.map((v) => Math.log10(PAPER.C * Math.pow(Math.pow(10, v), -PAPER.beta))) },
    { name: 'Tool, MLE', x: gx, y: gx.map((v) => Math.log10(Math.pow(Math.pow(10, v), -mle.alpha) / L.zetaH(mle.alpha, 1))), dash: '5 4' },
  ],
  desc: `The 21 productivity classes of the paper's Table 8 on log-log axes, with the paper's least-squares Lotka curve and the discrete maximum-likelihood power law fitted by fibub's Power laws tool.`,
});

// ---------------------------------------------------------------- figure 2: the KS picture
const xs2 = []; for (let x = 1; x <= 37; x++) xs2.push(x);
const fig2 = chart({
  title: 'Cumulative share, and where the KS distance comes from',
  xLabel: 'Publications per author (x)', yLabel: 'Share of authors with at most x',
  xDomain: [1, 37], yDomain: [0.45, 1.02],
  series: [
    { name: 'Table 8', x: xs2, y: xs2.map(emp) },
    { name: 'Paper, LS', x: xs2, y: xs2.map(cumLS) },
    { name: 'Tool, MLE', x: xs2, y: xs2.map(cumZeta(mle.alpha)), dash: '5 4' },
  ],
  vlines: [{ x: ksLS.at, text: `D = ${ksLS.D.toFixed(3)} here`, dy: 10 }],
  desc: `The cumulative share of authors against publications per author, with the paper's unnormalised least-squares curve and the tool's maximum-likelihood power law. The published Kolmogorov-Smirnov distance of 0.379 is the gap to the least-squares curve at three publications.`,
});

// ---------------------------------------------------------------- figure 3: beta against how many classes are kept
const ks = []; for (let k = 3; k <= 21; k++) ks.push(k);
const fig3 = chart({
  title: 'The fitted exponent depends on how many sparse classes are kept',
  xLabel: 'Productivity classes kept (largest class included)', yLabel: 'Fitted exponent',
  xDomain: [3, 21], yDomain: [2.82, 3.33],
  xTicks: [3, 6, 9, 12, 15, 18, 21],
  series: [
    { name: 'Log-log LS', kind: 'dots', size: 2.6, x: ks, y: ks.map((k) => fitRows(k).beta) },
    { name: 'MLE', x: [3, 21], y: [mle.alpha, mle.alpha], dash: '5 4' },
  ],
  hlines: [{ y: PAPER.beta, text: `paper: ${PAPER.beta}` }],
  desc: 'The least-squares Lotka exponent plotted against how many of the 21 productivity classes enter the regression, with the maximum-likelihood estimate as a dashed line. Adding the last four classes, which hold five authors between them, drags the exponent from about 3.24 down to 2.89.',
});

// ---------------------------------------------------------------- write the article
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'lotka', figure(fig1, `Figure 1. The paper's Table 8 on log-log axes (dots), its published least-squares Lotka curve (0.509 x^-2.888, solid) and the discrete maximum-likelihood power law the Power laws tool fits to the same 19,121 authors (alpha = ${mle.alpha.toFixed(3)}, dashed). The least-squares curve passes well below the first class, which holds 86 % of the authors.`));
md = inject(md, 'ks', figure(fig2, `Figure 2. Cumulative share of authors. The published Kolmogorov-Smirnov distance of 0.379 is reproduced (${ksLS.D.toFixed(4)}) only as the gap to the unnormalised least-squares curve, at x = ${ksLS.at}. Against a properly normalised power law with the same exponent the distance is ${ksPaperNorm.D.toFixed(4)}, and against the tool's fit ${ksMle.D.toFixed(4)}.`));
md = inject(md, 'rows', figure(fig3, `Figure 3. The same regression run on the first k productivity classes. The dashed line is the maximum-likelihood exponent ${mle.alpha.toFixed(3)} +/- ${mle.se.toFixed(3)}; the thin dashed horizontal line is the paper's 2.888.`));
fs.writeFileSync(ART, md);

// ---------------------------------------------------------------- numbers quoted in the article
const out = {
  authors: N, appearances: APPEARANCES, perDoc: +(APPEARANCES / 6279).toFixed(3),
  shareOne: +(16498 / N).toFixed(6), printedShareOne: PAPER.oneProp,
  propsReproduce: T.every(([x, c], i) => Math.abs(+(c / N).toFixed(4) - PROP[i]) < 1e-12),
  propsWorstMiss: Math.max(...T.map(([x, c], i) => Math.abs(c / N - PROP[i]))).toExponential(2),
  ls21: { beta: +all21.beta.toFixed(4), C: +all21.C.toFixed(4), r2: +all21.r2.toFixed(5) },
  mle: { alpha: +mle.alpha.toFixed(4), se: +mle.se.toFixed(4), D: +mle.D.toExponential(2) },
  scanXmin: scan.best.xmin, scanAlpha: +scan.best.alpha.toFixed(4),
  lsAlpha: { ccdf: +ls.ccdf.toFixed(4), hist: +ls.hist.toFixed(4) },
  ks: { ls: +ksLS.D.toFixed(4), lsAt: ksLS.at, paperNorm: +ksPaperNorm.D.toFixed(4), mle: +ksMle.D.toFixed(4) },
  lsMass: +lsMass.toFixed(4),
  predAtOne: { ls: Math.round(predLS(1)), mle: Math.round(predMle(1)), paperNorm: Math.round(predPaperNorm(1)), observed: 16498 },
  compare: { lognR: +cmp.logn.R.toFixed(3), lognP: +cmp.logn.p.toFixed(3), expR: +cmp.exp.R.toFixed(1), expP: cmp.exp.p },
  gini: +L.gini(sorted).toFixed(4), top10: +L.topShare(sorted, 0.1).toFixed(4), top20: +L.topShare(sorted, 0.2).toFixed(4),
  first10: fitRows(10), first10cover: +(cover(10) * 100).toFixed(3),
  tail4authors: T.slice(17).reduce((s, r) => s + r[1], 0),
  first17: fitRows(17),
};
console.log(JSON.stringify(out, null, 1));
