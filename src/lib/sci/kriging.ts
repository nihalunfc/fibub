// Experimental semivariograms, weighted-least-squares model fitting and ordinary kriging.
// Plain TypeScript, no DOM. Checks in tests/sci-tools/variogram-kriging.mjs.
//
// Conventions used throughout (and documented on the tool page):
//   * Semivariance of a lag: γ̂(h) = (1 / 2N) Σ (z_i − z_j)² over the N pairs in that lag.
//   * A model is written with a nugget c0, a partial sill c and a RANGE a, where a is the
//     practical (effective) range: the distance at which the model has reached its sill, or
//     95 % of it for the models that only approach it.
//       spherical    γ(h) = c0 + c [1.5 (h/a) − 0.5 (h/a)³]  for h ≤ a, c0 + c for h > a
//       exponential  γ(h) = c0 + c [1 − exp(−3 h / a)]        → 1 − e⁻³ = 95.02 % of c at h = a
//       gaussian     γ(h) = c0 + c [1 − exp(−3 h² / a²)]      → 1 − e⁻³ = 95.02 % of c at h = a
//     So the "scale" parameters of the textbook forms 1 − exp(−h/s) and 1 − exp(−(h/s)²)
//     are s = a / 3 (exponential) and s = a / √3 (Gaussian).
//   * γ(0) = 0 for every model, which is what makes kriging exact at a sample location.
// Ordinary kriging solves, for the chosen neighbours,
//     Σ_j w_j γ(h_ij) + μ = γ(h_i0)   for every i,   Σ_j w_j = 1,
// and the kriging variance is σ² = Σ_i w_i γ(h_i0) + μ.

import { num, parseTable } from './num.ts';

export type Sample = { x: number; y: number; v: number; label?: string };
export type ModelType = 'spherical' | 'exponential' | 'gaussian';
export const MODELS: ModelType[] = ['spherical', 'exponential', 'gaussian'];
export const MODEL_NAMES: Record<ModelType, string> = { spherical: 'Spherical', exponential: 'Exponential', gaussian: 'Gaussian' };

/** A variogram model. `range` is the practical range; `psill` the partial sill (sill − nugget). */
export interface Model { type: ModelType; nugget: number; psill: number; range: number }
/** Total sill: nugget + partial sill. */
export const sill = (m: Model) => m.nugget + m.psill;

/** The shape function of a model: 0 at h = 0, 1 at (or towards) the range. */
export function shape(type: ModelType, h: number, range: number): number {
  if (!(h > 0)) return 0;
  if (!(range > 0)) return 1;
  const t = h / range;
  if (type === 'spherical') return t >= 1 ? 1 : 1.5 * t - 0.5 * t * t * t;
  if (type === 'exponential') return 1 - Math.exp(-3 * t);
  return 1 - Math.exp(-3 * t * t);
}

/** Semivariance of a model at separation h. γ(0) = 0 always. */
export function gamma(m: Model, h: number): number {
  if (!(h > 0)) return 0;
  return m.nugget + m.psill * shape(m.type, h, m.range);
}

/** Covariance of the model at separation h: C(h) = sill − γ(h), with C(0) = sill. */
export const covariance = (m: Model, h: number) => sill(m) - gamma(m, h);

export const dist = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(a.x - b.x, a.y - b.y);

// ---------------------------------------------------------------- reading data

/** Samples read from pasted text: x, y, value, and an optional name in any other column. */
export function parseSamples(text: string): { samples: Sample[]; bad: number[]; header: string[] | null } {
  const rows = parseTable(text);
  let header: string[] | null = null;
  if (rows.length && rows[0].filter((c) => c !== '').some((c) => Number.isNaN(num(c)))) {
    // A first row with words in it is a header only if it is not simply a labelled sample.
    const r = rows[0];
    const nums = r.filter((c) => Number.isFinite(num(c))).length;
    if (nums < 3) { header = r.slice(); rows.shift(); }
  }
  const samples: Sample[] = [], bad: number[] = [];
  rows.forEach((r, i) => {
    const cells = r.filter((c) => c !== '');
    const nums = cells.filter((c) => Number.isFinite(num(c)));
    const words = cells.filter((c) => !Number.isFinite(num(c)));
    if (nums.length < 3) { if (cells.length) bad.push(i + 1); return; }
    const [x, y, v] = nums.slice(0, 3).map(num);
    samples.push({ x, y, v, label: words[0] });
  });
  return { samples, bad, header };
}

