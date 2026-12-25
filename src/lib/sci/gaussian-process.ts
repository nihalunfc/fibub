// Gaussian process regression in plain TypeScript (no DOM), the everyday jobs of GPy, george and celerite for 1-D data:
// kernels (RBF, Matern 1/2, 3/2, 5/2, rational quadratic, periodic, quasi-periodic, linear, white noise, constant) combined with + and *,
// the log marginal likelihood with analytic gradients (Rasmussen and Williams 2006, eq. 5.9), hyperparameters by L-BFGS with random
// restarts, posterior mean/variance/covariance, prior and posterior samples, leave-one-out residuals, Cholesky with automatic jitter.
// Hyperparameters are stored as natural logs of positive numbers (variances, length scales, periods).
import { lbfgsb, rng } from './optimisation-solver.ts';
import { lombScargle } from './lombscargle.ts';

export type Kernel =
  | { t: 'leaf'; kind: LeafKind; i0: number }
  | { t: 'sum' | 'prod'; a: Kernel; b: Kernel };
export type LeafKind = 'rbf' | 'm12' | 'm32' | 'm52' | 'rq' | 'per' | 'qp' | 'lin' | 'white' | 'const';

export const LEAVES: Record<LeafKind, { label: string; params: string[]; help: string }> = {
  rbf: { label: 'RBF (squared exponential)', params: ['variance', 'length scale'], help: 'very smooth functions' },
  m12: { label: 'Matern 1/2 (exponential)', params: ['variance', 'length scale'], help: 'rough, random-walk-like functions' },
  m32: { label: 'Matern 3/2', params: ['variance', 'length scale'], help: 'once-differentiable functions' },
  m52: { label: 'Matern 5/2', params: ['variance', 'length scale'], help: 'twice-differentiable functions' },
  rq: { label: 'Rational quadratic', params: ['variance', 'length scale', 'alpha'], help: 'a mix of length scales' },
  per: { label: 'Periodic', params: ['variance', 'smoothness', 'period'], help: 'exactly repeating signals' },
  qp: { label: 'Quasi-periodic', params: ['variance', 'decay time', 'smoothness', 'period'], help: 'repeating signals that slowly change (stellar activity)' },
  lin: { label: 'Linear', params: ['offset variance', 'slope variance'], help: 'straight-line trends' },
  white: { label: 'White noise', params: ['variance'], help: 'independent extra noise on each point' },
  const: { label: 'Constant', params: ['variance'], help: 'a constant offset' },
};
const NP: Record<LeafKind, number> = { rbf: 2, m12: 2, m32: 2, m52: 2, rq: 3, per: 3, qp: 4, lin: 2, white: 1, const: 1 };

/** Parse "m32 + per*rbf + white" (names above, + and *, brackets). Parameters are numbered in order of appearance. */
export function parseKernel(text: string): { k: Kernel; np: number; names: string[] } {
  const toks = text.toLowerCase().match(/[a-z0-9]+|[+*()]|\S/g) ?? [];
  let pos = 0, np = 0; const names: string[] = [], seen: Record<string, number> = {};
  const peek = () => toks[pos];
  const leaf = (): Kernel => {
    const tk = toks[pos++];
    if (tk === '(') { const e = expr(); if (toks[pos++] !== ')') throw new Error('Kernel: a closing bracket is missing.'); return e; }
    const alias: Record<string, LeafKind> = { se: 'rbf', sqexp: 'rbf', exp: 'm12', matern12: 'm12', matern32: 'm32', matern52: 'm52', periodic: 'per', quasi: 'qp', linear: 'lin', noise: 'white', constant: 'const', c: 'const' };
    const kind = (alias[tk] ?? tk) as LeafKind;
    if (!tk || !(kind in LEAVES)) throw new Error(`Kernel: "${tk ?? 'nothing'}" is not a kernel name. Use ${Object.keys(LEAVES).join(', ')}.`);
    const i0 = np; np += NP[kind]; seen[kind] = (seen[kind] ?? 0) + 1;
    LEAVES[kind].params.forEach((p) => names.push(`${kind}${text.toLowerCase().split(/[^a-z0-9]+/).filter((w) => (alias[w] ?? w) === kind).length > 1 ? seen[kind] : ''} ${p}`));
    return { t: 'leaf', kind, i0 };
  };
  const term = (): Kernel => { let a = leaf(); while (peek() === '*') { pos++; a = { t: 'prod', a, b: leaf() }; } return a; };
  const expr = (): Kernel => { let a = term(); while (peek() === '+') { pos++; a = { t: 'sum', a, b: term() }; } return a; };
  const k = expr();
  if (pos < toks.length) throw new Error(`Kernel: unexpected "${toks[pos]}". Join kernels with + or *.`);
  return { k, np, names };
}

