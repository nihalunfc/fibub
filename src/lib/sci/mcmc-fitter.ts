// Bayesian curve fitting by MCMC in plain TypeScript (no DOM): a Gaussian likelihood with optional extra scatter,
// uniform / normal / log-uniform priors, Nelder-Mead to find a start, and the affine-invariant ensemble sampler
// of Goodman and Weare (2010), the "stretch move", as used by emcee. Also autocorrelation time, percentiles and
// the histograms and contour levels a corner plot needs.
import { parse, variables, compile } from './expr.ts';
import { nelderMead, rng } from './optimisation-solver.ts';
import { rvKeplerian } from './kepler-equation.ts';

export type PriorKind = 'uniform' | 'normal' | 'loguniform';
export type Prior = { kind: PriorKind; a: number; b: number };
export type Scatter = 'none' | 'fraction' | 'constant';
export type Problem = {
  formula: string;
  /** Parameter names in order (every name in the formula except x). */
  params: string[];
  /** 'xy' = fit y = f(x); 'dist' = the formula is a probability density of the values in y. */
  mode: 'xy' | 'dist';
  x: number[]; y: number[]; sigma: number[] | null;
  priors: Prior[];
  scatter: Scatter;
  /** Prior on ln f (or ln s) when scatter is on. */
  lnfPrior: Prior;
  /** Optional full covariance matrix of the y values (n by n). When given it replaces sigma: the likelihood is the multivariate normal. */
  cov?: number[][] | null;
};

/** Cholesky factor L (lower, row-major flat n*n) of a symmetric positive-definite matrix, or null if it is not positive definite. */
export function cholesky(A: ArrayLike<ArrayLike<number>>): Float64Array | null {
  const n = A.length, L = new Float64Array(n * n);
  for (let i = 0; i < n; i++) {
    for (let j = 0; j <= i; j++) {
      let s = A[i][j];
      for (let k = 0; k < j; k++) s -= L[i * n + k] * L[j * n + k];
      if (i === j) { if (!(s > 0) || !Number.isFinite(s)) return null; L[i * n + i] = Math.sqrt(s); } else L[i * n + j] = s / L[j * n + j];
    }
  }
  return L;
}
/** Gaussian log-likelihood term -1/2 (r^T S^-1 r + ln det S + n ln 2 pi) from the Cholesky factor of S. */
export function mvnLogLike(L: Float64Array, r: ArrayLike<number>): number {
  const n = r.length, z = new Float64Array(n);
  let q = 0, ld = 0;
  for (let i = 0; i < n; i++) {
    let s = r[i];
    for (let k = 0; k < i; k++) s -= L[i * n + k] * z[k];
    z[i] = s / L[i * n + i]; q += z[i] * z[i]; ld += Math.log(L[i * n + i]);
  }
  return -0.5 * (q + n * LOG2PI) - ld;
}
/** Check a pasted covariance matrix: n by n, symmetric, positive definite. Returns a plain message or null. */
export function covProblem(cov: number[][], n: number): string | null {
  if (cov.length !== n || cov.some((r) => r.length !== n)) return `The covariance matrix must be ${n} by ${n}, one row per data point.`;
  if (cov.some((r) => r.some((v) => !Number.isFinite(v)))) return 'The covariance matrix has a value that is not a number.';
  for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) if (Math.abs(cov[i][j] - cov[j][i]) > 1e-8 * (Math.abs(cov[i][j]) + Math.abs(cov[j][i]) + 1e-300)) return 'The covariance matrix is not symmetric.';
  if (!cholesky(cov)) return 'The covariance matrix is not positive definite (a valid covariance matrix has positive variances and no perfectly redundant rows).';
  return null;
}

const LOG2PI = Math.log(2 * Math.PI);

/** Parameter names of a formula in order of appearance, leaving out x and constants. */
export function formulaParams(formula: string): string[] {
  return variables(parse(formula)).filter((v) => v !== 'x');
}

