// Halo mass function, halo bias, NFW concentration and cluster counts in plain TypeScript (no DOM).
//  - sigma(M) comes from the linear matter power spectrum of ./matter-power-spectrum.ts (Eisenstein and Hu 1998, tophat window), tabulated once
//    and interpolated with a cubic spline in ln sigma against ln M, so dn/dlnM costs a spline look-up instead of a k integral;
//  - multiplicity functions f(sigma): Press and Schechter (1974), Sheth and Tormen (1999), Tinker et al. (2008, spherical overdensity, any
//    Delta from 200 to 3200 times the mean matter density, with its redshift evolution), Watson et al. (2013, friends of friends);
//  - halo bias: peak-background split of PS and the ellipsoidal fit of Sheth, Mo and Tormen (2001), and Tinker et al. (2010);
//  - NFW concentration-mass: Duffy et al. (2008) and Bhattacharya et al. (2013); conversion of a mass between overdensity definitions;
//  - cluster counts N = Omega integral dz dV/dz/dOmega n(>M, z).
// Masses are in Msun/h, lengths in Mpc/h, number densities in (h/Mpc)^3, as in the power-spectrum module.
import { buildSpectrum, growth, E2, DELTA_C, rhoM, radiusOfMass, stNorm, type Cosmo, type Spectrum } from './matter-power-spectrum.ts';

export { DELTA_C, radiusOfMass, rhoM };
export const RHO_CRIT0 = 2.77536627e11; // Msun/h per (Mpc/h)^3 for h = 1
export const C_OVER_H0 = 2997.92458; // c / (100 km/s/Mpc) in Mpc/h

// ---------- cubic spline ----------
export type Spline = { f: (x: number) => number; df: (x: number) => number };
/** Natural cubic spline through (xs, ys) with xs increasing; f and df clamp to the end intervals (they extrapolate linearly beyond them). */
export function cubicSpline(xs: number[], ys: number[]): Spline {
  const n = xs.length, h = xs.slice(1).map((x, i) => x - xs[i]), m = new Float64Array(n);
  const a = new Float64Array(n), b = new Float64Array(n), c = new Float64Array(n), d = new Float64Array(n);
  b[0] = 1; b[n - 1] = 1;
  for (let i = 1; i < n - 1; i++) { a[i] = h[i - 1]; b[i] = 2 * (h[i - 1] + h[i]); c[i] = h[i]; d[i] = 6 * ((ys[i + 1] - ys[i]) / h[i] - (ys[i] - ys[i - 1]) / h[i - 1]); }
  for (let i = 1; i < n; i++) { const w = a[i] / b[i - 1]; b[i] -= w * c[i - 1]; d[i] -= w * d[i - 1]; }
  m[n - 1] = d[n - 1] / b[n - 1];
  for (let i = n - 2; i >= 0; i--) m[i] = (d[i] - c[i] * m[i + 1]) / b[i];
  const seg = (x: number) => { let lo = 0, hi = n - 2; if (x <= xs[0]) return 0; if (x >= xs[n - 1]) return n - 2; while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (xs[mid] <= x) lo = mid; else hi = mid - 1; } return lo; };
  const f = (x: number) => { const i = seg(x), t = x - xs[i], hh = h[i], A = (ys[i + 1] - ys[i]) / hh - hh * (2 * m[i] + m[i + 1]) / 6; return ys[i] + t * (A + t * (m[i] / 2 + t * (m[i + 1] - m[i]) / (6 * hh))); };
  const df = (x: number) => { const i = seg(x), t = x - xs[i], hh = h[i], A = (ys[i + 1] - ys[i]) / hh - hh * (2 * m[i] + m[i + 1]) / 6; return A + t * (m[i] + t * (m[i + 1] - m[i]) / (2 * hh)); };
  return { f, df };
}

