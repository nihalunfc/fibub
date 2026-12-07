// Random matrices: Gaussian (GOE, GUE, GSE), Wishart/Laguerre and circular (COE, CUE, CSE) ensembles, with the usual statistics:
// density, nearest-neighbour spacing, ratio, number variance, spectral rigidity, form factor and the Tracy-Widom law. Plain TypeScript.
import { symEig, tql2, rng } from './spin-chains.ts';

// ---------------------------------------------------------------- random variables (seeded)
export class Rand {
  u: () => number; private spare: number | null = null;
  constructor(seed: number) { this.u = rng(seed); }
  normal(): number {
    if (this.spare !== null) { const s = this.spare; this.spare = null; return s; }
    let a = 0; while (a < 1e-300) a = this.u();
    const r = Math.sqrt(-2 * Math.log(a)), t = 2 * Math.PI * this.u(); this.spare = r * Math.sin(t); return r * Math.cos(t);
  }
  gamma(k: number): number { // Marsaglia and Tsang (2000), shape k, scale 1
    if (k < 1) return this.gamma(k + 1) * Math.pow(this.u() || 1e-300, 1 / k);
    const d = k - 1 / 3, c = 1 / Math.sqrt(9 * d);
    for (;;) { let x: number, v: number; do { x = this.normal(); v = 1 + c * x; } while (v <= 0); v = v * v * v; const u = this.u(); if (Math.log(u || 1e-300) < 0.5 * x * x + d - d * v + d * Math.log(v)) return d * v; }
  }
  /** chi variable with k degrees of freedom (k > 0, need not be an integer). */
  chi(k: number): number { return Math.sqrt(2 * this.gamma(k / 2)); }
}

export type Kind = 'goe' | 'gue' | 'gse' | 'wishart1' | 'wishart2' | 'wishart4' | 'coe' | 'cue' | 'cse';
export const KINDS: Record<Kind, { name: string; beta: number; family: 'gauss' | 'laguerre' | 'circular'; max: number }> = {
  goe: { name: 'GOE (real symmetric)', beta: 1, family: 'gauss', max: 4000 }, gue: { name: 'GUE (complex Hermitian)', beta: 2, family: 'gauss', max: 4000 }, gse: { name: 'GSE (quaternion self-dual)', beta: 4, family: 'gauss', max: 4000 },
  wishart1: { name: 'Wishart, real (Laguerre beta = 1)', beta: 1, family: 'laguerre', max: 4000 }, wishart2: { name: 'Wishart, complex (beta = 2)', beta: 2, family: 'laguerre', max: 4000 }, wishart4: { name: 'Wishart, quaternion (beta = 4)', beta: 4, family: 'laguerre', max: 4000 },
  coe: { name: 'COE (circular orthogonal)', beta: 1, family: 'circular', max: 100 }, cue: { name: 'CUE (circular unitary)', beta: 2, family: 'circular', max: 100 }, cse: { name: 'CSE (circular symplectic)', beta: 4, family: 'circular', max: 50 },
};

// ---------------------------------------------------------------- tridiagonal models (Dumitriu and Edelman 2002) for any beta
/** Eigenvalues of the beta-Hermite tridiagonal model, scaled so the semicircle has radius 2 (sorted). */
export function gaussianTri(beta: number, N: number, R: Rand): Float64Array {
  const d = new Float64Array(N), e = new Float64Array(N);
  for (let i = 0; i < N; i++) d[i] = R.normal() * Math.SQRT2;
  for (let i = 1; i < N; i++) e[i] = R.chi(beta * (N - i));
  const sc = 1 / (Math.SQRT2 * Math.sqrt(beta * N / 2));
  for (let i = 0; i < N; i++) { d[i] *= sc; e[i] *= sc; }
  tql2(d, e, N, null); return d;
}
/** Direct sampling of a full N x N matrix: GOE (real symmetric) or GUE (complex Hermitian), same scaling as gaussianTri. */
export function gaussianFull(beta: 1 | 2, N: number, R: Rand): Float64Array {
  const sc = 1 / Math.sqrt(beta * N / 2);
  if (beta === 1) {
    const A = new Float64Array(N * N);
    for (let i = 0; i < N; i++) for (let j = i; j < N; j++) { const v = i === j ? R.normal() : R.normal() / Math.SQRT2; A[i * N + j] = A[j * N + i] = v * sc; }
    const ev = symEig(A, N, false).values; return Float64Array.from(ev);
  }
  const M = 2 * N, A = new Float64Array(M * M);
  for (let i = 0; i < N; i++) for (let j = i; j < N; j++) {
    const re = i === j ? R.normal() : R.normal() / Math.SQRT2, im = i === j ? 0 : R.normal() / Math.SQRT2;
    // H = A + iB embedded as [[A, -B], [B, A]]; B antisymmetric
    A[i * M + j] = A[(N + i) * M + N + j] = re * sc; A[j * M + i] = A[(N + j) * M + N + i] = re * sc;
    A[i * M + N + j] = -im * sc; A[(N + j) * M + i] = -im * sc; A[j * M + N + i] = im * sc; A[(N + i) * M + j] = im * sc;
  }
  const ev = symEig(A, M, false).values, out = new Float64Array(N); for (let i = 0; i < N; i++) out[i] = (ev[2 * i] + ev[2 * i + 1]) / 2; return out;
}
/** Eigenvalues of (1/n) X X^dagger for a p x n Gaussian matrix (beta = 1, 2, 4), p <= n, via the bidiagonal model; sorted. */
export function wishartTri(beta: number, p: number, n: number, R: Rand): Float64Array {
  const dg: number[] = [], eg: number[] = [];
  for (let i = 0; i < p; i++) dg.push(R.chi(beta * (n - i)));
  for (let i = 0; i < p - 1; i++) eg.push(R.chi(beta * (p - 1 - i)));
  // B upper bidiagonal (diag dg, super eg); B^T B tridiagonal: diag d_i^2 + e_{i-1}^2, off e_i d_i
  const d = new Float64Array(p), e = new Float64Array(p);
  for (let i = 0; i < p; i++) d[i] = dg[i] * dg[i] + (i > 0 ? eg[i - 1] * eg[i - 1] : 0);
  for (let i = 1; i < p; i++) e[i] = eg[i - 1] * dg[i - 1];
  const sc = 1 / (beta * n); for (let i = 0; i < p; i++) { d[i] *= sc; e[i] *= sc; }
  tql2(d, e, p, null); return d;
}
/** Direct real or complex Wishart for checking: eigenvalues of (1/n) X X^dagger. */
export function wishartFull(beta: 1 | 2, p: number, n: number, R: Rand): Float64Array {
  const s = beta === 1 ? 1 : Math.SQRT1_2;
  const Xr = new Float64Array(p * n), Xi = new Float64Array(p * n);
  for (let i = 0; i < p * n; i++) { Xr[i] = R.normal() * s; if (beta === 2) Xi[i] = R.normal() * s; }
  const M = beta === 1 ? p : 2 * p, A = new Float64Array(M * M);
  for (let i = 0; i < p; i++) for (let j = i; j < p; j++) {
    let re = 0, im = 0;
    for (let k = 0; k < n; k++) { re += Xr[i * n + k] * Xr[j * n + k] + Xi[i * n + k] * Xi[j * n + k]; im += Xi[i * n + k] * Xr[j * n + k] - Xr[i * n + k] * Xi[j * n + k]; }
    re /= n; im /= n;
    if (beta === 1) A[i * M + j] = A[j * M + i] = re;
    else { A[i * M + j] = A[j * M + i] = re; A[(p + i) * M + p + j] = A[(p + j) * M + p + i] = re; A[i * M + p + j] = -im; A[j * M + p + i] = im; A[(p + j) * M + i] = -im; A[(p + i) * M + j] = im; }
  }
  const ev = symEig(A, M, false).values; if (beta === 1) return Float64Array.from(ev);
  const out = new Float64Array(p); for (let i = 0; i < p; i++) out[i] = (ev[2 * i] + ev[2 * i + 1]) / 2; return out;
}

