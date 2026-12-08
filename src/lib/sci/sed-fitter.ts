// Infrared-radio SED fitter (#T2013): modified blackbody (optically thin) with an optional mid-infrared power law (Casey 2012 construction),
// synchrotron + free-free radio, L_IR, dust mass, SFR (Kennicutt and Evans 2012), q_IR (Bell 2003). Pure maths, no DOM.
import { cosmology } from './cosmo.ts';
import { levenbergMarquardt } from './fit.ts';
import { nelderMead } from './optimisation-solver.ts';

export const H = 6.62607015e-34, CC = 2.99792458e8, KB = 1.380649e-23;
export const L_SUN = 3.828e26, M_SUN = 1.98841e30, MPC_M = 3.0856775814913673e22, JY = 1e-26, T_CMB0 = 2.7255;
export const NU850 = CC / 850e-6;
const LN10 = Math.LN10;

export interface SedPars {
  z: number; H0: number; Om: number;
  logM: number; T: number; beta: number;       // dust mass (log10 Msun), temperature (K), emissivity index
  kappa850: number;                             // m^2/kg at 850 um (rest frame): kappa = kappa850 (nu / nu850)^beta
  alphaPL: number | null;                       // mid-IR power-law slope, null = off (Casey 2012 recommends 2.0)
  cmb: boolean;                                 // heating by and contrast against the CMB (da Cunha et al. 2013)
  logS14: number; alphaR: number; fth: number;  // radio: log10 of the observed flux at 1.4 GHz in mJy, synchrotron spectral index (S ~ nu^-alpha), free-free fraction at 1.4 GHz
  radio: boolean;
}
export const DEFAULT_SED: SedPars = { z: 0.02, H0: 70, Om: 0.3, logM: 7.5, T: 25, beta: 1.8, kappa850: 0.15, alphaPL: null, cmb: false, logS14: 0.5, alphaR: 0.8, fth: 0, radio: false };

export const planckNu = (nu: number, T: number) => (2 * H * nu ** 3) / (CC * CC) / Math.expm1((H * nu) / (KB * T));
export const dL = (p: Pick<SedPars, 'z' | 'H0' | 'Om'>) => cosmology({ H0: p.H0, Om: p.Om, OL: 1 - p.Om, Or: 0 }, Math.max(p.z, 1e-6)).dl; // Mpc
/** Dust temperature heated by the CMB at redshift z (da Cunha et al. 2013, eq. 12). */
export const tDustZ = (T: number, z: number, beta: number) => (T ** (4 + beta) + T_CMB0 ** (4 + beta) * ((1 + z) ** (4 + beta) - 1)) ** (1 / (4 + beta));
export const kappaAt = (nuRest: number, beta: number, k850: number) => k850 * (nuRest / NU850) ** beta;

/** Intrinsic dust luminosity per Hz (W/Hz) at rest frequency nu: 4 pi M kappa B(T). */
export function dustLnu(nuRest: number, p: SedPars): number {
  const Tz = p.cmb ? tDustZ(p.T, p.z, p.beta) : p.T, M = 10 ** p.logM * M_SUN;
  return 4 * Math.PI * M * kappaAt(nuRest, p.beta, p.kappa850) * planckNu(nuRest, Tz);
}
/** Observed flux density (Jy) of the greybody at observed wavelength lam (um). With cmb, the CMB at z is subtracted as contrast. */
export function greybodyJy(lamObsUm: number, p: SedPars): number {
  const nuR = (CC / (lamObsUm * 1e-6)) * (1 + p.z), D = dL(p) * MPC_M, M = 10 ** p.logM * M_SUN;
  const Tz = p.cmb ? tDustZ(p.T, p.z, p.beta) : p.T;
  let B = planckNu(nuR, Tz); if (p.cmb) B -= planckNu(nuR, T_CMB0 * (1 + p.z));
  return ((1 + p.z) * M * kappaAt(nuR, p.beta, p.kappa850) * B) / (D * D) / JY;
}
/** Wavelength (rest, um) where the greybody's logarithmic slope d ln S / d ln lambda equals alpha, on the short side of the peak. */
export function powerLawJoin(p: SedPars, alpha: number): number {
  const q = (lam: number) => { const e = 1e-4, a = Math.log(greyRest(lam * (1 - e), p)), b = Math.log(greyRest(lam * (1 + e), p)); return (b - a) / (Math.log(1 + e) - Math.log(1 - e)); };
  // slope in ln lambda is large and positive on the short side: find where it crosses alpha scanning from the peak down
  let hi = 2898 / p.T, lo = hi / 40; if (!(q(lo) > alpha)) return lo;
  for (let i = 0; i < 80; i++) { const m = Math.sqrt(lo * hi); if (q(m) > alpha) lo = m; else hi = m; }
  return Math.sqrt(lo * hi);
}
/** Greybody shape per unit wavelength in the rest frame, S proportional to kappa B_nu (no distance factors), used for the join. */
const greyRest = (lamUm: number, p: SedPars) => { const nu = CC / (lamUm * 1e-6), Tz = p.cmb ? tDustZ(p.T, p.z, p.beta) : p.T; return kappaAt(nu, p.beta, p.kappa850) * planckNu(nu, Tz); };
/** Mid-infrared power law of Casey (2012): N lambda^alpha exp(-(lambda / lambda_c)^2), lambda_c = 0.75 x the join wavelength, N lambda_c^alpha = S_greybody(lambda_c). Observed Jy at observed wavelength. */
export function powerLawJy(lamObsUm: number, p: SedPars): number {
  if (p.alphaPL == null) return 0;
  const lamR = lamObsUm / (1 + p.z), join = powerLawJoin(p, p.alphaPL), lc = 0.75 * join;
  const sc = greybodyJy(lc * (1 + p.z), { ...p, cmb: false });
  return (sc / lc ** p.alphaPL) * lamR ** p.alphaPL * Math.exp(-((lamR / lc) ** 2));
}
/** Radio flux density (Jy) at observed frequency in GHz: synchrotron S ~ nu^-alphaR plus free-free S ~ nu^-0.1, with the 1.4 GHz total from logS14 (mJy). */
export function radioJy(nuGHz: number, p: SedPars): number {
  if (!p.radio) return 0;
  const S14 = 10 ** p.logS14 * 1e-3, x = nuGHz / 1.4; return S14 * ((1 - p.fth) * x ** -p.alphaR + p.fth * x ** -0.1);
}
export const lamUmFromGHz = (g: number) => CC / (g * 1e9) * 1e6;
export const ghzFromLamUm = (l: number) => CC / (l * 1e-6) / 1e9;
/** Total model flux density (Jy) at observed wavelength in um. */
export function modelJy(lamObsUm: number, p: SedPars) { return greybodyJy(lamObsUm, p) + powerLawJy(lamObsUm, p) + radioJy(ghzFromLamUm(lamObsUm), p); }

