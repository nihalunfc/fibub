// Cosmological distances and times for a Friedmann-Lemaitre-Robertson-Walker universe with matter,
// radiation, curvature and dark energy (Hogg 1999, "Distance measures in cosmology"). Dark energy is a
// cosmological constant unless `de` names a model from darkenergy.ts, whose density then follows
// rho_DE(a)/rho_DE0 = exp(lnf(a)).
import { deLnF, type DE } from './darkenergy.ts';

export const C_KMS = 299792.458;
/** Gyr per (km/s/Mpc)^-1: 1 Mpc / (1 km/s) in Gyr. */
const MPC_KM = 3.0856775814913673e19, GYR_S = 3.15576e16, HUBBLE_GYR = MPC_KM / GYR_S;

export type Cosmo = { H0: number; Om: number; OL: number; Or: number; de?: DE };

/** Omega_DE * a^k * rho_DE(a)/rho_DE0, worked out in logs so steep models neither overflow nor give NaN. */
const deTerm = (c: Cosmo, a: number, k: number) => {
  if (c.OL === 0) return 0;
  if (!c.de) return c.OL * a ** k;
  return c.OL * Math.exp(k * Math.log(a) + deLnF(c, a));
};
/** E(a)^2 * a^4: smooth down to a = 0 for every model this file accepts. */
const e2a4 = (c: Cosmo, a: number, Ok: number) => c.Or + c.Om * a + Ok * a * a + deTerm(c, a, 4);

/** Radiation density (photons and neutrinos) from the CMB temperature and Neff, as Planck reports it. */
export function omegaR(H0: number, Tcmb = 2.7255, Neff = 3.046) {
  const h = H0 / 100, ogh2 = 2.4728e-5 * (Tcmb / 2.7255) ** 4;
  return (ogh2 * (1 + 0.22711 * Neff)) / (h * h);
}

/** Simpson's rule with n (even) intervals. */
function simpson(f: (x: number) => number, a: number, b: number, n = 4000) {
  const h = (b - a) / n; let s = f(a) + f(b);
  for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2);
  return (s * h) / 3;
}

export const E = (c: Cosmo, z: number) => { const Ok = 1 - c.Om - c.OL - c.Or, x = 1 + z; return Math.sqrt(c.Or * x ** 4 + c.Om * x ** 3 + Ok * x * x + deTerm(c, 1 / x, 0)); };

export function cosmology(c: Cosmo, z: number) {
  if (!(c.H0 > 0)) throw new Error('H0 must be above zero');
  if (!(z >= 0)) throw new Error('Redshift must be zero or more');
  const Ok = 1 - c.Om - c.OL - c.Or, a = 1 / (1 + z);
  // Check the expansion rate stays real between now and z (no bounce or recollapse in range).
  for (let i = 0; i <= 200; i++) { const zz = (z * i) / 200; const e2 = E(c, zz) ** 2; if (!(e2 > 0)) throw new Error('This universe has no Big Bang or turns around before that redshift: check Ωm and ΩΛ'); }
  // In a = 1/(1+z), with a = u² so the integrands are smooth at a = 0.
  const tInt = (u: number) => { const aa = u * u; if (aa === 0) return 0; const v = e2a4(c, aa, Ok); return v === Infinity ? 0 : (2 * u * aa) / Math.sqrt(v); };
  const ageAt = (aa: number) => (HUBBLE_GYR / c.H0) * simpson(tInt, 0, Math.sqrt(aa));
  const age0 = ageAt(1), ageZ = ageAt(a);
  const dc = (C_KMS / c.H0) * simpson((aa) => 1 / Math.sqrt(e2a4(c, aa, Ok)), a, 1);
  if (!Number.isFinite(age0) || !Number.isFinite(dc)) throw new Error('This dark energy model has no Big Bang or turns around before that redshift: check its parameters');
  const DH = C_KMS / c.H0, s = Math.sqrt(Math.abs(Ok));
  const dm = Ok > 1e-9 ? (DH / s) * Math.sinh((s * dc) / DH) : Ok < -1e-9 ? (DH / s) * Math.sin((s * dc) / DH) : dc;
  const dl = (1 + z) * dm, da = dm / (1 + z);
  // Comoving volume out to z (Hogg eq. 29), in Gpc³.
  let vc: number;
  if (Math.abs(Ok) <= 1e-9) vc = (4 * Math.PI / 3) * dm ** 3;
  else { const r = dm / DH, sq = Math.sqrt(1 + Ok * r * r); vc = ((4 * Math.PI * DH ** 3) / (2 * Ok)) * (r * sq - (Ok > 0 ? Math.asinh(s * r) : Math.asin(s * r)) / s); }
  return {
    Ok, age0, ageZ, lookback: age0 - ageZ, dc, dm, da, dl, vcGpc3: vc / 1e9,
    kpcPerArcsec: (da * 1000 * Math.PI) / (180 * 3600),
    distMod: z > 0 ? 5 * Math.log10(dl * 1e6 / 10) : NaN,
    Hz: c.H0 * E(c, z), T: 2.7255 * (1 + z),
    vRel: C_KMS * (((1 + z) ** 2 - 1) / ((1 + z) ** 2 + 1)), vCz: C_KMS * z,
  };
}
export const presets: Record<string, { name: string; H0: number; Om: number; flat: true; note: string }> = {
  planck18: { name: 'Planck 2018', H0: 67.66, Om: 0.3111, flat: true, note: 'TT,TE,EE+lowE+lensing+BAO (Planck Collaboration 2020, Table 2)' },
  wmap9: { name: 'WMAP 9-year', H0: 69.32, Om: 0.2865, flat: true, note: 'WMAP+eCMB+BAO+H0 (Hinshaw et al. 2013)' },
  round: { name: 'Round numbers', H0: 70, Om: 0.3, flat: true, note: 'H0 = 70, Ωm = 0.3, common in textbooks' },
};

