// #T2213 Padé summation and continuation: pure maths, no DOM.
// Summing divergent or slowly converging series (partial sums with optimal truncation, direct Padé, Borel-Padé and
// Borel-Leroy-Padé), the quartic anharmonic oscillator perturbation series (Bender-Wu recursion) with an exact
// reference by diagonalisation, Thiele continued-fraction interpolation, and N-point Padé (Vidberg-Serene)
// analytic continuation of Matsubara data to real frequencies.
import { pade, evalPade, roots, PadeError, taylor, type Pade } from './pade-approximants.ts';
import { e1 } from './eng-welltest.ts';
import { lgamma } from './orthogonal-polynomials.ts';
import { symEig } from './anderson-localisation.ts';

export { PadeError, taylor };

// ---------------------------------------------------------------- series and references
/** Euler (Stieltjes) series sum (-1)^n n! x^n. */
export function eulerCoeffs(N: number): number[] { const c = [1]; for (let k = 1; k <= N; k++) c.push(-k * c[k - 1]); return c; }
/** Its Borel sum: integral_0^inf e^-t / (1 + x t) dt = e^(1/x) E1(1/x) / x for x > 0. */
export function eulerSum(x: number): number {
  if (x === 0) return 1;
  if (!(x > 0)) return NaN;
  const z = 1 / x;
  if (z > 600) { // asymptotic form to avoid overflow of e^z: e^z E1(z) ~ continued fraction
    let s = 0; for (let k = 40; k >= 1; k--) s = k / (1 + k / (z + s)); return z / (z + s);
  }
  return Math.exp(z) * e1(z) * z;
}

/** Rayleigh-Schrödinger series E0(g) = sum E_n g^n of H = p^2/2 + x^2/2 + g x^4, by the Bender-Wu recursion
 * (psi = e^(-x^2/2) sum g^n phi_n(x), phi_n even polynomials with phi_n(0) = 0 for n >= 1). Exact rationals in double. */
export function anharmonicCoeffs(N: number): number[] {
  const E = [0.5], phi: number[][] = [[1]]; // phi[n][j] = coefficient of x^(2j)
  for (let n = 1; n <= N; n++) {
    const deg = 2 * n, rhs = new Array(deg + 2).fill(0);
    // rhs = sum_{k=1}^{n-1} E_k phi_{n-k} - x^4 phi_{n-1}   (E_n phi_0 handled by the constant term)
    for (let k = 1; k < n; k++) phi[n - k].forEach((v, j) => (rhs[j] += E[k] * v));
    phi[n - 1].forEach((v, j) => (rhs[j + 2] -= v));
    const a = new Array(deg + 2).fill(0);
    for (let j = deg; j >= 1; j--) a[j] = (rhs[j] + (j + 1) * (2 * j + 1) * a[j + 1]) / (2 * j);
    E.push(-a[1] - rhs[0]);
    a.length = deg + 1; phi.push(a);
  }
  return E;
}

/** Exact ground-state energy of H = p^2/2 + x^2/2 + g x^4 by diagonalising in an even oscillator basis of frequency w. */
export function anharmonicExact(g: number, K = 120): number {
  if (g === 0) return 0.5;
  if (!(g > 0)) return NaN;
  const w = Math.max(1, Math.cbrt(6 * g)), n = 2 * K + 4;
  // x^2 = (2n+1 + a^2 + a+^2)/(2w); p^2 = w(2n+1 - a^2 - a+^2)/2, full basis 0..n-1 (banded)
  const x2 = (i: number, j: number) => (i === j ? (2 * i + 1) : j === i + 2 ? Math.sqrt((i + 1) * (i + 2)) : i === j + 2 ? Math.sqrt((j + 1) * (j + 2)) : 0) / (2 * w);
  const p2 = (i: number, j: number) => (i === j ? (2 * i + 1) : j === i + 2 || i === j + 2 ? -Math.sqrt((Math.min(i, j) + 1) * (Math.min(i, j) + 2)) : 0) * w / 2;
  const m = K, H = new Float64Array(m * m);
  for (let a = 0; a < m; a++) for (let b = a; b < m && b <= a + 2; b++) {
    const i = 2 * a, j = 2 * b;
    let x4 = 0; for (let k = Math.max(0, i - 2); k <= i + 2; k++) x4 += x2(i, k) * x2(k, j);
    const v = p2(i, j) / 2 + x2(i, j) / 2 + g * x4; H[a * m + b] = v; H[b * m + a] = v;
  }
  void n;
  const ev = symEig(H, m).values; let lo = Infinity; for (const v of ev) lo = Math.min(lo, v); return lo;
}

