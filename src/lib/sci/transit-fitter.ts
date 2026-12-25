// Transit fitter maths: Mandel & Agol (2002) quadratic limb-darkened transit model (exact analytic form,
// via Carlson elliptic integrals), Levenberg-Marquardt fitting, box least squares, an ensemble MCMC sampler
// (Goodman & Weare 2010), per-transit times and a TESS/Kepler light-curve FITS table reader. Plain TypeScript, no DOM.
import { parseHeader } from '../astro/fits.ts';
import { keplerE, trueFromE, eFromTrue } from './kepler-equation.ts';

// ---------- Carlson symmetric elliptic integrals ----------
export function rF(x: number, y: number, z: number): number {
  for (let i = 0; i < 60; i++) {
    const sx = Math.sqrt(x), sy = Math.sqrt(y), sz = Math.sqrt(z), l = sx * sy + sx * sz + sy * sz;
    x = 0.25 * (x + l); y = 0.25 * (y + l); z = 0.25 * (z + l);
    const a = (x + y + z) / 3;
    if (Math.max(Math.abs(a - x), Math.abs(a - y), Math.abs(a - z)) < 1e-4 * a) break;
  }
  const a = (x + y + z) / 3, dx = (a - x) / a, dy = (a - y) / a, dz = (a - z) / a;
  const e2 = dx * dy - dz * dz, e3 = dx * dy * dz;
  return (1 + (e2 / 24 - 0.1 - (3 * e3) / 44) * e2 + e3 / 14) / Math.sqrt(a);
}
export function rD(x: number, y: number, z: number): number {
  let sum = 0, fac = 1;
  for (let i = 0; i < 60; i++) {
    const sx = Math.sqrt(x), sy = Math.sqrt(y), sz = Math.sqrt(z), l = sx * (sy + sz) + sy * sz;
    sum += fac / (sz * (z + l)); fac *= 0.25;
    x = 0.25 * (x + l); y = 0.25 * (y + l); z = 0.25 * (z + l);
    const a = 0.2 * (x + y + 3 * z);
    if (Math.max(Math.abs(a - x), Math.abs(a - y), Math.abs(a - z)) < 1e-4 * a) break;
  }
  const a = 0.2 * (x + y + 3 * z), dx = (a - x) / a, dy = (a - y) / a, dz = (a - z) / a;
  const ea = dx * dy, eb = dz * dz, ec = ea - eb, ed = ea - 6 * eb, ee = ed + ec + ec;
  const c1 = 3 / 14, c2 = 1 / 6, c3 = 9 / 22, c4 = 3 / 26, c5 = 0.25 * c3, c6 = 1.5 * c4;
  return 3 * sum + (fac * (1 + ed * (-c1 + c5 * ed - c6 * dz * ee) + dz * (c2 * ee + dz * (-c3 * ec + dz * c4 * ea)))) / (a * Math.sqrt(a));
}
/** Carlson R_J for p > 0. */
export function rJ(x: number, y: number, z: number, p: number): number {
  let sum = 0, fac = 1;
  for (let i = 0; i < 60; i++) {
    const sx = Math.sqrt(x), sy = Math.sqrt(y), sz = Math.sqrt(z), l = sx * sy + sx * sz + sy * sz;
    const al = (p * (sx + sy + sz) + sx * sy * sz) ** 2, be = p * (p + l) ** 2;
    sum += fac * rF(al, be, be); fac *= 0.25;
    x = 0.25 * (x + l); y = 0.25 * (y + l); z = 0.25 * (z + l); p = 0.25 * (p + l);
    const a = 0.2 * (x + y + z + 2 * p);
    if (Math.max(Math.abs(a - x), Math.abs(a - y), Math.abs(a - z), Math.abs(a - p)) < 1e-4 * a) break;
  }
  const a = 0.2 * (x + y + z + 2 * p);
  const X = (a - x) / a, Y = (a - y) / a, Z = (a - z) / a, P = -(X + Y + Z) / 2;
  const E2 = X * Y + X * Z + Y * Z - 3 * P * P, E3 = X * Y * Z + 2 * E2 * P + 4 * P ** 3, E4 = (2 * X * Y * Z + E2 * P + 3 * P ** 3) * P, E5 = X * Y * Z * P * P;
  return 3 * sum + (fac * (1 - (3 * E2) / 14 + E3 / 6 + (9 * E2 * E2) / 88 - (3 * E4) / 22 - (9 * E2 * E3) / 52 + (3 * E5) / 26)) / (a * Math.sqrt(a));
}
/** Complete elliptic integral of the first kind K(k), modulus k. */
export const ellipK = (k: number) => rF(0, 1 - k * k, 1);
/** Complete elliptic integral of the second kind E(k). */
export const ellipE = (k: number) => rF(0, 1 - k * k, 1) - ((k * k) / 3) * rD(0, 1 - k * k, 1);
/** Complete elliptic integral of the third kind Π(n, k) for n < 1. */
export const ellipPi = (n: number, k: number) => rF(0, 1 - k * k, 1) + (n / 3) * rJ(0, 1 - k * k, 1, 1 - n);

// ---------- Mandel & Agol (2002) ----------
const acosc = (x: number) => Math.acos(Math.max(-1, Math.min(1, x)));

