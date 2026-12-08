// #T1748 Stellar oscillations (asteroseismology basics). Plain TypeScript, no DOM. Frequencies in microhertz (uHz), times in days.
//
// Scaling relations (Kjeldsen and Bedding 1995, A&A 293, 87; Ulrich 1986): nu_max ~ g / sqrt(Teff) and Delta_nu ~ sqrt(mean density),
// scaled to the Sun (nu_max = 3090 uHz, Delta_nu = 135.1 uHz, Teff = 5772 K; Huber et al. 2011).
// Power spectrum: the generalised Lomb-Scargle periodogram of the pasted light curve (src/lib/sci/lombscargle.ts, as in the period finder),
// turned into a power density with Parseval's theorem. nu_max: the strongest power excess over a background found with a running median,
// seen through a Gaussian of the width of the oscillation envelope (FWHM = 0.66 nu_max^0.88, Mosser et al. 2012). Delta_nu: the
// autocorrelation of the background-divided spectrum over the envelope, near 0.263 nu_max^0.772 (Stello et al. 2009).
// Period spacing: the Rayleigh (coherence) test of mode periods P = 1/nu against trial spacings (Bedding et al. 2011, Nature 471, 608).
import { lombScargle } from './lombscargle.ts';

export const SUN = { numax: 3090, dnu: 135.1, teff: 5772, logg: 4.438 };
export interface Obs { numax: number; dnu: number; teff: number; eNumax?: number; eDnu?: number; eTeff?: number; fdnu?: number }
export interface Star { R: number; M: number; rho: number; logg: number; L: number; eR: number; eM: number; erho: number; elogg: number; eL: number }
export function scaling(o: Obs): Star {
  const f = o.fdnu ?? 1, a = o.numax / SUN.numax, b = o.dnu / (SUN.dnu * f), t = o.teff / SUN.teff;
  const R = a * b ** -2 * t ** 0.5, M = a ** 3 * b ** -4 * t ** 1.5, rho = b * b, logg = SUN.logg + Math.log10(a) + 0.5 * Math.log10(t), L = R * R * t ** 4;
  const en = (o.eNumax ?? 0) / o.numax, ed = (o.eDnu ?? 0) / o.dnu, et = (o.eTeff ?? 0) / o.teff;
  const rR = Math.hypot(en, 2 * ed, 0.5 * et), rM = Math.hypot(3 * en, 4 * ed, 1.5 * et);
  return { R, M, rho, logg, L, eR: R * rR, eM: M * rM, erho: rho * 2 * ed, elogg: Math.hypot(en, 0.5 * et) / Math.LN10, eL: L * Math.hypot(2 * rR, 4 * et) };
}
/** The reverse direction: what nu_max and Delta_nu to expect from a mass (solar), radius (solar) and Teff. */
export function expected(M: number, Rr: number, teff: number, fdnu = 1) {
  const t = teff / SUN.teff;
  return { numax: SUN.numax * M * Rr ** -2 * t ** -0.5, dnu: SUN.dnu * fdnu * Math.sqrt(M / Rr ** 3), logg: SUN.logg + Math.log10(M / (Rr * Rr)) };
}
export const dnuFromNumax = (numax: number) => 0.263 * numax ** 0.772;
export const envelopeFwhm = (numax: number) => 0.66 * numax ** 0.88;
/** Typical epsilon of the radial modes of red giants (Corsaro et al. 2012): 0.634 + 0.63 log10 Delta_nu. */
export const epsilonRG = (dnu: number) => 0.634 + 0.63 * Math.log10(dnu);

// ------------------------------------------------------------------ light curve to power density

