// Allan deviation and its relatives for clock, oscillator and sensor noise: ADEV, overlapping ADEV,
// modified ADEV (MDEV), time deviation (TDEV), Hadamard (HDEV, overlapping), total deviation, with
// noise identification, equivalent degrees of freedom and chi-square confidence intervals, drift
// removal and seeded power-law noise generators. Plain TypeScript, no DOM; typed arrays throughout so
// a million points take a fraction of a second.
//
// Methods: W. J. Riley, "Handbook of Frequency Stability Analysis", NIST SP 1065 (2008); Riley and
// Greenhall, "Power law noise identification using the lag 1 autocorrelation", EFTF (2004); Greenhall
// and Riley, "Uncertainty of stability variances based on finite differences", PTTI (2003); Kasdin,
// "Discrete simulation of colored noise and stochastic processes and 1/f^alpha power law noise
// generation", Proc. IEEE 83 (1995). Checked against the Python package allantools on the same data.
import { DIST, quantile, rng } from './distributions.ts';
import { fft } from './dsp.ts';

export type Kind = 'adev' | 'oadev' | 'mdev' | 'tdev' | 'hdev' | 'ohdev' | 'totdev';
export const KINDS: { id: Kind; name: string; long: string }[] = [
  { id: 'adev', name: 'ADEV', long: 'Allan deviation (non-overlapping)' },
  { id: 'oadev', name: 'OADEV', long: 'Overlapping Allan deviation' },
  { id: 'mdev', name: 'MDEV', long: 'Modified Allan deviation' },
  { id: 'tdev', name: 'TDEV', long: 'Time deviation (seconds)' },
  { id: 'hdev', name: 'HDEV', long: 'Hadamard deviation (non-overlapping)' },
  { id: 'ohdev', name: 'OHDEV', long: 'Overlapping Hadamard deviation' },
  { id: 'totdev', name: 'TOTDEV', long: 'Total deviation' },
];

// ---------------------------------------------------------------------------------------------
// Reading a column of numbers

export type Columns = { headers: string[]; cols: Float64Array[]; rows: number; bad: number };
/** Numbers from pasted text or a CSV file, one Float64Array per column. Fast enough for a million rows. */
export function readColumns(text: string): Columns {
  const lines = text.split('\n');
  let sep: string | RegExp = /[\s,;]+/;
  for (const l of lines) { const t = l.trim(); if (!t || t[0] === '#') continue; sep = t.includes('\t') ? '\t' : t.includes(';') ? ';' : t.includes(',') ? ',' : /\s+/; break; }
  let headers: string[] = [], width = 0, started = false, bad = 0;
  const rows: number[][] = [];
  const buf: Float64Array[] = [];
  let n = 0;
  for (let li = 0; li < lines.length; li++) {
    const t = lines[li].trim();
    if (!t || t[0] === '#') continue;
    const cells = t.split(sep as string);
    if (!started) {
      started = true;
      width = cells.length;
      if (cells.some((c) => c.trim() !== '' && Number.isNaN(+c.trim().replace(/[−–]/g, '-')))) { headers = cells.map((c, i) => c.trim().replace(/^"|"$/g, '') || `Column ${i + 1}`); for (let i = 0; i < width; i++) buf.push(new Float64Array(1024)); continue; }
      headers = cells.map((_, i) => `Column ${i + 1}`);
      for (let i = 0; i < width; i++) buf.push(new Float64Array(1024));
    }
    if (n >= buf[0].length) for (let i = 0; i < width; i++) { const nb = new Float64Array(buf[i].length * 2); nb.set(buf[i]); buf[i] = nb; }
    let ok = true;
    for (let i = 0; i < width; i++) {
      const c = cells[i]; let v = c === undefined ? NaN : +c;
      if (Number.isNaN(v) && c !== undefined) v = +c.trim().replace(/[−–]/g, '-').replace(/,/g, '.');
      if (Number.isNaN(v)) ok = false;
      buf[i][n] = v;
    }
    if (!ok) bad++;
    n++;
  }
  void rows;
  return { headers, cols: buf.map((b) => b.slice(0, n)), rows: n, bad };
}

// ---------------------------------------------------------------------------------------------
// Phase and frequency

