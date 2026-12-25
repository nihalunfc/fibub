// Linear matter power spectrum for LCDM and w0wa dark energy in plain TypeScript (no DOM):
//  - the Eisenstein and Hu (1998, ApJ 496, 605) transfer function with baryon wiggles (their eqs. 2-24) and the zero-baryon
//    "no wiggle" fit (eqs. 26-31),
//  - linear growth factor D(z) from the growth ODE in ln a for any flat w0wa model,
//  - normalisation by sigma8 or by the primordial amplitude As at a pivot scale,
//  - sigma(R), sigma8, the correlation function xi(r) by Hankel quadrature (shows the BAO peak), the nonlinear scale k_nl,
//  - Press-Schechter (1974) and Sheth-Tormen (1999) halo mass functions.
// Wavenumbers k are in h/Mpc, P in (Mpc/h)^3, masses in Msun/h, lengths in Mpc/h unless a name says Mpc.
import { logGamma } from './stats.ts';

export type Cosmo = {
  h: number; Om: number; Ob: number; ns: number; Tcmb: number;
  /** 'sigma8' fixes sigma8 at z = 0; 'As' uses the primordial amplitude at the pivot (Mpc^-1). */
  norm: 'sigma8' | 'As'; sigma8: number; As: number; kpivot: number;
  w0: number; wa: number; z: number;
};
export const PLANCK_LIKE: Cosmo = { h: 0.674, Om: 0.315, Ob: 0.0493, ns: 0.965, Tcmb: 2.7255, norm: 'sigma8', sigma8: 0.811, As: 2.1e-9, kpivot: 0.05, w0: -1, wa: 0, z: 0 };

export function cosmoProblem(c: Cosmo): string | null {
  const bad = (v: number) => !Number.isFinite(v);
  if ([c.h, c.Om, c.Ob, c.ns, c.Tcmb, c.sigma8, c.As, c.kpivot, c.w0, c.wa, c.z].some(bad)) return 'Every parameter needs a number.';
  if (!(c.h >= 0.3 && c.h <= 1.2)) return 'h must be between 0.3 and 1.2.';
  if (!(c.Om > 0.02 && c.Om < 1)) return 'Ωm (all matter) must be between 0.02 and 1.';
  if (!(c.Ob > 0.001 && c.Ob < c.Om)) return 'Ωb (baryons) must be above 0.001 and below Ωm.';
  if (!(c.ns > 0.5 && c.ns < 1.5)) return 'The spectral index n_s must be between 0.5 and 1.5.';
  if (!(c.Tcmb > 2 && c.Tcmb < 3.5)) return 'The CMB temperature must be between 2 and 3.5 K.';
  if (c.norm === 'sigma8' && !(c.sigma8 > 0.1 && c.sigma8 < 3)) return 'σ8 must be between 0.1 and 3.';
  if (c.norm === 'As' && !(c.As > 1e-11 && c.As < 1e-7)) return 'As must be between 1e-11 and 1e-7 (typically about 2.1e-9).';
  if (!(c.kpivot > 0.001 && c.kpivot < 10)) return 'The pivot scale must be between 0.001 and 10 per Mpc.';
  if (!(c.w0 >= -3 && c.w0 <= 0)) return 'w0 must be between −3 and 0.';
  if (!(c.wa >= -5 && c.wa <= 5)) return 'wa must be between −5 and 5.';
  if (!(c.z >= 0 && c.z <= 20)) return 'The redshift must be between 0 and 20.';
  return null;
}

