// Floquet analysis of linear periodic systems x' = A(t) x, A(t + T) = A(t): the monodromy matrix
// (the fundamental matrix after one period), Floquet multipliers and exponents, stability, Floquet
// modes, Liouville's check det M = exp(integral of trace A), two-parameter stability maps, and the
// Mathieu equation's characteristic values a_n(q), b_n(q) (the Ince-Strutt chart boundaries).
// Plain TypeScript, no DOM. Methods: Dormand-Prince 5(4) with step control for the monodromy matrix,
// fixed-step RK4 for maps; Mathieu characteristic values as eigenvalues of the symmetric tridiagonal
// matrices of the Fourier recursions (Abramowitz and Stegun 20.2), by Sturm bisection.
import { parse, compile, variables, ExprError } from './expr.ts';
import { eig, type Cx } from './ctl-linalg.ts';

export type SystemSpec = { n: number; /** A(t) entries as formulas in t and the parameter names; rows of n */ entries: string[][]; /** period T, a formula that may use the parameters */ period: string; params: Record<string, number>; /** split the period into this many pieces (for jumps in A(t)) */ pieces?: number };
export type System = { n: number; names: string[]; T: number; /** fill out (row-major n*n) with A(t) */ A: (t: number, out: Float64Array) => void; /** change a parameter and recompute the period */ set: (name: string, v: number) => void; get: (name: string) => number; pieces: number; paramNames: string[] };

export class FloquetError extends Error {}

/** Compile a system. Throws FloquetError with a plain message for any bad formula. */
export function compileSystem(spec: SystemSpec): System {
  const n = spec.n;
  if (!(n >= 1 && n <= 6)) throw new FloquetError('The system size must be between 1 and 6.');
  const pnames = Object.keys(spec.params), names = ['t', ...pnames];
  const vals = new Float64Array(names.length);
  pnames.forEach((p, i) => { vals[i + 1] = spec.params[p]; });
  const fns: ((v: ArrayLike<number>) => number)[] = [];
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const src = (spec.entries[i]?.[j] ?? '').trim();
    if (!src) { fns.push(() => 0); continue; }
    try {
      const tree = parse(src);
      const unknown = variables(tree).filter((v) => !names.includes(v));
      if (unknown.length) throw new FloquetError(`A(${i + 1},${j + 1}): "${unknown[0]}" is not t or a parameter. Add it to the parameters (name = value).`);
      fns.push(compile(tree, names));
    } catch (e) { if (e instanceof FloquetError) throw e; throw new FloquetError(`A(${i + 1},${j + 1}): ${(e as ExprError).message}.`); }
  }
  let Tfn: (v: ArrayLike<number>) => number;
  try {
    const tree = parse(spec.period); const unknown = variables(tree).filter((v) => !pnames.includes(v));
    if (unknown.length) throw new FloquetError(`Period: "${unknown[0]}" is not a parameter.`);
    Tfn = compile(tree, ['t', ...pnames]);
  } catch (e) { if (e instanceof FloquetError) throw e; throw new FloquetError(`Period: ${(e as ExprError).message}.`); }
  const sys: System = {
    n, names, T: 0, pieces: Math.max(1, spec.pieces ?? 1), paramNames: pnames,
    A: (t, out) => { vals[0] = t; for (let k = 0; k < fns.length; k++) out[k] = fns[k](vals); },
    set: (name, v) => { const i = names.indexOf(name); if (i > 0) { vals[i] = v; vals[0] = 0; sys.T = Tfn(vals); } },
    get: (name) => vals[names.indexOf(name)],
  };
  vals[0] = 0; sys.T = Tfn(vals);
  if (!(sys.T > 0) || !Number.isFinite(sys.T)) throw new FloquetError('The period T must be a number greater than 0.');
  const out = new Float64Array(n * n);
  for (const t of [0, sys.T / 3, sys.T / 2, sys.T * 0.97]) { sys.A(t, out); if (out.some((x) => !Number.isFinite(x))) throw new FloquetError(`A(t) is not a finite number at t = ${+t.toPrecision(4)}. Check for a division by zero or a logarithm of a negative number.`); }
  return sys;
}

// ---------------------------------------------------------------------------------------------
// Integration