// ---------- the cosmology and sigma(M) ----------
export type MassDef = { kind: 'm' | 'c' | 'vir'; delta: number };
export const MASS_DEFS: { id: string; label: string; def: MassDef }[] = [
  { id: '200m', label: '200 × mean matter density (200m)', def: { kind: 'm', delta: 200 } },
  { id: '300m', label: '300 × mean (300m)', def: { kind: 'm', delta: 300 } },
  { id: '500m', label: '500 × mean (500m)', def: { kind: 'm', delta: 500 } },
  { id: '200c', label: '200 × critical density (200c)', def: { kind: 'c', delta: 200 } },
  { id: '500c', label: '500 × critical density (500c)', def: { kind: 'c', delta: 500 } },
  { id: 'vir', label: 'Virial (Bryan and Norman 1998)', def: { kind: 'vir', delta: 0 } },
];
export const massDefById = (id: string): MassDef => (MASS_DEFS.find((m) => m.id === id) ?? MASS_DEFS[0]).def;

/** Matter density parameter Omega_m(z) for the flat w0wa model of the power-spectrum module (no radiation). */
export const omegaMz = (c: Cosmo, z: number) => c.Om * Math.pow(1 + z, 3) / E2(c, 1 / (1 + z));
/** Overdensity of a mass definition in units of the mean matter density at redshift z (what the Tinker fit uses as Delta_m). */
export function deltaMean(c: Cosmo, z: number, d: MassDef): number {
  const Om = omegaMz(c, z);
  if (d.kind === 'm') return d.delta;
  if (d.kind === 'c') return d.delta / Om;
  const x = Om - 1; return (18 * Math.PI * Math.PI + 82 * x - 39 * x * x) / Om;
}

export type Halo = {
  c: Cosmo; S0: Spectrum; lnM0: number; lnM1: number;
  /** sigma(M) at z = 0 and its logarithmic slope dln(sigma)/dlnM (negative). */
  sigma0: (M: number) => number; slope: (M: number) => number;
  /** D(z)/D(0) from the growth ODE. */
  growthRatio: (z: number) => number;
  /** sigma(M, z). */
  sigma: (M: number, z: number) => number;
};
export const M_MIN = 1e6, M_MAX = 1e17;
/** Tabulate sigma(M) for the cosmology (the redshift in c is ignored: sigma is built at z = 0 and scaled by the growth factor). */
export function buildHalo(c: Cosmo, n = 111): Halo {
  const c0 = { ...c, z: 0 }, S0 = buildSpectrum(c0), lnM0 = Math.log(M_MIN), lnM1 = Math.log(M_MAX);
  const xs = Array.from({ length: n }, (_, i) => lnM0 + (lnM1 - lnM0) * i / (n - 1)), ys = xs.map((x) => Math.log(S0.sigmaR(radiusOfMass(Math.exp(x), c.Om))));
  const sp = cubicSpline(xs, ys), g0 = growth(c0, 0).D, cache = new Map<number, number>();
  const growthRatio = (z: number) => { if (z <= 0) return 1; let v = cache.get(z); if (v === undefined) { v = growth(c0, z).D / g0; cache.set(z, v); } return v; };
  const sigma0 = (M: number) => Math.exp(sp.f(Math.log(M)));
  return { c: c0, S0, lnM0, lnM1, sigma0, slope: (M) => sp.df(Math.log(M)), growthRatio, sigma: (M, z) => sigma0(M) * growthRatio(z) };
}

