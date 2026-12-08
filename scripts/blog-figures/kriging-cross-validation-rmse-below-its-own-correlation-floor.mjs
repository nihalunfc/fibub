// Figures for src/blog/discoveries/kriging-cross-validation-rmse-below-its-own-correlation-floor.md,
// made with the maths of the Variogram kriging tool (src/lib/sci/kriging.ts: experimental semivariograms,
// weighted-least-squares model fitting, ordinary kriging and leave-one-out cross-validation).
// Run: node scripts/blog-figures/kriging-cross-validation-rmse-below-its-own-correlation-floor.mjs
import fs from 'node:fs';
import * as K from '../../src/lib/sci/kriging.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/kriging-cross-validation-rmse-below-its-own-correlation-floor.md', import.meta.url);

// ---------------------------------------------------------------- the paper's two tables
// Meihaga et al. (2026), E3S Web of Conferences 696: 01022, doi:10.1051/e3sconf/202669601022 (CC BY 4.0).
// Table 1, "Statistical Analysis", composite column; Table 2, "Cross validation and sensitivity analysis".
const T1 = { min: 0.5, max: 11.92, mean: 4.4, median: 4.02, variance: 2.5, sd: 6.26, cv: 0.569, n: 80 };
const T2 = [
  ['spherical', 0, 0.631, 0.398, 0.9931, 0.9093, 0.347, 0.589],
  ['spherical', 45, 0.82, 0.672, 0.2112, 0.9755, 0.567, 0.752],
  ['spherical', 90, 0.792, 0.627, 0.8921, 0.9144, 0.5, 0.707],
  ['spherical', 135, 0.652, 0.451, -0.1624, 0.9993, 0.352, 0.593],
  ['exponential', 0, 0.812, 0.659, -0.5083, 1.0366, 0.567, 0.753],
  ['exponential', 45, 0.825, 0.68, 2.5986, 0.773, 0.261, 0.51],
  ['exponential', 90, 0.786, 0.617, -1.1173, 1.0824, 0.475, 0.689],
  ['exponential', 135, 0.781, 0.609, -0.2584, 1.0103, 0.474, 0.688],
  ['gaussian', 0, 0.678, 0.459, 2.9994, 0.7414, 0.355, 0.595],
  ['gaussian', 45, 0.733, 0.537, 2.618, 0.7509, 0.482, 0.694],
  ['gaussian', 90, 0.614, 0.376, 2.8446, 0.7509, 0.276, 0.525],
  ['gaussian', 135, 0.759, 0.576, 3.489, 0.695, 0.478, 0.691],
];

// Table 1 read two ways. The coefficient of variation fixes the standard deviation at CV x mean.
const sdFromCv = T1.cv * T1.mean;                       // 2.5036
const sdIfVariance = Math.sqrt(T1.variance);            // 1.5811, reading the "Variance" cell as a variance
const popoviciu = (T1.mean - T1.min) * (T1.max - T1.mean);
const sdLn = Math.sqrt(Math.log(1 + T1.cv ** 2));       // a lognormal with that CV, on the natural-log scale

// The floor: for any estimator, RMSE >= s sqrt(1 - r^2), where s is the SD of the values being predicted.
const floor = (s, r) => s * Math.sqrt(1 - r * r);
const maxSd = Math.min(...T2.map(([, , r, , , , , rmse]) => rmse / Math.sqrt(1 - r * r)));

// ---------------------------------------------------------------- the tool on data with a known variogram
// The library's own example: 60 samples drawn from a spherical variogram with nugget 1500, partial sill 8500
// and range 180 m around 1000 ppm. It is isotropic by construction, so any direction-to-direction difference
// the tool finds in it is sampling noise and nothing else.
const { samples } = K.parseSamples(K.EXAMPLE);
const TRUTH = { nugget: 1500, psill: 8500, range: 180 };
const varData = K.sampleVariance(samples);
const sdData = Math.sqrt(samples.reduce((a, s) => a + (s.v - samples.reduce((b, z) => b + z.v, 0) / samples.length) ** 2, 0) / samples.length);
const sug = K.suggest(samples);
const omni = K.experimental(samples, { width: sug.width, count: sug.count });
const all = K.fitAll(omni.lags);
const omniCv = {};
for (const t of K.MODELS) omniCv[t] = K.crossValidate(samples, all.fits[t].model);

const AZ = [0, 45, 90, 135];
const cells = [];
for (const az of AZ) {
  const e = K.experimental(samples, { width: sug.width, count: sug.count, azimuth: az, tolerance: 22.5 });
  for (const t of K.MODELS) {
    const f = K.fitModel(e.lags, t);
    cells.push({ az, type: t, model: f.model, lags: e.lags.length, cv: K.crossValidate(samples, f.model) });
  }
}
const span = (a) => ({ lo: Math.min(...a), hi: Math.max(...a), spread: Math.max(...a) - Math.min(...a) });
const sR = span(cells.map((c) => c.cv.r)), sRmse = span(cells.map((c) => c.cv.rmse)), sRange = span(cells.map((c) => c.model.range));
const paperR = span(T2.map((r) => r[2])), paperRmse = span(T2.map((r) => r[7]));

