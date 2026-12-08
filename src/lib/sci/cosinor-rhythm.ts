// Rhythm analysis for time series: cosinor fits (single and multi-component), best period by a scan, generalised
// Lomb-Scargle periodogram with false-alarm probability, chi-square periodogram, actogram bins and phase shifts.
// Plain TypeScript, no DOM. Times are in hours inside this file; the page converts from the unit people use.
import { fInv, fSf, tInv, logGamma } from './stats.ts';
import { chi2Sf } from './survival.ts';
import { parseTable, num } from './num.ts';
import { invSPD } from './fit.ts';
import { mulberry } from './differential-expression.ts';

export const TWO_PI = 2 * Math.PI;
export const wrap = (x: number, period: number) => ((x % period) + period) % period;

// ---------- reading data ----------
export type Series = { t: number[]; y: number[]; label: string; notes: string[]; dates: boolean; t0: number };
export type Unit = 'hours' | 'minutes' | 'seconds' | 'days';
export const UNIT_H: Record<Unit, number> = { hours: 1, minutes: 1 / 60, seconds: 1 / 3600, days: 24 };

/** First column: time (a number in the chosen unit, or a date and time such as 2026-03-01 08:30), then one or more value columns. */
export function parseSeries(text: string, unit: Unit, column = 1): { s: Series | null; headers: string[]; error: string } {
  const rows = parseTable(text);
  if (!rows.length) return { s: null, headers: [], error: '' };
  const stamp = (c: string) => { const m = c.trim(); if (!/^\d{4}-\d{2}-\d{2}|^\d{1,2}[/.]\d{1,2}[/.]\d{2,4}|T\d{2}:/.test(m)) return NaN; return Date.parse(/^\d{4}-\d{2}-\d{2} /.test(m) ? m.replace(' ', 'T') + (/[zZ]|[+-]\d{2}:?\d{2}$/.test(m) ? '' : 'Z') : /^\d{4}-\d{2}-\d{2}$/.test(m) ? m + 'T00:00:00Z' : m); };
  const readT = (c: string): number => { const n = num(c); if (Number.isFinite(n)) return n; return stamp(c); };
  const isData = (r: string[]) => r.length >= 2 && Number.isFinite(readT(r[0])) && Number.isFinite(num(r[1]));
  const first = rows.findIndex(isData);
  if (first < 0) return { s: null, headers: [], error: 'I could not find rows of numbers. Use two columns: time, then value (time can be a number or a date and time).' };
  const data = rows.slice(first).filter(isData), width = Math.min(...data.slice(0, 50).map((r) => r.length));
  const head = first > 0 && rows[first - 1].length >= 2 ? rows[first - 1] : [];
  const headers = Array.from({ length: width }, (_, i) => head[i] || (i === 0 ? 'Time' : `Column ${i}`));
  const col = Math.min(Math.max(1, column), width - 1);
  const dates = !Number.isFinite(num(data[0][0]));
  const raw = data.map((r) => readT(r[0])), y = data.map((r) => num(r[col]));
  const notes: string[] = []; if (rows.length - data.length - first > 0) notes.push(`${rows.length - data.length - first} rows without numbers were skipped.`);
  const idx = raw.map((_, i) => i).filter((i) => Number.isFinite(y[i])).sort((a, b) => raw[a] - raw[b]);
  const t0 = raw[idx[0]], t: number[] = [], yy: number[] = [];
  let dup = 0;
  for (const i of idx) { const h = dates ? (raw[i] - t0) / 3.6e6 : (raw[i] - t0) * UNIT_H[unit]; if (t.length && h === t[t.length - 1]) { dup++; continue; } t.push(h); yy.push(y[i]); }
  if (dup) notes.push(`${dup} repeated time stamps were dropped.`);
  if (y.length - idx.length > 0) notes.push(`${y.length - idx.length} rows with a missing value were skipped.`);
  return { s: { t, y: yy, label: headers[col], notes, dates, t0 }, headers, error: '' };
}