// ---------------------------------------------------------------- summation methods
export const partialSum = (c: number[], x: number, N: number) => { let s = 0, p = 1; for (let k = 0; k <= N && k < c.length; k++) { s += c[k] * p; p *= x; } return s; };
/** Optimal truncation: add the terms before the smallest non-zero term (k >= 1). n = number of terms added. */
export function optimalTruncation(c: number[], x: number): { value: number; n: number; smallest: number } {
  let best = Infinity, k0 = c.length, p = x;
  for (let k = 1; k < c.length; k++) { const t = Math.abs(c[k] * p); if (c[k] !== 0 && t < best) { best = t; k0 = k; } p *= x; }
  return { value: partialSum(c, x, k0 - 1), n: k0, smallest: best };
}
/** Near-diagonal split of an order N = L + M (M = ceil(N/2)). */
export const diag = (N: number) => ({ L: Math.floor(N / 2), M: Math.ceil(N / 2) });

/** Direct [L/M] Padé of the series at x. */
export function padeValue(c: number[], x: number, L: number, M: number): number { return evalPade(pade(c, L, M), x); }

/** Borel-Leroy transform coefficients c_k / Gamma(k + b + 1). */
export const borelCoeffs = (c: number[], b = 0) => c.map((v, k) => v / Math.exp(lgamma(k + b + 1)));

// adaptive Gauss-Kronrod (7-15)
const XK = [0.991455371120812639, 0.949107912342758525, 0.864864423359769073, 0.741531185599394440, 0.586087235467691130, 0.405845151377397167, 0.207784955007898468, 0];
const WK = [0.022935322010529225, 0.063092092629978553, 0.104790010322250184, 0.140653259715525919, 0.169004726639267903, 0.190350578064785410, 0.204432940075298892, 0.209482141084727828];
const WG = [0.129484966168869693, 0.279705391489276668, 0.381830050505118945, 0.417959183673469388];
function gk(f: (t: number) => number, a: number, b: number): [number, number] {
  const h = (b - a) / 2, m = (a + b) / 2; let k = WK[7] * f(m), g = WG[3] * f(m);
  for (let i = 0; i < 7; i++) { const s = f(m - h * XK[i]) + f(m + h * XK[i]); k += WK[i] * s; if (i % 2 === 1) g += WG[(i - 1) / 2] * s; }
  return [k * h, Math.abs((k - g) * h)];
}
export function integrate(f: (t: number) => number, a: number, b: number, tol = 1e-12, depth = 0): number {
  const [v, e] = gk(f, a, b);
  if (e <= tol * Math.max(1, Math.abs(v)) || depth > 30 || !Number.isFinite(v)) return v;
  const m = (a + b) / 2; return integrate(f, a, m, tol, depth + 1) + integrate(f, m, b, tol, depth + 1);
}

export type BorelResult = { value: number; pade: Pade; poles: [number, number][]; onAxis: boolean };
/** Borel(-Leroy)-Padé sum at x: integral_0^inf e^-s s^b B_b(x s) ds with B_b the [L/M] Padé of the Borel-Leroy transform. */
export function borelPade(c: number[], x: number, L: number, M: number, b = 0): BorelResult {
  if (!(b > -1)) throw new PadeError('The Borel-Leroy parameter b must be above -1.');
  const P = pade(borelCoeffs(c, b), L, M), poles = P.q.length > 1 ? roots(P.q) : [];
  // a pole of B(t) at t = x s on the positive integration path (s > 0) makes the Borel integral ill defined
  const onAxis = poles.some(([re, im]) => { const s = re / x; return x !== 0 && s > 0 && Math.abs(im / x) < 1e-6 * Math.max(1, Math.abs(s)); });
  const f = (s: number) => (s === 0 ? (b === 0 ? evalPade(P, 0) : 0) : Math.exp(-s + b * Math.log(s)) * evalPade(P, x * s));
  // split the half line so the adaptive rule sees the peak of e^-s s^b
  const cuts = [0, 0.5, 1, 2, 4, 8, 16, 32, 64, 128, 256, 400];
  let v = 0; for (let i = 0; i + 1 < cuts.length; i++) v += integrate(f, cuts[i], cuts[i + 1], 1e-13);
  return { value: v, pade: P, poles, onAxis };
}

// ---------------------------------------------------------------- Thiele interpolation
/** Inverse (reciprocal) differences: f(x) = a0 + (x - x0)/(a1 + (x - x1)/(a2 + ...)). */
export function thiele(xs: number[], ys: number[]): number[] {
  const n = xs.length; if (n < 1 || ys.length !== n) throw new PadeError('Give the same number of x and y values.');
  const rho: number[][] = [ys.slice()]; // rho[k][i] = inverse difference of order k at point i (i >= k)
  const a = [ys[0]];
  for (let k = 1; k < n; k++) {
    const r = new Array(n).fill(NaN);
    for (let i = k; i < n; i++) {
      const den = rho[k - 1][i] - rho[k - 1][k - 1];
      r[i] = (xs[i] - xs[k - 1]) / den;
    }
    rho.push(r); a.push(r[k]);
  }
  if (a.some((v) => !Number.isFinite(v))) throw new PadeError('Two inverse differences coincide (for example equal y values at the start), so the continued fraction breaks down. Reorder the points or drop a duplicate.');
  return a;
}
export function evalThiele(a: number[], xs: number[], x: number): number {
  let v = a[a.length - 1];
  for (let k = a.length - 2; k >= 0; k--) v = a[k] + (x - xs[k]) / v;
  return v;
}