export interface Spectrum { f: Float64Array; psd: Float64Array; df: number; T: number; N: number; variance: number; nyquist: number }
export interface Light { t: number[]; y: number[] }
const UHZ_PER_PERDAY = 1 / 0.0864;
/** Median cadence in seconds and the Nyquist frequency in uHz. */
export function cadence(t: number[]): { dt: number; nyquist: number } {
  const d: number[] = []; for (let i = 1; i < t.length; i++) d.push((t[i] - t[i - 1]) * 86400);
  d.sort((a, b) => a - b); const dt = d[Math.floor(d.length / 2)];
  return { dt, nyquist: 1e6 / (2 * dt) };
}
/** Power density in (flux units)^2 per uHz on a uniform grid, computed in chunks so a page can stay responsive. */
export async function powerSpectrum(lc: Light, fmin: number, fmax: number, oversample = 3, tick?: () => Promise<boolean | void>): Promise<Spectrum> {
  const N = lc.t.length;
  if (N < 20) throw new Error('Need at least 20 measurements');
  const T = Math.max(...lc.t) - Math.min(...lc.t); if (!(T > 0)) throw new Error('The times must cover some time');
  const Teff = T * N / (N - 1), df = 1 / (oversample * T) / UHZ_PER_PERDAY * 1; // uHz
  const dfDay = 1 / (oversample * T), a = fmin / UHZ_PER_PERDAY, b = fmax / UHZ_PER_PERDAY;
  if (!(b > a && a > 0)) throw new Error('The highest frequency must be above the lowest, and both above 0');
  const nf = Math.floor((b - a) / dfDay) + 1; if (nf < 10) throw new Error('The frequency range is too narrow for this length of data');
  const mean = lc.y.reduce((s, v) => s + v, 0) / N, variance = lc.y.reduce((s, v) => s + (v - mean) ** 2, 0) / N;
  if (!(variance > 0)) throw new Error('All the values are the same');
  const f = new Float64Array(nf), psd = new Float64Array(nf), chunk = 1200;
  for (let s = 0; s < nf; s += chunk) {
    const n = Math.min(chunk, nf - s);
    const p = lombScargle(lc.t, lc.y, null, a + s * dfDay, a + (s + Math.max(n - 1, 1)) * dfDay, Math.max(n, 2));
    for (let k = 0; k < n; k++) { f[s + k] = p.freq[k] * UHZ_PER_PERDAY; psd[s + k] = p.power[k] * variance * Teff / UHZ_PER_PERDAY; }
    if (tick && (await tick()) === false) throw new Error('Stopped');
  }
  const nyq = cadence(lc.t).nyquist;
  return { f, psd, df: dfDay * UHZ_PER_PERDAY, T, N, variance, nyquist: nyq };
}

/** Background: running median over +-0.25 dex, divided by ln 2 (the median of chi-squared with 2 degrees of freedom). */
export function background(s: Spectrum, halfDex = 0.25, perDecade = 40): Float64Array {
  const n = s.f.length, lo = s.f[0], hi = s.f[n - 1], nb = Math.max(4, Math.ceil(Math.log10(hi / lo) * perDecade) + 1), cx: number[] = [], cy: number[] = [];
  for (let i = 0; i < nb; i++) {
    const c = lo * Math.pow(hi / lo, i / (nb - 1)), a = c * 10 ** -halfDex, b = c * 10 ** halfDex;
    let i0 = lowerBound(s.f, a), i1 = lowerBound(s.f, b); if (i1 - i0 < 25) { i0 = Math.max(0, Math.min(n - 25, i0)); i1 = Math.min(n, i0 + 25); }
    const arr = Array.from(s.psd.subarray(i0, i1)).sort((x, y) => x - y);
    cx.push(Math.log(c)); cy.push(Math.log(Math.max(arr[Math.floor(arr.length / 2)], 1e-300) / Math.LN2));
  }
  const out = new Float64Array(n); let j = 0;
  for (let i = 0; i < n; i++) {
    const x = Math.log(s.f[i]); while (j < nb - 2 && cx[j + 1] < x) j++;
    const w = Math.min(1, Math.max(0, (x - cx[j]) / (cx[j + 1] - cx[j]))); out[i] = Math.exp(cy[j] * (1 - w) + cy[j + 1] * w);
  }
  return out;
}
function lowerBound(a: Float64Array, v: number) { let lo = 0, hi = a.length; while (lo < hi) { const m = (lo + hi) >> 1; if (a[m] < v) lo = m + 1; else hi = m; } return lo; }
export const snr = (s: Spectrum, bg: Float64Array) => Float64Array.from(s.psd, (p, i) => p / bg[i]);