export function logPrior(p: Prior, v: number): number {
  if (!Number.isFinite(v)) return -Infinity;
  switch (p.kind) {
    case 'uniform': return v >= p.a && v <= p.b ? -Math.log(p.b - p.a) : -Infinity;
    case 'normal': return -0.5 * ((v - p.a) / p.b) ** 2 - Math.log(p.b) - 0.5 * LOG2PI;
    case 'loguniform': return v >= p.a && v <= p.b && v > 0 ? -Math.log(v) - Math.log(Math.log(p.b / p.a)) : -Infinity;
  }
}
/** Check a prior description and return a plain message if it is not usable. */
export function priorProblem(p: Prior, name: string): string | null {
  if (!Number.isFinite(p.a) || !Number.isFinite(p.b)) return `Prior for ${name}: both numbers are needed.`;
  if (p.kind === 'normal' && !(p.b > 0)) return `Prior for ${name}: the width (standard deviation) must be greater than 0.`;
  if (p.kind !== 'normal' && !(p.b > p.a)) return `Prior for ${name}: the upper limit must be greater than the lower limit.`;
  if (p.kind === 'loguniform' && !(p.a > 0)) return `Prior for ${name}: a log-uniform prior needs a lower limit above 0.`;
  return null;
}

export type Model = {
  names: string[]; ndim: number;
  lnprob: (th: ArrayLike<number>) => number;
  lnlike: (th: ArrayLike<number>) => number;
  /** Model curve (xy mode) at xs, or the density (dist mode). */
  predict: (th: ArrayLike<number>, xs: number[]) => number[];
};

/** Build the log posterior for a problem. Returns -Infinity wherever the model is not a finite number. */
export function makeModel(p: Problem): Model {
  const tree = parse(p.formula);
  const names = ['x', ...p.params];
  const f = compile(tree, names);
  const np = p.params.length, hasF = p.scatter !== 'none' && p.mode === 'xy';
  const ndim = np + (hasF ? 1 : 0);
  const out = [...p.params, ...(hasF ? [p.scatter === 'fraction' ? 'ln f' : 'ln s'] : [])];
  const n = p.y.length;
  const v = new Float64Array(np + 1);
  const cov = p.cov && p.mode === 'xy' ? p.cov : null;
  const L0 = cov && !hasF ? cholesky(cov) : null;
  const lnlike = (th: ArrayLike<number>): number => {
    for (let k = 0; k < np; k++) v[1 + k] = th[k];
    let s = 0;
    if (p.mode === 'dist') {
      for (let i = 0; i < n; i++) { v[0] = p.y[i]; const d = f(v); if (!(d > 0) || !Number.isFinite(d)) return -Infinity; s += Math.log(d); }
      return s;
    }
    const lnf = hasF ? th[np] : 0, e2 = Math.exp(2 * lnf);
    if (cov) {
      const r = new Float64Array(n), m = new Float64Array(n);
      for (let i = 0; i < n; i++) { v[0] = p.x[i]; m[i] = f(v); if (!Number.isFinite(m[i])) return -Infinity; r[i] = p.y[i] - m[i]; }
      let L = L0;
      if (!L) {
        const S = cov.map((row, i) => { const c = row.slice(); c[i] += p.scatter === 'fraction' ? e2 * m[i] * m[i] : e2; return c; });
        L = cholesky(S);
      }
      return L ? mvnLogLike(L, r) : -Infinity;
    }
    for (let i = 0; i < n; i++) {
      v[0] = p.x[i]; const m = f(v);
      if (!Number.isFinite(m)) return -Infinity;
      const s0 = p.sigma ? p.sigma[i] : 0;
      const var_ = s0 * s0 + (p.scatter === 'fraction' ? e2 * m * m : p.scatter === 'constant' ? e2 : 0);
      if (!(var_ > 0)) return -Infinity;
      const r = p.y[i] - m;
      s += -0.5 * (r * r / var_ + Math.log(var_) + LOG2PI);
    }
    return s;
  };
  const lnprob = (th: ArrayLike<number>): number => {
    let lp = 0;
    for (let k = 0; k < np; k++) { lp += logPrior(p.priors[k], th[k]); if (lp === -Infinity) return -Infinity; }
    if (hasF) { lp += logPrior(p.lnfPrior, th[np]); if (lp === -Infinity) return -Infinity; }
    const ll = lnlike(th);
    return Number.isFinite(ll) ? lp + ll : -Infinity;
  };
  const predict = (th: ArrayLike<number>, xs: number[]) => { const w = new Float64Array(np + 1); for (let k = 0; k < np; k++) w[1 + k] = th[k]; return xs.map((x) => { w[0] = x; return f(w); }); };
  return { names: out, ndim, lnprob, lnlike, predict };
}

