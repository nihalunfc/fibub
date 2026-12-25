// Integral equations: Volterra and Fredholm of the second kind (direct and by iteration), Fredholm of the first kind
// (ill-posed: naive solve, Tikhonov and truncated SVD), and Abel's equation. Pure maths, no DOM.
import { rng } from './fractional-derivatives.ts';

export type K2 = (x: number, t: number) => number;

/** Gauss-Legendre nodes and weights on [a, b] (Newton on the Legendre polynomials). */
export function gaussLegendre(n: number, a = -1, b = 1): { x: Float64Array; w: Float64Array } {
  const x = new Float64Array(n), w = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    let z = Math.cos((Math.PI * (i + 0.75)) / (n + 0.5)), pp = 1;
    for (let it = 0; it < 100; it++) {
      let p1 = 1, p2 = 0;
      for (let j = 0; j < n; j++) { const p3 = p2; p2 = p1; p1 = ((2 * j + 1) * z * p2 - j * p3) / (j + 1); }
      pp = (n * (z * p1 - p2)) / (z * z - 1);
      const dz = p1 / pp; z -= dz; if (Math.abs(dz) < 1e-15) break;
    }
    x[i] = ((a + b) / 2) - ((b - a) / 2) * z; w[i] = (b - a) / ((1 - z * z) * pp * pp);
  }
  // ascending order
  const idx = Array.from(x.keys()).sort((p, q) => x[p] - x[q]);
  return { x: Float64Array.from(idx, (i) => x[i]), w: Float64Array.from(idx, (i) => w[i]) };
}

/** Solve A x = b by Gaussian elimination with partial pivoting. `minPivot` is the smallest pivot relative to the largest (about 1/condition). */
export function solveLinear(A: Float64Array[], b: ArrayLike<number>): { x: Float64Array; minPivot: number; singular: boolean } {
  const n = b.length, M = A.map((r) => Float64Array.from(r)), x = Float64Array.from(b);
  let big = 0, small = Infinity;
  for (const r of M) for (const v of r) big = Math.max(big, Math.abs(v));
  for (let c = 0; c < n; c++) {
    let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
    [M[c], M[p]] = [M[p], M[c]]; [x[c], x[p]] = [x[p], x[c]];
    const piv = M[c][c]; small = Math.min(small, Math.abs(piv));
    if (piv === 0) continue;
    for (let r = c + 1; r < n; r++) { const f = M[r][c] / piv; if (f === 0) continue; for (let k = c; k < n; k++) M[r][k] -= f * M[c][k]; x[r] -= f * x[c]; }
  }
  for (let c = n - 1; c >= 0; c--) { let s = x[c]; for (let k = c + 1; k < n; k++) s -= M[c][k] * x[k]; x[c] = s / M[c][c]; }
  const rel = small / (big || 1);
  return { x, minPivot: rel, singular: !(rel > 1e-13) || x.some((v) => !Number.isFinite(v)) };
}

/** Jacobi eigenvalues and eigenvectors of a symmetric matrix (columns of V), eigenvalues sorted by decreasing absolute value. */
export function jacobiEigen(S: Float64Array[]): { values: Float64Array; vectors: Float64Array[] } {
  const n = S.length, A = S.map((r) => Float64Array.from(r)), V = Array.from({ length: n }, (_, i) => { const r = new Float64Array(n); r[i] = 1; return r; });
  for (let sweep = 0; sweep < 60; sweep++) {
    let off = 0; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) off += A[i][j] * A[i][j];
    if (off < 1e-30) break;
    for (let p = 0; p < n - 1; p++) for (let q = p + 1; q < n; q++) {
      if (Math.abs(A[p][q]) < 1e-300) continue;
      const th = (A[q][q] - A[p][p]) / (2 * A[p][q]), t = Math.sign(th || 1) / (Math.abs(th) + Math.sqrt(th * th + 1)), c = 1 / Math.sqrt(t * t + 1), s = t * c;
      for (let k = 0; k < n; k++) { const akp = A[k][p], akq = A[k][q]; A[k][p] = c * akp - s * akq; A[k][q] = s * akp + c * akq; }
      for (let k = 0; k < n; k++) { const apk = A[p][k], aqk = A[q][k]; A[p][k] = c * apk - s * aqk; A[q][k] = s * apk + c * aqk; }
      for (let k = 0; k < n; k++) { const vkp = V[k][p], vkq = V[k][q]; V[k][p] = c * vkp - s * vkq; V[k][q] = s * vkp + c * vkq; }
    }
  }
  const order = Array.from({ length: n }, (_, i) => i).sort((a, b) => Math.abs(A[b][b]) - Math.abs(A[a][a]));
  return { values: Float64Array.from(order, (i) => A[i][i]), vectors: order.map((j) => Float64Array.from(V, (r) => r[j])) };
}