/** Kernel value and its derivatives with respect to the log hyperparameters (g has np entries, only filled when wantGrad). */
const SCR: Float64Array[] = [];
const scratch = (depth: number, n: number) => { let a = SCR[depth]; if (!a || a.length < n) a = SCR[depth] = new Float64Array(n); else a.fill(0, 0, n); return a; };
export function kernelPair(k: Kernel, th: ArrayLike<number>, x: number, xp: number, same: boolean, g: Float64Array | null, depth = 0): number {
  if (k.t === 'sum') return kernelPair(k.a, th, x, xp, same, g, depth) + kernelPair(k.b, th, x, xp, same, g, depth);
  if (k.t === 'prod') {
    if (!g) return kernelPair(k.a, th, x, xp, same, null, depth) * kernelPair(k.b, th, x, xp, same, null, depth);
    const n = g.length, ga = scratch(2 * depth, n), va = kernelPair(k.a, th, x, xp, same, ga, depth + 1);
    const gb = scratch(2 * depth + 1, n), vb = kernelPair(k.b, th, x, xp, same, gb, depth + 1);
    for (let i = 0; i < n; i++) g[i] += ga[i] * vb + va * gb[i];
    return va * vb;
  }
  const i0 = k.i0, r = Math.abs(x - xp), r2 = r * r, e = (j: number) => Math.exp(th[i0 + j]);
  switch (k.kind) {
    case 'const': { const v = e(0); if (g) g[i0] += v; return v; }
    case 'white': { const v = same ? e(0) : 0; if (g) g[i0] += v; return v; }
    case 'lin': { const b = e(0), s = e(1) * x * xp; if (g) { g[i0] += b; g[i0 + 1] += s; } return b + s; }
    case 'rbf': { const v = e(0), l = e(1), s = r2 / (l * l), kk = v * Math.exp(-0.5 * s); if (g) { g[i0] += kk; g[i0 + 1] += kk * s; } return kk; }
    case 'm12': { const v = e(0), u = r / e(1), kk = v * Math.exp(-u); if (g) { g[i0] += kk; g[i0 + 1] += kk * u; } return kk; }
    case 'm32': { const v = e(0), a = Math.sqrt(3) * r / e(1), ex = Math.exp(-a), kk = v * (1 + a) * ex; if (g) { g[i0] += kk; g[i0 + 1] += v * a * a * ex; } return kk; }
    case 'm52': { const v = e(0), a = Math.sqrt(5) * r / e(1), ex = Math.exp(-a), kk = v * (1 + a + a * a / 3) * ex; if (g) { g[i0] += kk; g[i0 + 1] += v * a * a * (1 + a) / 3 * ex; } return kk; }
    case 'rq': { const v = e(0), l = e(1), al = e(2), s = r2 / (l * l), w = 1 + s / (2 * al), kk = v * Math.pow(w, -al); if (g) { g[i0] += kk; g[i0 + 1] += v * s * Math.pow(w, -al - 1); g[i0 + 2] += kk * (-al * Math.log(w) + s / (2 * w)); } return kk; }
    case 'per': { const v = e(0), l = e(1), P = e(2), sn = Math.sin(Math.PI * r / P), q = sn * sn, kk = v * Math.exp(-2 * q / (l * l));
      if (g) { g[i0] += kk; g[i0 + 1] += kk * 4 * q / (l * l); g[i0 + 2] += kk * (2 * Math.PI * r / (P * l * l)) * Math.sin(2 * Math.PI * r / P); } return kk; }
    case 'qp': { const v = e(0), L = e(1), l = e(2), P = e(3), sn = Math.sin(Math.PI * r / P), q = sn * sn, kk = v * Math.exp(-r2 / (2 * L * L) - 2 * q / (l * l));
      if (g) { g[i0] += kk; g[i0 + 1] += kk * r2 / (L * L); g[i0 + 2] += kk * 4 * q / (l * l); g[i0 + 3] += kk * (2 * Math.PI * r / (P * l * l)) * Math.sin(2 * Math.PI * r / P); } return kk; }
  }
}

