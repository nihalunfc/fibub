// Transmission spectra of exoplanet atmospheres, the parametric way: scale height, a scattering slope, absorption bands
// described by a centre, a width and a height in scale heights (no line lists or opacity tables), a grey cloud deck,
// the Transmission and Emission Spectroscopy Metrics of Kempton et al. (2018) and a photon-noise estimate.
// Plain TypeScript, no DOM.

/** CODATA 2018 (the values scipy.constants carries) and the IAU 2015 nominal radii and masses parameters (Resolution B3). */
export const KB = 1.380649e-23, G = 6.6743e-11, AMU = 1.66053906660e-27, H_PL = 6.62607015e-34, C_LIGHT = 299792458;
export const R_JUP = 7.1492e7, R_EARTH = 6.3781e6, R_SUN = 6.957e8, GM_JUP = 1.2668653e17, GM_EARTH = 3.986004e14;
export const M_JUP = GM_JUP / G, M_EARTH = GM_EARTH / G, PC = 3.0856775814913673e16;

export type Planet = { Rp: number; Mp: number; Teq: number; mu: number; Rs: number };
/** Surface gravity (m/s^2) from the planet's mass (kg) and radius (m). */
export const gravity = (Mp: number, Rp: number) => (G * Mp) / (Rp * Rp);
/** Scale height H = k T / (mu m_u g) in metres. */
export const scaleHeight = (T: number, mu: number, g: number) => (KB * T) / (mu * AMU * g);

export type Band = { name: string; centre: number; fwhm: number; height: number };
export type Model = {
  Rp: number; H: number; Rs: number;
  /** Slope alpha: radius changes by alpha H per e-fold of wavelength (-4 for Rayleigh scattering). 0 for none. */
  alpha: number; lamRef: number;
  bands: Band[];
  /** Grey cloud top pressure and the pressure at the base radius, in the same unit (bar). cloud <= 0 or undefined means no deck. */
  cloudP?: number; refP: number;
};
const FWHM_TO_SIGMA = 1 / (2 * Math.sqrt(2 * Math.LN2));
/** Atmospheric extra radius (in scale heights) at wavelength lam (micron), before the cloud deck. */
export function heightsAt(lam: number, m: Pick<Model, 'alpha' | 'lamRef' | 'bands'>): number {
  let z = m.alpha * Math.log(lam / m.lamRef);
  for (const b of m.bands) { const s = b.fwhm * FWHM_TO_SIGMA; z += b.height * Math.exp(-0.5 * ((lam - b.centre) / s) ** 2); }
  return z;
}
/** Smooth maximum of a and b with smoothing width eps (same unit). */
export const softMax = (a: number, b: number, eps: number) => 0.5 * (a + b + Math.sqrt((a - b) ** 2 + eps * eps));
/** Effective planet radius (m) at wavelength lam (micron): continuum + features, floored by a grey cloud deck. */
export function radiusAt(lam: number, m: Model): number {
  const z = heightsAt(lam, m);
  if (m.cloudP && m.cloudP > 0) { const deck = Math.log(m.refP / m.cloudP); return m.Rp + m.H * softMax(z, deck, 0.25); }
  return m.Rp + m.H * z;
}
/** Transit depth (fraction). */
export const depthAt = (lam: number, m: Model) => (radiusAt(lam, m) / m.Rs) ** 2;
/** Transit depth change for one scale height of extra atmosphere: 2 H Rp / Rs^2 (the "feature size"). */
export const featureSize = (H: number, Rp: number, Rs: number) => (2 * H * Rp) / (Rs * Rs);

/** Log-spaced wavelength grid (micron) at resolving power R. */
export function grid(lo: number, hi: number, R: number): number[] {
  const out: number[] = [], f = 1 + 1 / R; for (let l = lo; l <= hi * 1.0000001; l *= f) out.push(l); return out;
}