/** Phase (time error, s) from fractional frequency y with sample interval tau0; the first phase value is 0. */
export function freqToPhase(y: Float64Array, tau0: number): Float64Array {
  const x = new Float64Array(y.length + 1);
  let s = 0;
  for (let i = 0; i < y.length; i++) { s += y[i]; x[i + 1] = s * tau0; }
  return x;
}
/** Fractional frequency from phase: y_i = (x_{i+1} - x_i) / tau0. */
export function phaseToFreq(x: Float64Array, tau0: number): Float64Array {
  const y = new Float64Array(Math.max(0, x.length - 1));
  for (let i = 0; i < y.length; i++) y[i] = (x[i + 1] - x[i]) / tau0;
  return y;
}

/** Least-squares polynomial (degree 0 to 2) in the sample index; returns the residuals and the coefficients in powers of the index. */
export function detrend(v: Float64Array, deg: number): { out: Float64Array; coef: number[] } {
  const n = v.length, out = new Float64Array(n);
  if (n < deg + 2 || deg < 0) { out.set(v); return { out, coef: [] }; }
  const c = (n - 1) / 2, h = Math.max(1, n / 2); // u = (i - c)/h in [-1, 1]
  const p = deg + 1;
  const A = Array.from({ length: p }, () => new Array(p).fill(0)), b = new Array(p).fill(0);
  const pw = new Array(2 * p).fill(0);
  for (let i = 0; i < n; i++) {
    const u = (i - c) / h; let q = 1;
    for (let k = 0; k < 2 * p - 1; k++) { pw[k] += q; q *= u; }
    q = 1;
    for (let k = 0; k < p; k++) { b[k] += q * v[i]; q *= u; }
  }
  for (let r = 0; r < p; r++) for (let s = 0; s < p; s++) A[r][s] = pw[r + s];
  const a = solve(A, b);
  for (let i = 0; i < n; i++) { const u = (i - c) / h; let q = 1, f = 0; for (let k = 0; k < p; k++) { f += a[k] * q; q *= u; } out[i] = v[i] - f; }
  // Convert to powers of the sample index: sum a_k ((i - c)/h)^k.
  const coef = new Array(p).fill(0);
  for (let k = 0; k < p; k++) for (let j = 0; j <= k; j++) coef[j] += a[k] * binom(k, j) * Math.pow(-c, k - j) / Math.pow(h, k);
  return { out, coef };
}
function binom(n: number, k: number) { let r = 1; for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i; return r; }
function solve(A: number[][], b: number[]): number[] {
  const n = b.length, M = A.map((r, i) => [...r, b[i]]);
  for (let i = 0; i < n; i++) {
    let piv = i; for (let r = i + 1; r < n; r++) if (Math.abs(M[r][i]) > Math.abs(M[piv][i])) piv = r;
    [M[i], M[piv]] = [M[piv], M[i]];
    const d = M[i][i] || 1e-300;
    for (let r = i + 1; r < n; r++) { const f = M[r][i] / d; for (let k = i; k <= n; k++) M[r][k] -= f * M[i][k]; }
  }
  const x = new Array(n).fill(0);
  for (let i = n - 1; i >= 0; i--) { let s = M[i][n]; for (let k = i + 1; k < n; k++) s -= M[i][k] * x[k]; x[i] = s / (M[i][i] || 1e-300); }
  return x;
}

export type Drift = { type: 'none' | 'linear-frequency' | 'quadratic-phase'; /** fractional frequency per second */ rate: number; /** fractional frequency offset at the first sample */ offset: number };
/**
 * Remove a frequency offset and linear frequency drift. For frequency data a straight line is
 * removed; for phase data a parabola (its curvature is the drift, its slope the offset). The
 * input arrays are not changed.
 */
export function removeDrift(data: Float64Array, dataType: 'phase' | 'freq', tau0: number): { data: Float64Array; drift: Drift } {
  if (dataType === 'freq') {
    const { out, coef } = detrend(data, 1);
    return { data: out, drift: { type: 'linear-frequency', offset: coef[0] ?? 0, rate: (coef[1] ?? 0) / tau0 } };
  }
  const { out, coef } = detrend(data, 2);
  // x(t) = x0 + y0 t + (D/2) t^2 with t = i tau0
  return { data: out, drift: { type: 'quadratic-phase', offset: (coef[1] ?? 0) / tau0, rate: (2 * (coef[2] ?? 0)) / (tau0 * tau0) } };
}