// ---------- Cholesky ----------
/** In-place lower Cholesky of the n x n row-major matrix A; false if it is not positive definite. */
export function cholInPlace(A: Float64Array, n: number): boolean {
  for (let j = 0; j < n; j++) {
    const rj = j * n;
    let d = A[rj + j]; for (let k = 0; k < j; k++) d -= A[rj + k] * A[rj + k];
    if (!(d > 0)) return false;
    const dj = Math.sqrt(d); A[rj + j] = dj;
    for (let i = j + 1; i < n; i++) { const ri = i * n; let s = A[ri + j]; for (let k = 0; k < j; k++) s -= A[ri + k] * A[rj + k]; A[ri + j] = s / dj; }
  }
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) A[i * n + j] = 0;
  return true;
}
/** Cholesky of a copy of K, adding jitter (relative to the mean diagonal) 1e-10, 1e-9, ... until it works. */
export function cholJitter(K: Float64Array, n: number): { L: Float64Array; jitter: number } | null {
  let md = 0; for (let i = 0; i < n; i++) md += K[i * n + i] / n; md = md || 1;
  for (let e = -Infinity; e <= -2; e = e === -Infinity ? -12 : e + 1) {
    const j = e === -Infinity ? 0 : md * Math.pow(10, e), L = K.slice(); for (let i = 0; i < n; i++) L[i * n + i] += j;
    if (cholInPlace(L, n)) return { L, jitter: j };
  }
  return null;
}
const solveL = (L: Float64Array, n: number, b: Float64Array): Float64Array => { const x = new Float64Array(n); for (let i = 0; i < n; i++) { let s = b[i]; for (let k = 0; k < i; k++) s -= L[i * n + k] * x[k]; x[i] = s / L[i * n + i]; } return x; };
const solveLt = (L: Float64Array, n: number, b: Float64Array): Float64Array => { const x = new Float64Array(n); for (let i = n - 1; i >= 0; i--) { let s = b[i]; for (let k = i + 1; k < n; k++) s -= L[k * n + i] * x[k]; x[i] = s / L[i * n + i]; } return x; };

export type GPData = { x: number[]; y: number[]; sigma: number[] | null; mean: number };

function buildK(k: Kernel, th: ArrayLike<number>, d: GPData): Float64Array {
  const n = d.x.length, K = new Float64Array(n * n);
  for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) { const v = kernelPair(k, th, d.x[i], d.x[j], i === j, null); K[i * n + j] = v; K[j * n + i] = v; }
  if (d.sigma) for (let i = 0; i < n; i++) K[i * n + i] += d.sigma[i] * d.sigma[i];
  return K;
}