// ---------- linear least squares helper ----------
function lstsq(X: number[][], y: number[]): { b: number[]; cov: number[][]; rss: number; df: number } | null {
  const n = X.length, p = X[0].length;
  const A = Array.from({ length: p }, (_, a) => Array.from({ length: p }, (_, c) => { let s = 0; for (let i = 0; i < n; i++) s += X[i][a] * X[i][c]; return s; }));
  const g = Array.from({ length: p }, (_, a) => { let s = 0; for (let i = 0; i < n; i++) s += X[i][a] * y[i]; return s; });
  const inv = invSPD(A); if (!inv) return null;
  const b = inv.map((row) => row.reduce((s, v, j) => s + v * g[j], 0));
  let rss = 0; for (let i = 0; i < n; i++) { let f = 0; for (let j = 0; j < p; j++) f += X[i][j] * b[j]; rss += (y[i] - f) ** 2; }
  const df = n - p, s2 = df > 0 ? rss / df : NaN;
  return { b, cov: inv.map((r) => r.map((v) => v * s2)), rss, df };
}

// ---------- cosinor ----------
export type Component = {
  period: number; beta: number; gamma: number; amp: number; ampLo: number; ampHi: number;
  /** phase in radians for y = M + A cos(2 pi t / period + phi) */
  phi: number; /** time of the peak in hours after the first sample, 0 <= peak < period */ peak: number; peakLo: number; peakHi: number; phaseSe: number;
  /** acrophase in degrees, negative as in the chronobiology literature: -360 * peak / period */ acroDeg: number; p: number; ampSe: number;
};
export type Cosinor = {
  n: number; mesor: number; mesorSe: number; mesorLo: number; mesorHi: number; comps: Component[]; rss: number; tss: number; r2: number; r2adj: number; pctRhythm: number;
  F: number; df1: number; df2: number; p: number; sigma: number; fitted: number[]; resid: number[]; rhythmic: boolean; df: number; cov: number[][]; coef: number[];
};

/** Least-squares cosinor: y = M + sum_k [ b_k cos(2 pi t / T_k) + g_k sin(2 pi t / T_k) ]. Amplitude, acrophase and their intervals follow
 *  Cornelissen (2014) Cosinor-based rhythmometry, Theor Biol Med Model 11:16: the interval for the peak time comes from the tangents to the
 *  F-based confidence ellipse of (b, g) drawn from the origin; it is only given when the amplitude differs from zero. */
