// #T1674 Relic abundance: thermal freeze-out of a WIMP from the Boltzmann equation in x = m/T.
//   dY/dx = - sqrt(pi/45) M_Pl m g_*^(1/2) <sigma v> (Y^2 - Y_eq^2) / x^2,   Y = n/s,
//   g_*^(1/2) = g_s / sqrt(g_rho) (1 + dln g_s / (3 dln T))   (Gondolo and Gelmini 1991, Nucl. Phys. B 360, 145),
//   Y_eq = 45 g x^2 K2(x) / (4 pi^4 g_s)   (Maxwell-Boltzmann, exact Bessel function),   <sigma v> = a + 6 b / x.
// Integrated with the 3-stage Radau IIA method (order 5, stiff-stable) with step doubling. Plain TypeScript, no DOM.
import { G_LOG10T0, G_PER_DECADE, G_RHO, G_S } from './relic-abundance-gstar.ts';

export const M_PL = 1.220890e19;          // Planck mass (GeV), G = 1 / M_Pl^2
export const GEV2_TO_CM3S = 1.16733e-17;  // 1 GeV^-2 times c, in cm^3/s
export const T0_GEV = 8.617333262e-14 * 2.7255; // CMB temperature today (GeV)
export const HBARC = 1.973269804e-14;     // GeV cm
export const RHO_C_H2 = 1.05367e-5;       // critical density / h^2 in GeV / cm^3 (PDG 2022)
export const OMEGA_C_PLANCK = 0.1200;     // Planck 2018 cold dark matter density, Omega_c h^2 (TT,TE,EE+lowE+lensing+BAO)
export const G_S0 = 3.9091;               // 2 + 7/8 * 6 * (4/11), the entropy degrees of freedom today
export const S0_CM3 = 2 * Math.PI ** 2 / 45 * G_S0 * Math.pow(T0_GEV / HBARC, 3); // entropy density today, 2891 cm^-3

// ---------- g_*(T) ----------
const NG = G_RHO.length, LOGR = G_RHO.map(Math.log), LOGS = G_S.map(Math.log);
const DS = LOGS.map((_, i) => { // d ln g_s / d ln T at the nodes (central differences over 2 nodes), then interpolated linearly
  const a = Math.max(0, i - 1), b = Math.min(NG - 1, i + 1); return (LOGS[b] - LOGS[a]) / ((b - a) / G_PER_DECADE * Math.LN10);
});
function locate(T: number): [number, number] {
  const u = (Math.log10(T) - G_LOG10T0) * G_PER_DECADE; if (!(u > 0)) return [0, 0]; if (u >= NG - 1) return [NG - 2, 1];
  const i = Math.floor(u); return [i, u - i];
}
/** g_rho(T), g_s(T) and d ln g_s / d ln T at temperature T (GeV). Constant outside 1 keV to 10 TeV. */
export function gStar(T: number): { gRho: number; gS: number; dlng: number } {
  const [i, f] = locate(T);
  return { gRho: Math.exp(LOGR[i] + f * (LOGR[i + 1] - LOGR[i])), gS: Math.exp(LOGS[i] + f * (LOGS[i + 1] - LOGS[i])), dlng: T < Math.pow(10, G_LOG10T0) || T > Math.pow(10, G_LOG10T0 + (NG - 1) / G_PER_DECADE) ? 0 : DS[i] + f * (DS[i + 1] - DS[i]) };
}
/** The combination g_*^(1/2) that multiplies the annihilation rate (Gondolo and Gelmini 1991, eq. 3.8). */
export function gSqrt(T: number): number { const g = gStar(T); return g.gS / Math.sqrt(g.gRho) * (1 + g.dlng / 3); }