/** Log marginal likelihood and (optionally) its gradient with respect to the log hyperparameters. */
export function logMarginal(k: Kernel, np: number, th: ArrayLike<number>, d: GPData, wantGrad: boolean): { lnl: number; grad: Float64Array; jitter: number } | null {
  const n = d.x.length, K = buildK(k, th, d), ch = cholJitter(K, n);
  if (!ch) return null;
  const yc = Float64Array.from(d.y, (v) => v - d.mean), z = solveL(ch.L, n, yc), alpha = solveLt(ch.L, n, z);
  let q = 0, ld = 0; for (let i = 0; i < n; i++) { q += z[i] * z[i]; ld += Math.log(ch.L[i * n + i]); }
  const lnl = -0.5 * q - ld - 0.5 * n * Math.log(2 * Math.PI), grad = new Float64Array(np);
  if (!Number.isFinite(lnl)) return null;
  if (wantGrad) {
    // Kinv = L^-T L^-1
    const Li = new Float64Array(n * n);
    for (let i = 0; i < n; i++) { const ri = i * n, dii = ch.L[ri + i]; Li[ri + i] = 1 / dii; for (let m = 0; m < i; m++) { const a = ch.L[ri + m]; if (a === 0) continue; const rm = m * n; for (let c = 0; c <= m; c++) Li[ri + c] -= a * Li[rm + c] / dii; } }
    const Ki = new Float64Array(n * n);
    for (let m = 0; m < n; m++) { const rm = m * n; for (let i = 0; i <= m; i++) { const a = Li[rm + i]; if (a === 0) continue; const ri = i * n; for (let j = 0; j <= i; j++) Ki[ri + j] += a * Li[rm + j]; } }
    for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) Ki[j * n + i] = Ki[i * n + j];
    const g = new Float64Array(np);
    for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) {
      g.fill(0); kernelPair(k, th, d.x[i], d.x[j], i === j, g);
      const w = (alpha[i] * alpha[j] - Ki[i * n + j]) * (i === j ? 0.5 : 1);
      for (let p = 0; p < np; p++) grad[p] += w * g[p];
    }
  }
  return { lnl, grad, jitter: ch.jitter };
}

