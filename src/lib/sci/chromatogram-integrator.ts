// Chromatogram peak integration (plain TypeScript, no DOM): Savitzky-Golay smoothing, baselines (linear between valleys,
// asymmetric least squares, rolling minimum), derivative peak detection, drop-line / valley-to-valley / tangent-skim
// integration, USP peak measures, resolution, and a linear calibration for quantitation.
import { savgol, alsBaseline, spacing, resample } from './signal-smoother.ts';

export type BaselineKind = 'linear' | 'als' | 'rolling' | 'none';
export type Mode = 'drop' | 'valley' | 'tangent';
export type Params = {
  window: number; order: number; baseline: BaselineKind; lambda: number; asym: number; rollWindow: number;
  /** minimum peak height above the baseline, in signal units */ minHeight: number;
  /** minimum slope as a percentage of the steepest slope in the run */ slopePct: number;
  /** minimum width at half height, in time units */ minWidth: number;
  mode: Mode; /** a neighbour smaller than this fraction of its parent is a rider (tangent skim) */ riderRatio: number;
  /** integrate the smoothed trace instead of the raw one */ smoothedArea: boolean;
};
export const DEFAULTS: Params = { window: 11, order: 3, baseline: 'als', lambda: 1e6, asym: 0.001, rollWindow: 0, minHeight: 0, slopePct: 1, minWidth: 0, mode: 'drop', riderRatio: 0.2, smoothedArea: false };
export type Edits = { add: number[]; remove: number[]; split: number[] };
export const noEdits = (): Edits => ({ add: [], remove: [], split: [] });

export type Peak = {
  n: number; i: number; t: number; height: number; start: number; end: number; tStart: number; tEnd: number;
  fusedLeft: boolean; fusedRight: boolean; skim: 'none' | 'rider' | 'parent'; manual: boolean;
  area: number; areaPct: number; w50: number; w10: number; w5: number; tailing: number; asymmetry: number; plates: number; platesTangent: number; platesMoment: number; sn: number; resolution: number;
  baseStart: number; baseEnd: number;
};
export type Result = { t: number[]; y: number[]; smooth: number[]; baseline: number[]; corrected: number[]; peaks: Peak[]; noise: number; /** robust SD of raw minus smoothed trace: the noise a detector shows, used for S/N */ noiseRaw: number; resampled: boolean };

const median = (v: number[]) => { const a = v.filter(Number.isFinite).sort((p, q) => p - q), n = a.length; return n ? (n % 2 ? a[(n - 1) / 2] : (a[n / 2 - 1] + a[n / 2]) / 2) : NaN; };
/** Rolling minimum then a moving average over the same window, the usual quick baseline. */
export function rollingBaseline(y: number[], w: number): number[] {
  const n = y.length, h = Math.max(1, Math.floor(w / 2)), mn = new Array(n);
  for (let i = 0; i < n; i++) { let m = Infinity; for (let j = Math.max(0, i - h); j <= Math.min(n - 1, i + h); j++) if (y[j] < m) m = y[j]; mn[i] = m; }
  const out = new Array(n);
  for (let i = 0; i < n; i++) { let s = 0, c = 0; for (let j = Math.max(0, i - h); j <= Math.min(n - 1, i + h); j++) { s += mn[j]; c++; } out[i] = s / c; }
  return out;
}
const interp = (xs: number[], ys: number[], x: number) => { if (x <= xs[0]) return ys[0]; for (let k = 1; k < xs.length; k++) if (x <= xs[k]) return ys[k - 1] + ((ys[k] - ys[k - 1]) * (x - xs[k - 1])) / (xs[k] - xs[k - 1] || 1); return ys[ys.length - 1]; };

