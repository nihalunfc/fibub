// Bias, variance and overfitting: repeated training sets, polynomial / k-NN / spline fits, the exact error decomposition,
// ridge and lasso paths, cross-validation, learning curves and double descent. No DOM.
import { parse, compile } from './expr.ts';

export function rng(seed: number) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export function gauss(r: () => number) { let u = 0; while (u === 0) u = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * r()); }

export type Truth = { id: string; name: string; f: (x: number) => number; note: string };
export const TRUTHS: Truth[] = [
  { id: 'sine', name: 'sin(2πx): one smooth wave', f: (x) => Math.sin(2 * Math.PI * x), note: 'A smooth curve that a cubic cannot follow but degree 5 to 7 can.' },
  { id: 'cubic', name: 'A cubic: 2x³ − 3x² + x', f: (x) => 2 * x ** 3 - 3 * x ** 2 + x + 0.1, note: 'The truth is a cubic, so a cubic fit has no bias at all and any extra degree only adds variance.' },
  { id: 'wave', name: 'Two waves: sin(4πx) + x', f: (x) => Math.sin(4 * Math.PI * x) + x, note: 'Needs a high degree to follow, so low-degree fits are heavily biased.' },
  { id: 'step', name: 'A step at x = 0.5', f: (x) => (x < 0.5 ? -0.5 : 0.5), note: 'A jump: no polynomial can follow it without ringing.' },
  { id: 'runge', name: 'Runge: 1/(1 + 25(2x − 1)²)', f: (x) => 1 / (1 + 25 * (2 * x - 1) ** 2), note: 'Runge\'s function: interpolating it with a high-degree polynomial swings wildly near the ends.' },
  { id: 'flat', name: 'Flat: nothing to learn', f: () => 0.3, note: 'The truth is constant, so every wiggle a flexible model draws is noise it has memorised.' },
];
export function typedTruth(src: string): { f: (x: number) => number } | { error: string } {
  try { const g = compile(parse(src), ['x']), f = (x: number) => g([x]); for (const x of [0, 0.25, 0.5, 0.75, 1]) if (!Number.isFinite(f(x))) return { error: 'The formula gives a non-number somewhere between 0 and 1 (for example a division by zero). Try another formula.' }; return { f }; }
  catch (e: any) { return { error: String(e?.message || 'Could not read the formula.') }; }
}

// ---------- linear algebra ----------
/** Least squares by Householder QR, min ||A b - y||; A is n x p with n >= p. Returns null when rank deficient. */
export function lstsq(A: number[][], y: number[]): number[] | null {
  const n = A.length, p = A[0].length; if (n < p) return null; const R = A.map((r) => r.slice()), b = y.slice();
  for (let k = 0; k < p; k++) {
    let nrm = 0; for (let i = k; i < n; i++) nrm += R[i][k] ** 2; nrm = Math.sqrt(nrm); if (nrm < 1e-14) return null;
    const s = R[k][k] > 0 ? -nrm : nrm, v = new Array(n).fill(0); v[k] = R[k][k] - s; for (let i = k + 1; i < n; i++) v[i] = R[i][k]; let vv = 0; for (let i = k; i < n; i++) vv += v[i] ** 2; if (vv === 0) continue;
    for (let j = k; j < p; j++) { let d = 0; for (let i = k; i < n; i++) d += v[i] * R[i][j]; d = (2 * d) / vv; for (let i = k; i < n; i++) R[i][j] -= d * v[i]; }
    let d = 0; for (let i = k; i < n; i++) d += v[i] * b[i]; d = (2 * d) / vv; for (let i = k; i < n; i++) b[i] -= d * v[i];
  }
  const x = new Array(p).fill(0); for (let i = p - 1; i >= 0; i--) { let s = b[i]; for (let j = i + 1; j < p; j++) s -= R[i][j] * x[j]; if (Math.abs(R[i][i]) < 1e-14) return null; x[i] = s / R[i][i]; } return x;
}
function chol(A: number[][], y: number[]): number[] { // solve SPD system
  const n = y.length, L = A.map((r) => r.slice());
  for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) { let s = L[i][j]; for (let k = 0; k < j; k++) s -= L[i][k] * L[j][k]; if (i === j) L[i][i] = Math.sqrt(Math.max(s, 1e-300)); else L[i][j] = s / L[j][j]; }
  const z = new Array(n).fill(0); for (let i = 0; i < n; i++) { let s = y[i]; for (let k = 0; k < i; k++) s -= L[i][k] * z[k]; z[i] = s / L[i][i]; }
  const x = new Array(n).fill(0); for (let i = n - 1; i >= 0; i--) { let s = z[i]; for (let k = i + 1; k < n; k++) s -= L[k][i] * x[k]; x[i] = s / L[i][i]; } return x;
}
/** Legendre polynomials P0..Pd at t in [-1, 1]. */
export function legendre(t: number, d: number): number[] { const P = [1, t]; for (let k = 2; k <= d; k++) P[k] = ((2 * k - 1) * t * P[k - 1] - (k - 1) * P[k - 2]) / k; return P.slice(0, d + 1); }
const tOf = (x: number) => 2 * x - 1;