// ---------- Bessel K2 ----------
/** exp(x) K2(x), for x > 0: the integral representation by the trapezoid rule below x = 25, the asymptotic series above. */
export function k2e(x: number): number {
  if (x >= 25) {
    let term = 1, sum = 1;
    for (let k = 1; k < 40; k++) { const t = term * (16 - (2 * k - 1) ** 2) / (k * 8 * x); if (Math.abs(t) > Math.abs(term)) break; term = t; sum += term; if (Math.abs(term) < 1e-17 * Math.abs(sum)) break; }
    return Math.sqrt(Math.PI / (2 * x)) * sum;
  }
  const h = x < 3 ? 0.08 : 0.12; let s = 0.5; // t = 0 term: exp(0) cosh(0) / 2
  for (let i = 1; ; i++) { const t = i * h, v = Math.exp(-x * (Math.cosh(t) - 1)) * Math.cosh(2 * t); s += v; if (v < 1e-18 * s) break; if (i > 400) break; }
  return s * h;
}
export const besselK2 = (x: number) => k2e(x) * Math.exp(-x);

// ---------- model ----------
export type Model = {
  m: number;            // WIMP mass, GeV
  g: number;            // internal degrees of freedom of everything kept (2 Majorana fermion, 4 Dirac fermion, 1 real scalar, 2 complex scalar)
  a: number;            // s-wave <sigma v>, cm^3/s
  b: number;            // p-wave coefficient, cm^3/s: <sigma v> = a + 6 b / x
  half?: boolean;       // true when particle and antiparticle differ (Dirac fermion, complex scalar): the annihilation rate carries a factor 1/2
  x0?: number; x1?: number; rtol?: number;
};
export const sigmaV = (md: Model, x: number) => (md.a + 6 * md.b / x) / GEV2_TO_CM3S; // GeV^-2

/** Y_eq(x) with g_s taken at T = m / x. */
export function yEq(md: Model, x: number): number { return 45 * md.g / (4 * Math.PI ** 4 * gStar(md.m / x).gS) * x * x * besselK2(x); }
/** The coefficient in dY/dx = -K(x) (Y^2 - Y_eq^2). */
function kCoef(md: Model, x: number): number { return Math.sqrt(Math.PI / 45) * M_PL * md.m * gSqrt(md.m / x) * sigmaV(md, x) * (md.half ? 0.5 : 1) / (x * x); }

