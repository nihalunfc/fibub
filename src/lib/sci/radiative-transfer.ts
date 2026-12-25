// Radiative transfer in a plane-parallel atmosphere: exponential integrals, the formal solution of the transfer equation for any source function,
// the grey atmosphere (Eddington and the exact Hopf function from the Schwarzschild-Milne equation), limb darkening, isotropic scattering with
// a thermalisation parameter, escape probability, the Voigt profile (Faddeeva function), the Milne-Eddington line profile, equivalent width and the
// curve of growth. Plain TypeScript, no DOM. Optical depth tau is measured along the normal; mu = cos(angle to the normal).
import { faddeeva } from './pic-simulator.ts';

// ---------------------------------------------------------------- exponential integrals
/** E_n(x) for x >= 0 and n >= 1 (series for x <= 1, continued fraction above; recurrence for n > 1). */
export function expint(n: number, x: number): number {
  if (x < 0) return NaN;
  if (x === 0) return n === 1 ? Infinity : 1 / (n - 1);
  const e1 = (() => {
    if (x <= 1) { let s = -0.5772156649015329 - Math.log(x), term = 1; for (let k = 1; k < 60; k++) { term *= -x / k; const d = -term / k; s += d; if (Math.abs(d) < 1e-17 * Math.abs(s)) break; } return s; }
    // Lentz continued fraction for E1(x) = e^-x / (x + 1/(1 + 1/(x + 2/(1 + 2/(x + ...)))))
    let b = x + 1, c = 1e300, d = 1 / b, h = d;
    for (let i = 1; i < 500; i++) { const an = -i * i; b += 2; d = 1 / (an * d + b); c = b + an / c; const del = c * d; h *= del; if (Math.abs(del - 1) < 1e-16) break; }
    return h * Math.exp(-x);
  })();
  let e = e1; const ex = Math.exp(-x);
  for (let k = 1; k < n; k++) e = (ex - x * e) / k;
  return e;
}
const Gs = (u: number) => Math.sign(u) * (1 - expint(2, Math.abs(u))); // integral of E1(|u|) from 0 to u
const Hs = (u: number) => { const a = Math.abs(u); return 0.5 - a * expint(2, a) - expint(3, a); }; // integral of u E1(|u|) from 0 to u

// ---------------------------------------------------------------- linear algebra
export function solveLinear(A: number[][], b: number[]): number[] {
  const n = b.length, M = A.map((r, i) => [...r, b[i]]);
  for (let c = 0; c < n; c++) {
    let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
    [M[c], M[p]] = [M[p], M[c]];
    const d = M[c][c]; if (d === 0) throw new Error('singular');
    for (let r = c + 1; r < n; r++) { const f = M[r][c] / d; if (f) for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k]; }
  }
  const x = new Array(n).fill(0);
  for (let r = n - 1; r >= 0; r--) { let s = M[r][n]; for (let k = r + 1; k < n; k++) s -= M[r][k] * x[k]; x[r] = s / M[r][r]; }
  return x;
}

