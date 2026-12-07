// Mixed models maths: a linear mixed model y = X b + Z u + e with one grouping factor, random intercepts and
// optionally one random slope (intercept and slope correlated, as lme4's (1 + x | group)). The profiled REML or ML
// deviance is minimised over the relative covariance factor (Nelder-Mead), the way lme4 profiles it: fixed effects and
// the residual variance are solved for each trial value. Fixed-effect p-values use Satterthwaite degrees of freedom
// (as lmerTest), from the Hessian of the REML deviance in the variance parameters. Plain TypeScript, no DOM.
// Checked against lme4 (sleepstudy) and statsmodels MixedLM.
import { tCdf, normCdf, logGamma, tInv } from './stats.ts';
import { chi2Sf } from './hyptest.ts';
import { buildGlmDesign, type GlmDesign } from './glm-calculator.ts';
import type { Table } from './regression.ts';

type Mat = number[][];
const zeros = (r: number, c: number): Mat => Array.from({ length: r }, () => new Array(c).fill(0));
const tr = (A: Mat): Mat => (A.length ? A[0].map((_, j) => A.map((r) => r[j])) : []);
const mul = (A: Mat, B: Mat): Mat => A.map((r) => B[0].map((_, j) => r.reduce((s, v, k) => s + v * B[k][j], 0)));
const sub = (A: Mat, B: Mat): Mat => A.map((r, i) => r.map((v, j) => v - B[i][j]));
const add = (A: Mat, B: Mat): Mat => A.map((r, i) => r.map((v, j) => v + B[i][j]));

/** Cholesky factor (lower) or null when not positive definite. */
function chol(A: Mat): Mat | null {
  const n = A.length, L = zeros(n, n);
  for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) {
    let s = A[i][j]; for (let k = 0; k < j; k++) s -= L[i][k] * L[j][k];
    if (i === j) { if (!(s > 0)) return null; L[i][i] = Math.sqrt(s); } else L[i][j] = s / L[j][j];
  }
  return L;
}
function cholSolve(L: Mat, B: Mat): Mat {
  const n = L.length, m = B[0].length, Y = zeros(n, m), X = zeros(n, m);
  for (let c = 0; c < m; c++) {
    for (let i = 0; i < n; i++) { let s = B[i][c]; for (let k = 0; k < i; k++) s -= L[i][k] * Y[k][c]; Y[i][c] = s / L[i][i]; }
    for (let i = n - 1; i >= 0; i--) { let s = Y[i][c]; for (let k = i + 1; k < n; k++) s -= L[k][i] * X[k][c]; X[i][c] = s / L[i][i]; }
  }
  return X;
}
const logdetChol = (L: Mat) => 2 * L.reduce((s, r, i) => s + Math.log(r[i]), 0);

export type LmmData = {
  y: number[]; X: Mat; names: string[]; group: number[]; nGroups: number;
  /** Values of the random-slope variable (omit for random intercepts only). */
  slope?: number[]; slopeName?: string;
};
type Suff = { X: Mat; Z: Mat; XX: Mat; Xy: number[]; yy: number; ZX: Mat; Zy: number[]; ZZ: Mat; n: number; idx: number[] };

function sufficient(d: LmmData): Suff[] {
  const out: Suff[] = [];
  const members: number[][] = Array.from({ length: d.nGroups }, () => []);
  d.group.forEach((g, i) => members[g].push(i));
  const p = d.X[0].length, q = d.slope ? 2 : 1;
  for (const idx of members) {
    if (!idx.length) continue;
    const X = idx.map((i) => d.X[i]), Z = idx.map((i) => (d.slope ? [1, d.slope[i]] : [1])), y = idx.map((i) => d.y[i]);
    const Xt = tr(X), Zt = tr(Z);
    out.push({ X, Z, XX: mul(Xt, X), Xy: Xt.map((r) => r.reduce((s, v, k) => s + v * y[k], 0)), yy: y.reduce((s, v) => s + v * v, 0), ZX: mul(Zt, X), Zy: Zt.map((r) => r.reduce((s, v, k) => s + v * y[k], 0)), ZZ: mul(Zt, Z), n: idx.length, idx });
  }
  void p; void q;
  return out;
}