type Raw = { i: number; start: number; end: number; h: number };
/** Apex, boundaries (walking down both sides until the trace stops falling or reaches ~0.5 % of the height). */
function bounds(c: number[], i: number): { start: number; end: number } {
  const n = c.length, edge = 0.005 * c[i]; let l = i, r = i;
  while (l > 0 && c[l - 1] < c[l] && c[l] > edge) l--;
  while (r < n - 1 && c[r + 1] < c[r] && c[r] > edge) r++;
  return { start: l, end: r };
}
function findPeaks(t: number[], c: number[], d1: number[], P: Params, dt: number): Raw[] {
  const n = c.length, slopeMax = Math.max(...d1.map(Math.abs)) || 1, slopeThr = (P.slopePct / 100) * slopeMax, out: Raw[] = [];
  for (let i = 1; i < n - 1; i++) {
    if (!(c[i] > c[i - 1] && c[i] >= c[i + 1]) || c[i] <= P.minHeight || c[i] <= 0) continue;
    let steep = 0; for (let j = Math.max(0, i - 12); j < i; j++) steep = Math.max(steep, d1[j]); if (steep < slopeThr) continue;
    const b = bounds(c, i); out.push({ i, start: b.start, end: b.end, h: c[i] });
  }
  void t; void dt; return out;
}
function widthAt(t: number[], c: number[], i: number, start: number, end: number, frac: number): { w: number; front: number; back: number } {
  const lvl = c[i] * frac; let l = i, r = i;
  while (l > start && c[l] > lvl) l--; while (r < end && c[r] > lvl) r++;
  const tl = c[l] > lvl ? t[l] : t[l] + ((lvl - c[l]) / (c[l + 1] - c[l] || 1)) * (t[l + 1] - t[l]), tr = c[r] > lvl ? t[r] : t[r - 1] + ((c[r - 1] - lvl) / (c[r - 1] - c[r] || 1)) * (t[r] - t[r - 1]);
  return { w: tr - tl, front: t[i] - tl, back: tr - t[i] };
}
const refine = (t: number[], s: number[], i: number) => { if (i <= 0 || i >= s.length - 1) return t[i]; const a = s[i - 1], b = s[i], c = s[i + 1], den = a - 2 * b + c; return den < 0 ? t[i] + (0.5 * (a - c)) / den * (t[1] - t[0]) : t[i]; };

