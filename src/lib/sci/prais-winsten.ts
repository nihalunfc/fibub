// Regression with AR(1) errors by iterated feasible GLS: Prais-Winsten (keeps the first observation, scaled by sqrt(1 - rho^2))
// and Cochrane-Orcutt (drops it), the jobs people open Stata `prais` or R `orcutt` for. Plain TypeScript, no DOM.
// The error model is e_t = rho e_{t-1} + u_t. Each step transforms y and every column of X (the constant too), runs least
// squares, takes the residuals of the ORIGINAL model with the new coefficients and re-estimates rho (Stata's iteration).
// Also builds the segmented (interrupted time series) design so the level and slope change can be compared with Newey-West.
import { lstsq } from './regression.ts';
import { tInv, normInv } from './stats.ts';
import { tSf, chi2Sf, normSf } from './hyptest.ts';

type Mat = number[][];
export type RhoMethod = 'regress' | 'tscorr' | 'dw' | 'theil' | 'nagar' | 'yw';
export const RHO_METHODS: { id: RhoMethod; label: string; help: string }[] = [
  { id: 'regress', label: 'Regress residuals on their lag (Stata default)', help: 'rho = Σ eₜeₜ₋₁ ÷ Σ eₜ₋₁², over t = 2…n' },
  { id: 'tscorr', label: 'Autocorrelation of residuals', help: 'rho = Σ eₜeₜ₋₁ ÷ Σ eₜ²' },
  { id: 'dw', label: 'From the Durbin-Watson statistic', help: 'rho = 1 − DW ÷ 2' },
  { id: 'theil', label: 'Theil', help: 'the autocorrelation × (n − k) ÷ n' },
  { id: 'nagar', label: 'Theil-Nagar', help: 'rho = (n²(1 − DW/2) + k²) ÷ (n² − k²)' },
  { id: 'yw', label: 'Yule-Walker (as statsmodels GLSAR)', help: 'first autocorrelation of the mean-centred residuals, with the lag-1 sum divided by n − 1 and the variance by n' },
];
export const durbinWatson = (e: number[]) => { let a = 0, b = 0; e.forEach((v, i) => { b += v * v; if (i) a += (v - e[i - 1]) ** 2; }); return b > 0 ? a / b : NaN; };
export function acf(e: number[], maxLag: number, centre = true): number[] {
  const n = e.length, m = centre ? e.reduce((s, v) => s + v, 0) / n : 0, c0 = e.reduce((s, v) => s + (v - m) ** 2, 0), out = [1];
  for (let k = 1; k <= maxLag; k++) { let s = 0; for (let i = k; i < n; i++) s += (e[i] - m) * (e[i - k] - m); out.push(c0 > 0 ? s / c0 : NaN); }
  return out;
}
export function estimateRho(e: number[], method: RhoMethod, k: number): number {
  const n = e.length; let c1 = 0, lag2 = 0, c0 = 0;
  for (let i = 0; i < n; i++) { c0 += e[i] * e[i]; if (i) { c1 += e[i] * e[i - 1]; lag2 += e[i - 1] * e[i - 1]; } }
  const dw = durbinWatson(e);
  switch (method) {
    case 'regress': return c1 / lag2;
    case 'tscorr': return c1 / c0;
    case 'dw': return 1 - dw / 2;
    case 'theil': return (c1 / c0) * ((n - k) / n);
    case 'nagar': return (n * n * (1 - dw / 2) + k * k) / (n * n - k * k);
    case 'yw': return acf(e, 1, true)[1] * (n / (n - 1));
  }
}
/** Transform for AR(1) errors: Cochrane-Orcutt rows t = 2..n; Prais-Winsten adds row 1 scaled by sqrt(1 - rho^2). */
export function transform(X: Mat, y: number[], rho: number, pw: boolean): { X: Mat; y: number[] } {
  const rows: Mat = [], ys: number[] = [];
  if (pw) { const s = Math.sqrt(1 - rho * rho); rows.push(X[0].map((v) => v * s)); ys.push(y[0] * s); }
  for (let t = 1; t < y.length; t++) { rows.push(X[t].map((v, j) => v - rho * X[t - 1][j])); ys.push(y[t] - rho * y[t - 1]); }
  return { X: rows, y: ys };
}