/** Samples at the same place cannot be kriged; average them and say how many were merged. */
export function mergeDuplicates(samples: Sample[]): { samples: Sample[]; merged: number } {
  const seen = new Map<string, { s: Sample; sum: number; n: number }>();
  for (const s of samples) {
    const k = `${s.x}|${s.y}`, e = seen.get(k);
    if (e) { e.sum += s.v; e.n++; } else seen.set(k, { s, sum: s.v, n: 1 });
  }
  let merged = 0;
  const out: Sample[] = [];
  for (const e of seen.values()) { if (e.n > 1) merged += e.n - 1; out.push({ ...e.s, v: e.sum / e.n }); }
  return { samples: out, merged };
}

/** A lag table pasted straight in: mean distance, pair count, semivariance (pairs may be left out). */
export function parseLags(text: string): { lags: Lag[]; bad: number[] } {
  const rows = parseTable(text);
  if (rows.length && rows[0].some((c) => c !== '' && Number.isNaN(num(c)))) rows.shift();
  const lags: Lag[] = [], bad: number[] = [];
  rows.forEach((r, i) => {
    const nums = r.filter((c) => c !== '' && Number.isFinite(num(c))).map(num);
    if (nums.length < 2) { if (r.some((c) => c !== '')) bad.push(i + 1); return; }
    const [h, b, c] = nums;
    // Two columns: distance and semivariance. Three: distance, pairs, semivariance.
    const n = nums.length >= 3 ? b : 1, g = nums.length >= 3 ? c : b;
    if (!(h > 0) || !(n > 0) || !(g >= 0)) { bad.push(i + 1); return; }
    lags.push({ from: h, to: h, h, n: Math.round(n), g });
  });
  return { lags, bad };
}

// ------------------------------------------------- experimental semivariogram

export interface Lag { from: number; to: number; h: number; n: number; g: number }
export interface LagOptions {
  width: number;
  count: number;
  /** Azimuth in degrees clockwise from north (the +y axis). Leave out for omnidirectional. */
  azimuth?: number | null;
  /** Half-angle tolerance in degrees around the azimuth. */
  tolerance?: number;
  /** Largest sideways distance from the search line, in data units. 0 or null: no limit. */
  bandwidth?: number | null;
}

export function extent(samples: Sample[]) {
  const xs = samples.map((s) => s.x), ys = samples.map((s) => s.y);
  const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
  let maxDist = 0, minDist = Infinity;
  for (let i = 0; i < samples.length; i++) for (let j = i + 1; j < samples.length; j++) {
    const d = dist(samples[i], samples[j]);
    maxDist = Math.max(maxDist, d);
    if (d > 0) minDist = Math.min(minDist, d);
  }
  if (!Number.isFinite(minDist)) minDist = 0;
  return { minX, maxX, minY, maxY, width: maxX - minX, height: maxY - minY, maxDist, minDist };
}