// ---------------------------------------------------------------------------------------------
// Averaging factors

export type TauMode = 'octave' | 'decade' | 'all';
/** The averaging factors m (tau = m tau0) for a record of N phase points. */
export function averagingFactors(N: number, mode: TauMode, mMax?: number): number[] {
  const top = Math.max(1, Math.floor(mMax ?? (N - 1) / 4));
  const out: number[] = [];
  if (mode === 'octave') for (let m = 1; m <= top; m *= 2) out.push(m);
  else if (mode === 'decade') for (let d = 1; d <= top; d *= 10) for (const k of [1, 2, 4]) if (d * k <= top) out.push(d * k);
  else {
    if (top <= 400) for (let m = 1; m <= top; m++) out.push(m);
    else { const seen = new Set<number>(); for (let i = 0; i < 400; i++) seen.add(Math.max(1, Math.round(Math.exp((Math.log(top) * i) / 399)))); out.push(...[...seen].sort((a, b) => a - b)); }
  }
  return out;
}

// ---------------------------------------------------------------------------------------------
// The estimators. x is phase in seconds (N points), m the averaging factor, tau0 the sample interval.

/** Number of terms in the sum for each estimator (what Stable32 calls the number of analysis points). */
export function termCount(kind: Kind, N: number, m: number): number {
  switch (kind) {
    case 'adev': return Math.floor((N - 1 - 2 * m) / m) + 1;
    case 'oadev': return N - 2 * m;
    case 'mdev': case 'tdev': return N - 3 * m + 1;
    case 'hdev': return Math.floor((N - 1 - 3 * m) / m) + 1;
    case 'ohdev': return N - 3 * m;
    case 'totdev': return N - 2;
  }
}

/** One deviation at averaging factor m, or NaN if the record is too short. */
export function deviation(x: Float64Array, tau0: number, m: number, kind: Kind): number {
  const N = x.length, tau = m * tau0;
  if (m < 1 || termCount(kind, N, m) < 1) return NaN;
  if (kind === 'adev' || kind === 'oadev') {
    const step = kind === 'adev' ? m : 1, last = N - 2 * m;
    let s = 0, n = 0;
    for (let i = 0; i < last; i += step) { const d = x[i + 2 * m] - 2 * x[i + m] + x[i]; s += d * d; n++; }
    return Math.sqrt(s / (2 * n * tau * tau));
  }
  if (kind === 'hdev' || kind === 'ohdev') {
    const step = kind === 'hdev' ? m : 1, last = N - 3 * m;
    let s = 0, n = 0;
    for (let i = 0; i < last; i += step) { const d = x[i + 3 * m] - 3 * x[i + 2 * m] + 3 * x[i + m] - x[i]; s += d * d; n++; }
    return Math.sqrt(s / (6 * n * tau * tau));
  }
  if (kind === 'mdev' || kind === 'tdev') {
    const L = N - 3 * m + 1; // number of windows
    let w = 0;
    for (let i = 0; i < m; i++) w += x[i + 2 * m] - 2 * x[i + m] + x[i];
    let s = w * w;
    for (let j = 1; j < L; j++) {
      w += (x[j + m - 1 + 2 * m] - 2 * x[j + m - 1 + m] + x[j + m - 1]) - (x[j - 1 + 2 * m] - 2 * x[j - 1 + m] + x[j - 1]);
      s += w * w;
    }
    const mdev = Math.sqrt(s / (2 * m * m * tau * tau * L));
    return kind === 'mdev' ? mdev : (tau * mdev) / Math.sqrt(3);
  }
  // Total deviation: the record is extended at both ends by reflection about its end points (odd reflection).
  const ext = (k: number) => (k < 0 ? 2 * x[0] - x[-k] : k > N - 1 ? 2 * x[N - 1] - x[2 * (N - 1) - k] : x[k]);
  let s = 0;
  for (let i = 1; i < N - 1; i++) { const d = ext(i - m) - 2 * x[i] + ext(i + m); s += d * d; }
  return Math.sqrt(s / (2 * tau * tau * (N - 2)));
}