type Prof = { crit: number; beta: number[]; rss: number; sigma2: number; XtVXi: Mat; logdetV: number; logdetX: number };
/** Profiled deviance for a relative covariance factor Lambda (q x q, lower). Returns null when the fixed part is singular. */
function profile(S: Suff[], Lam: Mat, p: number, n: number, reml: boolean): Prof | null {
  const q = Lam.length;
  let XtVX = zeros(p, p), XtVy = new Array(p).fill(0), ytVy = 0, logdetV = 0;
  const Lt = tr(Lam);
  for (const g of S) {
    const LZX = mul(Lt, g.ZX), LZy = mul(Lt, g.Zy.map((v) => [v])); // q x p, q x 1
    const M = add(Array.from({ length: q }, (_, i) => Array.from({ length: q }, (_, j) => (i === j ? 1 : 0))), mul(mul(Lt, g.ZZ), Lam));
    const Lm = chol(M); if (!Lm) return null;
    logdetV += logdetChol(Lm);
    const MiLZX = cholSolve(Lm, LZX), MiLZy = cholSolve(Lm, LZy);
    XtVX = sub(XtVX.map((r, i) => r.map((v, j) => v + g.XX[i][j])), mul(tr(LZX), MiLZX));
    const t1 = mul(tr(LZX), MiLZy);
    XtVy = XtVy.map((v, i) => v + g.Xy[i] - t1[i][0]);
    ytVy += g.yy - mul(tr(LZy), MiLZy)[0][0];
  }
  const Lx = chol(XtVX); if (!Lx) return null;
  const beta = cholSolve(Lx, XtVy.map((v) => [v])).map((r) => r[0]);
  const rss = ytVy - beta.reduce((s, b, i) => s + b * XtVy[i], 0);
  if (!(rss > 0)) return null;
  const dof = reml ? n - p : n, sigma2 = rss / dof, logdetX = logdetChol(Lx);
  const crit = dof * (Math.log(2 * Math.PI * sigma2) + 1) + logdetV + (reml ? logdetX : 0);
  const XtVXi = cholSolve(Lx, XtVX.map((_, i) => XtVX.map((__, j) => (i === j ? 1 : 0))));
  return { crit, beta, rss, sigma2, XtVXi, logdetV, logdetX };
}

function nelderMead(f: (x: number[]) => number, x0: number[], step: number[], tol = 1e-13, maxIter = 3000): { x: number[]; fx: number } {
  const n = x0.length;
  let pts = [x0, ...x0.map((_, i) => x0.map((v, j) => (j === i ? v + step[i] : v)))].map((x) => ({ x, f: f(x) }));
  for (let it = 0; it < maxIter; it++) {
    pts.sort((a, b) => a.f - b.f);
    if (Math.abs(pts[n].f - pts[0].f) < tol * (1 + Math.abs(pts[0].f)) && it > 20) break;
    const cen = x0.map((_, j) => pts.slice(0, n).reduce((s, p) => s + p.x[j], 0) / n);
    const mk = (t: number) => { const x = cen.map((c, j) => c + t * (pts[n].x[j] - c)); return { x, f: f(x) }; };
    const r = mk(-1);
    if (r.f < pts[0].f) { const e = mk(-2); pts[n] = e.f < r.f ? e : r; }
    else if (r.f < pts[n - 1].f) pts[n] = r;
    else {
      const c = r.f < pts[n].f ? mk(-0.5) : mk(0.5);
      if (c.f < Math.min(r.f, pts[n].f)) pts[n] = c;
      else pts = pts.map((p, i) => (i === 0 ? p : (() => { const x = p.x.map((v, j) => pts[0].x[j] + 0.5 * (v - pts[0].x[j])); return { x, f: f(x) }; })()));
    }
  }
  pts.sort((a, b) => a.f - b.f);
  return { x: pts[0].x, fx: pts[0].f };
}

const lamFrom = (t: number[], q: number): Mat => (q === 1 ? [[Math.abs(t[0])]] : [[Math.abs(t[0]), 0], [t[1], Math.abs(t[2])]]);

