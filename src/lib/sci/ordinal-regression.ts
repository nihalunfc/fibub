// Ordinal (proportional-odds) regression and multinomial logistic regression, for the jobs people open
// SPSS PLUM, R MASS::polr and nnet::multinom or Stata ologit for. Plain TypeScript, no DOM.
// Ordinal model: P(Y <= j) = F(theta_j - x'b), F = logistic or normal (probit) distribution function; maximum
// likelihood by Newton-Raphson with the exact gradient and Hessian, step halving to keep thresholds ordered.
// Multinomial: log(P(Y = k) / P(Y = ref)) = x'b_k, Newton-Raphson with the exact Hessian.
// Proportional-odds check: the Brant (1990) Wald test, from K-1 separate binary logistic fits.
import { normSf } from './hyptest.ts';
import { chi2Sf } from './hyptest.ts';
import { normPpf } from './distributions.ts';
import { inv, logdet } from './path-analysis.ts';

type Mat = number[][];
export type Link = 'logit' | 'probit';

// ---------- design ----------
export type Design = { X: Mat; names: string[]; notes: string[] };
/** Predictor columns: numbers stay numbers; text columns become 0/1 dummies against the first level (alphabetical or numeric order). */
export function buildX(cols: { name: string; values: string[]; numeric: boolean }[]): Design {
  const n = cols[0]?.values.length ?? 0, names: string[] = [], notes: string[] = [], out: number[][] = Array.from({ length: n }, () => []);
  for (const c of cols) {
    if (c.numeric) { names.push(c.name); c.values.forEach((v, i) => out[i].push(Number(v))); continue; }
    const lv = [...new Set(c.values)].sort((a, b) => a.localeCompare(b));
    if (lv.length < 2) throw new Error(`The predictor ${c.name} has only one value, so it cannot explain anything. Untick it.`);
    if (lv.length > 15) throw new Error(`The text column ${c.name} has ${lv.length} different values; it looks like an ID or a free-text column. Untick it.`);
    notes.push(`${c.name}: reference level is ${lv[0]}`);
    lv.slice(1).forEach((l) => { names.push(`${c.name}[${l}]`); c.values.forEach((v, i) => out[i].push(v === l ? 1 : 0)); });
  }
  return { X: out, names, notes };
}

// ---------- small helpers ----------
const logistic = (z: number) => (z >= 0 ? 1 / (1 + Math.exp(-z)) : Math.exp(z) / (1 + Math.exp(z)));
const F_ = { logit: { cdf: logistic, pdf: (z: number) => { const p = logistic(z); return p * (1 - p); }, dpdf: (z: number) => { const p = logistic(z); return p * (1 - p) * (1 - 2 * p); }, inv: (p: number) => Math.log(p / (1 - p)) },
  probit: { cdf: (z: number) => 1 - normSf(z), pdf: (z: number) => Math.exp(-0.5 * z * z) / Math.sqrt(2 * Math.PI), dpdf: (z: number) => -z * Math.exp(-0.5 * z * z) / Math.sqrt(2 * Math.PI), inv: (p: number) => normPpf(p) } };
const zP = (z: number) => 2 * normSf(Math.abs(z));
const zCrit = (conf: number) => normPpf(1 - (1 - conf) / 2);
function solve(H: Mat, g: number[]): number[] { const Hi = inv(H); return Hi.map((r) => r.reduce((s, v, j) => s + v * g[j], 0)); }
export const f4 = (v: number) => (Number.isFinite(v) ? v.toFixed(4) : '–');

export type Coef = { name: string; est: number; se: number; z: number; p: number; lo: number; hi: number; or: number; orLo: number; orHi: number };
export type Classif = { labels: string[]; counts: number[][]; accuracy: number };
export type Common = { n: number; k: number; labels: string[]; ll: number; llNull: number; lr: number; lrDf: number; lrP: number; aic: number; bic: number; mcfadden: number; nagelkerke: number; coverSep: boolean; classif: Classif; iter: number; converged: boolean };
export type OrdFit = Common & { kind: 'ordinal'; link: Link; coefs: Coef[]; thresholds: Coef[]; beta: number[]; theta: number[]; cov: Mat; xNames: string[]; X: Mat; y: number[] };