// ---------------------------------------------------------------- circular ensembles
/** Haar unitary N x N (Gram-Schmidt of a complex Ginibre matrix), returned as separate real and imaginary parts, row-major. */
export function haarUnitary(N: number, R: Rand): { re: Float64Array; im: Float64Array } {
  const re = new Float64Array(N * N), im = new Float64Array(N * N); // columns orthonormalised; stored row-major
  const cols: [Float64Array, Float64Array][] = [];
  for (let c = 0; c < N; c++) {
    const a = new Float64Array(N), b = new Float64Array(N);
    for (let i = 0; i < N; i++) { a[i] = R.normal(); b[i] = R.normal(); }
    for (let pass = 0; pass < 2; pass++) for (const [qa, qb] of cols) {
      let dr = 0, di = 0; for (let i = 0; i < N; i++) { dr += qa[i] * a[i] + qb[i] * b[i]; di += qa[i] * b[i] - qb[i] * a[i]; }
      for (let i = 0; i < N; i++) { a[i] -= dr * qa[i] - di * qb[i]; b[i] -= dr * qb[i] + di * qa[i]; }
    }
    let nn = 0; for (let i = 0; i < N; i++) nn += a[i] * a[i] + b[i] * b[i]; nn = Math.sqrt(nn);
    for (let i = 0; i < N; i++) { a[i] /= nn; b[i] /= nn; }
    cols.push([a, b]);
  }
  for (let c = 0; c < N; c++) for (let i = 0; i < N; i++) { re[i * N + c] = cols[c][0][i]; im[i * N + c] = cols[c][1][i]; }
  return { re, im };
}
/** Eigenphases in (-pi, pi], sorted, of a unitary matrix (via the Cayley transform H = i (1-U)(1+U)^-1, whose eigenvalues are tan(theta/2)). */
export function unitaryPhases(U: { re: Float64Array; im: Float64Array }, N: number): Float64Array {
  // solve (I + U) X = (I - U) by complex Gaussian elimination with partial pivoting
  const Ar = new Float64Array(N * N), Ai = new Float64Array(N * N), Br = new Float64Array(N * N), Bi = new Float64Array(N * N);
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const k = i * N + j, d = i === j ? 1 : 0; Ar[k] = d + U.re[k]; Ai[k] = U.im[k]; Br[k] = d - U.re[k]; Bi[k] = -U.im[k]; }
  for (let c = 0; c < N; c++) {
    let p = c, best = -1; for (let r = c; r < N; r++) { const m = Ar[r * N + c] ** 2 + Ai[r * N + c] ** 2; if (m > best) { best = m; p = r; } }
    if (p !== c) for (let j = 0; j < N; j++) { for (const [X] of [[Ar], [Ai], [Br], [Bi]] as [Float64Array][]) { const t = X[c * N + j]; X[c * N + j] = X[p * N + j]; X[p * N + j] = t; } }
    const pr = Ar[c * N + c], pi = Ai[c * N + c], den = pr * pr + pi * pi;
    for (let r = c + 1; r < N; r++) {
      const fr = (Ar[r * N + c] * pr + Ai[r * N + c] * pi) / den, fi = (Ai[r * N + c] * pr - Ar[r * N + c] * pi) / den;
      if (fr === 0 && fi === 0) continue;
      for (let j = c; j < N; j++) { Ar[r * N + j] -= fr * Ar[c * N + j] - fi * Ai[c * N + j]; Ai[r * N + j] -= fr * Ai[c * N + j] + fi * Ar[c * N + j]; }
      for (let j = 0; j < N; j++) { Br[r * N + j] -= fr * Br[c * N + j] - fi * Bi[c * N + j]; Bi[r * N + j] -= fr * Bi[c * N + j] + fi * Br[c * N + j]; }
    }
  }
  for (let c = N - 1; c >= 0; c--) {
    const pr = Ar[c * N + c], pi = Ai[c * N + c], den = pr * pr + pi * pi;
    for (let j = 0; j < N; j++) { const xr = (Br[c * N + j] * pr + Bi[c * N + j] * pi) / den, xi = (Bi[c * N + j] * pr - Br[c * N + j] * pi) / den; Br[c * N + j] = xr; Bi[c * N + j] = xi; }
    for (let r = 0; r < c; r++) { const fr = Ar[r * N + c], fi = Ai[r * N + c]; for (let j = 0; j < N; j++) { Br[r * N + j] -= fr * Br[c * N + j] - fi * Bi[c * N + j]; Bi[r * N + j] -= fr * Bi[c * N + j] + fi * Br[c * N + j]; } }
  }
  // H = i X: real part -Xi, imaginary part Xr (Hermitian up to rounding)
  const M = 2 * N, A = new Float64Array(M * M);
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    const hr = (-Bi[i * N + j] - Bi[j * N + i]) / 2, hi = (Br[i * N + j] - Br[j * N + i]) / 2;
    A[i * M + j] = hr; A[(N + i) * M + N + j] = hr; A[i * M + N + j] = -hi; A[(N + i) * M + j] = hi;
  }
  const ev = symEig(A, M, false).values, out = new Float64Array(N);
  for (let i = 0; i < N; i++) out[i] = 2 * Math.atan((ev[2 * i] + ev[2 * i + 1]) / 2);
  out.sort(); return out;
}
export function circular(kind: 'coe' | 'cue' | 'cse', N: number, R: Rand): Float64Array {
  if (kind === 'cue') return unitaryPhases(haarUnitary(N, R), N);
  const M = kind === 'cse' ? 2 * N : N, V = haarUnitary(M, R);
  // COE: U = V^T V
  const re = new Float64Array(M * M), im = new Float64Array(M * M);
  for (let i = 0; i < M; i++) for (let j = 0; j < M; j++) { let a = 0, b = 0; for (let k = 0; k < M; k++) { const xr = V.re[k * M + i], xi = V.im[k * M + i], yr = V.re[k * M + j], yi = V.im[k * M + j]; a += xr * yr - xi * yi; b += xr * yi + xi * yr; } re[i * M + j] = a; im[i * M + j] = b; }
  const ph = unitaryPhases({ re, im }, M);
  if (kind === 'coe') return ph;
  return Float64Array.from({ length: N }, (_, i) => ph[2 * i]); // alternate eigenvalues of COE(2N) form CSE(N) (Dyson 1962)
}

