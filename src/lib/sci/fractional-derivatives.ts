// Fractional calculus: Grünwald-Letnikov and Caputo derivatives, Mittag-Leffler function,
// fractional ODE solver (Diethelm-Ford-Freed predictor-corrector) and a sticky random walk
// (continuous-time random walk) for anomalous diffusion. Pure maths, no DOM.
import { gamma, lgamma } from './special-functions.ts';

/** 1/Gamma(x), zero at 0, -1, -2, ... (where Gamma has poles). */
export function rgamma(x: number): number {
  if (x <= 0 && Math.abs(x - Math.round(x)) < 1e-12) return 0;
  if (x > 170) return Math.exp(-lgamma(x));
  const g = gamma(x);
  return Number.isFinite(g) && g !== 0 ? 1 / g : 0;
}

/** Mittag-Leffler function E_{a,b}(z) = sum z^k / Gamma(a k + b) for real z (0 < a <= 2). About 8 digits or better. */
export function mittagLeffler(a: number, b: number, z: number): number {
  if (z === 0) return rgamma(b);
  if (a === 1 && b === 1) return Math.exp(z);
  const r = Math.abs(z) ** (1 / a);
  if (r <= 18) {
    let s = 0, c = 0; // Kahan sum
    for (let k = 0; k < 4000; k++) {
      const g = rgamma(a * k + b);
      const t = g === 0 ? 0 : (z < 0 && k % 2 ? -1 : 1) * Math.exp(k * Math.log(Math.abs(z)) + (a * k + b > 170 ? -lgamma(a * k + b) : Math.log(Math.abs(g))));
      const y = t - c, u = s + y; c = u - s - y; s = u;
      if (k > 8 && Math.abs(t) < 1e-18 * Math.abs(s) && k * a > 2) break;
    }
    return s;
  }
  // Asymptotic expansions (Podlubny, The Fractional Calculus, section 1.2.7)
  let alg = 0;
  for (let k = 1; k <= 10; k++) alg -= Math.pow(z, -k) * rgamma(b - a * k);
  if (z > 0) return (1 / a) * Math.pow(z, (1 - b) / a) * Math.exp(r) + alg;
  if (a > 1) { // two oscillating exponentially small terms: w = |z|^(1/a) e^(+-i pi / a)
    const ang = Math.PI / a, mag = Math.pow(r, 1 - b), ph = (1 - b) * ang + r * Math.sin(ang);
    alg += (2 / a) * mag * Math.exp(r * Math.cos(ang)) * Math.cos(ph);
  }
  return alg;
}

/** Grünwald-Letnikov weights w_j = (-1)^j C(alpha, j). */
export function glWeights(alpha: number, n: number): Float64Array {
  const w = new Float64Array(n + 1); w[0] = 1;
  for (let j = 1; j <= n; j++) w[j] = w[j - 1] * (1 - (alpha + 1) / j);
  return w;
}

/**
 * Riemann-Liouville / Grünwald-Letnikov derivative of order alpha (negative = fractional integral) of the values
 * f[0..n] on a uniform grid with step h, starting at t = 0. Output index i is the value at t = i h; index 0 is
 * NaN when f(0) != 0 and alpha > 0 (the derivative is infinite there).
 */
export function glDerivative(f: ArrayLike<number>, h: number, alpha: number): Float64Array {
  const n = f.length - 1, w = glWeights(alpha, n), out = new Float64Array(n + 1), ha = Math.pow(h, -alpha);
  for (let i = 0; i <= n; i++) {
    let s = 0;
    for (let j = 0; j <= i; j++) s += w[j] * f[i - j];
    out[i] = s * ha;
  }
  if (alpha > 0 && f[0] !== 0) out[0] = NaN;
  else if (alpha === 0) out[0] = f[0];
  return out;
}

/** Same with Richardson extrapolation (halved step), which lifts the order from 1 to 2 for smooth f. */
export function glDerivativeR(fAt: (t: number) => number, T: number, n: number, alpha: number, richardson = true): { t: Float64Array; d: Float64Array } {
  const h = T / n, t = new Float64Array(n + 1), f1 = new Float64Array(n + 1);
  for (let i = 0; i <= n; i++) { t[i] = i * h; f1[i] = fAt(t[i]); }
  const d1 = glDerivative(f1, h, alpha);
  if (!richardson) return { t, d: d1 };
  const f2 = new Float64Array(2 * n + 1);
  for (let i = 0; i <= 2 * n; i++) f2[i] = i % 2 ? fAt((i * h) / 2) : f1[i / 2];
  const d2 = glDerivative(f2, h / 2, alpha), d = new Float64Array(n + 1);
  for (let i = 0; i <= n; i++) d[i] = 2 * d2[2 * i] - d1[i];
  if (alpha === 0) d[0] = f1[0];
  return { t, d };
}