// ---------- Eisenstein and Hu (1998) ----------
export type EHPars = {
  omhh: number; obhh: number; fb: number; fc: number; th27: number; zeq: number; keq: number; zd: number; s: number; ksilk: number;
  alphac: number; betac: number; alphab: number; betab: number; betanode: number; sNW: number; alphaGamma: number;
};
/** All the derived quantities of EH98 (their equations 2 to 31). k-like numbers are in 1/Mpc, s in Mpc. */
export function ehParams(c: Cosmo): EHPars {
  const omhh = c.Om * c.h * c.h, obhh = c.Ob * c.h * c.h, fb = c.Ob / c.Om, fc = 1 - fb, th27 = c.Tcmb / 2.7;
  const zeq = 2.5e4 * omhh * Math.pow(th27, -4), keq = 7.46e-2 * omhh * Math.pow(th27, -2);
  const b1 = 0.313 * Math.pow(omhh, -0.419) * (1 + 0.607 * Math.pow(omhh, 0.674)), b2 = 0.238 * Math.pow(omhh, 0.223);
  const zd = 1291 * Math.pow(omhh, 0.251) / (1 + 0.659 * Math.pow(omhh, 0.828)) * (1 + b1 * Math.pow(obhh, b2));
  const Rz = (z: number) => 31.5 * obhh * Math.pow(th27, -4) * (1000 / z), Req = Rz(zeq), Rd = Rz(zd);
  const s = (2 / (3 * keq)) * Math.sqrt(6 / Req) * Math.log((Math.sqrt(1 + Rd) + Math.sqrt(Rd + Req)) / (1 + Math.sqrt(Req)));
  const ksilk = 1.6 * Math.pow(obhh, 0.52) * Math.pow(omhh, 0.73) * (1 + Math.pow(10.4 * omhh, -0.95));
  const a1 = Math.pow(46.9 * omhh, 0.670) * (1 + Math.pow(32.1 * omhh, -0.532)), a2 = Math.pow(12.0 * omhh, 0.424) * (1 + Math.pow(45.0 * omhh, -0.582));
  const alphac = Math.pow(a1, -fb) * Math.pow(a2, -fb * fb * fb);
  const bb1 = 0.944 / (1 + Math.pow(458 * omhh, -0.708)), bb2 = Math.pow(0.395 * omhh, -0.0266), betac = 1 / (1 + bb1 * (Math.pow(fc, bb2) - 1));
  const y = (1 + zeq) / (1 + zd), sq = Math.sqrt(1 + y), G = y * (-6 * sq + (2 + 3 * y) * Math.log((sq + 1) / (sq - 1)));
  const alphab = 2.07 * keq * s * Math.pow(1 + Rd, -0.75) * G;
  const betab = 0.5 + fb + (3 - 2 * fb) * Math.sqrt(Math.pow(17.2 * omhh, 2) + 1), betanode = 8.41 * Math.pow(omhh, 0.435);
  const sNW = 44.5 * Math.log(9.83 / omhh) / Math.sqrt(1 + 10 * Math.pow(obhh, 0.75));
  const alphaGamma = 1 - 0.328 * Math.log(431 * omhh) * fb + 0.38 * Math.log(22.3 * omhh) * fb * fb;
  return { omhh, obhh, fb, fc, th27, zeq, keq, zd, s, ksilk, alphac, betac, alphab, betab, betanode, sNW, alphaGamma };
}
/** Sound horizon at the drag epoch in Mpc/h (the BAO scale). */
export const soundHorizon = (c: Cosmo) => ehParams(c).s * c.h;
/** Sound horizon at the drag epoch in Mpc from the CAMB-calibrated fit used by DESI (DESI 2024, arXiv 2404.03002 eq. 2.5, after Aubourg et al. 2015 and Brieden et al. 2023).
 *  Uses the matter density as cold dark matter plus baryons; mnu is the summed neutrino mass in eV (0.06 is the DESI default). Good to about 0.1 Mpc for standard physics. */
export function soundHorizonFit(c: Cosmo, mnu = 0.06): number {
  const wb = c.Ob * c.h * c.h, wm = c.Om * c.h * c.h, wn = mnu / 93.14, wcb = wm - wn;
  return 55.154 * Math.exp(-72.3 * Math.pow(wn + 0.0006, 2)) / (Math.pow(wb, 0.12807) * Math.pow(wcb, 0.25351));
}

/** Transfer function at k (h/Mpc): { full: with baryon wiggles, nw: smooth no-wiggle fit, cdm: the CDM part, baryon: the baryon part }. */
export function transferEH(p: EHPars, h: number, kh: number): { full: number; nw: number; cdm: number; baryon: number } {
  const k = Math.max(kh, 1e-12) * h; // 1/Mpc
  const q = k / (13.41 * p.keq);
  const T0 = (al: number, be: number) => { const C = 14.2 / al + 386 / (1 + 69.9 * Math.pow(q, 1.08)), L = Math.log(Math.E + 1.8 * be * q); return L / (L + C * q * q); };
  const f = 1 / (1 + Math.pow(k * p.s / 5.4, 4));
  const Tc = f * T0(1, p.betac) + (1 - f) * T0(p.alphac, p.betac);
  const st = p.s / Math.cbrt(1 + Math.pow(p.betanode / (k * p.s), 3)), x = k * st, sinc = Math.abs(x) < 1e-8 ? 1 : Math.sin(x) / x;
  const Tb = (T0(1, 1) / (1 + Math.pow(k * p.s / 5.2, 2)) + p.alphab / (1 + Math.pow(p.betab / (k * p.s), 3)) * Math.exp(-Math.pow(k / p.ksilk, 1.4))) * sinc;
  const full = p.fb * Tb + p.fc * Tc;
  // no-wiggle (their eqs 26, 28-31): k in 1/Mpc, gamma_eff = Omega h^2 (...) so that q = k theta^2 / gamma_eff
  const gam = p.omhh * (p.alphaGamma + (1 - p.alphaGamma) / (1 + Math.pow(0.43 * k * p.sNW, 4))), qe = k * p.th27 * p.th27 / gam;
  const L0 = Math.log(2 * Math.E + 1.8 * qe), C0 = 14.2 + 731 / (1 + 62.5 * qe), nw = L0 / (L0 + C0 * qe * qe);
  return { full, nw, cdm: Tc, baryon: Tb };
}