/** Sensible lag width and count from the data's own extent: bins out to half the widest separation. */
export function suggest(samples: Sample[]): { width: number; count: number } {
  const { maxDist, minDist } = extent(samples);
  // Pairs past half the widest separation are too few to trust, but the lags must still reach the
  // closest pairs, so a handful of samples spread far apart does not give an empty variogram.
  const reach = Math.max(maxDist / 2, minDist * 2);
  const raw = reach / 10;
  if (!(raw > 0)) return { width: 1, count: 10 };
  // Round the width to 1, 2 or 5 times a power of ten so the numbers on the page read well,
  // then take as many lags as it needs to cover half the widest separation.
  const p = Math.pow(10, Math.floor(Math.log10(raw)));
  const m = raw / p;
  const width = (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p;
  const count = Math.min(30, Math.max(5, Math.round(reach / width)));
  return { width, count };
}

/** The variance of the sample values (n − 1), the level a variogram usually flattens out at. */
export function sampleVariance(samples: Sample[]): number {
  const n = samples.length;
  if (n < 2) return 0;
  const m = samples.reduce((a, s) => a + s.v, 0) / n;
  return samples.reduce((a, s) => a + (s.v - m) ** 2, 0) / (n - 1);
}

const D = Math.PI / 180;

/** Experimental semivariogram: every pair binned by separation distance. */
export function experimental(samples: Sample[], opts: LagOptions): { lags: Lag[]; pairs: number; dropped: number; variance: number } {
  const { width, count } = opts;
  const az = opts.azimuth == null ? null : ((opts.azimuth % 180) + 180) % 180;
  const tol = opts.tolerance ?? 22.5, band = opts.bandwidth ?? 0;
  const sum = new Float64Array(count), sumH = new Float64Array(count), cnt = new Float64Array(count);
  let pairs = 0, dropped = 0;
  if (!(width > 0) || !(count > 0)) return { lags: [], pairs: 0, dropped: 0, variance: sampleVariance(samples) };
  for (let i = 0; i < samples.length; i++) for (let j = i + 1; j < samples.length; j++) {
    const a = samples[i], b = samples[j];
    const dx = b.x - a.x, dy = b.y - a.y, h = Math.hypot(dx, dy);
    if (!(h > 0)) { dropped++; continue; }
    pairs++;
    if (az != null) {
      let ang = Math.atan2(dx, dy) / D;            // azimuth of the pair, clockwise from north
      ang = ((ang % 180) + 180) % 180;
      let off = Math.abs(ang - az);
      if (off > 90) off = 180 - off;
      if (off > tol) { dropped++; continue; }
      if (band > 0 && h * Math.sin(off * D) > band) { dropped++; continue; }
    }
    const k = Math.ceil(h / width) - 1;            // lag 1 holds (0, width], lag 2 (width, 2 width] ...
    if (k < 0 || k >= count) { dropped++; continue; }
    sum[k] += (a.v - b.v) ** 2; sumH[k] += h; cnt[k]++;
  }
  const lags: Lag[] = [];
  for (let k = 0; k < count; k++) if (cnt[k] > 0) lags.push({ from: k * width, to: (k + 1) * width, h: sumH[k] / cnt[k], n: cnt[k], g: sum[k] / (2 * cnt[k]) });
  return { lags, pairs, dropped, variance: sampleVariance(samples) };
}

// --------------------------------------------------------------- linear solver

/** Gaussian elimination with partial pivoting. Returns null if the matrix is singular. A and b are left alone. */
export function solve(A: number[][], b: number[]): number[] | null {
  const n = b.length;
  const M = A.map((r, i) => [...r, b[i]]);
  for (let c = 0; c < n; c++) {
    let p = c, best = Math.abs(M[c][c]);
    for (let r = c + 1; r < n; r++) { const v = Math.abs(M[r][c]); if (v > best) { best = v; p = r; } }
    if (!(best > 1e-300)) return null;
    if (p !== c) { const t = M[p]; M[p] = M[c]; M[c] = t; }
    const piv = M[c][c];
    for (let r = c + 1; r < n; r++) {
      const f = M[r][c] / piv;
      if (f === 0) continue;
      for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k];
    }
  }
  const x = new Array<number>(n).fill(0);
  for (let r = n - 1; r >= 0; r--) {
    let s = M[r][n];
    for (let k = r + 1; k < n; k++) s -= M[r][k] * x[k];
    x[r] = s / M[r][r];
  }
  return x.every((v) => Number.isFinite(v)) ? x : null;
}

// ------------------------------------------------------------ fitting a model

export interface Fixed { nugget?: number | null; psill?: number | null; range?: number | null }
export interface Fit { model: Model; wss: number; ok: boolean }

/** Weighted sum of squares of a model against the lags, weighted by the pair counts. */
export function wss(lags: Lag[], m: Model): number {
  let s = 0;
  for (const l of lags) s += l.n * (l.g - gamma(m, l.h)) ** 2;
  return s;
}

