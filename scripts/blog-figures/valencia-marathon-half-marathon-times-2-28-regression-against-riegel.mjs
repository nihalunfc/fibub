// Figures and numbers for src/blog/discoveries/valencia-marathon-half-marathon-times-2-28-regression-against-riegel.md,
// made with the Race time predictor's own maths (src/lib/everyday/racepredict.ts: riegel, cameron, fmtTime).
// Run: node scripts/blog-figures/valencia-marathon-half-marathon-times-2-28-regression-against-riegel.mjs
import { riegel, cameron, fmtTime } from '../../src/lib/everyday/racepredict.ts';
import fs from 'node:fs';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/valencia-marathon-half-marathon-times-2-28-regression-against-riegel.md', import.meta.url);
// From the paper (Oficial-Casado, Priego-Quesada and Pérez-Soriano 2026, Front. Physiol. 16: 1718298, CC BY 4.0), Table 1, Model 1,
// marathon time in seconds: intercept −701.85, half-marathon time (s) 2.28, "Gender (male)" +329.59.
// Our assumption: "Gender (male)" is a 0/1 indicator with women as the reference (the paper does not state the coding).
const HM = 21097.5, MAR = 42195;
const model1 = (h, male) => 2.28 * h - 701.85 + (male ? 329.59 : 0);
const k = (m, h) => Math.log(m / h) / Math.log(MAR / HM); // the Riegel exponent that turns h into m
// Table 2 of the paper: MAE (%) of Daniels' VDOT table by marathon category.
const VDOT = { 150: 1.11, 180: 2.22, 210: 3.90, 240: 5.96, 270: 7.61, 300: 10.43, 330: 14.38, 360: 17.73 };

const res = { riegelFactor: riegel(1, HM, MAR).toFixed(4), cameronFactor: cameron(1, HM, MAR).toFixed(4) };
res.minutes = { intercept: (-701.85 / 60).toFixed(2), male: (329.59 / 60).toFixed(2) };
res.byHalf = [75, 90, 105, 120, 135, 150, 165].map((mn) => {
  const h = mn * 60, f = model1(h, 0), m = model1(h, 1), r = riegel(h, HM, MAR), c = cameron(h, HM, MAR);
  return { half: fmtTime(h), women: fmtTime(f), men: fmtTime(m), riegel: fmtTime(r), cameron: fmtTime(c), kW: k(f, h).toFixed(3), kM: k(m, h).toFixed(3), riegelShortW: ((f - r) / f * 100).toFixed(1), riegelShortM: ((m - r) / m * 100).toFixed(1), camShortW: ((f - c) / f * 100).toFixed(1), camShortM: ((m - c) / m * 100).toFixed(1) };
});
// Where would Riegel (k = 1.06) and Model 1 agree? 2.28 h − 701.85 (+ 329.59) = 2^1.06 h.
const rf = riegel(1, HM, MAR), cf = cameron(1, HM, MAR);
res.equal = { riegelW: fmtTime(701.85 / (2.28 - rf)), riegelM: fmtTime((701.85 - 329.59) / (2.28 - rf)), cameronW: fmtTime(701.85 / (2.28 - cf)), cameronM: fmtTime((701.85 - 329.59) / (2.28 - cf)) };
// Each marathon category's limit: the half time Model 1 maps onto it, and how far Riegel and Cameron fall short of it.
res.categories = Object.entries(VDOT).map(([T, mae]) => {
  const t = T * 60, row = { cat: 'Sub-' + fmtTime(t).replace(/:00$/, ''), vdot: mae };
  for (const [s, male] of [['W', 0], ['M', 1]]) { const h = (t + 701.85 - (male ? 329.59 : 0)) / 2.28; row['half' + s] = fmtTime(h); row['r' + s] = ((t - riegel(h, HM, MAR)) / t * 100).toFixed(1); row['c' + s] = ((t - cameron(h, HM, MAR)) / t * 100).toFixed(1); row['k' + s] = k(t, h).toFixed(3); }
  return row;
});
// The Check it yourself example: a 1:45:00 half.
const h = 6300;
res.check = { riegel: fmtTime(riegel(h, HM, MAR)), cameron: fmtTime(cameron(h, HM, MAR)), women: fmtTime(model1(h, 0)), men: fmtTime(model1(h, 1)), kW: k(model1(h, 0), h).toFixed(3), kM: k(model1(h, 1), h).toFixed(3), riegel112: fmtTime(riegel(h, HM, MAR, 1.12)), riegel115: fmtTime(riegel(h, HM, MAR, 1.15)), tenK: fmtTime(riegel(h, HM, 10000)) };
console.log(JSON.stringify(res, null, 1));