export function integrate(tIn: number[], yIn: number[], P: Params = DEFAULTS, edits: Edits = noEdits()): Result {
  if (tIn.length !== yIn.length || tIn.length < 5) throw new Error('A chromatogram needs at least 5 points.');
  let t = tIn.slice(), y = yIn.slice(), resampled = false; const sp = spacing(t);
  if (!sp.increasing) throw new Error('Time must increase from row to row.');
  if (!sp.even) { const r = resample(t, y, t.length); t = r.x; y = r.y; resampled = true; }
  const n = t.length, dt = (t[n - 1] - t[0]) / (n - 1);
  let w = Math.max(3, Math.floor(P.window) | 1); if (w > n) w = (n % 2 ? n : n - 1); const ord = Math.min(P.order, w - 1);
  const s = savgol(y, w, ord, 0, dt), d1 = savgol(y, w, Math.min(Math.max(ord, 2), w - 1), 1, dt);
  const roll = P.rollWindow > 0 ? P.rollWindow : Math.max(11, Math.round(n / 8)) | 1;
  const baseOf = (kind: BaselineKind): number[] => kind === 'none' ? new Array(n).fill(0) : kind === 'als' ? alsBaseline(s, P.lambda, P.asym) : kind === 'rolling' ? rollingBaseline(s, roll) : rollingBaseline(s, roll);
  let bl = baseOf(P.baseline);
  let c = s.map((v, i) => v - bl[i]), raw = findPeaks(t, c, d1, P, dt);
  if (P.baseline === 'linear') {
    // anchors: lowest point of the signal in every gap between peaks (and the two ends), joined by straight lines
    const gaps: [number, number][] = []; let from = 0;
    for (const p of raw.slice().sort((a, b) => a.start - b.start)) { if (p.start > from) gaps.push([from, p.start]); from = Math.max(from, p.end); }
    if (from < n - 1) gaps.push([from, n - 1]);
    const ax: number[] = [], ay: number[] = [];
    for (const [a, b] of gaps) { let m = a; for (let i = a; i <= b; i++) if (s[i] < s[m]) m = i; ax.push(t[m]); ay.push(s[m]); }
    if (!ax.length) { ax.push(t[0], t[n - 1]); ay.push(s[0], s[n - 1]); }
    bl = t.map((x) => interp(ax, ay, x)); c = s.map((v, i) => v - bl[i]); raw = findPeaks(t, c, d1, P, dt);
  }
  const noise = 1.4826 * median(c.slice(1).map((v, i) => Math.abs(v - c[i]))) / Math.SQRT2 || 0;
  const corrected = (P.smoothedArea ? s : y).map((v, i) => v - bl[i]);
  // manual edits
  const nearIdx = (x: number) => { let k = 0; for (let i = 1; i < n; i++) if (Math.abs(t[i] - x) < Math.abs(t[k] - x)) k = i; return k; };
  let list = raw.filter((p) => !edits.remove.some((x) => Math.abs(t[p.i] - x) <= Math.max(3 * dt, (t[p.end] - t[p.start]) / 2) && x >= t[p.start] - dt && x <= t[p.end] + dt));
  const manual = new Set<Raw>();
  for (const x of edits.add) {
    if (list.some((p) => x >= t[p.start] && x <= t[p.end])) continue;
    const k = nearIdx(x), r = Math.max(2, Math.round(w / 2)); let m = k; for (let i = Math.max(0, k - r); i <= Math.min(n - 1, k + r); i++) if (c[i] > c[m]) m = i;
    if (c[m] <= 0) continue; const b = bounds(c, m); const p = { i: m, start: b.start, end: b.end, h: c[m] }; list.push(p); manual.add(p);
  }
  const splitAt = new Map<Raw, number>(); list.sort((a, b) => a.i - b.i);
  for (const x of edits.split) {
    const k = nearIdx(x), j = list.findIndex((p) => k > p.start && k < p.end); if (j < 0) continue;
    const p = list[j], a: Raw = { i: p.i, start: p.start, end: k, h: c[p.i] }, b: Raw = { i: k, start: k, end: p.end, h: 0 };
    // apex of each half
    let ma = p.start; for (let i = p.start; i <= k; i++) if (c[i] > c[ma]) ma = i; let mb = k; for (let i = k; i <= p.end; i++) if (c[i] > c[mb]) mb = i;
    a.i = ma; a.h = c[ma]; b.i = mb; b.h = c[mb]; list.splice(j, 1, a, b); splitAt.set(a, k); splitAt.set(b, k);
  }
  list.sort((a, b) => a.i - b.i);
  // measures
  const peaks: Peak[] = list.map((p, idx) => {
    const wd = widthAt(t, corrected, p.i, p.start, p.end, 0.5), w10 = widthAt(t, corrected, p.i, p.start, p.end, 0.1), w5 = widthAt(t, corrected, p.i, p.start, p.end, 0.05);
    return { n: idx + 1, i: p.i, t: refine(t, s, p.i), height: Math.max(corrected[p.i], c[p.i]), start: p.start, end: p.end, tStart: t[p.start], tEnd: t[p.end], fusedLeft: false, fusedRight: false, skim: 'none', manual: manual.has(p),
      area: 0, areaPct: 0, w50: wd.w, w10: w10.w, w5: w5.w, tailing: w5.w / (2 * w5.front), asymmetry: w10.back / w10.front, plates: 5.545 * (t[p.i] / wd.w) ** 2, platesTangent: NaN, platesMoment: NaN, sn: NaN, resolution: NaN, baseStart: 0, baseEnd: 0 };
  }).filter((p) => p.w50 >= P.minWidth || p.manual);
  peaks.forEach((p, k) => { p.n = k + 1; });
  // fused neighbours: the right edge of one is the left edge of the next
  for (let k = 0; k + 1 < peaks.length; k++) if (peaks[k].end >= peaks[k + 1].start) { const v = Math.max(peaks[k].end, peaks[k + 1].start); if (peaks[k].end > peaks[k + 1].start) { /* overlapping bounds: cut at the lowest point between the apexes */ let m = peaks[k].i; for (let i = peaks[k].i; i <= peaks[k + 1].i; i++) if (c[i] < c[m]) m = i; peaks[k].end = peaks[k + 1].start = m; } else { peaks[k].end = peaks[k + 1].start = v; } peaks[k].fusedRight = peaks[k + 1].fusedLeft = true; }
  // plate counts by tangent width (16 (tR / Wb)^2) and by statistical moments (m1^2 / m2), signal-to-noise
  const resid = y.map((v, i) => v - s[i]), rm = median(resid), noiseRaw = 1.4826 * median(resid.map((v) => Math.abs(v - rm))) || 0;
  for (const p of peaks) {
    const m = plateExtras(t, c, p.i, p.start, p.end); p.platesTangent = m.tangent; p.platesMoment = m.moment; p.sn = noiseRaw > 0 ? p.height / noiseRaw : NaN;
  }
  // integration
  const trap = (a: number, b: number, f: (i: number) => number) => { let s2 = 0; for (let i = a; i < b; i++) s2 += 0.5 * (f(i) + f(i + 1)) * (t[i + 1] - t[i]); return s2; };
  const sig = P.smoothedArea ? s : y;
  for (const p of peaks) {
    const bs = p.fusedLeft && P.mode !== 'drop' ? sig[p.start] : bl[p.start], be = p.fusedRight && P.mode !== 'drop' ? sig[p.end] : bl[p.end];
    p.baseStart = bs; p.baseEnd = be;
    const lin = (i: number) => bs + ((be - bs) * (t[i] - t[p.start])) / (t[p.end] - t[p.start] || 1);
    p.area = P.mode === 'drop' ? trap(p.start, p.end, (i) => sig[i] - bl[i]) : trap(p.start, p.end, (i) => sig[i] - lin(i));
  }
  if (P.mode === 'tangent') for (let k = 0; k + 1 < peaks.length; k++) {
    const A = peaks[k], B = peaks[k + 1]; if (!A.fusedRight) continue;
    const [par, rid] = A.height >= B.height ? [A, B] : [B, A]; if (rid.height > P.riderRatio * par.height) continue;
    const v = A.end, rIsRight = rid === B, far = rIsRight ? B.end : A.start, x0 = t[v], y0 = sig[v];
    // tangent skim: the line from the valley that touches the signal on the far side of the rider and stays below it (lowest slope)
    let kStar = far, best = Infinity;
    for (let k = rIsRight ? v + 1 : v - 1; rIsRight ? k <= far : k >= far; k += rIsRight ? 1 : -1) { const sl = (sig[k] - y0) / (Math.abs(t[k] - x0) || 1); if (sl < best) { best = sl; kStar = k; } }
    const x1 = t[kStar], y1 = sig[kStar], line = (i: number) => y0 + ((y1 - y0) * (t[i] - x0)) / (x1 - x0 || 1);
    const a = Math.min(v, kStar), b = Math.max(v, kStar), whole = trap(Math.min(v, far), Math.max(v, far), (i) => sig[i] - bl[i]);
    rid.area = trap(a, b, (i) => sig[i] - line(i)); par.area = trap(par.start, par.end, (i) => sig[i] - bl[i]) + whole - rid.area;
    rid.skim = 'rider'; par.skim = 'parent'; rid.baseStart = rIsRight ? y0 : y1; rid.baseEnd = rIsRight ? y1 : y0;
    if (rIsRight) { rid.end = kStar; rid.tEnd = t[kStar]; } else { rid.start = kStar; rid.tStart = t[kStar]; }
  }
  const tot = peaks.reduce((a, p) => a + Math.max(0, p.area), 0);
  peaks.forEach((p, k) => { p.areaPct = tot > 0 ? (100 * p.area) / tot : NaN; if (k) p.resolution = (1.18 * (p.t - peaks[k - 1].t)) / (p.w50 + peaks[k - 1].w50); });
  void splitAt;
  return { t, y, smooth: s, baseline: bl, corrected, peaks, noise, noiseRaw, resampled };
}