/** Best nugget and partial sill for a given range, by weighted least squares (weights = pair counts). */
function linearPart(lags: Lag[], type: ModelType, range: number, fixed: Fixed): { nugget: number; psill: number } {
  const fn = fixed.nugget, fp = fixed.psill;
  let S00 = 0, S0f = 0, Sff = 0, S0g = 0, Sfg = 0;
  for (const l of lags) {
    const f = shape(type, l.h, range), w = l.n;
    S00 += w; S0f += w * f; Sff += w * f * f; S0g += w * l.g; Sfg += w * f * l.g;
  }
  if (fn != null && fp != null) return { nugget: Math.max(0, fn), psill: Math.max(0, fp) };
  if (fn != null) { const c0 = Math.max(0, fn); const c = Sff > 0 ? (Sfg - c0 * S0f) / Sff : 0; return { nugget: c0, psill: Math.max(0, c) }; }
  if (fp != null) { const c = Math.max(0, fp); const c0 = S00 > 0 ? (S0g - c * S0f) / S00 : 0; return { nugget: Math.max(0, c0), psill: c }; }
  const det = S00 * Sff - S0f * S0f;
  if (Math.abs(det) > 1e-300) {
    const c0 = (S0g * Sff - Sfg * S0f) / det, c = (Sfg * S00 - S0g * S0f) / det;
    if (c0 >= 0 && c >= 0) return { nugget: c0, psill: c };
    // One of them wants to go negative, which is not physical: hold it at zero and refit the other.
    if (c0 < 0) { const cc = Sff > 0 ? Sfg / Sff : 0; return { nugget: 0, psill: Math.max(0, cc) }; }
    return { nugget: Math.max(0, S00 > 0 ? S0g / S00 : 0), psill: 0 };
  }
  return { nugget: Math.max(0, S00 > 0 ? S0g / S00 : 0), psill: 0 };
}

/**
 * Fit one model type to the lags by weighted least squares, pair counts as weights.
 * Nugget and partial sill come from the exact linear solve at each trial range; the range
 * itself is found by a scan over the plausible span followed by a golden-section refinement,
 * so the answer does not depend on a starting guess.
 */
export function fitModel(lags: Lag[], type: ModelType, fixed: Fixed = {}): Fit {
  const usable = lags.filter((l) => l.n > 0 && Number.isFinite(l.g) && Number.isFinite(l.h));
  const build = (range: number): Fit => {
    const { nugget, psill } = linearPart(usable, type, range, fixed);
    const m: Model = { type, nugget, psill, range };
    return { model: m, wss: wss(usable, m), ok: usable.length >= 2 };
  };
  if (!usable.length) return { model: { type, nugget: 0, psill: 0, range: 1 }, wss: 0, ok: false };
  if (fixed.range != null && fixed.range > 0) return build(fixed.range);
  const hMax = Math.max(...usable.map((l) => l.h));
  const lo = hMax / 50, hi = hMax * 3;
  let best = build(lo), bestR = lo;
  const N = 300;
  for (let i = 1; i <= N; i++) {
    const r = lo + ((hi - lo) * i) / N, f = build(r);
    if (f.wss < best.wss) { best = f; bestR = r; }
  }
  // Golden-section refinement inside the bracket either side of the best grid point.
  const step = (hi - lo) / N;
  let a = Math.max(lo, bestR - step), b = Math.min(hi, bestR + step);
  const g = (Math.sqrt(5) - 1) / 2;
  let c = b - g * (b - a), d = a + g * (b - a), fc = build(c).wss, fd = build(d).wss;
  for (let i = 0; i < 60 && b - a > 1e-12 * Math.max(1, hMax); i++) {
    if (fc < fd) { b = d; d = c; fd = fc; c = b - g * (b - a); fc = build(c).wss; }
    else { a = c; c = d; fc = fd; d = a + g * (b - a); fd = build(d).wss; }
  }
  const refined = build((a + b) / 2);
  return refined.wss <= best.wss ? refined : best;
}

/** Fit all three models and say which one fits best (the smallest weighted sum of squares). */
export function fitAll(lags: Lag[], fixed: Fixed = {}): { fits: Record<ModelType, Fit>; best: ModelType } {
  const fits = {} as Record<ModelType, Fit>;
  for (const t of MODELS) fits[t] = fitModel(lags, t, fixed);
  let best: ModelType = MODELS[0];
  for (const t of MODELS) if (fits[t].wss < fits[best].wss) best = t;
  return { fits, best };
}