// ---------- models ----------
export type Model = 'poly' | 'knn' | 'spline';
export type Predictor = (x: number) => number;
export function fitPoly(xs: number[], ys: number[], deg: number, lambda = 0): Predictor {
  const n = xs.length, d = Math.max(0, Math.min(deg, n - 1)), X = xs.map((x) => legendre(tOf(x), d));
  let c: number[] | null;
  if (lambda > 0) { const G = Array.from({ length: d + 1 }, (_, i) => Array.from({ length: d + 1 }, (_, j) => X.reduce((s, r) => s + r[i] * r[j], 0) + (i === j && i > 0 ? lambda * n : i === j ? 1e-12 : 0))); c = chol(G, Array.from({ length: d + 1 }, (_, i) => X.reduce((s, r, k) => s + r[i] * ys[k], 0))); }
  else c = lstsq(X, ys);
  if (!c) { const m = ys.reduce((a, b) => a + b, 0) / n; return () => m; }
  return (x) => { const P = legendre(tOf(x), d); let s = 0; for (let i = 0; i <= d; i++) s += c![i] * P[i]; return s; };
}
export function fitKnn(xs: number[], ys: number[], k: number): Predictor {
  const kk = Math.max(1, Math.min(Math.round(k), xs.length));
  return (x) => { const idx = xs.map((_, i) => i).sort((a, b) => Math.abs(xs[a] - x) - Math.abs(xs[b] - x) || a - b).slice(0, kk); return idx.reduce((s, i) => s + ys[i], 0) / kk; };
}
/** Cubic regression spline with `knots` equally spaced interior knots (truncated power basis, tiny ridge for stability). */
export function fitSpline(xs: number[], ys: number[], knots: number): Predictor {
  const kn = Array.from({ length: knots }, (_, i) => (i + 1) / (knots + 1)), basis = (x: number) => [1, x, x * x, x ** 3, ...kn.map((t) => Math.max(0, x - t) ** 3)], p = 4 + knots;
  const X = xs.map(basis), G = Array.from({ length: p }, (_, i) => Array.from({ length: p }, (_, j) => X.reduce((s, r) => s + r[i] * r[j], 0) + (i === j ? 1e-9 : 0)));
  const c = chol(G, Array.from({ length: p }, (_, i) => X.reduce((s, r, k) => s + r[i] * ys[k], 0)));
  return (x) => { const b = basis(x); let s = 0; for (let i = 0; i < p; i++) s += c[i] * b[i]; return s; };
}
export function fitModel(model: Model, xs: number[], ys: number[], complexity: number, lambda = 0): Predictor { return model === 'poly' ? fitPoly(xs, ys, complexity, lambda) : model === 'knn' ? fitKnn(xs, ys, complexity) : fitSpline(xs, ys, complexity); }
export const COMPLEXITY: Record<Model, { min: number; max: number; label: string; low: string; high: string }> = {
  poly: { min: 0, max: 15, label: 'Polynomial degree', low: 'degree 0 is a flat line', high: 'a higher degree is more flexible' },
  knn: { min: 1, max: 30, label: 'Neighbours k (small k = flexible)', low: 'few neighbours follow every point', high: 'many neighbours average out the detail' },
  spline: { min: 0, max: 12, label: 'Interior knots', low: 'no knots is a plain cubic', high: 'more knots bend more freely' },
};
/** For k-NN a small k is flexible; map a 0..1 "flexibility" so charts can run left to right from simple to complex. */
export const flexOrder = (model: Model, values: number[]) => (model === 'knn' ? values.slice().reverse() : values);