/** Forward-difference Taylor coefficients f(0), f'(0), f''(0) (fourth-order one-sided stencils). `finite` is false when a derivative at 0 is infinite. */
export function taylor0(fAt: (t: number) => number, m: number, h = 0.01): { c: number[]; finite: boolean } {
  const c = [fAt(0)];
  let finite = Number.isFinite(c[0]);
  const stencil = (hh: number) => {
    const v = [0, 1, 2, 3, 4].map((k) => fAt(k * hh));
    return [(-25 * v[0] + 48 * v[1] - 36 * v[2] + 16 * v[3] - 3 * v[4]) / (12 * hh), (35 * v[0] - 104 * v[1] + 114 * v[2] - 56 * v[3] + 11 * v[4]) / (12 * hh * hh)];
  };
  if (m >= 2) {
    const a = stencil(h), b = stencil(h / 2);
    for (let k = 0; k < 2 && k < m - 1; k++) {
      c.push(a[k] / (k === 0 ? 1 : 2));
      if (!Number.isFinite(a[k]) || Math.abs(a[k] - b[k]) > 0.05 * Math.max(1, Math.abs(b[k]))) finite = false;
    }
  }
  return { c, finite };
}

/**
 * Caputo derivative D^alpha f on a grid: Riemann-Liouville derivative of f minus its Taylor polynomial of degree ceil(alpha)-1.
 * Returns the values, and whether the starting derivatives were finite (if not, Caputo is not defined for this f).
 */
export function caputo(fAt: (t: number) => number, T: number, n: number, alpha: number, richardson = true): { t: Float64Array; d: Float64Array; finite: boolean } {
  if (alpha <= 0) { const r = glDerivativeR(fAt, T, n, alpha, richardson); return { ...r, finite: true }; }
  const m = Math.ceil(alpha), { c, finite } = taylor0(fAt, m);
  const g = (t: number) => { let s = fAt(t); let p = 1; for (let k = 0; k < m; k++) { if (k > 0) p *= t / k; s -= c[k] * p; } return s; };
  const g0 = (t: number) => (t === 0 ? 0 : g(t));
  const r = glDerivativeR(g0, T, n, alpha, richardson);
  r.d[0] = m - alpha === 0 ? NaN : (Number.isFinite(r.d[0]) ? r.d[0] : NaN);
  if (Number.isInteger(alpha)) r.d[0] = NaN;
  return { ...r, finite };
}

// ---------- Closed forms ----------
/** Riemann-Liouville derivative (base point 0) of t^k: Gamma(k+1)/Gamma(k+1-alpha) t^(k-alpha). */
export function rlPower(k: number, alpha: number, t: number): number {
  if (t <= 0) return t === 0 && k - alpha === 0 ? gamma(k + 1) * rgamma(k + 1 - alpha) : t === 0 && k - alpha > 0 ? 0 : NaN;
  const c = rgamma(k + 1 - alpha);
  return c === 0 ? 0 : gamma(k + 1) * c * Math.pow(t, k - alpha);
}
/** Caputo derivative of t^k (k a whole number: derivatives below order ceil(alpha) are removed, so t^k with k < ceil(alpha) gives 0). */
export function caputoPower(k: number, alpha: number, t: number): number {
  if (alpha > 0 && Number.isInteger(k) && k < Math.ceil(alpha)) return 0;
  return rlPower(k, alpha, t);
}
/** RL derivative of exp(lam t): t^(-alpha) E_{1,1-alpha}(lam t). */
export const rlExp = (lam: number, alpha: number, t: number) => Math.pow(t, -alpha) * mittagLeffler(1, 1 - alpha, lam * t);
/** Caputo derivative of exp(lam t): lam^m t^(m-alpha) E_{1,m-alpha+1}(lam t). */
export function caputoExp(lam: number, alpha: number, t: number): number {
  if (alpha <= 0) return rlExp(lam, alpha, t);
  const m = Math.ceil(alpha);
  return Math.pow(lam, m) * Math.pow(t, m - alpha) * mittagLeffler(1, m - alpha + 1, lam * t);
}

// ---------- Fractional ODEs ----------
/**
 * Caputo fractional ODE D^alpha y = f(t, y), y^(k)(0) = y0[k] for k < ceil(alpha), solved on [0, T] with n steps
 * by the Diethelm-Ford-Freed predictor-corrector (order min(2, 1 + alpha) for smooth solutions). Returns t, y and
 * `blewUp` (|y| left finite range).
 */