export type Coef = { name: string; est: number; se: number; t: number; p: number; lo: number; hi: number; ols: number; olsSe: number };
export type Step = { iter: number; rho: number; rss: number };
export type Fit = {
  coefs: Coef[]; beta: number[]; V: Mat; rho: number; rhoSe: number; history: Step[]; converged: boolean; n: number; nUsed: number; k: number; df: number; sigma: number; rss: number; method: 'pw' | 'co'; rhoMethod: RhoMethod; twoStep: boolean;
  dwOriginal: number; dwTransformed: number; r2Original: number; r2Transformed: number; resid: number[]; residOls: number[]; residTransformed: number[]; fitted: number[];
  acfOls: number[]; acfTransformed: number[]; acfBand: number; ljungBox: { lag: number; q: number; df: number; p: number }; ljungBoxOls: { lag: number; q: number; df: number; p: number }; notes: string[]; conf: number;
};
export type Options = { method: 'pw' | 'co'; rhoMethod: RhoMethod; twoStep?: boolean; maxIter?: number; tol?: number; conf?: number; fixedRho?: number };
function lb(e: number[], h: number, dfLoss: number) { const n = e.length, r = acf(e, h); let q = 0; for (let k = 1; k <= h; k++) q += (r[k] * r[k]) / (n - k); q *= n * (n + 2); const df = Math.max(1, h - dfLoss); return { lag: h, q, df, p: chi2Sf(q, df) }; }