/** nu_max: the centre of the strongest broad power excess, with its mean excess (1 = noise). */
export function findNumax(s: Spectrum, sn: Float64Array, fLow = 0): { numax: number; excess: number; curve: { f: number[]; v: number[] } } {
  const n = s.f.length, lo = Math.max(s.f[0], fLow || 4 / s.T * UHZ_PER_PERDAY), hi = s.f[n - 1], nc = 240, cf: number[] = [], cv: number[] = [];
  for (let i = 0; i < nc; i++) {
    const c = lo * Math.pow(hi / lo, i / (nc - 1)), sg = envelopeFwhm(c) / 2.355; let sw = 0, sv = 0;
    const i0 = lowerBound(s.f, c - 4 * sg), i1 = lowerBound(s.f, c + 4 * sg);
    for (let k = i0; k < Math.min(i1, n); k++) { const w = Math.exp(-0.5 * ((s.f[k] - c) / sg) ** 2); sw += w; sv += w * sn[k]; }
    cf.push(c); cv.push(sw > 0 ? sv / sw : 0);
  }
  let k = 0; cv.forEach((v, i) => { if (v > cv[k]) k = i; });
  let c = cf[k];
  if (k > 0 && k < nc - 1) { const y0 = Math.log(cv[k - 1]), y1 = Math.log(cv[k]), y2 = Math.log(cv[k + 1]), d = (y0 - y2) / (2 * (y0 - 2 * y1 + y2) || 1); if (Math.abs(d) < 1) c = Math.exp(Math.log(cf[k]) + d * Math.log(cf[1] / cf[0])); }
  return { numax: c, excess: cv[k], curve: { f: cf, v: cv } };
}

/** Delta_nu from the autocorrelation of the background-divided spectrum over the envelope around numax. */
export function findDnu(s: Spectrum, sn: Float64Array, numax: number): { dnu: number; strength: number; lags: number[]; acf: number[] } {
  const guess = dnuFromNumax(numax), w = Math.max(envelopeFwhm(numax), 3.5 * guess), n = s.f.length;
  const i0 = Math.max(0, lowerBound(s.f, numax - w)), i1 = Math.min(n, lowerBound(s.f, numax + w)), m = i1 - i0;
  const maxLag = Math.min(m - 2, Math.round(1.6 * guess / s.df));
  if (m < 20 || maxLag < 5) throw new Error('The envelope is too narrow in this spectrum to measure the large separation');
  let mean = 0; for (let k = i0; k < i1; k++) mean += sn[k]; mean /= m;
  const x = new Float64Array(m); for (let k = 0; k < m; k++) x[k] = sn[i0 + k] - mean;
  const acf: number[] = [], lags: number[] = []; let z = 0; for (let k = 0; k < m; k++) z += x[k] * x[k];
  for (let L = 0; L <= maxLag; L++) { let a = 0; for (let k = 0; k + L < m; k++) a += x[k] * x[k + L]; acf.push(a / z * m / (m - L)); lags.push(L * s.df); }
  let best = -1, bv = -Infinity;
  for (let L = 1; L < maxLag; L++) { const fr = lags[L] / guess; if (fr < 0.75 || fr > 1.25) continue; if (acf[L] > bv && acf[L] >= acf[L - 1] && acf[L] >= acf[L + 1]) { bv = acf[L]; best = L; } }
  if (best < 0) throw new Error('No clear regular spacing: the oscillations may be too weak or too noisy');
  const y0 = acf[best - 1], y1 = acf[best], y2 = acf[best + 1], d = (y0 - y2) / (2 * (y0 - 2 * y1 + y2) || 1);
  return { dnu: (best + (Math.abs(d) < 1 ? d : 0)) * s.df, strength: bv, lags, acf };
}