export function solveFractionalODE(f: (t: number, y: number) => number, alpha: number, y0: number[], T: number, n: number): { t: Float64Array; y: Float64Array; blewUp: boolean } {
  const h = T / n, t = new Float64Array(n + 1), y = new Float64Array(n + 1), fv = new Float64Array(n + 1);
  const m = Math.ceil(alpha), ga1 = gamma(alpha + 1), ga2 = gamma(alpha + 2);
  const ca = Math.pow(h, alpha) / ga1, cb = Math.pow(h, alpha) / ga2;
  const B = new Float64Array(n + 1), A = new Float64Array(n + 2);
  for (let k = 0; k <= n; k++) B[k] = Math.pow(k + 1, alpha) - Math.pow(k, alpha);
  for (let k = 0; k <= n; k++) A[k] = Math.pow(k + 2, alpha + 1) + Math.pow(k, alpha + 1) - 2 * Math.pow(k + 1, alpha + 1);
  const taylor = (tt: number) => { let s = 0, p = 1; for (let k = 0; k < m; k++) { if (k > 0) p *= tt / k; s += (y0[k] ?? 0) * p; } return s; };
  y[0] = y0[0] ?? 0; t[0] = 0; fv[0] = f(0, y[0]);
  let blewUp = false;
  for (let i = 0; i < n; i++) {
    t[i + 1] = (i + 1) * h;
    let sp = 0;
    for (let j = 0; j <= i; j++) sp += B[i - j] * fv[j];
    const yp = taylor(t[i + 1]) + ca * sp;
    let sc = (Math.pow(i, alpha + 1) - (i - alpha) * Math.pow(i + 1, alpha)) * fv[0];
    for (let j = 1; j <= i; j++) sc += A[i - j] * fv[j];
    const fp = f(t[i + 1], yp);
    y[i + 1] = taylor(t[i + 1]) + cb * (fp + sc);
    fv[i + 1] = f(t[i + 1], y[i + 1]);
    if (!Number.isFinite(y[i + 1]) || Math.abs(y[i + 1]) > 1e12) { blewUp = true; for (let k = i + 1; k <= n; k++) { y[k] = NaN; t[k] = k * h; } break; }
  }
  return { t, y, blewUp };
}

// ---------- Anomalous diffusion ----------
export function rng(seed: number) {
  let s = seed >>> 0;
  const u = () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const gauss = () => Math.sqrt(-2 * Math.log(1 - u())) * Math.cos(2 * Math.PI * u());
  return { u, gauss };
}

/** Mittag-Leffler distributed waiting time (Laplace transform 1/(1+s^alpha)) for 0 < alpha <= 1; alpha = 1 is exponential. */
export function mlWait(alpha: number, u: () => number): number {
  const U = 1 - u();
  if (alpha >= 1) return -Math.log(U);
  const V = u();
  return -Math.log(U) * Math.pow(Math.sin(alpha * Math.PI) / Math.tan(alpha * Math.PI * V) - Math.cos(alpha * Math.PI), 1 / alpha);
}

/**
 * Continuous-time random walk: waits are Mittag-Leffler distributed with index alpha, each jump is N(0, 1).
 * Returns positions of `walkers` walkers at each of the times `times` (ascending), and the mean squared displacement.
 * Theory: MSD(t) = t^alpha / Gamma(1 + alpha).
 */
export function ctrw(alpha: number, walkers: number, times: number[], seed: number): { pos: Float64Array[]; msd: Float64Array; paths: { t: number[]; x: number[] }[] } {
  const { u, gauss } = rng(seed), pos = times.map(() => new Float64Array(walkers)), msd = new Float64Array(times.length), paths: { t: number[]; x: number[] }[] = [];
  const tmax = times[times.length - 1];
  for (let w = 0; w < walkers; w++) {
    let t = 0, x = 0, k = 0; const keep = w < 12, pt = [0], px = [0];
    while (k < times.length) {
      const tau = mlWait(alpha, u), tn = t + tau;
      while (k < times.length && times[k] < tn) { pos[k][w] = x; k++; }
      if (k >= times.length) break;
      t = tn; x += gauss();
      if (keep && t <= tmax) { pt.push(t); px.push(x); }
    }
    if (keep) paths.push({ t: pt, x: px });
  }
  for (let k = 0; k < times.length; k++) { let s = 0; for (let w = 0; w < walkers; w++) s += pos[k][w] ** 2; msd[k] = s / walkers; }
  return { pos, msd, paths };
}