// ---------- growth of structure ----------
/** E(a)^2 for a flat universe with matter and CPL dark energy w(a) = w0 + wa (1 - a) (no radiation). */
export const E2 = (c: Cosmo, a: number) => c.Om / (a * a * a) + (1 - c.Om) * Math.pow(a, -3 * (1 + c.w0 + c.wa)) * Math.exp(-3 * c.wa * (1 - a));
/** Growth factor D(z) with D = a in matter domination (so D(0) is about 0.78 for LCDM), and the growth rate f = dlnD/dlna, from the ODE in ln a. */
export function growth(c: Cosmo, z: number, steps = 4000): { D: number; f: number } {
  const ai = 1e-3, af = 1 / (1 + z), n = Math.max(200, Math.round(steps * Math.log(af / ai) / Math.log(1 / ai))), h = Math.log(af / ai) / n;
  // y = [D, dD/dlna]; D'' + (2 + dlnE/dlna) D' - 1.5 Om(a) D = 0
  const rhs = (la: number, D: number, Dp: number): [number, number] => {
    const a = Math.exp(la), e2 = E2(c, a), de = 1e-5;
    // dlnE/dlna = 0.5 d ln E^2 / d ln a
    const dl = (Math.log(E2(c, a * Math.exp(de))) - Math.log(E2(c, a * Math.exp(-de)))) / (2 * de) * 0.5;
    return [Dp, -(2 + dl) * Dp + 1.5 * (c.Om / (a * a * a) / e2) * D];
  };
  let la = Math.log(ai), D = ai, Dp = ai;
  for (let i = 0; i < n; i++) {
    const [k1a, k1b] = rhs(la, D, Dp), [k2a, k2b] = rhs(la + h / 2, D + h / 2 * k1a, Dp + h / 2 * k1b), [k3a, k3b] = rhs(la + h / 2, D + h / 2 * k2a, Dp + h / 2 * k2b), [k4a, k4b] = rhs(la + h, D + h * k3a, Dp + h * k3b);
    D += h / 6 * (k1a + 2 * k2a + 2 * k3a + k4a); Dp += h / 6 * (k1b + 2 * k2b + 2 * k3b + k4b); la += h;
  }
  return { D, f: Dp / D };
}
/** The closed form for flat LCDM: D(a) = (5 Om / 2) E(a) integral_0^a da' / (a' E(a'))^3 (Heath 1977; Eisenstein 1997). */
export function growthLCDMIntegral(Om: number, z: number): number {
  const c = { Om, w0: -1, wa: 0 } as Cosmo, a1 = 1 / (1 + z), n = 20000;
  const g = (a: number) => (a === 0 ? 0 : Math.pow(a * Math.sqrt(E2(c, a)), -3));
  let s = 0; for (let i = 0; i < n; i++) { const a0 = (a1 * i) / n, a2 = (a1 * (i + 1)) / n; s += (a2 - a0) / 6 * (g(a0) + 4 * g((a0 + a2) / 2) + g(a2)); }
  return 2.5 * Om * Math.sqrt(E2(c, a1)) * s;
}

// ---------- the power spectrum ----------
export type Spectrum = {
  c: Cosmo; pars: EHPars; Dz: number; D0: number; fz: number;
  /** Amplitude A in P(k, z=0) = A k^ns T^2 (h/Mpc units) and the same for the primordial As at the pivot. */
  amp: number; As: number; sigma8: number;
  P: (kh: number, wiggles?: boolean) => number;   // at the chosen z
  T: (kh: number) => number;
  sigmaR: (R: number, wiggles?: boolean) => number; // at the chosen z
};
const W = (x: number) => (x < 1e-3 ? 1 - x * x / 10 : 3 * (Math.sin(x) - x * Math.cos(x)) / (x * x * x));
const HUBBLE_H = 1 / 2997.92458; // H0/c = h * this, in 1/Mpc