// ---------- the experiment ----------
export type Experiment = { xs: number[]; truth: number[]; fits: number[][]; mean: number[]; bias2: number[]; variance: number[]; trainX: number[][]; trainY: number[][]; trainErr: number; sigma: number; grid: number[] };
export const GRID = Array.from({ length: 101 }, (_, i) => i / 100);
export type Design = 'random' | 'spread' | 'even';
export function drawTraining(f: (x: number) => number, n: number, sigma: number, r: () => number, design: Design = 'spread') { const xs = Array.from({ length: n }, (_, i) => (design === 'spread' ? (i + r()) / n : design === 'even' ? i / Math.max(1, n - 1) : r())).sort((a, b) => a - b); return { xs, ys: xs.map((x) => f(x) + sigma * gauss(r)) }; }
export function experiment(f: (x: number) => number, model: Model, complexity: number, n: number, sigma: number, M: number, seed: number, lambda = 0, design: Design = 'spread'): Experiment {
  const r = rng(seed), fits: number[][] = [], trainX: number[][] = [], trainY: number[][] = []; let tr = 0;
  for (let m = 0; m < M; m++) { const { xs, ys } = drawTraining(f, n, sigma, r, design), p = fitModel(model, xs, ys, complexity, lambda); fits.push(GRID.map(p)); trainX.push(xs); trainY.push(ys); tr += xs.reduce((s, x, i) => s + (p(x) - ys[i]) ** 2, 0) / n; }
  const truth = GRID.map(f), mean = GRID.map((_, g) => fits.reduce((s, ft) => s + ft[g], 0) / M), bias2 = mean.map((m, g) => (m - truth[g]) ** 2), variance = GRID.map((_, g) => fits.reduce((s, ft) => s + (ft[g] - mean[g]) ** 2, 0) / M);
  return { xs: GRID, truth, fits, mean, bias2, variance, trainX, trainY, trainErr: tr / M, sigma, grid: GRID };
}
export const avg = (a: number[]) => a.reduce((s, v) => s + v, 0) / a.length;
export function decomposition(e: Experiment) { const b = avg(e.bias2), v = avg(e.variance), noise = e.sigma ** 2; return { bias2: b, variance: v, noise, test: b + v + noise, train: e.trainErr }; }
/** Empirical check: mean squared error on fresh noisy test points, same fits. */
export function empiricalTest(e: Experiment, f: (x: number) => number, seed: number, per = 40) { const r = rng(seed); let s = 0, c = 0; for (const ft of e.fits) for (let i = 0; i < per; i++) { const x = r(), g = Math.min(100, Math.round(x * 100)), y = f(x) + e.sigma * gauss(r); s += (ft[g] - y) ** 2; c++; } return s / c; }
/** Complexity sweep: bias^2, variance, train and expected test error for each complexity value. */
export function sweep(f: (x: number) => number, model: Model, values: number[], n: number, sigma: number, M: number, seed: number, lambda = 0, design: Design = 'spread') {
  return values.map((c) => { const e = experiment(f, model, c, n, sigma, M, seed, lambda, design), d = decomposition(e); return { c, ...d }; });
}
export function learningCurve(f: (x: number) => number, model: Model, complexity: number, sizes: number[], sigma: number, M: number, seed: number, lambda = 0, design: Design = 'spread') {
  return sizes.map((n) => { const e = experiment(f, model, complexity, n, sigma, M, seed + n, lambda, design), d = decomposition(e); return { n, train: d.train, test: d.test, bias2: d.bias2, variance: d.variance }; });
}