export type LmmFit = {
  method: 'reml' | 'ml'; n: number; nGroups: number; p: number; names: string[]; slopeName?: string;
  beta: number[]; se: number[]; t: number[]; df: number[]; pval: number[]; lo: number[]; hi: number[]; dfMethod: 'Satterthwaite' | 'normal';
  sigma2: number; tau: Mat; sdRe: number[]; corr: number | null; icc: number | null; iccNote: string;
  crit: number; logLik: number; aic: number; bic: number; npar: number;
  groups: string[]; blup: number[][]; blupNames: string[]; fitted: number[]; resid: number[]; marginal: number[]; singular: boolean; notes: string[];
  data: LmmData; cov: Mat;
};

export function fitLmm(d: LmmData, method: 'reml' | 'ml' = 'reml', groupLabels: string[] = [], conf = 0.95): LmmFit {
  const n = d.y.length, p = d.X[0].length, q = d.slope ? 2 : 1;
  if (n <= p + 1) throw new Error(`There are ${n} rows but ${p} fixed coefficients. You need more rows.`);
  const S = sufficient(d);
  if (S.length < 2) throw new Error('The grouping column needs at least 2 different groups.');
  const reml = method === 'reml';
  const obj = (t: number[]) => { const pr = profile(S, lamFrom(t, q), p, n, reml); return pr ? pr.crit : 1e300; };
  const sdy = Math.sqrt(d.y.reduce((s, v) => s + (v - d.y.reduce((a, b) => a + b, 0) / n) ** 2, 0) / (n - 1)) || 1;
  const sds = d.slope ? Math.sqrt(d.slope.reduce((s, v) => s + (v - d.slope!.reduce((a, b) => a + b, 0) / n) ** 2, 0) / (n - 1)) || 1 : 1;
  const starts = q === 1 ? [[1], [0.3], [3]] : [[1, 0, 0.5 / sds], [1, 0, 0.1 / sds], [0.3, 0, 0.05 / sds], [2, 0, 1 / sds]].map((s) => s.map((v, i) => (i === 2 ? v * sdy : v)));
  let best = { x: starts[0], fx: Infinity };
  for (const s of starts) { const r = nelderMead(obj, s, s.map((v) => Math.max(0.1, Math.abs(v)) * 0.5)); if (r.fx < best.fx) best = r; }
  for (let i = 0; i < 6; i++) { const r = nelderMead(obj, best.x, best.x.map((v) => Math.max(0.01, Math.abs(v)) * 0.2)); if (best.fx - r.fx < 1e-12) { if (r.fx <= best.fx) best = r; break; } best = r; }
  const Lam = lamFrom(best.x, q);
  const pr = profile(S, Lam, p, n, reml);
  if (!pr) throw new Error('The model could not be fitted: the fixed-effect columns are collinear or the data are degenerate.');
  const { beta, sigma2 } = pr;
  const tau = mul(Lam, tr(Lam)).map((r) => r.map((v) => v * sigma2)); // random-effect covariance
  const sdRe = tau.map((r, i) => Math.sqrt(Math.max(0, r[i])));
  const singular = Lam.some((r, i) => r[i] < 1e-5) || (q === 2 && Math.abs(tau[0][1] / (sdRe[0] * sdRe[1] || 1)) > 0.9999);
  const corr = q === 2 && sdRe[0] > 0 && sdRe[1] > 0 ? tau[0][1] / (sdRe[0] * sdRe[1]) : null;
  // BLUPs, fitted and residuals
  const Lt = tr(Lam), blup: number[][] = [], fitted = new Array(n).fill(0), marginal = new Array(n).fill(0), glab: string[] = [];
  S.forEach((g) => {
    const r = g.idx.map((i) => d.y[i] - d.X[i].reduce((s, v, j) => s + v * beta[j], 0));
    const Ztr = tr(g.Z).map((row) => row.reduce((s, v, k) => s + v * r[k], 0));
    const LZr = mul(Lt, Ztr.map((v) => [v]));
    const M = add(Array.from({ length: q }, (_, i) => Array.from({ length: q }, (_, j) => (i === j ? 1 : 0))), mul(mul(Lt, g.ZZ), Lam));
    const u = cholSolve(chol(M)!, LZr), b = mul(Lam, u).map((x) => x[0]);
    blup.push(b); glab.push(groupLabels[d.group[g.idx[0]]] ?? String(d.group[g.idx[0]] + 1));
    g.idx.forEach((i, k) => { const m = d.X[i].reduce((s, v, j) => s + v * beta[j], 0); marginal[i] = m; fitted[i] = m + g.Z[k].reduce((s, v, c) => s + v * b[c], 0); });
  });
  const resid = d.y.map((v, i) => v - fitted[i]);
  // Fixed-effect standard errors and Satterthwaite df
  const cov = pr.XtVXi.map((r) => r.map((v) => v * sigma2));
  const se = beta.map((_, j) => Math.sqrt(cov[j][j]));
  let df = beta.map(() => Infinity), dfMethod: LmmFit['dfMethod'] = 'normal';
  const notes: string[] = [];
  if (reml) {
    try {
      const sat = satterthwaite(S, tau, sigma2, p, n);
      if (sat) { df = sat; dfMethod = 'Satterthwaite'; }
    } catch { /* fall back to normal */ }
  }
  if (dfMethod === 'normal') notes.push(reml ? 'The degrees of freedom could not be worked out (the fit sits on a boundary, such as a variance of 0), so p-values use the normal curve.' : 'ML fit: p-values use the normal curve. Use REML for t tests with degrees of freedom.');
  const tv = beta.map((b, j) => b / se[j]);
  const pval = tv.map((t, j) => (Number.isFinite(df[j]) ? 2 * (1 - tCdf(Math.abs(t), df[j])) : 2 * (1 - normCdf(Math.abs(t)))));
  const crit95 = beta.map((_, j) => (Number.isFinite(df[j]) ? tInv(1 - (1 - conf) / 2, df[j]) : 1.959963984540054));
  const npar = p + (q * (q + 1)) / 2 + 1;
  // ICC
  let icc: number | null = null, iccNote = '';
  if (q === 1) { icc = tau[0][0] / (tau[0][0] + sigma2); iccNote = 'Share of the unexplained variance that sits between groups: intercept variance / (intercept variance + residual variance).'; }
  else {
    const xm = d.slope!.reduce((s, v) => s + v, 0) / n, v = tau[0][0] + 2 * tau[0][1] * xm + tau[1][1] * xm * xm;
    icc = v / (v + sigma2); iccNote = `With a random slope the group share depends on ${d.slopeName ?? 'x'}; shown at its mean (${+xm.toPrecision(4)}).`;
  }
  return {
    method, n, nGroups: S.length, p, names: d.names, slopeName: d.slopeName, beta, se, t: tv, df, pval, lo: beta.map((b, j) => b - crit95[j] * se[j]), hi: beta.map((b, j) => b + crit95[j] * se[j]), dfMethod,
    sigma2, tau, sdRe, corr, icc, iccNote, crit: pr.crit, logLik: -pr.crit / 2, aic: pr.crit + 2 * npar, bic: pr.crit + npar * Math.log(n), npar,
    groups: glab, blup, blupNames: q === 1 ? ['(Intercept)'] : ['(Intercept)', d.slopeName ?? 'slope'], fitted, resid, marginal, singular, notes, data: d, cov,
  };
}