export type Fit = { theta: number[]; lnl: number; restarts: { lnl: number; theta: number[] }[]; message: string };
/** Strongest period of the data after removing a quadratic trend (Lomb-Scargle), used to start periodic kernels. */
export function guessPeriod(d: GPData): number {
  const n = d.x.length, t0 = d.x.reduce((a, b) => a + b, 0) / n, sc = (Math.max(...d.x) - Math.min(...d.x)) || 1;
  const A = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], b = [0, 0, 0];
  for (let i = 0; i < n; i++) { const u = (d.x[i] - t0) / sc, f = [1, u, u * u]; for (let a = 0; a < 3; a++) { b[a] += f[a] * d.y[i]; for (let c = 0; c < 3; c++) A[a][c] += f[a] * f[c]; } }
  // 3 x 3 solve by Cramer's rule
  const det3 = (m: number[][]) => m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
  const D = det3(A), co = [0, 1, 2].map((c) => det3(A.map((row, r) => row.map((v, k) => (k === c ? b[r] : v)))) / (D || 1));
  const res = d.x.map((x, i) => { const u = (x - t0) / sc; return d.y[i] - (co[0] + co[1] * u + co[2] * u * u); });
  const xs = [...d.x].sort((a, c) => a - c); let dmin = Infinity; for (let i = 1; i < n; i++) { const g = xs[i] - xs[i - 1]; if (g > 0 && g < dmin) dmin = g; }
  const fmin = 2 / sc, fmax = 0.5 / (Number.isFinite(dmin) ? Math.max(dmin, sc / n) : sc / n), nf = 2000;
  const pg = lombScargle(d.x, res, null, fmin, Math.max(fmax, fmin * 4), nf);
  let bi = 0; for (let i = 1; i < pg.power.length; i++) if (pg.power[i] > pg.power[bi]) bi = i;
  return 1 / pg.freq[bi];
}
/** Reasonable starting hyperparameters from the data (variances from the spread of y, scales from the range of x). */
export function initialTheta(k: Kernel, np: number, d: GPData): number[] {
  const n = d.x.length, xs = [...d.x].sort((a, b) => a - b), span = (xs[n - 1] - xs[0]) || 1;
  let v = 0; for (const y of d.y) v += (y - d.mean) ** 2 / n; v = v || 1;
  const th = new Array(np).fill(0), cnt = { n: 0 }, P0 = (() => { try { return guessPeriod(d); } catch { return span / 6; } })(); (function walk(t: Kernel) { if (t.t !== 'leaf') { walk(t.a); walk(t.b); } else cnt.n++; })(k);
  const per = Math.log(v / Math.max(1, cnt.n));
  (function walk(t: Kernel) {
    if (t.t !== 'leaf') { walk(t.a); walk(t.b); return; }
    const i = t.i0;
    switch (t.kind) {
      case 'const': case 'white': th[i] = per; break;
      case 'lin': th[i] = per; th[i + 1] = Math.log(v / (span * span) + 1e-12); break;
      case 'rbf': case 'm12': case 'm32': case 'm52': th[i] = per; th[i + 1] = Math.log(span / 5); break;
      case 'rq': th[i] = per; th[i + 1] = Math.log(span / 5); th[i + 2] = 0; break;
      case 'per': th[i] = per; th[i + 1] = 0; th[i + 2] = Math.log(P0); break;
      case 'qp': th[i] = per; th[i + 1] = Math.log(span / 2); th[i + 2] = 0; th[i + 3] = Math.log(P0); break;
    }
  })(k);
  return th;
}
/** Bounds of every log hyperparameter, from the data scales. */
export function thetaBounds(k: Kernel, np: number, d: GPData): { lo: number[]; hi: number[] } {
  const n = d.x.length, xs = [...d.x].sort((a, b) => a - b), span = (xs[n - 1] - xs[0]) || 1;
  let dmin = Infinity; for (let i = 1; i < n; i++) { const g = xs[i] - xs[i - 1]; if (g > 0 && g < dmin) dmin = g; } if (!Number.isFinite(dmin)) dmin = span / n;
  let v = 0; for (const y of d.y) v += (y - d.mean) ** 2 / n; v = v || 1;
  const lo = new Array(np).fill(0), hi = new Array(np).fill(0);
  const set = (i: number, a: number, b: number) => { lo[i] = a; hi[i] = b; };
  (function walk(t: Kernel) {
    if (t.t !== 'leaf') { walk(t.a); walk(t.b); return; }
    const i = t.i0, vlo = Math.log(v * 1e-8), vhi = Math.log(v * 1e3);
    switch (t.kind) {
      case 'const': case 'white': set(i, vlo, vhi); break;
      case 'lin': set(i, vlo, vhi); set(i + 1, Math.log(v / (span * span) * 1e-8), Math.log(v / (span * span) * 1e4)); break;
      case 'rbf': case 'm12': case 'm32': case 'm52': set(i, vlo, vhi); set(i + 1, Math.log(dmin * 0.5), Math.log(span * 20)); break;
      case 'rq': set(i, vlo, vhi); set(i + 1, Math.log(dmin * 0.5), Math.log(span * 20)); set(i + 2, Math.log(0.05), Math.log(100)); break;
      case 'per': set(i, vlo, vhi); set(i + 1, Math.log(0.1), Math.log(20)); set(i + 2, Math.log(dmin * 2), Math.log(span * 2)); break;
      case 'qp': set(i, vlo, vhi); set(i + 1, Math.log(dmin * 2), Math.log(span * 50)); set(i + 2, Math.log(0.1), Math.log(20)); set(i + 3, Math.log(dmin * 2), Math.log(span * 2)); break;
    }
  })(k);
  return { lo, hi };
}

/** Maximise the log marginal likelihood with L-BFGS from the data-based start and `restarts` random starts inside the bounds. */
export function fitHyper(k: Kernel, np: number, d: GPData, o: { restarts?: number; seed?: number; start?: number[]; maxIter?: number } = {}): Fit {
  const { lo, hi } = thetaBounds(k, np, d), R = rng(o.seed ?? 1), nr = o.restarts ?? 3;
  const fg = (x: number[]) => { const r = logMarginal(k, np, x, d, true); if (!r) return { f: 1e12, g: new Array(np).fill(0) }; return { f: -r.lnl, g: Array.from(r.grad, (v) => -v) }; };
  const starts: number[][] = [];
  const s0 = (o.start ?? initialTheta(k, np, d)).map((v, i) => Math.min(hi[i], Math.max(lo[i], v))); starts.push(s0);
  for (let r = 0; r < nr; r++) starts.push(lo.map((l, i) => l + (hi[i] - l) * (0.1 + 0.8 * R.u())));
  const out: { lnl: number; theta: number[] }[] = []; let best: { lnl: number; theta: number[] } | null = null, msg = '';
  for (const s of starts) {
    const run = lbfgsb(fg, s, lo, hi, { maxIter: o.maxIter ?? 120, gtol: 1e-6, record: false }), cand = { lnl: -run.f, theta: run.x };
    if (run.f >= 1e11) continue;
    out.push(cand); if (!best || cand.lnl > best.lnl) { best = cand; msg = run.message; }
  }
  if (!best) throw new Error('The likelihood could not be evaluated: the kernel matrix is not positive definite for any hyperparameters tried. Check that x values are not repeated without σ or a white-noise term.');
  return { theta: best.theta, lnl: best.lnl, restarts: out, message: msg };
}