// ----------------------------------------------------------- ordinary kriging

export interface KrigeOptions {
  /** Use at most this many nearest samples (0 or missing: all of them). */
  maxPoints?: number;
  /** Ignore samples further away than this (0 or missing: no limit). */
  maxDistance?: number;
}
export interface KrigeResult {
  estimate: number;
  variance: number;
  sd: number;
  /** Lagrange multiplier μ of the ordinary-kriging system. */
  lagrange: number;
  /** One entry per sample used, in the order they were chosen (nearest first). */
  weights: { index: number; w: number; d: number; v: number; label?: string }[];
  n: number;
  /** True when the point sits on a sample, so the estimate is that sample and the variance is 0. */
  exact: boolean;
}

/** Ordinary kriging at one point. Returns null when the system cannot be solved. */
export function krige(samples: Sample[], model: Model, x: number, y: number, opts: KrigeOptions = {}): KrigeResult | null {
  const target = { x, y };
  let near = samples.map((s, index) => ({ s, index, d: dist(s, target) })).sort((a, b) => a.d - b.d);
  if (opts.maxDistance && opts.maxDistance > 0) {
    const kept = near.filter((e) => e.d <= opts.maxDistance!);
    near = kept.length ? kept : near.slice(0, 1);
  }
  if (opts.maxPoints && opts.maxPoints > 0) near = near.slice(0, opts.maxPoints);
  const n = near.length;
  if (!n) return null;
  if (n === 1) {
    const e = near[0];
    return { estimate: e.s.v, variance: 2 * gamma(model, e.d), sd: Math.sqrt(2 * gamma(model, e.d)), lagrange: 0, weights: [{ index: e.index, w: 1, d: e.d, v: e.s.v, label: e.s.label }], n: 1, exact: e.d === 0 };
  }
  // A point sitting on a sample: kriging is exact there, and saying so keeps the arithmetic clean.
  if (near[0].d === 0) {
    const e = near[0];
    return { estimate: e.s.v, variance: 0, sd: 0, lagrange: 0, weights: near.map((q, i) => ({ index: q.index, w: i === 0 ? 1 : 0, d: q.d, v: q.s.v, label: q.s.label })), n, exact: true };
  }
  const A: number[][] = [], b: number[] = [];
  for (let i = 0; i < n; i++) {
    const row = new Array<number>(n + 1).fill(1);
    for (let j = 0; j < n; j++) row[j] = gamma(model, dist(near[i].s, near[j].s));
    A.push(row);
    b.push(gamma(model, near[i].d));
  }
  const last = new Array<number>(n + 1).fill(1); last[n] = 0;
  A.push(last); b.push(1);
  const sol = solve(A, b);
  if (!sol) return null;
  const w = sol.slice(0, n), mu = sol[n];
  let est = 0, varr = mu;
  for (let i = 0; i < n; i++) { est += w[i] * near[i].s.v; varr += w[i] * b[i]; }
  return {
    estimate: est,
    variance: Math.max(0, varr),
    sd: Math.sqrt(Math.max(0, varr)),
    lagrange: mu,
    weights: near.map((e, i) => ({ index: e.index, w: w[i], d: e.d, v: e.s.v, label: e.s.label })),
    n,
    exact: false,
  };
}

export interface GridSpec { x0: number; x1: number; y0: number; y1: number; nx: number; ny: number }

/** Ordinary kriging over a rectangular grid. Row 0 is y0; values run left to right. */
export function krigeGrid(samples: Sample[], model: Model, g: GridSpec, opts: KrigeOptions = {}) {
  const nx = Math.max(1, Math.round(g.nx)), ny = Math.max(1, Math.round(g.ny));
  const xs: number[] = [], ys: number[] = [];
  for (let i = 0; i < nx; i++) xs.push(nx === 1 ? g.x0 : g.x0 + ((g.x1 - g.x0) * i) / (nx - 1));
  for (let j = 0; j < ny; j++) ys.push(ny === 1 ? g.y0 : g.y0 + ((g.y1 - g.y0) * j) / (ny - 1));
  const est = new Float64Array(nx * ny).fill(NaN), sd = new Float64Array(nx * ny).fill(NaN);
  let min = Infinity, max = -Infinity, sdMax = 0, failed = 0;
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const r = krige(samples, model, xs[i], ys[j], opts);
    if (!r) { failed++; continue; }
    est[j * nx + i] = r.estimate; sd[j * nx + i] = r.sd;
    min = Math.min(min, r.estimate); max = Math.max(max, r.estimate); sdMax = Math.max(sdMax, r.sd);
  }
  return { xs, ys, nx, ny, est, sd, min, max, sdMax, failed };
}