/** Satterthwaite df for each fixed effect, from the Hessian of the REML deviance in (tau entries, sigma2). */
function satterthwaite(S: Suff[], tau: Mat, sigma2: number, p: number, n: number): number[] | null {
  const q = tau.length;
  const phi0 = q === 1 ? [tau[0][0], sigma2] : [tau[0][0], tau[1][0], tau[1][1], sigma2];
  const lam = (ph: number[]): Mat | null => {
    const s2 = ph[ph.length - 1]; if (!(s2 > 0)) return null;
    if (q === 1) return ph[0] >= 0 ? [[Math.sqrt(ph[0] / s2)]] : null;
    const a = ph[0] / s2, b = ph[1] / s2, c = ph[2] / s2;
    if (!(a > 0)) return null; const l11 = Math.sqrt(a), l21 = b / l11, r = c - l21 * l21; if (!(r >= 0)) return null;
    return [[l11, 0], [l21, Math.sqrt(r)]];
  };
  const dev = (ph: number[]): number => {
    const L = lam(ph); if (!L) return NaN;
    const pr = profile(S, L, p, n, true); if (!pr) return NaN;
    const s2 = ph[ph.length - 1]; // deviance at these absolute parameters: (n-p) log s2 + logdetV + logdetX + rss / s2
    return (n - p) * Math.log(s2) + pr.logdetV + pr.logdetX + pr.rss / s2;
  };
  const varB = (ph: number[]): number[] => { const L = lam(ph); const pr = L && profile(S, L, p, n, true); return pr ? pr.XtVXi.map((r, i) => r[i] * ph[ph.length - 1]) : new Array(p).fill(NaN); };
  const k = phi0.length, h = phi0.map((v) => Math.max(Math.abs(v), 1e-8) * 1e-3);
  const at = (d: number[]) => phi0.map((v, i) => v + d[i]);
  const e = (i: number, s: number) => { const d = new Array(k).fill(0); d[i] = s; return d; };
  const f0 = dev(phi0), H = zeros(k, k);
  for (let i = 0; i < k; i++) {
    H[i][i] = (dev(at(e(i, h[i]))) - 2 * f0 + dev(at(e(i, -h[i])))) / (h[i] * h[i]);
    for (let j = i + 1; j < k; j++) {
      const f = (si: number, sj: number) => { const d = new Array(k).fill(0); d[i] = si * h[i]; d[j] = sj * h[j]; return dev(at(d)); };
      H[i][j] = H[j][i] = (f(1, 1) - f(1, -1) - f(-1, 1) + f(-1, -1)) / (4 * h[i] * h[j]);
    }
  }
  if (H.some((r) => r.some((v) => !Number.isFinite(v)))) return null;
  const Lh = chol(H); if (!Lh) return null;
  const A = cholSolve(Lh, H.map((_, i) => H.map((__, j) => (i === j ? 2 : 0)))); // 2 H^-1
  const v0 = varB(phi0), grad: number[][] = [];
  for (let i = 0; i < k; i++) { const a = varB(at(e(i, h[i]))), b = varB(at(e(i, -h[i]))); grad.push(a.map((v, j) => (v - b[j]) / (2 * h[i]))); }
  const out = v0.map((v, j) => {
    let s = 0; for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) s += grad[a][j] * A[a][b] * grad[b][j];
    return s > 0 ? (2 * v * v) / s : Infinity;
  });
  return out.every((x) => Number.isFinite(x) && x > 0) ? out : null;
}