// ------------------------------------------------------------------ echelle diagram

export interface Echelle { x: number[]; y: number[]; z: Float64Array; nx: number; ny: number; shift: number; strongest: number }
/** Smoothed spectrum folded at dnu: one row per order, nx columns across one Delta_nu. z is row-major (row = order). */
export function echelle(s: Spectrum, sn: Float64Array, dnu: number, f0: number, f1: number, nx = 80, shift?: number): Echelle {
  const first = Math.floor(f0 / dnu), last = Math.ceil(f1 / dnu), ny = last - first;
  const raw = new Float64Array(nx * ny), cnt = new Float64Array(nx * ny);
  const i0 = lowerBound(s.f, first * dnu), i1 = Math.min(s.f.length, lowerBound(s.f, last * dnu));
  for (let k = i0; k < i1; k++) { const o = Math.floor(s.f[k] / dnu) - first, ph = (s.f[k] / dnu) - Math.floor(s.f[k] / dnu), c = Math.min(nx - 1, Math.floor(ph * nx)); raw[o * nx + c] += sn[k]; cnt[o * nx + c]++; }
  for (let i = 0; i < raw.length; i++) raw[i] = cnt[i] ? raw[i] / cnt[i] : 1;
  // the strongest ridge: the column with most power summed over the orders inside [f0, f1]
  const prof = new Float64Array(nx); for (let o = 0; o < ny; o++) for (let c = 0; c < nx; c++) prof[c] += raw[o * nx + c];
  let sm = new Float64Array(nx); for (let c = 0; c < nx; c++) sm[c] = prof[(c + nx - 1) % nx] + prof[c] + prof[(c + 1) % nx];
  let pk = 0; sm.forEach((v, c) => { if (v > sm[pk]) pk = c; });
  const strongest = (pk + 0.5) / nx, sh = shift ?? ((strongest - 0.5 + 1) % 1), z = new Float64Array(nx * ny), off = Math.round(sh * nx);
  for (let o = 0; o < ny; o++) for (let c = 0; c < nx; c++) z[o * nx + c] = raw[o * nx + (c + off) % nx];
  // light smoothing across columns (3 points)
  const z2 = new Float64Array(z.length); for (let o = 0; o < ny; o++) for (let c = 0; c < nx; c++) z2[o * nx + c] = (z[o * nx + (c + nx - 1) % nx] + 2 * z[o * nx + c] + z[o * nx + (c + 1) % nx]) / 4;
  return { x: Array.from({ length: nx }, (_, c) => ((c + 0.5) / nx) * dnu), y: Array.from({ length: ny }, (_, o) => (first + o) * dnu), z: z2, nx, ny, shift: sh, strongest };
}

// ------------------------------------------------------------------ peaks and period spacing