// ---------- prediction ----------
export type GPFit = { n: number; L: Float64Array; alpha: Float64Array; jitter: number; lnl: number };
export function factor(k: Kernel, th: ArrayLike<number>, d: GPData): GPFit {
  const n = d.x.length, K = buildK(k, th, d), ch = cholJitter(K, n);
  if (!ch) throw new Error('The kernel matrix is not positive definite. Repeated x values need a σ column or a white-noise term.');
  const yc = Float64Array.from(d.y, (v) => v - d.mean), z = solveL(ch.L, n, yc), alpha = solveLt(ch.L, n, z);
  let q = 0, ld = 0; for (let i = 0; i < n; i++) { q += z[i] * z[i]; ld += Math.log(ch.L[i * n + i]); }
  return { n, L: ch.L, alpha, jitter: ch.jitter, lnl: -0.5 * q - ld - 0.5 * n * Math.log(2 * Math.PI) };
}
/** Latent-function posterior at xs: mean, variance (and the full covariance if asked). White noise is left out of the cross terms and the prior variance. */
export function predict(k: Kernel, th: ArrayLike<number>, d: GPData, f: GPFit, xs: number[], full = false): { mean: Float64Array; var: Float64Array; cov: Float64Array | null } {
  const n = f.n, m = xs.length, mean = new Float64Array(m), vr = new Float64Array(m);
  const V = new Float64Array(m * n); // rows: L^-1 k*
  const ks = new Float64Array(n);
  for (let a = 0; a < m; a++) {
    for (let i = 0; i < n; i++) ks[i] = kernelPair(k, th, xs[a], d.x[i], false, null);
    let mu = 0; for (let i = 0; i < n; i++) mu += ks[i] * f.alpha[i]; mean[a] = mu + d.mean;
    const v = solveL(f.L, n, ks); V.set(v, a * n); let q = 0; for (let i = 0; i < n; i++) q += v[i] * v[i];
    vr[a] = Math.max(0, kernelPair(k, th, xs[a], xs[a], false, null) - q);
  }
  let cov: Float64Array | null = null;
  if (full) {
    cov = new Float64Array(m * m);
    for (let a = 0; a < m; a++) for (let b = 0; b <= a; b++) { let s = 0; for (let i = 0; i < n; i++) s += V[a * n + i] * V[b * n + i]; const c = kernelPair(k, th, xs[a], xs[b], false, null) - s; cov[a * m + b] = c; cov[b * m + a] = c; }
  }
  return { mean, var: vr, cov };
}
/** Draw `count` functions from N(mean, cov) with a jittered Cholesky. */
export function drawSamples(mean: ArrayLike<number>, cov: Float64Array, m: number, count: number, seed: number): Float64Array[] {
  const ch = cholJitter(cov, m); if (!ch) return [];
  const R = rng(seed), out: Float64Array[] = [];
  for (let s = 0; s < count; s++) { const z = Float64Array.from({ length: m }, () => R.n()), o = new Float64Array(m); for (let i = 0; i < m; i++) { let t = mean[i]; for (let j = 0; j <= i; j++) t += ch.L[i * m + j] * z[j]; o[i] = t; } out.push(o); }
  return out;
}
/** Prior covariance of the latent function at xs (no data). */
export function priorCov(k: Kernel, th: ArrayLike<number>, xs: number[]): Float64Array {
  const m = xs.length, C = new Float64Array(m * m);
  for (let a = 0; a < m; a++) for (let b = 0; b <= a; b++) { const v = kernelPair(k, th, xs[a], xs[b], false, null); C[a * m + b] = v; C[b * m + a] = v; }
  return C;
}
/** Leave-one-out predictions (Rasmussen and Williams 5.4.2): mean and standard deviation for each point from all the others. */
export function leaveOneOut(f: GPFit, d: GPData): { mu: Float64Array; sd: Float64Array; z: Float64Array } {
  const n = f.n, Li = new Float64Array(n * n);
  for (let i = 0; i < n; i++) { const ri = i * n, dii = f.L[ri + i]; Li[ri + i] = 1 / dii; for (let m = 0; m < i; m++) { const a = f.L[ri + m]; if (a === 0) continue; const rm = m * n; for (let c = 0; c <= m; c++) Li[ri + c] -= a * Li[rm + c] / dii; } }
  const mu = new Float64Array(n), sd = new Float64Array(n), z = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    let kii = 0; for (let m = i; m < n; m++) kii += Li[m * n + i] ** 2;
    mu[i] = d.y[i] - f.alpha[i] / kii; sd[i] = Math.sqrt(1 / kii); z[i] = f.alpha[i] / kii / sd[i];
  }
  return { mu, sd, z };
}