/** Longest usable averaging factor for an estimator. */
export function maxFactor(kind: Kind, N: number): number {
  if (kind === 'totdev') return Math.floor((N - 1) / 2);
  const d = kind === 'hdev' || kind === 'ohdev' ? 3 : kind === 'mdev' || kind === 'tdev' ? 3 : 2;
  return Math.floor((N - 1) / d);
}

// ---------------------------------------------------------------------------------------------
// Noise identification by the lag-1 autocorrelation (Riley and Greenhall 2004)

function lag1(v: Float64Array): number {
  const n = v.length; let mu = 0;
  for (let i = 0; i < n; i++) mu += v[i];
  mu /= n;
  let a = 0, b = 0;
  for (let i = 0; i < n - 1; i++) { a += (v[i] - mu) * (v[i + 1] - mu); b += (v[i] - mu) * (v[i] - mu); }
  b += (v[n - 1] - mu) * (v[n - 1] - mu);
  return a / b;
}
export type NoiseId = { alpha: number; alphaInt: number; d: number; rho: number };
/**
 * Slope alpha of the frequency noise spectrum S_y(f) ~ f^alpha at averaging factor m
 * (2 white PM, 1 flicker PM, 0 white FM, -1 flicker FM, -2 random-walk FM), or null if fewer than 30
 * points are left after averaging. `data` is phase (s) or fractional frequency.
 */
export function noiseId(data: Float64Array, dataType: 'phase' | 'freq', m: number, dmin = 0, dmax = 2): NoiseId | null {
  let v: Float64Array;
  if (dataType === 'phase') {
    if (m > 1) { const n = Math.ceil(data.length / m); v = new Float64Array(n); for (let i = 0; i < n; i++) v[i] = data[i * m]; } else v = data;
    if (v.length < 30) return null;
    v = detrend(v, 2).out;
  } else {
    const n = Math.floor(data.length / m); v = new Float64Array(n);
    for (let i = 0; i < n; i++) { let s = 0; for (let k = 0; k < m; k++) s += data[i * m + k]; v[i] = s / m; }
    if (v.length < 30) return null;
    v = detrend(v, 1).out;
  }
  let d = 0;
  for (;;) {
    const r1 = lag1(v), rho = r1 / (1 + r1);
    if (d >= dmin && (rho < 0.25 || d >= dmax)) {
      const add = dataType === 'phase' ? 2 : 0, p = -2 * (rho + d);
      return { alpha: p + add, alphaInt: Math.round(-Math.round(2 * rho) - 2 * d) + add, d, rho };
    }
    const w = new Float64Array(v.length - 1);
    for (let i = 0; i < w.length; i++) w[i] = v[i + 1] - v[i];
    v = w; d++;
    if (v.length < 8) return null;
  }
}

// ---------------------------------------------------------------------------------------------
// Equivalent degrees of freedom (Greenhall and Riley 2003) and confidence intervals

