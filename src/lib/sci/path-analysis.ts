// Path analysis for observed variables, lavaan style: write the model as `y ~ x1 + x2`, fit it by maximum
// likelihood, and read paths, fit indices and indirect effects. Plain TypeScript, no DOM.
//
// Scope: recursive models (no loops) with uncorrelated disturbances and observed variables only. For these the
// ML estimate of every equation equals ordinary least squares with the residual variance divided by N, so the fit
// is one small regression per outcome. Exogenous variables are treated as fixed (lavaan's fixed.x = TRUE): their
// variances and covariances are the sample ones and cost no degrees of freedom. Standard errors come from the
// expected information (what lavaan reports by default); standardised paths use the delta method; the chi-square
// is N times the ML fit function (lavaan's default likelihood = "normal").
import { normSf, chi2Sf } from './hyptest.ts';
import { gammaPQ } from './distributions.ts';
import { rng } from '../ml/core.ts';
import { parseTable, num } from './num.ts';

type Mat = number[][];
export type Eq = { y: string; xs: string[] };
export type Spec = { eqs: Eq[]; vars: string[]; endo: string[]; exo: string[] };

// ---------- small linear algebra ----------
function chol(A: Mat): Mat | null {
  const n = A.length, L = A.map((r) => r.map(() => 0));
  for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) {
    let s = A[i][j]; for (let k = 0; k < j; k++) s -= L[i][k] * L[j][k];
    if (i === j) { if (!(s > 1e-13 * (Math.abs(A[i][i]) + 1e-300))) return null; L[i][i] = Math.sqrt(s); } else L[i][j] = s / L[j][j];
  }
  return L;
}
export function logdet(A: Mat): number { const L = chol(A); if (!L) return NaN; return 2 * L.reduce((s, r, i) => s + Math.log(r[i]), 0); }
export function inv(A: Mat): Mat {
  const n = A.length, M = A.map((r, i) => [...r, ...Array.from({ length: n }, (_, j) => (i === j ? 1 : 0))]);
  for (let c = 0; c < n; c++) {
    let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
    if (Math.abs(M[p][c]) < 1e-14) throw new Error('A matrix could not be inverted (columns are exactly related).');
    [M[c], M[p]] = [M[p], M[c]];
    const d = M[c][c]; for (let j = 0; j < 2 * n; j++) M[c][j] /= d;
    for (let r = 0; r < n; r++) if (r !== c) { const f = M[r][c]; if (f) for (let j = 0; j < 2 * n; j++) M[r][j] -= f * M[c][j]; }
  }
  return M.map((r) => r.slice(n));
}
const mul = (A: Mat, B: Mat): Mat => A.map((r) => B[0].map((_, j) => r.reduce((s, v, k) => s + v * B[k][j], 0)));
const tr = (A: Mat): Mat => A[0].map((_, j) => A.map((r) => r[j]));

