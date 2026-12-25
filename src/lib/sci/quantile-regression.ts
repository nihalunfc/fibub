// Quantile regression for the everyday jobs people open Stata qreg or R quantreg for. Plain TypeScript, no DOM.
// The fit minimises the check-function loss sum rho_tau(y - x'b) exactly: a primal-dual interior-point (log-barrier on the
// dual, Koenker and Portnoy 1997 style) followed by a polish to the exact vertex solution (the fit interpolates p points).
// Standard errors: the kernel "robust" sandwich and the "iid" formula exactly as statsmodels QuantReg (Epanechnikov kernel,
// Hall-Sheather bandwidth, Stata 12 scaling), or a pairs bootstrap. Cross-quantile covariances give a Wald test that the
// slopes are equal across quantiles (Koenker and Bassett 1982; empirical-score version for the robust option).
import { rng } from '../ml/core.ts';
import { tSf, chi2Sf } from './hyptest.ts';
import { normPpf } from './distributions.ts';
import { tInv } from './stats.ts';
import { inv } from './path-analysis.ts';

type Mat = number[][];
const solveSPD = (A: Mat, b: number[]) => inv(A).map((r) => r.reduce((s, v, j) => s + v * b[j], 0));
export const rho = (u: number, tau: number) => u * (tau - (u < 0 ? 1 : 0));

export type Method = 'kernel' | 'iid' | 'bootstrap';
export type Coef = { name: string; est: number; se: number; t: number; p: number; lo: number; hi: number };
export type QFit = { tau: number; beta: number[]; resid: number[]; loss: number; lossNull: number; pseudoR1: number; sparsity: number; bandwidth: number };

/** Exact quantile regression fit. X includes the intercept column. */
export function qrFit(X: Mat, y: number[], tau: number): { beta: number[]; resid: number[]; loss: number } {
  const n = y.length, p = X[0].length;
  // scale for conditioning
  const sx = Array.from({ length: p }, (_, j) => { const c = X.map((r) => r[j]); const m = c.reduce((a, b) => a + b, 0) / n; const s = Math.sqrt(c.reduce((a, b) => a + (b - m) ** 2, 0) / n); return j === 0 && c.every((v) => v === c[0]) ? Math.abs(c[0]) || 1 : s || 1; });
  const ym = y.reduce((a, b) => a + b, 0) / n, ys = Math.sqrt(y.reduce((a, b) => a + (b - ym) ** 2, 0) / n) || 1;
  const Z = X.map((r) => r.map((v, j) => v / sx[j])), yz = y.map((v) => (v - ym) / ys);
  // dual: max yz'a s.t. Z'a = (1 - tau) Z'1, 0 < a < 1; start at a = 1 - tau (feasible, interior)
  let a = new Array(n).fill(1 - tau);
  let lam = new Array(p).fill(0);
  for (let mu = 0.5; mu > 1e-11; mu *= 0.05) {
    for (let it = 0; it < 5; it++) {
      const w = a.map((v) => mu * (1 / (v * v) + 1 / ((1 - v) * (1 - v)))), g = a.map((v, i) => yz[i] + mu * (1 / v - 1 / (1 - v)));
      const A: Mat = Array.from({ length: p }, () => new Array(p).fill(0)), rhs = new Array(p).fill(0);
      for (let i = 0; i < n; i++) { const z = Z[i], iw = 1 / w[i]; for (let r = 0; r < p; r++) { rhs[r] += z[r] * iw * g[i]; const zr = z[r] * iw; for (let c = r; c < p; c++) A[r][c] += zr * z[c]; } }
      for (let r = 0; r < p; r++) for (let c = 0; c < r; c++) A[r][c] = A[c][r];
      let l: number[]; try { l = solveSPD(A, rhs); } catch { break; }
      lam = l;
      const d = a.map((_, i) => (g[i] - Z[i].reduce((s, v, j) => s + v * l[j], 0)) / w[i]);
      let t = 1; for (let i = 0; i < n; i++) { if (d[i] > 0) t = Math.min(t, (0.95 * (1 - a[i])) / d[i]); else if (d[i] < 0) t = Math.min(t, (0.95 * a[i]) / -d[i]); }
      const dn = Math.sqrt(d.reduce((s, v, i) => s + v * v * w[i], 0));
      a = a.map((v, i) => v + t * d[i]);
      if (dn < 1e-3 && t === 1) break;
    }
  }
  // y = ym + ys * yz, so b = ys * lam / sx, with ym added on the constant (intercept) column
  let beta = lam.map((v, j) => (v * ys) / sx[j]);
  const c0 = X[0][0]; if (c0 !== 0 && X.every((r) => r[0] === c0)) beta[0] += ym / c0;
  const objOf = (b: number[]) => y.reduce((s, v, i) => s + rho(v - X[i].reduce((q, x, j) => q + x * b[j], 0), tau), 0);
  // polish: exact vertex through the p points with the smallest residuals
  for (let pass = 0; pass < 3; pass++) {
    const r = y.map((v, i) => v - X[i].reduce((q, x, j) => q + x * beta[j], 0));
    const idx = r.map((v, i) => [Math.abs(v), i] as [number, number]).sort((u, v) => u[0] - v[0]).slice(0, p).map((u) => u[1]);
    let nb: number[] | null = null;
    try { const B = idx.map((i) => X[i]), Bi = inv(B); nb = Bi.map((row) => row.reduce((s, v, k) => s + v * y[idx[k]], 0)); } catch { nb = null; }
    if (!nb) break;
    if (objOf(nb) <= objOf(beta) + 1e-10 * (1 + Math.abs(objOf(beta)))) { const same = nb.every((v, j) => Math.abs(v - beta[j]) < 1e-12 * (1 + Math.abs(v))); beta = nb; if (same) break; } else break;
  }
  const resid = y.map((v, i) => v - X[i].reduce((q, x, j) => q + x * beta[j], 0));
  return { beta, resid, loss: resid.reduce((s, e) => s + rho(e, tau), 0) };
}