export function fitAr1(X: Mat, y: number[], names: string[], o: Options): Fit {
  const n = y.length, k = X[0].length, conf = o.conf ?? 0.95, notes: string[] = [], pw = o.method === 'pw';
  if (n < k + 4) throw new Error(`Only ${n} rows for ${k} columns of the model (the intercept counts). Add data or drop covariates.`);
  if (y.some((v) => !Number.isFinite(v)) || X.some((r) => r.some((v) => !Number.isFinite(v)))) throw new Error('A value is missing or not a number. Remove or fill it first.');
  let ols: ReturnType<typeof lstsq>;
  try { ols = lstsq(X, y, names); } catch (e) { throw new Error((e as Error).message); }
  const dfO = n - k, s2O = ols.resid.reduce((s, v) => s + v * v, 0) / dfO;
  const olsSe = ols.XtXi.map((r, i) => Math.sqrt(r[i] * s2O));
  const tol = o.tol ?? 1e-6, maxIter = o.maxIter ?? 100, history: Step[] = [];
  let rho = o.fixedRho ?? estimateRho(ols.resid, o.rhoMethod, k), beta = ols.beta, fitT: ReturnType<typeof lstsq> | null = null, converged = false;
  if (Math.abs(rho) >= 1) { notes.push(`The first estimate of rho (${rho.toFixed(3)}) is outside −1 to 1; it was pulled back to ±0.99.`); rho = Math.sign(rho) * 0.99; }
  const once = (r: number) => { const tr = transform(X, y, r, pw); const f = lstsq(tr.X, tr.y, names); return { f, rss: f.resid.reduce((s, v) => s + v * v, 0) }; };
  const iters = o.fixedRho !== undefined ? 1 : o.twoStep ? 1 : maxIter;
  for (let it = 1; it <= iters; it++) {
    let r: ReturnType<typeof once>;
    try { r = once(rho); } catch (e) { throw new Error((e as Error).message); }
    fitT = r.f; beta = r.f.beta; history.push({ iter: it, rho, rss: r.rss });
    if (o.fixedRho !== undefined) { converged = true; break; }
    const e = y.map((v, i) => v - X[i].reduce((s, a, j) => s + a * beta[j], 0));
    let rn = estimateRho(e, o.rhoMethod, k);
    if (Math.abs(rn) >= 1) { notes.push('rho left the range −1 to 1 and was held at ±0.99: the errors look like a random walk, so differencing may suit the data better.'); rn = Math.sign(rn) * 0.99; }
    if (o.twoStep) { rho = rn; try { const r2 = once(rho); fitT = r2.f; beta = r2.f.beta; history.push({ iter: 2, rho, rss: r2.rss }); } catch { /* keep first */ } converged = true; break; }
    if (Math.abs(rn - rho) < tol) { converged = true; rho = rn; break; }
    rho = rn;
  }
  if (!converged) notes.push(`rho had not settled after ${maxIter} steps; the numbers are from the last step.`);
  if (o.twoStep) notes.push('Two-step estimate: rho was estimated once from the OLS residuals and the model fitted once; it does not iterate.');
  const f = fitT!, nUsed = pw ? n : n - 1, df = nUsed - k, rss = f.resid.reduce((s, v) => s + v * v, 0), s2 = rss / df, sigma = Math.sqrt(s2);
  const V = f.XtXi.map((r) => r.map((v) => v * s2)), tc = tInv(1 - (1 - conf) / 2, df);
  // recompute rho once more from the final coefficients for the report and its standard error
  const eFinal = y.map((v, i) => v - X[i].reduce((s, a, j) => s + a * beta[j], 0));
  const coefs: Coef[] = beta.map((b, j) => { const se = Math.sqrt(V[j][j]), t = b / se; return { name: names[j], est: b, se, t, p: Math.min(1, 2 * tSf(Math.abs(t), df)), lo: b - tc * se, hi: b + tc * se, ols: ols.beta[j], olsSe: olsSe[j] }; });
  const my = y.reduce((s, v) => s + v, 0) / n, tss = y.reduce((s, v) => s + (v - my) ** 2, 0), rssO = eFinal.reduce((s, v) => s + v * v, 0);
  // R2 of the transformed model, centred on the weighted mean of the transformed response when there is an intercept column
  const tr = transform(X, y, rho, pw), mt = tr.y.reduce((s, v) => s + v, 0) / tr.y.length, tssT = tr.y.reduce((s, v) => s + (v - mt) ** 2, 0);
  const h = Math.max(2, Math.min(10, Math.floor(n / 5)));
  const rhoSe = Math.sqrt(Math.max(0, (1 - rho * rho) / n));
  const resT = f.resid;
  return {
    coefs, beta, V, rho, rhoSe, history, converged, n, nUsed, k, df, sigma, rss, method: o.method, rhoMethod: o.rhoMethod, twoStep: !!o.twoStep,
    dwOriginal: durbinWatson(ols.resid), dwTransformed: durbinWatson(resT), r2Original: tss > 0 ? 1 - rssO / tss : NaN, r2Transformed: tssT > 0 ? 1 - rss / tssT : NaN,
    resid: eFinal, residOls: ols.resid, residTransformed: resT, fitted: X.map((r) => r.reduce((s, a, j) => s + a * beta[j], 0)),
    acfOls: acf(ols.resid, Math.min(24, Math.max(2, Math.floor(n / 2)))), acfTransformed: acf(resT, Math.min(24, Math.max(2, Math.floor(n / 2)))), acfBand: 1.959964 / Math.sqrt(n),
    ljungBox: lb(resT, h, 0), ljungBoxOls: lb(ols.resid, h, 0), notes, conf,
  };
}