// ---------- multiplicity functions f(sigma) ----------
export type HmfModel = 'ps' | 'st' | 'tinker08' | 'watson13';
export const MODELS: { id: HmfModel; label: string; short: string; note: string }[] = [
  { id: 'tinker08', label: 'Tinker et al. (2008)', short: 'Tinker 08', note: 'spherical overdensity, 200 to 3200 × mean, fitted to N-body runs to about 5%' },
  { id: 'st', label: 'Sheth and Tormen (1999)', short: 'Sheth-Tormen', note: 'ellipsoidal collapse; a universal curve fitted to friends-of-friends haloes' },
  { id: 'ps', label: 'Press and Schechter (1974)', short: 'Press-Schechter', note: 'spherical collapse; too few massive haloes, too many small ones' },
  { id: 'watson13', label: 'Watson et al. (2013), friends of friends', short: 'Watson 13 (FoF)', note: 'friends-of-friends masses (linking length 0.2), universal' },
];
const TINKER = {
  D: [200, 300, 400, 600, 800, 1200, 1600, 2400, 3200], A: [0.186, 0.200, 0.212, 0.218, 0.248, 0.255, 0.260, 0.260, 0.260],
  a: [1.47, 1.52, 1.56, 1.61, 1.87, 2.13, 2.30, 2.53, 2.66], b: [2.57, 2.25, 2.05, 1.87, 1.59, 1.51, 1.46, 1.44, 1.41], c: [1.19, 1.27, 1.34, 1.45, 1.58, 1.80, 1.97, 2.24, 2.44],
};
const interp1 = (x: number, xs: number[], ys: number[]) => { if (x <= xs[0]) return ys[0]; for (let i = 1; i < xs.length; i++) if (x <= xs[i]) return ys[i - 1] + (ys[i] - ys[i - 1]) * (x - xs[i - 1]) / (xs[i] - xs[i - 1]); return ys[ys.length - 1]; };
/** The range of Delta_m (times the mean matter density) over which Tinker et al. (2008) calibrated their fit. */
export const TINKER_RANGE: [number, number] = [200, 3200];
/** Multiplicity function f(sigma) = (M / rho_m) dn / dln(1/sigma). deltaM is the overdensity of the mass definition in units of the mean matter density at z. */
export function multiplicityFn(model: HmfModel, sigma: number, z: number, deltaM: number, Omz: number): number {
  const nu = DELTA_C / sigma;
  switch (model) {
    case 'ps': return Math.sqrt(2 / Math.PI) * nu * Math.exp(-nu * nu / 2);
    case 'st': { const a = 0.707, p = 0.3; return stNorm(p) * Math.sqrt(2 * a / Math.PI) * (1 + Math.pow(a * nu * nu, -p)) * nu * Math.exp(-a * nu * nu / 2); }
    case 'watson13': return 0.282 * (Math.pow(1.406 / sigma, 2.163) + 1) * Math.exp(-1.210 / (sigma * sigma));
    case 'tinker08': {
      const D = Math.round(deltaM), alpha = Math.pow(10, -Math.pow(0.75 / Math.log10(D / 75), 1.2)), zp = 1 + z;
      const A = interp1(D, TINKER.D, TINKER.A) * Math.pow(zp, -0.14), a = interp1(D, TINKER.D, TINKER.a) * Math.pow(zp, -0.06), b = interp1(D, TINKER.D, TINKER.b) * Math.pow(zp, -alpha);
      void Omz;
      return A * (Math.pow(sigma / b, -a) + 1) * Math.exp(-interp1(D, TINKER.D, TINKER.c) / (sigma * sigma));
    }
  }
}
/** Why a model cannot be used for this mass definition, or null. */
export function modelProblem(c: Cosmo, model: HmfModel, z: number, d: MassDef): string | null {
  if (model === 'tinker08') { const D = Math.round(deltaMean(c, z, d)); if (D < TINKER_RANGE[0] || D > TINKER_RANGE[1]) return `The Tinker et al. fit covers 200 to 3200 times the mean matter density; this definition is ${D} times at z = ${z}.`; }
  return null;
}
/** Differential mass function dn/dlnM in (h/Mpc)^3 (comoving) at mass M (Msun/h) and redshift z. */
export function dndlnM(H: Halo, model: HmfModel, M: number, z: number, d: MassDef): number {
  const s = H.sigma(M, z), dm = deltaMean(H.c, z, d);
  return (rhoM(H.c.Om) / M) * multiplicityFn(model, s, z, dm, omegaMz(H.c, z)) * Math.abs(H.slope(M));
}
/** Cumulative number density n(>M) in (h/Mpc)^3 by Simpson in ln M up to Mmax. */
export function nGreater(H: Halo, model: HmfModel, M: number, z: number, d: MassDef, Mmax = M_MAX, n = 120): number {
  const lo = Math.log(M), hi = Math.log(Math.min(Mmax, M_MAX)); if (!(hi > lo)) return 0;
  const N = n % 2 ? n + 1 : n, dl = (hi - lo) / N; let s = 0;
  for (let i = 0; i <= N; i++) s += (i === 0 || i === N ? 1 : i % 2 ? 4 : 2) * dndlnM(H, model, Math.exp(lo + i * dl), z, d);
  return s * dl / 3;
}