const quantile7 = (a: number[], q: number) => { const s = [...a].sort((x, y) => x - y), h = (s.length - 1) * q, i = Math.floor(h); return i + 1 < s.length ? s[i] + (h - i) * (s[i + 1] - s[i]) : s[s.length - 1]; };
const phi = (z: number) => Math.exp(-0.5 * z * z) / Math.sqrt(2 * Math.PI);
export function hallSheather(n: number, q: number, alpha = 0.05): number { const z = normPpf(q); return Math.pow(n, -1 / 3) * Math.pow(normPpf(1 - alpha / 2), 2 / 3) * Math.pow((1.5 * phi(z) ** 2) / (2 * z * z + 1), 1 / 3); }
const epa = (u: number) => (Math.abs(u) <= 1 ? 0.75 * (1 - u * u) : 0);

/** Fit at tau with the check-function loss, null (intercept-only) loss, pseudo-R1 and the kernel sparsity estimate. */
export function fitAt(X: Mat, y: number[], tau: number): QFit {
  const n = y.length, f = qrFit(X, y, tau), e = f.resid;
  const qy = quantile7(y, tau), lossNull = y.reduce((s, v) => s + rho(v - qy, tau), 0);
  const iqr = quantile7(e, 0.75) - quantile7(e, 0.25), ym = y.reduce((a, b) => a + b, 0) / n, sdy = Math.sqrt(y.reduce((a, b) => a + (b - ym) ** 2, 0) / n);
  const hh = Math.min(hallSheather(n, tau), 0.99 * Math.min(tau, 1 - tau)), h = Math.min(sdy, iqr / 1.34) * (normPpf(tau + hh) - normPpf(tau - hh));
  const fhat = h > 0 ? e.reduce((s, v) => s + epa(v / h), 0) / (n * h) : NaN;
  return { tau, beta: f.beta, resid: e, loss: f.loss, lossNull, pseudoR1: 1 - f.loss / lossNull, sparsity: 1 / fhat, bandwidth: h };
}

const xtxInv = (X: Mat) => { const p = X[0].length, A: Mat = Array.from({ length: p }, () => new Array(p).fill(0)); for (const r of X) for (let a = 0; a < p; a++) for (let b = 0; b < p; b++) A[a][b] += r[a] * r[b]; return inv(A); };
/** Covariance of the coefficients: 'robust' = statsmodels vcov='robust', 'iid' = statsmodels vcov='iid'. */
export function covariance(X: Mat, f: QFit, method: 'kernel' | 'iid'): Mat {
  const p = X[0].length, XtXi = xtxInv(X), s2 = f.sparsity ** 2;
  if (method === 'iid') return XtXi.map((r) => r.map((v) => v * s2 * f.tau * (1 - f.tau)));
  const M: Mat = Array.from({ length: p }, () => new Array(p).fill(0));
  X.forEach((x, i) => { const e = f.resid[i], d = (Math.abs(e) < 1e-9 ? (f.tau ** 2 + (1 - f.tau) ** 2) / 2 : e > 0 ? f.tau ** 2 : (1 - f.tau) ** 2) * s2; for (let a = 0; a < p; a++) for (let b = 0; b < p; b++) M[a][b] += d * x[a] * x[b]; });
  return mm(mm(XtXi, M), XtXi);
}
const mm = (A: Mat, B: Mat): Mat => A.map((r) => B[0].map((_, j) => r.reduce((s, v, k) => s + v * B[k][j], 0)));