// ---------- panel data: AR(1) with a common or a panel-specific rho and Beck-Katz panel-corrected standard errors ----------
// Follows Stata xtpcse, correlation(ar1) / correlation(psar1): pooled OLS, one rho (or one per panel) from the OLS residuals,
// Prais-Winsten (first row scaled by sqrt(1 - rho_i^2)) or Cochrane-Orcutt (first row dropped) transform inside each panel,
// pooled OLS of the transformed data, then Beck and Katz (1995) standard errors that allow the errors of different panels
// in the same period to be correlated and to have different variances: V = (X'X)^-1 X'(S x I)X (X'X)^-1, S_ij = sum_t u_it u_jt / T.
export type PanelIn = { id: string; X: Mat; y: number[] };
export type PanelOptions = { method: 'pw' | 'co'; rhoMethod: RhoMethod; rhoMode: 'common' | 'panel'; conf?: number };
export type PanelFit = {
  coefs: { name: string; est: number; se: number; seClassic: number; z: number; p: number; lo: number; hi: number; ols: number; olsSe: number }[];
  beta: number[]; V: Mat; rho: number; panels: { id: string; n: number; rho: number; dw: number }[]; nPanels: number; T: number; k: number; nObs: number; sigma: number; r2: number;
  rhoMode: 'common' | 'panel'; method: 'pw' | 'co'; rhoMethod: RhoMethod; notes: string[]; conf: number; resid: number[][]; sigmaMatrix: Mat; waldChi2: number; waldP: number;
};
function pooledRho(es: number[][], method: RhoMethod, k: number): number {
  let c1 = 0, lag2 = 0, c0 = 0, dnum = 0, n = 0;
  for (const e of es) for (let i = 0; i < e.length; i++) { c0 += e[i] * e[i]; n++; if (i) { c1 += e[i] * e[i - 1]; lag2 += e[i - 1] * e[i - 1]; dnum += (e[i] - e[i - 1]) ** 2; } }
  const dw = dnum / c0;
  switch (method) {
    case 'regress': case 'yw': return c1 / lag2;
    case 'tscorr': return c1 / c0;
    case 'dw': return 1 - dw / 2;
    case 'theil': return (c1 / c0) * ((n - k) / n);
    case 'nagar': return (n * n * (1 - dw / 2) + k * k) / (n * n - k * k);
  }
}
export function fitPanelAr1(panels: PanelIn[], names: string[], o: PanelOptions): PanelFit {
  const N = panels.length, notes: string[] = [], conf = o.conf ?? 0.95, pw = o.method === 'pw';
  if (N < 2) throw new Error('A panel needs at least 2 panels (ids). Pick a column with more than one value, or switch the panel off.');
  const T = panels[0].y.length, k = names.length;
  if (panels.some((p) => p.y.length !== T)) throw new Error('The panels must all have the same periods (a balanced panel) for panel-corrected standard errors. Remove the periods that are missing in some panel.');
  if (T < k + 3) throw new Error(`Only ${T} periods per panel for ${k} columns of the model.`);
  if (panels.some((p) => p.y.some((v) => !Number.isFinite(v)) || p.X.some((r) => r.some((v) => !Number.isFinite(v))))) throw new Error('A value is missing or not a number. Remove or fill it first.');
  const Xall = panels.flatMap((p) => p.X), yall = panels.flatMap((p) => p.y), nObs = N * T;
  let ols: ReturnType<typeof lstsq>;
  try { ols = lstsq(Xall, yall, names); } catch (e) { throw new Error((e as Error).message); }
  const s2O = ols.resid.reduce((s, v) => s + v * v, 0) / (nObs - k), olsSe = ols.XtXi.map((r, i) => Math.sqrt(r[i] * s2O));
  const eO = panels.map((_, i) => ols.resid.slice(i * T, (i + 1) * T));
  const clip = (r: number, what: string) => { if (Math.abs(r) >= 1) { notes.push(`${what} was outside −1 to 1 and was held at ±0.99.`); return Math.sign(r) * 0.99; } return r; };
  if (o.rhoMethod === 'yw') notes.push('Yule-Walker is not defined across panels; "regress residuals on their lag" was used.');
  const rhoCommon = o.rhoMode === 'common' ? clip(pooledRho(eO, o.rhoMethod, k), 'The common rho') : NaN;
  const rhos = panels.map((p, i) => (o.rhoMode === 'common' ? rhoCommon : clip(estimateRho(eO[i], o.rhoMethod === 'yw' ? 'regress' : o.rhoMethod, k), `Rho of panel ${p.id}`)));
  const Xs: Mat = [], ys: number[] = [], rowsPer = pw ? T : T - 1;
  panels.forEach((p, i) => { const t = transform(p.X, p.y, rhos[i], pw); Xs.push(...t.X); ys.push(...t.y); });
  let f: ReturnType<typeof lstsq>;
  try { f = lstsq(Xs, ys, names); } catch (e) { throw new Error((e as Error).message); }
  const u = panels.map((_, i) => f.resid.slice(i * rowsPer, (i + 1) * rowsPer));
  const nU = Xs.length, rss = f.resid.reduce((s, v) => s + v * v, 0), s2 = rss / (nU - k);
  // contemporaneous covariance of the panels' errors, and the Beck-Katz sandwich
  const S: Mat = Array.from({ length: N }, (_, i) => Array.from({ length: N }, (_, j) => { let a = 0; for (let t = 0; t < rowsPer; t++) a += u[i][t] * u[j][t]; return a / rowsPer; }));
  const M: Mat = Array.from({ length: k }, () => new Array(k).fill(0));
  for (let t = 0; t < rowsPer; t++) for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const xi = Xs[i * rowsPer + t], xj = Xs[j * rowsPer + t], w = S[i][j]; for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) M[a][b] += w * xi[a] * xj[b]; }
  const A = f.XtXi, AM = A.map((r) => r.map((_, b) => r.reduce((s, v, a) => s + v * M[a][b], 0))), V = AM.map((r) => r.map((_, b) => r.reduce((s, v, a) => s + v * A[a][b], 0)));
  const tz = Math.abs(zInv(1 - (1 - conf) / 2));
  const coefs = f.beta.map((b, j) => { const se = Math.sqrt(V[j][j]), z = b / se; return { name: names[j], est: b, se, seClassic: Math.sqrt(s2 * f.XtXi[j][j]), z, p: Math.min(1, 2 * normSf(Math.abs(z))), lo: b - tz * se, hi: b + tz * se, ols: ols.beta[j], olsSe: olsSe[j] }; });
  const my = yall.reduce((s, v) => s + v, 0) / nObs, tss = yall.reduce((s, v) => s + (v - my) ** 2, 0), rssO = yall.reduce((s, v, i) => s + (v - Xall[i].reduce((a, x, j) => a + x * f.beta[j], 0)) ** 2, 0);
  // Wald chi-square for all coefficients except the constant (first column when it is a constant)
  let waldChi2 = NaN, waldP = NaN;
  if (k > 1 && Xall.every((r) => r[0] === 1)) { const Vs = V.slice(1).map((r) => r.slice(1)), b = f.beta.slice(1); const inv = invSym(Vs); waldChi2 = b.reduce((s, bi, i) => s + bi * b.reduce((a, bj, j) => a + inv[i][j] * bj, 0), 0); waldP = chi2Sf(waldChi2, k - 1); }
  return {
    coefs, beta: f.beta, V, rho: o.rhoMode === 'common' ? rhoCommon : rhos.reduce((s, v) => s + v, 0) / N, panels: panels.map((p, i) => ({ id: p.id, n: T, rho: rhos[i], dw: durbinWatson(eO[i]) })), nPanels: N, T, k, nObs, sigma: Math.sqrt(s2), r2: tss > 0 ? 1 - rssO / tss : NaN,
    rhoMode: o.rhoMode, method: o.method, rhoMethod: o.rhoMethod, notes, conf, resid: u, sigmaMatrix: S, waldChi2, waldP,
  };
}
const zInv = (p: number) => normInv(p);
function invSym(A: Mat): Mat { // Gauss-Jordan inverse of a small matrix
  const n = A.length, M = A.map((r, i) => [...r, ...Array.from({ length: n }, (_, j) => (i === j ? 1 : 0))]);
  for (let c = 0; c < n; c++) { let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r; [M[c], M[p]] = [M[p], M[c]]; const d = M[c][c]; for (let j = 0; j < 2 * n; j++) M[c][j] /= d; for (let r = 0; r < n; r++) if (r !== c) { const m = M[r][c]; for (let j = 0; j < 2 * n; j++) M[r][j] -= m * M[c][j]; } }
  return M.map((r) => r.slice(n));
}