// ---------- ridge and lasso ----------
export type Path = { lambdas: number[]; coefs: number[][]; nonzero: number[] };
function features(xs: number[], deg: number) { return xs.map((x) => legendre(tOf(x), deg).slice(1)); }
export function ridgeCoefs(X: number[][], y: number[], lambda: number): { b0: number; b: number[] } {
  const n = X.length, p = X[0].length, ym = avg(y), mu = Array.from({ length: p }, (_, j) => avg(X.map((r) => r[j]))), Xc = X.map((r) => r.map((v, j) => v - mu[j])), G = Array.from({ length: p }, (_, i) => Array.from({ length: p }, (_, j) => Xc.reduce((s, r) => s + r[i] * r[j], 0) / n + (i === j ? lambda + 1e-12 : 0)));
  const b = chol(G, Array.from({ length: p }, (_, i) => Xc.reduce((s, r, k) => s + r[i] * (y[k] - ym), 0) / n)); return { b0: ym - b.reduce((s, v, j) => s + v * mu[j], 0), b };
}
export function lassoCoefs(X: number[][], y: number[], lambda: number, start?: number[]): { b0: number; b: number[] } {
  const n = X.length, p = X[0].length, ym = avg(y), mu = Array.from({ length: p }, (_, j) => avg(X.map((r) => r[j]))), Xc = X.map((r) => r.map((v, j) => v - mu[j])), z = Array.from({ length: p }, (_, j) => Xc.reduce((s, r) => s + r[j] ** 2, 0) / n);
  const b = start ? start.slice() : new Array(p).fill(0), res = y.map((v, k) => v - ym - Xc[k].reduce((s, a, j) => s + a * b[j], 0));
  for (let it = 0; it < 500; it++) { let delta = 0; for (let j = 0; j < p; j++) { if (z[j] < 1e-12) continue; let rho = 0; for (let k = 0; k < n; k++) rho += Xc[k][j] * (res[k] + Xc[k][j] * b[j]); rho /= n; const nb = Math.sign(rho) * Math.max(0, Math.abs(rho) - lambda) / z[j]; if (nb !== b[j]) { const d = nb - b[j]; for (let k = 0; k < n; k++) res[k] -= Xc[k][j] * d; delta = Math.max(delta, Math.abs(d)); b[j] = nb; } } if (delta < 1e-9) break; }
  return { b0: ym - b.reduce((s, v, j) => s + v * mu[j], 0), b };
}
export function regPath(xs: number[], ys: number[], deg: number, kind: 'ridge' | 'lasso', lo = -6, hi = 1, steps = 36): Path {
  const X = features(xs, deg), lambdas = Array.from({ length: steps }, (_, i) => 10 ** (hi - ((hi - lo) * i) / (steps - 1))); let warm: number[] | undefined;
  const coefs = lambdas.map((l) => { if (kind === 'ridge') return ridgeCoefs(X, ys, l).b; const o = lassoCoefs(X, ys, l, warm); warm = o.b; return o.b; });
  return { lambdas, coefs, nonzero: coefs.map((c) => c.filter((v) => Math.abs(v) > 1e-9).length) };
}
export function regPredictor(xs: number[], ys: number[], deg: number, kind: 'ridge' | 'lasso', lambda: number): { predict: Predictor; coefs: number[]; nonzero: number } {
  const X = features(xs, deg), o = kind === 'ridge' ? ridgeCoefs(X, ys, lambda) : lassoCoefs(X, ys, lambda);
  return { predict: (x) => o.b0 + legendre(tOf(x), deg).slice(1).reduce((s, v, j) => s + v * o.b[j], 0), coefs: o.b, nonzero: o.b.filter((v) => Math.abs(v) > 1e-9).length };
}