// ---------- halo bias ----------
export type BiasModel = 'pbs' | 'tinker10';
/** Linear halo bias at peak height nu = delta_c / sigma. 'pbs' is Press-Schechter (simple spherical) or Sheth, Mo and Tormen 2001 (ellipsoidal, any other model). */
export function haloBias(nu: number, deltaM: number, model: BiasModel, hmf: HmfModel = 'st'): number {
  if (model === 'tinker10') {
    const y = Math.log10(deltaM), e = Math.exp(-Math.pow(4 / y, 4)), A = 1 + 0.24 * y * e, a = 0.44 * y - 0.88, B = 0.183, bb = 1.5, C = 0.019 + 0.107 * y + 0.19 * e, cc = 2.4;
    return 1 - A * Math.pow(nu, a) / (Math.pow(nu, a) + Math.pow(DELTA_C, a)) + B * Math.pow(nu, bb) + C * Math.pow(nu, cc);
  }
  if (hmf === 'ps') return 1 + (nu * nu - 1) / DELTA_C;
  // Sheth, Mo and Tormen (2001) eq. 8 with a = 0.707, b = 0.5, c = 0.6
  const a = 0.707, b = 0.5, c = 0.6, ra = Math.sqrt(a), x = a * nu * nu, xc = Math.pow(x, c), t1 = b * (1 - c) * (1 - 0.5 * c);
  return 1 + (ra * x + ra * b * Math.pow(x, 1 - c) - xc / (xc + t1)) / (ra * DELTA_C);
}

// ---------- NFW concentration and mass conversion ----------
export type ConcModel = 'duffy08' | 'bhattacharya13';
export const CONC_MODELS: { id: ConcModel; label: string; note: string }[] = [
  { id: 'duffy08', label: 'Duffy et al. (2008)', note: 'power law in mass and (1+z), fitted to WMAP5 simulations, 10^11 to 10^15 Msun/h, z up to 2' },
  { id: 'bhattacharya13', label: 'Bhattacharya et al. (2013)', note: 'power law in peak height and growth, fitted to WMAP7 simulations, 2×10^12 to 2×10^15 Msun/h, z up to 2' },
];
/** NFW concentration for a halo of mass M (Msun/h) in the mass definition id ('200c', 'vir' or '200m'), or null where the model has no fit for that definition. */
export function concentration(H: Halo, model: ConcModel, M: number, z: number, def: '200c' | 'vir' | '200m'): number | null {
  if (model === 'duffy08') { const p = { '200c': [5.71, -0.084, -0.47], vir: [7.85, -0.081, -0.71], '200m': [10.14, -0.081, -1.01] }[def]; return p[0] * Math.pow(M / 2e12, p[1]) * Math.pow(1 + z, p[2]); }
  const nu = DELTA_C / H.sigma(M, z), D = H.growthRatio(z), p = { '200c': [5.9, 0.54, -0.35], vir: [7.7, 0.90, -0.29], '200m': [9.0, 1.15, -0.29] }[def];
  return p[0] * Math.pow(D, p[1]) * Math.pow(nu, p[2]);
}
/** The two definitions the concentration fits are written for, or null when the chosen definition has none. */
export const concDefId = (id: string): '200c' | 'vir' | '200m' | null => (id === '200c' || id === 'vir' || id === '200m' ? id : null);
const nfwM = (x: number) => Math.log(1 + x) - x / (1 + x);
/** Re-express an NFW halo (mass M1, concentration c1 at overdensity delta1) at another overdensity delta2 (both in units of the same reference density). Returns M2 and c2. */
export function convertMass(M1: number, c1: number, delta1: number, delta2: number): { M2: number; c2: number; ratio: number } | null {
  if (!(M1 > 0 && c1 > 0.5 && delta1 > 0 && delta2 > 0)) return null;
  const target = (delta2 / delta1) * nfwM(c1) / (c1 * c1 * c1), g = (x: number) => nfwM(x) / (x * x * x); // g falls with x
  let lo = 1e-3, hi = 1e3; if (!(g(lo) > target && g(hi) < target)) return null;
  for (let i = 0; i < 200; i++) { const mid = Math.sqrt(lo * hi); if (g(mid) > target) lo = mid; else hi = mid; }
  const x = Math.sqrt(lo * hi), M2 = M1 * nfwM(x) / nfwM(c1);
  return { M2, c2: x, ratio: M2 / M1 };
}
/** Virial radius-like quantities of a halo: r_Delta in Mpc/h for mass M and overdensity delta (times the mean matter density at z). */
export const radiusDelta = (M: number, c: Cosmo, delta: number) => Math.cbrt((3 * M) / (4 * Math.PI * delta * rhoM(c.Om)));
/** NFW enclosed mass profile helpers: density rho(r) / rho_s and mean enclosed mass fraction. */
export const nfwEnclosed = (x: number, c: number) => nfwM(x) / nfwM(c);

