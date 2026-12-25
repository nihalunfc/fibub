// Cosmic recombination in plain TypeScript (no DOM): the free electron fraction x_e(z) from the Saha equations and from Peebles' (1968) three-level
// hydrogen atom (Peebles 1968, ApJ 153, 1; Zeldovich, Kurt and Sunyaev 1968; with the case-B recombination fit and fudge factor of Seager,
// Sasselov and Scott 1999/2000, RECFAST), helium by the Saha equations, the matter temperature T_m(z), the optical depth and visibility function,
// the redshift of last scattering z_*, the drag epoch and the sound horizon. SI units inside; redshift z outside.
import { omegaR } from './cosmo.ts';

const K_B = 1.380649e-23, H_P = 6.62607015e-34, C = 2.99792458e8, ME = 9.1093837015e-31, SIGMA_T = 6.6524587321e-29, G_N = 6.6743e-11, EV = 1.602176634e-19;
const A_RAD = 7.5657332e-16, M_H = 1.673575e-27, MPC = 3.0856775814913673e22;
const B1 = 13.598434 * EV, B2 = B1 / 4, E_LYA = B1 * 0.75, LAMBDA_LYA = 1.21567e-7, L_2S1S = 8.2245809;
const CHI_HE1 = 24.587387 * EV, CHI_HE2 = 54.417760 * EV;

export type Recomb = {
  h: number; Om: number; Ob: number; Tcmb: number; Yp: number; Neff: number;
  /** Case-B recombination coefficient fudge factor (RECFAST uses 1.125; 1 is the plain Pequignot fit). */
  fudge: number;
  /** Redshift of (instantaneous, tanh) reionisation; 0 for none. */
  zre: number;
};
export const PLANCK_RECOMB: Recomb = { h: 0.674, Om: 0.315, Ob: 0.0493, Tcmb: 2.7255, Yp: 0.245, Neff: 3.046, fudge: 1.125, zre: 0 };

export function recombProblem(p: Recomb): string | null {
  if ([p.h, p.Om, p.Ob, p.Tcmb, p.Yp, p.Neff, p.fudge, p.zre].some((v) => !Number.isFinite(v))) return 'Every parameter needs a number.';
  if (!(p.h >= 0.3 && p.h <= 1.2)) return 'h must be between 0.3 and 1.2.';
  if (!(p.Om > 0.02 && p.Om < 1.5)) return 'Ωm (all matter) must be between 0.02 and 1.5.';
  if (!(p.Ob > 0.002 && p.Ob < p.Om)) return 'Ωb (baryons) must be above 0.002 and below Ωm.';
  if (!(p.Tcmb > 2 && p.Tcmb < 3.5)) return 'The CMB temperature must be between 2 and 3.5 K.';
  if (!(p.Yp >= 0.1 && p.Yp <= 0.4)) return 'The helium mass fraction Yp must be between 0.1 and 0.4.';
  if (!(p.Neff >= 0 && p.Neff <= 10)) return 'N_eff must be between 0 and 10.';
  if (!(p.fudge >= 0.5 && p.fudge <= 2)) return 'The recombination fudge factor must be between 0.5 and 2 (1.125 is the RECFAST value).';
  if (!(p.zre >= 0 && p.zre <= 30)) return 'The reionisation redshift must be 0 (none) or up to 30.';
  return null;
}

/** Background: expansion rate H(z) in 1/s, baryon number density n_H in 1/m^3 and radiation temperature. */
export function background(p: Recomb) {
  const H0 = p.h * 1e5 / MPC, Or = omegaR(p.h * 100, p.Tcmb, p.Neff), OL = 1 - p.Om - Or, rhoc0 = 3 * H0 * H0 / (8 * Math.PI * G_N);
  const nH0 = (1 - p.Yp) * p.Ob * rhoc0 / M_H, fHe = p.Yp / (4 * (1 - p.Yp));
  const Hz = (z: number) => H0 * Math.sqrt(Or * (1 + z) ** 4 + p.Om * (1 + z) ** 3 + OL);
  const rhoGamma0 = A_RAD * Math.pow(p.Tcmb, 4) / (C * C), R0 = 3 * p.Ob * rhoc0 / (4 * rhoGamma0);
  return { H0, Or, OL, rhoc0, nH0, fHe, Hz, R0, T0: p.Tcmb };
}