function summarise(est: number[], cov: Mat, names: string[], conf: number, expo: boolean): Coef[] {
  const zc = zCrit(conf);
  return est.map((b, i) => { const se = Math.sqrt(Math.max(0, cov[i][i])), z = b / se; return { name: names[i], est: b, se, z, p: zP(z), lo: b - zc * se, hi: b + zc * se, or: expo ? Math.exp(b) : NaN, orLo: expo ? Math.exp(b - zc * se) : NaN, orHi: expo ? Math.exp(b + zc * se) : NaN }; });
}
function classify(y: number[], pred: number[], labels: string[]): Classif {
  const K = labels.length, counts = Array.from({ length: K }, () => new Array(K).fill(0));
  y.forEach((t, i) => counts[t][pred[i]]++);
  return { labels, counts, accuracy: y.reduce((s, t, i) => s + (t === pred[i] ? 1 : 0), 0) / y.length };
}

// ---------- ordinal ----------
/** Category probabilities for one row of linear predictor values. */
export function ordProbs(theta: number[], eta: number, link: Link): number[] {
  const F = F_[link].cdf, K = theta.length + 1, out: number[] = []; let prev = 0;
  for (let j = 0; j < K - 1; j++) { const c = F(theta[j] - eta); out.push(c - prev); prev = c; }
  out.push(1 - prev); return out;
}
function ordLL(X: Mat, y: number[], par: number[], p: number, K: number, link: Link, grad?: number[], hess?: Mat): number {
  const F = F_[link], m = p + K - 1; let ll = 0;
  const th = par.slice(p);
  for (let i = 0; i < y.length; i++) {
    const k = y[i], x = X[i]; let eta = 0; for (let j = 0; j < p; j++) eta += x[j] * par[j];
    const a = k < K - 1 ? th[k] - eta : Infinity, b = k > 0 ? th[k - 1] - eta : -Infinity;
    const Fa = k < K - 1 ? F.cdf(a) : 1, Fb = k > 0 ? F.cdf(b) : 0, P = Math.max(Fa - Fb, 1e-300);
    ll += Math.log(P);
    if (!grad) continue;
    const ga = k < K - 1 ? F.pdf(a) : 0, gb = k > 0 ? F.pdf(b) : 0, ha = k < K - 1 ? F.dpdf(a) : 0, hb = k > 0 ? F.dpdf(b) : 0;
    // derivative vectors of P over the parameters, as sparse (index, value) lists
    const d = new Array(m).fill(0); for (let j = 0; j < p; j++) d[j] = -(ga - gb) * x[j];
    if (k < K - 1) d[p + k] += ga; if (k > 0) d[p + k - 1] += -gb;
    for (let r = 0; r < m; r++) grad[r] += d[r] / P;
    if (!hess) continue;
    // second derivatives of P
    const s = new Array(m).fill(0); // helper: d(dP/deta)/dparams handled below
    void s;
    const H2: Mat = Array.from({ length: m }, () => new Array(m).fill(0));
    for (let r = 0; r < p; r++) for (let c = 0; c < p; c++) H2[r][c] = (ha - hb) * x[r] * x[c];
    for (let r = 0; r < p; r++) { if (k < K - 1) { H2[r][p + k] += -ha * x[r]; H2[p + k][r] += -ha * x[r]; } if (k > 0) { H2[r][p + k - 1] += hb * x[r]; H2[p + k - 1][r] += hb * x[r]; } }
    if (k < K - 1) H2[p + k][p + k] += ha; if (k > 0) H2[p + k - 1][p + k - 1] += -hb;
    for (let r = 0; r < m; r++) for (let c = 0; c < m; c++) hess[r][c] += H2[r][c] / P - (d[r] * d[c]) / (P * P);
  }
  return ll;
}
/** Proportional-odds model. y holds category indices 0..K-1 (low to high); X has no intercept column. */
export function ordinalFit(X: Mat, y: number[], labels: string[], xNames: string[], link: Link = 'logit', conf = 0.95): OrdFit {
  const n = y.length, p = X[0]?.length ?? 0, K = labels.length;
  if (K < 3) throw new Error('An ordinal outcome needs at least 3 categories. For two categories use logistic regression in the regression workbench.');
  if (p < 1) throw new Error('Choose at least one predictor.');
  const counts = new Array(K).fill(0); y.forEach((k) => counts[k]++);
  const empty = labels.filter((_, k) => counts[k] === 0);
  if (empty.length) throw new Error(`No rows have the category "${empty[0]}". Remove it from the category order or merge it.`);
  if (n < p + K + 2) throw new Error(`Too few rows (${n}) for ${p} predictors and ${K} categories.`);
  const F = F_[link];
  // standardise columns for stable steps, convert back at the end
  const mu = xNames.map((_, j) => X.reduce((s, r) => s + r[j], 0) / n), sd = xNames.map((_, j) => Math.sqrt(X.reduce((s, r) => s + (r[j] - mu[j]) ** 2, 0) / n) || 1);
  if (xNames.some((_, j) => sd[j] === 1 && X.every((r) => r[j] === X[0][j]))) throw new Error('A predictor never changes (every row has the same value). Untick it.');
  const Z = X.map((r) => r.map((v, j) => (v - mu[j]) / sd[j]));
  let cum = 0; const th0 = counts.slice(0, K - 1).map((c) => { cum += c / n; return F.inv(Math.min(Math.max(cum, 1e-6), 1 - 1e-6)); });
  let par = [...new Array(p).fill(0), ...th0], m = p + K - 1, ll = ordLL(Z, y, par, p, K, link), iter = 0, converged = false;
  const llNull = ordLL(Z.map(() => []), y, [...th0], 0, K, link);
  for (; iter < 100; iter++) {
    const g = new Array(m).fill(0), H: Mat = Array.from({ length: m }, () => new Array(m).fill(0));
    ordLL(Z, y, par, p, K, link, g, H);
    let step: number[]; try { step = solve(H.map((r) => r.map((v) => -v)), g); } catch { throw new Error(iter > 2 ? 'The fit diverged: a predictor perfectly separates some categories (the estimate would be infinite). Merge sparse categories or drop that predictor.' : 'The model could not be fitted: the predictors are exactly related to each other. Untick one.'); }
    let t = 1, ok = false;
    for (let h = 0; h < 40; h++) {
      const np = par.map((v, i) => v + t * step[i]); let ordered = true; for (let j = 1; j < K - 1; j++) if (!(np[p + j] > np[p + j - 1])) ordered = false;
      if (ordered) { const l2 = ordLL(Z, y, np, p, K, link); if (l2 >= ll - 1e-12) { const dl = l2 - ll; par = np; ll = l2; ok = true; if (dl < 1e-10 && Math.max(...step.map(Math.abs)) * t < 1e-8) converged = true; break; } }
      t /= 2;
    }
    if (!ok || converged) { converged = converged || ok === false; break; }
  }
  if (Math.max(...par.map(Math.abs)) > 30) throw new Error('The fit diverged: some category is perfectly separated by a predictor (the estimate would be infinite). Merge sparse categories or drop that predictor.');
  const gF = new Array(m).fill(0), HF: Mat = Array.from({ length: m }, () => new Array(m).fill(0));
  ordLL(Z, y, par, p, K, link, gF, HF);
  let covZ: Mat; try { covZ = inv(HF.map((r) => r.map((v) => -v))); } catch { throw new Error('The covariance of the estimates could not be computed (a predictor is nearly a copy of another).'); }
  // back to the original scale: eta = sum b_j (x_j - mu_j)/sd_j ; beta_j = b_j / sd_j ; theta_k = theta_k' + sum beta_j mu_j
  const A: Mat = Array.from({ length: m }, (_, r) => new Array(m).fill(0));
  for (let j = 0; j < p; j++) A[j][j] = 1 / sd[j];
  for (let k = 0; k < K - 1; k++) { A[p + k][p + k] = 1; for (let j = 0; j < p; j++) A[p + k][j] = mu[j] / sd[j]; }
  const est = A.map((r) => r.reduce((s, v, j) => s + v * par[j], 0));
  const cov = A.map((r) => A.map((_, c) => { let s = 0; for (let a = 0; a < m; a++) for (let b = 0; b < m; b++) s += r[a] * covZ[a][b] * A[c][b]; return s; }));
  const beta = est.slice(0, p), theta = est.slice(p);
  const coefs = summarise(beta, cov.slice(0, p).map((r) => r.slice(0, p)), xNames, conf, true);
  const thNames = labels.slice(0, K - 1).map((l, k) => `${l} | ${labels[k + 1]}`);
  const thresholds = summarise(theta, cov.slice(p).map((r) => r.slice(p)), thNames, conf, false);
  const pred = X.map((r) => { const e = r.reduce((s, v, j) => s + v * beta[j], 0), pr = ordProbs(theta, e, link); return pr.indexOf(Math.max(...pr)); });
  const lr = 2 * (ll - llNull), lrDf = p, aic = -2 * ll + 2 * m, bic = -2 * ll + m * Math.log(n);
  const cs = 1 - Math.exp((2 / n) * (llNull - ll)), nk = cs / (1 - Math.exp((2 / n) * llNull));
  return { kind: 'ordinal', link, n, k: m, labels, ll, llNull, lr, lrDf, lrP: chi2Sf(lr, lrDf), aic, bic, mcfadden: 1 - ll / llNull, nagelkerke: nk, coverSep: false, classif: classify(y, pred, labels), iter, converged: true, coefs, thresholds, beta, theta, cov, xNames, X, y };
}
/** Predicted probabilities of each category for the row x. */
export function ordPredict(f: OrdFit, x: number[]): number[] { return ordProbs(f.theta, x.reduce((s, v, j) => s + v * f.beta[j], 0), f.link); }