// ---------- Fredholm second kind ----------
export type Fred2 = { x: Float64Array; w: Float64Array; y: Float64Array; Kmat: Float64Array[]; minPivot: number; singular: boolean; at: (x: number) => number };
/** y(x) = f(x) + lam * integral_a^b K(x, t) y(t) dt by the Nystrom method with n Gauss-Legendre nodes. */
export function fredholm2(K: K2, f: (x: number) => number, lam: number, a: number, b: number, n: number): Fred2 {
  const { x, w } = gaussLegendre(n, a, b), Kmat = Array.from({ length: n }, (_, i) => Float64Array.from({ length: n }, (_, j) => K(x[i], x[j])));
  const A = Kmat.map((r, i) => Float64Array.from(r, (v, j) => (i === j ? 1 : 0) - lam * v * w[j]));
  const rhs = Float64Array.from(x, f), sol = solveLinear(A, rhs);
  const y = sol.x;
  const at = (xx: number) => { let s = 0; for (let j = 0; j < n; j++) s += w[j] * K(xx, x[j]) * y[j]; return f(xx) + lam * s; };
  return { x, w, y, Kmat, minPivot: sol.minPivot, singular: sol.singular, at };
}
/** Neumann series y_{k+1} = f + lam K y_k on the Nystrom nodes. Returns every iterate and the change between passes. */
export function neumann(K: K2, f: (x: number) => number, lam: number, a: number, b: number, n: number, passes: number): { x: Float64Array; iterates: Float64Array[]; change: number[] } {
  const { x, w } = gaussLegendre(n, a, b), it: Float64Array[] = [Float64Array.from(x, f)], change: number[] = [];
  const Kw = Array.from({ length: n }, (_, i) => Float64Array.from({ length: n }, (_, j) => K(x[i], x[j]) * w[j]));
  for (let p = 0; p < passes; p++) {
    const y = it[p], next = new Float64Array(n); let d = 0;
    for (let i = 0; i < n; i++) { let s = 0; for (let j = 0; j < n; j++) s += Kw[i][j] * y[j]; next[i] = f(x[i]) + lam * s; d = Math.max(d, Math.abs(next[i] - y[i])); }
    it.push(next); change.push(d);
  }
  return { x, iterates: it, change };
}
/** Spectrum of the kernel operator: the characteristic values lam_k = 1/mu_k (eigenvalues mu_k of K) with the largest |mu|, and the spectral radius. */
export function kernelSpectrum(K: K2, a: number, b: number, n: number): { mu: number[]; lambda: number[]; radius: number; symmetric: boolean } {
  const { x, w } = gaussLegendre(n, a, b), sw = Float64Array.from(w, Math.sqrt);
  const S = Array.from({ length: n }, (_, i) => Float64Array.from({ length: n }, (_, j) => sw[i] * K(x[i], x[j]) * sw[j]));
  let sym = true; for (let i = 0; i < n && sym; i++) for (let j = 0; j < i; j++) if (Math.abs(S[i][j] - S[j][i]) > 1e-9 * (Math.abs(S[i][j]) + 1e-12)) { sym = false; break; }
  if (sym) { const e = jacobiEigen(S), mu = Array.from(e.values).filter((v) => Math.abs(v) > 1e-9 * Math.abs(e.values[0])).slice(0, 6); return { mu, lambda: mu.map((m) => 1 / m), radius: Math.abs(e.values[0]), symmetric: true }; }
  // power iteration on the non-symmetric operator
  let v = Float64Array.from({ length: n }, (_, i) => 1 + 0.1 * Math.sin(i)), r = 0;
  for (let it = 0; it < 200; it++) { const u = new Float64Array(n); for (let i = 0; i < n; i++) { let s = 0; for (let j = 0; j < n; j++) s += S[i][j] * v[j]; u[i] = s; } const nm = Math.hypot(...u); if (!nm) break; r = nm / Math.hypot(...v); v = u.map((q) => q / nm); }
  return { mu: [], lambda: [], radius: r, symmetric: false };
}