const thermal = (T: number) => Math.pow(2 * Math.PI * ME * K_B * T / (H_P * H_P), 1.5);

/** Saha equilibrium: free electron fraction x_e with hydrogen and the two helium ionisations in equilibrium at temperature T and hydrogen density nH. */
export function sahaXe(T: number, nH: number, fHe: number): { xe: number; xp: number; heII: number; heIII: number } {
  const th = thermal(T), SH = th * Math.exp(-B1 / (K_B * T)) / nH, K1 = 4 * th * Math.exp(-CHI_HE1 / (K_B * T)), K2 = th * Math.exp(-CHI_HE2 / (K_B * T));
  const parts = (xe: number) => {
    const ne = Math.max(xe, 1e-300) * nH, r1 = K1 / ne, r2 = K2 / ne;
    // guard against overflow when r1 r2 is huge
    const lg = Math.log(r1) + Math.log(r2), y3 = lg > 700 ? 1 : 0; let y1: number, y2: number, y3f: number;
    if (y3) { y1 = 0; y2 = 0; y3f = 1; } else { y1 = 1 / (1 + r1 + r1 * r2); y2 = r1 * y1; y3f = r1 * r2 * y1; }
    return { xp: SH / (SH + xe), y2, y3: y3f };
  };
  let lo = 1e-30, hi = 1 + 2 * fHe + 1e-9;
  for (let i = 0; i < 200; i++) { const mid = Math.sqrt(lo * hi), s = parts(mid), g = s.xp + fHe * (s.y2 + 2 * s.y3) - mid; if (g > 0) lo = mid; else hi = mid; }
  const xe = Math.sqrt(lo * hi), s = parts(xe);
  return { xe, xp: s.xp, heII: s.y2, heIII: s.y3 };
}
/** Helium electrons per hydrogen at given x_p: solves x_e = x_p + fHe (y2 + 2 y3) with helium in Saha equilibrium. */
function xeFromXp(xp: number, T: number, nH: number, fHe: number): number {
  const th = thermal(T), K1 = 4 * th * Math.exp(-CHI_HE1 / (K_B * T)), K2 = th * Math.exp(-CHI_HE2 / (K_B * T));
  const he = (xe: number) => { const ne = Math.max(xe, 1e-300) * nH, r1 = K1 / ne, r2 = K2 / ne; if (Math.log(r1) + Math.log(r2) > 700) return 2; const y1 = 1 / (1 + r1 + r1 * r2); return r1 * y1 + 2 * r1 * r2 * y1; };
  let lo = xp, hi = xp + 2 * fHe + 1e-12; if (fHe * he(hi) < 1e-14) return xp + fHe * he(xp);
  for (let i = 0; i < 100; i++) { const mid = 0.5 * (lo + hi); if (xp + fHe * he(mid) > mid) lo = mid; else hi = mid; }
  return 0.5 * (lo + hi);
}

/** Case-B recombination coefficient in m^3/s (Pequignot, Petitjean and Boisson 1991 fit, times the RECFAST fudge factor). */
export const alphaB = (Tm: number, fudge: number) => { const t = Tm / 1e4; return fudge * 1e-19 * 4.309 * Math.pow(t, -0.6166) / (1 + 0.6703 * Math.pow(t, 0.5300)); };

export type Thermal = {
  p: Recomb; z: number[]; xe: number[]; xpeebles: number[]; xsaha: number[]; Tm: number[]; Tr: number[];
  /** dtau/dz (per unit redshift, no reionisation unless asked), optical depth tau(z) from today, visibility g(z) = dtau/dz exp(-tau). */
  tau: number[]; g: number[]; xeRec: number[]; tauRec: number[]; gRec: number[]; zSwitch: number;
};
export type RecombSolveOpts = { zmax?: number; n?: number };