export function buildSpectrum(c: Cosmo): Spectrum {
  const pars = ehParams(c), g0 = growth(c, 0), gz = c.z > 0 ? growth(c, c.z) : g0;
  const shape = (kh: number, wig: boolean) => { const t = transferEH(pars, c.h, kh); const T = wig ? t.full : t.nw; return Math.pow(kh, c.ns) * T * T; };
  // sigma8 integral of the unnormalised z = 0 shape, in ln k
  const sig2 = (R: number, wig: boolean) => {
    const n = 6000, lo = Math.log(1e-5), hi = Math.log(Math.min(1e3, 80 / R)), dl = (hi - lo) / n; let s = 0;
    for (let i = 0; i <= n; i++) { const k = Math.exp(lo + i * dl), w = W(k * R), v = k * k * k / (2 * Math.PI * Math.PI) * shape(k, wig) * w * w; s += (i === 0 || i === n ? 1 : i % 2 ? 4 : 2) * v; }
    return s * dl / 3;
  };
  let amp: number, As: number;
  // As-amplitude: 2 pi^2 (4/25) As kp^(1-ns) / (Om H0^2)^2, with k in 1/Mpc turned into h/Mpc (P in (Mpc/h)^3)
  const H0 = c.h * HUBBLE_H, kp = c.kpivot;
  const ampOfAs = (a: number) => 2 * Math.PI * Math.PI * (4 / 25) * a * Math.pow(kp, 1 - c.ns) / Math.pow(c.Om * H0 * H0, 2) * Math.pow(c.h, 3 + c.ns) * g0.D * g0.D;
  if (c.norm === 'sigma8') { amp = (c.sigma8 * c.sigma8) / sig2(8, true); As = amp / ampOfAs(1); }
  else { As = c.As; amp = ampOfAs(c.As); }
  const ratio2 = (gz.D / g0.D) ** 2;
  const P = (kh: number, wig = true) => amp * ratio2 * shape(kh, wig);
  // for the no-wiggle curve use the same amplitude as the wiggly one so the two agree on large scales and differ only by the BAO
  const sigmaR = (R: number, wig = true) => Math.sqrt(amp * ratio2 * sig2(R, wig));
  return { c, pars, Dz: gz.D, D0: g0.D, fz: gz.f, amp, As, sigma8: Math.sqrt(amp * sig2(8, true)), P, T: (kh) => transferEH(pars, c.h, kh).full, sigmaR };
}

/** Dimensionless power Delta^2(k) = k^3 P / 2 pi^2 and the scale where it reaches 1 (k_nl, h/Mpc), or NaN if it never does below 1000 h/Mpc. */
export function nonlinearScale(S: Spectrum): number {
  const d2 = (k: number) => k * k * k * S.P(k) / (2 * Math.PI * Math.PI);
  let lo = 1e-3, hi = 1e3; if (d2(lo) > 1 || d2(hi) < 1) { /* scan for the first crossing */ }
  let prev = Math.log(1e-3), pv = d2(1e-3) - 1;
  for (let i = 1; i <= 800; i++) { const l = Math.log(1e-3) + (Math.log(1e3) - Math.log(1e-3)) * i / 800, v = d2(Math.exp(l)) - 1; if (pv < 0 && v >= 0) { lo = Math.exp(prev); hi = Math.exp(l); for (let j = 0; j < 60; j++) { const m = Math.sqrt(lo * hi); if (d2(m) < 1) lo = m; else hi = m; } return Math.sqrt(lo * hi); } prev = l; pv = v; }
  return NaN;
}

/** Correlation function xi(r) = 1/(2 pi^2) integral k^2 P(k) sin(kr)/(kr) dk by Simpson quadrature on a fine linear grid, with a Gaussian damping
 *  exp(-(k a)^2 / 2) of width a (Mpc/h) that tames the oscillating tail (a = 0 for none). */