export type FromKind = 'z' | 'lookback' | 'age' | 'dc' | 'dl' | 'da';
/**
 * The redshift that gives a chosen lookback time (Gyr), age of the universe then (Gyr), or comoving or luminosity distance (Mpc).
 * Lookback time, age, comoving and luminosity distance are all steady in z, so the answer comes by bisection.
 * (Angular diameter distance rises then falls with z, so it has two answers and is not offered.)
 */
export function redshiftFrom(c: Cosmo, kind: Exclude<FromKind, 'z' | 'da'>, target: number, zMax = 1e5): number {
  if (!(target >= 0)) throw new Error('The value must be zero or more');
  const f = (z: number) => { const r = cosmology(c, z); return kind === 'lookback' ? r.lookback : kind === 'age' ? r.ageZ : kind === 'dc' ? r.dc : r.dl; };
  const r0 = cosmology(c, 0);
  if (kind === 'age') {
    if (target > r0.age0 + 1e-9) throw new Error(`The universe is only ${r0.age0.toFixed(3)} billion years old today, so no redshift gives an age of ${target}`);
    if (target > r0.age0 - 1e-12) return 0;
  }
  const dec = kind === 'age'; // age falls as z rises
  if (!dec && target === 0) return 0;
  const hi = f(zMax);
  if (dec ? target < hi : target > hi) throw new Error(kind === 'age' ? 'That age is earlier than this calculator reaches (redshift 100,000)' : kind === 'lookback' ? `A lookback time above ${hi.toFixed(3)} billion years is beyond redshift 100,000` : 'That distance is beyond the horizon this calculator reaches (redshift 100,000)');
  let lo = 0, up = zMax;
  for (let i = 0; i < 200; i++) { const m = Math.sqrt((lo + 1e-6) * (up + 1e-6)) - 1e-6, mid = m > lo && m < up ? m : (lo + up) / 2, v = f(mid); if (dec ? v > target : v < target) lo = mid; else up = mid; if (up - lo < 1e-10 * (1 + up)) break; }
  return (lo + up) / 2;
}

/** Angle in arcseconds that an object of proper size sizeKpc subtends at angular diameter distance daMpc. */
export const arcsecFromSize = (sizeKpc: number, daMpc: number) => ((sizeKpc / (daMpc * 1000)) * 180 * 3600) / Math.PI;
/** Proper size in kpc of an object that spans arcsec at angular diameter distance daMpc. */
export const sizeFromArcsec = (arcsec: number, daMpc: number) => (arcsec * Math.PI * daMpc * 1000) / (180 * 3600);

export const DIST_UNITS: Record<string, { name: string; perMpc: number }> = {
  mpc: { name: 'Mpc', perMpc: 1 },
  gly: { name: 'billion light years', perMpc: 3.261563777e-3 },
  mly: { name: 'million light years', perMpc: 3.261563777 },
  gpc: { name: 'Gpc', perMpc: 1e-3 },
};

/** Distance modulus only (no ages), for drawing many curves quickly: n Simpson steps in a. */
export function distModAt(c: Cosmo, z: number, n = 600) {
  if (!(z > 0)) return NaN;
  const Ok = 1 - c.Om - c.OL - c.Or, a = 1 / (1 + z), DH = C_KMS / c.H0, s = Math.sqrt(Math.abs(Ok));
  const dc = DH * simpson((aa) => 1 / Math.sqrt(e2a4(c, aa, Ok)), a, 1, n);
  const dm = Ok > 1e-9 ? (DH / s) * Math.sinh((s * dc) / DH) : Ok < -1e-9 ? (DH / s) * Math.sin((s * dc) / DH) : dc;
  return 5 * Math.log10(((1 + z) * dm * 1e6) / 10);
}

/** BAO distance ratios at z for a sound horizon rd (Mpc): D_M/rd, D_H/rd = c/(H(z) rd) and D_V/rd = (z D_M² D_H)^(1/3)/rd. */
export function baoRatios(c: Cosmo, z: number, rd: number) {
  const r = cosmology(c, z), DHz = C_KMS / r.Hz;
  return { DM: r.dm / rd, DH: DHz / rd, DV: Math.cbrt(z * r.dm * r.dm * DHz) / rd };
}