/** Solve for x_e(z), T_m(z) from z = zmax down to 0 on a grid uniform in ln(1+z). */
export function solveRecombination(p: Recomb, opts: RecombSolveOpts = {}): Thermal {
  const zmax = opts.zmax ?? 10000, N = opts.n ?? 8000, bg = background(p), u0 = -Math.log(1 + zmax), du = -u0 / N;
  const z: number[] = [], xe: number[] = [], xpe: number[] = [], xs: number[] = [], Tm: number[] = [], Tr: number[] = [];
  const nHat = (u: number) => bg.nH0 * Math.exp(-3 * u), TrAt = (u: number) => bg.T0 * Math.exp(-u), zAt = (u: number) => Math.exp(-u) - 1;
  // y = [x_p, T_m]; f gives d/du of both (u = -ln(1+z) increases with time)
  const f = (u: number, xp: number, Tmv: number): [number, number] => {
    const zz = zAt(u), T = TrAt(u), nH = nHat(u), H = bg.Hz(zz), xE = xeFromXp(xp, T, nH, bg.fHe);
    const aB = alphaB(Tmv, p.fudge), beta = aB * thermal(T) * Math.exp(-B2 / (K_B * T)), K = Math.pow(LAMBDA_LYA, 3) / (8 * Math.PI * H);
    const Cr = (1 + K * L_2S1S * nH * (1 - xp)) / (1 + K * (L_2S1S + beta) * nH * (1 - xp));
    const dx = Cr * (beta * (1 - xp) * Math.exp(-E_LYA / (K_B * T)) - aB * nH * xE * xp) / H;
    const gam = 8 * SIGMA_T * A_RAD * Math.pow(T, 4) * xE / (3 * (1 + bg.fHe + xE) * ME * C);
    return [dx, -2 * Tmv + (gam / H) * (T - Tmv)];
  };
  let mode: 'saha' | 'ode' = 'saha', xp = 1, Tmv = bg.T0 * (1 + zmax), zSwitch = zmax;
  const gam2 = 1 + 1 / Math.SQRT2;
  for (let i = 0; i <= N; i++) {
    const u = u0 + i * du, T = TrAt(u), nH = nHat(u), sa = sahaXe(T, nH, bg.fHe);
    if (mode === 'saha' && sa.xp < 0.99) { mode = 'ode'; zSwitch = zAt(u); xp = sa.xp; Tmv = T; }
    else if (mode === 'ode') {
      // one linearly implicit (Rosenbrock) step of order 2 (ROS2, Verwer et al. 1999) from u - du to u
      const uo = u - du, y0 = [xp, Tmv], eps = [1e-7 * Math.max(Math.abs(xp), 1e-6), 1e-7 * Tmv];
      const F0 = f(uo, xp, Tmv);
      const J = [[0, 0], [0, 0]];
      for (let c = 0; c < 2; c++) { const yy = [y0[0], y0[1]]; yy[c] += eps[c]; const Fc = f(uo, yy[0], yy[1]); J[0][c] = (Fc[0] - F0[0]) / eps[c]; J[1][c] = (Fc[1] - F0[1]) / eps[c]; }
      // the explicit time dependence of f: finite difference in u, treated as a forcing term in the first stage
      const ft = f(uo + 1e-6, xp, Tmv), ftt = [(ft[0] - F0[0]) / 1e-6, (ft[1] - F0[1]) / 1e-6];
      const a = [[1 - gam2 * du * J[0][0], -gam2 * du * J[0][1]], [-gam2 * du * J[1][0], 1 - gam2 * du * J[1][1]]], det = a[0][0] * a[1][1] - a[0][1] * a[1][0];
      const solve = (r: number[]) => [(r[0] * a[1][1] - a[0][1] * r[1]) / det, (a[0][0] * r[1] - a[1][0] * r[0]) / det];
      const k1 = solve([F0[0] + gam2 * du * ftt[0], F0[1] + gam2 * du * ftt[1]]);
      const F1 = f(uo + du, xp + du * k1[0], Tmv + du * k1[1]);
      const k2 = solve([F1[0] - 2 * k1[0] - gam2 * du * ftt[0], F1[1] - 2 * k1[1] - gam2 * du * ftt[1]]);
      xp = Math.min(1, Math.max(1e-12, xp + 1.5 * du * k1[0] + 0.5 * du * k2[0])); Tmv = Math.max(1e-4, Tmv + 1.5 * du * k1[1] + 0.5 * du * k2[1]);
    }
    z.push(zAt(u)); Tr.push(T); xs.push(sa.xe);
    if (mode === 'saha') { xe.push(sa.xe); xpe.push(sa.xp); Tm.push(T); } else { xe.push(xeFromXp(xp, T, nH, bg.fHe)); xpe.push(xp); Tm.push(Tmv); }
  }
  // reorder so z falls with index (it already does: u increases, z decreases). Add reionisation and integrate the optical depth from z = 0 up.
  const y = (zz: number) => Math.pow(1 + zz, 1.5), dyre = 1.5 * Math.sqrt(1 + p.zre) * 0.5;
  const xeFull = xe.map((x, i) => { if (!(p.zre > 0)) return x; const s = 0.5 * (1 + Math.tanh((y(p.zre) - y(z[i])) / dyre)); return x + (1 + bg.fHe - x) * s; });
  const dtauDu = (arr: number[], i: number) => SIGMA_T * C * bg.nH0 * Math.exp(-3 * (u0 + i * du)) * arr[i] / bg.Hz(z[i]);
  const mk = (arr: number[]) => {
    const tau = new Array<number>(N + 1).fill(0); for (let i = N - 1; i >= 0; i--) tau[i] = tau[i + 1] + 0.5 * du * (dtauDu(arr, i) + dtauDu(arr, i + 1));
    const g = tau.map((t, i) => dtauDu(arr, i) / (1 + z[i]) * Math.exp(-t));
    return { tau, g };
  };
  const full = mk(xeFull), rec = mk(xe);
  return { p, z, xe: xeFull, xpeebles: xpe, xsaha: xs, Tm, Tr, tau: full.tau, g: full.g, xeRec: xe, tauRec: rec.tau, gRec: rec.g, zSwitch };
}