// ---------- Brant test ----------
export type BrantRow = { name: string; chi2: number; df: number; p: number };
/** Brant (1990) Wald test of the proportional-odds assumption: overall and for each predictor. Logit link. */
export function brantTest(X: Mat, y: number[], K: number, xNames: string[]): { rows: BrantRow[]; betas: number[][]; note: string } | null {
  const n = y.length, p = xNames.length, J = K - 1;
  if (J < 2) return null;
  const XA = X.map((r) => [1, ...r]), q = p + 1, B: number[][] = [], PI: number[][] = [], Ainv: Mat[] = [];
  for (let j = 0; j < J; j++) {
    const yj = y.map((k) => (k > j ? 1 : 0)), s1 = yj.reduce((a, b) => a + b, 0);
    if (s1 === 0 || s1 === n) return null;
    let b = new Array(q).fill(0);
    for (let it = 0; it < 60; it++) {
      const pr = XA.map((r) => logistic(r.reduce((s, v, c) => s + v * b[c], 0)));
      const gr = new Array(q).fill(0), H: Mat = Array.from({ length: q }, () => new Array(q).fill(0));
      XA.forEach((r, i) => { const w = pr[i] * (1 - pr[i]); for (let a = 0; a < q; a++) { gr[a] += r[a] * (yj[i] - pr[i]); for (let c = 0; c < q; c++) H[a][c] += w * r[a] * r[c]; } });
      let st: number[]; try { st = solve(H, gr); } catch { return null; }
      b = b.map((v, i) => v + st[i]); if (Math.max(...st.map(Math.abs)) < 1e-10) break;
      if (Math.max(...b.map(Math.abs)) > 30) return null;
    }
    B.push(b); const pr = XA.map((r) => logistic(r.reduce((s, v, c) => s + v * b[c], 0))); PI.push(pr);
    const H: Mat = Array.from({ length: q }, () => new Array(q).fill(0)); XA.forEach((r, i) => { const w = pr[i] * (1 - pr[i]); for (let a = 0; a < q; a++) for (let c = 0; c < q; c++) H[a][c] += w * r[a] * r[c]; });
    Ainv.push(inv(H));
  }
  // joint covariance of the slope estimates
  const V: Mat = Array.from({ length: J * p }, () => new Array(J * p).fill(0));
  for (let a = 0; a < J; a++) for (let c = a; c < J; c++) {
    // cov(y_a, y_c) = pi_c (1 - pi_a) for a < c (y_j = 1{Y > j}, so the events are nested); equals pi(1-pi) when a = c
    const W: Mat = Array.from({ length: q }, () => new Array(q).fill(0));
    XA.forEach((r, i) => { const w = PI[c][i] * (1 - PI[a][i]); for (let u = 0; u < q; u++) for (let v = 0; v < q; v++) W[u][v] += w * r[u] * r[v]; });
    const mid = Ainv[a].map((r) => W[0].map((_, v) => r.reduce((s, x, u) => s + x * W[u][v], 0)));
    const full = mid.map((r) => Ainv[c][0].map((_, v) => r.reduce((s, x, u) => s + x * Ainv[c][u][v], 0)));
    for (let u = 0; u < p; u++) for (let v = 0; v < p; v++) { V[a * p + u][c * p + v] = full[u + 1][v + 1]; V[c * p + v][a * p + u] = full[u + 1][v + 1]; }
  }
  const slopes = B.map((b) => b.slice(1)), stack = slopes.flat();
  const wald = (idx: number[]) => {
    // contrasts: beta_j - beta_{j+1} for each predictor in idx
    const rows: number[][] = [], d: number[] = [];
    for (let j = 0; j < J - 1; j++) for (const u of idx) { const r = new Array(J * p).fill(0); r[j * p + u] = 1; r[(j + 1) * p + u] = -1; rows.push(r); d.push(stack[j * p + u] - stack[(j + 1) * p + u]); }
    const RV = rows.map((r) => V.map((_, c) => r.reduce((s, x, a) => s + x * V[a][c], 0))), S = rows.map((r) => RV.map((rv) => rv.reduce((s, x, a) => s + x * r[a], 0)));
    const Si = inv(S), chi2 = d.reduce((s, x, a) => s + x * Si[a].reduce((t, y, b) => t + y * d[b], 0), 0);
    return { chi2, df: rows.length, p: chi2Sf(chi2, rows.length) };
  };
  let rows: BrantRow[];
  try { rows = [{ name: 'All predictors', ...wald(xNames.map((_, u) => u)) }, ...xNames.map((nm, u) => ({ name: nm, ...wald([u]) }))]; } catch { return null; }
  return { rows, betas: slopes, note: 'Brant (1990) Wald test from the K−1 separate cumulative logits.' };
}