const hs = Array.from({ length: 61 }, (_, i) => 4200 + i * 100); // 1:10 to 2:50
const hr = (s) => s / 3600;
const fig1 = chart({
  title: 'Marathon time from a half: the Valencia regression against Riegel',
  xLabel: 'Half-marathon time (hours)', yLabel: 'Predicted marathon (hours)',
  series: [
    { name: 'Model 1, men', kind: 'line', x: hs.map(hr), y: hs.map((x) => hr(model1(x, 1))), colour: 'var(--c-blog)' },
    { name: 'Model 1, women', kind: 'line', x: hs.map(hr), y: hs.map((x) => hr(model1(x, 0))), colour: 'var(--c-blog)', dash: '6 4' },
    { name: 'Cameron', kind: 'line', x: hs.map(hr), y: hs.map((x) => hr(cameron(x, HM, MAR))), colour: 'var(--muted)' },
    { name: 'Riegel 1.06', kind: 'line', x: hs.map(hr), y: hs.map((x) => hr(riegel(x, HM, MAR))), colour: 'var(--c-tools)' },
  ],
  xDomain: [7 / 6, 17 / 6], yDomain: [2.25, 6.5], xTicks: [1.25, 1.5, 1.75, 2, 2.25, 2.5, 2.75], yTicks: [2.5, 3, 3.5, 4, 4.5, 5, 5.5, 6, 6.5],
  xFmt: (v) => fmtTime(v * 3600).replace(/:00$/, ''), yFmt: (v) => fmtTime(v * 3600).replace(/:00$/, ''),
  desc: 'Predicted marathon time against half-marathon time from 1:10 to 2:50. The paper’s Model 1 lines (men above women by 5.5 minutes) sit above the Cameron curve, which sits above the Riegel line with exponent 1.06; the gap widens for slower runners.',
  height: 300,
});
const fig2 = chart({
  title: 'The Riegel exponent hidden in the Valencia regression',
  xLabel: 'Half-marathon time (hours)', yLabel: 'Exponent k that matches Model 1',
  series: [
    { name: 'Men', kind: 'line', x: hs.map(hr), y: hs.map((x) => k(model1(x, 1), x)), colour: 'var(--c-blog)' },
    { name: 'Women', kind: 'line', x: hs.map(hr), y: hs.map((x) => k(model1(x, 0), x)), colour: 'var(--c-blog)', dash: '6 4' },
    { name: 'Cameron', kind: 'line', x: hs.map(hr), y: hs.map((x) => k(cameron(x, HM, MAR), x)), colour: 'var(--muted)' },
  ],
  hlines: [{ y: 1.06, text: 'Riegel 1.06 (tool default)' }],
  xDomain: [7 / 6, 17 / 6], yDomain: [1.04, 1.18], xTicks: [1.25, 1.5, 1.75, 2, 2.25, 2.5, 2.75], yTicks: [1.04, 1.06, 1.08, 1.1, 1.12, 1.14, 1.16, 1.18],
  xFmt: (v) => fmtTime(v * 3600).replace(/:00$/, ''), yFmt: (v) => v.toFixed(2),
  desc: 'The exponent k = log2(marathon ÷ half) implied by Model 1 rises from about 1.08 for a 1:10 woman to about 1.17 for a 2:50 man, always above Riegel’s 1.06. Cameron’s model implies a constant 1.087.',
  height: 280,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'curves', figure(fig1, 'Figure 1. Marathon predicted from a half marathon: the paper’s Model 1 (2.28 × half − 701.85 s, plus 329.59 s for men; our reading of the sex coding) against the Race time predictor’s Riegel line (exponent 1.06) and Cameron curve. Recomputed from the published coefficients, not from runner data.'));
md = inject(md, 'exponent', figure(fig2, 'Figure 2. The Riegel exponent that would reproduce Model 1 at each half-marathon time, k = log(marathon ÷ half) ÷ log 2. The tool’s default 1.06 is the grey dashed line; Cameron’s model works out at a constant 1.087 for this pair of distances.'));
fs.writeFileSync(ART, md);