/** Fraction of a uniform stellar disk of unit radius hidden by a planet of radius p at separation z (stellar radii). */
export function occultUniform(z: number, p: number): number {
  z = Math.abs(z);
  if (!(p > 0) || z >= 1 + p) return 0;
  if (z <= p - 1) return 1;
  if (p < 1 && z <= 1 - p) return p * p;
  const k1 = acosc((1 - p * p + z * z) / (2 * z)), k0 = acosc((p * p + z * z - 1) / (2 * p * z));
  return (p * p * k0 + k1 - 0.5 * Math.sqrt(Math.max(4 * z * z - (1 + z * z - p * p) ** 2, 0))) / Math.PI;
}

/** M&A's λ_d (without the 2/3 Θ(p−z) step). */
function lambdaD(z: number, p: number): number {
  if (z >= 1 + p || z <= p - 1) return 0;
  // Move off the points where the closed forms are singular (z = p, z = |1-p|, z = 0 with p = 0.5 etc.).
  const eps = 1e-7;
  if (Math.abs(z - p) < eps) z = p + eps;
  if (Math.abs(z - Math.abs(1 - p)) < eps) z = Math.abs(1 - p) + eps;
  if (z < 1e-9) z = 1e-9;
  const a = (z - p) ** 2, b = (z + p) ** 2, q = p * p - z * z;
  if (Math.abs(1 - p) < z && z < 1 + p) {
    const k = Math.sqrt(Math.max(0, (1 - a) / (4 * p * z))), n = (a - 1) / a;
    return (((1 - b) * (2 * b + a - 3) - 3 * q * (b - 2)) * ellipK(k) + 4 * p * z * (z * z + 7 * p * p - 4) * ellipE(k) - ((3 * q) / a) * ellipPi(n, k)) / (9 * Math.PI * Math.sqrt(p * z));
  }
  const k = Math.sqrt(Math.max(0, (4 * z * p) / (1 - a))), n = (a - b) / a;
  return (2 / (9 * Math.PI * Math.sqrt(1 - a))) * ((1 - 5 * z * z + p * p + q * q) * ellipK(k) + (1 - a) * (z * z + 7 * p * p - 4) * ellipE(k) - ((3 * q) / a) * ellipPi(n, k));
}
/** M&A's η_d: the planet-covered integral of r² over the disk, divided by π. */
function etaD(z: number, p: number): number {
  if (z >= 1 + p) return 0;
  if (z <= p - 1) return 0.5;
  if (p < 1 && z <= 1 - p) return (p * p * (p * p + 2 * z * z)) / 2;
  const k1 = acosc((1 - p * p + z * z) / (2 * z)), k0 = acosc((p * p + z * z - 1) / (2 * p * z));
  const a = (z - p) ** 2, b = (z + p) ** 2;
  return (k1 + p * p * (p * p + 2 * z * z) * k0 - ((1 + 5 * p * p + z * z) / 4) * Math.sqrt(Math.max((1 - a) * (b - 1), 0))) / (2 * Math.PI);
}

/** Relative flux of a star with quadratic limb darkening I(μ) ∝ 1 − u1(1−μ) − u2(1−μ)², planet radius p, separation z. Exact analytic (Mandel & Agol 2002). */
export function occultQuad(z: number, p: number, u1: number, u2: number): number {
  z = Math.abs(z);
  if (!(p > 0) || z >= 1 + p) return 1;
  const c2 = u1 + 2 * u2, omega = 1 - u1 / 3 - u2 / 6;
  const le = occultUniform(z, p), ld = lambdaD(z, p) + (p > z ? 2 / 3 : 0), eta = etaD(z, p);
  return 1 - ((1 - c2) * le + c2 * ld + u2 * eta) / omega;
}

// ---------- orbit and light-curve model ----------
export const G_CGS = 6.6743e-8;
export const R_SUN_KM = 695700, R_EARTH_KM = 6378.137, R_JUP_KM = 71492;

/** e and w (the argument of periastron of the star's orbit, in degrees, as in Winn 2010) are optional; leaving them out gives a circular orbit. t0 is the mid-transit time. */
export type TransitParams = { t0: number; P: number; k: number; aR: number; b: number; u1: number; u2: number; f0: number; slope?: number; e?: number; w?: number };
export const qToU = (q1: number, q2: number): [number, number] => [2 * Math.sqrt(q1) * q2, Math.sqrt(q1) * (1 - 2 * q2)];
export function uToQ(u1: number, u2: number): [number, number] { const s = u1 + u2; return [s * s, s > 0 ? u1 / (2 * s) : 0.5]; }
export const aRFromDensity = (rho: number, P: number) => Math.cbrt((G_CGS * rho * (P * 86400) ** 2) / (3 * Math.PI));
export const densityFromAR = (aR: number, P: number) => (3 * Math.PI * aR ** 3) / (G_CGS * (P * 86400) ** 2);