// ---------- multinomial ----------
export type MnFit = Common & { kind: 'multinomial'; ref: number; coefs: Coef[][]; xNames: string[]; B: Mat; cov: Mat; X: Mat; y: number[] };
function mnProbs(B: Mat, x: number[], ref: number, K: number): number[] {
  const eta = new Array(K).fill(0); let ci = 0;
  for (let k = 0; k < K; k++) if (k !== ref) { eta[k] = B[ci].reduce((s, b, j) => s + b * (j === 0 ? 1 : x[j - 1]), 0); ci++; }
  const mx = Math.max(...eta), ex = eta.map((e) => Math.exp(e - mx)), s = ex.reduce((a, b) => a + b, 0); return ex.map((e) => e / s);
}
export function multinomialFit(X: Mat, y: number[], labels: string[], xNames: string[], ref = 0, conf = 0.95): MnFit {
  const n = y.length, p = X[0]?.length ?? 0, K = labels.length;
  if (K < 3) throw new Error('Multinomial regression needs at least 3 outcome categories. For two, use logistic regression in the regression workbench.');
  if (p < 1) throw new Error('Choose at least one predictor.');
  const counts = new Array(K).fill(0); y.forEach((k) => counts[k]++);
  const empty = labels.filter((_, k) => counts[k] === 0); if (empty.length) throw new Error(`No rows have the category "${empty[0]}".`);
  const q = p + 1, others = labels.map((_, k) => k).filter((k) => k !== ref), m = others.length * q;
  const mu = xNames.map((_, j) => X.reduce((s, r) => s + r[j], 0) / n), sd = xNames.map((_, j) => Math.sqrt(X.reduce((s, r) => s + (r[j] - mu[j]) ** 2, 0) / n) || 1);
  const Z = X.map((r) => r.map((v, j) => (v - mu[j]) / sd[j])), ZA = Z.map((r) => [1, ...r]);
  let B: Mat = others.map(() => new Array(q).fill(0));
  const llOf = (Bm: Mat) => y.reduce((s, k, i) => s + Math.log(Math.max(mnProbs(Bm, Z[i], ref, K)[k], 1e-300)), 0);
  let ll = llOf(B); const llNull = counts.reduce((s, c) => s + c * Math.log(c / n), 0);
  let H: Mat = [];
  for (let it = 0; it < 100; it++) {
    const g = new Array(m).fill(0); H = Array.from({ length: m }, () => new Array(m).fill(0));
    for (let i = 0; i < n; i++) {
      const pr = mnProbs(B, Z[i], ref, K), x = ZA[i];
      others.forEach((k, a) => { const r = (y[i] === k ? 1 : 0) - pr[k]; for (let u = 0; u < q; u++) g[a * q + u] += r * x[u]; others.forEach((l, b) => { const w = (a === b ? pr[k] : 0) - pr[k] * pr[l]; for (let u = 0; u < q; u++) for (let v = 0; v < q; v++) H[a * q + u][b * q + v] += w * x[u] * x[v]; }); });
    }
    let st: number[]; try { st = solve(H, g); } catch { throw new Error(it > 2 ? 'The fit diverged: a predictor perfectly separates some categories (the estimate would be infinite). Merge sparse categories or drop that predictor.' : 'The model could not be fitted: the predictors are exactly related to each other. Untick one.'); }
    let t = 1, ok = false;
    for (let h = 0; h < 40; h++) { const nb = B.map((r, a) => r.map((v, u) => v + t * st[a * q + u])), l2 = llOf(nb); if (l2 >= ll - 1e-12) { const done = Math.max(...st.map(Math.abs)) * t < 1e-8; B = nb; ll = l2; ok = true; if (done) it = 1000; break; } t /= 2; }
    if (!ok) break;
  }
  if (Math.max(...B.flat().map(Math.abs)) > 30) throw new Error('The fit diverged: some outcome category is perfectly separated by a predictor (the estimate would be infinite). Merge sparse categories or drop that predictor.');
  let covZ: Mat; try { covZ = inv(H); } catch { throw new Error('The covariance of the estimates could not be computed (a predictor is nearly a copy of another).'); }
  // back to the original scale per category block: b_j = b'_j / sd_j ; intercept = b'_0 - sum b'_j mu_j / sd_j
  const T: Mat = Array.from({ length: m }, () => new Array(m).fill(0));
  others.forEach((_, a) => { for (let u = 1; u < q; u++) { T[a * q + u][a * q + u] = 1 / sd[u - 1]; T[a * q][a * q + u] = -mu[u - 1] / sd[u - 1]; } T[a * q][a * q] = 1; });
  const flat = B.flat(), est = T.map((r) => r.reduce((s, v, j) => s + v * flat[j], 0));
  const cov = T.map((r) => T.map((_, c) => { let s = 0; for (let a = 0; a < m; a++) if (r[a]) for (let b = 0; b < m; b++) s += r[a] * covZ[a][b] * T[c][b]; return s; }));
  const names = ['Intercept', ...xNames], Bo: Mat = others.map((_, a) => est.slice(a * q, (a + 1) * q));
  const coefs = others.map((_, a) => summarise(Bo[a], cov.slice(a * q, (a + 1) * q).map((r) => r.slice(a * q, (a + 1) * q)), names, conf, true));
  const pred = X.map((r) => { const pr = mnProbs(Bo, r, ref, K); return pr.indexOf(Math.max(...pr)); });
  const lr = 2 * (ll - llNull), lrDf = m - (K - 1), aic = -2 * ll + 2 * m, bic = -2 * ll + m * Math.log(n), cs = 1 - Math.exp((2 / n) * (llNull - ll));
  return { kind: 'multinomial', n, k: m, labels, ll, llNull, lr, lrDf, lrP: chi2Sf(lr, lrDf), aic, bic, mcfadden: 1 - ll / llNull, nagelkerke: cs / (1 - Math.exp((2 / n) * llNull)), coverSep: false, classif: classify(y, pred, labels), iter: 0, converged: true, ref, coefs, xNames, B: Bo, cov, X, y };
}
export function mnPredict(f: MnFit, x: number[]): number[] { return mnProbs(f.B, x, f.ref, f.labels.length); }
void logdet;

