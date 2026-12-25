// Reionization basics: ionised-fraction histories x_e(z), the Thomson optical depth tau, the Madau-Haardt-Rees ionisation
// equation, Stromgren spheres and the global 21-cm signal. Plain TypeScript, no DOM. Flat LCDM, hydrogen and helium.
// Methods: Lewis 2008 PRD 78, 023002 (tanh x_e in y=(1+z)^1.5, width 1.5 sqrt(1+z_re) dz, helium f_He, as in CAMB);
// Madau, Haardt and Rees 1999 ApJ 514, 648 (dQ/dt = ndot/n_H - Q/t_rec, clumping C); Madau and Dickinson 2014 ARA&A 52, 415 (SFRD fit);
// Hui and Gnedin 1997 MNRAS 292, 27 (case B recombination); Furlanetto, Oh and Briggs 2006 Phys. Rep. 433, 181 and Pritchard and Loeb 2012 Rep. Prog. Phys. 75, 086901 (21 cm).
import { omegaR } from './cosmo.ts';

export const C_CM = 2.99792458e10, SIGMA_T = 6.6524587321e-25, G_CGS = 6.6743e-8, M_P = 1.67262192369e-24, MPC = 3.0856775814913673e24, YR = 3.15576e7, MSUN = 1.98841e33;
export const T_CMB = 2.7255, NU21 = 1420.405751768; // MHz
export type Cosmology = { h: number; Om: number; Obh2: number; Y: number };
export const PLANCK18: Cosmology = { h: 0.6736, Om: 0.3153, Obh2: 0.02237, Y: 0.245 };

const H0s = (c: Cosmology) => (100 * c.h * 1e5) / MPC; // s^-1
export const Ez = (c: Cosmology, z: number) => { const Or = omegaR(100 * c.h), x = 1 + z; return Math.sqrt(Or * x ** 4 + c.Om * x ** 3 + (1 - c.Om - Or)); };
export const Hz = (c: Cosmology, z: number) => H0s(c) * Ez(c, z);
/** Comoving hydrogen number density today (cm^-3) and helium-to-hydrogen number ratio. */
export const nH0 = (c: Cosmology) => ((1 - c.Y) * c.Obh2 * 1.0 / (c.h * c.h) * ((3 * H0s(c) ** 2) / (8 * Math.PI * G_CGS))) / M_P;
export const fHe = (c: Cosmology) => c.Y / (4 * (1 - c.Y));
export function validateCosmology(c: Cosmology): string {
  if (!(c.h > 0.3 && c.h < 1.2)) return 'The Hubble parameter h should be between 0.3 and 1.2 (0.674 is typical).';
  if (!(c.Om > 0.05 && c.Om < 1)) return 'The matter density Omega_m should be between 0.05 and 1.';
  if (!(c.Obh2 > 0.005 && c.Obh2 < 0.1)) return 'Omega_b h^2 should be between 0.005 and 0.1 (0.0224 is typical).';
  if (!(c.Y >= 0 && c.Y < 0.5)) return 'The helium mass fraction Y should be between 0 and 0.5 (0.245 is typical).';
  return '';
}

export type History = { kind: 'tanh' | 'asym'; zre: number; dz: number; dzLate?: number; heliumZ?: number; heliumDz?: number };
/** Total free electrons per hydrogen nucleus. tanh: Lewis 2008, helium singly ionised with hydrogen, second helium electron near z = 3.5. */
export function xeHistory(c: Cosmology, hs: History, z: number): number {
  const f = 1 + fHe(c), y = (1 + z) ** 1.5, yre = (1 + hs.zre) ** 1.5;
  const width = (hs.kind === 'asym' && z < hs.zre ? (hs.dzLate ?? hs.dz) : hs.dz) * 1.5 * Math.sqrt(1 + hs.zre);
  let x = (f / 2) * (1 + Math.tanh((yre - y) / width));
  if (hs.heliumZ !== 0) x += (fHe(c) / 2) * (1 + Math.tanh(((hs.heliumZ ?? 3.5) - z) / (hs.heliumDz ?? 0.5)));
  return x;
}
/** Ionised fraction of hydrogen (at most 1). */
export const qHII = (c: Cosmology, x: number) => Math.min(1, x);

