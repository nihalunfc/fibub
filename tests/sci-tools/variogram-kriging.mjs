// #T1530 Variogram and ordinary-kriging fitter. Everything here is pinned to something that cannot drift:
// the algebra of the three variogram models, the properties of the ordinary-kriging system (weights sum to
// one, exactness at a sample, a pure nugget giving the mean), a fully hand-computable two-sample example, a
// model fitted back from lags it generated itself, and the covariance form of the same kriging system solved
// independently inside this file. The example data is fixed in the library, so the few numbers taken from it
// are regression values, not fits of anything measured.
import * as K from '../../src/lib/sci/kriging.ts';

// Ordinary kriging written the other way round: in covariances instead of semivariances.
//   Σ_j w_j C(h_ij) + m = C(h_i0),  Σ w_j = 1,  σ² = C(0) − Σ_i w_i C(h_i0) − m   (m = −λ)
// Same answer, different arithmetic, so it is a real check on krige().
function krigeByCovariance(samples, model, x, y) {
  const n = samples.length, S = K.sill(model), A = [], b = [];
  const d = (a, c) => Math.hypot(a.x - c.x, a.y - c.y);
  for (let i = 0; i < n; i++) {
    const row = [];
    for (let j = 0; j < n; j++) row.push(K.covariance(model, d(samples[i], samples[j])));
    row.push(1); A.push(row);
    b.push(K.covariance(model, d(samples[i], { x, y })));
  }
  A.push([...new Array(n).fill(1), 0]); b.push(1);
  const s = K.solve(A, b);
  if (!s) return null;
  const w = s.slice(0, n), m = s[n];
  let est = 0, c = 0;
  for (let i = 0; i < n; i++) { est += w[i] * samples[i].v; c += w[i] * b[i]; }
  return { estimate: est, variance: S - c - m, w };
}