export type Params = { kind: Kind; N: number; samples: number; seed: number; ratio?: number; full?: boolean };
/** One sample: eigenvalues in the natural scaling (Gauss: semicircle radius 2; Laguerre: Marchenko-Pastur; circular: angles). */
export function sample(P: Params, R: Rand): Float64Array {
  const k = KINDS[P.kind];
  if (k.family === 'gauss') return P.full && k.beta < 4 ? gaussianFull(k.beta as 1 | 2, P.N, R) : gaussianTri(k.beta, P.N, R);
  if (k.family === 'laguerre') { const c = P.ratio ?? 0.5, n = Math.max(P.N, Math.ceil(P.N / c)); return P.full && k.beta < 4 ? wishartFull(k.beta as 1 | 2, P.N, n, R) : wishartTri(k.beta, P.N, n, R); }
  return circular(P.kind as 'coe' | 'cue' | 'cse', P.N, R);
}

// ---------------------------------------------------------------- densities and unfolding
export const semicircleDensity = (x: number) => (Math.abs(x) < 2 ? Math.sqrt(4 - x * x) / (2 * Math.PI) : 0);
export const semicircleCdf = (x: number) => (x <= -2 ? 0 : x >= 2 ? 1 : 0.5 + (x * Math.sqrt(4 - x * x)) / (4 * Math.PI) + Math.asin(x / 2) / Math.PI);
export function mpEdges(c: number) { return [(1 - Math.sqrt(c)) ** 2, (1 + Math.sqrt(c)) ** 2]; }
export function mpDensity(x: number, c: number) { const [a, b] = mpEdges(c); return x <= a || x >= b ? 0 : Math.sqrt((b - x) * (x - a)) / (2 * Math.PI * c * x); }
/** CDF of the Marchenko-Pastur law with ratio c = p/n <= 1 (no atom at zero). */
export function mpCdf(x: number, c: number): number {
  const [a, b] = mpEdges(c); if (x <= a) return 0; if (x >= b) return 1;
  if (c > 0.999999) { const y = Math.sqrt(x); return (y * Math.sqrt(4 - y * y) / 2 + 2 * Math.asin(y / 2)) / Math.PI; }
  const phiMax = Math.asin(Math.sqrt((x - a) / (b - a))), n = 200; let s = 0; // x = a + (b-a) sin^2 phi
  for (let i = 0; i < n; i++) { const phi = phiMax * (i + 0.5) / n, xx = a + (b - a) * Math.sin(phi) ** 2, w = (b - a) * Math.sin(phi) * Math.cos(phi); s += w * 2 * (b - a) * Math.sin(phi) * Math.cos(phi) / (2 * Math.PI * c * xx) * (phiMax / n); }
  return s;
}
/** Unfolded levels (mean spacing 1) from the analytic cumulative density; keeps only the bulk if trim > 0 (fraction removed at each end). */
export function unfoldAnalytic(ev: Float64Array, cdf: (x: number) => number, N: number, trim = 0.1): number[] {
  const out: number[] = [], lo = Math.floor(trim * ev.length), hi = ev.length - lo;
  for (let i = lo; i < hi; i++) out.push(N * cdf(ev[i]));
  return out;
}
export function unfoldCircular(ph: Float64Array): number[] { const N = ph.length; return Array.from(ph, (t) => (N * (t + Math.PI)) / (2 * Math.PI)); }
/** Smooth unfolding of any spectrum: fit the staircase N(E) with a polynomial of the given degree (on a scaled axis) and map each level through it. */
export function unfoldPoly(E: number[], degree = 5): number[] {
  const x = [...E].sort((a, b) => a - b), n = x.length, a = x[0], b = x[n - 1], t = x.map((v) => (2 * (v - a)) / (b - a || 1) - 1), deg = Math.max(1, Math.min(degree, n - 2));
  const m = deg + 1, G = new Float64Array(m * m), r = new Float64Array(m);
  for (let k = 0; k < n; k++) { const y = k + 0.5; let pj = 1; const pw: number[] = []; for (let j = 0; j < m; j++) { pw.push(pj); pj *= t[k]; } for (let i = 0; i < m; i++) { r[i] += pw[i] * y; for (let j = 0; j < m; j++) G[i * m + j] += pw[i] * pw[j]; } }
  const { values, vectors } = symEig(G, m, true); const coef = new Float64Array(m);
  for (let i = 0; i < m; i++) { let s = 0; for (let k = 0; k < m; k++) s += vectors![k * m + i] * r[k]; s /= Math.max(values[i], 1e-300); for (let k = 0; k < m; k++) coef[k] += s * vectors![k * m + i]; }
  const u = t.map((tt) => { let s = 0, pj = 1; for (let j = 0; j < m; j++) { s += coef[j] * pj; pj *= tt; } return s; });
  for (let i = 1; i < n; i++) if (u[i] < u[i - 1]) u[i] = u[i - 1];
  return u;
}