// ---------------------------------------------------------------- the lambda operator
/** An optical-depth grid: 0, then log spaced to tauMax. */
export function tauGrid(tauMax: number, n = 200, first = 1e-3): number[] {
  const t = [0]; for (let i = 0; i < n - 1; i++) t.push(first * Math.pow(tauMax / first, i / (n - 2)));
  return t;
}
/** Matrix L with J_i = sum_j L_ij S_j for a source function that is piecewise linear on the grid (J = mean intensity, J = 1/2 integral S E1(|t - tau|) dt). */
export function lambdaMatrix(t: number[]): number[][] {
  const N = t.length, L = Array.from({ length: N }, () => new Array(N).fill(0));
  for (let i = 0; i < N; i++) for (let j = 0; j + 1 < N; j++) {
    const h = t[j + 1] - t[j], u1 = t[j] - t[i], u2 = t[j + 1] - t[i];
    const I0 = Gs(u2) - Gs(u1), I1 = Hs(u2) - Hs(u1), up = (I1 + (t[i] - t[j]) * I0) / h;
    L[i][j + 1] += 0.5 * up; L[i][j] += 0.5 * (I0 - up);
  }
  return L;
}
// ---------------------------------------------------------------- grey atmosphere
const Q_INF = 0.7104461; // q(infinity) of the Hopf function
export const HOPF_Q0 = 1 / Math.sqrt(3);
export type Grey = { tau: number[]; S: number[]; q: number[] };
/** Exact grey atmosphere in radiative equilibrium: S(tau) = (3/4)(tau + q(tau)) in units of the net flux (F/pi = 1), from the Schwarzschild-Milne equation S = Lambda S. */
export function hopf(tauMax = 40, n = 220): Grey {
  const t = tauGrid(tauMax, n), N = t.length, L = lambdaMatrix(t), A: number[][] = [], b: number[] = [];
  for (let i = 0; i < N - 1; i++) { const r = new Array(N).fill(0); for (let j = 0; j < N; j++) r[j] = (i === j ? 1 : 0) - L[i][j]; A.push(r); b.push(0); }
  const last = new Array(N).fill(0); last[N - 1] = 1; A.push(last); b.push(0.75 * (t[N - 1] + Q_INF));
  // the tail beyond tauMax (S linear) contributes to J; move it to the right-hand side
  for (let i = 0; i < N - 1; i++) { const tl = tailLinear(t, i, 0.75, 0.75 * Q_INF); b[i] += tl; }
  const S = solveLinear(A, b);
  return { tau: t, S, q: S.map((s, i) => (4 / 3) * s - t[i]) };
}
/** J_i contribution from S = a tau + c for tau > tauMax (E1 kernel, closed form). */
function tailLinear(t: number[], i: number, a: number, c: number): number {
  const T = t[t.length - 1], u = T - t[i], I0 = 1 - Gs(u), I1 = 0.5 - Hs(u); // integral over u' > u of E1 and of u' E1
  // S(t) = a (tau_i + u') + c ; integral over u' from u to infinity
  return 0.5 * ((a * t[i] + c) * I0 + a * I1);
}
export const eddingtonS = (tau: number) => 0.75 * (tau + 2 / 3);
/** T/Teff for the grey atmosphere: (3/4 (tau + q))^(1/4) ... as T^4 = (3/4) Teff^4 (tau + q). */
export const greyT = (tau: number, q: number) => Math.pow(0.75 * (tau + q), 0.25);

// ---------------------------------------------------------------- formal solution
export type Source = { tau: number[]; S: number[] };
/** Emergent intensity I(0, mu) = int S(t) exp(-t/mu) dt/mu for a piecewise-linear S on the grid, with a linear tail beyond the last point (semi-infinite) or an incident intensity Ib at the bottom of a finite slab. */
export function emergent(src: Source, mu: number, o: { tail?: 'linear' | 'const' | 'none'; Ib?: number } = {}): number {
  const { tau: t, S } = src, N = t.length; let I = 0;
  for (let j = 0; j + 1 < N; j++) {
    const h = t[j + 1] - t[j], e0 = Math.exp(-t[j] / mu), e1 = Math.exp(-t[j + 1] / mu), s = (S[j + 1] - S[j]) / h;
    I += S[j] * (e0 - e1) + s * (-h * e1 + mu * (e0 - e1));
  }
  const eN = Math.exp(-t[N - 1] / mu), tail = o.tail ?? 'linear';
  if (tail === 'linear') { const s = (S[N - 1] - S[N - 2]) / (t[N - 1] - t[N - 2]); I += eN * (S[N - 1] + s * mu); }
  else if (tail === 'const') I += eN * S[N - 1];
  I += (o.Ib ?? 0) * eN;
  return I;
}
/** Limb darkening I(mu) / I(1) for a source tabulated on a grid. */
export function limbDarkening(src: Source, mus: number[], tail: 'linear' | 'const' = 'linear'): number[] {
  const i1 = emergent(src, 1, { tail }); return mus.map((m) => emergent(src, m, { tail }) / i1);
}
/** Least-squares linear limb-darkening coefficient u in I(mu)/I(1) = 1 - u (1 - mu). */
export function linearLimbU(mus: number[], ratio: number[]): number {
  let num = 0, den = 0; mus.forEach((m, i) => { const x = 1 - m; num += x * (1 - ratio[i]); den += x * x; }); return den ? num / den : NaN;
}
export const planck = (lambdaM: number, T: number) => { const h = 6.62607015e-34, c = 299792458, k = 1.380649e-23; const x = (h * c) / (lambdaM * k * T); return x > 700 ? 0 : (2 * h * c * c) / lambdaM ** 5 / Math.expm1(x); };