export function cosinor(t: number[], y: number[], periods: number[], level = 0.95): Cosinor {
  const n = t.length, k = periods.length;
  if (!k || periods.some((p) => !(p > 0) || !Number.isFinite(p))) throw new Error('Every period must be a number above 0.');
  if (n < 2 * k + 2) throw new Error(`Need at least ${2 * k + 2} points to fit ${k === 1 ? 'one cosine' : k + ' cosines'}.`);
  const X = t.map((ti) => [1, ...periods.flatMap((p) => [Math.cos((TWO_PI * ti) / p), Math.sin((TWO_PI * ti) / p)])]);
  const fit = lstsq(X, y); if (!fit) throw new Error('The cosines cannot be told apart for these times: check the period and that the data cover more than one cycle.');
  const m = fit.b[0], my = y.reduce((s, v) => s + v, 0) / n, tss = y.reduce((s, v) => s + (v - my) ** 2, 0), p = 1 + 2 * k, df = n - p;
  const tc = tInv(1 - (1 - level) / 2, df), Fc = fInv(level, 2, df), sigma = Math.sqrt(fit.rss / df);
  const comps: Component[] = periods.map((T, j) => {
    const b = fit.b[1 + 2 * j], g = fit.b[2 + 2 * j], S = [[fit.cov[1 + 2 * j][1 + 2 * j], fit.cov[1 + 2 * j][2 + 2 * j]], [fit.cov[2 + 2 * j][1 + 2 * j], fit.cov[2 + 2 * j][2 + 2 * j]]];
    const A = Math.hypot(b, g), phi = Math.atan2(-g, b), u = A > 0 ? [b / A, g / A] : [1, 0];
    const varA = u[0] * u[0] * S[0][0] + 2 * u[0] * u[1] * S[0][1] + u[1] * u[1] * S[1][1], ampSe = Math.sqrt(Math.max(varA, 0));
    const varPhi = A > 0 ? (g * g * S[0][0] + b * b * S[1][1] - 2 * b * g * S[0][1]) / A ** 4 : NaN;
    const peak = wrap((-phi / TWO_PI) * T, T);
    const det = S[0][0] * S[1][1] - S[0][1] * S[0][1]; const Si = [[S[1][1] / det, -S[0][1] / det], [-S[0][1] / det, S[0][0] / det]];
    const q = b * (Si[0][0] * b + Si[0][1] * g) + g * (Si[1][0] * b + Si[1][1] * g), c = 2 * Fc, Fj = q / 2;
    const pj = fSf(Fj, 2, df);
    let lo = NaN, hi = NaN;
    if (q > c && A > 0) {
      const gfun = (th: number) => { const ux = Math.cos(th), uy = Math.sin(th), Su = [Si[0][0] * ux + Si[0][1] * uy, Si[1][0] * ux + Si[1][1] * uy], uSu = ux * Su[0] + uy * Su[1], uSb = Su[0] * b + Su[1] * g; return q - (uSb * uSb) / uSu - c; };
      const th0 = Math.atan2(g, b), side = (dir: number) => { let a = 0, z = Math.PI / 2; if (gfun(th0 + dir * z) < 0) return NaN; for (let i = 0; i < 60; i++) { const mid = (a + z) / 2; if (gfun(th0 + dir * mid) < 0) a = mid; else z = mid; } return dir * (a + z) / 2; };
      const dPlus = side(1), dMinus = side(-1);
      // direction angle th = atan2(g, b) = -phi; peak = th / (2 pi) * T
      if (Number.isFinite(dPlus) && Number.isFinite(dMinus)) { lo = (T * (th0 + dMinus)) / TWO_PI; hi = (T * (th0 + dPlus)) / TWO_PI; }
    }
    return { period: T, beta: b, gamma: g, amp: A, ampLo: A - tc * ampSe, ampHi: A + tc * ampSe, ampSe, phi, peak, peakLo: Number.isFinite(lo) ? wrap(lo, T) : NaN, peakHi: Number.isFinite(hi) ? wrap(hi, T) : NaN, phaseSe: Math.sqrt(varPhi), acroDeg: -(360 * peak) / T, p: pj };
  });
  // joint test of all amplitudes being zero
  const rss0 = tss, df1 = 2 * k, F = ((rss0 - fit.rss) / df1) / (fit.rss / df), pj = fSf(F, df1, df);
  const mSe = Math.sqrt(fit.cov[0][0]);
  const fitted = X.map((r) => r.reduce((s, v, j) => s + v * fit.b[j], 0));
  return { n, mesor: m, mesorSe: mSe, mesorLo: m - tc * mSe, mesorHi: m + tc * mSe, comps, rss: fit.rss, tss, r2: 1 - fit.rss / tss, r2adj: 1 - (fit.rss / df) / (tss / (n - 1)), pctRhythm: (100 * (tss - fit.rss)) / tss, F, df1, df2: df, p: pj, sigma, fitted, resid: y.map((v, i) => v - fitted[i]), rhythmic: pj < 1 - level, df, cov: fit.cov, coef: fit.b };
}

/** Best single period between lo and hi (hours) by a scan of the residual sum of squares, then a golden-section refinement.
 *  The interval is the approximate profile one: periods whose RSS stays under RSS_min (1 + F / df). */
export function fitPeriod(t: number[], y: number[], lo: number, hi: number, steps = 400): { period: number; lo: number; hi: number; scan: { period: number; rss: number }[]; rss: number } {
  if (!(lo > 0) || !(hi > lo)) throw new Error('The period range needs a smaller value above 0 and a larger one.');
  const rssAt = (T: number) => { try { return cosinor(t, y, [T]).rss; } catch { return Infinity; } };
  const scan: { period: number; rss: number }[] = []; let best = 0;
  for (let i = 0; i <= steps; i++) { const T = lo * Math.pow(hi / lo, i / steps); const r = rssAt(T); scan.push({ period: T, rss: r }); if (r < scan[best].rss) best = i; }
  let a = scan[Math.max(0, best - 1)].period, b = scan[Math.min(steps, best + 1)].period; const gr = (Math.sqrt(5) - 1) / 2;
  let c = b - gr * (b - a), d = a + gr * (b - a), fc = rssAt(c), fd = rssAt(d);
  for (let i = 0; i < 60; i++) { if (fc < fd) { b = d; d = c; fd = fc; c = b - gr * (b - a); fc = rssAt(c); } else { a = c; c = d; fc = fd; d = a + gr * (b - a); fd = rssAt(d); } }
  const period = (a + b) / 2, rss = rssAt(period), n = t.length, df = n - 3;
  const lim = rss * (1 + fInv(0.95, 1, df) / df);
  let pl = period, ph = period;
  const sorted = scan.slice();
  for (let i = best; i >= 0; i--) { if (sorted[i].rss <= lim) pl = sorted[i].period; else break; }
  for (let i = best; i <= steps; i++) { if (sorted[i].rss <= lim) ph = sorted[i].period; else break; }
  return { period, lo: pl, hi: ph, scan, rss };
}