/** Tangent-width and statistical-moment plate counts of one peak on the baseline-corrected trace c between start and end.
 * Tangent: lines through the steepest points of the front and back meet the baseline (c = 0) at the base width Wb; N = 16 (tR / Wb)^2 (USP, Ph. Eur.).
 * Moments: N = m1^2 / m2 with m1 the centroid time and m2 the variance of the area-weighted peak (time measured from injection at t = 0). */
export function plateExtras(t: number[], c: number[], i: number, start: number, end: number): { tangent: number; moment: number } {
  let jl = -1, sl = 0, jr = -1, sr = 0;
  for (let k = Math.max(start, 1); k <= i; k++) { const d = (c[k] - c[k - 1]) / (t[k] - t[k - 1]); if (d > sl) { sl = d; jl = k; } }
  for (let k = i + 1; k <= Math.min(end, c.length - 1); k++) { const d = (c[k] - c[k - 1]) / (t[k] - t[k - 1]); if (d < sr) { sr = d; jr = k; } }
  let tangent = NaN;
  if (jl > 0 && jr > 0) { const xl = 0.5 * (t[jl] + t[jl - 1]) - (0.5 * (c[jl] + c[jl - 1])) / sl, xr = 0.5 * (t[jr] + t[jr - 1]) - (0.5 * (c[jr] + c[jr - 1])) / sr, wb = xr - xl; if (wb > 0) tangent = 16 * (t[i] / wb) ** 2; }
  let m0 = 0, m1 = 0; for (let k = start; k < end; k++) { const dt = t[k + 1] - t[k], a = 0.5 * (c[k] + c[k + 1]) * dt; m0 += a; m1 += a * 0.5 * (t[k] + t[k + 1]); }
  let moment = NaN;
  if (m0 > 0) { m1 /= m0; let m2 = 0; for (let k = start; k < end; k++) { const dt = t[k + 1] - t[k], a = 0.5 * (c[k] + c[k + 1]) * dt, tm = 0.5 * (t[k] + t[k + 1]); m2 += a * (tm - m1) ** 2; } m2 /= m0; if (m2 > 0) moment = (m1 * m1) / m2; }
  return { tangent, moment };
}