// ---------------------------------------------------------------- spacing, ratio, number variance, rigidity, form factor
export const spacings = (u: number[]) => { const s: number[] = []; for (let i = 1; i < u.length; i++) s.push(u[i] - u[i - 1]); return s; };
export function wignerSurmise(beta: number, s: number): number {
  if (beta === 1) return (Math.PI / 2) * s * Math.exp(-Math.PI * s * s / 4);
  if (beta === 2) return (32 / (Math.PI * Math.PI)) * s * s * Math.exp(-4 * s * s / Math.PI);
  if (beta === 4) return (2 ** 18 / (3 ** 6 * Math.PI ** 3)) * s ** 4 * Math.exp(-64 * s * s / (9 * Math.PI));
  return Math.exp(-s);
}
export const poissonSpacing = (s: number) => Math.exp(-s);
/** r-tilde = min(r, 1/r) averaged over a list of levels. */
export function ratioMean(levels: ArrayLike<number>, lo = 0, hi = levels.length) {
  let s = 0, s2 = 0, c = 0;
  for (let i = Math.max(lo, 0) + 1; i < Math.min(hi, levels.length) - 1; i++) { const a = levels[i] - levels[i - 1], b = levels[i + 1] - levels[i]; if (a > 0 && b > 0) { const r = Math.min(a / b, b / a); s += r; s2 += r * r; c++; } }
  return { sum: s, sum2: s2, count: c };
}
/** Surmise for the r-ratio from 3 x 3 matrices (Atas, Bogomolny, Giraud and Roux 2013): P(r) = (r + r^2)^beta / (Z (1 + r + r^2)^(1 + 3 beta/2)). Mean of min(r, 1/r) by quadrature. beta = 0 is Poisson. */
export function ratioSurmise(beta: number): number {
  const P = (r: number) => (beta === 0 ? 1 / ((1 + r) ** 2) : Math.pow(r + r * r, beta) / Math.pow(1 + r + r * r, 1 + 1.5 * beta));
  const n = 4000, h = 1 / n, f = (r: number) => P(r); let Z = 0, M = 0; // integrate over (0,1): P(r) on (0,1) and P(1/r)/r^2 symmetric, so use 2 * int_0^1
  for (let i = 0; i < n; i++) { const r = (i + 0.5) * h; Z += f(r) * h; M += r * f(r) * h; }
  return M / Z;
}
/** Exact beta-limit values of the large-N ratio are not known in closed form; GOE/GUE/GSE values come from sampling in this tool. */