// ---------- interrupted time series design ----------
export type ItsDesign = { X: Mat; names: string[]; time: number[]; post: boolean[]; iL: number; iS: number };
/** Segmented regression columns: intercept, time, level change (after), slope change (time since), then covariates. */
export function itsDesign(time: number[], start: number, extra: Mat = [], extraNames: string[] = []): ItsDesign {
  const post = time.map((t) => t >= start), nPre = post.filter((p) => !p).length;
  if (nPre < 3 || time.length - nPre < 3) throw new Error(`The intervention time splits the series into ${nPre} points before and ${time.length - nPre} after. Each side needs at least 3.`);
  for (let i = 1; i < time.length; i++) if (!(time[i] > time[i - 1])) throw new Error('The time column must increase down the rows.');
  const X = time.map((t, i) => [1, t, post[i] ? 1 : 0, post[i] ? t - start : 0, ...(extra[i] ?? [])]);
  return { X, names: ['Intercept', 'Time', 'Level change (after)', 'Slope change (time since)', ...extraNames], time, post, iL: 2, iS: 3 };
}
/** Counterfactual (no intervention) line from the fitted coefficients. */
export const counterfactual = (X: Mat, beta: number[], iL: number, iS: number) => X.map((r) => r.reduce((s, v, j) => s + (j === iL || j === iS ? 0 : v * beta[j]), 0));