// --------------------------------------------------- leave-one-out validation

export interface CrossRow { sample: Sample; index: number; estimate: number; sd: number; error: number; standard: number }
export interface CrossResult {
  rows: CrossRow[];
  n: number;
  meanError: number;
  rmse: number;
  /** Pearson correlation between the estimates and the true values. */
  r: number;
  /** Mean standardised squared error, mean(error² / kriging variance). Near 1 if the model is right. */
  msdr: number;
  /** Samples whose kriging system could not be solved. */
  skipped: number;
}

/** Leave-one-out cross-validation: krige each sample from the others. */
export function crossValidate(samples: Sample[], model: Model, opts: KrigeOptions = {}): CrossResult {
  const rows: CrossRow[] = [];
  let skipped = 0;
  for (let k = 0; k < samples.length; k++) {
    const rest = samples.filter((_, i) => i !== k);
    if (rest.length < 2) { skipped++; continue; }
    const r = krige(rest, model, samples[k].x, samples[k].y, opts);
    if (!r || !Number.isFinite(r.estimate)) { skipped++; continue; }
    const error = r.estimate - samples[k].v;
    rows.push({ sample: samples[k], index: k, estimate: r.estimate, sd: r.sd, error, standard: r.variance > 0 ? error / r.sd : NaN });
  }
  const n = rows.length;
  if (!n) return { rows, n: 0, meanError: NaN, rmse: NaN, r: NaN, msdr: NaN, skipped };
  const meanError = rows.reduce((a, q) => a + q.error, 0) / n;
  const rmse = Math.sqrt(rows.reduce((a, q) => a + q.error * q.error, 0) / n);
  const good = rows.filter((q) => Number.isFinite(q.standard));
  const msdr = good.length ? good.reduce((a, q) => a + q.standard * q.standard, 0) / good.length : NaN;
  const mx = rows.reduce((a, q) => a + q.sample.v, 0) / n, my = rows.reduce((a, q) => a + q.estimate, 0) / n;
  let sxy = 0, sxx = 0, syy = 0;
  for (const q of rows) { const dx = q.sample.v - mx, dy = q.estimate - my; sxy += dx * dy; sxx += dx * dx; syy += dy * dy; }
  const r = sxx > 0 && syy > 0 ? sxy / Math.sqrt(sxx * syy) : NaN;
  return { rows, n, meanError, rmse, r, msdr, skipped };
}

/**
 * Example data made up by fibub: 60 soil samples scattered over a 420 m by 420 m block.
 * The values were drawn from a known spherical variogram (nugget 1500, partial sill 8500 and range
 * 180 m, in ppm², around a mean of 1000 ppm zinc), so the tool should find something close to it back.
 */
export const EXAMPLE = `x,y,zinc_ppm
211,385,950
290,337,974
192,188,974
85,35,1197
14,419,1066
387,54,946
165,163,1013
187,389,772
122,339,787
393,66,957
163,292,1026
219,202,1029
124,144,1048
161,217,1053
19,215,1016
16,31,920
86,62,1101
36,60,1032
322,203,1072
176,264,1064
334,66,1009
187,386,884
100,332,898
287,56,968
251,369,827
250,7,829
312,302,884
259,336,991
234,163,823
133,316,829
51,163,919
93,24,1151
368,185,1103
186,66,1087
369,178,1146
364,391,865
29,69,961
126,413,910
401,233,1121
0,85,926
136,311,861
369,358,783
355,137,1082
86,123,1014
411,379,824
290,325,906
211,172,933
98,109,1056
260,148,954
326,12,997
229,369,850
336,212,1062
177,340,973
376,202,1018
93,109,994
21,375,1113
131,288,889
278,230,1082
118,146,907
126,244,899`;