function simpson(f: (x: number) => number, a: number, b: number, n = 2000) {
  const h = (b - a) / n; let s = f(a) + f(b);
  for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2);
  return (s * h) / 3;
}
/** Thomson optical depth to redshift zmax for an x_e(z) function (electrons per hydrogen). */
export function tauOf(c: Cosmology, xe: (z: number) => number, zmax: number, n = 2400): number {
  const nh = nH0(c); return C_CM * SIGMA_T * nh * simpson((z) => (xe(z) * (1 + z) ** 2) / Hz(c, z), 0, zmax, n);
}
/** tau against redshift on a grid (cumulative Simpson in small steps). */
export function tauCurve(c: Cosmology, xe: (z: number) => number, zs: number[]): number[] {
  const nh = nH0(c), out: number[] = []; let acc = 0, zprev = 0;
  for (const z of zs) { const n = Math.max(2, 2 * Math.ceil((z - zprev) / 0.1)); acc += simpson((u) => (xe(u) * (1 + u) ** 2) / Hz(c, u), zprev, z, n); zprev = z; out.push(C_CM * SIGMA_T * nh * acc); }
  return out;
}
/** Redshift where tau reaches a target for the tanh history (bisection). null if out of range. */
export function zreForTau(c: Cosmology, target: number, dz = 0.5): number | null {
  const f = (zre: number) => tauOf(c, (z) => xeHistory(c, { kind: 'tanh', zre, dz }, z), 60) - target;
  let lo = 2, hi = 30; if (f(lo) > 0 || f(hi) < 0) return null;
  for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (f(m) > 0) hi = m; else lo = m; }
  return (lo + hi) / 2;
}

/** Case B recombination coefficient of hydrogen (cm^3/s) at gas temperature T (K), Hui and Gnedin 1997 fit. */
export const alphaB = (T: number) => 2.753e-14 * (315614 / T) ** 1.5 / (1 + (115188 / T) ** 0.407) ** 2.242;
/** Madau and Dickinson 2014 star formation rate density, Msun / yr / comoving Mpc^3. */
export const sfrdMD14 = (z: number) => (0.015 * (1 + z) ** 2.7) / (1 + ((1 + z) / 2.9) ** 5.6);

export type MhrParams = { C: number; fesc: number; Nion: number; T: number; sfrdScale: number; zstart: number };
export type MhrResult = { z: number[]; Q: number[]; zHalf: number | null; zEnd: number | null };
/** Integrate dQ/dt = ndot_ion/n_H - Q/t_rec from zstart to 0 (Madau, Haardt and Rees 1999), Q capped at 1. */
export function mhr(c: Cosmology, m: MhrParams, sfrd: (z: number) => number = sfrdMD14, step = 0.05): MhrResult {
  const nh = nH0(c), fh = fHe(c);
  const rate = (z: number, Q: number) => { // dQ/dz (negative direction handled by caller)
    const nd = (m.fesc * m.Nion * m.sfrdScale * sfrd(z) * MSUN) / (M_P * YR * (MPC ** 3)); // photons / s / comoving cm^3
    const trecInv = m.C * alphaB(m.T) * (1 + fh) * nh * (1 + z) ** 3;
    const dQdt = nd / nh - Q * trecInv;
    return dQdt / (-(1 + z) * Hz(c, z)); // dQ/dz
  };
  const zs: number[] = [], Qs: number[] = []; let Q = 0, z = m.zstart;
  const N = Math.round(m.zstart / step);
  for (let i = 0; i <= N; i++) {
    zs.push(z); Qs.push(Q); if (i === N) break;
    const h = -step; // RK4 in z toward lower z
    const k1 = rate(z, Q), k2 = rate(z + h / 2, Q + (h / 2) * k1), k3 = rate(z + h / 2, Q + (h / 2) * k2), k4 = rate(z + h, Q + h * k3);
    Q = Math.min(1, Math.max(0, Q + (h / 6) * (k1 + 2 * k2 + 2 * k3 + k4))); z += h;
  }
  const cross = (lv: number) => { for (let i = 1; i < zs.length; i++) if (Qs[i - 1] < lv && Qs[i] >= lv) { const t = (lv - Qs[i - 1]) / (Qs[i] - Qs[i - 1]); return zs[i - 1] + t * (zs[i] - zs[i - 1]); } return null; };
  return { z: zs, Q: Qs, zHalf: cross(0.5), zEnd: cross(0.999) };
}