const C2 = 1 / 5, C3 = 3 / 10, C4 = 4 / 5, C5 = 8 / 9;
const A21 = 1 / 5, A31 = 3 / 40, A32 = 9 / 40, A41 = 44 / 45, A42 = -56 / 15, A43 = 32 / 9;
const A51 = 19372 / 6561, A52 = -25360 / 2187, A53 = 64448 / 6561, A54 = -212 / 729;
const A61 = 9017 / 3168, A62 = -355 / 33, A63 = 46732 / 5247, A64 = 49 / 176, A65 = -5103 / 18656;
const B1 = 35 / 384, B3 = 500 / 1113, B4 = 125 / 192, B5 = -2187 / 6784, B6 = 11 / 84;
const E1 = 71 / 57600, E3 = -71 / 16695, E4 = 71 / 1920, E5 = -17253 / 339200, E6 = 22 / 525, E7 = -1 / 40;

export type Phi = { /** row-major n x n fundamental matrix */ M: Float64Array; /** integral of trace A over the interval */ traceInt: number; steps: number };

/** Propagate the fundamental matrix (starting from the identity) and the integral of tr A from t0 to t1 with Dormand-Prince 5(4). */
export function propagate(sys: System, t0: number, t1: number, y0?: Float64Array, rtol = 1e-11, atol = 1e-13): Phi {
  const n = sys.n, N = n * n + 1;
  const y = new Float64Array(N);
  if (y0) y.set(y0); else for (let i = 0; i < n; i++) y[i * n + i] = 1;
  const A = new Float64Array(n * n);
  const f = (t: number, u: Float64Array, d: Float64Array) => {
    sys.A(t, A);
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { let s = 0; for (let k = 0; k < n; k++) s += A[i * n + k] * u[k * n + j]; d[i * n + j] = s; }
    let tr = 0; for (let i = 0; i < n; i++) tr += A[i * n + i];
    d[n * n] = tr;
  };
  const k1 = new Float64Array(N), k2 = new Float64Array(N), k3 = new Float64Array(N), k4 = new Float64Array(N), k5 = new Float64Array(N), k6 = new Float64Array(N), k7 = new Float64Array(N), tmp = new Float64Array(N), ynew = new Float64Array(N);
  let t = t0, h = (t1 - t0) / 50, steps = 0;
  const span = t1 - t0, dir = Math.sign(span);
  if (span === 0) return { M: y.slice(0, n * n), traceInt: y[n * n], steps: 0 };
  f(t, y, k1);
  while ((t1 - t) * dir > 1e-15 * Math.abs(span)) {
    if ((t + h - t1) * dir > 0) h = t1 - t;
    for (let i = 0; i < N; i++) tmp[i] = y[i] + h * A21 * k1[i];
    f(t + C2 * h, tmp, k2);
    for (let i = 0; i < N; i++) tmp[i] = y[i] + h * (A31 * k1[i] + A32 * k2[i]);
    f(t + C3 * h, tmp, k3);
    for (let i = 0; i < N; i++) tmp[i] = y[i] + h * (A41 * k1[i] + A42 * k2[i] + A43 * k3[i]);
    f(t + C4 * h, tmp, k4);
    for (let i = 0; i < N; i++) tmp[i] = y[i] + h * (A51 * k1[i] + A52 * k2[i] + A53 * k3[i] + A54 * k4[i]);
    f(t + C5 * h, tmp, k5);
    for (let i = 0; i < N; i++) tmp[i] = y[i] + h * (A61 * k1[i] + A62 * k2[i] + A63 * k3[i] + A64 * k4[i] + A65 * k5[i]);
    f(t + h, tmp, k6);
    for (let i = 0; i < N; i++) ynew[i] = y[i] + h * (B1 * k1[i] + B3 * k3[i] + B4 * k4[i] + B5 * k5[i] + B6 * k6[i]);
    f(t + h, ynew, k7);
    let err = 0;
    for (let i = 0; i < N; i++) { const e = h * (E1 * k1[i] + E3 * k3[i] + E4 * k4[i] + E5 * k5[i] + E6 * k6[i] + E7 * k7[i]); const sc = atol + rtol * Math.max(Math.abs(y[i]), Math.abs(ynew[i])); err = Math.max(err, Math.abs(e) / sc); }
    if (err <= 1) { t += h; y.set(ynew); k1.set(k7); steps++; if (steps > 400000) throw new FloquetError('The integration needs too many steps: A(t) may jump or grow too fast. Split the period into more pieces.'); }
    const fac = err === 0 ? 5 : Math.min(5, Math.max(0.2, 0.9 * Math.pow(err, -0.2)));
    h *= fac;
    if (Math.abs(h) < 1e-14 * Math.abs(span)) throw new FloquetError('The step size collapsed: A(t) is probably not smooth. Split the period into more pieces at its jumps.');
  }
  return { M: y.slice(0, n * n), traceInt: y[n * n], steps };
}