// ---------- model text ----------
/** Reads lavaan-style lines: `y ~ x1 + x2`. Comments start with #. Throws friendly errors. */
export function parseModel(text: string, known: string[]): Spec {
  const eqs: Eq[] = [];
  const lines = text.replace(/\r/g, '').split(/\n|;/).map((l) => l.replace(/#.*/, '').trim()).filter(Boolean);
  if (!lines.length) throw new Error('Write the model, one line per outcome, for example: y ~ x1 + x2');
  for (const l of lines) {
    if (/~~|=~|:=|\*|\+\+/.test(l.replace(/\s/g, '').replace(/\+/g, '+')) && /~~|=~|:=|\*/.test(l)) throw new Error(`"${l}": only regressions (y ~ x1 + x2) are supported here. Covariances (~~), latent variables (=~), labels (*) and defined parameters (:=) are not.`);
    const m = l.split('~');
    if (m.length !== 2) throw new Error(`"${l}": each line needs exactly one "~", like  y ~ x1 + x2`);
    const y = m[0].trim(), xs = m[1].split('+').map((s) => s.trim()).filter(Boolean);
    if (!y || /\s/.test(y)) throw new Error(`"${l}": the outcome (left of ~) must be one variable name.`);
    if (!xs.length) throw new Error(`"${l}": give at least one predictor after the ~.`);
    for (const v of [y, ...xs]) if (!known.includes(v)) throw new Error(`"${v}" is not a column name. The columns are: ${known.join(', ')}.`);
    if (xs.includes(y)) throw new Error(`"${l}": a variable cannot predict itself.`);
    const e = eqs.find((q) => q.y === y);
    if (e) for (const x of xs) { if (!e.xs.includes(x)) e.xs.push(x); } else eqs.push({ y, xs: [...new Set(xs)] });
  }
  const endo = eqs.map((e) => e.y);
  const used = new Set<string>(); eqs.forEach((e) => { used.add(e.y); e.xs.forEach((x) => used.add(x)); });
  const vars = known.filter((k) => used.has(k));
  const exo = vars.filter((v) => !endo.includes(v));
  // recursive check: order the outcomes so every predictor comes earlier (Kahn)
  const order: string[] = [], left = new Set(endo);
  while (left.size) {
    const ready = [...left].filter((y) => eqs.find((e) => e.y === y)!.xs.every((x) => !left.has(x)));
    if (!ready.length) throw new Error(`The model has a loop (${[...left].join(', ')} predict each other). Only one-way (recursive) models can be fitted here; loops and correlated disturbances need a full SEM program such as lavaan.`);
    for (const r of endo.filter((y) => ready.includes(y))) { order.push(r); left.delete(r); }
  }
  eqs.sort((a, b) => order.indexOf(a.y) - order.indexOf(b.y));
  return { eqs, vars, endo: eqs.map((e) => e.y), exo };
}

// ---------- data ----------
export type Data = { names: string[]; cols: number[][]; n: number; dropped: number };
const clean = (s: string) => s.trim().replace(/[^A-Za-z0-9_.]+/g, '_').replace(/^_+|_+$/g, '') || 'v';
/** Columns of numbers with a header row; names are made safe (spaces become _). Rows with a missing value are dropped. */
export function readData(text: string): Data {
  const all = parseTable(text);
  if (all.length < 3) throw new Error('Paste a table with a header row of variable names and at least 2 rows of numbers.');
  const head = all[0];
  if (head.every((c) => c !== '' && !Number.isNaN(num(c)))) throw new Error('The first row should be variable names (for example stress, mood).');
  const names: string[] = [], seen = new Set<string>();
  head.forEach((h) => { let k = clean(h || 'v'), j = 2; const b = k; while (seen.has(k)) k = `${b}_${j++}`; seen.add(k); names.push(k); });
  const keep = names.map((_, i) => all.slice(1).some((r) => r[i] !== undefined && r[i] !== '') && all.slice(1).every((r) => r[i] === undefined || r[i] === '' || !Number.isNaN(num(r[i]))));
  const idx = keep.map((k, i) => (k ? i : -1)).filter((i) => i >= 0);
  if (idx.length < 2) throw new Error('Need at least two columns of numbers.');
  const cols = idx.map(() => [] as number[]); let dropped = 0;
  for (const r of all.slice(1)) {
    const v = idx.map((i) => num(r[i]));
    if (v.some((x) => !Number.isFinite(x))) { dropped++; continue; }
    v.forEach((x, k) => cols[k].push(x));
  }
  return { names: idx.map((i) => names[i]), cols, n: cols[0].length, dropped };
}
/** A covariance matrix (or correlations) with names on the first row, optional names in the first column, and the sample size. */
export function readCov(text: string, N: number): { names: string[]; S: Mat } {
  if (!(N >= 3)) throw new Error('Enter the sample size N (at least 3).');
  const all = parseTable(text);
  if (all.length < 3) throw new Error('Paste a square table: variable names on the first row, then one row per variable.');
  let head = all[0]; const body = all.slice(1);
  const labelled = body.every((r) => Number.isNaN(num(r[0])));
  if (labelled && head.length === body[0].length) head = head.slice(1);
  const p = body.length;
  const names = head.map(clean);
  if (names.length !== p) throw new Error(`The names row has ${names.length} names but there are ${p} rows. The table must be square.`);
  const S: Mat = Array.from({ length: p }, () => new Array(p).fill(NaN));
  body.forEach((r, i) => { const cells = labelled ? r.slice(1) : r; cells.forEach((c, j) => { if (j < p && c !== '' && !Number.isNaN(num(c))) S[i][j] = num(c); }); });
  for (let i = 0; i < p; i++) for (let j = 0; j < p; j++) {
    if (Number.isNaN(S[i][j]) && !Number.isNaN(S[j][i])) S[i][j] = S[j][i];
    if (Number.isNaN(S[i][j])) throw new Error(`Row ${i + 1}, column ${j + 1} is empty. Give the full matrix or a complete lower triangle.`);
  }
  for (let i = 0; i < p; i++) for (let j = 0; j < i; j++) if (Math.abs(S[i][j] - S[j][i]) > 1e-6 * (1 + Math.abs(S[i][j]))) throw new Error('The matrix is not symmetric.');
  return { names, S };
}
export function covOf(cols: number[][], divisor: 'n' | 'n-1' = 'n'): Mat {
  const n = cols[0].length, mu = cols.map((c) => c.reduce((s, v) => s + v, 0) / n), d = divisor === 'n' ? n : n - 1;
  return cols.map((a, i) => cols.map((b, j) => { let s = 0; for (let k = 0; k < n; k++) s += (a[k] - mu[i]) * (b[k] - mu[j]); return s / d; }));
}

// ---------- fitting ----------
export type PathRow = { from: string; to: string; est: number; se: number; z: number; p: number; lo: number; hi: number; std: number; stdSe: number; stdP: number };
export type Fit = {
  spec: Spec; N: number; vars: string[]; paths: PathRow[];
  resid: { v: string; est: number; se: number; z: number; p: number; r2: number }[];
  B: Mat; Sigma: Mat; S: Mat; residual: Mat; stdResidual: Mat;
  chi2: number; df: number; p: number; chi2Base: number; dfBase: number;
  cfi: number; tli: number; rmsea: number; rmseaLo: number; rmseaHi: number; pClose: number; srmr: number; nstat: number; npar: number;
};
const idxOf = (vars: string[], v: string) => vars.indexOf(v);

/** The ML solution of one equation from the (ML) covariance matrix: coefficients, residual variance and inverse of the predictor covariance. */
function solveEq(S: Mat, vars: string[], e: Eq) {
  const ix = e.xs.map((x) => idxOf(vars, x)), iy = idxOf(vars, e.y);
  const Sxx = ix.map((i) => ix.map((j) => S[i][j])), sxy = ix.map((i) => S[i][iy]);
  const Sinv = inv(Sxx), beta = Sinv.map((r) => r.reduce((s, v, k) => s + v * sxy[k], 0));
  const psi = S[iy][iy] - beta.reduce((s, b, k) => s + b * sxy[k], 0);
  return { ix, iy, beta, psi, Sinv };
}
function buildB(vars: string[], spec: Spec, sols: ReturnType<typeof solveEq>[]): Mat {
  const B: Mat = vars.map(() => vars.map(() => 0));
  spec.eqs.forEach((e, k) => e.xs.forEach((x, j) => { B[idxOf(vars, e.y)][idxOf(vars, x)] = sols[k].beta[j]; }));
  return B;
}
function implied(vars: string[], spec: Spec, B: Mat, psis: number[], S: Mat): Mat {
  const p = vars.length, T: Mat = vars.map(() => vars.map(() => 0));
  for (const a of spec.exo) for (const b of spec.exo) T[idxOf(vars, a)][idxOf(vars, b)] = S[idxOf(vars, a)][idxOf(vars, b)];
  spec.endo.forEach((y, k) => { T[idxOf(vars, y)][idxOf(vars, y)] = psis[k]; });
  const IB = inv(vars.map((_, i) => vars.map((__, j) => (i === j ? 1 : 0) - B[i][j])));
  void p;
  return mul(mul(IB, T), tr(IB));
}
const fml = (Sig: Mat, S: Mat) => { const Si = inv(Sig); let t = 0; for (let i = 0; i < S.length; i++) for (let j = 0; j < S.length; j++) t += Si[i][j] * S[j][i]; return logdet(Sig) - logdet(S) + t - S.length; };

/** Noncentral chi-square distribution function, by the Poisson mixture of central ones. */
export function ncChi2Cdf(x: number, k: number, lambda: number): number {
  if (x <= 0) return 0;
  if (lambda < 1e-12) return gammaPQ(k / 2, x / 2)[0];
  const h = lambda / 2; let s = 0;
  const jmax = Math.ceil(h + 12 * Math.sqrt(h + 1) + 60);
  for (let j = 0; j <= jmax; j++) {
    const lw = -h + j * Math.log(h) - lgam(j + 1);
    s += Math.exp(lw) * gammaPQ(k / 2 + j, x / 2)[0];
  }
  return Math.min(1, s);
}
function lgam(z: number): number { // Lanczos
  if (z < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * z)) - lgam(1 - z);
  z -= 1; const g = 7, c = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
  let a = c[0]; const t = z + g + 0.5; for (let i = 1; i < 9; i++) a += c[i] / (z + i);
  return 0.5 * Math.log(2 * Math.PI) + (z + 0.5) * Math.log(t) - t + Math.log(a);
}
function ncpFor(x: number, df: number, prob: number): number {
  // lambda such that P(chi2'(df, lambda) <= x) = prob ; 0 if even lambda = 0 gives a smaller probability
  if (ncChi2Cdf(x, df, 0) < prob) return 0;
  let lo = 0, hi = Math.max(10, x);
  while (ncChi2Cdf(x, df, hi) > prob && hi < 1e7) hi *= 2;
  for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (ncChi2Cdf(x, df, m) > prob) lo = m; else hi = m; }
  return (lo + hi) / 2;
}