// ---------- Model comparison by likelihood ratio (ML fits) ----------
export type Lrt = { label: string; df: number; chi2: number; p: number; note?: string };
function fitOls(d: LmmData) {
  const n = d.y.length, p = d.X[0].length;
  const XtX = zeros(p, p), Xty = new Array(p).fill(0); let yy = 0;
  d.X.forEach((r, i) => { r.forEach((a, j) => { Xty[j] += a * d.y[i]; r.forEach((b, k) => { XtX[j][k] += a * b; }); }); yy += d.y[i] ** 2; });
  const L = chol(XtX); if (!L) return null;
  const b = cholSolve(L, Xty.map((v) => [v])).map((r) => r[0]);
  const rss = yy - b.reduce((s, v, i) => s + v * Xty[i], 0);
  return n * (Math.log(2 * Math.PI * rss / n) + 1);
}
export function compareModels(d: LmmData, terms: { label: string; cols: number[] }[], full?: LmmFit): Lrt[] {
  const ml = fitLmm(d, 'ml', []);
  const out: Lrt[] = [];
  const mk = (label: string, crit: number | null, df: number, note?: string) => { if (crit === null) return; const chi2 = Math.max(0, crit - ml.crit); out.push({ label, df, chi2, p: chi2Sf(chi2, df), note }); };
  if (d.slope) {
    const r = fitLmm({ ...d, slope: undefined, slopeName: undefined }, 'ml', []);
    mk(`Random slope for ${d.slopeName ?? 'x'} (variance and correlation)`, r.crit, 2, 'The test is on the edge of the allowed values, so the p-value is a little conservative.');
  }
  mk('Group intercepts (versus an ordinary regression)', fitOls(d), d.slope ? 3 : 1, 'On the edge of the allowed values: the p-value is conservative (about double).');
  for (const t of terms) {
    const keep = d.X[0].map((_, j) => j).filter((j) => !t.cols.includes(j));
    const r = fitLmm({ ...d, X: d.X.map((row) => keep.map((j) => row[j])), names: keep.map((j) => d.names[j]) }, 'ml', []);
    mk(`Fixed effect: ${t.label}`, r.crit, t.cols.length);
  }
  void full;
  return out;
}