// ---------- Volterra second kind ----------
/** y(x) = f(x) + lam * integral_0^x K(x, t) y(t) dt on [0, X] by the trapezoid rule marched forward (order 2). */
export function volterra2(K: K2, f: (x: number) => number, lam: number, X: number, n: number): { x: Float64Array; y: Float64Array } {
  const h = X / n, x = new Float64Array(n + 1), y = new Float64Array(n + 1);
  for (let i = 0; i <= n; i++) x[i] = i * h;
  y[0] = f(0);
  for (let i = 1; i <= n; i++) {
    let s = 0.5 * K(x[i], x[0]) * y[0];
    for (let j = 1; j < i; j++) s += K(x[i], x[j]) * y[j];
    const kii = 0.5 * lam * h * K(x[i], x[i]);
    y[i] = (f(x[i]) + lam * h * s) / (1 - kii);
  }
  return { x, y };
}
/** Picard iterates y_{k+1}(x) = f(x) + lam integral_0^x K y_k dt (cumulative trapezoid). */
export function picard(K: K2, f: (x: number) => number, lam: number, X: number, n: number, passes: number): { x: Float64Array; iterates: Float64Array[]; change: number[] } {
  const h = X / n, x = Float64Array.from({ length: n + 1 }, (_, i) => i * h), it = [Float64Array.from(x, f)], change: number[] = [];
  for (let p = 0; p < passes; p++) {
    const y = it[p], next = new Float64Array(n + 1); let d = 0;
    for (let i = 0; i <= n; i++) { let s = 0; for (let j = 0; j <= i; j++) s += (j === 0 || j === i ? 0.5 : 1) * K(x[i], x[j]) * y[j]; if (i === 0) s = 0; next[i] = f(x[i]) + lam * h * s; d = Math.max(d, Math.abs(next[i] - y[i])); }
    it.push(next); change.push(d);
  }
  return { x, iterates: it, change };
}