// ---------- distances and cluster counts ----------
/** Comoving distance in Mpc/h to redshift z for the flat w0wa model (no radiation), by Simpson. */
export function comovingDistance(c: Cosmo, z: number, n = 400): number {
  if (z <= 0) return 0; const N = n % 2 ? n + 1 : n, dz = z / N; let s = 0;
  for (let i = 0; i <= N; i++) s += (i === 0 || i === N ? 1 : i % 2 ? 4 : 2) / Math.sqrt(E2(c, 1 / (1 + i * dz)));
  return C_OVER_H0 * s * dz / 3;
}
/** dV/dz/dOmega in (Mpc/h)^3 per steradian. */
export const volumeElement = (c: Cosmo, z: number) => { const chi = comovingDistance(c, z); return C_OVER_H0 * chi * chi / Math.sqrt(E2(c, 1 / (1 + z))); };
export type Counts = { z: number[]; dNdz: number[]; N: number; nMean: number; bias: number };
/** Expected cluster counts above Mmin (Msun/h) in a survey of the given area (square degrees) between zmin and zmax, per unit redshift and in total. */
export function clusterCounts(H: Halo, model: HmfModel, d: MassDef, Mmin: number, zmin: number, zmax: number, areaDeg2: number, nz = 40): Counts {
  const dOm = areaDeg2 * Math.pow(Math.PI / 180, 2), zs: number[] = [], dN: number[] = [];
  let wsum = 0, bsum = 0;
  for (let i = 0; i <= nz; i++) {
    const z = zmin + (zmax - zmin) * i / nz, dm = deltaMean(H.c, z, d), n = nGreater(H, model, Mmin, z, d, M_MAX, 60), v = dOm * volumeElement(H.c, z), val = v * n;
    zs.push(z); dN.push(val);
    // number-weighted bias of the counted haloes, from a coarse mass integral
    const lo = Math.log(Mmin), hi = Math.log(M_MAX), K = 24, dl = (hi - lo) / K; let bn = 0, nn = 0;
    for (let k = 0; k <= K; k++) { const M = Math.exp(lo + k * dl), w = (k === 0 || k === K ? 1 : k % 2 ? 4 : 2) * dndlnM(H, model, M, z, d); nn += w; bn += w * haloBias(DELTA_C / H.sigma(M, z), dm, 'tinker10'); }
    const w = val * (nn > 0 ? 1 : 0); wsum += w; bsum += w * (nn > 0 ? bn / nn : 0);
  }
  let N = 0; for (let i = 0; i < nz; i++) N += (dN[i] + dN[i + 1]) / 2 * (zmax - zmin) / nz;
  return { z: zs, dNdz: dN, N, nMean: N / Math.max(1e-300, dOm * ((comovingDistance(H.c, zmax) ** 3 - comovingDistance(H.c, zmin) ** 3) / 3)), bias: wsum > 0 ? bsum / wsum : NaN };
}

/** Checks the cosmology and the chosen numbers; returns a plain-English problem or null. */
export function haloInputProblem(c: Cosmo, z: number, M: number): string | null {
  if (!Number.isFinite(z) || z < 0 || z > 10) return 'The redshift must be between 0 and 10.';
  if (!Number.isFinite(M) || M < M_MIN || M > M_MAX) return `The halo mass must be between ${M_MIN.toExponential(0)} and ${M_MAX.toExponential(0)} M☉/h.`;
  void c; return null;
}