/**
 * Fit a path model from a covariance matrix. S is the covariance matrix with divisor N-1 (as in every textbook); it
 * is converted to the ML matrix (divisor N) the way lavaan does for a supplied sample.cov.
 */
export function fitPath(spec: Spec, names: string[], Sunbiased: Mat, N: number, level = 0.95): Fit {
  const pAll = names.length;
  const useIdx = spec.vars.map((v) => names.indexOf(v));
  if (useIdx.some((i) => i < 0)) throw new Error('A variable in the model is not in the data.');
  const vars = spec.vars, p = vars.length;
  const S: Mat = useIdx.map((i) => useIdx.map((j) => (Sunbiased[i][j] * (N - 1)) / N));
  void pAll;
  if (N <= p + 1) throw new Error(`Only ${N} rows for ${p} variables. Use many more rows than variables.`);
  if (logdet(S) !== logdet(S) ) throw new Error('The variables are exactly related to each other (the covariance matrix is singular), so the model cannot be fitted. Drop one of them.');
  const sols = spec.eqs.map((e) => solveEq(S, vars, e));
  if (sols.some((s) => !(s.psi > 1e-12 * Math.max(...S.map((r, i) => r[i]))))) throw new Error('An outcome is predicted perfectly by its predictors (zero residual variance), so the fit is degenerate.');
  const B = buildB(vars, spec, sols), psis = sols.map((s) => s.psi);
  const Sigma = implied(vars, spec, B, psis, S);
  const nx = spec.exo.length, ne = spec.endo.length, nstat = (p * (p + 1)) / 2 - (nx * (nx + 1)) / 2;
  const nPaths = spec.eqs.reduce((s, e) => s + e.xs.length, 0), npar = nPaths + ne, df = nstat - npar;
  const F = Math.max(0, fml(Sigma, S)), chi2 = df > 0 ? N * F : 0;
  const pv = df > 0 ? chi2Sf(chi2, df) : NaN;
  // baseline: endogenous variables uncorrelated with everything else
  const Sb: Mat = S.map((r, i) => r.map((v, j) => (i === j || (spec.exo.includes(vars[i]) && spec.exo.includes(vars[j])) ? v : 0)));
  const chi2Base = N * Math.max(0, fml(Sb, S)), dfBase = nstat - ne;
  const cfi = df > 0 ? 1 - Math.max(chi2 - df, 0) / Math.max(chi2 - df, chi2Base - dfBase, 0) : 1;
  const tli = df > 0 ? ((chi2Base / dfBase - chi2 / df) / (chi2Base / dfBase - 1)) : 1;
  let rmsea = 0, rmseaLo = 0, rmseaHi = 0, pClose = NaN;
  if (df > 0) {
    rmsea = Math.sqrt(Math.max(chi2 - df, 0) / (df * N));
    const a = 0.05; // the RMSEA interval is always 90 %, as in lavaan
    rmseaLo = Math.sqrt(ncpFor(chi2, df, 1 - a) / (df * N)); rmseaHi = Math.sqrt(ncpFor(chi2, df, a) / (df * N));
    pClose = 1 - ncChi2Cdf(chi2, df, 0.05 * 0.05 * N * df);
  }
  const residual: Mat = S.map((r, i) => r.map((v, j) => v - Sigma[i][j]));
  const stdResidual: Mat = residual.map((r, i) => r.map((v, j) => v / Math.sqrt(S[i][i] * S[j][j])));
  let ss = 0; for (let i = 0; i < p; i++) for (let j = 0; j <= i; j++) ss += stdResidual[i][j] ** 2;
  const srmr = Math.sqrt(ss / ((p * (p + 1)) / 2));

  // standard errors (expected information) and standardised paths (delta method, numeric gradient)
  const zc = normInvLocal(1 - (1 - level) / 2);
  const theta0: number[] = [...sols.flatMap((s) => s.beta), ...psis];
  const varTheta: number[][] = theta0.map(() => theta0.map(() => 0));
  let off = 0;
  sols.forEach((s) => { const k = s.beta.length; for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) varTheta[off + a][off + b] = (s.psi / N) * s.Sinv[a][b]; off += k; });
  psis.forEach((ps, k) => { varTheta[nPaths + k][nPaths + k] = (2 * ps * ps) / N; });
  const stdFn = (th: number[]) => {
    const Bt = vars.map(() => vars.map(() => 0)); let o = 0;
    spec.eqs.forEach((e) => e.xs.forEach((x) => { Bt[idxOf(vars, e.y)][idxOf(vars, x)] = th[o++]; }));
    const Sg = implied(vars, spec, Bt, th.slice(nPaths), S);
    const out: number[] = []; o = 0;
    spec.eqs.forEach((e) => e.xs.forEach((x) => { out.push(th[o++] * Math.sqrt(Sg[idxOf(vars, x)][idxOf(vars, x)] / Sg[idxOf(vars, e.y)][idxOf(vars, e.y)])); }));
    return out;
  };
  const std0 = stdFn(theta0), grads: number[][] = std0.map(() => []);
  theta0.forEach((t, j) => { const h = 1e-6 * Math.max(Math.abs(t), 1e-3), up = theta0.slice(), dn = theta0.slice(); up[j] += h; dn[j] -= h; const a = stdFn(up), b = stdFn(dn); a.forEach((v, i) => { grads[i][j] = (v - b[i]) / (2 * h); }); });
  const paths: PathRow[] = []; let o = 0;
  spec.eqs.forEach((e) => e.xs.forEach((x) => {
    const est = theta0[o], se = Math.sqrt(varTheta[o][o]), z = est / se, g = grads[o];
    let v = 0; for (let a = 0; a < g.length; a++) for (let b = 0; b < g.length; b++) v += g[a] * varTheta[a][b] * g[b];
    const sSe = Math.sqrt(Math.max(v, 0));
    paths.push({ from: x, to: e.y, est, se, z, p: Math.min(1, 2 * normSf(Math.abs(z))), lo: est - zc * se, hi: est + zc * se, std: std0[o], stdSe: sSe, stdP: Math.min(1, 2 * normSf(Math.abs(std0[o] / sSe))) });
    o++;
  }));
  const resid = spec.endo.map((y, k) => { const se = Math.sqrt(varTheta[nPaths + k][nPaths + k]), est = psis[k], vy = Sigma[idxOf(vars, y)][idxOf(vars, y)]; return { v: y, est, se, z: est / se, p: Math.min(1, 2 * normSf(Math.abs(est / se))), r2: 1 - est / vy }; });
  return { spec, N, vars, paths, resid, B, Sigma, S, residual, stdResidual, chi2, df, p: pv, chi2Base, dfBase, cfi, tli, rmsea, rmseaLo, rmseaHi, pClose, srmr, nstat, npar };
}