const S6 = Math.sqrt(6);
const RC = [(4 - S6) / 10, (4 + S6) / 10, 1];
const RA = [[(88 - 7 * S6) / 360, (296 - 169 * S6) / 1800, (-2 + 3 * S6) / 225], [(296 + 169 * S6) / 1800, (88 + 7 * S6) / 360, (-2 - 3 * S6) / 225], [(16 - S6) / 36, (16 + S6) / 36, 1 / 9]];
function solve3(M: number[][], r: number[]): number[] {
  const A = M.map((row, i) => [...row, r[i]]);
  for (let c = 0; c < 3; c++) { let p = c; for (let k = c + 1; k < 3; k++) if (Math.abs(A[k][c]) > Math.abs(A[p][c])) p = k; [A[c], A[p]] = [A[p], A[c]]; for (let k = c + 1; k < 3; k++) { const f = A[k][c] / A[c][c]; for (let j = c; j < 4; j++) A[k][j] -= f * A[c][j]; } }
  const x = [0, 0, 0]; for (let i = 2; i >= 0; i--) { let s = A[i][3]; for (let j = i + 1; j < 3; j++) s -= A[i][j] * x[j]; x[i] = s / A[i][i]; } return x;
}
/** One Radau IIA step for y' = f(x, y); returns null if Newton fails. */
function radauStep(f: (x: number, y: number) => number, df: (x: number, y: number) => number, x: number, y: number, h: number): number | null {
  let K = [0, 0, 0];
  for (let it = 0; it < 12; it++) {
    const ys = RA.map((row) => y + h * (row[0] * K[0] + row[1] * K[1] + row[2] * K[2]));
    const G = ys.map((v, i) => K[i] - f(x + RC[i] * h, v)), J = ys.map((v, i) => df(x + RC[i] * h, v));
    const M = [0, 1, 2].map((i) => [0, 1, 2].map((j) => (i === j ? 1 : 0) - h * RA[i][j] * J[i]));
    const d = solve3(M, G); K = K.map((k, i) => k - d[i]);
    const sc = Math.abs(K[2]) + Math.abs(K[0]) + 1e-300, dn = Math.abs(d[0]) + Math.abs(d[1]) + Math.abs(d[2]);
    if (!Number.isFinite(dn)) return null;
    if (dn < 1e-12 * sc * 3 + 1e-300 || dn < 1e-14 * Math.abs(y) / Math.abs(h)) break;
    if (it === 11) return null;
  }
  return y + h * (RA[2][0] * K[0] + RA[2][1] * K[1] + RA[2][2] * K[2]);
}
export type Solution = { x: number[]; Y: number[]; Yeq: number[]; Yinf: number; Yend: number; omega: number; xf: number; steps: number; rejected: number };
/** Integrates from x0 (equilibrium) to x1. `dense` keeps every accepted step for plotting. */
export function solveBoltzmann(md: Model): Solution {
  const x0 = md.x0 ?? 1, x1 = md.x1 ?? Math.max(2000, md.m / 2e-4), // default: down to T = 0.2 MeV, where g_* has stopped changing
     rtol = md.rtol ?? 1e-9;
  const f = (x: number, y: number) => -kCoef(md, x) * (y * y - yEq(md, x) ** 2);
  const df = (x: number, y: number) => -2 * kCoef(md, x) * y;
  let x = x0, y = yEq(md, x0), h = 0.01; const xs = [x], Ys = [y], Es = [yEq(md, x)]; let steps = 0, rej = 0;
  while (x < x1 && steps < 200000) {
    if (h > 0.1 * x) h = 0.1 * x; // keeps the plotted curve smooth
    if (x + h > x1) h = x1 - x;
    const full = radauStep(f, df, x, y, h), h2 = h / 2, mid = radauStep(f, df, x, y, h2), two = mid === null ? null : radauStep(f, df, x + h2, mid, h2);
    if (full === null || two === null) { h /= 4; rej++; if (h < 1e-12) break; continue; }
    const err = Math.abs(two - full) / 31, tol = rtol * Math.abs(two) + 1e-40, ratio = err / tol;
    if (ratio <= 1) { x += h; y = two + (two - full) / 31; steps++; xs.push(x); Ys.push(y); Es.push(yEq(md, x)); } else rej++;
    h *= Math.min(4, Math.max(0.2, 0.9 * Math.pow(1 / Math.max(ratio, 1e-10), 1 / 6)));
  }
  // Annihilation has not quite stopped at x1: add the tail, 1/Y_inf = 1/Y(x1) + integral of K from x1 to infinity (g_* fixed at its value at x1).
  const tail = Math.sqrt(Math.PI / 45) * M_PL * md.m * gSqrt(md.m / x) * (md.half ? 0.5 : 1) * (md.a / x + 3 * md.b / (x * x)) / GEV2_TO_CM3S;
  const Yend = y, Yinf = 1 / (1 / y + tail), omega = md.m * S0_CM3 * Yinf / RHO_C_H2;
  let xf = NaN; for (let i = 0; i < xs.length; i++) if (Ys[i] > 1.5 * Es[i]) { xf = i > 0 ? xs[i - 1] + (xs[i] - xs[i - 1]) * 0 : xs[i]; xf = xs[i]; break; }
  return { x: xs, Y: Ys, Yeq: Es, Yinf, Yend, omega, xf, steps, rejected: rej };
}
export const omegaH2 = (md: Model) => solveBoltzmann(md).omega;