/** The monodromy matrix over one period, optionally integrated piece by piece (so that jumps in A(t) fall on piece ends). */
export function monodromy(sys: System, rtol = 1e-11, atol = 1e-13): { M: number[][]; traceInt: number; steps: number } {
  const n = sys.n, P = sys.pieces;
  let y: Float64Array | undefined, traceInt = 0, steps = 0;
  const y0 = new Float64Array(n * n + 1);
  for (let p = 0; p < P; p++) {
    const start = new Float64Array(n * n + 1); if (p === 0) for (let i = 0; i < n; i++) start[i * n + i] = 1; else start.set(y!);
    if (p > 0) start[n * n] = 0;
    const r = propagate(sys, (p * sys.T) / P, ((p + 1) * sys.T) / P, start, rtol, atol);
    traceInt += r.traceInt; steps += r.steps; y = new Float64Array(n * n + 1); y.set(r.M); y[n * n] = 0;
  }
  void y0;
  const M: number[][] = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => y![i * n + j]));
  return { M, traceInt, steps };
}

/** Fixed-step RK4 monodromy: fast and good enough for stability maps (steps per period). */
export function monodromyRK4(sys: System, steps: number): Float64Array {
  const n = sys.n, nn = n * n, h = sys.T / steps;
  const y = new Float64Array(nn), A = new Float64Array(nn), tmp = new Float64Array(nn), k1 = new Float64Array(nn), k2 = new Float64Array(nn), k3 = new Float64Array(nn), k4 = new Float64Array(nn);
  for (let i = 0; i < n; i++) y[i * n + i] = 1;
  const f = (t: number, u: Float64Array, d: Float64Array) => {
    sys.A(t, A);
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { let s = 0; for (let k = 0; k < n; k++) s += A[i * n + k] * u[k * n + j]; d[i * n + j] = s; }
  };
  for (let s = 0; s < steps; s++) {
    const t = s * h;
    f(t, y, k1);
    for (let i = 0; i < nn; i++) tmp[i] = y[i] + 0.5 * h * k1[i];
    f(t + 0.5 * h, tmp, k2);
    for (let i = 0; i < nn; i++) tmp[i] = y[i] + 0.5 * h * k2[i];
    f(t + 0.5 * h, tmp, k3);
    for (let i = 0; i < nn; i++) tmp[i] = y[i] + h * k3[i];
    f(t + h, tmp, k4);
    for (let i = 0; i < nn; i++) y[i] += (h / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]);
  }
  return y;
}

/** Solution x(t) = Phi(t) x0 at the given times (ascending, within [0, many periods]); A(t) is periodic so later periods use the monodromy matrix. */
export function trajectory(sys: System, x0: number[], times: number[]): number[][] {
  const n = sys.n, out: number[][] = [];
  let t = 0, y = new Float64Array(n * n + 1); for (let i = 0; i < n; i++) y[i * n + i] = 1;
  // propagate vector solution directly: treat x as a matrix with a single column by using full Phi (cheap for n <= 6)
  for (const tk of times) {
    if (tk > t) { const r = propagate(sys, t, tk, y); y = new Float64Array(n * n + 1); y.set(r.M); }
    t = tk;
    out.push(Array.from({ length: n }, (_, i) => { let s = 0; for (let j = 0; j < n; j++) s += y[i * n + j] * x0[j]; return s; }));
  }
  return out;
}

// ---------------------------------------------------------------------------------------------
// Multipliers, exponents, modes, verdict