/** Planet-star sky separation in stellar radii at time t (circular orbit); large when the planet is behind the star. */
export function separation(t: number, t0: number, P: number, aR: number, b: number): number {
  const ph = (2 * Math.PI * (t - t0)) / P, cosi = b / aR;
  const s = Math.sin(ph), c = Math.cos(ph);
  if (c < 0) return 1e3;
  return aR * Math.sqrt(s * s + cosi * cosi * c * c);
}
/** Inclination (radians) from b for an orbit with eccentricity e and argument of periastron w (radians): b = (a/R*) cos i (1 - e^2) / (1 + e sin w) (Winn 2010, eq. 7). */
export const incFromB = (b: number, aR: number, e = 0, w = Math.PI / 2) => Math.acos(Math.min(1, (b * (1 + e * Math.sin(w))) / (aR * (1 - e * e))));
/** Sky separation in stellar radii on an eccentric orbit (Winn 2010, eqs. 2-4 and 7). t0 is the time of conjunction (mid-transit), w the argument of periastron in degrees. */
export function separationEcc(t: number, t0: number, P: number, aR: number, b: number, e: number, wDeg: number): number {
  const w = (wDeg * Math.PI) / 180, inc = incFromB(b, aR, e, w);
  const fc = Math.PI / 2 - w, Ec = eFromTrue(fc, e), Mc = Ec - e * Math.sin(Ec);
  const E = keplerE(Mc + (2 * Math.PI * (t - t0)) / P, e), f = trueFromE(E, e);
  const r = (aR * (1 - e * e)) / (1 + e * Math.cos(f)), u = Math.sin(w + f);
  if (u < 0) return 1e3; // planet behind the star
  return r * Math.sqrt(1 - u * u * Math.sin(inc) ** 2);
}
/** Model flux with supersampling over an exposure of `exp` days (nss sub-samples). */
export function transitFlux(t: number, p: TransitParams, exp = 0, nss = 1): number {
  let f = 0;
  const n = exp > 0 ? Math.max(1, nss) : 1;
  for (let j = 0; j < n; j++) {
    const tt = n > 1 ? t + exp * ((j + 0.5) / n - 0.5) : t;
    const z = p.e && p.e > 0 ? separationEcc(tt, p.t0, p.P, p.aR, p.b, p.e, p.w ?? 90) : separation(tt, p.t0, p.P, p.aR, p.b);
    f += z < 1 + p.k ? occultQuad(z, p.k, p.u1, p.u2) : 1;
  }
  return (f / n) * (p.f0 + (p.slope ?? 0) * (t - p.t0));
}
export function transitCurve(t: ArrayLike<number>, p: TransitParams, exp = 0, nss = 1): Float64Array {
  const out = new Float64Array(t.length);
  for (let i = 0; i < t.length; i++) out[i] = transitFlux(t[i], p, exp, nss);
  return out;
}

export type Derived = { depth: number; T14: number; T23: number; inc: number; rho: number; k: number; e: number; w: number };
/** T14 and T23 (Seager & Mallen-Ornelas 2003 / Winn 2010 eqs. 14-16) in days; NaN when the planet only grazes (T23).
 * For an eccentric orbit pass e and w (degrees): the circular result is scaled by sqrt(1 - e^2) / (1 + e sin w), and b is the usual (a cos i / R*) (1 - e^2)/(1 + e sin w). */
export function durations(P: number, k: number, aR: number, b: number, e = 0, wDeg = 90): { T14: number; T23: number } {
  const w = (wDeg * Math.PI) / 180, sini = Math.sin(incFromB(b, aR, e, w));
  const fac = Math.sqrt(1 - e * e) / (1 + e * Math.sin(w));
  const x14 = (1 + k) ** 2 - b * b, x23 = (1 - k) ** 2 - b * b;
  const T14 = x14 > 0 ? ((P * fac) / Math.PI) * Math.asin(Math.min(1, Math.sqrt(x14) / (aR * sini))) : NaN;
  const T23 = x23 > 0 ? ((P * fac) / Math.PI) * Math.asin(Math.min(1, Math.sqrt(x23) / (aR * sini))) : NaN;
  return { T14, T23 };
}
export function derive(p: TransitParams): Derived {
  const e = p.e ?? 0, w = p.w ?? 90;
  const { T14, T23 } = durations(p.P, p.k, p.aR, p.b, e, w);
  // Depth at mid-transit: the sky separation at conjunction is b (on any orbit).
  return { depth: 1 - occultQuad(p.b, p.k, p.u1, p.u2), T14, T23, inc: (incFromB(p.b, p.aR, e, (w * Math.PI) / 180) * 180) / Math.PI, rho: densityFromAR(p.aR, p.P), k: p.k, e, w };
}
/** Eccentricity and argument of periastron (degrees, 0 to 360) from sqrt(e) cos w and sqrt(e) sin w. */
export function eccFromSqrt(secw: number, sesw: number): { e: number; w: number } {
  const e = secw * secw + sesw * sesw;
  return { e, w: e > 0 ? (((Math.atan2(sesw, secw) * 180) / Math.PI) + 360) % 360 : 90 };
}

// ---------- random numbers ----------
export function rng(seed: number) {
  let s = seed >>> 0;
  const u = () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  let spare: number | null = null;
  const n = () => { if (spare !== null) { const v = spare; spare = null; return v; } let a = 0, b = 0; while (a === 0) a = u(); b = u(); const r = Math.sqrt(-2 * Math.log(a)); spare = r * Math.sin(2 * Math.PI * b); return r * Math.cos(2 * Math.PI * b); };
  return { u, n };
}

