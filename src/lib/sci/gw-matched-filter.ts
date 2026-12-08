// Matched filtering for compact-binary gravitational waves: TaylorF2 inspiral templates (non-spinning to 3.5PN, plus the leading aligned
// spin-orbit term), analytic detector noise curves, optimal SNR, horizon distance, an FFT matched filter on simulated coloured noise and a
// chirp-mass grid search. Plain TypeScript, no DOM. Masses in solar masses (detector frame), distances in Mpc, frequencies in Hz.
// Method: Sathyaprakash and Schutz (2009), Living Reviews in Relativity 12, 2; Arun et al. (2009), Phys. Rev. D 80, 124018 (TaylorF2 phasing);
// Allen et al. (2012), Phys. Rev. D 85, 122006 (FINDCHIRP matched-filter statistic, same normalisation).
import { fft } from './phfft.ts';
import { rng } from './optimisation-solver.ts';
import { TSUN, MPC, chirpMass, eta as etaOf, fIsco, tau as tauLO } from './phgw.ts';
import { comoving } from './gravitational-lensing.ts';

export { TSUN, chirpMass, fIsco };
const C = 299792458, EULER = 0.5772156649015329;

// ---------- noise curves: one-sided power spectral density S_h(f), 1/Hz ----------
export type NoiseId = 'aligo' | 'iligo' | 'et' | 'ce' | 'white' | 'custom';
export const NOISE_INFO: { id: NoiseId; name: string; note: string }[] = [
  { id: 'aligo', name: 'Advanced LIGO, design (analytic fit)', note: 'S = 1e-49 [x^-4.14 - 5 x^-2 + 111 (1 - x^2 + x^4/2) / (1 + x^2/2)], x = f / 215 Hz; valid above about 10 Hz (form of Sathyaprakash and Schutz 2009).' },
  { id: 'iligo', name: 'Initial LIGO (analytic fit)', note: 'S = 9e-46 [(4.49 x)^-56 + 0.16 x^-4.52 + 0.52 + 0.32 x^2], x = f / 150 Hz; valid above about 40 Hz.' },
  { id: 'et', name: 'Einstein Telescope-like (simplified)', note: 'A smooth model, not the official curve: floor 3e-25 /sqrt(Hz) between 15 and 600 Hz, a steep wall below 15 Hz, a slow rise above 600 Hz. Paste the official curve for exact work.' },
  { id: 'ce', name: 'Cosmic Explorer-like (simplified)', note: 'A smooth model, not the official curve: floor 4e-25 /sqrt(Hz) between 8 and 700 Hz, a wall below 8 Hz, a rise above 700 Hz. Paste the official curve for exact work.' },
  { id: 'white', name: 'White noise (flat), 1e-23 /sqrt(Hz)', note: 'Constant S = 1e-46 per Hz: the textbook case, where the SNR can be written in closed form.' },
  { id: 'custom', name: 'My own curve (paste f and ASD)', note: 'Two columns: frequency in Hz and the amplitude spectral density in 1/sqrt(Hz). Log-log interpolation; outside the pasted range the detector is blind.' },
];
const wall = (f: number, floor: number, fs: number, k: number, fh: number) => floor * floor * (Math.pow(fs / f, k) + 1 + (f / fh) ** 2);
export function noiseAt(id: Exclude<NoiseId, 'custom'>, f: number): number {
  if (id === 'aligo') { const x = f / 215; return 1e-49 * (Math.pow(x, -4.14) - 5 * x ** -2 + (111 * (1 - x * x + x ** 4 / 2)) / (1 + (x * x) / 2)); }
  if (id === 'iligo') { const x = f / 150; return 9e-46 * (Math.pow(4.49 * x, -56) + 0.16 * Math.pow(x, -4.52) + 0.52 + 0.32 * x * x); }
  if (id === 'et') return wall(f, 3e-25, 15, 8, 600);
  if (id === 'ce') return wall(f, 4e-25, 8, 8, 700);
  return 1e-46;
}
export type Noise = (f: number) => number;
export const noiseFn = (id: Exclude<NoiseId, 'custom'>): Noise => (f) => noiseAt(id, f);
/** A noise curve from pasted (f, ASD) rows: log-log interpolation; Infinity (blind) outside the range. Returns a message if the rows are unusable. */
export function customNoise(rows: [number, number][]): Noise | string {
  const r = rows.filter((p) => p[0] > 0 && p[1] > 0 && Number.isFinite(p[0]) && Number.isFinite(p[1])).sort((a, b) => a[0] - b[0]);
  if (r.length < 3) return 'Paste at least 3 rows of frequency (Hz) and amplitude spectral density (1/sqrt(Hz)); both must be greater than 0.';
  for (let i = 1; i < r.length; i++) if (r[i][0] === r[i - 1][0]) return 'Two rows have the same frequency.';
  const lf = r.map((p) => Math.log(p[0])), la = r.map((p) => Math.log(p[1]));
  return (f) => {
    const x = Math.log(f); if (x < lf[0] || x > lf[lf.length - 1]) return Infinity;
    let lo = 0, hi = lf.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (lf[m] <= x) lo = m; else hi = m; }
    const t = (x - lf[lo]) / (lf[hi] - lf[lo]); return Math.exp(2 * (la[lo] + t * (la[hi] - la[lo])));
  };
}