export type Stromgren = { ndot: number; z: number; C: number; T: number; tYr?: number };
/** Stromgren sphere in an expanding universe: proper radius (kpc), recombination time (yr) and I-front radius after t (Shapiro and Giroux 1987, no Hubble flow). */
export function stromgren(c: Cosmology, s: Stromgren) {
  const nh = nH0(c) * (1 + s.z) ** 3, a = alphaB(s.T);
  const R = Math.cbrt((3 * s.ndot) / (4 * Math.PI * a * s.C * nh * nh)), trec = 1 / (s.C * a * nh);
  const Rt = s.tYr === undefined ? R : R * Math.cbrt(1 - Math.exp(-(s.tYr * YR) / trec));
  return { nH: nh, alpha: a, Rkpc: R / 3.0856775814913673e21, comovingMpc: (R * (1 + s.z)) / MPC, trecYr: trec / YR, RtKpc: Rt / 3.0856775814913673e21, RtComovingMpc: (Rt * (1 + s.z)) / MPC };
}

/** Collisional coupling per atom pair, H-H and e-H fits (Pritchard and Loeb 2012, Zygelman 2005 and Furlanetto and Furlanetto 2007). */
export const kappaHH = (T: number) => 3.1e-11 * Math.pow(T, 0.357) * Math.exp(-32 / T);
export const kappaeH = (T: number) => { const t = Math.min(T, 1e4), l = Math.log10(t); return Math.pow(10, -9.607 + 0.5 * l * Math.exp(-Math.pow(l, 4.5) / 1800)); };
export type Cm21 = { zAlpha: number; dzAlpha: number; xAlphaMax: number; zHeat: number; dzHeat: number; heatK: number; zDecouple: number; Tcmb?: number };
export function spin21(c: Cosmology, q: Cm21, z: number, xe: number) {
  const Tg = (q.Tcmb ?? T_CMB) * (1 + z), Tad = Math.min(Tg, (T_CMB * (1 + z) ** 2) / (1 + q.zDecouple));
  const Tk = Tad + (q.heatK / 2) * (1 + Math.tanh((q.zHeat - z) / q.dzHeat));
  const nh = nH0(c) * (1 + z) ** 3, xi = Math.min(1, xe), Tstar = 0.0682, A10 = 2.85e-15;
  const xc = (Tstar / (A10 * Tg)) * (kappaHH(Tk) * nh * (1 - xi) + kappaeH(Tk) * nh * xi);
  const xa = (q.xAlphaMax / 2) * (1 + Math.tanh((q.zAlpha - z) / q.dzAlpha));
  const Ts = (1 + xc + xa) / (1 / Tg + (xc + xa) / Tk);
  return { Tg, Tk, xc, xa, Ts };
}
/** Differential brightness temperature (mK) at redshift z for a neutral fraction xHI. */
export function dTb(c: Cosmology, Ts: number, Tg: number, xHI: number, z: number): number {
  const ohm2 = c.Om * c.h * c.h;
  return 27 * xHI * (1 - Tg / Ts) * Math.sqrt(((1 + z) / 10) * (0.15 / ohm2)) * (c.Obh2 / 0.023);
}
export type Signal = { z: number[]; nu: number[]; dTb: number[]; Ts: number[]; Tk: number[]; Tg: number[]; xa: number[]; xc: number[]; xe: number[] };
export function signal21(c: Cosmology, q: Cm21, xe: (z: number) => number, zmin: number, zmax: number, n = 300): Signal {
  const o: Signal = { z: [], nu: [], dTb: [], Ts: [], Tk: [], Tg: [], xa: [], xc: [], xe: [] };
  for (let i = 0; i < n; i++) { const z = zmin + ((zmax - zmin) * i) / (n - 1), x = xe(z), s = spin21(c, q, z, x); o.z.push(z); o.nu.push(NU21 / (1 + z)); o.dTb.push(dTb(c, s.Ts, s.Tg, 1 - Math.min(1, x), z)); o.Ts.push(s.Ts); o.Tk.push(s.Tk); o.Tg.push(s.Tg); o.xa.push(s.xa); o.xc.push(s.xc); o.xe.push(x); }
  return o;
}
/** Turning points of a global signal: deepest absorption and highest emission after it (lower z). */
export function extrema(s: Signal) {
  let imin = 0; s.dTb.forEach((v, i) => { if (v < s.dTb[imin]) imin = i; });
  let imax = 0; s.dTb.forEach((v, i) => { if (s.z[i] < s.z[imin] && (imax === 0 || v > s.dTb[imax])) imax = i; });
  return { zAbs: s.z[imin], depth: s.dTb[imin], nuAbs: s.nu[imin], zEm: s.z[imax], peak: s.dTb[imax], nuEm: s.nu[imax] };
}