// ---------- fitting ----------
/** secw and sesw are sqrt(e) cos(w) and sqrt(e) sin(w) (Eastman et al. 2013): they keep e between 0 and 1 and are well behaved near e = 0. */
export type ParamName = 't0' | 'P' | 'k' | 'aR' | 'rho' | 'b' | 'q1' | 'q2' | 'f0' | 'slope' | 'secw' | 'sesw';
export const PARAM_ORDER: ParamName[] = ['t0', 'P', 'k', 'aR', 'rho', 'b', 'q1', 'q2', 'f0', 'slope', 'secw', 'sesw'];
export type FitState = Record<ParamName, number>;
const BOUNDS: Record<ParamName, [number, number]> = { t0: [-Infinity, Infinity], P: [0.05, 1e4], k: [1e-4, 0.5], aR: [1.2, 500], rho: [0.01, 500], b: [0, 1.5], q1: [1e-4, 1], q2: [1e-4, 1], f0: [0.5, 2], slope: [-1, 1], secw: [-0.95, 0.95], sesw: [-0.95, 0.95] };
const STEP: Record<ParamName, number> = { t0: 2e-4, P: 2e-5, k: 2e-4, aR: 2e-3, rho: 2e-3, b: 2e-3, q1: 2e-3, q2: 2e-3, f0: 1e-6, slope: 1e-6, secw: 2e-3, sesw: 2e-3 };
export function stateToParams(s: FitState, useRho: boolean): TransitParams {
  const [u1, u2] = qToU(s.q1, s.q2);
  const { e, w } = eccFromSqrt(s.secw ?? 0, s.sesw ?? 0);
  return { t0: s.t0, P: s.P, k: s.k, aR: useRho ? aRFromDensity(s.rho, s.P) : s.aR, b: s.b, u1, u2, f0: s.f0, slope: s.slope, ...(e > 0 ? { e: Math.min(e, 0.98), w } : {}) };
}
export type Data = { t: ArrayLike<number>; y: ArrayLike<number>; e: ArrayLike<number> };
export type FitOptions = { free: ParamName[]; useRho?: boolean; exp?: number; nss?: number; maxIter?: number; bounds?: Partial<Record<ParamName, [number, number]>> };
export type FitResult = { state: FitState; err: Partial<Record<ParamName, number>>; chi2: number; dof: number; iterations: number; converged: boolean; names: ParamName[]; cov: number[][]; resid: Float64Array };

function solveSym(A: number[][], bvec: number[]): number[] | null {
  const n = bvec.length, M = A.map((r, i) => [...r, bvec[i]]);
  for (let c = 0; c < n; c++) {
    let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
    if (Math.abs(M[p][c]) < 1e-300) return null;
    [M[c], M[p]] = [M[p], M[c]];
    for (let r = 0; r < n; r++) if (r !== c) { const f = M[r][c] / M[c][c]; if (f) for (let j = c; j <= n; j++) M[r][j] -= f * M[c][j]; }
  }
  return M.map((r, i) => r[n] / r[i]);
}
export function invert(A: number[][]): number[][] | null {
  const n = A.length, cols: number[][] = [];
  for (let j = 0; j < n; j++) { const e = Array(n).fill(0); e[j] = 1; const s = solveSym(A, e); if (!s) return null; cols.push(s); }
  return A.map((_, i) => cols.map((c) => c[i]));
}

export function modelFromState(s: FitState, o: FitOptions, t: ArrayLike<number>): Float64Array {
  return transitCurve(t, stateToParams(s, !!o.useRho), o.exp ?? 0, o.nss ?? 1);
}
export function chiSquare(s: FitState, d: Data, o: FitOptions): number {
  const m = modelFromState(s, o, d.t); let c = 0;
  for (let i = 0; i < m.length; i++) { const r = (d.y[i] - m[i]) / d.e[i]; c += r * r; }
  return c;
}
function clampParam(name: ParamName, v: number, o: FitOptions) { const [lo, hi] = o.bounds?.[name] ?? BOUNDS[name]; return Math.min(hi, Math.max(lo, v)); }