/** Maximum a-posteriori start by Nelder-Mead (restarted a few times), from the user's starting values. */
export function findStart(m: Model, start: number[]): { x: number[]; lnp: number } {
  let x = start.slice(), best = m.lnprob(x);
  for (let r = 0; r < 4; r++) {
    const o = nelderMead((t) => { const l = m.lnprob(t); return Number.isFinite(l) ? -l : 1e300; }, x, { maxIter: 3000 * x.length, xatol: 1e-10, fatol: 1e-12, record: false });
    if (-o.f >= best - 1e-12) { const gain = -o.f - best; x = o.x; best = -o.f; if (gain < 1e-9) break; } else break;
  }
  return { x, lnp: best };
}

// ---------- the sampler ----------
export type Chain = {
  /** samples[(step * nwalkers + walker) * ndim + k] */
  samples: Float64Array; lnp: Float64Array; nsteps: number; nwalkers: number; ndim: number;
  accepted: Float64Array; // per walker, accepted moves
};

export type Sampler = { step: () => void; chain: () => Chain; steps: () => number };

/** emcee's ensemble sampler: two half-ensembles, each moved by stretching towards a walker of the other half (a = 2). */
export function ensembleSampler(lnprob: (t: Float64Array) => number, p0: number[][], seed: number, nsteps: number, a = 2): Sampler {
  const nw = p0.length, ndim = p0[0].length, R = rng(seed);
  if (nw < 2 * ndim || nw % 2) throw new Error('Use an even number of walkers, at least twice the number of parameters.');
  const pos = p0.map((r) => Float64Array.from(r));
  const lp = pos.map((r) => lnprob(r));
  const samples = new Float64Array(nsteps * nw * ndim), lnps = new Float64Array(nsteps * nw), acc = new Float64Array(nw);
  let t = 0;
  const half = nw / 2, trial = new Float64Array(ndim);
  const step = () => {
    if (t >= nsteps) return;
    for (let h = 0; h < 2; h++) {
      const lo = h * half, other = (1 - h) * half;
      const prop: Float64Array[] = [], plp: number[] = [], zs: number[] = [];
      for (let i = 0; i < half; i++) {
        const j = other + Math.floor(R.u() * half), z = ((a - 1) * R.u() + 1) ** 2 / a, w = pos[lo + i], c = pos[j];
        for (let k = 0; k < ndim; k++) trial[k] = c[k] + z * (w[k] - c[k]);
        prop.push(Float64Array.from(trial)); zs.push(z); plp.push(lnprob(trial));
      }
      for (let i = 0; i < half; i++) {
        const lnr = (ndim - 1) * Math.log(zs[i]) + plp[i] - lp[lo + i];
        if (plp[i] > -Infinity && Math.log(R.u()) < lnr) { pos[lo + i] = prop[i]; lp[lo + i] = plp[i]; acc[lo + i]++; }
      }
    }
    for (let w = 0; w < nw; w++) { samples.set(pos[w], (t * nw + w) * ndim); lnps[t * nw + w] = lp[w]; }
    t++;
  };
  return { step, steps: () => t, chain: () => ({ samples: samples.subarray(0, t * nw * ndim), lnp: lnps.subarray(0, t * nw), nsteps: t, nwalkers: nw, ndim, accepted: acc.slice() }) };
}

/** Walkers in a tiny ball around x0 that all have finite posterior. */
export function initialBall(lnprob: (t: Float64Array) => number, x0: number[], nwalkers: number, seed: number): number[][] {
  const R = rng(seed ^ 0x9e3779b9), out: number[][] = [];
  let scale = 1e-4;
  for (let tries = 0; out.length < nwalkers && tries < 5000; tries++) {
    const w = x0.map((v) => v + scale * Math.max(Math.abs(v), 1e-2) * R.n());
    if (Number.isFinite(lnprob(Float64Array.from(w)))) out.push(w);
    if (tries % 200 === 199) scale = Math.min(scale * 3, 0.05);
  }
  if (out.length < nwalkers) throw new Error('Could not place the walkers: the starting values have zero posterior. Check that they lie inside every prior.');
  return out;
}