const EULER = 0.5772156649015329;
export function numberVarianceTheory(beta: number, L: number): number {
  if (beta === 0) return L;
  if (beta === 1) return (2 / (Math.PI ** 2)) * (Math.log(2 * Math.PI * L) + EULER + 1 - Math.PI ** 2 / 8);
  if (beta === 2) return (1 / (Math.PI ** 2)) * (Math.log(2 * Math.PI * L) + EULER + 1);
  return (1 / (2 * Math.PI ** 2)) * (Math.log(4 * Math.PI * L) + EULER + 1 + Math.PI ** 2 / 8);
}
export function rigidityTheory(beta: number, L: number): number {
  if (beta === 0) return L / 15;
  if (beta === 1) return (1 / (Math.PI ** 2)) * (Math.log(2 * Math.PI * L) + EULER - 5 / 4 - Math.PI ** 2 / 8);
  if (beta === 2) return (1 / (2 * Math.PI ** 2)) * (Math.log(2 * Math.PI * L) + EULER - 5 / 4);
  return (1 / (4 * Math.PI ** 2)) * (Math.log(4 * Math.PI * L) + EULER - 5 / 4 + Math.PI ** 2 / 8);
}
export function formFactorTheory(beta: number, tau: number): number {
  if (beta === 0) return 1;
  if (beta === 2) return Math.min(tau, 1);
  if (beta === 1) return tau < 1 ? 2 * tau - tau * Math.log(1 + 2 * tau) : 2 - tau * Math.log((2 * tau + 1) / (2 * tau - 1));
  return tau < 1 ? tau / 2 - (tau / 4) * Math.log(Math.abs(1 - tau)) : tau < 2 ? tau / 2 - (tau / 4) * Math.log(Math.abs(1 - tau)) : 1;
}
const lowerBound = (a: number[], v: number) => { let lo = 0, hi = a.length; while (lo < hi) { const m = (lo + hi) >> 1; if (a[m] < v) lo = m + 1; else hi = m; } return lo; };
/** Number variance of unfolded levels in windows of length L (start positions on a grid inside the range). */
export function numberVariance(u: number[], L: number, step = 0.25): number {
  const lo = u[0], hi = u[u.length - 1] - L; if (hi <= lo) return NaN;
  let s = 0, s2 = 0, c = 0;
  for (let x = lo; x < hi; x += step) { const n = lowerBound(u, x + L) - lowerBound(u, x); s += n; s2 += n * n; c++; }
  return s2 / c - (s / c) ** 2;
}
/** Dyson-Mehta rigidity: mean over windows of the least-squares deviation of the staircase from a straight line. */
export function rigidity(u: number[], L: number, step = 1): number {
  const lo = u[0], hi = u[u.length - 1] - L; if (hi <= lo) return NaN;
  let tot = 0, cnt = 0;
  for (let x0 = lo; x0 < hi; x0 += step) {
    const i0 = lowerBound(u, x0), i1 = lowerBound(u, x0 + L), c = x0 + L / 2;
    // staircase N(E) = (i - i0) on [u_i, u_{i+1}); work with y = E - c
    const edges = [x0 - c]; const counts = [0];
    for (let i = i0; i < i1; i++) { edges.push(u[i] - c); counts.push(i - i0 + 1); }
    edges.push(x0 + L - c);
    let m0 = 0, m1 = 0, m2 = 0, n0 = 0, n1 = 0, n2 = 0;
    for (let k = 0; k < counts.length; k++) {
      const a = edges[k], b = edges[k + 1], n = counts[k]; if (b <= a) continue;
      m0 += b - a; m1 += (b * b - a * a) / 2; m2 += (b ** 3 - a ** 3) / 3; n0 += n * (b - a); n1 += n * (b * b - a * a) / 2; n2 += n * n * (b - a);
    }
    const det = m2 * m0 - m1 * m1, A = (n1 * m0 - n0 * m1) / det, Bc = (m2 * n0 - m1 * n1) / det;
    tot += (n2 - A * n1 - Bc * n0) / L; cnt++;
  }
  return tot / cnt;
}
/** Form factor K(tau) = |sum_j w_j exp(2 pi i tau x_j)|^2 / sum w_j^2 for unfolded levels x (mean spacing 1), with a Hann window to tame leakage. tau in units of the Heisenberg time. */
export function formFactor(u: number[], taus: number[]): number[] {
  const n = u.length, w = u.map((_, i) => 0.5 * (1 - Math.cos((2 * Math.PI * (i + 0.5)) / n))), w2 = w.reduce((a, b) => a + b * b, 0);
  return taus.map((t) => { let re = 0, im = 0; for (let j = 0; j < n; j++) { const a = 2 * Math.PI * t * u[j]; re += w[j] * Math.cos(a); im += w[j] * Math.sin(a); } return (re * re + im * im) / w2; });
}