export function coefTable(f: QFit, cov: Mat | null, names: string[], n: number, conf: number, boot?: { se: number[]; lo: number[]; hi: number[] }): Coef[] {
  const p = f.beta.length, df = n - p, tc = tInv(1 - (1 - conf) / 2, df);
  return f.beta.map((b, j) => {
    const se = boot ? boot.se[j] : Math.sqrt(Math.max(0, cov![j][j])), t = b / se;
    return { name: names[j], est: b, se, t, p: Math.min(1, 2 * tSf(Math.abs(t), df)), lo: boot ? boot.lo[j] : b - tc * se, hi: boot ? boot.hi[j] : b + tc * se };
  });
}

/** Joint covariance of the slope estimates at several quantiles (cross blocks from the empirical scores). */
export function jointCov(X: Mat, fits: QFit[], method: 'kernel' | 'iid'): Mat {
  const p = X[0].length, T = fits.length, XtXi = xtxInv(X), n = X.length, V: Mat = Array.from({ length: T * p }, () => new Array(T * p).fill(0));
  for (let a = 0; a < T; a++) for (let b = a; b < T; b++) {
    const fa = fits[a], fb = fits[b], c = 1 / (fa.sparsity ** -1 * fb.sparsity ** -1);
    let B: Mat;
    if (method === 'iid') { const k = (Math.min(fa.tau, fb.tau) - fa.tau * fb.tau) * c; B = XtXi.map((r) => r.map((v) => v * k)); }
    else {
      const M: Mat = Array.from({ length: p }, () => new Array(p).fill(0));
      for (let i = 0; i < n; i++) { const ea = fa.resid[i], eb = fb.resid[i], psa = fa.tau - (Math.abs(ea) < 1e-9 ? 0.5 : ea < 0 ? 1 : 0), psb = fb.tau - (Math.abs(eb) < 1e-9 ? 0.5 : eb < 0 ? 1 : 0), d = (a === b ? (Math.abs(ea) < 1e-9 ? (fa.tau ** 2 + (1 - fa.tau) ** 2) / 2 : psa * psa) : psa * psb) * c, x = X[i]; for (let u = 0; u < p; u++) for (let v = 0; v < p; v++) M[u][v] += d * x[u] * x[v]; }
      B = mm(mm(XtXi, M), XtXi);
    }
    for (let u = 0; u < p; u++) for (let v = 0; v < p; v++) { V[a * p + u][b * p + v] = B[u][v]; V[b * p + v][a * p + u] = B[u][v]; }
  }
  return V;
}
export type EqRow = { name: string; chi2: number; df: number; p: number };
/** Wald tests that each slope (and all slopes together) is the same at every quantile. betas[t] = coefficients at quantile t; V = joint covariance. */
export function equalityTests(betas: number[][], V: Mat, names: string[]): EqRow[] {
  const T = betas.length, p = names.length;
  if (T < 2) return [];
  const stack = betas.flat();
  const wald = (idx: number[]) => {
    const R: number[][] = [], d: number[] = [];
    for (let t = 0; t < T - 1; t++) for (const u of idx) { const r = new Array(T * p).fill(0); r[t * p + u] = 1; r[(t + 1) * p + u] = -1; R.push(r); d.push(stack[t * p + u] - stack[(t + 1) * p + u]); }
    const S = R.map((r) => R.map((s) => { let v = 0; for (let a = 0; a < T * p; a++) if (r[a]) for (let b = 0; b < T * p; b++) if (s[b]) v += r[a] * V[a][b] * s[b]; return v; }));
    const Si = inv(S), chi2 = d.reduce((acc, x, a) => acc + x * Si[a].reduce((q, y, b) => q + y * d[b], 0), 0);
    return { chi2, df: R.length, p: chi2Sf(chi2, R.length) };
  };
  const slopes = names.map((_, u) => u).filter((u) => u > 0);
  const out: EqRow[] = [];
  try { if (slopes.length > 1) out.push({ name: 'All slopes together', ...wald(slopes) }); for (const u of slopes) out.push({ name: names[u], ...wald([u]) }); } catch { return []; }
  return out;
}