/** Levenberg-Marquardt fit of the transit model. */
export function fitTransit(d: Data, start: FitState, o: FitOptions): FitResult {
  const names = o.free.filter((n) => PARAM_ORDER.includes(n));
  const n = d.t.length, np = names.length;
  let s: FitState = { secw: 0, sesw: 0, ...start };
  const resid = (st: FitState) => { const m = modelFromState(st, o, d.t), r = new Float64Array(n); for (let i = 0; i < n; i++) r[i] = (d.y[i] - m[i]) / d.e[i]; return r; };
  let r = resid(s), chi = r.reduce((a, v) => a + v * v, 0), lambda = 1e-3, it = 0, converged = false;
  const maxIter = o.maxIter ?? 80;
  let J: Float64Array[] = [];
  const jac = (st: FitState, r0: Float64Array) => names.map((nm) => {
    const h = STEP[nm] * (nm === 't0' || nm === 'P' ? 1 : Math.max(1, Math.abs(st[nm]) * 0)), s2 = { ...st, [nm]: st[nm] + h };
    const r1 = resid(s2), col = new Float64Array(n);
    for (let i = 0; i < n; i++) col[i] = (r0[i] - r1[i]) / h; // d(model)/dp, weighted
    return col;
  });
  let A: number[][] = [], g: number[] = [];
  const build = () => {
    J = jac(s, r);
    A = names.map((_, i) => names.map((__, j) => { let a = 0; for (let m = 0; m < n; m++) a += J[i][m] * J[j][m]; return a; }));
    g = names.map((_, i) => { let a = 0; for (let m = 0; m < n; m++) a += J[i][m] * r[m]; return a; });
  };
  if (np) build();
  for (; it < maxIter && np; it++) {
    const Ad = A.map((row, i) => row.map((v, j) => (i === j ? v * (1 + lambda) + 1e-12 : v)));
    const dp = solveSym(Ad, g);
    if (!dp) { lambda *= 10; if (lambda > 1e12) break; continue; }
    const s2: FitState = { ...s };
    names.forEach((nm, i) => { s2[nm] = clampParam(nm, s[nm] + dp[i], o); });
    const r2 = resid(s2), chi2 = r2.reduce((a, v) => a + v * v, 0);
    if (chi2 < chi) {
      const gain = chi - chi2;
      s = s2; r = r2; chi = chi2; lambda = Math.max(lambda / 5, 1e-9); build();
      if (gain < 1e-6 * Math.max(1, chi) && gain >= 0) { converged = true; it++; break; }
    } else { lambda *= 8; if (lambda > 1e12) { converged = true; break; } }
  }
  if (!np) converged = true;
  const dof = Math.max(1, n - np);
  let cov: number[][] = [];
  const err: Partial<Record<ParamName, number>> = {};
  if (np) {
    build();
    const inv = invert(A);
    if (inv) { cov = inv; names.forEach((nm, i) => { err[nm] = Math.sqrt(Math.max(inv[i][i], 0)); }); }
  }
  return { state: s, err, chi2: chi, dof, iterations: it, converged, names, cov, resid: r };
}

/** Fit from several starting impact parameters and keep the best (b and a/R* are strongly correlated). */
export function fitTransitRobust(d: Data, start: FitState, o: FitOptions, bStarts = [0.1, 0.5, 0.8]): FitResult {
  let best: FitResult | null = null;
  const tries = o.free.includes('b') ? bStarts : [start.b];
  for (const b0 of tries) {
    const r = fitTransit(d, { ...start, b: b0 }, o);
    if (!best || r.chi2 < best.chi2) best = r;
  }
  return best!;
}

// ---------- box least squares ----------
export type BlsResult = { periods: Float64Array; power: Float64Array; best: { P: number; t0: number; duration: number; depth: number; snr: number; sde: number; power: number } };
/** Box least squares (Kovács et al. 2002) on a frequency grid. Power is the χ² improvement of a box dip over a flat line. */
export function bls(t: ArrayLike<number>, y: ArrayLike<number>, e: ArrayLike<number> | null, pmin: number, pmax: number, opts: { maxDutyCycle?: number; oversample?: number; maxPeriods?: number } = {}): BlsResult {
  const N0 = t.length;
  let tt = Array.from(t as ArrayLike<number>), yy = Array.from(y as ArrayLike<number>), ww = Array.from({ length: N0 }, (_, i) => (e ? 1 / (e[i] * e[i]) : 1));
  // Pre-bin very long series to keep the search fast.
  if (N0 > 25000) {
    const span = tt[N0 - 1] - tt[0], dt = Math.max(span / 20000, 0), nb = Math.ceil(span / dt) + 1;
    const sw = new Float64Array(nb), swt = new Float64Array(nb), swy = new Float64Array(nb);
    for (let i = 0; i < N0; i++) { const j = Math.floor((tt[i] - tt[0]) / dt); sw[j] += ww[i]; swt[j] += ww[i] * tt[i]; swy[j] += ww[i] * yy[i]; }
    tt = []; yy = []; ww = [];
    for (let j = 0; j < nb; j++) if (sw[j] > 0) { tt.push(swt[j] / sw[j]); yy.push(swy[j] / sw[j]); ww.push(sw[j]); }
  }
  const N = tt.length, t0 = Math.min(...tt), span = Math.max(...tt) - t0;
  let W = 0, mean = 0; for (let i = 0; i < N; i++) { W += ww[i]; mean += ww[i] * yy[i]; } mean /= W;
  const ym = yy.map((v) => v - mean);
  const duty = opts.maxDutyCycle ?? 0.12, os = opts.oversample ?? 3;
  const dmin = Math.max(0.01 * pmin, 0.02);
  // Frequency step so the phase drift across the baseline stays under a fraction of the shortest duration.
  const fmin = 1 / pmax, fmax = 1 / pmin, df = (dmin / (span * span)) / os;
  let nf = Math.ceil((fmax - fmin) / df) + 1; const cap = opts.maxPeriods ?? 40000;
  let step = df; if (nf > cap) { nf = cap; step = (fmax - fmin) / (cap - 1); }
  const periods = new Float64Array(nf), power = new Float64Array(nf);
  let bestPow = -1, bP = 0, bT = 0, bD = 0, bDepth = 0;
  for (let fi = 0; fi < nf; fi++) {
    const P = 1 / (fmin + fi * step); periods[nf - 1 - fi] = P;
    const nb = Math.max(24, Math.min(300, Math.round(P / (dmin / 2.5))));
    const sw = new Float64Array(nb), swy = new Float64Array(nb);
    for (let i = 0; i < N; i++) { let ph = ((tt[i] - t0) / P) % 1; if (ph < 0) ph += 1; const j = Math.min(nb - 1, Math.floor(ph * nb)); sw[j] += ww[i]; swy[j] += ww[i] * ym[i]; }
    const maxL = Math.max(1, Math.min(nb - 1, Math.floor(duty * nb))), minL = Math.max(1, Math.floor((dmin / P) * nb));
    let pk = 0, pkI = 0, pkL = 0, pkS = 0;
    for (let i = 0; i < nb; i++) {
      let r = 0, s = 0;
      for (let L = 1; L <= maxL; L++) {
        const j = (i + L - 1) % nb; r += sw[j]; s += swy[j];
        if (L < minL || s >= 0 || r <= 0 || W - r <= 0) continue;
        const pw = (s * s * W) / (r * (W - r));
        if (pw > pk) { pk = pw; pkI = i; pkL = L; pkS = s / r; }
      }
    }
    power[nf - 1 - fi] = pk;
    if (pk > bestPow) { bestPow = pk; bP = P; bD = (pkL / nb) * P; bT = t0 + ((pkI + pkL / 2) / nb) * P; bDepth = -pkS; }
  }
  let m = 0, v = 0; for (let i = 0; i < nf; i++) m += power[i]; m /= nf; for (let i = 0; i < nf; i++) v += (power[i] - m) ** 2; v = Math.sqrt(v / nf);
  const sde = v > 0 ? (bestPow - m) / v : 0;
  // Move the reference epoch to the first transit after the start of the data.
  while (bT - bP >= t0 - 0.5 * bD) bT -= bP;
  return { periods, power, best: { P: bP, t0: bT, duration: bD, depth: bDepth, snr: Math.sqrt(bestPow), sde, power: bestPow } };
}