/** Rest-frame luminosity (W) of the dust model (greybody without the CMB contrast, plus the power law) between two rest wavelengths (um). */
export function bandLuminosity(p: SedPars, lo = 8, hi = 1000): number {
  const n = 1500, a = Math.log(lo), b = Math.log(hi), h = (b - a) / n, D = dL(p) * MPC_M; let s = 0;
  for (let i = 0; i <= n; i++) {
    const lam = Math.exp(a + i * h), nu = CC / (lam * 1e-6), w = i === 0 || i === n ? 0.5 : 1;
    // L = int L_nu dnu = int L_nu (nu / lam) dlam; in ln: dnu = nu dln(lam)
    let Lnu = dustLnu(nu, p);
    if (p.alphaPL != null) Lnu += (powerLawJy(lam * (1 + p.z), { ...p, cmb: false }) * JY * 4 * Math.PI * D * D) / (1 + p.z);
    s += w * Lnu * nu;
  }
  return s * h;
}
/** Star-formation rate from the total infrared luminosity 3-1100 um (Kennicutt and Evans 2012, table 1: log SFR = log L_TIR(erg/s) - 43.41). */
export const sfrFromTIR = (Lw: number) => 10 ** (Math.log10(Lw * 1e7) - 43.41);
/** Star-formation rate from 1.4 GHz luminosity in W/Hz (Kennicutt and Evans 2012: log C = 28.20 with L in erg/s/Hz). */
export const sfrFromRadio = (LWperHz: number) => 10 ** (Math.log10(LWperHz * 1e7) - 28.2);
/** Rest-frame 1.4 GHz luminosity (W/Hz) from the model radio component. */
export function radioL14(p: SedPars): number { const D = dL(p) * MPC_M, S = radioJy(1.4 / (1 + p.z), p) * JY; return (4 * Math.PI * D * D * S) / (1 + p.z); }
/** q_IR = log10(L_IR / 3.75e12 Hz / L_1.4GHz) with L_IR the 8-1000 um luminosity in W (Helou 1985; Bell 2003; Delhaize 2017 eq. 2). */
export const qIR = (LirW: number, L14: number) => Math.log10(LirW / 3.75e12) - Math.log10(L14);