// ---------- Lomb-Scargle ----------
export type LS = { freq: number[]; power: number[]; best: number; fap: number[]; period: number[]; bestFap: number; level: (fap: number) => number; fmax: number };

/** Generalised Lomb-Scargle with a floating mean (Zechmeister and Kuerster 2009), 'standard' power 1 - chi2 / chi2_ref in 0..1:
 *  the same number as astropy's LombScargle(t, y).power(f). */
export function lombScargle(t: number[], y: number[], freq: number[]): number[] {
  const n = t.length, my = y.reduce((s, v) => s + v, 0) / n, yc = y.map((v) => v - my), chi0 = yc.reduce((s, v) => s + v * v, 0);
  const out = new Array<number>(freq.length);
  for (let k = 0; k < freq.length; k++) {
    const w = TWO_PI * freq[k]; let C = 0, S = 0, CC = 0, SS = 0, CS = 0, YC = 0, YS = 0;
    for (let i = 0; i < n; i++) { const c = Math.cos(w * t[i]), s = Math.sin(w * t[i]); C += c; S += s; CC += c * c; SS += s * s; CS += c * s; YC += yc[i] * c; YS += yc[i] * s; }
    // regress yc on [1, cos, sin]: normal equations 3x3
    const A = [[n, C, S], [C, CC, CS], [S, CS, SS]], r = [0, YC, YS];
    const sol = solve3(A, r);
    out[k] = sol && chi0 > 0 ? Math.max(0, (sol[1] * YC + sol[2] * YS + sol[0] * 0) / chi0) : 0;
  }
  return out;
}
function solve3(A: number[][], b: number[]): number[] | null {
  const M = A.map((r, i) => [...r, b[i]]);
  for (let c = 0; c < 3; c++) { let p = c; for (let r = c + 1; r < 3; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r; if (Math.abs(M[p][c]) < 1e-12 * (Math.abs(M[0][0]) + 1)) return null; [M[c], M[p]] = [M[p], M[c]]; for (let r = c + 1; r < 3; r++) { const f = M[r][c] / M[c][c]; for (let j = c; j < 4; j++) M[r][j] -= f * M[c][j]; } }
  const x = [0, 0, 0]; for (let r = 2; r >= 0; r--) { let s = M[r][3]; for (let j = r + 1; j < 3; j++) s -= M[r][j] * x[j]; x[r] = s / M[r][r]; } return x;
}

/** Baluev (2008) false-alarm probability of the highest peak, as in astropy's default method, for floating-mean standard power z. */
export function fapBaluev(z: number, fmax: number, t: number[]): number {
  const N = t.length, NH = N - 1, NK = N - 3, tm = t.reduce((s, v) => s + v, 0) / N, Dt = t.reduce((s, v) => s + (v - tm) ** 2, 0) / N;
  const W = fmax * Math.sqrt(4 * Math.PI * Dt);
  const gam = Math.sqrt(2 / NH) * Math.exp(logGamma(NH / 2) - logGamma((NH - 1) / 2));
  if (!(z > 0) || z >= 1) return z >= 1 ? 0 : 1;
  const single = Math.pow(1 - z, 0.5 * NK), tau = gam * W * Math.pow(1 - z, 0.5 * (NK - 1)) * Math.sqrt(0.5 * NH * z);
  return Math.min(1, Math.max(0, -Math.expm1(Math.log1p(-single) - tau)));
}
export const fapNaive = (z: number, fmax: number, t: number[]) => { const N = t.length, single = Math.pow(1 - z, 0.5 * (N - 3)), Neff = fmax * (t[t.length - 1] - t[0]); return Math.min(1, Math.max(0, -Math.expm1(Neff * Math.log1p(-single)))); };

/** Periodogram over periods between pmin and pmax (hours), evenly spaced in frequency (oversample points per 1/T). */
export function periodogram(t: number[], y: number[], pmin: number, pmax: number, oversample = 8): LS {
  if (t.length < 6) throw new Error('Need at least 6 points for a periodogram.');
  const T = t[t.length - 1] - t[0]; if (!(T > 0)) throw new Error('All the times are the same.');
  if (!(pmin > 0) || !(pmax > pmin)) throw new Error('The period range needs a smaller value above 0 and a larger one.');
  const f0 = 1 / pmax, f1 = 1 / pmin, df = 1 / (oversample * T), m = Math.min(20000, Math.max(20, Math.ceil((f1 - f0) / df) + 1)), freq = Array.from({ length: m }, (_, i) => f0 + ((f1 - f0) * i) / (m - 1));
  const power = lombScargle(t, y, freq); let best = 0; power.forEach((v, i) => { if (v > power[best]) best = i; });
  const fmax = f1, fap = power.map((z) => fapBaluev(z, fmax, t));
  // power level for a false-alarm probability by bisection
  const level = (p: number) => { let a = 0, b = 1 - 1e-12; for (let i = 0; i < 60; i++) { const mid = (a + b) / 2; if (fapBaluev(mid, fmax, t) > p) a = mid; else b = mid; } return (a + b) / 2; };
  return { freq, power, best, fap, period: freq.map((f) => 1 / f), bestFap: fap[best], level, fmax };
}

// ---------- chi-square periodogram (Sokolove and Bushell 1978) ----------
export type Regular = { y: number[]; dt: number; t0: number; gaps: number };
/** Put the series on an even grid with step dt (hours): the mean of the points in each bin, empty bins filled by straight lines. */
export function regularise(t: number[], y: number[], dt?: number): Regular {
  const d = t.slice(1).map((v, i) => v - t[i]).sort((a, b) => a - b), step = dt && dt > 0 ? dt : d[Math.floor(d.length / 2)];
  const nb = Math.floor((t[t.length - 1] - t[0]) / step + 1e-9) + 1, sum = new Array(nb).fill(0), cnt = new Array(nb).fill(0);
  t.forEach((v, i) => { const b = Math.min(nb - 1, Math.round((v - t[0]) / step)); sum[b] += y[i]; cnt[b]++; });
  const out: number[] = new Array(nb).fill(NaN); let gaps = 0;
  for (let i = 0; i < nb; i++) if (cnt[i]) out[i] = sum[i] / cnt[i];
  for (let i = 0; i < nb; i++) if (!Number.isFinite(out[i])) { let a = i - 1, b = i + 1; while (a >= 0 && !Number.isFinite(out[a])) a--; while (b < nb && !Number.isFinite(out[b])) b++; gaps++; out[i] = a >= 0 && b < nb ? out[a] + ((out[b] - out[a]) * (i - a)) / (b - a) : a >= 0 ? out[a] : out[b]; }
  return { y: out, dt: step, t0: t[0], gaps };
}
/** Qp for a trial period of P samples: Qp = K N sum_h (M_h - M)^2 / sum_i (X_i - M)^2 with K whole rows of P points; p from chi-square with P - 1 df. */
export function chiSquarePeriodogram(r: Regular, minH: number, maxH: number): { period: number[]; q: number[]; p: number[]; threshold: number[]; best: number } {
  const x = r.y, period: number[] = [], q: number[] = [], pv: number[] = [], thr: number[] = [];
  const pmin = Math.max(2, Math.round(minH / r.dt)), pmax = Math.max(pmin, Math.min(Math.round(maxH / r.dt), Math.floor(x.length / 2)));
  for (let P = pmin; P <= pmax; P++) {
    const K = Math.floor(x.length / P), N = K * P; if (K < 2) break;
    let M = 0; for (let i = 0; i < N; i++) M += x[i]; M /= N;
    let den = 0; for (let i = 0; i < N; i++) den += (x[i] - M) ** 2;
    let num2 = 0; for (let h = 0; h < P; h++) { let s = 0; for (let k = 0; k < K; k++) s += x[k * P + h]; s /= K; num2 += (s - M) ** 2; }
    const Q = den > 0 ? (K * N * num2) / den : 0; period.push(P * r.dt); q.push(Q); pv.push(chi2Sf(Q, P - 1)); thr.push(chi2Inv(0.95, P - 1));
  }
  let best = 0; q.forEach((v, i) => { if (v - thr[i] > q[best] - thr[best]) best = i; });
  return { period, q, p: pv, threshold: thr, best };
}
function chi2Inv(p: number, df: number): number { let a = 0, b = df + 40 * Math.sqrt(2 * df) + 50; for (let i = 0; i < 80; i++) { const m = (a + b) / 2; if (1 - chi2Sf(m, df) < p) a = m; else b = m; } return (a + b) / 2; }

// ---------- actogram ----------
/** Rows of bin means for a double-plot: row r holds bins of the days r and r + 1 side by side (each day = `period` hours, bins of `bin` hours). */
export function actogram(t: number[], y: number[], period: number, bin: number): { rows: number[][]; perDay: number; days: number } {
  const perDay = Math.max(1, Math.round(period / bin)), days = Math.max(1, Math.ceil((t[t.length - 1] - t[0] + 1e-9) / period)), sum = new Array(days * perDay).fill(0), cnt = new Array(days * perDay).fill(0);
  t.forEach((v, i) => { const b = Math.floor(((v - t[0]) / period) * perDay + 1e-9); if (b >= 0 && b < days * perDay) { sum[b] += y[i]; cnt[b]++; } });
  const day = (d: number) => Array.from({ length: perDay }, (_, k) => (cnt[d * perDay + k] ? sum[d * perDay + k] / cnt[d * perDay + k] : NaN));
  const rows: number[][] = []; for (let d = 0; d < days; d++) rows.push([...day(d), ...(d + 1 < days ? day(d + 1) : new Array(perDay).fill(NaN))]);
  return { rows, perDay, days };
}

// ---------- phase shifts between segments ----------
export type Segment = { from: number; to: number; fit: Cosinor | null; n: number; error?: string };
export function segments(t: number[], y: number[], period: number, cuts: number[]): Segment[] {
  const edges = [-Infinity, ...cuts.slice().sort((a, b) => a - b), Infinity], out: Segment[] = [];
  for (let i = 0; i + 1 < edges.length; i++) {
    const idx = t.map((v, j) => j).filter((j) => t[j] >= edges[i] && t[j] < edges[i + 1]), n = idx.length;
    let fit: Cosinor | null = null, error: string | undefined;
    try { fit = cosinor(idx.map((j) => t[j]), idx.map((j) => y[j]), [period]); } catch (e) { error = e instanceof Error ? e.message : 'Could not fit'; }
    out.push({ from: Number.isFinite(edges[i]) ? edges[i] : t[0], to: Number.isFinite(edges[i + 1]) ? edges[i + 1] : t[t.length - 1], fit, n, error });
  }
  return out;
}
/** Shift of the peak between two fits (hours, later = positive, wrapped to +-period/2) with an approximate 95% interval from the two phase standard errors. */
export function phaseShift(a: Cosinor, b: Cosinor): { shift: number; lo: number; hi: number } {
  const T = a.comps[0].period, d = wrap(b.comps[0].peak - a.comps[0].peak + T / 2, T) - T / 2;
  const se = (T / TWO_PI) * Math.sqrt(a.comps[0].phaseSe ** 2 + b.comps[0].phaseSe ** 2), z = 1.96;
  return { shift: d, lo: d - z * se, hi: d + z * se };
}

// ---------- the built-in example: 7 days of core body temperature-like readings every 30 min ----------
export function exampleRhythm(seed = 20261208): string {
  const u = mulberry(seed), nrm = () => Math.sqrt(-2 * Math.log(1 - u())) * Math.cos(2 * Math.PI * u());
  const lines = ['hour\ttemperature']; let e = 0;
  for (let i = 0; i < 7 * 48; i++) { const h = i * 0.5; e = 0.6 * e + 0.12 * nrm(); lines.push(`${h}\t${(36.85 + 0.4 * Math.cos((TWO_PI * (h - 17)) / 24.2) + 0.08 * Math.cos((TWO_PI * (h - 5)) / 12.1) + e).toFixed(3)}`); }
  return lines.join('\n');
}