function sw(t: number, alpha: number): number {
  const a = Math.abs(t);
  switch (alpha) {
    case 2: return -a;
    case 1: return t === 0 ? 0 : t * t * Math.log(a);
    case 0: return a * a * a;
    case -1: return t === 0 ? 0 : t ** 4 * Math.log(a);
    case -2: return a ** 5;
    case -3: return t === 0 ? 0 : t ** 6 * Math.log(a);
    case -4: return a ** 7;
    default: return NaN;
  }
}
function sx(t: number, F: number, alpha: number): number {
  if (F === Infinity) return sw(t, alpha + 2);
  return F * F * (2 * sw(t, alpha) - sw(t - 1 / F, alpha) - sw(t + 1 / F, alpha));
}
function sz(t: number, F: number, alpha: number, d: number): number {
  if (d === 1) return 2 * sx(t, F, alpha) - sx(t - 1, F, alpha) - sx(t + 1, F, alpha);
  if (d === 2) return 6 * sx(t, F, alpha) - 4 * sx(t - 1, F, alpha) - 4 * sx(t + 1, F, alpha) + sx(t - 2, F, alpha) + sx(t + 2, F, alpha);
  return 20 * sx(t, F, alpha) - 15 * sx(t - 1, F, alpha) - 15 * sx(t + 1, F, alpha) + 6 * sx(t - 2, F, alpha) + 6 * sx(t + 2, F, alpha) - sx(t - 3, F, alpha) - sx(t + 3, F, alpha);
}
function basicSum(J: number, M: number, S: number, F: number, alpha: number, d: number): number {
  let sum = sz(0, F, alpha, d) ** 2 + (1 - J / M) * sz(J / S, F, alpha, d) ** 2;
  for (let j = 1; j < J; j++) sum += 2 * (1 - j / M) * sz(j / S, F, alpha, d) ** 2;
  return sum;
}
// Large-sample coefficients (a0, a1) from Greenhall and Riley (2003): inverse edf ~ (a0 - a1/r)/r.
const TABLE1: Record<number, [number, number][]> = {
  2: [[2 / 3, 1 / 3], [7 / 9, 1 / 2], [22 / 25, 2 / 3]],
  1: [[0.84, 0.345], [0.997, 0.616], [1.141, 0.843]],
  0: [[1.079, 0.368], [1.033, 0.607], [1.184, 0.848]],
  [-1]: [[-1, -1], [1.048, 0.534], [1.18, 0.816]],
  [-2]: [[-1, -1], [1.302, 0.535], [1.175, 0.777]],
  [-3]: [[-1, -1], [-1, -1], [1.194, 0.703]],
  [-4]: [[-1, -1], [-1, -1], [1.489, 0.702]],
};
const TABLE2: Record<number, [number, number][]> = {
  2: [[3 / 2, 1 / 2], [35 / 18, 1], [231 / 100, 3 / 2]],
  1: [[78.6, 25.2], [790, 410], [9950, 6520]],
  0: [[2 / 3, 1 / 6], [2 / 3, 1 / 3], [7 / 9, 1 / 2]],
  [-1]: [[-1, -1], [0.852, 0.375], [0.997, 0.617]],
  [-2]: [[-1, -1], [1.079, 0.368], [1.033, 0.607]],
  [-3]: [[-1, -1], [-1, -1], [1.053, 0.553]],
  [-4]: [[-1, -1], [-1, -1], [1.302, 0.535]],
};
const TABLE3: [number, number][] = [[6, 4], [15.23, 12], [47.8, 40]];
const choose = (n: number, k: number) => binom(n, k);

/**
 * Equivalent degrees of freedom of an Allan-type variance for power-law noise alpha (+2 to -4).
 * d = 1 first difference, 2 Allan, 3 Hadamard; m averaging factor; N phase points.
 */
export function edfGreenhall(alpha: number, d: 1 | 2 | 3, m: number, N: number, overlapping: boolean, modified: boolean): number {
  alpha = Math.round(alpha);
  alpha = Math.max(alpha, 2 - 2 * d); // the variance only exists for alpha + 2d > 1: use the steepest allowed
  const F = modified ? 1 : m, S = overlapping ? m : 1;
  const L = m / F + m * d, M = 1 + Math.floor((S * (N - L)) / m), J = Math.min(M, (d + 1) * S), Jmax = 100, r = M / S;
  if (!(M >= 1)) return NaN;
  const col = d - 1;
  if (modified) {
    if (J <= Jmax) return (sz(0, 1, alpha, d) ** 2 * M) / basicSum(J, M, S, 1, alpha, d);
    const [a0, a1] = TABLE1[alpha][col];
    if (r > d + 1) return r / (a0 - a1 / r);
    const mp = Jmax / r;
    return (sz(0, 1, alpha, d) ** 2 * Jmax) / basicSum(Jmax, Jmax, mp, 1, alpha, d);
  }
  if (alpha <= 0) {
    if (J <= Jmax) {
      const mp = m * (d + 1) <= Jmax ? m : Infinity;
      return (sz(0, mp, alpha, d) ** 2 * M) / basicSum(J, M, S, mp, alpha, d);
    }
    const [a0, a1] = TABLE2[alpha][col];
    if (r > d + 1) return r / (a0 - a1 / r);
    const mp = Jmax / r;
    return (sz(0, Infinity, alpha, d) ** 2 * Jmax) / basicSum(Jmax, Jmax, mp, Infinity, alpha, d);
  }
  if (alpha === 1) {
    if (J <= Jmax) return (sz(0, m, 1, d) ** 2 * M) / basicSum(J, M, S, m, 1, d);
    const [a0, a1] = TABLE2[1][col], [b0, b1] = TABLE3[col];
    if (r > d + 1) return (b0 + b1 * Math.log(m)) ** 2 * r / (a0 - a1 / r);
    const mp = Jmax / r;
    return ((b0 + b1 * Math.log(m)) ** 2 * Jmax) / basicSum(Jmax, Jmax, mp, mp, 1, d);
  }
  // alpha = 2, white phase noise
  if (Math.ceil(r) > d) { const a0 = choose(4 * d, 2 * d) / choose(2 * d, d) ** 2, a1 = d / 2; return M / (a0 - a1 / r); }
  return (sz(0, m, 2, d) ** 2 * M) / basicSum(J, M, S, m, 2, d);
}