// ---------------------------------------------------------------- isotropic scattering
/** Source function S/B of a slab (the matrix solve loses accuracy as eps falls: about 0.5% at eps = 0.01, 2% at 1e-3, 6% at 1e-4; compare the two-stream curve for very small eps). Slab (thickness T, or semi-infinite when T is Infinity) with isotropic scattering: S = (1 - eps) J + eps B, B = 1. */
export function scatteringSource(eps: number, T: number, n = eps >= 0.02 ? 240 : eps >= 2e-3 ? 480 : 640): Source {
  const semi = !Number.isFinite(T), tmax = semi ? Math.min(30 / Math.sqrt(Math.max(eps, 1e-8)), 1e8) : T, t = tauGrid(Math.max(tmax, 1e-2), n), N = t.length, L = lambdaMatrix(t);
  const A: number[][] = [], b: number[] = [];
  for (let i = 0; i < N; i++) { const r = new Array(N).fill(0); for (let j = 0; j < N; j++) r[j] = (i === j ? 1 : 0) - (1 - eps) * L[i][j]; A.push(r); b.push(eps); }
  if (semi) for (let i = 0; i < N; i++) b[i] += (1 - eps) * 0.5 * (1 - Gs(t[N - 1] - t[i])) * 1; // constant tail S = 1 beyond the last point
  return { tau: t, S: solveLinear(A, b) };
}
/** Eddington (two-stream) solution for a semi-infinite scattering atmosphere: S = 1 - (1 - sqrt(eps)) exp(-sqrt(3 eps) tau). */
export const twoStreamS = (eps: number, tau: number) => 1 - (1 - Math.sqrt(eps)) * Math.exp(-Math.sqrt(3 * eps) * tau);
/** Mean escape probability of a photon emitted uniformly in a slab of optical thickness T (both faces open): (1 - 2 E3(T)) / (2 T). */
export const escapeSlab = (T: number) => (T < 1e-8 ? 1 : (1 - 2 * expint(3, T)) / (2 * T));
/** Uniform-slab source function of a two-level line with the escape-probability approximation: S = eps B / (eps + (1 - eps) P). */
export const escapeSource = (eps: number, P: number) => eps / (eps + (1 - eps) * P);

// ---------------------------------------------------------------- Voigt profile and lines
/** Voigt function H(a, v) = (a/pi) int exp(-y^2) / ((v - y)^2 + a^2) dy = Re w(v + i a). Integral over v is sqrt(pi). */
export function voigtH(a: number, v: number): number { return a === 0 ? Math.exp(-v * v) : faddeeva(v, a)[0]; }
/** Normalised line profile phi(a, v) = H / sqrt(pi) (integral 1 in Doppler units). */
export const phi = (a: number, v: number) => voigtH(a, v) / Math.sqrt(Math.PI);
/** Doppler width (m) of a line at lambda0 (m): (lambda0 / c) sqrt(2 k T / m + xi^2), mass in atomic mass units, microturbulence xi in m/s. */
export const dopplerWidth = (lambda0: number, T: number, A: number, xi = 0) => (lambda0 / 299792458) * Math.sqrt((2 * 1.380649e-23 * T) / (A * 1.66053906660e-27) + xi * xi);