// ---------- TaylorF2 ----------
export type Binary = { m1: number; m2: number; chi1?: number; chi2?: number; order?: number };
export const total = (b: Binary) => b.m1 + b.m2;
/** Spin-orbit parameter beta (Arun et al. 2009) for aligned dimensionless spins. */
export function betaSO(b: Binary): number {
  const M = total(b), e = etaOf(b.m1, b.m2), x1 = b.m1 / M, x2 = b.m2 / M;
  return ((113 * x1 * x1 + 75 * e) * (b.chi1 ?? 0) + (113 * x2 * x2 + 75 * e) * (b.chi2 ?? 0)) / 12;
}
/** The PN series coefficients alpha_k of the SPA phase, k = 0..7 (index k), with beta added to the 1.5PN term; index 5 and 6 carry their log terms separately. */
export function phasing(eta: number, beta = 0) {
  const a = [1, 0, (20 / 9) * (743 / 336 + (11 / 4) * eta), -16 * Math.PI + 4 * beta,
    10 * (3058673 / 1016064 + (5429 / 1008) * eta + (617 / 144) * eta * eta), Math.PI * (38645 / 756 - (65 / 9) * eta),
    11583231236531 / 4694215680 - (640 * Math.PI ** 2) / 3 - (6848 * EULER) / 21 + eta * (-15737765635 / 3048192 + (2255 * Math.PI ** 2) / 12) + (76055 * eta * eta) / 1728 - (127825 * eta ** 3) / 1296,
    Math.PI * (77096675 / 254016 + (378515 * eta) / 1512 - (74045 * eta * eta) / 756)];
  return { a, a5log: 3 * a[5], a6log: -6848 / 21 };
}
/** SPA phase Psi(f) of the TaylorF2 waveform h~ = A f^-7/6 exp(i Psi), with tc = 0 and phi_c = 0 (add 2 pi f tc - phi_c): -pi/4 + 3/(128 eta v^5) sum alpha_k v^k, v = (pi M f)^(1/3). order = PN order x 2 (0 to 7). */
export function psiF2(f: number, b: Binary): number {
  const M = total(b) * TSUN, e = etaOf(b.m1, b.m2), v = Math.cbrt(Math.PI * M * f), P = phasing(e, betaSO(b)), n = b.order ?? 7, vl = 1 / Math.sqrt(6);
  let s = 1;
  for (let k = 2; k <= n; k++) {
    let c = P.a[k]; const vk = v ** k;
    if (k === 5) c += P.a5log * Math.log(v / vl); // alpha5 (1 + 3 ln(v/v_lso))
    if (k === 6) c += P.a6log * Math.log(4 * v);
    s += c * vk;
  }
  return -Math.PI / 4 + (3 / (128 * e * v ** 5)) * s;
}
/** |h~(f)| for an optimally oriented (face-on, overhead) source at distance D (Mpc): sqrt(5/24) pi^(-2/3) (G Mc / c^3)^(5/6) (c / D) f^(-7/6), in 1/Hz. */
export function ampF2(f: number, Mc: number, D: number): number { return Math.sqrt(5 / 24) * Math.pow(Math.PI, -2 / 3) * Math.pow(Mc * TSUN, 5 / 6) * (C / (D * MPC)) * Math.pow(f, -7 / 6); }
/** Orientation factor on the amplitude: 1 optimal; sqrt(F+^2 (1 + cos^2 i)^2 / 4 + Fx^2 cos^2 i) in general; 0.4 is the rms over sky and orientation. */
export const orientation = (incDeg: number, fp: number, fx: number) => { const c = Math.cos((incDeg * Math.PI) / 180); return Math.sqrt((fp * fp * (1 + c * c) ** 2) / 4 + fx * fx * c * c); };