// ---------- analytic approximation (Kolb and Turner 1990, section 5.2; Jungman, Kamionkowski and Griest 1996) ----------
export type Analytic = { xf: number; Yinf: number; omega: number };
/** x_f = ln[0.038 g M_Pl m <sigma v>(x_f) / sqrt(g_* x_f)], Y_inf = x_f / [ sqrt(pi/45) M_Pl m g_*^(1/2) (a + 3 b / x_f) ]. */
export function kolbTurner(md: Model): Analytic {
  const half = md.half ? 0.5 : 1; let xf = 20;
  for (let i = 0; i < 60; i++) {
    const g = gStar(md.m / xf), sv = sigmaV(md, xf) * half, nx = Math.log(0.038 * md.g * M_PL * md.m * sv / Math.sqrt(g.gRho * xf));
    if (!Number.isFinite(nx)) return { xf: NaN, Yinf: NaN, omega: NaN };
    if (Math.abs(nx - xf) < 1e-10) { xf = nx; break; } xf = nx;
  }
  const g = gStar(md.m / xf), gs = g.gS / Math.sqrt(g.gRho), I = (md.a + 3 * md.b / xf) / GEV2_TO_CM3S * half / xf;
  const Yinf = 1 / (Math.sqrt(Math.PI / 45) * M_PL * md.m * gs * I);
  return { xf, Yinf, omega: md.m * S0_CM3 * Yinf / RHO_C_H2 };
}

// ---------- inverse problem ----------
/** The cross-section scale that gives the wanted Omega h^2: solves for a (or for b when `which` is 'b') by a log-space secant method. */
export function requiredSigma(md: Model, target = OMEGA_C_PLANCK, which: 'a' | 'b' = 'a'): { value: number; omega: number; iterations: number } | null {
  const withV = (v: number): Model => (which === 'a' ? { ...md, a: v } : { ...md, a: md.a, b: v });
  const f = (lv: number) => Math.log(omegaH2(withV(Math.exp(lv)))) - Math.log(target);
  let l0 = Math.log(2.2e-26 * (which === 'b' ? 3 : 1)), f0 = f(l0), l1 = l0 + (f0 > 0 ? 0.7 : -0.7), f1 = f(l1), it = 2;
  for (; it < 40; it++) {
    if (Math.abs(f1) < 2e-6) break;
    let l2 = f1 === f0 ? l1 + 0.5 : l1 - f1 * (l1 - l0) / (f1 - f0);
    l2 = Math.max(l1 - 3, Math.min(l1 + 3, l2)); l0 = l1; f0 = f1; l1 = l2; f1 = f(l1);
  }
  if (!Number.isFinite(f1) || Math.abs(f1) > 1e-4) return null;
  const v = Math.exp(l1); return { value: v, omega: omegaH2(withV(v)), iterations: it };
}
export function massGrid(lo: number, hi: number, n: number): number[] { return Array.from({ length: n }, (_, i) => lo * Math.pow(hi / lo, i / (n - 1))); }

export const PARTICLES = [
  { id: 'maj', label: 'Majorana fermion (self-conjugate), g = 2', g: 2, half: false },
  { id: 'dirac', label: 'Dirac fermion (particle and antiparticle), g = 4', g: 4, half: true },
  { id: 'rscalar', label: 'Real scalar, g = 1', g: 1, half: false },
  { id: 'cscalar', label: 'Complex scalar, g = 2', g: 2, half: true },
];
export function checkModel(md: Model): string | null {
  if (!(md.m >= 0.01 && md.m <= 1e6)) return 'The mass must be between 0.01 GeV and 1,000,000 GeV (1000 TeV).';
  if (!(md.g >= 1 && md.g <= 40)) return 'The number of internal states g must be between 1 and 40.';
  if (!(md.a >= 0 && md.b >= 0) || !Number.isFinite(md.a + md.b)) return 'The cross-section coefficients a and b must be numbers that are zero or positive.';
  if (md.a === 0 && md.b === 0) return 'Give a non-zero cross section: with no annihilation the abundance stays at its early value.';
  if (md.a + md.b > 1e-18 || md.a > 1e-20) return 'That cross section is far above the unitarity limit; use a number like 3e-26 cm^3/s.';
  return null;
}