export const EXAMPLE = (() => {
  // Made-up monthly counts with a level drop and slope change at month 25 and AR(1) noise (rho 0.6). Deterministic.
  let s = 7771; const u = () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296), nrm = () => Math.sqrt(-2 * Math.log(u() + 1e-12)) * Math.cos(2 * Math.PI * u());
  const rows = ['month,rate']; let e = 0;
  for (let t = 1; t <= 48; t++) { e = 0.6 * e + 2 * nrm(); const post = t >= 25; const y = 60 + 0.4 * t - (post ? 8 + 0.55 * (t - 25) : 0) + e; rows.push(`${t},${y.toFixed(2)}`); }
  return rows.join('\n');
})();

export const EXAMPLE_PANEL = (() => {
  // Made-up panel: 5 sites x 24 months, outcome = 2 + 0.8 dose + site level + AR(1) noise (rho 0.5) that is partly shared between sites. Deterministic.
  let s = 4242; const u = () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296), nrm = () => Math.sqrt(-2 * Math.log(u() + 1e-12)) * Math.cos(2 * Math.PI * u());
  const T = 24, shared = Array.from({ length: T }, () => nrm()), rows = ['site,month,dose,outcome'];
  for (let i = 0; i < 5; i++) { let e = 0; for (let t = 1; t <= T; t++) { e = 0.5 * e + 0.8 * shared[t - 1] + (0.8 + 0.3 * i) * nrm(); const dose = 5 + 2 * nrm() + 0.5 * i; rows.push(`S${i + 1},${t},${dose.toFixed(2)},${(2 + 0.8 * dose + i + e).toFixed(2)}`); } }
  return rows.join('\n');
})();