// ---------- SNR ----------
export type Setup = { bin: Binary; D: number; noise: Noise; flow: number; fhigh?: number; orient?: number };
const simpson = (f: (x: number) => number, a: number, b: number, n = 2000) => { const h = (b - a) / n; let s = f(a) + f(b); for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * f(a + i * h); return (s * h) / 3; };
export const fCut = (s: Setup) => Math.min(s.fhigh ?? Infinity, fIsco(total(s.bin)));
/** Optimal matched-filter SNR: rho^2 = 4 integral |h~|^2 / S df from flow up to the ISCO frequency (or fhigh). */
export function optimalSnr(s: Setup): number {
  const hi = fCut(s); if (!(hi > s.flow)) return 0;
  const Mc = chirpMass(s.bin.m1, s.bin.m2), o = s.orient ?? 1;
  const g = (lf: number) => { const f = Math.exp(lf), S = s.noise(f); return S === Infinity ? 0 : (4 * (o * ampF2(f, Mc, s.D)) ** 2 * f) / S; };
  return Math.sqrt(Math.max(0, simpson(g, Math.log(s.flow), Math.log(hi), 3000)));
}
/** SNR accumulated from flow up to each frequency in fs (ascending). */
export function cumulativeSnr(s: Setup, fs: number[]): number[] {
  const Mc = chirpMass(s.bin.m1, s.bin.m2), o = s.orient ?? 1; let acc = 0, prev = s.flow, gp = 0;
  const g = (f: number) => { const S = s.noise(f); return S === Infinity ? 0 : (4 * (o * ampF2(f, Mc, s.D)) ** 2) / S; };
  gp = g(prev);
  return fs.map((f) => { if (f <= prev) return Math.sqrt(acc); const n = 40, h = (f - prev) / n; for (let i = 0; i < n; i++) { const a = prev + i * h, b = a + h, m = (a + b) / 2; acc += ((g(a) + 4 * g(m) + g(b)) * h) / 6; } prev = f; return Math.sqrt(acc); });
}
/** Distance (Mpc) at which the optimal SNR equals threshold: the horizon distance (rho scales as 1/D). */
export const horizon = (s: Setup, threshold = 8) => { const r = optimalSnr({ ...s, D: 1 }); return r / threshold; };
/** Luminosity distance in Mpc for redshift z (flat LCDM). */
export const lumDist = (z: number, H0 = 70, Om = 0.3) => (1 + z) * comoving(z, { H0, Om });
/** Horizon redshift for source-frame masses: the z at which the SNR with detector-frame masses (1+z) m and luminosity distance D_L(z) falls to the threshold. null if above zMax. */
export function horizonRedshift(s: Setup, threshold = 8, H0 = 70, Om = 0.3, zMax = 100): number | null {
  const rho = (z: number) => optimalSnr({ ...s, bin: { ...s.bin, m1: s.bin.m1 * (1 + z), m2: s.bin.m2 * (1 + z) }, D: lumDist(z, H0, Om) });
  if (rho(1e-3) < threshold) return 0; if (rho(zMax) > threshold) return null;
  let lo = 1e-3, hi = zMax; for (let i = 0; i < 60; i++) { const m = Math.sqrt(lo * hi); if (rho(m) > threshold) lo = m; else hi = m; }
  return Math.sqrt(lo * hi);
}
/** Number of cycles and duration from flow to the ISCO, leading order. */
export const durationLO = (s: Setup) => tauLO(s.flow, chirpMass(s.bin.m1, s.bin.m2));