// ---------- ensemble sampler (Goodman & Weare 2010 stretch move) ----------
export type Sampler = { ndim: number; nw: number; pos: number[][]; lp: number[]; chain: number[][][]; accepted: number; tried: number };
export function samplerInit(logp: (x: number[]) => number, center: number[], scale: number[], nw: number, rand: { u: () => number; n: () => number }): Sampler {
  const pos: number[][] = [], lp: number[] = [];
  for (let w = 0; w < nw; w++) {
    let x: number[], l = -Infinity, tries = 0;
    do { x = center.map((c, i) => c + 0.5 * scale[i] * rand.n()); l = logp(x); tries++; } while (!Number.isFinite(l) && tries < 200);
    pos.push(x); lp.push(l);
  }
  return { ndim: center.length, nw, pos, lp, chain: [], accepted: 0, tried: 0 };
}
/** One sweep of the ensemble (two half-ensembles updated in turn). Appends the new positions to the chain. */
export function samplerStep(S: Sampler, logp: (x: number[]) => number, rand: { u: () => number; n: () => number }, a = 2) {
  const half = S.nw >> 1;
  for (const [lo, hi, olo, ohi] of [[0, half, half, S.nw], [half, S.nw, 0, half]] as const) {
    for (let k = lo; k < hi; k++) {
      const j = olo + Math.floor(rand.u() * (ohi - olo)), z = ((a - 1) * rand.u() + 1) ** 2 / a;
      const y = S.pos[k].map((v, i) => S.pos[j][i] + z * (v - S.pos[j][i]));
      const l = logp(y); S.tried++;
      if (Number.isFinite(l) && Math.log(rand.u()) < (S.ndim - 1) * Math.log(z) + l - S.lp[k]) { S.pos[k] = y; S.lp[k] = l; S.accepted++; }
    }
  }
  S.chain.push(S.pos.map((p) => p.slice()));
}
export function quantiles(v: number[], qs: number[]): number[] {
  const s = [...v].sort((a, b) => a - b);
  return qs.map((q) => { const x = q * (s.length - 1), i = Math.floor(x), f = x - i; return s[i] + (s[Math.min(i + 1, s.length - 1)] - s[i]) * f; });
}