export default async (check, h) => {
  const T = 'variogram-kriging: ';

  // ---------------------------------------------------------------- the models
  // Written with the practical range a: spherical reaches the sill exactly at a; exponential and Gaussian
  // reach 1 − e⁻³ = 95.02 % of the partial sill there, which fixes the textbook scales at a/3 and a/√3.
  const m = { type: 'spherical', nugget: 2, psill: 8, range: 100 };
  check(T + 'γ(0) = 0 for every model, so kriging can be exact at a sample', K.MODELS.every((t) => K.gamma({ type: t, nugget: 5, psill: 7, range: 50 }, 0) === 0));
  h.near(T + 'spherical: the sill exactly at the range', K.gamma(m, 100), 10, 1e-14);
  check(T + 'spherical: flat at the sill past the range', [100.0001, 150, 1e6].every((d) => K.gamma(m, d) === 10));
  h.near(T + 'spherical: 1.5t − 0.5t³, so 0.6875 of the partial sill at half the range', K.shape('spherical', 50, 100), 0.6875, 1e-15);
  h.near(T + 'spherical: 0.14875 of the partial sill at a tenth of the range', K.shape('spherical', 10, 100), 1.5 * 0.1 - 0.5 * 0.001, 1e-15);
  const E95 = 1 - Math.exp(-3);
  h.near(T + 'exponential: 1 − e⁻³ = 95.02 % of the partial sill at the range', K.shape('exponential', 100, 100), E95, 1e-15);
  h.near(T + 'gaussian: 1 − e⁻³ = 95.02 % of the partial sill at the range', K.shape('gaussian', 100, 100), E95, 1e-15);
  h.near(T + 'exponential: the same as 1 − exp(−h / s) with the scale s = a / 3', K.shape('exponential', 37, 100), 1 - Math.exp(-37 / (100 / 3)), 1e-15);
  h.near(T + 'gaussian: the same as 1 − exp(−(h / s)²) with the scale s = a / √3', K.shape('gaussian', 37, 100), 1 - Math.exp(-((37 / (100 / Math.sqrt(3))) ** 2)), 1e-15);
  check(T + 'every model rises with distance and never passes its sill', K.MODELS.every((t) => {
    const mm = { type: t, nugget: 1.5, psill: 6, range: 80 };
    let last = -1, ok = true;
    for (let d = 0; d <= 400; d += 0.5) { const g = K.gamma(mm, d); if (g < last - 1e-12 || g > 7.5 + 1e-12) ok = false; last = g; }
    return ok && K.gamma(mm, 0.0001) > 1.5;      // the nugget appears as soon as h > 0
  }));
  h.near(T + 'covariance is sill − semivariance, and C(0) is the sill', K.covariance(m, 0) - K.sill(m) + K.covariance(m, 60) + K.gamma(m, 60) - 10, 0, 1e-14);

  // ------------------------------------------------- experimental semivariogram
  // Three samples in a row: 1 at x = 0, 2 at x = 1, 4 at x = 2. Pairs: (1,2) h = 1, (2,4) h = 1, (1,4) h = 2.
  // Lag 1 holds two pairs: γ = (1² + 2²) / (2 × 2) = 1.25. Lag 2 holds one: γ = 3² / 2 = 4.5.
  {
    const s = [{ x: 0, y: 0, v: 1 }, { x: 1, y: 0, v: 2 }, { x: 2, y: 0, v: 4 }];
    const e = K.experimental(s, { width: 1, count: 3 });
    check(T + 'hand-computed semivariogram: 2 pairs at h = 1 and 1 pair at h = 2', e.lags.length === 2 && e.lags[0].n === 2 && e.lags[1].n === 1 && e.pairs === 3);
    h.near(T + 'hand-computed semivariance of lag 1 is 1.25', e.lags[0].g, 1.25, 1e-15);
    h.near(T + 'hand-computed semivariance of lag 2 is 4.5', e.lags[1].g, 4.5, 1e-15);
    h.near(T + 'hand-computed mean distance of lag 1 is 1', e.lags[0].h, 1, 1e-15);
    h.near(T + 'sample variance of 1, 2 and 4 is 7/3', e.variance, 7 / 3, 1e-15);
    check(T + 'a pair exactly at the lag width falls in the lower lag', K.experimental(s, { width: 1, count: 3 }).lags[0].to === 1 && K.experimental([{ x: 0, y: 0, v: 0 }, { x: 1, y: 0, v: 2 }], { width: 1, count: 2 }).lags.length === 1);
  }
  // Every pair is counted once: n(n − 1) / 2.
  {
    const s = K.parseSamples(K.EXAMPLE).samples;
    const e = K.experimental(s, { width: 1e6, count: 1 });
    check(T + 'every pair is used once with one huge lag: n(n − 1)/2 = 1770', e.pairs === 1770 && e.lags[0].n === 1770);
    h.near(T + 'one huge lag gives the mean of all half-squared differences', e.lags[0].g, (() => { let t = 0, c = 0; for (let i = 0; i < s.length; i++) for (let j = i + 1; j < s.length; j++) { t += (s[i].v - s[j].v) ** 2; c++; } return t / (2 * c); })(), 1e-9);
  }
  // Directional: a cross of four points. Azimuth is clockwise from north, and a direction and its
  // opposite are the same lag, so 090 ± 10 keeps only the east-west pairs.
  {
    const cross = [{ x: 0, y: 0, v: 1 }, { x: 10, y: 0, v: 3 }, { x: 0, y: 10, v: 2 }, { x: -10, y: 0, v: 5 }];
    const omni = K.experimental(cross, { width: 10, count: 3 });
    const ew = K.experimental(cross, { width: 10, count: 3, azimuth: 90, tolerance: 10 });
    const ns = K.experimental(cross, { width: 10, count: 3, azimuth: 0, tolerance: 10 });
    check(T + 'omnidirectional keeps all 6 pairs; east-west keeps 3; north-south keeps 1', omni.lags.reduce((a, l) => a + l.n, 0) === 6 && ew.lags.reduce((a, l) => a + l.n, 0) === 3 && ns.lags.reduce((a, l) => a + l.n, 0) === 1);
    h.near(T + 'east-west lag 1 holds the two 10 m pairs: γ = (2² + 4²) / 4 = 5', ew.lags[0].g, 5, 1e-15);
    h.near(T + 'east-west lag 2 is the 20 m pair across the middle: γ = 2² / 2 = 2', ew.lags[1].g, 2, 1e-15);
    h.near(T + 'north-south lag 1 is the single 10 m pair: γ = 1² / 2 = 0.5', ns.lags[0].g, 0.5, 1e-15);
    check(T + 'azimuth 090 and 270 are the same line', JSON.stringify(K.experimental(cross, { width: 10, count: 3, azimuth: 270, tolerance: 10 }).lags) === JSON.stringify(ew.lags));
    check(T + 'a bandwidth throws out pairs that stray sideways', K.experimental([{ x: 0, y: 0, v: 1 }, { x: 100, y: 40, v: 3 }], { width: 200, count: 2, azimuth: 90, tolerance: 45, bandwidth: 30 }).lags.length === 0 && K.experimental([{ x: 0, y: 0, v: 1 }, { x: 100, y: 40, v: 3 }], { width: 200, count: 2, azimuth: 90, tolerance: 45, bandwidth: 60 }).lags.length === 1);
  }

  // ------------------------------------------------------------ the linear solver
  {
    const A = [[2, 1, -1], [-3, -1, 2], [-2, 1, 2]], b = [8, -11, -3];
    const x = K.solve(A, b);
    check(T + 'Gaussian elimination with partial pivoting solves the textbook 3 × 3 (2, 3, −1)', x && Math.abs(x[0] - 2) < 1e-12 && Math.abs(x[1] - 3) < 1e-12 && Math.abs(x[2] + 1) < 1e-12);
    check(T + 'the solver pivots: a zero in the first position is no trouble', (() => { const s = K.solve([[0, 1], [1, 0]], [2, 3]); return s && Math.abs(s[0] - 3) < 1e-15 && Math.abs(s[1] - 2) < 1e-15; })());
    check(T + 'a singular matrix gives null, not a wrong answer', K.solve([[1, 2], [2, 4]], [1, 2]) === null);
  }

  // --------------------------------------------------------- fitting by weighted LS
  // Lags generated from a known model must be fitted back to it, with a weighted sum of squares of zero.
  for (const t of K.MODELS) {
    const truth = { type: t, nugget: 2, psill: 8, range: 150 };
    const lags = [];
    for (let d = 10; d <= 300; d += 10) lags.push({ from: d - 5, to: d + 5, h: d, n: 100, g: K.gamma(truth, d) });
    const f = K.fitModel(lags, t);
    h.near(T + t + ': the nugget comes back from its own lags', f.model.nugget, 2, 1e-4);
    h.near(T + t + ': the partial sill comes back', f.model.psill, 8, 1e-4);
    h.rel(T + t + ': the range comes back', f.model.range, 150, 1e-5);
    check(T + t + ': the weighted sum of squares is zero for a perfect fit', f.wss < 1e-16);
    check(T + 'fitAll picks the right shape when the lags came from ' + t, K.fitAll(lags).best === t);
  }
  {
    // The weighted sum of squares is Σ n (γ̂ − γ)², so a lag with more pairs pulls harder.
    const lags = [{ from: 0, to: 10, h: 5, n: 1, g: 10 }, { from: 10, to: 20, h: 15, n: 99, g: 1 }];
    const mm = { type: 'spherical', nugget: 1, psill: 0, range: 50 };
    h.near(T + 'weighted sum of squares counts the pairs: 1 × 81 + 99 × 0 = 81', K.wss(lags, mm), 81, 1e-12);
    const f = K.fitModel(lags, 'spherical', { psill: 0, range: 50 });
    h.near(T + 'with a pure nugget held, the fit is the pair-weighted mean semivariance', f.model.nugget, (1 * 10 + 99 * 1) / 100, 1e-12);
  }
  {
    const lags = [];
    for (let d = 10; d <= 300; d += 10) lags.push({ from: d - 5, to: d + 5, h: d, n: 50, g: K.gamma({ type: 'spherical', nugget: 3, psill: 7, range: 120 }, d) });
    check(T + 'a parameter the user pins is used exactly as given', (() => {
      const a = K.fitModel(lags, 'spherical', { nugget: 5 }), b = K.fitModel(lags, 'spherical', { range: 200 }), c = K.fitModel(lags, 'spherical', { nugget: 1, psill: 2, range: 90 });
      return a.model.nugget === 5 && b.model.range === 200 && c.model.nugget === 1 && c.model.psill === 2 && c.model.range === 90;
    })());
    check(T + 'a nugget or sill that wants to go negative is held at zero', (() => {
      const f = K.fitModel([{ from: 0, to: 10, h: 10, n: 10, g: 5 }, { from: 10, to: 20, h: 20, n: 10, g: 1 }], 'spherical');
      return f.model.nugget >= 0 && f.model.psill >= 0;
    })());
  }

  // ---------------------------------------------------- ordinary kriging properties
  const { samples } = K.parseSamples(K.EXAMPLE);
  check(T + 'the example reads as 60 samples with a header and no bad lines', samples.length === 60 && K.parseSamples(K.EXAMPLE).bad.length === 0 && K.parseSamples(K.EXAMPLE).header.join() === 'x,y,zinc_ppm');
  const fit = K.fitAll(K.experimental(samples, K.suggest(samples)).lags);
  const model = fit.fits.spherical.model;

  // 1. The weights of ordinary kriging always sum to one — that is the whole point of the constraint.
  {
    let worst = 0;
    for (const t of K.MODELS) for (const [x, y] of [[0, 0], [250, 200], [411, 419], [100, 300], [-80, -80], [900, 900], [205.5, 210.5]]) {
      const r = K.krige(samples, { ...model, type: t }, x, y, { maxPoints: 16 });
      worst = Math.max(worst, Math.abs(r.weights.reduce((a, q) => a + q.w, 0) - 1));
    }
    h.near(T + 'kriging weights sum to 1 at every test point, for all three models', worst, 0, 1e-10);
  }
  // 2. Exactness: at a sample the estimate is that sample's value and the variance is zero.
  {
    let worstV = 0, worstE = 0;
    for (const s of samples) { const r = K.krige(samples, model, s.x, s.y, { maxPoints: 16 }); worstE = Math.max(worstE, Math.abs(r.estimate - s.v)); worstV = Math.max(worstV, r.variance); }
    h.near(T + 'kriging at each of the 60 samples returns that sample exactly', worstE, 0, 1e-9);
    h.near(T + 'and the kriging variance there is zero', worstV, 0, 1e-9);
    check(T + 'a point on a sample is reported as exact, with all the weight on it', (() => { const r = K.krige(samples, model, samples[7].x, samples[7].y, { maxPoints: 16 }); return r.exact && r.weights[0].index === 7 && r.weights[0].w === 1 && r.weights.slice(1).every((q) => q.w === 0); })());
  }
  // 3. A pure nugget model: every sample gets the same weight and the estimate is the plain mean.
  {
    const pure = { type: 'spherical', nugget: 7.5, psill: 0, range: 40 };
    const r = K.krige(samples, pure, 250, 200);
    const mean = samples.reduce((a, s) => a + s.v, 0) / samples.length;
    h.near(T + 'a pure nugget gives every sample the same weight 1/n', Math.max(...r.weights.map((q) => Math.abs(q.w - 1 / 60))), 0, 1e-12);
    h.near(T + 'a pure nugget estimate is the mean of the samples', r.estimate, mean, 1e-9);
    h.near(T + 'a pure nugget kriging variance is c0 (1 + 1/n)', r.variance, 7.5 * (1 + 1 / 60), 1e-9);
    h.near(T + 'and its Lagrange multiplier is c0 / n', r.lagrange, 7.5 / 60, 1e-12);
    check(T + 'a pure nugget is the same estimate wherever you stand', [[0, 0], [1000, -400], [250, 200]].every(([x, y]) => Math.abs(K.krige(samples, pure, x, y).estimate - mean) < 1e-9));
  }
  // 4. A fully hand-computable example. Samples 1 at (0, 0) and 3 at (0, 2); spherical, no nugget,
  //    partial sill 1, range 4. γ(1) = 1.5(0.25) − 0.5(0.25)³·… = 0.3671875, γ(2) = 0.6875.
  //    By symmetry w = (½, ½), so the estimate is 2; μ = γ(1) − ½γ(2) = 0.0234375 and
  //    σ² = 2γ(1) − ½γ(2) = 0.390625 exactly.
  {
    const hs = [{ x: 0, y: 0, v: 1 }, { x: 0, y: 2, v: 3 }];
    const hm = { type: 'spherical', nugget: 0, psill: 1, range: 4 };
    h.near(T + 'hand example: γ(1) = 0.3671875', K.gamma(hm, 1), 0.3671875, 1e-15);
    h.near(T + 'hand example: γ(2) = 0.6875', K.gamma(hm, 2), 0.6875, 1e-15);
    const r = K.krige(hs, hm, 0, 1);
    h.near(T + 'hand example: the midpoint estimate is 2', r.estimate, 2, 1e-14);
    h.near(T + 'hand example: both weights are exactly a half', Math.abs(r.weights[0].w - 0.5) + Math.abs(r.weights[1].w - 0.5), 0, 1e-14);
    h.near(T + 'hand example: μ = γ(1) − γ(2)/2 = 0.0234375', r.lagrange, 0.0234375, 1e-14);
    h.near(T + 'hand example: σ² = 2γ(1) − γ(2)/2 = 0.390625', r.variance, 0.390625, 1e-14);
    h.near(T + 'hand example: the standard deviation is √0.390625 = 0.625', r.sd, 0.625, 1e-14);
    // Off the midpoint, closer to the 1: the estimate must fall below 2 and the weights still sum to 1.
    const o = K.krige(hs, hm, 0, 0.5);
    check(T + 'hand example: nearer the low sample the estimate drops below the midpoint', o.estimate < r.estimate && o.estimate > 1 && Math.abs(o.weights[0].w + o.weights[1].w - 1) < 1e-14);
  }
  // 5. The same system solved in covariances instead of semivariances gives the same answer.
  {
    const sub = samples.slice(0, 9);
    let worst = 0, worstV = 0;
    for (const t of K.MODELS) for (const [x, y] of [[250, 200], [40, 60], [-30, 500]]) {
      const mm = { ...model, type: t };
      const a = K.krige(sub, mm, x, y), b = krigeByCovariance(sub, mm, x, y);
      worst = Math.max(worst, Math.abs(a.estimate - b.estimate));
      worstV = Math.max(worstV, Math.abs(a.variance - b.variance) / b.variance);
    }
    h.near(T + 'the covariance form of the kriging system gives the same estimate', worst, 0, 1e-8);
    h.near(T + 'and the same kriging variance', worstV, 0, 1e-9);
  }
  // 6. The kriging system is actually satisfied, and the variance grows as you walk away from the data.
  {
    const r = K.krige(samples, model, 250, 200, { maxPoints: 10 });
    const used = r.weights.map((q) => samples[q.index]);
    let worst = 0;
    for (let i = 0; i < used.length; i++) {
      let s = r.lagrange;
      for (let j = 0; j < used.length; j++) s += r.weights[j].w * K.gamma(model, Math.hypot(used[i].x - used[j].x, used[i].y - used[j].y));
      worst = Math.max(worst, Math.abs(s - K.gamma(model, r.weights[i].d)));
    }
    h.near(T + 'every row of the kriging system is satisfied', worst, 0, 1e-8);
    const far = [0, 200, 600, 2000].map((d) => K.krige(samples, model, 205 + d, 210, { maxPoints: 16 }).variance);
    check(T + 'the kriging variance grows with distance from the data and never passes the sill plus the nugget', far[0] < far[1] && far[1] < far[2] && far[2] <= far[3] + 1e-9 && far[3] <= K.sill(model) + model.nugget + 1e-6);
    check(T + 'maxPoints and maxDistance limit the neighbours used', K.krige(samples, model, 250, 200, { maxPoints: 5 }).n === 5 && K.krige(samples, model, 250, 200, { maxDistance: 60 }).weights.every((q) => q.d <= 60));
    check(T + 'one neighbour on its own gives that value and the variance 2γ(h)', (() => { const r = K.krige(samples, model, 250, 200, { maxPoints: 1 }); return r.n === 1 && r.estimate === samples[r.weights[0].index].v && Math.abs(r.variance - 2 * K.gamma(model, r.weights[0].d)) < 1e-9; })());
  }

  // ------------------------------------------------------- leave-one-out validation
  {
    // With a pure nugget, leaving one sample out and kriging its place must give the mean of the other 59.
    const pure = { type: 'spherical', nugget: 4, psill: 0, range: 30 };
    const cv = K.crossValidate(samples, pure);
    const total = samples.reduce((a, s) => a + s.v, 0);
    h.near(T + 'leave-one-out with a pure nugget is the mean of the other 59 samples', Math.max(...cv.rows.map((r) => Math.abs(r.estimate - (total - r.sample.v) / 59))), 0, 1e-9);
    check(T + 'cross-validation covers every sample', cv.n === 60 && cv.skipped === 0 && cv.rows.every((r, i) => r.index === i));
    h.near(T + 'its RMSE is the root mean square of its own errors', cv.rmse, Math.sqrt(cv.rows.reduce((a, r) => a + r.error ** 2, 0) / 60), 1e-12);
    h.near(T + 'its mean error is the mean of its own errors', cv.meanError, cv.rows.reduce((a, r) => a + r.error, 0) / 60, 1e-12);
    h.near(T + 'the mean standardised squared error is mean(error² / variance)', cv.msdr, cv.rows.reduce((a, r) => a + (r.error / r.sd) ** 2, 0) / 60, 1e-9);
  }
  {
    // A perfect straight-line relation between truth and estimate must give r = 1; a pure nugget, r = 0
    // is not guaranteed, but the correlation must be a proper Pearson coefficient in [−1, 1].
    const cv = K.crossValidate(samples, model, { maxPoints: 16 });
    const mx = cv.rows.reduce((a, r) => a + r.sample.v, 0) / cv.n, my = cv.rows.reduce((a, r) => a + r.estimate, 0) / cv.n;
    let sxy = 0, sxx = 0, syy = 0;
    for (const r of cv.rows) { sxy += (r.sample.v - mx) * (r.estimate - my); sxx += (r.sample.v - mx) ** 2; syy += (r.estimate - my) ** 2; }
    h.near(T + 'the cross-validation correlation is the Pearson r of truth against estimate', cv.r, sxy / Math.sqrt(sxx * syy), 1e-12);
    check(T + 'the correlation sits inside [−1, 1]', cv.r > -1.0000001 && cv.r < 1.0000001);
    check(T + 'every standardised error is the error over its own kriging standard deviation', cv.rows.every((r) => Math.abs(r.standard * r.sd - r.error) < 1e-9));
  }

  // --------------------------------------------- the example data (fixed, so these are regressions)
  {
    const sg = K.suggest(samples);
    check(T + 'the suggested lag width and count cover half the widest separation', sg.width === 20 && sg.count === 13);
    check(T + 'a few samples spread far apart still get lags with pairs in them', (() => {
      const s4 = [{ x: 0, y: 0, v: 1 }, { x: 0, y: 2, v: 3 }, { x: 2, y: 0, v: 5 }, { x: 2, y: 2, v: 7 }];
      const g = K.suggest(s4), e4 = K.experimental(s4, g);
      return e4.lags.length === 2 && e4.lags.reduce((a, l) => a + l.n, 0) === 6;
    })());
    check(T + 'the extent reports the closest and the widest pair', (() => { const x = K.extent(samples); return x.minDist === 3 && Math.abs(x.maxDist - 526.43) < 0.01 && x.width === 411 && x.height === 412; })());
    const e = K.experimental(samples, sg);
    check(T + 'the example gives 13 lags from 1770 pairs', e.lags.length === 13 && e.pairs === 1770);
    h.rel(T + 'example lag 1: 13 pairs, mean distance 11.3 m, semivariance 2328 ppm²', e.lags[0].g, 2328.2, 1e-3);
    check(T + 'example lag 1 pair count and mean distance', e.lags[0].n === 13 && Math.abs(e.lags[0].h - 11.3) < 0.05);
    h.rel(T + 'example: the spherical model fits best, nugget 2214 ppm²', fit.fits.spherical.model.nugget, 2214.1, 1e-3);
    h.rel(T + 'example: partial sill 8450 ppm²', fit.fits.spherical.model.psill, 8450.4, 1e-3);
    h.rel(T + 'example: range 192.6 m', fit.fits.spherical.model.range, 192.6, 1e-3);
    check(T + 'example: spherical beats exponential and Gaussian on weighted sum of squares', fit.best === 'spherical' && fit.fits.spherical.wss < fit.fits.exponential.wss && fit.fits.spherical.wss < fit.fits.gaussian.wss);
    h.rel(T + 'example: the fitted sill is close to the sample variance', K.sill(model) / e.variance, 1.0275, 1e-3);
    const r = K.krige(samples, model, 250, 200, { maxPoints: 16 });
    h.rel(T + 'example: kriging at (250, 200) gives 998.3 ppm', r.estimate, 998.32, 1e-4);
    h.rel(T + 'example: with a kriging standard deviation of 70.0 ppm', r.sd, 70.019, 1e-3);
    const cv = K.crossValidate(samples, model, { maxPoints: 16 });
    h.near(T + 'example: cross-validation mean error −1.97 ppm', cv.meanError, -1.974, 0.01);
    h.rel(T + 'example: cross-validation RMSE 72.4 ppm', cv.rmse, 72.355, 1e-3);
    h.rel(T + 'example: cross-validation correlation 0.698', cv.r, 0.69818, 1e-3);
    h.rel(T + 'example: mean standardised squared error 0.973, near the 1 a right variance model gives', cv.msdr, 0.97270, 1e-3);
  }

  // ------------------------------------------------------------------ grid and parsing
  {
    const g = K.krigeGrid(samples, model, { x0: 0, x1: 400, y0: 0, y1: 400, nx: 5, ny: 5 }, { maxPoints: 12 });
    check(T + 'the grid is nx by ny with no failures', g.nx === 5 && g.ny === 5 && g.est.length === 25 && g.failed === 0 && g.xs.join() === '0,100,200,300,400');
    check(T + 'every grid estimate lies inside the range of the data', [...g.est].every((v) => v >= Math.min(...samples.map((s) => s.v)) - 1e-9 && v <= Math.max(...samples.map((s) => s.v)) + 1e-9));
    const one = K.krigeGrid(samples, model, { x0: samples[0].x, x1: samples[0].x, y0: samples[0].y, y1: samples[0].y, nx: 1, ny: 1 });
    h.near(T + 'a one-node grid on a sample gives that sample back with sd 0', Math.abs(one.est[0] - samples[0].v) + one.sd[0], 0, 1e-9);
  }
  {
    const p = K.parseSamples('east north grade\n10 20 3.5\n30 40 5\nnot a row\n50 60 7 hole-3');
    check(T + 'samples read with a header, a label and a line that is not data', p.samples.length === 3 && p.samples[1].x === 30 && p.samples[1].v === 5 && p.samples[2].label === 'hole-3' && p.bad.join() === '3');
    check(T + 'tabs, semicolons and commas all work as separators', K.parseSamples('1.5\t2\t3').samples[0].x === 1.5 && K.parseSamples('1.5;2;3').samples[0].v === 3 && K.parseSamples('1.5,2,3').samples[0].y === 2);
    const l = K.parseLags('h,pairs,gamma\n10,20,0.5\n20,30,0.9\nrubbish\n30,0,1');
    check(T + 'a lag table can be pasted straight in', l.lags.length === 2 && l.lags[0].n === 20 && l.lags[1].g === 0.9 && l.bad.length === 2);
    const l2 = K.parseLags('10 0.5\n20 0.9');
    check(T + 'a two-column lag table counts every lag once', l2.lags.length === 2 && l2.lags[0].n === 1 && l2.lags[0].g === 0.5);
    const d = K.mergeDuplicates([{ x: 1, y: 1, v: 10 }, { x: 1, y: 1, v: 20 }, { x: 2, y: 2, v: 5 }]);
    check(T + 'samples at the same place are averaged so the kriging system stays solvable', d.samples.length === 2 && d.samples[0].v === 15 && d.merged === 1);
    check(T + 'two samples at the same place would otherwise make the system singular', K.krige([{ x: 1, y: 1, v: 10 }, { x: 1, y: 1, v: 20 }, { x: 5, y: 5, v: 5 }], model, 3, 3) === null);
  }

  // ------------------- the cross-validation error floor (added with the kriging RMSE article, 2026-12-08)
  // For ANY estimator of values t with correlation r, RMSE² >= s_t²(1 − r²), where s_t is the population
  // standard deviation of t. Equality holds exactly when the estimate is the best affine rescaling of t:
  // e = mean(t) + r²(t − mean(t)) + r s_t sqrt(1 − r²) u, for a zero-mean u orthogonal to t with s_u = 1.
  {
    const t = [1, 2, 3, 4], u = [1, -1, -1, 1];              // u: zero mean, orthogonal to t, population sd 1
    const mt = 2.5, st = Math.sqrt(1.25), r = 0.6;
    const e = t.map((v, i) => mt + r * r * (v - mt) + r * st * Math.sqrt(1 - r * r) * u[i]);
    const me = e.reduce((a, v) => a + v, 0) / 4;
    let sxy = 0, sxx = 0, syy = 0, sq = 0;
    for (let i = 0; i < 4; i++) { sxy += (t[i] - mt) * (e[i] - me); sxx += (t[i] - mt) ** 2; syy += (e[i] - me) ** 2; sq += (e[i] - t[i]) ** 2; }
    h.near(T + 'the equality case of the error floor has correlation exactly r', sxy / Math.sqrt(sxx * syy), r, 1e-12);
    h.near(T + 'and its RMSE is exactly s sqrt(1 − r²)', Math.sqrt(sq / 4), st * Math.sqrt(1 - r * r), 1e-12);
  }
  {
    // The tool's own leave-one-out output must obey the same floor, for all three fitted models.
    const lags = K.experimental(samples, K.suggest(samples)).lags, fits = K.fitAll(lags).fits;
    const mean = samples.reduce((a, s) => a + s.v, 0) / samples.length;
    const sPop = Math.sqrt(samples.reduce((a, s) => a + (s.v - mean) ** 2, 0) / samples.length);
    let tightest = Infinity;
    for (const type of K.MODELS) {
      const cv = K.crossValidate(samples, fits[type].model);
      const fl = sPop * Math.sqrt(1 - cv.r * cv.r);
      check(T + `leave-one-out RMSE clears its own floor s sqrt(1 − r²) (${type})`, cv.rmse >= fl - 1e-9);
      tightest = Math.min(tightest, cv.rmse / fl);
    }
    check(T + 'kriging sits close to that floor, within a tenth of a per cent on the example data', tightest > 1 - 1e-9 && tightest < 1.001);
  }
};
