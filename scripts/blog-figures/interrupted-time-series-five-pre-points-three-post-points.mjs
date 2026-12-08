// Figures for src/blog/discoveries/interrupted-time-series-five-pre-points-three-post-points.md, made with the maths of
// the Interrupted time series tool (src/lib/sci/interrupted-time-series.ts) and the least-squares solver it uses
// (src/lib/sci/regression.ts: lstsq, for the design-only covariance).
// Run: node scripts/blog-figures/interrupted-time-series-five-pre-points-three-post-points.mjs
import fs from 'node:fs';
import { interruptedTimeSeries } from '../../src/lib/sci/interrupted-time-series.ts';
import { lstsq } from '../../src/lib/sci/regression.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/interrupted-time-series-five-pre-points-three-post-points.md', import.meta.url);

// Model 1a of van Leeuwen, Lugtig and Feskens (2024), PLOS ONE 19(8): e0301301, doi:10.1371/journal.pone.0301301 (CC BY 4.0),
// as printed in its Results text: intercept, pre-intervention slope, step change and slope change for cohort A.
const B0 = 233.45, B1 = 29.46, B2 = -5.22, B3 = -7.34;
// OUR reconstruction of the design: 8 measurement occasions per pupil, 3 of them after the first school closure, so 5 before.
const T = 8, START = 6;
const time = Array.from({ length: T }, (_, i) => i + 1);
const y = time.map((t) => B0 + B1 * t + (t >= START ? B2 + B3 * (t - START) : 0));

const fit = interruptedTimeSeries({ y, time, start: START, lag: 0, effectAt: [6, 7, 8] });
console.log('round trip:', fit.coefs.map((c) => `${c.name} = ${c.est.toFixed(6)}`).join('; '), ' R2 =', fit.r2);
fit.effects.forEach((e) => console.log(`t=${e.time}: gap ${e.absolute.toFixed(2)}, counterfactual ${e.counterfactual.toFixed(2)}, relative ${(100 * e.relative).toFixed(2)} %, observed ${e.observed.toFixed(2)}`));
console.log('series:', y.map((v) => +v.toFixed(2)).join(', '));
console.log('slope change as a share of the pre-slope:', (100 * B3 / B1).toFixed(2), '%  step as a share:', (100 * B2 / B1).toFixed(2), '%  step+slope change:', (100 * (B2 + B3) / B1).toFixed(2), '%');

// ---- design-only standard errors and correlation, from the solver the tool uses ----
function design(nPre, nPost) {
  const Tt = nPre + nPost, st = nPre + 1, tm = Array.from({ length: Tt }, (_, i) => i + 1);
  const X = tm.map((t) => [1, t, t >= st ? 1 : 0, t >= st ? t - st : 0]);
  const V = lstsq(X, tm.map(() => 0), ['intercept', 'time', 'level', 'slope']).XtXi;
  return { seL: Math.sqrt(V[2][2]), seS: Math.sqrt(V[3][3]), corr: V[2][3] / Math.sqrt(V[2][2] * V[3][3]) };
}
const posts = [], seL = [], seS = [];
for (let m = 3; m <= 12; m++) { const d = design(5, m); posts.push(m); seL.push(d.seL); seS.push(d.seS); }
console.log('nPre = 5:', posts.map((m, i) => `post ${m}: level ${seL[i].toFixed(4)}, slope ${seS[i].toFixed(4)}, corr ${design(5, m).corr.toFixed(4)}`).join(' | '));
console.log('cohort A (5 pre, 3 post):', JSON.stringify(design(5, 3)));
console.log('cohort B (3 pre, 5 post):', JSON.stringify(design(3, 5)));
console.log('zero-correlation rule nPre = nPost + 1:', [3, 4, 5, 6, 7].map((m) => design(m + 1, m).corr.toExponential(1)).join(' '));

// ---- Figure 1: the published model drawn ----
const cf = time.map((t) => B0 + B1 * t);
const fig1 = figure(chart({
  title: 'Cohort A: the published segmented model and its counterfactual',
  xLabel: 'measurement occasion', yLabel: 'mathematics score',
  xTicks: time,
  series: [
    { name: 'fitted (with the closure)', x: time, y: y, kind: 'line' },
    { name: 'counterfactual', x: time, y: cf, kind: 'line', dash: '5 4' },
  ],
  bands: [{ x0: START - 0.5, x1: T + 0.2, text: 'after the closure' }],
  width: 560, height: 300,
  desc: 'Two nearly parallel rising lines that separate from occasion 6 onward, the lower one being the fitted series with the school closure.',
}), 'Figure 1. The paper’s own four coefficients for cohort A, drawn by the Interrupted time series tool: the pre-closure trend of 29.46 points per occasion continues as the counterfactual, while the fitted line drops 5.22 at the first post-closure occasion and then loses a further 7.34 per occasion. The gap reaches 19.90 points, 4.2 % of the counterfactual, by the eighth occasion.');

// ---- Figure 2: what 3 post-intervention points cost ----
const fig2 = figure(chart({
  title: 'Standard error per unit of residual scatter, 5 pre-intervention points',
  xLabel: 'number of points after the intervention', yLabel: 'standard error ÷ residual SD',
  xTicks: posts,
  series: [
    { name: 'level change', x: posts, y: seL, kind: 'line' },
    { name: 'slope change', x: posts, y: seS, kind: 'line' },
  ],
  vlines: [{ x: 3, text: 'cohort A', dy: 30 }],
  yDomain: [0, 1.6], width: 560, height: 290,
  desc: 'The standard error of the slope change falls steeply from 0.77 at three post points to 0.33 at twelve, while the level change barely improves, from 1.39 to 1.18.',
}), 'Figure 2. Exact design-only standard errors from the least-squares solver the tool uses, in units of the residual standard deviation, with the pre-intervention side fixed at five points. Going from three post-intervention points to eight more than halves the standard error of the slope change (0.7746 to 0.3519) but improves the level change by only 11 % (1.3904 to 1.2315). No data are needed for this: it is a property of the design.');

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'model', fig1);
md = inject(md, 'design', fig2);
fs.writeFileSync(ART, md);
console.log('figure bytes', fig1.length, fig2.length);