// ---------------------------------------------------------------- Airy function and Tracy-Widom
const AI0 = 0.3550280538878172, AIP0 = -0.2588194037928068;
export function airy(x: number): { ai: number; aip: number } {
  if (x > 6) { const z = 2 / 3 * x ** 1.5, a = Math.exp(-z) / (2 * Math.sqrt(Math.PI)); let u = 1, v = 1, su = 1, sv = 1; let best = 1;
    for (let k = 1; k < 30; k++) { u *= (6 * k - 5) * (6 * k - 3) * (6 * k - 1) / ((2 * k - 1) * 216 * k); const t = u / z ** k; if (Math.abs(t) > best) break; best = Math.abs(t); v = -(6 * k + 1) / (6 * k - 1) * u; su += (k % 2 ? -1 : 1) * t; sv += (k % 2 ? -1 : 1) * v / z ** k; }
    return { ai: a / Math.pow(x, 0.25) * su, aip: -a * Math.pow(x, 0.25) * sv }; }
  if (x < -6) { const y = -x, z = 2 / 3 * y ** 1.5, th = z + Math.PI / 4, c = 1 / Math.sqrt(Math.PI);
    const us: number[] = [1], vs: number[] = [1]; for (let k = 1; k < 40; k++) { const uk = us[k - 1] * (6 * k - 5) * (6 * k - 3) * (6 * k - 1) / ((2 * k - 1) * 216 * k); us.push(uk); vs.push(-(6 * k + 1) / (6 * k - 1) * uk); }
    let P = 0, Q = 0, Pv = 0, Qv = 0, best = 1e9;
    for (let k = 0; k < 40; k++) { const t = Math.abs(us[k]) / z ** k; if (t > best && k > 3) break; best = t; const sg = (Math.floor(k / 2) % 2 ? -1 : 1); if (k % 2 === 0) { P += sg * us[k] / z ** k; Pv += sg * vs[k] / z ** k; } else { Q += sg * us[k] / z ** k; Qv += sg * vs[k] / z ** k; } }
    return { ai: c / Math.pow(y, 0.25) * (Math.sin(th) * P - Math.cos(th) * Q), aip: -c * Math.pow(y, 0.25) * (Math.cos(th) * Pv + Math.sin(th) * Qv) }; }
  const x3 = x * x * x; let a = 1, f = 1, b = 1, g = x, fp = 0, gp = 1, aPrev = 1, bPrev = 1;
  // f = sum a_k, g = x * sum beta_k; f' = sum_{k>=1} a_{k-1} x^2/(3k-1), g' = sum (3k+1) beta_k
  for (let k = 1; k < 80; k++) {
    fp += aPrev * x * x / (3 * k - 1);
    a = aPrev * x3 / ((3 * k - 1) * 3 * k); f += a;
    b = bPrev * x3 / (3 * k * (3 * k + 1)); g += x * b; gp += (3 * k + 1) * b; aPrev = a; bPrev = b;
    if (Math.abs(a) < 1e-18 && Math.abs(b) < 1e-18) break;
  }
  return { ai: AI0 * f + AIP0 * g, aip: AI0 * fp + AIP0 * gp };
}
function gaussLegendre(n: number): { x: number[]; w: number[] } {
  const x: number[] = [], w: number[] = [];
  for (let i = 0; i < n; i++) {
    let z = Math.cos(Math.PI * (i + 0.75) / (n + 0.5)), pp = 1;
    for (let it = 0; it < 100; it++) { let p1 = 1, p2 = 0; for (let j = 0; j < n; j++) { const p3 = p2; p2 = p1; p1 = ((2 * j + 1) * z * p2 - j * p3) / (j + 1); } pp = n * (z * p1 - p2) / (z * z - 1); const dz = p1 / pp; z -= dz; if (Math.abs(dz) < 1e-15) break; }
    x.push(z); w.push(2 / ((1 - z * z) * pp * pp));
  }
  return { x, w };
}
function detLU(A: Float64Array, n: number): number {
  let det = 1;
  for (let c = 0; c < n; c++) {
    let p = c, best = Math.abs(A[c * n + c]); for (let r = c + 1; r < n; r++) if (Math.abs(A[r * n + c]) > best) { best = Math.abs(A[r * n + c]); p = r; }
    if (best === 0) return 0; if (p !== c) { for (let j = 0; j < n; j++) { const t = A[c * n + j]; A[c * n + j] = A[p * n + j]; A[p * n + j] = t; } det = -det; }
    det *= A[c * n + c];
    for (let r = c + 1; r < n; r++) { const f = A[r * n + c] / A[c * n + c]; if (f !== 0) for (let j = c; j < n; j++) A[r * n + j] -= f * A[c * n + j]; }
  }
  return det;
}
const GL = new Map<number, { x: number[]; w: number[] }>();
/** F2(s) = det(I - K_Ai) on (s, infinity) and F1(s) = det(I - B) with B(x,y) = Ai((x+y)/2)/2, by Gauss-Legendre quadrature (Bornemann 2010). */
export function twFredholm(s: number, which: 1 | 2, n = 60, len = 16): number {
  if (!GL.has(n)) GL.set(n, gaussLegendre(n));
  const g = GL.get(n)!, x = g.x.map((z) => s + (z + 1) * len / 2), w = g.w.map((v) => v * len / 2), A = new Float64Array(n * n);
  if (which === 2) {
    const a = x.map((v) => airy(v));
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const k = i === j ? a[i].aip ** 2 - x[i] * a[i].ai ** 2 : (a[i].ai * a[j].aip - a[i].aip * a[j].ai) / (x[i] - x[j]);
      A[i * n + j] = (i === j ? 1 : 0) - Math.sqrt(w[i] * w[j]) * k;
    }
  } else for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) A[i * n + j] = (i === j ? 1 : 0) - Math.sqrt(w[i] * w[j]) * 0.5 * airy((x[i] + x[j]) / 2).ai;
  return detLU(A, n);
}
/** CDF of the Tracy-Widom law for beta = 1, 2, 4 (beta = 4 in the scaling that the tridiagonal sampler gives, which is the classical GSE variable times 2^(-1/6): F(s) = [F1(t) + F2(t)/F1(t)]/2 with t = 2^(2/3) s). */
export function twCdf(beta: 1 | 2 | 4, s: number): number {
  if (beta === 2) return twFredholm(s, 2); if (beta === 1) return twFredholm(s, 1);
  const t = Math.pow(2, 2 / 3) * s;
  if (t < -9) return 0; // F1 and F2 are below 1e-13 here, and the ratio F2/F1 of two rounding-noise numbers is meaningless
  const f1 = twFredholm(t, 1), f2 = twFredholm(t, 2); return 0.5 * (f1 + f2 / f1);
}
export type TW = { s: number[]; cdf: number[]; pdf: number[]; mean: number; variance: number };
export function twCurve(beta: 1 | 2 | 4, lo = -10, hi = 5, n = 301): TW {
  const s = Array.from({ length: n }, (_, i) => lo + (hi - lo) * i / (n - 1)), cdf = s.map((v) => Math.min(1, Math.max(0, twCdf(beta, v))));
  const h = s[1] - s[0], pdf = s.map((_, i) => (i === 0 ? (cdf[1] - cdf[0]) / h : i === n - 1 ? (cdf[n - 1] - cdf[n - 2]) / h : (cdf[i + 1] - cdf[i - 1]) / (2 * h)));
  let m = 0, m2 = 0; for (let i = 0; i < n; i++) { m += s[i] * pdf[i] * h; m2 += s[i] * s[i] * pdf[i] * h; }
  return { s, cdf, pdf, mean: m, variance: m2 - m * m };
}