/** Brier-free helper: probabilities of every category along one predictor, the others at their means. */
export function curve(f: OrdFit | MnFit, j: number, lo: number, hi: number, steps = 60): { x: number[]; p: number[][] } {
  const p = f.xNames.length, means = f.xNames.map((_, c) => f.X.reduce((s, r) => s + r[c], 0) / f.n), xs: number[] = [], P: number[][] = f.labels.map(() => []);
  for (let s = 0; s <= steps; s++) { const v = lo + ((hi - lo) * s) / steps, row = means.slice(); row[j] = v; xs.push(v); const pr = f.kind === 'ordinal' ? ordPredict(f, row) : mnPredict(f, row); pr.forEach((q, k) => P[k].push(q)); }
  void p; return { x: xs, p: P };
}

/** Category order guess: numbers low to high, otherwise alphabetical. */
export function guessOrder(values: string[]): string[] {
  const u = [...new Set(values)];
  return u.every((s) => s !== '' && Number.isFinite(Number(s))) ? u.sort((a, b) => Number(a) - Number(b)) : u.sort((a, b) => a.localeCompare(b));
}

/** Made-up example: 240 customers, satisfaction (ordered), how they travel (unordered), age, income, plan. */
export const EXAMPLE = `satisfaction,transport,age,income,plan
Good,Bike,40,45.1,Premium
Fair,Bus,44,63.1,Basic
Fair,Bike,37,50.8,Basic
Excellent,Bike,29,53.2,Premium
Poor,Car,35,47.6,Standard
Fair,Bike,28,69.3,Standard
Fair,Bike,41,51.7,Basic
Good,Bus,56,19.0,Premium
Good,Bike,34,41.6,Basic
Fair,Bus,33,22.5,Standard
Poor,Car,46,15.0,Basic
Fair,Bus,44,44.0,Standard
Excellent,Bike,41,72.0,Premium
Excellent,Bike,29,52.7,Premium
Poor,Bus,40,34.4,Standard
Excellent,Bike,48,37.9,Premium
Fair,Bike,24,69.0,Standard
Good,Car,35,54.4,Basic
Poor,Car,18,52.7,Standard
Good,Bus,25,51.2,Basic
Poor,Bus,18,52.6,Basic
Good,Bike,37,64.1,Standard
Excellent,Bus,25,60.3,Premium
Fair,Car,43,55.2,Basic
Poor,Bike,42,36.4,Standard
Fair,Bike,38,59.7,Premium
Fair,Bike,18,41.7,Standard
Poor,Bike,34,68.4,Basic
Fair,Bus,39,32.9,Standard
Poor,Bike,41,49.9,Basic
Fair,Bus,22,51.9,Standard
Poor,Bike,34,32.1,Basic
Good,Bike,28,77.8,Standard
Fair,Bike,30,73.9,Basic
Poor,Car,53,45.0,Standard
Fair,Bus,30,63.6,Standard
Excellent,Car,40,57.7,Standard
Poor,Bus,51,15.0,Basic
Good,Bus,33,55.8,Premium
Good,Bus,39,51.1,Basic
Fair,Bike,41,53.2,Basic
Excellent,Bike,41,35.8,Basic
Excellent,Bus,25,48.0,Basic
Fair,Bus,41,49.3,Standard
Excellent,Car,56,69.8,Premium
Fair,Bus,21,57.0,Standard
Poor,Bus,50,51.9,Basic
Good,Bike,41,74.9,Basic
Fair,Car,32,43.7,Basic
Excellent,Car,64,46.2,Premium
Poor,Bus,49,24.7,Standard
Excellent,Bike,26,75.5,Premium
Good,Bus,41,66.5,Standard
Fair,Car,47,65.8,Standard
Excellent,Bike,38,62.0,Premium
Excellent,Bike,48,53.7,Premium
Poor,Bus,39,55.2,Basic
Excellent,Car,48,48.2,Basic
Fair,Bus,57,48.9,Standard
Poor,Bike,32,52.8,Standard
Fair,Car,42,74.7,Basic
Excellent,Car,34,60.3,Standard
Poor,Bike,42,51.1,Standard
Excellent,Bike,26,43.3,Basic
Fair,Bus,33,42.5,Basic
Poor,Bus,38,76.0,Basic
Good,Bike,51,59.6,Basic
Excellent,Bus,54,53.0,Premium
Fair,Bus,24,46.8,Basic
Good,Bike,30,35.4,Basic
Good,Bus,48,51.0,Basic
Excellent,Bus,18,65.1,Standard
Poor,Bus,34,46.1,Basic
Excellent,Bus,39,48.6,Standard
Fair,Car,55,48.7,Basic
Good,Car,48,53.6,Basic
Excellent,Bus,36,28.1,Premium
Excellent,Bus,36,48.5,Basic
Fair,Bike,37,39.2,Standard
Good,Bike,58,65.3,Standard
Excellent,Car,35,40.4,Standard
Excellent,Bus,36,60.7,Premium
Fair,Bike,44,74.9,Basic
Excellent,Bike,39,47.3,Premium
Good,Car,38,43.0,Premium
Fair,Bike,27,54.9,Standard
Good,Car,40,52.0,Basic
Fair,Car,35,37.1,Standard
Good,Bus,54,58.9,Standard
Excellent,Bike,48,82.2,Premium
Fair,Bike,40,48.1,Basic
Fair,Bike,48,49.0,Premium
Poor,Bus,36,36.3,Premium
Excellent,Bike,53,56.8,Basic
Fair,Car,40,33.3,Basic
Good,Car,47,35.4,Basic
Excellent,Bike,25,71.2,Premium
Fair,Bike,44,38.4,Premium
Fair,Car,20,68.2,Premium
Fair,Bike,18,74.9,Standard
Fair,Bike,36,55.9,Standard
Excellent,Bike,29,60.3,Standard
Good,Bike,42,81.3,Standard
Good,Car,67,49.0,Premium
Good,Car,30,43.1,Standard
Poor,Bus,33,31.7,Basic
Poor,Bike,42,52.6,Standard
Good,Car,46,74.2,Basic
Excellent,Bike,38,66.4,Standard
Fair,Bus,38,37.9,Standard
Good,Bike,48,39.2,Standard
Poor,Bike,46,44.4,Premium
Good,Bus,28,56.4,Premium
Fair,Bike,39,48.9,Basic
Fair,Car,40,55.2,Basic
Fair,Bus,27,56.5,Basic
Good,Car,43,47.5,Basic
Fair,Bus,30,51.4,Basic
Fair,Car,52,55.1,Standard
Excellent,Bus,42,50.7,Premium
Poor,Car,41,59.6,Basic
Excellent,Bike,33,80.1,Premium
Fair,Bike,39,60.9,Standard
Fair,Bike,18,52.8,Premium
Poor,Bike,26,26.7,Standard
Excellent,Bus,44,57.8,Basic
Fair,Bike,18,22.8,Premium
Fair,Bus,50,30.9,Basic
Excellent,Car,19,64.8,Basic
Excellent,Bike,49,62.6,Premium
Poor,Bus,30,49.8,Standard
Fair,Bike,49,26.3,Basic
Good,Car,42,46.4,Basic
Good,Car,22,41.8,Premium
Fair,Bike,55,61.6,Basic
Good,Car,57,85.9,Standard
Poor,Bike,39,55.3,Basic
Poor,Bus,37,40.3,Premium
Fair,Bus,38,34.4,Basic
Poor,Bike,28,51.2,Standard
Fair,Car,53,49.3,Basic
Fair,Bus,33,34.7,Standard
Fair,Bike,39,53.7,Premium
Poor,Bus,30,34.7,Basic
Excellent,Bike,32,68.7,Basic
Good,Bike,25,67.9,Premium
Fair,Bike,55,68.3,Standard
Good,Bus,38,44.9,Basic
Poor,Car,52,59.7,Standard
Fair,Bike,40,50.0,Standard
Excellent,Bike,32,46.2,Premium
Excellent,Bike,36,46.9,Basic
Good,Bus,33,32.5,Premium
Poor,Bike,40,30.3,Standard
Fair,Bike,35,63.9,Standard
Poor,Bike,36,49.1,Basic
Fair,Bike,23,55.2,Standard
Poor,Bike,30,67.0,Standard
Poor,Bus,60,26.0,Basic
Fair,Bike,32,40.2,Basic
Fair,Bus,27,54.6,Premium
Fair,Bus,44,57.9,Standard
Excellent,Bus,57,46.3,Basic
Fair,Bike,23,67.4,Standard
Fair,Bike,37,55.2,Basic
Poor,Bike,32,33.8,Standard
Excellent,Bus,19,38.0,Premium
Excellent,Bus,49,64.1,Standard
Good,Car,40,59.0,Basic
Fair,Car,41,23.5,Basic
Poor,Bike,31,72.2,Basic
Fair,Car,45,61.0,Basic
Good,Bike,34,72.2,Basic
Excellent,Car,38,46.2,Basic
Good,Bus,27,47.6,Basic
Good,Bus,25,35.1,Standard
Good,Car,56,90.1,Basic
Poor,Bike,34,49.4,Standard
Excellent,Bike,44,75.8,Premium
Poor,Bus,40,42.3,Basic
Poor,Car,35,54.5,Standard
Good,Bus,34,26.9,Standard
Good,Car,48,46.3,Basic
Good,Bike,36,66.8,Basic
Good,Bike,38,33.2,Premium
Fair,Car,40,68.1,Standard
Poor,Car,54,57.1,Premium
Good,Car,48,36.3,Basic
Excellent,Bike,45,44.5,Standard
Fair,Bike,33,45.1,Premium
Excellent,Bike,23,51.3,Premium
Fair,Bike,51,44.0,Basic
Fair,Car,52,39.6,Standard
Fair,Bike,38,47.4,Basic
Poor,Bus,47,36.6,Premium
Fair,Bus,49,32.7,Basic
Fair,Bike,50,51.3,Basic
Excellent,Car,51,65.2,Premium
Fair,Bike,35,29.1,Standard
Excellent,Car,58,52.1,Standard
Excellent,Bike,25,42.3,Premium
Fair,Bus,50,37.3,Basic
Fair,Bike,46,64.8,Basic
Excellent,Bus,50,44.2,Basic
Good,Bike,63,74.5,Basic
Poor,Bike,58,40.3,Basic
Poor,Bus,26,57.8,Standard
Excellent,Bus,20,48.6,Premium
Good,Bike,50,40.7,Standard
Poor,Car,28,60.8,Standard
Fair,Bus,40,49.7,Basic
Good,Car,50,61.0,Standard
Good,Car,20,51.3,Premium
Excellent,Car,18,35.7,Standard
Excellent,Bike,43,50.5,Premium
Fair,Bike,41,52.8,Standard
Poor,Bike,37,66.4,Basic
Fair,Bus,40,38.4,Standard
Excellent,Car,30,51.4,Standard
Fair,Car,22,26.2,Basic
Excellent,Bike,38,61.8,Standard
Good,Bus,28,35.8,Premium
Poor,Car,20,24.9,Basic
Excellent,Bike,46,51.1,Standard
Poor,Car,39,68.6,Standard
Good,Bus,45,29.1,Standard
Poor,Car,28,35.7,Basic
Fair,Bus,32,40.9,Basic
Excellent,Bike,28,35.1,Standard
Good,Bus,29,57.7,Standard
Poor,Bus,42,39.9,Standard
Fair,Bus,31,41.2,Basic
Excellent,Bike,44,60.7,Premium
Poor,Bus,44,40.7,Premium
Fair,Bike,64,58.5,Basic
Poor,Bike,23,37.4,Basic
Fair,Bike,51,33.8,Basic
Fair,Bus,39,24.5,Premium
Excellent,Bus,40,79.9,Premium
Poor,Car,23,47.2,Basic
`;