// ---------- chain statistics ----------
/** Samples after burn-in and thinning as an array of [walker-steps][ndim]. */
export function flatten(c: Chain, burn: number, thin: number): Float64Array[] {
  const out: Float64Array[] = [];
  for (let t = Math.max(0, burn); t < c.nsteps; t += Math.max(1, thin)) for (let w = 0; w < c.nwalkers; w++) out.push(c.samples.subarray((t * c.nwalkers + w) * c.ndim, (t * c.nwalkers + w + 1) * c.ndim));
  return out;
}
/** Percentile with linear interpolation (numpy's default). `sorted` ascending. */
export function percentile(sorted: ArrayLike<number>, q: number): number {
  const n = sorted.length; if (!n) return NaN;
  const pos = (q / 100) * (n - 1), lo = Math.floor(pos), hi = Math.min(n - 1, lo + 1);
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (pos - lo);
}
export function summarise(samples: Float64Array[], k: number) {
  const v = Float64Array.from(samples, (s) => s[k]).sort();
  const med = percentile(v, 50), lo = percentile(v, 16), hi = percentile(v, 84);
  let mean = 0; for (const x of v) mean += x; mean /= v.length;
  let s2 = 0; for (const x of v) s2 += (x - mean) ** 2;
  return { median: med, lo, hi, minus: med - lo, plus: hi - med, mean, std: Math.sqrt(s2 / Math.max(1, v.length - 1)), p025: percentile(v, 2.5), p975: percentile(v, 97.5), sorted: v };
}

function fft(re: Float64Array, im: Float64Array, inverse: boolean) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) { let bit = n >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = (2 * Math.PI / len) * (inverse ? 1 : -1), wr = Math.cos(ang), wi = Math.sin(ang);
    for (let i = 0; i < n; i += len) { let cr = 1, ci = 0; for (let k = 0; k < len / 2; k++) {
      const a = i + k, b = a + len / 2, tr = re[b] * cr - im[b] * ci, ti = re[b] * ci + im[b] * cr;
      re[b] = re[a] - tr; im[b] = im[a] - ti; re[a] += tr; im[a] += ti;
      const nr = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = nr;
    } }
  }
  if (inverse) for (let i = 0; i < n; i++) { re[i] /= n; im[i] /= n; }
}
/** Normalised autocorrelation function of one series (FFT, as emcee.autocorr.function_1d). */
export function autocorr(x: ArrayLike<number>): Float64Array {
  const n = x.length; let m = 1; while (m < 2 * n) m <<= 1;
  let mean = 0; for (let i = 0; i < n; i++) mean += x[i]; mean /= n;
  const re = new Float64Array(m), im = new Float64Array(m);
  for (let i = 0; i < n; i++) re[i] = x[i] - mean;
  fft(re, im, false);
  for (let i = 0; i < m; i++) { re[i] = re[i] * re[i] + im[i] * im[i]; im[i] = 0; }
  fft(re, im, true);
  const acf = re.slice(0, n), a0 = acf[0] || 1;
  return acf.map((v) => v / a0);
}
/** Integrated autocorrelation time with Sokal's automatic window (c = 5), averaging the function over walkers, as emcee. series[w] = one walker's values. */
export function integratedTime(series: ArrayLike<number>[], c = 5): { tau: number; window: number; reliable: boolean } {
  const n = series[0].length, f = new Float64Array(n);
  for (const s of series) { const a = autocorr(s); for (let i = 0; i < n; i++) f[i] += a[i] / series.length; }
  let run = 0, tau = 0, window = n - 1, found = false;
  for (let i = 0; i < n; i++) { run += f[i]; const t = 2 * run - 1; if (!found && i >= c * t) { window = i; tau = t; found = true; } if (found) break; }
  if (!found) tau = 2 * run - 1;
  return { tau, window, reliable: found };
}

/** Per parameter: integrated autocorrelation time of the walkers' chains after burn-in. */
export function chainTau(c: Chain, burn: number): { tau: number; reliable: boolean }[] {
  const from = Math.min(burn, Math.max(0, c.nsteps - 4)), len = c.nsteps - from, out = [];
  for (let k = 0; k < c.ndim; k++) {
    const series: Float64Array[] = [];
    for (let w = 0; w < c.nwalkers; w++) { const s = new Float64Array(len); for (let t = 0; t < len; t++) s[t] = c.samples[((from + t) * c.nwalkers + w) * c.ndim + k]; series.push(s); }
    const r = integratedTime(series);
    out.push({ tau: r.tau, reliable: r.reliable && len > 50 * r.tau });
  }
  return out;
}