// ---------- Fredholm first kind (ill-posed) ----------
export type First = {
  x: Float64Array; sigma: Float64Array; coef: Float64Array; g: Float64Array; gClean: Float64Array; yTrue: Float64Array;
  naive: Float64Array; naiveSingular: boolean; tikhonov: (alpha: number) => Float64Array; tsvd: (k: number) => Float64Array;
  residual: (y: ArrayLike<number>) => number; noiseNorm: number; suggest: () => number; cond: number;
};
/** int_a^b K(x, t) y(t) dt = g(x), data g = A y_true + relative noise `noise` (Gaussian, seeded). */
export function fredholm1(K: K2, yTrue: (x: number) => number, a: number, b: number, n: number, noise: number, seed: number): First {
  const { x, w } = gaussLegendre(n, a, b), yt = Float64Array.from(x, yTrue);
  const A = Array.from({ length: n }, (_, i) => Float64Array.from({ length: n }, (_, j) => K(x[i], x[j]) * w[j]));
  const gClean = Float64Array.from(A, (r) => r.reduce((s, v, j) => s + v * yt[j], 0));
  const { gauss } = rng(seed), rms = Math.sqrt(gClean.reduce((s, v) => s + v * v, 0) / n) || 1;
  const g = Float64Array.from(gClean, (v) => v + noise * rms * gauss());
  const noiseNorm = noise * rms * Math.sqrt(n);
  const AtA = Array.from({ length: n }, (_, i) => Float64Array.from({ length: n }, (_, j) => { let s = 0; for (let k = 0; k < n; k++) s += A[k][i] * A[k][j]; return s; }));
  const Atg = Float64Array.from({ length: n }, (_, i) => { let s = 0; for (let k = 0; k < n; k++) s += A[k][i] * g[k]; return s; });
  const E = jacobiEigen(AtA), sigma = Float64Array.from(E.values, (v) => Math.sqrt(Math.max(v, 0)));
  const proj = E.vectors.map((v) => v.reduce((s, q, i) => s + q * Atg[i], 0)); // v_k . A^T g = sigma_k u_k . g
  const coef = Float64Array.from(proj, (p, k) => (sigma[k] > 0 ? Math.abs(p) / sigma[k] : 0));
  const naive = solveLinear(A, g);
  const build = (weights: (k: number) => number) => { const y = new Float64Array(n); E.vectors.forEach((v, k) => { const c = weights(k) * proj[k]; if (c !== 0) for (let i = 0; i < n; i++) y[i] += c * v[i]; }); return y; };
  const residual = (y: ArrayLike<number>) => { let s = 0; for (let i = 0; i < n; i++) { let r = -g[i]; for (let j = 0; j < n; j++) r += A[i][j] * y[j]; s += r * r; } return Math.sqrt(s); };
  const tikhonov = (alpha: number) => build((k) => 1 / (sigma[k] * sigma[k] + alpha));
  const tsvd = (kk: number) => build((k) => (k < kk && sigma[k] > 0 ? 1 / (sigma[k] * sigma[k]) : 0));
  // discrepancy principle: smallest regularisation whose residual reaches the noise level (bisection in log alpha)
  const suggest = () => { const target = Math.max(noiseNorm, 1e-12); let lo = -16, hi = 2; for (let i = 0; i < 60; i++) { const mid = (lo + hi) / 2; if (residual(tikhonov(10 ** mid)) > target) hi = mid; else lo = mid; } return 10 ** ((lo + hi) / 2); };
  return { x, sigma, coef, g, gClean, yTrue: yt, naive: naive.x, naiveSingular: naive.singular, tikhonov, tsvd, residual, noiseNorm, suggest, cond: sigma[0] / (sigma[n - 1] || 1e-300) };
}

// ---------- Abel ----------
/** Abel's equation int_0^x y(t) / sqrt(x - t) dt = g(x) on [0, X], by product integration with y constant on each cell. Returns the cell midpoints and y there. */
export function abelSolve(g: ArrayLike<number>, X: number): { x: Float64Array; y: Float64Array } {
  const n = g.length - 1, h = X / n, y = new Float64Array(n), c = 2 * Math.sqrt(h);
  const wgt = (m: number) => c * (Math.sqrt(m) - Math.sqrt(m - 1)); // weight for lag m = i - j >= 1
  for (let i = 1; i <= n; i++) { let s = g[i]; for (let j = 0; j < i - 1; j++) s -= wgt(i - j) * y[j]; y[i - 1] = s / wgt(1); }
  return { x: Float64Array.from({ length: n }, (_, j) => (j + 0.5) * h), y };
}
/** Forward Abel integral of a function y: g(x) = integral_0^x y(t)/sqrt(x-t) dt by Gauss-Jacobi-style substitution t = x - s^2 (smooth integrand). */
export function abelForward(y: (t: number) => number, x: number, m = 64): number {
  if (x <= 0) return 0;
  const { x: z, w } = gaussLegendre(m, 0, Math.sqrt(x));
  let s = 0; for (let i = 0; i < m; i++) s += 2 * w[i] * y(x - z[i] * z[i]);
  return s;
}