/** edf of total deviation (NIST SP 1065 Table 7: b N/m - c for white FM, flicker FM and random-walk FM). */
function edfTotal(N: number, m: number, alpha: number): number {
  const t: Record<number, [number, number]> = { 0: [1.5, 0], [-1]: [1.17, 0.22], [-2]: [0.93, 0.36] };
  const bc = t[Math.max(-2, Math.min(0, alpha))];
  return bc[0] * (N / m) - bc[1];
}

export function edfFor(kind: Kind, alpha: number, m: number, N: number): number {
  const d = kind === 'hdev' || kind === 'ohdev' ? 3 : 2;
  if (kind === 'totdev') return edfTotal(N, m, alpha);
  return edfGreenhall(alpha, d as 2 | 3, m, N, kind !== 'adev' && kind !== 'hdev', kind === 'mdev' || kind === 'tdev');
}

/** Confidence interval of a deviation from its equivalent degrees of freedom (chi-square, SP 1065 eq. 45). */
export function confidence(dev: number, edf: number, level = 0.6827): [number, number] {
  if (!(edf > 0) || !Number.isFinite(dev)) return [NaN, NaN];
  const lo = quantile(DIST.chi2, { k: edf }, (1 - level) / 2), hi = quantile(DIST.chi2, { k: edf }, (1 + level) / 2);
  return [dev * Math.sqrt(edf / hi), dev * Math.sqrt(edf / lo)];
}

// ---------------------------------------------------------------------------------------------
// A whole analysis

export type Row = { m: number; tau: number; n: number; dev: Partial<Record<Kind, number>>; alpha: number | null; edf: number; lo: number; hi: number; /** noise id came from a shorter tau */ carried: boolean };
export type Analysis = { tau0: number; N: number; rows: Row[]; kinds: Kind[]; ci: Kind; level: number; drift: Drift | null };

/**
 * Deviation of the chosen kinds at every averaging factor. `ci` is the kind whose noise type and
 * confidence interval are reported. Input is phase (s) or fractional frequency; drift is optional.
 */