// One point kriged with each of the three omnidirectional models.
const pt = {};
for (const t of K.MODELS) pt[t] = K.krige(samples, all.fits[t].model, 200, 200);

// ---------------------------------------------------------------- figure 1: the three fitted models
const hMax = Math.max(...omni.lags.map((l) => l.h)) * 1.05;
const hh = Array.from({ length: 121 }, (_, i) => (i * hMax) / 120);
const fig1 = chart({
  title: 'Three models fitted to one experimental semivariogram',
  xLabel: 'Separation h (m)',
  yLabel: 'Semivariance (ppm²)',
  desc: 'The experimental semivariogram of 60 samples with spherical, exponential and Gaussian models fitted by weighted least squares.',
  yDomain: [0, 13000],
  series: [
    { name: 'Experimental lags', x: omni.lags.map((l) => l.h), y: omni.lags.map((l) => l.g), kind: 'dots', size: 3 },
    ...K.MODELS.map((t, i) => ({ name: K.MODEL_NAMES[t], x: hh, y: hh.map((x) => K.gamma(all.fits[t].model, x)), colour: ['var(--c-tools)', 'var(--ink)', 'var(--muted)'][i], dash: i === 1 ? '5 4' : i === 2 ? '2 3' : undefined })),
  ],
  hlines: [{ y: varData, text: 'sample variance' }],
});

// ---------------------------------------------------------------- figure 2: range moves, accuracy does not
const fig2 = chart({
  title: 'Twelve fits to isotropic data: range against cross-validated error',
  xLabel: 'Fitted practical range (m)',
  yLabel: 'Leave-one-out RMSE (ppm)',
  desc: 'Across three models and four azimuths the fitted range runs from 93 to 407 metres while the cross-validated RMSE stays inside a 6 per cent band.',
  xDomain: [60, 430],
  series: K.MODELS.map((t, i) => ({
    name: K.MODEL_NAMES[t],
    x: cells.filter((c) => c.type === t).map((c) => c.model.range),
    y: cells.filter((c) => c.type === t).map((c) => c.cv.rmse),
    kind: 'dots',
    size: 4,
    colour: ['var(--c-blog)', 'var(--c-tools)', 'var(--ink)'][i],
  })),
  vlines: [{ x: TRUTH.range, text: 'true range 180 m' }],
});

// ---------------------------------------------------------------- figure 3: the paper's RMSE against its floor
const rr = Array.from({ length: 61 }, (_, i) => 0.58 + (i * (0.86 - 0.58)) / 60);
const fig3 = chart({
  title: 'The paper’s RMSE column against its own lower limit',
  xLabel: 'Coefficient of correlation r (Table 2)',
  yLabel: 'RMSE (grade units)',
  desc: 'Every printed RMSE lies below the smallest value its own correlation allows, for either reading of the paper’s spread.',
  xDomain: [0.58, 0.86],
  yDomain: [0, 1.45],
  series: [
    { name: 'Table 2 as printed', x: T2.map((r) => r[2]), y: T2.map((r) => r[7]), kind: 'dots', size: 4 },
    { name: 'floor if the spread is 1.58', x: rr, y: rr.map((r) => floor(sdIfVariance, r)), colour: 'var(--c-tools)' },
    { name: 'floor if the spread is 0.53', x: rr, y: rr.map((r) => floor(sdLn, r)), colour: 'var(--ink)', dash: '5 4' },
  ],
});

// ---------------------------------------------------------------- inject
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'variogram', figure(fig1, 'Figure 1. The tool’s experimental semivariogram for 60 samples drawn from a known spherical variogram (nugget 1500, partial sill 8500, range 180 m), with all three models fitted by weighted least squares. The spherical model wins on weighted sum of squares and recovers a range of 193 m.'));
md = inject(md, 'spread', figure(fig2, 'Figure 2. Three models by four azimuths, all fitted to the same isotropic data set. The fitted range runs from 93 to 407 metres — a factor of 4.4 — while every one of the twelve leave-one-out RMSE values stays within 3 per cent of 71 ppm. Model choice and direction move the variogram far more than they move the answer.'));
md = inject(md, 'floor', figure(fig3, 'Figure 3. The paper’s twelve printed RMSE values against the lower limit s√(1−r²) that their own correlations impose. The upper curve uses the smallest spread the paper’s Table 1 can be read as giving (1.58); the lower dashed curve uses the spread of the natural logarithm of the grades (0.53). Every printed point sits below the upper curve.'));
fs.writeFileSync(ART, md);