// ---------------------------------------------------------------- complex helpers and N-point Padé
export type C = [number, number];
const cadd = (a: C, b: C): C => [a[0] + b[0], a[1] + b[1]];
const csub = (a: C, b: C): C => [a[0] - b[0], a[1] - b[1]];
const cmul = (a: C, b: C): C => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
const cdiv = (a: C, b: C): C => { const d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; };
const csqrt = (a: C): C => { const r = Math.hypot(a[0], a[1]); const re = Math.sqrt((r + a[0]) / 2), im = Math.sign(a[1] || 1) * Math.sqrt(Math.max(0, (r - a[0]) / 2)); return [re, im]; };

/** Vidberg-Serene continued-fraction coefficients a_p from values u_i at points z_i. */
export function nPointCoeffs(z: C[], u: C[]): C[] {
  const n = z.length; if (n < 2 || u.length !== n) throw new PadeError('Need at least two Matsubara points with a value each.');
  const g: C[][] = [u.slice()];
  for (let p = 1; p < n; p++) {
    const row: C[] = new Array(n);
    for (let i = p; i < n; i++) row[i] = cdiv(csub(g[p - 1][p - 1], g[p - 1][i]), cmul(csub(z[i], z[p - 1]), g[p - 1][i]));
    g.push(row);
  }
  return g.map((r, p) => r[p]);
}
/** Evaluate the N-point Padé continued fraction at complex z (forward recursion of A_n, B_n, rescaled). */
export function nPointEval(a: C[], zs: C[], z: C): C {
  let A0: C = [0, 0], A1: C = a[0], B0: C = [1, 0], B1: C = [1, 0];
  for (let n = 1; n < a.length; n++) {
    const f = cmul(csub(z, zs[n - 1]), a[n]);
    const A2 = cadd(A1, cmul(f, A0)), B2 = cadd(B1, cmul(f, B0));
    const s = Math.hypot(B2[0], B2[1]) || 1;
    A0 = [A1[0] / s, A1[1] / s]; B0 = [B1[0] / s, B1[1] / s]; A1 = [A2[0] / s, A2[1] / s]; B1 = [B2[0] / s, B2[1] / s];
  }
  return cdiv(A1, B1);
}

/** Model Green's functions: G(z) = sum w_k / (z - e_k), and the semicircle of half-width D (Bethe lattice). */
export const polesG = (z: C, poles: { e: number; w: number }[]): C => poles.reduce<C>((s, p) => cadd(s, cdiv([p.w, 0], csub(z, [p.e, 0]))), [0, 0]);
export function semicircleG(z: C, D: number): C {
  // G = 2 (z - sqrt(z^2 - D^2)) / D^2 with the branch that decays as 1/z (Im G < 0 for Im z > 0)
  let r = csqrt(csub(cmul(z, z), [D * D, 0]));
  if (r[0] * z[0] + r[1] * z[1] < 0) r = [-r[0], -r[1]];
  const g = csub(z, r); return [2 * g[0] / (D * D), 2 * g[1] / (D * D)];
}
export const matsubara = (n: number, beta: number) => (2 * n + 1) * Math.PI / beta;

/** Fermionic Matsubara data for a model, with optional relative Gaussian noise (seeded). */
export function modelMatsubara(kind: 'poles' | 'semicircle', beta: number, N: number, opts: { poles?: { e: number; w: number }[]; D?: number; noise?: number; seed?: number }): { z: C[]; u: C[] } {
  const z: C[] = [], u: C[] = []; let s = opts.seed ?? 11;
  const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const gauss = () => Math.sqrt(-2 * Math.log(rnd() || 1e-12)) * Math.cos(2 * Math.PI * rnd());
  for (let n = 0; n < N; n++) {
    const zz: C = [0, matsubara(n, beta)];
    let g = kind === 'semicircle' ? semicircleG(zz, opts.D ?? 1) : polesG(zz, opts.poles ?? []);
    if (opts.noise) { const m = Math.hypot(g[0], g[1]); g = [g[0] + opts.noise * m * gauss(), g[1] + opts.noise * m * gauss()]; }
    z.push(zz); u.push(g);
  }
  return { z, u };
}
/** Spectral function A(w) = -Im G(w + i eta) / pi from the continued fraction. */
export const spectral = (a: C[], zs: C[], w: number, eta: number) => -nPointEval(a, zs, [w, eta])[1] / Math.PI;
export const spectralExact = (kind: 'poles' | 'semicircle', w: number, eta: number, opts: { poles?: { e: number; w: number }[]; D?: number }) =>
  -(kind === 'semicircle' ? semicircleG([w, eta], opts.D ?? 1) : polesG([w, eta], opts.poles ?? []))[1] / Math.PI;