export function analyse(input: Float64Array, dataType: 'phase' | 'freq', tau0: number, kinds: Kind[], opts: { mode?: TauMode; removeDrift?: boolean; ci?: Kind; level?: number; maxM?: number } = {}): Analysis {
  if (!(tau0 > 0)) throw new Error('The sample interval must be greater than 0.');
  let data = input, drift: Drift | null = null;
  if (opts.removeDrift) { const r = removeDrift(input, dataType, tau0); data = r.data; drift = r.drift; }
  const x = dataType === 'phase' ? data : freqToPhase(data, tau0);
  const N = x.length;
  if (N < 8) throw new Error('Need at least 8 points.');
  // Subtract the straight line through the end points: it changes none of these deviations, but keeps the numbers small.
  const xc = new Float64Array(N), slope = (x[N - 1] - x[0]) / (N - 1);
  for (let i = 0; i < N; i++) xc[i] = x[i] - x[0] - slope * i;
  const ci = opts.ci ?? kinds[0] ?? 'oadev', level = opts.level ?? 0.6827, all = kinds.includes(ci) ? kinds : [...kinds, ci];
  const mode = opts.mode ?? 'octave';
  const top = Math.min(opts.maxM ?? Infinity, Math.floor((N - 1) / 4));
  const ms = averagingFactors(N, mode, Math.max(1, top)).filter((m) => all.some((k) => termCount(k, N, m) >= 1));
  const rows: Row[] = [];
  let lastAlpha: number | null = null;
  const dmax = ci === 'hdev' || ci === 'ohdev' ? 3 : 2;
  for (const m of ms) {
    const dev: Partial<Record<Kind, number>> = {};
    for (const k of all) dev[k] = deviation(xc, tau0, m, k);
    const id = dataType === 'phase' ? noiseId(xc, 'phase', m, 0, dmax) : noiseId(data, 'freq', m, 0, dmax);
    let carried = false, alpha = id ? id.alphaInt : null;
    if (alpha === null) { alpha = lastAlpha; carried = true; } else lastAlpha = alpha;
    let edf = NaN, lo = NaN, hi = NaN;
    if (alpha !== null && Number.isFinite(dev[ci]!)) {
      const a = Math.max(Math.min(alpha, 2), ci === 'hdev' || ci === 'ohdev' ? -4 : -2);
      edf = edfFor(ci, a, m, N);
      if (edf > 0) [lo, hi] = confidence(dev[ci]!, edf, level);
    }
    rows.push({ m, tau: m * tau0, n: termCount(ci, N, m), dev, alpha, edf, lo, hi, carried });
  }
  return { tau0, N, rows, kinds, ci, level, drift };
}

/** Slope of log(deviation) against log(tau) for power-law noise alpha, for each kind of deviation. */
export function slopeFor(kind: Kind, alpha: number): number {
  const adev: Record<number, number> = { 2: -1, 1: -1, 0: -0.5, [-1]: 0, [-2]: 0.5, [-3]: 1, [-4]: 1.5 };
  const mdev: Record<number, number> = { 2: -1.5, 1: -1, 0: -0.5, [-1]: 0, [-2]: 0.5, [-3]: 1, [-4]: 1.5 };
  if (kind === 'mdev') return mdev[alpha];
  if (kind === 'tdev') return mdev[alpha] + 1;
  return adev[alpha];
}
export const NOISE_NAMES: Record<number, string> = { 2: 'white phase noise', 1: 'flicker phase noise', 0: 'white frequency noise', [-1]: 'flicker frequency noise', [-2]: 'random-walk frequency noise', [-3]: 'flicker-walk frequency noise', [-4]: 'random-run frequency noise' };

/**
 * Noise level h_alpha (one-sided S_y(f) = h_alpha f^alpha) implied by an Allan deviation at tau, for the
 * five usual noise types. White and flicker phase noise need the measurement bandwidth f_h = 1/(2 tau0).
 */
export function noiseLevel(alpha: number, adev: number, tau: number, tau0: number): number {
  const v = adev * adev, fh = 1 / (2 * tau0);
  switch (alpha) {
    case 2: return (v * 4 * Math.PI * Math.PI * tau * tau) / (3 * fh);
    case 1: return (v * 4 * Math.PI * Math.PI * tau * tau) / (1.038 + 3 * Math.log(2 * Math.PI * fh * tau));
    case 0: return 2 * v * tau;
    case -1: return v / (2 * Math.LN2);
    case -2: return (3 * v) / (2 * Math.PI * Math.PI * tau);
    default: return NaN;
  }
}

// ---------------------------------------------------------------------------------------------
// Noise generators