// ---------------------------------------------------------------- whole-run statistics
export type Result = {
  params: Params; beta: number; used: number; bulkLevels: number;
  hist: { x: number[]; y: number[] }; histTheory: { x: number[]; y: number[] };
  spacing: { x: number[]; y: number[]; surmise: number[]; poisson: number[]; count: number; mean: number };
  ratio: { mean: number; se: number; count: number; surmise: number; poisson: number };
  nv: { L: number[]; value: number[]; theory: number[]; poisson: number[] };
  d3: { L: number[]; value: number[]; theory: number[]; poisson: number[] };
  ff: { tau: number[]; value: number[]; theory: number[] };
  edge: null | { x: number[]; s: number[]; hist: { x: number[]; y: number[] }; meanS: number; varS: number };
  firstSample: Float64Array;
};
function histogram(v: number[], lo: number, hi: number, bins: number) {
  const c = new Array(bins).fill(0), w = (hi - lo) / bins; let n = 0;
  for (const x of v) if (x >= lo && x < hi) { c[Math.floor((x - lo) / w)]++; n++; }
  return { x: c.map((_, i) => lo + (i + 0.5) * w), y: c.map((k) => k / (Math.max(v.length, 1) * w)) };
}
export function run(P: Params, progress?: (done: number, total: number) => boolean): Result {
  const K = KINDS[P.kind], beta = K.beta, R = new Rand(P.seed), c = P.ratio ?? 0.5;
  const cdf = K.family === 'gauss' ? semicircleCdf : K.family === 'laguerre' ? (x: number) => mpCdf(x, c) : (_: number) => 0;
  const all: number[] = [], spac: number[] = [], edges: number[] = [], bulkU: number[][] = [];
  let rs = 0, rs2 = 0, rc = 0, first: Float64Array | null = null, used = 0, bulkLevels = 0;
  for (let k = 0; k < P.samples; k++) {
    if (progress && progress(k, P.samples)) break;
    const ev = sample(P, R); if (!first) first = ev; used++;
    for (const v of ev) all.push(v);
    let u: number[];
    if (K.family === 'circular') u = unfoldCircular(ev); else u = unfoldAnalytic(ev, cdf, P.N, 0.15);
    bulkLevels = u.length; bulkU.push(u);
    for (const s of spacings(u)) spac.push(s);
    const r = ratioMean(u); rs += r.sum; rs2 += r.sum2; rc += r.count;
    if (K.family === 'gauss') edges.push((ev[ev.length - 1] - 2) * Math.pow(P.N, 2 / 3));
  }
  // density
  let hist, histTheory;
  if (K.family === 'circular') { hist = histogram(all, -Math.PI, Math.PI, 40); histTheory = { x: hist.x, y: hist.x.map(() => 1 / (2 * Math.PI)) }; }
  else if (K.family === 'gauss') { hist = histogram(all, -2.4, 2.4, 60); histTheory = { x: hist.x, y: hist.x.map(semicircleDensity) }; }
  else { const [a, b] = mpEdges(c); hist = histogram(all, Math.max(0, a - 0.3), b + 0.3, 60); histTheory = { x: hist.x, y: hist.x.map((x) => mpDensity(x, c)) }; }
  // spacings, normalised to unit mean
  const mean = spac.reduce((a, b) => a + b, 0) / Math.max(spac.length, 1), sp = spac.map((s) => s / (mean || 1));
  const sh = histogram(sp, 0, 4, 40);
  const ratioMeanV = rc ? rs / rc : NaN, se = rc ? Math.sqrt(Math.max(rs2 / rc - ratioMeanV ** 2, 0) / rc) : NaN;
  // long-range statistics from at most 30 samples
  const lens = [0.5, 1, 1.5, 2, 3, 4, 5, 6, 8, 10].filter((L) => L < bulkLevels / 3), few = bulkU.slice(0, 30);
  const nv = lens.map((L) => { const v = few.map((u) => numberVariance(u, L)).filter(Number.isFinite); return v.reduce((a, b) => a + b, 0) / (v.length || 1); });
  const d3L = lens.filter((L) => L >= 2), d3 = d3L.map((L) => { const v = few.slice(0, 10).map((u) => rigidity(u, L, 2)).filter(Number.isFinite); return v.reduce((a, b) => a + b, 0) / (v.length || 1); });
  const taus = Array.from({ length: 60 }, (_, i) => 0.05 + i * 0.05), ffAcc = new Array(taus.length).fill(0), ffs = bulkU.slice(0, 80);
  for (const u of ffs) { const f = formFactor(u, taus); f.forEach((v, i) => { ffAcc[i] += v / ffs.length; }); }
  let edge: Result['edge'] = null;
  if (K.family === 'gauss' && edges.length >= 20) {
    const m = edges.reduce((a, b) => a + b, 0) / edges.length, v = edges.reduce((a, b) => a + (b - m) ** 2, 0) / (edges.length - 1);
    edge = { x: [], s: edges, hist: histogram(edges, -8, 4, 36), meanS: m, varS: v };
  }
  return {
    params: P, beta, used, bulkLevels, hist, histTheory,
    spacing: { x: sh.x, y: sh.y, surmise: sh.x.map((s) => wignerSurmise(beta, s)), poisson: sh.x.map(poissonSpacing), count: sp.length, mean },
    ratio: { mean: ratioMeanV, se, count: rc, surmise: ratioSurmise(beta), poisson: ratioSurmise(0) },
    nv: { L: lens, value: nv, theory: lens.map((L) => numberVarianceTheory(beta, L)), poisson: lens.map((L) => L) },
    d3: { L: d3L, value: d3, theory: d3L.map((L) => rigidityTheory(beta, L)), poisson: d3L.map((L) => L / 15) },
    ff: { tau: taus, value: ffAcc, theory: taus.map((t) => formFactorTheory(beta, t)) },
    edge, firstSample: first ?? new Float64Array(0),
  };
}