// ---------- bootstrap (pairs), chunked so the page never freezes ----------
export type Boot = { total: number; done: number; run: (count: number) => void; draws: number[][][]; summary: (tauIdx: number, conf: number) => { se: number[]; lo: number[]; hi: number[] }; cov: (tauIdxs: number[]) => Mat };
export function makeBoot(X: Mat, y: number[], taus: number[], reps: number, seed: number): Boot {
  const R = rng(seed || 1), n = y.length, draws: number[][][] = taus.map(() => []);
  const b: Boot = {
    total: reps, done: 0, draws,
    run(count) {
      for (let k = 0; k < count && b.done < reps; k++, b.done++) {
        const idx = Array.from({ length: n }, () => R.int(0, n - 1)), Xb = idx.map((i) => X[i]), yb = idx.map((i) => y[i]);
        taus.forEach((t, ti) => { try { draws[ti].push(qrFit(Xb, yb, t).beta); } catch { /* skip singular resample */ } });
      }
    },
    summary(ti, conf) {
      const D = draws[ti], p = D[0]?.length ?? 0, se: number[] = [], lo: number[] = [], hi: number[] = [];
      for (let j = 0; j < p; j++) { const c = D.map((r) => r[j]), m = c.reduce((a, v) => a + v, 0) / c.length; se.push(Math.sqrt(c.reduce((a, v) => a + (v - m) ** 2, 0) / (c.length - 1))); lo.push(quantile7(c, (1 - conf) / 2)); hi.push(quantile7(c, 1 - (1 - conf) / 2)); }
      return { se, lo, hi };
    },
    cov(tis) {
      const p = draws[0][0].length, m = Math.min(...tis.map((t) => draws[t].length)), cols: number[][] = tis.flatMap((t) => Array.from({ length: p }, (_, j) => draws[t].slice(0, m).map((r) => r[j])));
      const mean = cols.map((c) => c.reduce((a, v) => a + v, 0) / m);
      return cols.map((a, i) => cols.map((c, j) => a.reduce((s, v, k) => s + (v - mean[i]) * (c[k] - mean[j]), 0) / (m - 1)));
    },
  };
  return b;
}

/** Design from a pasted table: intercept, numeric columns as they are, text columns as 0/1 dummies against the first level. */
export function buildX(cols: { name: string; values: string[]; numeric: boolean }[], n: number): { X: Mat; names: string[]; notes: string[] } {
  const names = ['Intercept'], notes: string[] = [], X: Mat = Array.from({ length: n }, () => [1]);
  for (const c of cols) {
    if (c.numeric) { names.push(c.name); c.values.forEach((v, i) => X[i].push(Number(v))); continue; }
    const lv = [...new Set(c.values)].sort((a, b) => a.localeCompare(b));
    if (lv.length < 2) throw new Error(`The predictor ${c.name} has only one value. Untick it.`);
    if (lv.length > 15) throw new Error(`The text column ${c.name} has ${lv.length} different values; it looks like an ID. Untick it.`);
    notes.push(`${c.name}: reference level is ${lv[0]}`);
    lv.slice(1).forEach((l) => { names.push(`${c.name}[${l}]`); c.values.forEach((v, i) => X[i].push(v === l ? 1 : 0)); });
  }
  return { X, names, notes };
}
export const olsFit = (X: Mat, y: number[]) => { const XtXi = xtxInv(X), p = X[0].length, Xty = new Array(p).fill(0); X.forEach((r, i) => r.forEach((v, j) => (Xty[j] += v * y[i]))); const b = XtXi.map((r) => r.reduce((s, v, j) => s + v * Xty[j], 0)); const e = y.map((v, i) => v - X[i].reduce((s, x, j) => s + x * b[j], 0)), s2 = e.reduce((s, v) => s + v * v, 0) / (y.length - p); return { beta: b, se: XtXi.map((r, i) => Math.sqrt(r[i] * s2)) }; };