export type NoiseSpec = { /** exponent of S_y = h f^alpha: 2, 1, 0, -1, -2 */ alpha: number; /** level h_alpha */ h: number };
/** Gaussian numbers by the polar Box-Muller method from a seeded generator. */
function gauss(n: number, u: () => number): Float64Array {
  const out = new Float64Array(n);
  for (let i = 0; i < n; i += 2) { const r = Math.sqrt(-2 * Math.log(u())), t = 2 * Math.PI * u(); out[i] = r * Math.cos(t); if (i + 1 < n) out[i + 1] = r * Math.sin(t); }
  return out;
}
/** Coloured noise with spectrum ~ f^-beta from white noise by fractional integration (Kasdin and Walter), via FFT convolution. */
export function colouredNoise(n: number, beta: number, sigma: number, u: () => number): Float64Array {
  const w = gauss(n, u);
  if (beta === 0) { for (let i = 0; i < n; i++) w[i] *= sigma; return w; }
  let size = 1; while (size < 2 * n) size <<= 1;
  const hr = new Float64Array(size), hi = new Float64Array(size), wr = new Float64Array(size), wi = new Float64Array(size);
  hr[0] = 1;
  for (let k = 1; k < n; k++) hr[k] = (hr[k - 1] * (beta / 2 + k - 1)) / k;
  wr.set(w);
  fft(hr, hi); fft(wr, wi);
  for (let i = 0; i < size; i++) { const a = hr[i] * wr[i] - hi[i] * wi[i], b = hr[i] * wi[i] + hi[i] * wr[i]; hr[i] = a; hi[i] = -b; }
  fft(hr, hi); // conjugate trick: inverse FFT = conj(FFT(conj(X))) / size
  const out = new Float64Array(n);
  for (let i = 0; i < n; i++) out[i] = (hr[i] / size) * sigma;
  return out;
}

export type GenSpec = { N: number; tau0: number; seed: number; noises: NoiseSpec[]; /** fractional frequency offset */ offset?: number; /** linear frequency drift, 1/s */ drift?: number };
/** Simulated clock: phase x (N points) and fractional frequency y (N - 1 points) with the stated power-law noises. */
export function generate(spec: GenSpec): { x: Float64Array; y: Float64Array } {
  const { N, tau0 } = spec, u = rng(spec.seed >>> 0);
  const x = new Float64Array(N);
  for (const nz of spec.noises) {
    if (!(nz.h > 0)) continue;
    let comp: Float64Array;
    if (nz.alpha <= 0) {
      const sigma = Math.sqrt(nz.h / (2 * tau0 * Math.pow(2 * Math.PI * tau0, nz.alpha)));
      const y = colouredNoise(N - 1, -nz.alpha, sigma, u);
      comp = freqToPhase(y, tau0);
    } else {
      const beta = 2 - nz.alpha, sigma = Math.sqrt((nz.h * Math.pow(2 * Math.PI * tau0, beta)) / (8 * Math.PI * Math.PI * tau0));
      comp = colouredNoise(N, beta, sigma, u);
    }
    for (let i = 0; i < N; i++) x[i] += comp[i];
  }
  const y0 = spec.offset ?? 0, D = spec.drift ?? 0;
  if (y0 || D) for (let i = 0; i < N; i++) { const t = i * tau0; x[i] += y0 * t + 0.5 * D * t * t; }
  return { x, y: phaseToFreq(x, tau0) };
}

/** Theoretical Allan deviation of a single power-law noise (SP 1065 Table 3), for checking and for the slope lines. */
export function theoryAdev(alpha: number, h: number, tau: number, tau0: number): number {
  const fh = 1 / (2 * tau0);
  switch (alpha) {
    case 2: return Math.sqrt((3 * fh * h) / (4 * Math.PI * Math.PI * tau * tau));
    case 1: return Math.sqrt((h * (1.038 + 3 * Math.log(2 * Math.PI * fh * tau))) / (4 * Math.PI * Math.PI * tau * tau));
    case 0: return Math.sqrt(h / (2 * tau));
    case -1: return Math.sqrt(2 * Math.LN2 * h);
    case -2: return Math.sqrt(((2 * Math.PI * Math.PI) / 3) * h * tau);
    default: return NaN;
  }
}

/** Sample interval from a time column: the median spacing, with the largest relative deviation from it. */
export function intervalFromTimes(t: Float64Array): { tau0: number; spread: number } | null {
  if (t.length < 3) return null;
  const d: number[] = [];
  const step = Math.max(1, Math.floor(t.length / 20000));
  for (let i = 1; i < t.length; i += step) d.push(t[i] - t[i - 1]);
  d.sort((a, b) => a - b);
  const med = d[d.length >> 1];
  if (!(med > 0)) return null;
  let worst = 0;
  for (let i = 1; i < t.length; i++) worst = Math.max(worst, Math.abs((t[i] - t[i - 1]) / med - 1));
  return { tau0: med, spread: worst };
}