// ---------------------------------------------------------------- numbers quoted in the article
const log = [];
log.push(`Table 1 read two ways: CV x mean = ${sdFromCv.toFixed(4)}; (CV x mean)^2 = ${(sdFromCv ** 2).toFixed(4)} (printed Std. Dev cell 6.26); sqrt(printed variance) = ${sdIfVariance.toFixed(4)}`);
log.push(`Popoviciu bound on the variance = ${popoviciu.toFixed(3)}; population sd <= ${Math.sqrt(popoviciu).toFixed(4)}; sample sd (n=80) <= ${Math.sqrt((popoviciu * T1.n) / (T1.n - 1)).toFixed(4)}; 6.26^2 = ${(6.26 ** 2).toFixed(2)} = ${(6.26 ** 2 / popoviciu).toFixed(3)}x the bound`);
log.push(`r^2 mismatch: spherical 135, printed ${T2[3][3]}, r^2 = ${(T2[3][2] ** 2).toFixed(4)}, sqrt(printed r^2) = ${Math.sqrt(T2[3][3]).toFixed(4)}; worst of the other eleven = ${Math.max(...T2.filter((_, i) => i !== 3).map(([, , r, r2]) => Math.abs(r * r - r2))).toFixed(4)}`);
for (const s of [[6.26, '6.26'], [sdFromCv, '2.5036'], [sdIfVariance, '1.5811'], [sdLn, '0.5296 (log scale)']]) {
  const worst = Math.max(...T2.map(([, , r, , , , , rmse]) => floor(s[0], r) / rmse));
  const fails = T2.filter(([, , r, , , , , rmse]) => rmse < floor(s[0], r)).length;
  log.push(`reading the spread as ${s[1]}: ${fails} of 12 rows below their floor, worst row ${worst.toFixed(2)}x below`);
}
log.push(`largest spread consistent with every row = ${maxSd.toFixed(4)} -> CV at most ${((maxSd / T1.mean) * 100).toFixed(1)} %`);
log.push(`example data: n ${samples.length}, variance ${varData.toFixed(1)} ppm^2, population sd ${sdData.toFixed(3)} ppm, lag width ${sug.width} m x ${sug.count}, ${omni.lags.length} lags from ${omni.pairs} pairs`);
for (const t of K.MODELS) { const f = all.fits[t], c = omniCv[t]; log.push(`omni ${t}: nugget ${f.model.nugget.toFixed(1)} psill ${f.model.psill.toFixed(1)} range ${f.model.range.toFixed(1)} wss ${f.wss.toExponential(3)} | LOO r ${c.r.toFixed(4)} rmse ${c.rmse.toFixed(3)} me ${c.meanError.toFixed(3)} msdr ${c.msdr.toFixed(3)} floor ${floor(sdData, c.r).toFixed(3)}`); }
log.push(`best omni model: ${all.best}`);
log.push(`12 isotropic cells: r ${sR.lo.toFixed(4)}-${sR.hi.toFixed(4)} (spread ${sR.spread.toFixed(4)}); rmse ${sRmse.lo.toFixed(3)}-${sRmse.hi.toFixed(3)} (${((sRmse.spread / (sRmse.lo + sRmse.spread / 2)) * 100).toFixed(1)} % of its mid); range ${sRange.lo.toFixed(1)}-${sRange.hi.toFixed(1)} m (${(sRange.hi / sRange.lo).toFixed(2)}x)`);
log.push(`msdr across the 12 cells: ${Math.min(...cells.map((c) => c.cv.msdr)).toFixed(3)} to ${Math.max(...cells.map((c) => c.cv.msdr)).toFixed(3)}`);
log.push(`paper: r spread ${paperR.spread.toFixed(3)}; rmse spread ${paperRmse.spread.toFixed(3)} = ${((paperRmse.spread / (T2.reduce((a, r) => a + r[7], 0) / 12)) * 100).toFixed(1)} % of its mean`);
for (const t of K.MODELS) log.push(`krige (200,200) ${t}: estimate ${pt[t].estimate.toFixed(2)} sd ${pt[t].sd.toFixed(2)} mu ${pt[t].lagrange.toFixed(2)} largest weight ${Math.max(...pt[t].weights.map((w) => w.w)).toFixed(4)}`);
const est = K.MODELS.map((t) => pt[t].estimate), sds = K.MODELS.map((t) => pt[t].sd);
log.push(`estimate spread ${(((Math.max(...est) - Math.min(...est)) / Math.min(...est)) * 100).toFixed(2)} %, kriging sd spread ${(((Math.max(...sds) - Math.min(...sds)) / Math.min(...sds)) * 100).toFixed(1)} %`);
console.log(log.join('\n'));