// ---------- From a table ----------
export type LmmSpec = { y: string; group: string; xs: string[]; categorical: string[]; reference: Record<string, string>; slope?: string; method: 'reml' | 'ml'; conf?: number };
export function runLmm(t: Table, s: LmmSpec) {
  if (!s.group) throw new Error('Choose the grouping column (for example subject).');
  if (s.group === s.y || s.xs.includes(s.group)) throw new Error('The grouping column must be different from the response and the predictors.');
  if (s.slope && !s.xs.includes(s.slope)) throw new Error('The random slope variable must also be one of the fixed predictors.');
  if (s.slope && s.categorical.includes(s.slope)) throw new Error('A random slope needs a numeric predictor.');
  const gi = t.headers.indexOf(s.group);
  // Build a design with the group column as an extra "predictor" only for missing-value screening.
  const des: GlmDesign = buildGlmDesign(t, { y: s.y, xs: [...s.xs, s.group], categorical: [...s.categorical, s.group], reference: s.reference, family: 'gamma', link: 'log' });
  void des;
  const d0 = buildGlmDesign(t, { y: s.y, xs: s.xs, categorical: s.categorical, reference: s.reference, family: 'gamma', link: 'log' });
  // Rows used must also have a group.
  const keep = d0.used.map((r, k) => ({ r, k })).filter(({ r }) => t.rows[r][gi] !== '');
  const labels = [...new Set(keep.map(({ r }) => t.rows[r][gi]))];
  if (labels.length < 2) throw new Error(`${s.group} has only ${labels.length} group. A mixed model needs at least 2 groups (ideally 5 or more).`);
  const X = keep.map(({ k }) => d0.X[k]), y = keep.map(({ k }) => d0.y[k]);
  const grp = keep.map(({ r }) => labels.indexOf(t.rows[r][gi]));
  let slope: number[] | undefined;
  if (s.slope) { const j = d0.names.indexOf(s.slope); slope = X.map((r) => r[j]); }
  const data: LmmData = { y, X, names: d0.names, group: grp, nGroups: labels.length, slope, slopeName: s.slope };
  if (slope && labels.length < 3) throw new Error('A random slope needs at least 3 groups.');
  const fit = fitLmm(data, s.method, labels, s.conf ?? 0.95);
  const terms: { label: string; cols: number[] }[] = [];
  d0.terms.forEach((tm, j) => { if (j === 0) return; const ex = terms.find((x) => x.label === tm.source); if (ex) ex.cols.push(j); else terms.push({ label: tm.source, cols: [j] }); });
  return { fit, design: d0, terms, labels, data, notes: d0.notes };
}

export const EXAMPLE_MIXED = `plant,week,diet,height
P1,0,basic,13.3
P1,1,basic,13.8
P1,2,basic,14.8
P1,3,basic,15.9
P1,4,basic,16.0
P2,0,rich,11.3
P2,1,rich,12.1
P2,2,rich,14.2
P2,3,rich,16.6
P2,4,rich,18.7
P3,0,basic,8.7
P3,1,basic,10.1
P3,2,basic,12.6
P3,3,basic,13.8
P3,4,basic,15.8
P4,0,rich,12.1
P4,1,rich,15.1
P4,2,rich,18.4
P4,3,rich,22.0
P4,4,rich,23.9
P5,0,basic,9.2
P5,1,basic,11.9
P5,2,basic,14.9
P5,3,basic,17.1
P5,4,basic,19.3
P6,0,rich,11.5
P6,1,rich,12.1
P6,2,rich,13.3
P6,3,rich,15.8
P6,4,rich,17.6
P7,0,basic,9.3
P7,1,basic,10.9
P7,2,basic,13.2
P7,3,basic,14.4
P7,4,basic,15.7
P8,0,rich,11.2
P8,1,rich,14.6
P8,2,rich,17.2
P8,3,rich,19.4
P8,4,rich,21.7
P9,0,basic,10.7
P9,1,basic,11.6
P9,2,basic,11.5
P9,3,basic,13.4
P9,4,basic,13.9
P10,0,rich,10.7
P10,1,rich,13.4
P10,2,rich,15.5
P10,3,rich,15.7
P10,4,rich,18.4`;
void logGamma;