// ---------- matched filter on simulated noise ----------
export type FilterOpts = { bin: Binary; D: number; noise: Noise; flow: number; orient?: number; seed: number; addNoise: boolean; phase0?: number; gridSpan: number; gridN: number; template?: Binary };
export type FilterResult = {
  fs: number; T: number; N: number; tc: number; sigma: number; rhoOpt: number;
  tWhite: number[]; white: number[]; tSnr: number[]; snr: number[]; peak: { snr: number; t: number };
  gridMc: number[]; gridSnr: number[]; bestMc: number; trueMc: number; expected: number;
};
const nextPow2 = (x: number) => 2 ** Math.ceil(Math.log2(x));
export function runFilter(o: FilterOpts): FilterResult | string {
  const { bin } = o, M = total(bin), Mc = chirpMass(bin.m1, bin.m2), e = etaOf(bin.m1, bin.m2);
  if (!(bin.m1 > 0 && bin.m2 > 0 && o.D > 0 && o.flow > 0)) return 'Masses, distance and the lowest frequency must be greater than 0.';
  const fmax = fIsco(M); if (!(fmax > o.flow * 1.05)) return `The binary merges (ISCO at ${fmax.toFixed(1)} Hz) before the lowest frequency of ${o.flow} Hz, so there is no inspiral to filter. Lower the starting frequency or the masses.`;
  const dur = tauLO(o.flow, Mc);
  const fs = Math.min(8192, Math.max(512, nextPow2(2.2 * fmax))), T = Math.max(16, nextPow2(1.3 * dur + 4));
  if (T * fs > 2 ** 21) return `The signal lasts about ${dur.toFixed(0)} s from ${o.flow} Hz, which is too long to simulate here. Raise the starting frequency (a neutron-star pair from 30 Hz is about 1 minute).`;
  const N = T * fs, df = 1 / T, kLo = Math.ceil(o.flow / df), kHi = Math.min(N / 2 - 1, Math.floor(fmax / df)), tc = T - 1.5, R = rng(o.seed), amp = o.orient ?? 1, ph0 = o.phase0 ?? 0.7;
  const S = new Float64Array(N / 2); for (let k = kLo; k <= kHi; k++) S[k] = o.noise(k * df);
  const usable = (k: number) => Number.isFinite(S[k]) && S[k] > 0;
  // data = noise + signal (one-sided spectrum on bins kLo..kHi)
  const dRe = new Float64Array(N), dIm = new Float64Array(N), sRe = new Float64Array(N / 2), sIm = new Float64Array(N / 2);
  for (let k = kLo; k <= kHi; k++) {
    if (!usable(k)) continue;
    const f = k * df, a = amp * ampF2(f, Mc, o.D), ps = psiF2(f, bin) + 2 * Math.PI * f * tc - ph0;
    sRe[k] = a * Math.cos(ps); sIm[k] = a * Math.sin(ps);
    const sd = o.addNoise ? Math.sqrt((S[k] * T) / 4) : 0;
    dRe[k] = sRe[k] + sd * R.n(); dIm[k] = sIm[k] + sd * R.n();
  }
  // whitened time series: Re FFT(d / sqrt(S)), scaled to unit noise variance
  const wRe = new Float64Array(N), wIm = new Float64Array(N); let K = 0;
  for (let k = kLo; k <= kHi; k++) if (usable(k)) { const w = 1 / Math.sqrt(S[k]); wRe[k] = dRe[k] * w; wIm[k] = dIm[k] * w; K++; }
  fft(wRe, wIm); const wn = (2 * df) / Math.sqrt(df * Math.max(K, 1));
  const dt = 1 / fs, tOf = (j: number) => j * dt;
  // matched filter with one template
  const filter = (tb: Binary) => {
    const Mct = chirpMass(tb.m1, tb.m2), hRe = new Float64Array(N / 2), hIm = new Float64Array(N / 2); let s2 = 0;
    const xRe = new Float64Array(N), xIm = new Float64Array(N);
    for (let k = kLo; k <= kHi; k++) {
      if (!usable(k)) continue;
      const f = k * df, a = ampF2(f, Mct, o.D), ps = psiF2(f, tb), c = Math.cos(ps), s = Math.sin(ps);
      hRe[k] = a * c; hIm[k] = a * s; s2 += (a * a) / S[k];
      // X = d conj(h) / S
      xRe[k] = (dRe[k] * hRe[k] + dIm[k] * hIm[k]) / S[k]; xIm[k] = (dIm[k] * hRe[k] - dRe[k] * hIm[k]) / S[k];
    }
    const sigma = Math.sqrt(4 * df * s2); fft(xRe, xIm);
    const snr = new Float64Array(N); let best = 0, bj = 0;
    for (let j = 0; j < N; j++) { const v = (4 * df * Math.hypot(xRe[j], xIm[j])) / sigma; snr[j] = v; if (v > best) { best = v; bj = j; } }
    return { snr, best, bj, sigma };
  };
  const tb: Binary = o.template ?? bin, main = filter(tb);
  // downsample series for plotting: whitened data over the last stretch, SNR over the whole segment (max pooling)
  const wStart = Math.max(0, Math.floor((tc - Math.min(T - 2, dur + 1.5)) * fs)), tWhite: number[] = [], white: number[] = [], step = Math.max(1, Math.floor(((T - wStart * dt) * fs) / 1800));
  for (let j = wStart; j < N; j += step) { tWhite.push(tOf(j)); white.push(wRe[j] * wn); }
  const tSnr: number[] = [], snrS: number[] = [], st = Math.max(1, Math.floor(N / 2000));
  for (let j = 0; j < N; j += st) { let m = 0; for (let i = j; i < Math.min(N, j + st); i++) if (main.snr[i] > m) m = main.snr[i]; tSnr.push(tOf(j)); snrS.push(m); }
  // chirp-mass grid at the template's mass ratio
  const eT = etaOf(tb.m1, tb.m2), McT = chirpMass(tb.m1, tb.m2), gridMc: number[] = [], gridSnr: number[] = [];
  for (let i = 0; i < o.gridN; i++) {
    const m = McT * (1 + o.gridSpan * (o.gridN > 1 ? (2 * i) / (o.gridN - 1) - 1 : 0)), Mt = m * Math.pow(eT, -0.6), r = Math.sqrt(Math.max(1 - 4 * eT, 0));
    const t2: Binary = { ...tb, m1: (Mt * (1 + r)) / 2, m2: (Mt * (1 - r)) / 2 };
    gridMc.push(m); gridSnr.push(filter(t2).best);
  }
  const bi = gridSnr.indexOf(Math.max(...gridSnr));
  return { fs, T, N, tc, sigma: main.sigma, rhoOpt: main.sigma * amp, tWhite, white, tSnr, snr: snrS, peak: { snr: main.best, t: tOf(main.bj) }, gridMc, gridSnr, bestMc: gridMc[bi], trueMc: Mc, expected: optimalSnr({ bin, D: o.D, noise: o.noise, flow: o.flow, orient: o.orient }) };
}

/** A noise function from an id and (for 'custom') pasted rows of (f, ASD); a message if the rows are unusable. Handy for web workers, which cannot be sent functions. */
export function noiseFrom(id: NoiseId, rows: [number, number][] = []): Noise | string { return id === 'custom' ? customNoise(rows) : noiseFn(id); }