// ---------- per-transit times (TTV) ----------
export type TransitTime = { epoch: number; tc: number; err: number; n: number };
/** Fit each transit's mid-time with the shape fixed (and a free local baseline). */
export function transitTimes(d: Data, p: TransitParams, exp = 0, nss = 1): TransitTime[] {
  const out: TransitTime[] = [], dur = durations(p.P, p.k, p.aR, p.b).T14 || 0.1;
  const tMin = d.t[0], tMax = d.t[d.t.length - 1];
  const e0 = Math.ceil((tMin - p.t0) / p.P - 0.5), e1 = Math.floor((tMax - p.t0) / p.P + 0.5);
  for (let ep = e0; ep <= e1; ep++) {
    const c = p.t0 + ep * p.P, idx: number[] = [];
    for (let i = 0; i < d.t.length; i++) if (Math.abs(d.t[i] - c) < 1.5 * dur) idx.push(i);
    const inT = idx.filter((i) => Math.abs(d.t[i] - c) < dur / 2).length, before = idx.filter((i) => d.t[i] < c - dur / 2).length, after = idx.filter((i) => d.t[i] > c + dur / 2).length;
    if (inT < 5 || before < 3 || after < 3) continue;
    const sub: Data = { t: idx.map((i) => d.t[i]), y: idx.map((i) => d.y[i]), e: idx.map((i) => d.e[i]) };
    const st: FitState = { t0: c, P: p.P, k: p.k, aR: p.aR, rho: 1, b: p.b, q1: 0.3, q2: 0.3, f0: p.f0, slope: 0 };
    const [q1, q2] = uToQ(p.u1, p.u2); st.q1 = q1; st.q2 = q2;
    const r = fitTransit(sub, st, { free: ['t0', 'f0'], exp, nss, maxIter: 40, bounds: { t0: [c - dur, c + dur] } });
    out.push({ epoch: ep, tc: r.state.t0, err: (r.err.t0 ?? 0) * Math.sqrt(Math.max(1, r.chi2 / r.dof)), n: idx.length });
  }
  return out;
}
/** Weighted straight-line fit tc = T0 + P·epoch with O−C residuals. */
export function linearEphemeris(tt: TransitTime[]) {
  if (tt.length < 2) return null;
  let S = 0, Sx = 0, Sy = 0, Sxx = 0, Sxy = 0;
  for (const r of tt) { const w = 1 / Math.max(r.err, 1e-9) ** 2; S += w; Sx += w * r.epoch; Sy += w * r.tc; Sxx += w * r.epoch ** 2; Sxy += w * r.epoch * r.tc; }
  const D = S * Sxx - Sx * Sx, P = (S * Sxy - Sx * Sy) / D, T0 = (Sxx * Sy - Sx * Sxy) / D;
  return { T0, P, T0err: Math.sqrt(Sxx / D), Perr: Math.sqrt(S / D), oc: tt.map((r) => r.tc - (T0 + P * r.epoch)) };
}

// ---------- synthetic demo ----------
export function demoLightCurve(seed = 7): { t: number[]; y: number[]; e: number[]; truth: TransitParams & { q1: number; q2: number } } {
  const R = rng(seed), [q1, q2] = [0.36, 0.3], [u1, u2] = qToU(q1, q2);
  const truth = { t0: 1.35, P: 3.42, k: 0.085, aR: 9.2, b: 0.35, u1, u2, f0: 1, q1, q2 };
  const t: number[] = [], y: number[] = [], e: number[] = [], sig = 4.5e-4, dt = 10 / 1440;
  for (let x = 0; x < 20; x += dt) t.push(+x.toFixed(6));
  const m = transitCurve(t, truth, dt, 5);
  for (let i = 0; i < t.length; i++) { y.push(+(m[i] + sig * R.n()).toFixed(6)); e.push(sig); }
  return { t, y, e, truth };
}