export const multipliers = (M: number[][]): Cx[] => eig(M);
const cabs = (z: Cx) => Math.hypot(z.re, z.im);
export type Exponent = { re: number; im: number; /** log of a zero multiplier */ infinite: boolean };
/** Floquet exponents mu = ln(rho)/T (the imaginary part is only fixed modulo 2 pi / T; the principal value is returned). */
export function exponents(rho: Cx[], T: number): Exponent[] {
  return rho.map((z) => { const m = cabs(z); if (m === 0) return { re: -Infinity, im: 0, infinite: true }; return { re: Math.log(m) / T, im: Math.atan2(z.im, z.re) / T, infinite: false }; });
}
export type Verdict = { kind: 'asymptotically stable' | 'stable (neutral)' | 'unstable'; maxMod: number; worst: Cx | null };
/** Stability: unstable if some |rho| > 1 (beyond rounding), asymptotically stable if all |rho| < 1, else stable but not decaying. */
export function verdict(rho: Cx[], tol = 1e-7): Verdict {
  let maxMod = 0, worst: Cx | null = null;
  for (const z of rho) { const m = cabs(z); if (m > maxMod) { maxMod = m; worst = z; } }
  return { kind: maxMod > 1 + tol ? 'unstable' : maxMod < 1 - tol ? 'asymptotically stable' : 'stable (neutral)', maxMod, worst };
}
/** Eigenvector of M for the multiplier lambda (complex, unit length, largest component real and positive), by inverse iteration. */
export function eigenvector(M: number[][], lam: Cx): Cx[] {
  const n = M.length, eps = 1e-9 * Math.max(1, cabs(lam));
  let v: Cx[] = Array.from({ length: n }, (_, i) => ({ re: 1 / (i + 1.3), im: 0.01 * (i + 1) }));
  for (let it = 0; it < 4; it++) {
    // solve (M - (lam + eps) I) w = v by complex Gaussian elimination
    const A: Cx[][] = M.map((r, i) => r.map((x, j) => ({ re: x - (i === j ? lam.re + eps : 0), im: i === j ? -lam.im : 0 })));
    const b = v.map((z) => ({ ...z }));
    for (let c = 0; c < n; c++) {
      let p = c; for (let r = c + 1; r < n; r++) if (cabs(A[r][c]) > cabs(A[p][c])) p = r;
      [A[c], A[p]] = [A[p], A[c]]; [b[c], b[p]] = [b[p], b[c]];
      const d = A[c][c];
      for (let r = c + 1; r < n; r++) { const f = cdiv(A[r][c], d); for (let k = c; k < n; k++) A[r][k] = csub(A[r][k], cmul(f, A[c][k])); b[r] = csub(b[r], cmul(f, b[c])); }
    }
    const w: Cx[] = new Array(n);
    for (let r = n - 1; r >= 0; r--) { let s = b[r]; for (let k = r + 1; k < n; k++) s = csub(s, cmul(A[r][k], w[k])); w[r] = cdiv(s, A[r][r]); }
    const nrm = Math.sqrt(w.reduce((s, z) => s + z.re * z.re + z.im * z.im, 0)) || 1;
    v = w.map((z) => ({ re: z.re / nrm, im: z.im / nrm }));
  }
  let big = v[0]; for (const z of v) if (cabs(z) > cabs(big)) big = z;
  const ph = { re: big.re / cabs(big), im: -big.im / cabs(big) };
  return v.map((z) => cmul(z, ph));
}
const cmul = (a: Cx, b: Cx): Cx => ({ re: a.re * b.re - a.im * b.im, im: a.re * b.im + a.im * b.re });
const csub = (a: Cx, b: Cx): Cx => ({ re: a.re - b.re, im: a.im - b.im });
const cdiv = (a: Cx, b: Cx): Cx => { const d = b.re * b.re + b.im * b.im || 1e-300; return { re: (a.re * b.re + a.im * b.im) / d, im: (a.im * b.re - a.re * b.im) / d }; };

/** The periodic part p(t) = exp(-mu t) Phi(t) v of the Floquet solution for multiplier rho at the given times in [0, T] (real and imaginary parts per component). */
export function floquetMode(sys: System, v: Cx[], rho: Cx, times: number[]): { re: number[]; im: number[] }[] {
  const n = sys.n, T = sys.T, mu = { re: Math.log(cabs(rho)) / T, im: Math.atan2(rho.im, rho.re) / T };
  const vr = v.map((z) => z.re), vi = v.map((z) => z.im);
  const re = trajectory(sys, vr, times), im = trajectory(sys, vi, times);
  return times.map((t, k) => {
    const e = Math.exp(-mu.re * t), c = Math.cos(mu.im * t), s = Math.sin(mu.im * t);
    return { re: Array.from({ length: n }, (_, i) => e * (re[k][i] * c + im[k][i] * s)), im: Array.from({ length: n }, (_, i) => e * (im[k][i] * c - re[k][i] * s)) };
  });
}

// ---------------------------------------------------------------------------------------------
// Two-parameter stability map