// ---------- calibration ----------
export type Weighting = 'none' | '1/x' | '1/x2';
export type Calibration = { slope: number; intercept: number; r2: number; n: number; seSlope: number; seIntercept: number; sdResidual: number; lod: number; loq: number; through0: boolean; xmin: number; xmax: number; weighting: Weighting };
/** Least squares of area on amount (optionally through the origin), optionally weighted by 1/x or 1/x² (as in bioanalytical and trace work, where the spread of the area grows with the amount).
 * Weights are scaled to average 1, so the residual SD s = sqrt(sum w r² / df) is in signal units. R² is the weighted one (as statsmodels WLS reports). The ICH Q2 detection and quantitation limits are 3.3 s / slope and 10 s / slope. */
export function calibrate(conc: number[], area: number[], through0 = false, weighting: Weighting = 'none'): Calibration {
  const n = conc.length; if (n < (through0 ? 2 : 3) || n !== area.length) throw new Error(through0 ? 'Need at least 2 standards.' : 'Need at least 3 standards for a line with an intercept.');
  if (weighting !== 'none' && conc.some((x) => !(x > 0))) throw new Error('Weighting by 1/x or 1/x² needs every standard amount to be above zero.');
  const w0 = conc.map((x) => (weighting === '1/x' ? 1 / x : weighting === '1/x2' ? 1 / (x * x) : 1)), wm = w0.reduce((a, b) => a + b, 0) / n, w = w0.map((v) => v / wm);
  const sw = w.reduce((a, b) => a + b, 0); // = n
  let slope: number, intercept: number, df: number, xw = 0, yw = 0;
  if (through0) { let sxy = 0, sxx = 0; for (let i = 0; i < n; i++) { sxy += w[i] * conc[i] * area[i]; sxx += w[i] * conc[i] ** 2; } slope = sxy / sxx; intercept = 0; df = n - 1; }
  else { xw = conc.reduce((a, b, i) => a + w[i] * b, 0) / sw; yw = area.reduce((a, b, i) => a + w[i] * b, 0) / sw; let sxx = 0, sxy = 0; for (let i = 0; i < n; i++) { sxx += w[i] * (conc[i] - xw) ** 2; sxy += w[i] * (conc[i] - xw) * (area[i] - yw); } slope = sxy / sxx; intercept = yw - slope * xw; df = n - 2; }
  let sse = 0, sst = 0;
  for (let i = 0; i < n; i++) { sse += w[i] * (area[i] - (intercept + slope * conc[i])) ** 2; sst += w[i] * (area[i] - (through0 ? 0 : yw)) ** 2; }
  const s = Math.sqrt(sse / df), sxx = conc.reduce((a, b, i) => a + w[i] * (through0 ? b * b : (b - xw) ** 2), 0);
  return { slope, intercept, r2: sst > 0 ? 1 - sse / sst : NaN, n, seSlope: s / Math.sqrt(sxx), seIntercept: through0 ? 0 : s * Math.sqrt(1 / sw + (xw * xw) / sxx), sdResidual: s, lod: (3.3 * s) / slope, loq: (10 * s) / slope, through0, xmin: Math.min(...conc), xmax: Math.max(...conc), weighting };
}
/** Detection and quantitation limits from signal to noise: the amount whose peak height is `snLod` (3) or `snLoq` (10) times the noise. `areaPerHeight` is the area-to-height ratio of a typical peak of the analyte (peak area / peak height, in time units), so the area at the limit is snr x noise x areaPerHeight and the amount is that area divided by the slope. `noise` is an SD (or, with ptp true, a peak-to-peak range taken as the usual 2H/h convention: S/N = 2H/h). */
export function snLimits(cal: Calibration, noise: number, areaPerHeight: number, opts: { snLod?: number; snLoq?: number; ptp?: boolean } = {}): { lod: number; loq: number } {
  const f = opts.ptp ? 0.5 : 1; // S/N = 2H/h  =>  H = (S/N) h / 2
  const at = (snr: number) => (snr * noise * f * areaPerHeight) / cal.slope;
  return { lod: at(opts.snLod ?? 3), loq: at(opts.snLoq ?? 10) };
}
export const quantify = (cal: Calibration, area: number) => (area - cal.intercept) / cal.slope;