// ---------- reading light curves ----------
export type LightCurve = { t: number[]; y: number[]; e: number[]; label: string; notes: string[] };
/** Time, flux, error from pasted columns (rows of numbers; uncertainty column optional). */
export function lightCurveFromColumns(cols: number[][], ix: number, iy: number, ie: number): LightCurve | string {
  const n = cols[ix]?.length ?? 0, t: number[] = [], y: number[] = [], e: number[] = [];
  for (let r = 0; r < n; r++) {
    const a = cols[ix][r], b = cols[iy][r], c = ie >= 0 ? cols[ie][r] : NaN;
    if (!Number.isFinite(a) || !Number.isFinite(b)) continue;
    if (ie >= 0 && !(c > 0)) continue;
    t.push(a); y.push(b); e.push(ie >= 0 ? c : NaN);
  }
  if (t.length < 10) return 'Need at least 10 rows with a time and a flux.';
  const idx = t.map((_, i) => i).sort((a, b) => t[a] - t[b]);
  const o: LightCurve = { t: idx.map((i) => t[i]), y: idx.map((i) => y[i]), e: idx.map((i) => e[i]), label: 'pasted data', notes: [] };
  return o;
}
/** Normalise to a median of 1 and fill missing errors with the robust point-to-point scatter. */
export function normalise(lc: LightCurve): LightCurve {
  const med = (a: number[]) => { const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
  const m = med(lc.y); const notes = [...lc.notes];
  if (!(m > 0)) return lc;
  const y = lc.y.map((v) => v / m);
  let e = lc.e.map((v) => v / m);
  if (e.some((v) => !Number.isFinite(v))) {
    const d = y.slice(1).map((v, i) => Math.abs(v - y[i])), s = med(d) / 0.6745 / Math.SQRT2;
    e = e.map((v) => (Number.isFinite(v) ? v : s)); notes.push(`No uncertainties given: using the point-to-point scatter, ${(s * 1e6).toFixed(0)} ppm.`);
  }
  return { ...lc, y, e, notes };
}

/** Read the LIGHTCURVE binary table of a TESS or Kepler light-curve FITS file (TIME, PDCSAP_FLUX or SAP_FLUX, errors, QUALITY). */
export function readLightCurveFits(buf: Uint8Array): LightCurve {
  const BLOCK = 2880;
  let off = 0, primary = null as ReturnType<typeof parseHeader>;
  while (off < buf.length) {
    const h = parseHeader(buf, off);
    if (!h) break;
    const naxis = h.num('NAXIS') ?? 0, dims = Array.from({ length: naxis }, (_, i) => h.num(`NAXIS${i + 1}`) ?? 0);
    const dataBytes = naxis ? (Math.abs(h.num('BITPIX') ?? 8) / 8) * ((h.num('GCOUNT') ?? 1) * ((h.num('PCOUNT') ?? 0) + dims.reduce((a, b) => a * b, 1))) : 0;
    const start = off + h.bytes;
    if (!primary) primary = h;
    if (h.get('XTENSION') === 'BINTABLE') {
      const nrows = dims[1], rowLen = dims[0], nf = h.num('TFIELDS') ?? 0;
      const cols: { name: string; form: string; rep: number; off: number; scale: number; zero: number }[] = [];
      let o = 0;
      for (let i = 1; i <= nf; i++) {
        const form = h.get(`TFORM${i}`) ?? '', m = form.match(/^(\d*)([A-Z])/);
        if (!m) continue;
        const rep = m[1] === '' ? 1 : +m[1], size: Record<string, number> = { L: 1, X: 1, B: 1, I: 2, J: 4, K: 8, A: 1, E: 4, D: 8, C: 8, M: 16, P: 8, Q: 16 };
        cols.push({ name: (h.get(`TTYPE${i}`) ?? '').toUpperCase(), form: m[2], rep, off: o, scale: h.num(`TSCAL${i}`) ?? 1, zero: h.num(`TZERO${i}`) ?? 0 });
        o += rep * (size[m[2]] ?? 1);
      }
      const find = (...n: string[]) => { for (const x of n) { const c = cols.find((k) => k.name === x); if (c) return c; } return undefined; };
      const ct = find('TIME', 'BJD', 'BTJD'), cf = find('PDCSAP_FLUX', 'SAP_FLUX', 'FLUX', 'PDCFLUX', 'FLUX_1');
      if (ct && cf) {
        const ce = find(cf.name + '_ERR', 'PDCSAP_FLUX_ERR', 'SAP_FLUX_ERR', 'FLUX_ERR', 'ERROR'), cq = find('QUALITY', 'SAP_QUALITY');
        const dv = new DataView(buf.buffer, buf.byteOffset + start);
        const get = (c: { form: string; off: number; scale: number; zero: number }, r: number) => {
          const p = r * rowLen + c.off; let v: number;
          switch (c.form) { case 'D': v = dv.getFloat64(p); break; case 'E': v = dv.getFloat32(p); break; case 'J': v = dv.getInt32(p); break; case 'I': v = dv.getInt16(p); break; case 'K': v = Number(dv.getBigInt64(p)); break; case 'B': v = dv.getUint8(p); break; default: v = NaN; }
          return v * c.scale + c.zero;
        };
        const t: number[] = [], y: number[] = [], e: number[] = []; let bad = 0;
        for (let r = 0; r < nrows; r++) {
          const tv = get(ct, r), fv = get(cf, r), ev = ce ? get(ce, r) : NaN, qv = cq ? get(cq, r) : 0;
          if (!Number.isFinite(tv) || !Number.isFinite(fv) || (cq && qv !== 0)) { bad++; continue; }
          t.push(tv); y.push(fv); e.push(Number.isFinite(ev) && ev > 0 ? ev : NaN);
        }
        const obj = primary.get('OBJECT') ?? h.get('OBJECT') ?? '', tic = h.get('TICID') ?? primary.get('TICID') ?? h.get('KEPLERID') ?? '';
        const notes = [`Read ${t.length} good rows of ${nrows} from the ${cf.name} column${bad ? ` (${bad} flagged or empty rows dropped)` : ''}. Times are ${h.get('TIMEREF') ?? 'BJD'}-based days${h.get('BJDREFI') ? ` minus ${h.get('BJDREFI')}${h.get('BJDREFF') ? '' : ''}` : ''}.`];
        const tcols = cols.find((k) => k.name === 'TIME');
        void tcols;
        return { t, y, e, label: `${obj} ${tic}`.trim() || 'FITS light curve', notes };
      }
    }
    off = start + Math.ceil(dataBytes / BLOCK) * BLOCK;
  }
  throw new Error('No light-curve table with TIME and a FLUX column was found in this FITS file (TESS and Kepler light-curve files have one).');
}

export const paramBounds = (n: ParamName, o?: FitOptions): [number, number] => o?.bounds?.[n] ?? BOUNDS[n];
/** Log posterior with flat priors inside the bounds and a Gaussian likelihood. `names` are the free parameters, x their values. */
export function logPosterior(x: number[], names: ParamName[], base: FitState, d: Data, o: FitOptions): number {
  const s: FitState = { ...base };
  for (let i = 0; i < names.length; i++) { const [lo, hi] = paramBounds(names[i], o); if (!(x[i] >= lo && x[i] <= hi)) return -Infinity; s[names[i]] = x[i]; }
  if (s.b > 1 + s.k) return -Infinity;
  if ((s.secw ?? 0) ** 2 + (s.sesw ?? 0) ** 2 > 0.9) return -Infinity;
  return -0.5 * chiSquare(s, d, o);
}