export type MapSpec = { xName: string; yName: string; x0: number; x1: number; y0: number; y1: number; nx: number; ny: number; steps: number };
/** One row of the stability map: growth rate max Re(mu) (per unit time, NaN where the period is invalid) for each x; negative or ~0 means stable. */
export function mapRow(sys: System, m: MapSpec, j: number, out: Float64Array) {
  const yv = m.y0 + ((m.y1 - m.y0) * (j + 0.5)) / m.ny;
  sys.set(m.yName, yv);
  for (let i = 0; i < m.nx; i++) {
    sys.set(m.xName, m.x0 + ((m.x1 - m.x0) * (i + 0.5)) / m.nx);
    if (!(sys.T > 0)) { out[i] = NaN; continue; }
    const Mf = monodromyRK4(sys, m.steps), n = sys.n, Mm: number[][] = Array.from({ length: n }, (_, a) => Array.from({ length: n }, (_, b) => Mf[a * n + b]));
    let mx = 0;
    if (n === 2) { const tr = Mm[0][0] + Mm[1][1], dt = Mm[0][0] * Mm[1][1] - Mm[0][1] * Mm[1][0], disc = tr * tr / 4 - dt; mx = disc >= 0 ? Math.max(Math.abs(tr / 2 + Math.sqrt(disc)), Math.abs(tr / 2 - Math.sqrt(disc))) : Math.sqrt(Math.max(dt, 0)); }
    else for (const z of eig(Mm)) mx = Math.max(mx, cabs(z));
    out[i] = mx > 0 ? Math.log(mx) / sys.T : -Infinity;
  }
}

// ---------------------------------------------------------------------------------------------
// Mathieu characteristic values: y'' + (a - 2 q cos 2x) y = 0

function countBelow(d: number[], e: number[], x: number): number {
  // number of eigenvalues of the symmetric tridiagonal matrix (diagonal d, off-diagonal e) below x
  let c = 0, q = d[0] - x;
  if (q < 0) c++;
  for (let i = 1; i < d.length; i++) { if (q === 0) q = 1e-300; q = d[i] - x - (e[i - 1] * e[i - 1]) / q; if (q < 0) c++; }
  return c;
}
function kthEigen(d: number[], e: number[], k: number): number {
  let lo = Infinity, hi = -Infinity;
  for (let i = 0; i < d.length; i++) { const r = (i > 0 ? Math.abs(e[i - 1]) : 0) + (i < d.length - 1 ? Math.abs(e[i]) : 0); lo = Math.min(lo, d[i] - r); hi = Math.max(hi, d[i] + r); }
  for (let it = 0; it < 200 && hi - lo > 1e-15 * Math.max(1, Math.abs(lo), Math.abs(hi)); it++) { const mid = (lo + hi) / 2; if (countBelow(d, e, mid) > k) hi = mid; else lo = mid; }
  return (lo + hi) / 2;
}
/** Size of the Fourier matrix needed for parameter q. */
const dim = (q: number, n: number) => Math.max(24, Math.ceil(2.5 * Math.abs(q)) + n + 14);
/** a_n(q) for n = 0, 1, 2 ...: the characteristic value of the even Mathieu function ce_n. */
export function mathieuA(n: number, q: number): number {
  const K = dim(q, n), r = Math.floor(n / 2), d: number[] = [], e: number[] = [];
  if (n % 2 === 0) { for (let i = 0; i < K; i++) { d.push(4 * i * i); } for (let i = 0; i < K - 1; i++) e.push(i === 0 ? q * Math.SQRT2 : q); }
  else { for (let i = 0; i < K; i++) d.push((2 * i + 1) ** 2 + (i === 0 ? q : 0)); for (let i = 0; i < K - 1; i++) e.push(q); }
  return kthEigen(d, e, r);
}
/** b_n(q) for n = 1, 2, 3 ...: the characteristic value of the odd Mathieu function se_n. */
export function mathieuB(n: number, q: number): number {
  const K = dim(q, n), r = Math.floor((n - 1) / 2), d: number[] = [], e: number[] = [];
  if (n % 2 === 1) { for (let i = 0; i < K; i++) d.push((2 * i + 1) ** 2 - (i === 0 ? q : 0)); }
  else for (let i = 0; i < K; i++) d.push(4 * (i + 1) ** 2);
  for (let i = 0; i < K - 1; i++) e.push(q);
  return kthEigen(d, e, r);
}