/** Milne-Eddington: source function S = a0 + b0 tau_c, line to continuum opacity ratio eta(v) = eta0 phi(v). Emergent I(mu) = a0 + b0 mu / (1 + eta). */
export const meIntensity = (a0: number, b0: number, mu: number, eta: number) => a0 + (b0 * mu) / (1 + eta);
/** Disk-centre-averaged flux residual r = F / F_c = (a0 + 2 b0 / (3 (1 + eta))) / (a0 + 2 b0 / 3). */
export const meResidual = (beta: number, eta: number) => (1 + (2 * beta) / (3 * (1 + eta))) / (1 + (2 * beta) / 3); // beta = b0 / a0

/** Nodes and weights over v in [0, vmax] by v = s sinh(u): returns v_k, weight_k (Simpson in u), so that int f dv = sum w f(v). */
export function vGrid(vmax = 1e4, n = 1600): { v: number[]; w: number[] } {
  const s = 0.5, umax = Math.asinh(vmax / s), h = umax / n, v: number[] = [], w: number[] = [];
  for (let k = 0; k <= n; k++) { const u = k * h, c = k === 0 || k === n ? 1 : k % 2 ? 4 : 2; v.push(s * Math.sinh(u)); w.push((h / 3) * c * s * Math.cosh(u)); }
  return { v, w };
}
/** Equivalent width in Doppler widths, W = 2 int_0^inf (1 - r(v)) dv (both sides of the line centre), where r = F/F_c(v). `rfun(phi)` gives the residual for a profile value. */
export function equivalentWidth(a: number, rfun: (ph: number) => number, grid = vGrid()): number {
  let s = 0; for (let k = 0; k < grid.v.length; k++) s += grid.w[k] * (1 - rfun(phi(a, grid.v[k])));
  const vm = grid.v[grid.v.length - 1], ph = phi(a, vm); // far-wing tail: 1 - r is proportional to phi, which falls like a / (pi v^2)
  const tail = (1 - rfun(ph)) * vm; // integral of c/v^2 from vm to infinity is c vm^-1 ... = (1 - r(vm)) * vm
  return 2 * (s + tail);
}
/** Classical curve of growth for an absorbing slab: W = 2 int (1 - exp(-tau0 phi)) dv in Doppler widths. */
export const cogSlab = (a: number, tau0: number, grid?: { v: number[]; w: number[] }) => equivalentWidth(a, (p) => Math.exp(-tau0 * p), grid);
/** The same for the Milne-Eddington line with S = a0 (1 + beta tau): W in Doppler widths for line-centre ratio eta0. */
export const cogME = (a: number, eta0: number, beta: number, grid?: { v: number[]; w: number[] }) => equivalentWidth(a, (p) => meResidual(beta, eta0 * p), grid);
/** Regime asymptotes in Doppler widths: linear W = tau0, flat W = 2 sqrt(ln tau0) (tau0 well above 1), damping W = 2 sqrt(a tau0). */
export const cogLinear = (tau0: number) => tau0;
export const cogFlat = (tau0: number) => 2 * Math.sqrt(Math.log(tau0));
export const cogDamping = (a: number, tau0: number) => 2 * Math.sqrt(a * tau0);
/** Local logarithmic slope d ln W / d ln tau0 by central differences. */
export function cogSlope(f: (t: number) => number, t0: number) { const e = 1.02; return Math.log(f(t0 * e) / f(t0 / e)) / Math.log(e * e); }
export const logSpace = (a: number, b: number, n: number) => Array.from({ length: n }, (_, i) => a * Math.exp((Math.log(b / a) * i) / (n - 1)));