// ---------- cross-validation ----------
export function folds(n: number, k: number, seed: number): number[] { const r = rng(seed), idx = Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; } const out = new Array(n); idx.forEach((v, pos) => (out[v] = pos % k)); return out; }
export function cvError(xs: number[], ys: number[], fold: number[], k: number, fit: (x: number[], y: number[]) => Predictor): number {
  let s = 0, c = 0; for (let f = 0; f < k; f++) { const tx: number[] = [], ty: number[] = [], vx: number[] = [], vy: number[] = []; xs.forEach((x, i) => (fold[i] === f ? (vx.push(x), vy.push(ys[i])) : (tx.push(x), ty.push(ys[i])))); if (!vx.length || !tx.length) continue; const p = fit(tx, ty); vx.forEach((x, i) => { s += (p(x) - vy[i]) ** 2; c++; }); } return s / Math.max(1, c);
}
/** Mean squared error of a predictor against the noiseless truth, plus sigma^2: the expected test error. */
export const testErr = (p: Predictor, f: (x: number) => number, sigma: number) => avg(GRID.map((x) => (p(x) - f(x)) ** 2)) + sigma * sigma;

// ---------- double descent ----------
export function doubleDescent(f: (x: number) => number, n: number, sigma: number, ps: number[], reps: number, seed: number, scale = 8) {
  const out = ps.map((p) => ({ p, test: 0, train: 0 })), r = rng(seed);
  for (let rep = 0; rep < reps; rep++) {
    const { xs, ys } = drawTraining(f, n, sigma, r), pmax = Math.max(...ps), W = Array.from({ length: pmax }, () => scale * gauss(r)), B = Array.from({ length: pmax }, () => r());
    ps.forEach((p, idx) => {
      const phi = (x: number) => Array.from({ length: p }, (_, j) => Math.max(0, W[j] * (x - B[j])) / Math.sqrt(p)), Phi = xs.map(phi), lam = 1e-8; let w: number[];
      if (p <= n) { const G = Array.from({ length: p }, (_, i) => Array.from({ length: p }, (_, j) => Phi.reduce((s, row) => s + row[i] * row[j], 0) + (i === j ? lam : 0))); w = chol(G, Array.from({ length: p }, (_, i) => Phi.reduce((s, row, k) => s + row[i] * ys[k], 0))); }
      else { const K = Phi.map((a) => Phi.map((b, j2) => a.reduce((s, v, t) => s + v * b[t], 0))).map((row, i) => row.map((v, j) => v + (i === j ? lam : 0))), al = chol(K, ys); w = Array.from({ length: p }, (_, j) => Phi.reduce((s, row, k) => s + row[j] * al[k], 0)); }
      const pred = (x: number) => { const ph = phi(x); let s = 0; for (let j = 0; j < p; j++) s += w[j] * ph[j]; return s; };
      out[idx].test += testErr(pred, f, sigma) / reps; out[idx].train += xs.reduce((s, x, i) => s + (pred(x) - ys[i]) ** 2, 0) / n / reps;
    });
  }
  return out;
}

// ---------- choosing the model on the test set ----------
export function selectionBias(f: (x: number) => number, n: number, nVal: number, sigma: number, maxDeg: number, reps: number, seed: number) {
  const r = rng(seed); let optimistic = 0, honest = 0, deg = 0;
  for (let t = 0; t < reps; t++) {
    const tr = drawTraining(f, n, sigma, r), va = drawTraining(f, nVal, sigma, r); let best = Infinity, bp: Predictor = () => 0, bd = 0;
    for (let d = 0; d <= Math.min(maxDeg, n - 1); d++) { const p = fitPoly(tr.xs, tr.ys, d), e = va.xs.reduce((s, x, i) => s + (p(x) - va.ys[i]) ** 2, 0) / nVal; if (e < best) { best = e; bp = p; bd = d; } }
    optimistic += best / reps; honest += testErr(bp, f, sigma) / reps; deg += bd / reps;
  }
  return { optimistic, honest, meanDegree: deg };
}
