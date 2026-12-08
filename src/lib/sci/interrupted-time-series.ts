// Interrupted time series (segmented regression): y = b0 + b1*time + b2*after + b3*time_since (+ seasonality),
// optionally with a control series (comparative ITS). Level and slope changes get Newey-West (HAC) standard errors.
// Plain TypeScript, no DOM; least squares by QR (regression.ts). Checked against statsmodels OLS with cov_type='HAC'.
import { lstsq } from './regression.ts';
import { tInv } from './stats.ts';
import { tSf } from './hyptest.ts';

type Mat = number[][];
export type Season = { kind: 'none' | 'dummies' | 'fourier'; period: number; harmonics: number; firstPos: number };
export type ItsInput = {
  y: number[]; time?: number[]; /** time value of the first period after the intervention */ start: number;
  control?: number[]; season?: Season; lag: number | 'auto'; correction?: boolean; level?: number; effectAt?: number[];
};
export type Coef = { name: string; est: number; se: number; seOls: number; t: number; p: number; lo: number; hi: number };
export type Effect = { time: number; absolute: number; absLo: number; absHi: number; counterfactual: number; relative: number; relLo: number; relHi: number; observed: number };
export type Its = {
  n: number; nTime: number; k: number; df: number; lag: number; coefs: Coef[]; level: Coef; slope: Coef; comparative: boolean; r2: number;
  time: number[]; y: number[]; fitted: number[]; counterfactual: number[]; control?: number[]; controlFitted?: number[]; resid: number[];
  dw: number; acf: number[]; acfBand: number; effects: Effect[]; notes: string[]; V: Mat; beta: number[]; names: string[]; post: boolean[];
};

export const autoLag = (T: number) => Math.max(1, Math.floor(4 * Math.pow(T / 100, 2 / 9)));
const dot = (a: number[], b: number[]) => a.reduce((s, v, i) => s + v * b[i], 0);

/** Newey-West covariance of the OLS estimates. Scores are added up over rows that share a time point (series stacked in `groups`). */
export function neweyWest(X: Mat, resid: number[], XtXi: Mat, timeIdx: number[], nTime: number, lag: number, correction: boolean): Mat {
  const k = X[0].length, S: number[][] = Array.from({ length: nTime }, () => new Array(k).fill(0));
  X.forEach((row, i) => { for (let j = 0; j < k; j++) S[timeIdx[i]][j] += row[j] * resid[i]; });
  const Om: Mat = Array.from({ length: k }, () => new Array(k).fill(0));
  for (let l = 0; l <= lag; l++) {
    const w = l === 0 ? 1 : 1 - l / (lag + 1);
    for (let t = l; t < nTime; t++) for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) { const v = w * S[t][a] * S[t - l][b]; Om[a][b] += v; if (l > 0) Om[b][a] += v; }
  }
  const n = X.length, c = correction ? n / (n - k) : 1;
  const A = XtXi.map((r) => Om[0].map((_, j) => r.reduce((s, v, m) => s + v * Om[m][j], 0)));
  return A.map((r) => XtXi[0].map((_, j) => (c * r.reduce((s, v, m) => s + v * XtXi[m][j], 0))));
}

export function acf(e: number[], maxLag: number): number[] {
  const m = e.reduce((s, v) => s + v, 0) / e.length, d = e.reduce((s, v) => s + (v - m) ** 2, 0);
  return Array.from({ length: maxLag }, (_, i) => { const l = i + 1; let s = 0; for (let t = l; t < e.length; t++) s += (e[t] - m) * (e[t - l] - m); return d > 0 ? s / d : 0; });
}
export const durbinWatson = (e: number[]) => { let a = 0, b = 0; e.forEach((v, i) => { b += v * v; if (i) a += (v - e[i - 1]) ** 2; }); return b > 0 ? a / b : NaN; };

function seasonCols(T: number, s: Season): { cols: number[][]; names: string[] } {
  if (s.kind === 'none') return { cols: [], names: [] };
  const P = Math.round(s.period), pos = (i: number) => (((i + Math.round(s.firstPos) - 1) % P) + P) % P;
  if (s.kind === 'dummies') return { cols: Array.from({ length: P - 1 }, (_, j) => Array.from({ length: T }, (_, i) => (pos(i) === j + 1 ? 1 : 0))), names: Array.from({ length: P - 1 }, (_, j) => `season ${j + 2}`) };
  const cols: number[][] = [], names: string[] = [];
  for (let h = 1; h <= s.harmonics; h++) { cols.push(Array.from({ length: T }, (_, i) => Math.sin((2 * Math.PI * h * pos(i)) / P))); names.push(`sin ${h}`); if (2 * h !== P) { cols.push(Array.from({ length: T }, (_, i) => Math.cos((2 * Math.PI * h * pos(i)) / P))); names.push(`cos ${h}`); } }
  return { cols, names };
}