// ---------- histograms and contours for the corner plot ----------
export function hist1d(v: ArrayLike<number>, lo: number, hi: number, bins: number): Float64Array {
  const h = new Float64Array(bins), w = (hi - lo) / bins;
  for (let i = 0; i < v.length; i++) { const b = Math.floor((v[i] - lo) / w); if (b >= 0 && b < bins) h[b]++; else if (v[i] === hi) h[bins - 1]++; }
  return h;
}
export function hist2d(a: ArrayLike<number>, b: ArrayLike<number>, ra: [number, number], rb: [number, number], bins: number): Float64Array {
  const h = new Float64Array(bins * bins), wa = (ra[1] - ra[0]) / bins, wb = (rb[1] - rb[0]) / bins;
  for (let i = 0; i < a.length; i++) { const x = Math.floor((a[i] - ra[0]) / wa), y = Math.floor((b[i] - rb[0]) / wb); if (x >= 0 && x < bins && y >= 0 && y < bins) h[y * bins + x]++; }
  return h;
}
/** Light Gaussian smoothing of a bins × bins image (sigma in bins). */
export function smooth2d(h: Float64Array, bins: number, sigma = 1): Float64Array {
  const r = Math.ceil(3 * sigma), ker = Array.from({ length: 2 * r + 1 }, (_, i) => Math.exp(-0.5 * ((i - r) / sigma) ** 2)), ks = ker.reduce((s, v) => s + v, 0);
  const pass = (src: Float64Array, horiz: boolean) => { const o = new Float64Array(src.length); for (let y = 0; y < bins; y++) for (let x = 0; x < bins; x++) { let s = 0; for (let d = -r; d <= r; d++) { const xx = horiz ? x + d : x, yy = horiz ? y : y + d; if (xx >= 0 && xx < bins && yy >= 0 && yy < bins) s += src[yy * bins + xx] * ker[d + r]; } o[y * bins + x] = s / ks; } return o; };
  return pass(pass(h, true), false);
}
/** The density level above which a fraction `mass` of the total lies (as corner.py). */
export function levelForMass(h: Float64Array, mass: number): number {
  const s = Float64Array.from(h).sort().reverse(); let tot = 0; for (const v of s) tot += v;
  let run = 0; for (const v of s) { run += v; if (run >= mass * tot) return v; }
  return s[s.length - 1];
}
/** Line segments of the contour of an image at `level` (marching squares). Coordinates are in bin units (cell centres at i + 0.5). */
export function contourSegments(h: Float64Array, bins: number, level: number, interior = false): [number, number, number, number][] {
  const segs: [number, number, number, number][] = [];
  const v = (x: number, y: number) => (x < 0 || y < 0 || x >= bins || y >= bins ? 0 : h[y * bins + x]);
  const lerp = (a: number, b: number) => (a === b ? 0.5 : (level - a) / (b - a));
  const first = interior ? 0 : -1, lastC = interior ? bins - 1 : bins;
  for (let y = first; y < lastC; y++) for (let x = first; x < lastC; x++) {
    const a = v(x, y), b = v(x + 1, y), c = v(x + 1, y + 1), d = v(x, y + 1);
    const idx = (a >= level ? 1 : 0) | (b >= level ? 2 : 0) | (c >= level ? 4 : 0) | (d >= level ? 8 : 0);
    if (idx === 0 || idx === 15) continue;
    const px = x + 0.5, py = y + 0.5;
    const top: [number, number] = [px + lerp(a, b), py], right: [number, number] = [px + 1, py + lerp(b, c)], bottom: [number, number] = [px + lerp(d, c), py + 1], left: [number, number] = [px, py + lerp(a, d)];
    const add = (p: [number, number], q: [number, number]) => segs.push([p[0], p[1], q[0], q[1]]);
    switch (idx) {
      case 1: case 14: add(left, top); break;
      case 2: case 13: add(top, right); break;
      case 3: case 12: add(left, right); break;
      case 4: case 11: add(right, bottom); break;
      case 5: add(left, top); add(right, bottom); break;
      case 10: add(top, right); add(left, bottom); break;
      case 6: case 9: add(top, bottom); break;
      case 7: case 8: add(left, bottom); break;
    }
  }
  return segs;
}

/** Posterior predictive band: percentile curves of the model over random draws from the samples. */
export function predictiveBand(m: Model, samples: Float64Array[], xs: number[], seed: number, draws = 200) {
  const R = rng(seed + 17), curves: number[][] = [];
  for (let i = 0; i < draws && samples.length; i++) curves.push(m.predict(samples[Math.floor(R.u() * samples.length)], xs));
  const col = (j: number) => Float64Array.from(curves, (c) => c[j]).filter(Number.isFinite).sort();
  const lo1: number[] = [], hi1: number[] = [], lo2: number[] = [], hi2: number[] = [], med: number[] = [];
  xs.forEach((_, j) => { const v = col(j); lo1.push(percentile(v, 16)); hi1.push(percentile(v, 84)); lo2.push(percentile(v, 2.5)); hi2.push(percentile(v, 97.5)); med.push(percentile(v, 50)); });
  return { lo1, hi1, lo2, hi2, med };
}