// ---------------------------------------------------------------- classify a pasted spectrum
export type Classification = { n: number; ratio: number; ratioSe: number; q: number; verdict: string; nearest: string; spacings: { x: number[]; y: number[] }; unfolded: number[] };
/** Maximum-likelihood Brody parameter q (0 = Poisson, 1 = Wigner-Dyson GOE-like) on a grid. */
export function brodyFit(s: number[]): number {
  let best = 0, bl = -Infinity;
  for (let q = 0; q <= 1.0001; q += 0.01) {
    const g = gammaFn((q + 2) / (q + 1)), b = Math.pow(g, q + 1); let l = 0;
    for (const x of s) if (x > 1e-9) l += Math.log((q + 1) * b) + q * Math.log(x) - b * Math.pow(x, q + 1);
    if (l > bl) { bl = l; best = q; }
  }
  return best;
}
export function gammaFn(z: number): number { // Lanczos approximation
  if (z < 0.5) return Math.PI / (Math.sin(Math.PI * z) * gammaFn(1 - z));
  z -= 1; const g = 7, c = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
  let x = c[0]; for (let i = 1; i < g + 2; i++) x += c[i] / (z + i); const t = z + g + 0.5; return Math.sqrt(2 * Math.PI) * Math.pow(t, z + 0.5) * Math.exp(-t) * x;
}
export function classify(E: number[], degree = 5, ratioOnly = false): Classification {
  const x = E.filter(Number.isFinite).sort((a, b) => a - b);
  if (x.length < 20) throw new Error('Paste at least 20 levels (50 or more is better).');
  const d = x.filter((v, i) => i === 0 || v - x[i - 1] > 1e-12);
  const dropped = x.length - d.length;
  const lo = Math.floor(d.length * 0.05), hi = d.length - lo, r = ratioMean(d, lo, hi);
  const mean = r.sum / r.count, se = Math.sqrt(Math.max(r.sum2 / r.count - mean * mean, 0) / r.count);
  const u = unfoldPoly(d, degree).slice(lo, hi), sp = spacings(u), m = sp.reduce((a, b) => a + b, 0) / sp.length, sn = sp.map((s) => s / m), q = ratioOnly ? NaN : brodyFit(sn);
  const refs: [string, number][] = [['Poisson (integrable)', ratioSurmise(0)], ['GOE (chaotic, time-reversal symmetric)', 0.5307], ['GUE (chaotic, no time-reversal symmetry)', 0.5996], ['GSE', 0.6744]];
  let nearest = refs[0][0], bd = 9; for (const [n, v] of refs) if (Math.abs(v - mean) < bd) { bd = Math.abs(v - mean); nearest = n; }
  const verdict = mean < 0.45 ? 'Closer to independent (Poisson) levels: looks integrable, or several symmetry blocks mixed together.' : mean < 0.5 ? 'Between Poisson and random-matrix statistics: mixed or a small system.' : 'Level repulsion like a random matrix: looks chaotic.';
  const h = histogram(sn, 0, 4, 20);
  return { n: d.length, ratio: mean, ratioSe: se, q, verdict: dropped ? verdict + ` (${dropped} repeated levels were merged.)` : verdict, nearest, spacings: h, unfolded: u };
}

export function checkParams(P: Params): string {
  const k = KINDS[P.kind]; if (!k) return 'Choose an ensemble.';
  if (!Number.isInteger(P.N) || P.N < 10) return 'Use a matrix size of at least 10.';
  if (P.N > k.max) return `${k.name} is limited to size ${k.max} here.`;
  if (!Number.isInteger(P.samples) || P.samples < 1) return 'Use at least 1 sample.';
  if (P.samples * P.N > 4e6 && k.family !== 'circular') return 'That is too many numbers for the browser (size times samples above 4 million). Lower one of them.';
  if (k.family === 'circular' && P.samples * P.N ** 3 > 4e9) return 'Circular ensembles of this size are slow here: lower the size or the number of samples.';
  if (P.full && P.N > 150) return 'Full matrices are limited to size 150 (use the tridiagonal model for larger sizes).';
  if (k.family === 'laguerre' && !(P.ratio !== undefined && P.ratio > 0.05 && P.ratio <= 1)) return 'The Wishart ratio p/n must be above 0.05 and at most 1.';
  if (!Number.isInteger(P.seed)) return 'The seed must be a whole number.';
  return '';
}
/** Parse numbers from pasted text (any separators). */
export function parseNumbers(text: string): number[] {
  return (text.match(/[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?/g) ?? []).map(Number).filter(Number.isFinite);
}