/** Local maxima of the spectrum between f0 and f1 whose power is at least `minSnr` times the background, strongest merged within `sep` uHz. */
export function pickPeaks(s: Spectrum, sn: Float64Array, f0: number, f1: number, minSnr: number, sep = 0): { f: number; snr: number }[] {
  const i0 = Math.max(1, lowerBound(s.f, f0)), i1 = Math.min(s.f.length - 1, lowerBound(s.f, f1)), out: { f: number; snr: number }[] = [];
  for (let k = i0; k < i1; k++) if (sn[k] >= minSnr && sn[k] >= sn[k - 1] && sn[k] > sn[k + 1]) {
    const y0 = sn[k - 1], y1 = sn[k], y2 = sn[k + 1], d = (y0 - y2) / (2 * (y0 - 2 * y1 + y2) || 1);
    out.push({ f: s.f[k] + (Math.abs(d) < 1 ? d * s.df : 0), snr: y1 });
  }
  const gap = sep || 2 * s.df, keep: { f: number; snr: number }[] = [];
  out.sort((a, b) => b.snr - a.snr).forEach((p) => { if (keep.every((q) => Math.abs(q.f - p.f) > gap)) keep.push(p); });
  return keep.sort((a, b) => a.f - b.f);
}
/** Period spacing (seconds) of a list of mode frequencies in uHz, by the Rayleigh coherence of the periods. */
export function periodSpacing(freqs: number[], lo = 30, hi = 400, step = 0.05) {
  const P = freqs.filter((f) => f > 0).map((f) => 1e6 / f).sort((a, b) => a - b), N = P.length;
  if (N < 4) throw new Error('Give at least 4 mode frequencies');
  const grid: number[] = [], R: number[] = []; let best = 0;
  for (let d = lo; d <= hi; d += step) {
    let c = 0, s = 0; for (const p of P) { const a = 2 * Math.PI * p / d; c += Math.cos(a); s += Math.sin(a); }
    grid.push(d); R.push((c * c + s * s) / N); if (R[R.length - 1] > R[best]) best = R.length - 1;
  }
  const z = R[best], gaps = P.slice(1).map((p, i) => p - P[i]);
  return { dPi: grid[best], z, coherence: z / N, grid, R, periods: P, gaps, N };
}
export function classify(dPi: number): string {
  if (dPi < 120) return 'a hydrogen-shell-burning red giant (ΔΠ₁ about 55 to 100 s)';
  if (dPi > 200) return 'a helium-core-burning (red clump) giant (ΔΠ₁ about 200 to 350 s)';
  return 'between the two groups: check the mode list';
}

// ------------------------------------------------------------------ simulated red giant (for the example and the checks)

export function rng(seed: number) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export interface Sim { numax: number; dnu: number; eps: number; dPi1: number; days: number; cadenceMin: number; noise: number; amp: number; seed: number }
export function simulate(p: Sim): { lc: Light; modes: { f: number; l: number; a: number }[] } {
  const rand = rng(p.seed), gauss = () => Math.sqrt(-2 * Math.log(1 - rand())) * Math.cos(2 * Math.PI * rand());
  const sg = envelopeFwhm(p.numax) / 2.355, d02 = 0.12 * p.dnu, modes: { f: number; l: number; a: number }[] = [];
  const env = (f: number) => p.amp * Math.exp(-0.5 * ((f - p.numax) / sg) ** 2);
  for (let n = Math.floor(p.numax / p.dnu - 6); n <= Math.ceil(p.numax / p.dnu + 6); n++) {
    const f0 = p.dnu * (n + p.eps); if (f0 <= 0) continue;
    modes.push({ f: f0, l: 0, a: env(f0) }); modes.push({ f: f0 - d02, l: 2, a: 0.6 * env(f0 - d02) });
    // l = 1: modes evenly spaced in period around the pure p-mode at f0 + Delta_nu / 2, brighter the nearer they sit to it
    const fp = f0 + p.dnu / 2, half = 0.5 * p.dnu;
    const Pc = 1e6 / fp, k0 = Math.round(Pc / p.dPi1);
    for (let k = k0 - 30; k <= k0 + 30; k++) { const f = 1e6 / (k * p.dPi1 + 0.37 * p.dPi1); if (Math.abs(f - fp) > half) continue; modes.push({ f, l: 1, a: 1.3 * env(f) / (1 + ((f - fp) / (0.25 * p.dnu)) ** 2) }); }
  }
  const N = Math.round(p.days * 1440 / p.cadenceMin), t: number[] = [], y: number[] = [], ph = modes.map(() => rand() * 2 * Math.PI);
  for (let i = 0; i < N; i++) {
    const ti = i * p.cadenceMin / 1440, ts = ti * 86400; let v = 0;
    modes.forEach((m, j) => { v += m.a * Math.sin(2 * Math.PI * m.f * 1e-6 * ts + ph[j]); });
    t.push(ti); y.push(v + p.noise * gauss());
  }
  return { lc: { t, y }, modes };
}