/** Data for the classic presets, generated with a seed. */
export type DataKind = 'line' | 'decay' | 'peak' | 'power' | 'gauss' | 'rv' | 'linecov';
/** The radial-velocity preset: a Keplerian orbit (P 4.23 d, K 56 m/s, e 0.2, w 1.1 rad, tp 1.3 d, gamma 8 m/s) with 3 m/s errors and 1.5 m/s of jitter. */
export const RV_TRUTH = { g: 8, K: 56, tp: 1.3, P: 4.23, e: 0.2, w: 1.1, jitter: 1.5 };
/** Covariance of the "correlated errors" preset: variance s^2 on the diagonal plus a smooth correlated part a^2 exp(-|dx|/l). */
export function exampleCov(x: number[], s = 0.3, a = 0.5, l = 2): number[][] { return x.map((xi, i) => x.map((xj, j) => (i === j ? s * s : 0) + a * a * Math.exp(-Math.abs(xi - xj) / l))); }
export function makeData(kind: DataKind, seed: number): { x: number[]; y: number[]; sigma: number[] | null; cov?: number[][] | null } {
  if (kind === 'rv') {
    const R = rng(seed), x: number[] = [], y: number[] = [], sigma: number[] = [], T = RV_TRUTH;
    for (let i = 0; i < 40; i++) {
      const t = +(0.4 + (i * 27) / 39 + 0.5 * R.u()).toFixed(3), s = 2.5 + 1.5 * R.u();
      x.push(t); sigma.push(+s.toFixed(2)); y.push(+(rvKeplerian(t, T.P, T.K, T.e, T.w, T.tp, T.g) + Math.sqrt(s * s + T.jitter ** 2) * R.n()).toFixed(2));
    }
    return { x, y, sigma };
  }
  if (kind === 'linecov') {
    const R = rng(seed), x = Array.from({ length: 24 }, (_, i) => +(0.4 * i + 0.1 * R.u()).toFixed(3)), C = exampleCov(x), L = cholesky(C)!;
    const z = x.map(() => R.n()), n = x.length;
    const y = x.map((xi, i) => { let e = 0; for (let k = 0; k <= i; k++) e += L[i * n + k] * z[k]; return +(1.5 + 0.8 * xi + e).toPrecision(5); });
    return { x, y, sigma: x.map((_, i) => Math.sqrt(C[i][i])), cov: C };
  }
  const R = rng(seed);
  const n = kind === 'gauss' ? 150 : kind === 'line' ? 40 : 30;
  if (kind === 'gauss') return { x: [], y: Array.from({ length: n }, () => 2.5 + 1.3 * R.n()), sigma: null };
  const x: number[] = [], y: number[] = [], sigma: number[] = [];
  for (let i = 0; i < n; i++) {
    let xi: number, m: number, s: number;
    if (kind === 'line') { xi = 10 * R.u(); m = -1.2 * xi + 3.5; s = 0.1 + 0.5 * R.u(); xi = +xi.toFixed(4); const f = 0.4; y.push(m + Math.abs(f * m) * R.n() + s * R.n()); x.push(xi); sigma.push(+s.toFixed(4)); continue; }
    if (kind === 'decay') { xi = (12 * i) / (n - 1); m = 10 * Math.exp(-xi / 3); s = 0.4; }
    else if (kind === 'peak') { xi = -5 + (10 * i) / (n - 1); m = 8 * Math.exp(-((xi - 0.6) ** 2) / (2 * 1.1 * 1.1)); s = 0.5; }
    else { xi = 0.5 + (9.5 * i) / (n - 1); m = 2 * xi ** -1.5; s = 0.04 * (1 + 2 / xi); }
    x.push(+xi.toFixed(4)); y.push(m + s * R.n()); sigma.push(s);
  }
  if (kind === 'line') { const o = x.map((_, i) => i).sort((a, b) => x[a] - x[b]); return { x: o.map((i) => x[i]), y: o.map((i) => +y[i].toPrecision(5)), sigma: o.map((i) => sigma[i]) }; }
  return { x, y: y.map((v) => +v.toPrecision(5)), sigma };
}