// ------------------------------------------------------------------ fitting
export interface Photo { lam: number; flux: number; err: number } // observed wavelength (um), flux density (Jy) and 1-sigma error (Jy)
export interface FitOpts { fitBeta: boolean; fitAlphaR: boolean; fitRadio: boolean }
export interface SedFit { p: SedPars; se: { logM: number; T: number; beta: number; logS14: number; alphaR: number }; chi2: number; dof: number; redchi2: number; converged: boolean; free: string[]; cov: number[][] }
type Free = 'logM' | 'lnT' | 'beta' | 'logS14' | 'alphaR';
export function fitSed(data: Photo[], start: SedPars, opts: FitOpts): SedFit {
  const free: Free[] = ['logM', 'lnT']; if (opts.fitBeta) free.push('beta'); if (opts.fitRadio) { free.push('logS14'); if (opts.fitAlphaR) free.push('alphaR'); }
  const pts = data.filter((d) => d.lam > 0 && d.flux > 0 && d.err > 0 && Number.isFinite(d.flux));
  if (pts.length < free.length) throw new Error(`Need at least ${free.length} usable points to fit ${free.length} parameters (you gave ${pts.length}).`);
  const base: SedPars = { ...start, radio: opts.fitRadio || start.radio };
  const build = (q: number[]): SedPars => { const p = { ...base }; free.forEach((k, i) => { if (k === 'lnT') p.T = Math.exp(q[i]); else (p as any)[k] = q[i]; }); return p; };
  const f = (i: number, q: number[]) => { const p = build(q); if (!(p.T > 2 && p.T < 500) || p.beta < -1 || p.beta > 5 || p.alphaR < -1 || p.alphaR > 3) return 1e30; const v = modelJy(pts[i].lam, p); return Number.isFinite(v) ? v : 1e30; };
  // grid over temperature (and beta) with the amplitude solved linearly, then Levenberg-Marquardt from the best cell
  let best = { c: Infinity, q: [] as number[] };
  const radioPts = pts.filter((d) => ghzFromLamUm(d.lam) < 100 && d.lam > 3000), dustPts = pts.filter((d) => !(d.lam > 3000));
  const logS14 = radioPts.length ? Math.log10((radioPts.reduce((a, d) => a + (d.flux * 1e3) / (ghzFromLamUm(d.lam) / 1.4) ** -start.alphaR, 0) / radioPts.length)) : start.logS14;
  const q0 = (T: number, b: number, lm: number) => free.map((k) => (k === 'logM' ? lm : k === 'lnT' ? Math.log(T) : k === 'beta' ? b : k === 'logS14' ? logS14 : start.alphaR));
  const fitSet = dustPts.length >= 2 ? dustPts : pts;
  for (const b of opts.fitBeta ? [1, 1.5, 2, 2.5] : [start.beta]) for (let T = 8; T <= 120; T *= 1.12) {
    const p1 = { ...base, T, beta: b, logM: 0, radio: false }; let sw = 0, sx = 0;
    for (const d of fitSet) { const m = greybodyJy(d.lam, p1) + powerLawJy(d.lam, p1); if (!(m > 0)) continue; const w = 1 / (d.err * d.err); sw += w * m * m; sx += w * m * d.flux; }
    if (!(sw > 0)) continue; const amp = sx / sw; if (!(amp > 0)) continue;
    const q = q0(T, b, Math.log10(amp)); const c = pts.reduce((s, d, i) => s + ((d.flux - f(i, q)) / d.err) ** 2, 0); if (c < best.c) best = { c, q };
  }
  if (!Number.isFinite(best.c)) throw new Error('The model could not be matched to these points: check the units and the redshift.');
  const idx = pts.map((_, i) => i), w = pts.map((d) => 1 / (d.err * d.err));
  if (pts.length === free.length) { // exactly as many points as parameters: an exact solution, no errors
    const chi = (q: number[]) => pts.reduce((a, d, i) => a + ((d.flux - f(i, q)) / d.err) ** 2, 0);
    let q = best.q; for (let r = 0; r < 4; r++) q = nelderMead(chi, q, { xatol: 1e-13, fatol: 1e-20, maxIter: 4000 }).x;
    const nan = free.map(() => free.map(() => NaN));
    return { p: build(q), se: { logM: NaN, T: NaN, beta: NaN, logS14: NaN, alphaR: NaN }, chi2: chi(q), dof: 0, redchi2: NaN, converged: true, free, cov: nan };
  }
  const fit = levenbergMarquardt((i, q) => f(Math.round(i), q), idx, pts.map((d) => d.flux), best.q, { w, maxIter: 300 });
  const p = build(fit.p), chi2 = fit.sse, dof = fit.df;
  const sel = (k: Free) => { const i = free.indexOf(k); return i < 0 ? 0 : fit.se[i]; };
  const sT = Math.exp(fit.p[1]) * sel('lnT');
  // levenbergMarquardt scales covariance by s^2 (reduced chi2); undo that to use the given errors as 1-sigma
  const sc = fit.s > 0 ? 1 / fit.s : 1;
  return { p, se: { logM: sel('logM') * sc, T: sT * sc, beta: sel('beta') * sc, logS14: sel('logS14') * sc, alphaR: sel('alphaR') * sc }, chi2, dof, redchi2: dof > 0 ? chi2 / dof : NaN, converged: fit.converged, free, cov: fit.cov.map((r) => r.map((v) => v * sc * sc)) };
}

/** Derived quantities for a parameter set. */
export function derived(p: SedPars) {
  const Lir = bandLuminosity(p, 8, 1000), Ltir = bandLuminosity(p, 3, 1100), Lfir = bandLuminosity(p, 42.5, 122.5);
  const M = 10 ** p.logM, Dl = dL(p), tpeak = 2897.771955 / (p.cmb ? tDustZ(p.T, p.z, p.beta) : p.T);
  const out = { Dl, Lir, LirSun: Lir / L_SUN, Ltir, Lfir, M, sfrIR: sfrFromTIR(Ltir), peak: tpeak, L14: NaN, q: NaN, sfrRadio: NaN };
  if (p.radio) { out.L14 = radioL14(p); out.q = qIR(Lir, out.L14); out.sfrRadio = sfrFromRadio(out.L14); }
  return out;
}