export function interruptedTimeSeries(inp: ItsInput): Its {
  const T = inp.y.length, level = inp.level ?? 0.95, notes: string[] = [];
  const time = inp.time ?? Array.from({ length: T }, (_, i) => i + 1);
  if (T < 8) throw new Error(`Only ${T} points. An interrupted time series needs at least 8, and ideally 12 or more before and after the change.`);
  if (inp.y.some((v) => !Number.isFinite(v))) throw new Error('The series has a missing or non-numeric value. Remove or fill it first.');
  for (let i = 1; i < T; i++) if (!(time[i] > time[i - 1])) throw new Error('The time column must increase down the rows.');
  const post = time.map((t) => t >= inp.start), nPre = post.filter((p) => !p).length, nPost = T - nPre;
  if (nPre < 3 || nPost < 3) throw new Error(`The intervention time splits the series into ${nPre} points before and ${nPost} after. Each side needs at least 3 (and ideally 8 or more).`);
  if (inp.control && inp.control.length !== T) throw new Error('The control series must have the same number of rows as the series.');
  const sinceV = time.map((t, i) => (post[i] ? t - inp.start : 0));
  const sea = seasonCols(T, inp.season ?? { kind: 'none', period: 12, harmonics: 1, firstPos: 1 });
  if (inp.season && inp.season.kind !== 'none' && !(inp.season.period >= 2)) throw new Error('The season length must be 2 or more.');
  const comparative = !!inp.control;
  const names = ['Intercept', 'Time', 'Level change (after)', 'Slope change (time since)'];
  let X: Mat, y: number[], timeIdx: number[], groupOf: number[] = [];
  const own = (i: number) => [1, time[i], post[i] ? 1 : 0, sinceV[i]];
  if (!comparative) {
    X = Array.from({ length: T }, (_, i) => [...own(i), ...sea.cols.map((c) => c[i])]); y = inp.y.slice(); timeIdx = [...Array(T).keys()];
    names.push(...sea.names);
  } else {
    // stacked: treated (G = 1) then control (G = 0)
    const nm = ['Intercept', 'Time (control)', 'Treated group (difference at start)', 'Treated × time (difference in pre-slope)', 'Level change (control)', 'Slope change (control)', 'Level change: treated minus control', 'Slope change: treated minus control'];
    names.length = 0; names.push(...nm, ...sea.names);
    const row = (i: number, g: number) => [1, time[i], g, g * time[i], post[i] ? 1 : 0, sinceV[i], g * (post[i] ? 1 : 0), g * sinceV[i], ...sea.cols.map((c) => c[i])];
    X = [...Array.from({ length: T }, (_, i) => row(i, 1)), ...Array.from({ length: T }, (_, i) => row(i, 0))];
    y = [...inp.y, ...inp.control!]; timeIdx = [...Array(T).keys(), ...Array(T).keys()]; groupOf = y.map((_, i) => (i < T ? 1 : 0));
  }
  const k = X[0].length;
  if (X.length <= k) throw new Error(`Too many terms (${k}) for ${X.length} points. Drop the seasonal terms or add data.`);
  let fit: ReturnType<typeof lstsq>;
  try { fit = lstsq(X, y, names); } catch { throw new Error('Two of the terms are exactly related (for example a season length that does not fit, or a control series equal to the main one). Remove one of them.'); }
  const lag = inp.lag === 'auto' ? autoLag(T) : Math.max(0, Math.min(T - 2, Math.round(inp.lag)));
  const correction = inp.correction ?? true, n = X.length, df = n - k;
  const rss = fit.resid.reduce((s, v) => s + v * v, 0), s2 = rss / df, my = y.reduce((s, v) => s + v, 0) / n, tss = y.reduce((s, v) => s + (v - my) ** 2, 0);
  const V = neweyWest(X, fit.resid, fit.XtXi, timeIdx, T, lag, correction), tc = tInv(1 - (1 - level) / 2, df);
  const coefs: Coef[] = fit.beta.map((b, j) => { const se = Math.sqrt(Math.max(V[j][j], 0)), t = b / se; return { name: names[j], est: b, se, seOls: Math.sqrt(fit.XtXi[j][j] * s2), t, p: Math.min(1, 2 * tSf(Math.abs(t), df)), lo: b - tc * se, hi: b + tc * se }; });
  const iL = comparative ? 6 : 2, iS = comparative ? 7 : 3;
  const fitted = X.map((r) => dot(r, fit.beta));
  const cfRow = (r: number[]) => { const c = r.slice(); c[iL] = 0; c[iS] = 0; return c; };
  const trSlice = (a: number[]) => a.slice(0, T);
  const counterfactual = X.slice(0, T).map((r) => dot(cfRow(r), fit.beta));
  const residT = trSlice(fit.resid);
  const maxLag = Math.min(24, Math.max(1, Math.floor(T / 2)));
  const effectTimes = (inp.effectAt && inp.effectAt.length ? inp.effectAt : [inp.start, time[Math.floor((nPre + T - 1) / 2)], time[T - 1]]).filter((t) => t >= inp.start);
  const effects: Effect[] = [];
  for (const tt of [...new Set(effectTimes)]) {
    let i = time.findIndex((v) => v === tt); if (i < 0) { i = time.reduce((b, v, j) => (Math.abs(v - tt) < Math.abs(time[b] - tt) ? j : b), 0); }
    const dt = time[i] - inp.start, a = new Array(k).fill(0); a[iL] = 1; a[iS] = dt;
    const cf = X[i].map((v, j) => (j === iL || j === iS ? 0 : v)); // treated row, intervention terms off
    const e = dot(a, fit.beta), c = dot(cf, fit.beta);
    const q = (u: number[], w: number[]) => { let s = 0; for (let p = 0; p < k; p++) for (let r = 0; r < k; r++) s += u[p] * V[p][r] * w[r]; return s; };
    const se = Math.sqrt(Math.max(q(a, a), 0)), rel = e / c, g = a.map((v, j) => v / c - (e * cf[j]) / (c * c)), seRel = Math.sqrt(Math.max(q(g, g), 0));
    effects.push({ time: time[i], absolute: e, absLo: e - tc * se, absHi: e + tc * se, counterfactual: c, relative: rel, relLo: rel - tc * seRel, relHi: rel + tc * seRel, observed: inp.y[i] });
  }
  if (comparative) notes.push('Comparative ITS: the treated and control series are fitted together. "Treated minus control" rows are the effect of the intervention; the counterfactual keeps the treated pre-trend plus whatever change the control series had. Standard errors add up scores across the two series at each time point before the Newey-West step.');
  if (lag >= T / 3) notes.push('The lag is large compared with the series length, so the standard errors are unreliable. Try a smaller lag.');
  if (coefs[0] && nPre < 8) notes.push(`Only ${nPre} points before the intervention: the pre-trend is poorly known.`);
  const dw = durbinWatson(residT), a = acf(residT, maxLag);
  return { n, nTime: T, k, df, lag, coefs, level: coefs[iL], slope: coefs[iS], comparative, r2: 1 - rss / tss, time, y: inp.y, fitted: trSlice(fitted), counterfactual, control: inp.control, controlFitted: comparative ? fitted.slice(T) : undefined, resid: residT, dw, acf: a, acfBand: 1.96 / Math.sqrt(T), effects, notes, V, beta: fit.beta, names, post };
}

/** A table with a header row: returns column names and numbers (empty or text cells become NaN). */
export function readSeries(text: string, parse: (s: string) => string[][], num: (s: string) => number) {
  const all = parse(text);
  if (all.length < 2) throw new Error('Paste a column of values (one per period), with or without a header row.');
  const hasHead = all[0].some((c) => c !== '' && Number.isNaN(num(c)));
  const width = Math.max(...all.map((r) => r.length)), body = hasHead ? all.slice(1) : all;
  const headers = Array.from({ length: width }, (_, i) => (hasHead ? all[0][i] || `Column ${i + 1}` : width === 1 ? 'value' : `Column ${i + 1}`));
  return { headers, cols: headers.map((_, i) => body.map((r) => num(r[i] ?? ''))) };
}