export function correlationFunction(P: (k: number) => number, rs: number[], damp = 1, kmax?: number): number[] {
  const km = kmax ?? (damp > 0 ? Math.min(60, 7 / damp) : 20), rmax = Math.max(...rs, 1), n = Math.max(4000, 2 * Math.ceil(km * rmax / 0.6) );
  const N = n % 2 ? n + 1 : n, dk = km / N, Pk = new Float64Array(N + 1);
  for (let i = 1; i <= N; i++) { const k = i * dk; Pk[i] = k * k * P(k) * (damp > 0 ? Math.exp(-0.5 * k * k * damp * damp) : 1); }
  return rs.map((r) => { let s = 0; for (let i = 1; i <= N; i++) { const kr = i * dk * r, v = Pk[i] * (kr < 1e-6 ? 1 : Math.sin(kr) / kr); s += (i === N ? 1 : i % 2 ? 4 : 2) * v; } return s * dk / 3 / (2 * Math.PI * Math.PI); });
}
/** Radius of the maximum of r^2 xi(r) between r1 and r2 (the BAO peak) by a parabola through the best three grid points. */
export function baoPeak(P: (k: number) => number, r1 = 70, r2 = 130, damp = 1): number {
  const rs = Array.from({ length: 121 }, (_, i) => r1 + ((r2 - r1) * i) / 120), xi = correlationFunction(P, rs, damp), f = rs.map((r, i) => r * r * xi[i]);
  let bi = 1; for (let i = 1; i < f.length - 1; i++) if (f[i] > f[bi]) bi = i;
  const a = f[bi - 1], b = f[bi], d = f[bi + 1], den = a - 2 * b + d;
  return rs[bi] + (den !== 0 ? 0.5 * (a - d) / den : 0) * (rs[1] - rs[0]);
}

// ---------- halo mass functions ----------
export const DELTA_C = 1.686;
/** Mean matter density in Msun/h per (Mpc/h)^3 at z = 0 (critical density 2.775e11 h^2 Msun/Mpc^3). */
export const rhoM = (Om: number) => 2.77536627e11 * Om;
export const radiusOfMass = (M: number, Om: number) => Math.cbrt((3 * M) / (4 * Math.PI * rhoM(Om)));
export const massOfRadius = (R: number, Om: number) => (4 * Math.PI / 3) * rhoM(Om) * R * R * R;
export type MassFn = 'ps' | 'st';
/** Multiplicity function f(nu) with nu = delta_c / sigma. */
export function multiplicity(nu: number, fn: MassFn): number {
  if (fn === 'ps') return Math.sqrt(2 / Math.PI) * nu * Math.exp(-nu * nu / 2);
  const a = 0.707, p = 0.3, A = stNorm(p);
  return A * Math.sqrt(2 * a / Math.PI) * (1 + Math.pow(a * nu * nu, -p)) * nu * Math.exp(-a * nu * nu / 2);
}
/** Sheth-Tormen A so that the integral of f(nu) dnu/nu over all nu is 1: A = [1 + 2^-p Gamma(1/2 - p)/sqrt(pi)]^-1 (0.3222 for p = 0.3). */
export const stNorm = (p: number) => 1 / (1 + Math.pow(2, -p) * Math.exp(logGamma(0.5 - p)) / Math.sqrt(Math.PI));
/** dn/dlnM in (h/Mpc)^3 at mass M (Msun/h) and the sigma used. */
export function massFunction(S: Spectrum, M: number, fn: MassFn): { dndlnM: number; sigma: number; nu: number; dlnsig: number } {
  const R = radiusOfMass(M, S.c.Om), e = 0.01, s = S.sigmaR(R), sp = S.sigmaR(R * Math.exp(e)), sm = S.sigmaR(R * Math.exp(-e));
  const dlnsigdlnR = (Math.log(sp) - Math.log(sm)) / (2 * e), dlnsig = Math.abs(dlnsigdlnR) / 3; // |d ln sigma / d ln M|
  const nu = DELTA_C / s;
  return { dndlnM: (rhoM(S.c.Om) / M) * multiplicity(nu, fn) * dlnsig, sigma: s, nu, dlnsig };
}
/** Integral of f(nu) dnu / nu from 0 to infinity (should be 1), by Simpson in ln nu. */
export function multiplicityIntegral(fn: MassFn): number {
  const n = 40000, lo = Math.log(1e-14), hi = Math.log(40), d = (hi - lo) / n; let s = 0;
  for (let i = 0; i <= n; i++) { const nu = Math.exp(lo + i * d); s += (i === 0 || i === n ? 1 : i % 2 ? 4 : 2) * multiplicity(nu, fn); }
  return s * d / 3;
}