// ---------- example ----------
function rng(seed: number) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
/** Complementary error function (Abramowitz-Stegun 7.1.26 is too coarse; this is the Numerical Recipes erfc, error < 1.2e-7). */
export function erfc(x: number): number { const z = Math.abs(x), tt = 1 / (1 + 0.5 * z), r = tt * Math.exp(-z * z - 1.26551223 + tt * (1.00002368 + tt * (0.37409196 + tt * (0.09678418 + tt * (-0.18628806 + tt * (0.27886807 + tt * (-1.13520398 + tt * (1.48851587 + tt * (-0.82215223 + tt * 0.17087277))))))))); return x >= 0 ? r : 2 - r; }
/** Exponentially modified Gaussian with area A: the usual model of a tailing peak. */
export const emg = (t: number, A: number, mu: number, sigma: number, tau: number) => (A / (2 * tau)) * Math.exp((sigma * sigma) / (2 * tau * tau) - (t - mu) / tau) * erfc((sigma / tau - (t - mu) / sigma) / Math.SQRT2);
export function exampleChromatogram(o: { seed?: number; noise?: number; step?: number; drift?: number } = {}) {
  const R = rng(o.seed ?? 3), g = () => Math.sqrt(-2 * Math.log(1 - R())) * Math.cos(2 * Math.PI * R()), step = o.step ?? 0.01, N = Math.round(12 / step) + 1, t: number[] = [], y: number[] = [];
  const peaks = [{ A: 40, mu: 2.1, s: 0.06, tau: 0.05 }, { A: 120, mu: 3.4, s: 0.07, tau: 0.12 }, { A: 60, mu: 3.82, s: 0.07, tau: 0.1 }, { A: 6, mu: 4.35, s: 0.07, tau: 0.04 }, { A: 200, mu: 6.2, s: 0.09, tau: 0.2 }, { A: 25, mu: 6.75, s: 0.08, tau: 0.05 }, { A: 80, mu: 9.0, s: 0.1, tau: 0.25 }];
  for (let i = 0; i < N; i++) { const x = i * step; let v = 3 + (o.drift ?? 1.2) * x + 0.4 * Math.sin(x * 0.7); for (const p of peaks) v += emg(x, p.A, p.mu, p.s, p.tau); t.push(+x.toFixed(6)); y.push(v + (o.noise ?? 0.25) * g()); }
  return { t, y, peaks };
}