function normInvLocal(p: number): number { // Acklam
  const a = [-3.969683028665376e1, 2.209460984245205e2, -2.759285104469687e2, 1.383577518672690e2, -3.066479806614716e1, 2.506628277459239], b = [-5.447609879822406e1, 1.615858368580409e2, -1.556989798598866e2, 6.680131188771972e1, -1.328068155288572e1], c = [-7.784894002430293e-3, -3.223964580411365e-1, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783], d = [7.784695709041462e-3, 3.224671290700398e-1, 2.445134137142996, 3.754408661907416];
  const pl = 0.02425; let q: number, r: number, x: number;
  if (p < pl) { q = Math.sqrt(-2 * Math.log(p)); x = (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
  else if (p <= 1 - pl) { q = p - 0.5; r = q * q; x = ((((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q) / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1); }
  else { q = Math.sqrt(-2 * Math.log(1 - p)); x = -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
  // one Halley step with the exact normal cdf
  const e = 0.5 * erfcLocal(-x / Math.SQRT2) - p, u = e * Math.sqrt(2 * Math.PI) * Math.exp((x * x) / 2);
  return x - u / (1 + (x * u) / 2);
}
function erfcLocal(x: number): number { return 2 * normSf(x * Math.SQRT2); }

// ---------- effects ----------
export type Effect = { label: string; kind: 'direct' | 'indirect' | 'total' | 'path'; from: string; to: string; est: number; std: number; lo: number; hi: number; sLo: number; sHi: number; se: number };
type EffDef = { label: string; kind: Effect['kind']; from: number; to: number; path?: number[] };

/** Directed simple paths from a to b through the nonzero coefficients. */
function allPaths(spec: Spec, vars: string[], from: string, to: string): string[][] {
  const out: string[][] = [];
  const dfs = (cur: string, trail: string[]) => {
    if (cur === to) { out.push(trail); return; }
    for (const e of spec.eqs) if (e.xs.includes(cur) && !trail.includes(e.y)) dfs(e.y, [...trail, e.y]);
  };
  dfs(from, [from]); void vars;
  return out;
}
export function effectDefs(spec: Spec, vars: string[]): EffDef[] {
  const defs: EffDef[] = [];
  for (const from of vars) for (const to of spec.endo) {
    if (from === to) continue;
    const ps = allPaths(spec, vars, from, to), ind = ps.filter((p) => p.length > 2);
    if (!ind.length) continue;
    const a = idxOf(vars, from), b = idxOf(vars, to);
    if (spec.eqs.find((e) => e.y === to)!.xs.includes(from)) defs.push({ label: `${from} → ${to} (direct)`, kind: 'direct', from: a, to: b });
    ind.forEach((p) => defs.push({ label: p.join(' → '), kind: 'path', from: a, to: b, path: p.map((v) => idxOf(vars, v)) }));
    if (ind.length > 1) defs.push({ label: `${from} → ${to} (all indirect)`, kind: 'indirect', from: a, to: b });
    defs.push({ label: `${from} → ${to} (total)`, kind: 'total', from: a, to: b });
  }
  return defs;
}
function evalEffects(defs: EffDef[], B: Mat, sd: number[]): { raw: number[]; std: number[] } {
  const p = B.length, IB = inv(B.map((r, i) => r.map((v, j) => (i === j ? 1 : 0) - v)));
  const raw = defs.map((d) => {
    const tot = IB[d.to][d.from];
    if (d.kind === 'total') return tot;
    if (d.kind === 'direct') return B[d.to][d.from];
    if (d.kind === 'indirect') return tot - B[d.to][d.from];
    let pr = 1; for (let k = 0; k + 1 < d.path!.length; k++) pr *= B[d.path![k + 1]][d.path![k]]; return pr;
  });
  void p;
  return { raw, std: raw.map((v, i) => (v * sd[defs[i].from]) / sd[defs[i].to]) };
}
function quant(sorted: number[], q: number) { const h = (sorted.length - 1) * q, lo = Math.floor(h), hi = Math.ceil(h); return sorted[lo] + (sorted[hi] - sorted[lo]) * (h - lo); }
function mvnRows(S: Mat, n: number, R: ReturnType<typeof rng>): number[][] {
  const L = chol(S) ?? (() => { throw new Error('The covariance matrix is not positive definite.'); })();
  const cols = S.map(() => new Array(n).fill(0));
  for (let r = 0; r < n; r++) { const z = S.map(() => R.normal()); for (let i = 0; i < S.length; i++) { let s = 0; for (let k = 0; k <= i; k++) s += L[i][k] * z[k]; cols[i][r] = s; } }
  return cols;
}
export type BootOptions = { reps?: number; seed?: number; level?: number; cols?: number[][]; names?: string[] };
/**
 * Bootstrap indirect and total effects. With raw data the rows are resampled (percentile intervals); with only a
 * covariance matrix new samples of N rows are drawn from a normal distribution with that covariance (parametric bootstrap).
 */
export function bootEffects(spec: Spec, names: string[], Sunbiased: Mat, N: number, fit: Fit, o: BootOptions = {}): { effects: Effect[]; reps: number; parametric: boolean } {
  const reps = o.reps ?? 2000, level = o.level ?? 0.95, R = rng(o.seed ?? 1), vars = spec.vars, defs = effectDefs(spec, vars);
  if (!defs.length) return { effects: [], reps: 0, parametric: !o.cols };
  const useIdx = vars.map((v) => names.indexOf(v));
  const base = evalEffects(defs, fit.B, vars.map((_, i) => Math.sqrt(fit.Sigma[i][i])));
  const draws: number[][] = defs.map(() => []), sdraws: number[][] = defs.map(() => []);
  const parametric = !o.cols;
  const src = o.cols ? useIdx.map((i) => o.cols![i]) : null;
  for (let r = 0; r < reps; r++) {
    let cols: number[][];
    if (src) { const n = src[0].length; const ix = Array.from({ length: n }, () => Math.floor(R.next() * n)); cols = src.map((c) => ix.map((i) => c[i])); }
    else cols = mvnRows(useIdx.map((i) => useIdx.map((j) => Sunbiased[i][j])), N, R);
    try {
      const S = covOf(cols, 'n'), sols = spec.eqs.map((e) => solveEq(S, vars, e)), B = buildB(vars, spec, sols);
      const sd = vars.map((_, i) => Math.sqrt(S[i][i])), ev = evalEffects(defs, B, sd);
      if (ev.raw.every(Number.isFinite)) ev.raw.forEach((v, i) => { draws[i].push(v); sdraws[i].push(ev.std[i]); });
    } catch { /* a degenerate resample is skipped */ }
  }
  const a = (1 - level) / 2;
  const effects: Effect[] = defs.map((d, i) => {
    const x = draws[i].slice().sort((p, q) => p - q), s = sdraws[i].slice().sort((p, q) => p - q), ok = x.length >= 50;
    const m = x.reduce((t, v) => t + v, 0) / (x.length || 1), se = Math.sqrt(x.reduce((t, v) => t + (v - m) ** 2, 0) / Math.max(1, x.length - 1));
    return { label: d.label, kind: d.kind, from: vars[d.from], to: vars[d.to], est: base.raw[i], std: base.std[i], lo: ok ? quant(x, a) : NaN, hi: ok ? quant(x, 1 - a) : NaN, sLo: ok ? quant(s, a) : NaN, sHi: ok ? quant(s, 1 - a) : NaN, se };
  });
  return { effects, reps: draws[0].length, parametric };
}

/** One call for the page: parse, fit and bootstrap from raw data or from a covariance matrix. */
export function analyse(modelText: string, input: { data?: Data; cov?: { names: string[]; S: Mat; N: number } }, opt: { reps?: number; seed?: number; level?: number } = {}) {
  const names = input.data ? input.data.names : input.cov!.names;
  const spec = parseModel(modelText, names);
  const S = input.data ? covOf(input.data.cols, 'n-1') : input.cov!.S, N = input.data ? input.data.n : input.cov!.N;
  const fit = fitPath(spec, names, S, N, opt.level ?? 0.95);
  const boot = bootEffects(spec, names, S, N, fit, { ...opt, cols: input.data?.cols, names });
  return { spec, fit, boot, N };
}

export const f = (v: number, d = 3) => (Number.isFinite(v) ? (Math.abs(v) < 5e-4 && v !== 0 ? v.toExponential(1) : v.toFixed(d)) : '–');