/** Made-up example: 200 hourly wages with age, years of education and sex; the spread grows with education. */
export const EXAMPLE = `wage,age,educ,sex
29.2,56,9,M
53.4,56,19,F
49.3,43,12,M
26.2,33,10,F
19.6,22,8,M
20.5,37,9,F
28.0,38,11,M
25.0,22,13,F
28.9,22,15,F
39.2,65,20,F
39.3,49,19,F
27.0,31,11,M
27.2,40,15,M
37.2,64,19,M
32.5,60,9,M
36.6,58,18,F
24.2,38,13,M
42.0,42,17,M
27.4,50,12,F
28.2,23,16,F
44.0,45,14,F
24.3,32,9,F
34.2,60,17,F
48.6,23,18,F
35.3,51,14,F
29.3,59,13,F
40.1,30,19,F
33.2,60,12,F
53.2,59,19,M
41.2,21,13,M
33.9,52,12,M
32.6,20,12,M
23.3,43,9,F
27.1,40,11,F
17.3,29,11,F
23.6,35,9,F
32.0,56,14,F
41.4,34,13,M
17.5,27,8,F
27.1,51,10,F
35.6,40,19,F
33.1,56,10,M
37.3,31,12,F
42.9,34,19,M
29.5,56,9,M
37.8,43,13,M
31.6,43,18,F
17.6,31,8,F
19.2,21,9,M
64.9,62,19,M
39.4,24,16,F
33.5,58,11,F
39.6,37,14,M
35.9,63,11,F
37.5,38,19,M
39.3,62,19,F
26.7,45,9,M
22.0,31,14,F
31.9,53,10,M
42.7,50,13,M
29.5,51,17,F
38.2,41,17,F
36.7,30,10,F
35.8,49,12,M
19.5,25,13,M
32.2,51,13,M
41.0,49,16,M
71.1,37,17,M
45.7,56,12,M
31.7,29,13,M
20.4,38,9,F
30.6,56,12,F
70.0,37,19,M
31.2,52,14,F
26.1,48,15,F
67.3,62,15,F
49.2,65,15,F
51.0,53,18,F
30.2,56,11,M
19.2,27,12,F
78.4,52,19,M
38.0,58,14,F
51.5,38,20,F
26.1,45,10,M
63.2,42,17,F
34.8,63,14,F
23.2,34,14,M
67.2,38,19,F
20.6,20,10,M
27.3,39,14,F
31.5,48,11,M
35.0,62,12,M
70.3,62,18,F
27.5,35,13,M
36.8,64,17,M
17.3,28,8,F
43.2,57,20,F
41.1,27,19,M
23.7,38,16,F
24.8,23,10,M
45.7,59,16,F
37.0,57,10,M
20.7,26,12,F
25.1,44,8,M
25.0,32,9,F
37.9,42,10,M
27.9,45,10,M
50.9,25,18,F
32.6,59,11,M
39.5,33,18,M
22.0,40,8,F
18.9,23,9,M
20.3,20,9,F
26.5,29,19,M
39.2,35,18,F
33.8,62,8,F
39.4,60,19,M
35.9,42,11,F
31.6,40,11,F
39.8,50,15,M
33.0,59,10,F
44.7,35,20,F
32.5,56,12,F
34.3,38,15,F
65.6,47,15,M
32.3,53,11,M
40.7,43,17,M
48.6,51,20,M
30.0,51,15,F
18.4,20,9,M
38.8,22,18,F
58.8,27,16,M
31.6,30,14,M
27.8,29,16,F
20.6,22,11,M
21.0,30,12,M
42.0,47,14,F
33.2,60,9,M
28.7,36,15,M
24.4,36,10,F
31.4,39,11,M
47.9,51,19,F
33.5,55,15,M
33.6,62,11,M
31.7,37,16,M
36.4,52,20,F
42.0,35,19,M
73.1,57,18,F
25.7,30,12,M
33.0,59,15,F
50.2,43,15,F
38.0,53,9,M
32.7,44,16,F
26.0,34,14,M
34.7,42,14,F
39.3,22,17,F
15.3,22,9,F
36.7,44,11,M
36.0,41,20,M
39.3,57,12,F
21.6,21,11,M
31.3,45,9,M
54.6,42,12,M
45.6,47,15,M
30.9,53,8,M
26.3,44,11,F
26.1,45,11,F
34.2,42,10,F
31.5,48,18,F
42.5,31,20,M
43.2,45,19,F
35.4,50,13,F
16.9,29,9,F
33.8,65,12,M
39.1,54,14,F
37.1,63,13,F
66.8,33,17,M
26.9,40,17,M
41.4,32,19,F
22.3,22,14,F
25.7,21,11,M
28.7,31,19,M
35.5,59,19,M
18.7,27,10,F
31.1,51,11,M
35.4,31,16,F
49.7,23,18,F
27.1,29,20,F
27.6,51,8,M
46.4,43,10,F
34.0,45,13,M
29.9,40,15,F
32.5,32,17,M
30.6,42,15,F
34.6,62,14,M
22.3,29,11,F
45.2,53,16,M
29.8,31,15,M
40.8,29,19,M
21.9,35,10,M
`;