// ---- metrics (Kempton et al. 2018, PASP 130, 114401)
/** Scale factor of the TSM by planet radius in Earth radii (Table 1). Above 10 R_earth the paper gives none; the 4-10 value is used and flagged. */
export function tsmScale(rEarth: number): { s: number; inRange: boolean } {
  if (rEarth < 1.5) return { s: 0.190, inRange: true };
  if (rEarth < 2.75) return { s: 1.26, inRange: true };
  if (rEarth < 4) return { s: 1.28, inRange: true };
  if (rEarth < 10) return { s: 1.15, inRange: true };
  return { s: 1.15, inRange: false };
}
/** TSM = S Rp^3 Teq / (Mp Rs^2) 10^(-mJ/5), with Rp, Mp in Earth units and Rs in solar radii. */
export function tsm(RpEarth: number, MpEarth: number, Teq: number, RsSun: number, mJ: number) {
  const { s, inRange } = tsmScale(RpEarth);
  return { value: (s * RpEarth ** 3 * Teq) / (MpEarth * RsSun ** 2) * 10 ** (-mJ / 5), inRange, scale: s };
}
/** Planck function B_lambda (W m^-2 sr^-1 m^-1) for lambda in metres. */
export const planckLam = (lam: number, T: number) => (2 * H_PL * C_LIGHT ** 2) / lam ** 5 / Math.expm1((H_PL * C_LIGHT) / (lam * KB * T));
/** ESM = 4.29e6 B(7.5 um, 1.10 Teq) / B(7.5 um, Teff) (Rp/Rs)^2 10^(-mK/5). */
export function esm(Rp: number, Rs: number, Teq: number, Teff: number, mK: number) {
  const lam = 7.5e-6;
  return 4.29e6 * (planckLam(lam, 1.1 * Teq) / planckLam(lam, Teff)) * (Rp / Rs) ** 2 * 10 ** (-mK / 5);
}
/** The suggested TSM cut-off: 10 below 1.5 Earth radii, 90 from 1.5 to 10. Other sizes have none. */
export const tsmCutoff = (rEarth: number) => (rEarth < 1.5 ? 10 : rEarth <= 10 ? 90 : NaN);

// ---- photon noise
export type Observer = { area: number; eff: number; duration: number; transits: number; floorPpm: number; Teff: number; Rs: number; dist: number };
/** One-sigma noise (fraction of the flux) on a transit depth in a bin of width lam/R at wavelength lam (micron): in-transit and an equal out-of-transit time, photons only, plus a floor in quadrature. */
export function depthNoise(lam: number, R: number, o: Observer): number {
  const l = lam * 1e-6, dl = l / R;
  const Fl = Math.PI * planckLam(l, o.Teff) * (o.Rs / o.dist) ** 2; // W m^-2 per m at the telescope
  const photons = (Fl * dl * o.area * o.eff * o.duration * 3600 * l) / (H_PL * C_LIGHT);
  const ph = Math.sqrt(2 / photons) / Math.sqrt(o.transits);
  return Math.hypot(ph, o.floorPpm * 1e-6 / Math.sqrt(o.transits));
}
/** Bin a model onto resolving power R between lo and hi (micron): centre, mean depth, noise. */
export function binned(m: Model, o: Observer, lo: number, hi: number, R: number) {
  const edges = grid(lo, hi, R), out: { lam: number; depth: number; sigma: number }[] = [];
  for (let k = 0; k + 1 < edges.length; k++) {
    const a = edges[k], b = edges[k + 1]; let s = 0; const sub = 5;
    for (let j = 0; j < sub; j++) s += depthAt(a + ((b - a) * (j + 0.5)) / sub, m);
    const lam = Math.sqrt(a * b); out.push({ lam, depth: s / sub, sigma: depthNoise(lam, R, o) });
  }
  return out;
}
/** Detection significance of the spectrum against the best flat line: sqrt of the chi-squared difference. */
export function significance(bins: { depth: number; sigma: number }[]): number {
  let sw = 0, s = 0; for (const b of bins) { const w = 1 / (b.sigma * b.sigma); sw += w; s += w * b.depth; }
  const mean = s / sw; let c = 0; for (const b of bins) c += ((b.depth - mean) / b.sigma) ** 2; return Math.sqrt(c);
}
/** Significance of one absorber: chi-squared difference between the full model and the model without it, summed over the bins. */
export function bandSignificance(m: Model, o: Observer, lo: number, hi: number, R: number, k: number): number {
  const full = binned(m, o, lo, hi, R), without = binned({ ...m, bands: m.bands.filter((_, i) => i !== k) }, o, lo, hi, R);
  let c = 0; full.forEach((b, i) => (c += ((b.depth - without[i].depth) / b.sigma) ** 2)); return Math.sqrt(c);
}