// ---------- example data (made up with a seeded generator) ----------
export function makeGPData(kind: 'sine' | 'stellar' | 'co2', seed: number): { x: number[]; y: number[]; sigma: number[]; kernel: string; xlab: string; ylab: string } {
  const R = rng(seed);
  if (kind === 'sine') {
    const x: number[] = [], y: number[] = [], s: number[] = [];
    for (let i = 0; i < 40; i++) { const xi = +(10 * R.u()).toFixed(3); x.push(xi); }
    x.sort((a, b) => a - b); for (const xi of x) { y.push(+(Math.sin(1.2 * xi) + 0.2 * R.n()).toPrecision(4)); s.push(0.2); }
    return { x, y, sigma: s, kernel: 'rbf', xlab: 'x', ylab: 'y' };
  }
  if (kind === 'stellar') { // a spotted star: rotation period 12.5 d, spots live ~ 40 d, uneven sampling over 150 days
    const n = 110, x: number[] = [], y: number[] = [], s: number[] = [];
    for (let i = 0; i < n; i++) x.push(+(150 * R.u()).toFixed(3)); x.sort((a, b) => a - b);
    // build the series from three quasi-periodic components with drifting phases
    const ph = [0, 1.3, 2.9], amp = [1.0, 0.6, 0.35], dr = [0.0, 0.012, -0.02];
    for (const t of x) { let v = 0; for (let c = 0; c < 3; c++) v += amp[c] * Math.exp(-((t - 40 * (c + 1)) ** 2) / (2 * 55 ** 2)) * Math.sin(2 * Math.PI * t / 12.5 + ph[c] + dr[c] * t) ; y.push(+(v + 0.08 * R.n()).toPrecision(4)); s.push(0.08); }
    return { x, y, sigma: s, kernel: 'qp + white', xlab: 'time (days)', ylab: 'flux variation (%)' };
  }
  const n = 120, x: number[] = [], y: number[] = [], s: number[] = [];
  for (let i = 0; i < n; i++) { const t = 1990 + (i / (n - 1)) * 30 + 0.02 * (R.u() - 0.5); x.push(+t.toFixed(3)); }
  for (const t of x) { const tr = 354 + 1.6 * (t - 1990) + 0.012 * (t - 1990) ** 2, se = 3 * Math.sin(2 * Math.PI * (t - 1990)) + 1 * Math.cos(4 * Math.PI * (t - 1990)); y.push(+(tr + se + 0.5 * R.n()).toFixed(3)); s.push(0.5); }
  return { x, y, sigma: s, kernel: 'rq + per*rbf', xlab: 'year', ylab: 'CO2 (ppm), synthetic' };
}