/** Linear interpolation of a quantity on the grid at redshift zq (the grid falls with index). */
export function at(T: Thermal, arr: number[], zq: number): number {
  const z = T.z; if (zq >= z[0]) return arr[0]; if (zq <= z[z.length - 1]) return arr[z.length - 1];
  let lo = 0, hi = z.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (z[m] > zq) lo = m; else hi = m; }
  const t = (Math.log(1 + zq) - Math.log(1 + z[lo])) / (Math.log(1 + z[hi]) - Math.log(1 + z[lo])); return arr[lo] + t * (arr[hi] - arr[lo]);
}
/** Redshift where a falling-with-z quantity crosses a level (x_e or tau): first crossing from high z. */
export function crossing(T: Thermal, arr: number[], level: number): number {
  for (let i = 1; i < arr.length; i++) { const a = arr[i - 1], b = arr[i]; if ((a - level) * (b - level) <= 0 && a !== b) { const t = (level - a) / (b - a); return Math.exp(Math.log(1 + T.z[i - 1]) + t * (Math.log(1 + T.z[i]) - Math.log(1 + T.z[i - 1]))) - 1; } }
  return NaN;
}
/** Peak of the visibility function g(z) (per unit redshift) between zlo and zhi, refined with a parabola through three points in ln(1+z), and its full width at half maximum in z. */
export function visibilityPeak(T: Thermal, g: number[] = T.gRec, zlo = 500, zhi = 2000): { z: number; peak: number; fwhm: number } {
  let bi = -1; for (let i = 1; i < g.length - 1; i++) if (T.z[i] <= zhi && T.z[i] >= zlo && (bi < 0 || g[i] > g[bi])) bi = i;
  if (bi < 1 || bi >= g.length - 1) return { z: NaN, peak: NaN, fwhm: NaN };
  const xs = [-1, 0, 1].map((k) => Math.log(1 + T.z[bi + k])), ys = [-1, 0, 1].map((k) => g[bi + k]);
  const d1 = (ys[2] - ys[0]) / (xs[2] - xs[0]), d2 = 2 * ((ys[2] - ys[1]) / (xs[2] - xs[1]) - (ys[1] - ys[0]) / (xs[1] - xs[0])) / (xs[2] - xs[0]);
  const xm = xs[1] - d1 / d2, zp = Math.exp(xm) - 1, pk = ys[1] - d1 * d1 / (2 * d2);
  const half = pk / 2; let zUp = NaN, zDn = NaN;
  for (let i = bi; i > 0; i--) if (g[i] >= half && g[i - 1] < half) { zUp = T.z[i - 1] + (T.z[i] - T.z[i - 1]) * (half - g[i - 1]) / (g[i] - g[i - 1]); break; }
  for (let i = bi; i < g.length - 1; i++) if (g[i] >= half && g[i + 1] < half) { zDn = T.z[i] + (T.z[i + 1] - T.z[i]) * (g[i] - half) / (g[i] - g[i + 1]); break; }
  return { z: zp, peak: pk, fwhm: Math.abs(zUp - zDn) };
}
/** Redshift of the drag epoch: baryon drag optical depth tau_d = integral dtau / R = 1 (Hu and Sugiyama 1996), with R = R0 / (1 + z). */
export function dragEpoch(T: Thermal): number {
  const bg = background(T.p), N = T.z.length - 1, du = -Math.log(1 + T.z[0]) / -N; void du;
  const u = T.z.map((zz) => -Math.log(1 + zz)), dt = (i: number) => SIGMA_T * C * bg.nH0 * Math.pow(1 + T.z[i], 3) * T.xeRec[i] / bg.Hz(T.z[i]) * (1 + T.z[i]) / bg.R0;
  const cum = new Array<number>(N + 1).fill(0); for (let i = N - 1; i >= 0; i--) cum[i] = cum[i + 1] + 0.5 * (u[i + 1] - u[i]) * (dt(i) + dt(i + 1));
  return crossing(T, cum, 1);
}
/** Sound horizon in comoving Mpc: r_s(z) = integral from z to infinity of c_s dz' / H(z'), c_s = c / sqrt(3 (1 + R)). */
export function soundHorizonAt(p: Recomb, z: number): number {
  const bg = background(p), a = Math.log(1 + z), b = Math.log(1 + 1e9), n = 6000, d = (b - a) / n; let s = 0;
  for (let i = 0; i <= n; i++) { const zz = Math.exp(a + i * d) - 1, R = bg.R0 / (1 + zz), cs = C / Math.sqrt(3 * (1 + R)); s += (i === 0 || i === n ? 1 : i % 2 ? 4 : 2) * cs * (1 + zz) / bg.Hz(zz); }
  return s * d / 3 / MPC;
}
/** Comoving distance in Mpc (flat universe with radiation) from 0 to z, for the angular size of the sound horizon. */
export function comovingDistanceMpc(p: Recomb, z: number): number {
  const bg = background(p), n = 6000, d = Math.log(1 + z) / n; let s = 0;
  for (let i = 0; i <= n; i++) { const zz = Math.exp(i * d) - 1; s += (i === 0 || i === n ? 1 : i % 2 ? 4 : 2) * C * (1 + zz) / bg.Hz(zz); }
  return s * d / 3 / MPC;
}
/** Age of the universe at redshift z in years (flat, with radiation). */
export function ageAt(p: Recomb, z: number): number {
  const bg = background(p), a = Math.log(1 + z), b = Math.log(1 + 1e10), n = 6000, d = (b - a) / n; let s = 0;
  for (let i = 0; i <= n; i++) { const zz = Math.exp(a + i * d) - 1; s += (i === 0 || i === n ? 1 : i % 2 ? 4 : 2) / bg.Hz(zz); }
  return s * d / 3 / 3.15576e7;
}
/** Hydrogen Saha: the redshift where x_p = 1/2 for hydrogen alone (no helium), a textbook estimate. */
export function sahaHalfRedshift(p: Recomb): number {
  const bg = background(p); let lo = 300, hi = 3000;
  for (let i = 0; i < 80; i++) { const mid = 0.5 * (lo + hi), T = bg.T0 * (1 + mid), S = thermal(T) * Math.exp(-B1 / (K_B * T)) / (bg.nH0 * Math.pow(1 + mid, 3)), xp = (-S + Math.sqrt(S * S + 4 * S)) / 2; if (xp > 0.5) hi = mid; else lo = mid; }
  return 0.5 * (lo + hi);
}
