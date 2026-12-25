// Confirmatory factor analysis, lavaan style: write the measurement model as `visual =~ x1 + x2 + x3`, fit it by
// maximum likelihood and read loadings, factor correlations, fit indices, modification indices and reliability.
// Plain TypeScript, no DOM.
//
// Model: Sigma = Lambda Phi Lambda' + Theta (covariance structure only, no means, as lavaan does by default for a
// covariance matrix). Fit function F = ln|Sigma| + tr(S Sigma^-1) - ln|S| - p with S the ML covariance matrix (divisor
// N); chi-square = N F (lavaan's likelihood = "normal"). Estimation is Fisher scoring with step halving and analytic
// derivatives. Standard errors come from the expected information (N times 1/2 tr(Sigma^-1 dSigma_a Sigma^-1 dSigma_b)),
// standardised values use the delta method, modification indices are score tests.
import { normSf, chi2Sf } from './hyptest.ts';
import { normPpf } from './distributions.ts';
import { rng } from '../ml/core.ts';
import { readData, readCov, covOf, inv, logdet, ncChi2Cdf, type Data } from './path-analysis.ts';
import { robustFor, gammaOf, weightNT, vechPairs, scaledIndices } from './cfa-robust.ts';
import { prepareOrdinal, polychoricAll } from './cfa-ordinal.ts';

export { readData, readCov, covOf };
export type Mat = number[][];
const zeros = (r: number, c: number): Mat => Array.from({ length: r }, () => new Array(c).fill(0));
const mul = (A: Mat, B: Mat): Mat => A.map((r) => B[0].map((_, j) => r.reduce((s, v, k) => s + v * B[k][j], 0)));
const tr = (A: Mat): Mat => A[0].map((_, j) => A.map((r) => r[j]));
const trace2 = (A: Mat, B: Mat) => { let s = 0; for (let i = 0; i < A.length; i++) for (let j = 0; j < A.length; j++) s += A[i][j] * B[j][i]; return s; };

// ---------- model text ----------
export type Estimator = 'ml' | 'sb' | 'yb' | 'wlsmv';
export type Options = { scaling: 'marker' | 'std'; correlated: boolean; estimator?: Estimator; /** how the pasted covariance matrix was computed: divisor N-1 (a paper's sample matrix, default) or N */ covDivisor?: 'n-1' | 'n'; /** chi-square convention: 'ml' = N x F on the divisor-N matrix (lavaan, Mplus), 'wishart' = (N-1) x F on the N-1 matrix (LISREL, EQS) */ chi2?: 'ml' | 'wishart'; /** which count RMSEA divides by: auto = the same as the chi-square convention */ rmseaN?: 'auto' | 'n' | 'n1' };
/** l: item loading, p: factor (co)variance, t: item error (co)variance; with a second-order factor: g: its loading on first-order factor i, w: its variance, z: disturbance variance of first-order factor i. */
export type Param = { t: 'l' | 'p' | 't' | 'g' | 'w' | 'z'; i: number; j: number; free: boolean; value: number };
export type Model = {
  factors: string[]; items: string[]; p: number; m: number;
  params: Param[]; /** the free ones, in estimation order */ free: number[];
  scaling: 'marker' | 'std'; markers: number[];
  /** the second-order (general) factor, if the model has one: its name; the first-order factors are `factors` */
  higher: string | null;
};
const SAFE = /^[A-Za-z_][A-Za-z0-9_.]*$/;

/** Reads lavaan-style lines: `F =~ x1 + x2`, `x1 ~~ x2` (residual covariance), `F ~~ G`, `F ~~ 0*G` (fixed to zero). */
export function parseModel(text: string, known: string[], opt: Options): Model {
  const lines = text.replace(/\r/g, '').split(/\n|;/).map((l) => l.replace(/#.*/, '').trim()).filter(Boolean);
  if (!lines.length) throw new Error('Write the model, one line per factor, for example: visual =~ x1 + x2 + x3');
  const fdef: { f: string; xs: string[] }[] = [], covs: { a: string; b: string; zero: boolean; line: string }[] = [];
  for (const l of lines) {
    if (l.includes('=~')) {
      const [lhs, rhs, ...rest] = l.split('=~');
      if (rest.length) throw new Error(`"${l}": use one =~ per line.`);
      const f = lhs.trim(), xs = rhs.split('+').map((s) => s.trim()).filter(Boolean);
      if (!SAFE.test(f)) throw new Error(`"${l}": the factor name (left of =~) must be one word, like visual or F1.`);
      if (known.includes(f)) throw new Error(`"${f}" is already a column name. Give the factor a different name.`);
      if (!xs.length) throw new Error(`"${l}": list at least two indicators after =~, for example ${f} =~ x1 + x2 + x3`);
      for (const x of xs) if (/\*/.test(x)) throw new Error(`"${l}": labels and fixed values on loadings (like 0.5*x1) are not supported here.`);
      const e = fdef.find((d) => d.f === f); if (e) { for (const x of xs) if (!e.xs.includes(x)) e.xs.push(x); } else fdef.push({ f, xs: [...new Set(xs)] });
    } else if (l.includes('~~')) {
      const parts = l.split('~~');
      if (parts.length !== 2) throw new Error(`"${l}": use  a ~~ b  with one ~~.`);
      let b = parts[1].trim(), zero = false; const a = parts[0].trim();
      if (/^0\s*\*/.test(b)) { zero = true; b = b.replace(/^0\s*\*\s*/, ''); } else if (/[*+]/.test(b)) throw new Error(`"${l}": write a single name after ~~ (or 0*name to fix the covariance at zero).`);
      if (!a || !b) throw new Error(`"${l}": give a name on both sides of ~~.`);
      if (a === b) throw new Error(`"${l}": variances are always estimated; use ~~ only between two different names.`);
      covs.push({ a, b, zero, line: l });
    } else if (l.includes('~')) throw new Error(`"${l}": regressions (~) belong in the path analysis tool. A measurement model uses =~ (factor =~ indicators) and ~~ (covariances).`);
    else throw new Error(`"${l}": each line needs =~ (a factor and its indicators) or ~~ (a covariance).`);
  }
  if (!fdef.length) throw new Error('Define at least one factor, for example: visual =~ x1 + x2 + x3');
  // a line whose right side names factors (not columns) defines the second-order (general) factor
  const names0 = fdef.map((d) => d.f), hoLines = fdef.filter((d) => d.xs.some((x) => names0.includes(x)));
  let higher: string | null = null;
  if (hoLines.length) {
    if (hoLines.length > 1) throw new Error(`Only one second-order factor is supported (${hoLines.map((d) => d.f).join(' and ')} both load on other factors). Put every first-order factor under a single general factor.`);
    const h = hoLines[0], bad = h.xs.filter((x) => !names0.includes(x));
    if (bad.length) throw new Error(`"${h.f} =~ ${h.xs.join(' + ')}" mixes factors and columns. A second-order factor lists only first-order factors (like g =~ visual + textual + speed); "${bad[0]}" is not one.`);
    if (h.xs.includes(h.f)) throw new Error(`"${h.f}" cannot load on itself.`);
    const first = fdef.filter((d) => d !== h).map((d) => d.f);
    if (first.length < 3) throw new Error(`A second-order factor needs at least three first-order factors under it (with two it cannot be told apart from their correlation). You have ${first.length}.`);
    const missing = first.filter((x) => !h.xs.includes(x));
    if (missing.length) throw new Error(`The second-order factor ${h.f} must list every first-order factor, and ${missing.join(', ')} ${missing.length === 1 ? 'is' : 'are'} missing. (A model where only some factors load on a general factor is not supported here.)`);
    if (h.xs.length < 3) throw new Error(`The second-order factor ${h.f} needs at least three first-order factors under it.`);
    if (covs.some((c) => names0.includes(c.a) && names0.includes(c.b))) throw new Error('With a second-order factor, the correlations among the first-order factors come from the general factor, so a ~~ line between two factors cannot be added. Item-with-item ~~ lines are fine.');
    higher = h.f; fdef.splice(fdef.indexOf(h), 1);
  }
  for (const d of fdef) for (const x of d.xs) if (!known.includes(x)) throw new Error(`"${x}" is not a column name. The columns are: ${known.join(', ')}.`);
  for (const d of fdef) if (d.xs.length < 2) throw new Error(`Factor ${d.f} has only one indicator. A factor needs at least two (three is safer) to be separated from the indicator's own error.`);
  const used = new Set<string>(); fdef.forEach((d) => d.xs.forEach((x) => used.add(x)));
  const items = known.filter((k) => used.has(k)), factors = fdef.map((d) => d.f), p = items.length, m = factors.length;
  const params: Param[] = [], key = new Map<string, number>();
  const add = (t: 'l' | 'p' | 't', i: number, j: number, free: boolean, value: number) => { key.set(`${t}${i},${j}`, params.length); params.push({ t, i, j, free, value }); };
  const markers: number[] = [];
  fdef.forEach((d, f) => d.xs.forEach((x, k) => { const i = items.indexOf(x); if (opt.scaling === 'marker' && k === 0) { add('l', i, f, false, 1); markers.push(i); } else add('l', i, f, true, 0); }));
  if (higher) { for (let f = 0; f < m; f++) add('g', f, 0, !(opt.scaling === 'marker' && f === 0), 1); add('w', 0, 0, opt.scaling === 'marker', 1); for (let f = 0; f < m; f++) add('z', f, f, opt.scaling === 'marker', 1); }
  else for (let f = 0; f < m; f++) add('p', f, f, opt.scaling === 'marker', 1);
  const fi = (n: string) => factors.indexOf(n), ii = (n: string) => items.indexOf(n);
  const explicit = new Map<string, { zero: boolean }>();
  for (const c of covs) {
    const fa = fi(c.a), fb = fi(c.b), ia = ii(c.a), ib = ii(c.b);
    if (fa >= 0 && fb >= 0) explicit.set(`p${Math.min(fa, fb)},${Math.max(fa, fb)}`, { zero: c.zero });
    else if (ia >= 0 && ib >= 0) explicit.set(`t${Math.min(ia, ib)},${Math.max(ia, ib)}`, { zero: c.zero });
    else { const bad = [c.a, c.b].find((n) => fi(n) < 0 && ii(n) < 0)!; throw new Error(known.includes(bad) ? `"${c.line}": ${bad} is a column but is not an indicator of any factor. Add it to a factor first.` : `"${c.line}": "${bad}" is neither a factor nor a column name.`); }
    if ((fa >= 0) !== (fb >= 0) || (ia >= 0) !== (ib >= 0) && fa < 0) throw new Error(`"${c.line}": ~~ links two factors, or two indicators, not a factor and an indicator.`);
  }
  if (!higher) for (let a = 0; a < m; a++) for (let b = a + 1; b < m; b++) { const e = explicit.get(`p${a},${b}`); add('p', a, b, e ? !e.zero : opt.correlated, 0); }
  for (let i = 0; i < p; i++) add('t', i, i, true, 0);
  for (const [k, e] of explicit) if (k[0] === 't' && !e.zero) { const [a, b] = k.slice(1).split(',').map(Number); add('t', a, b, true, 0); }
  const free = params.map((q, i) => (q.free ? i : -1)).filter((i) => i >= 0);
  return { factors, items, p, m, params, free, scaling: opt.scaling, markers, higher };
}

// ---------- matrices ----------
type PhiH = Mat & { ho?: { gam: number[]; w: number } };
function build(M: Model, th: number[]): { L: Mat; Phi: PhiH; Th: Mat } {
  const L = zeros(M.p, M.m), Phi: PhiH = zeros(M.m, M.m), Th = zeros(M.p, M.p), gam = new Array(M.m).fill(0), psi = new Array(M.m).fill(0); let o = 0, w = 0;
  for (const q of M.params) {
    const v = q.free ? th[o++] : q.value;
    if (q.t === 'l') L[q.i][q.j] = v; else if (q.t === 'p') { Phi[q.i][q.j] = v; Phi[q.j][q.i] = v; } else if (q.t === 'g') gam[q.i] = v; else if (q.t === 'w') w = v; else if (q.t === 'z') psi[q.i] = v; else { Th[q.i][q.j] = v; Th[q.j][q.i] = v; }
  }
  if (M.higher) { for (let a = 0; a < M.m; a++) for (let b = 0; b < M.m; b++) Phi[a][b] = w * gam[a] * gam[b] + (a === b ? psi[a] : 0); Phi.ho = { gam, w }; }
  return { L, Phi, Th };
}
const sigmaOf = (L: Mat, Phi: Mat, Th: Mat): Mat => { const A = mul(mul(L, Phi), tr(L)); return A.map((r, i) => r.map((v, j) => v + Th[i][j])); };
/** dSigma / d(parameter q) for a (free or candidate) parameter. */
function dSigma(M: Model, L: Mat, Phi: PhiH, q: Param): Mat {
  const p = M.p, D = zeros(p, p);
  if (q.t === 'g' || q.t === 'w' || q.t === 'z') { // Sigma = L Phi L' with Phi = w gam gam' + diag(psi): dSigma = L dPhi L'
    const { gam, w } = Phi.ho!, m = M.m, dP = zeros(m, m);
    if (q.t === 'g') { for (let b = 0; b < m; b++) { dP[q.i][b] += w * gam[b]; dP[b][q.i] += w * gam[b]; } } else if (q.t === 'w') { for (let a = 0; a < m; a++) for (let b = 0; b < m; b++) dP[a][b] = gam[a] * gam[b]; } else dP[q.i][q.i] = 1;
    return mul(mul(L, dP), tr(L));
  }
  if (q.t === 'l') { // e_i v' + v e_i' with v = (L Phi)[, j]
    const v = L.map((r) => r.reduce((s, x, k) => s + x * Phi[k][q.j], 0));
    for (let c = 0; c < p; c++) { D[q.i][c] += v[c]; D[c][q.i] += v[c]; }
  } else if (q.t === 'p') {
    const a = L.map((r) => r[q.i]), b = L.map((r) => r[q.j]);
    for (let r = 0; r < p; r++) for (let c = 0; c < p; c++) D[r][c] = q.i === q.j ? a[r] * a[c] : a[r] * b[c] + b[r] * a[c];
  } else { D[q.i][q.j] += 1; if (q.i !== q.j) D[q.j][q.i] += 1; }
  return D;
}
const Fml = (Sig: Mat, S: Mat, ldS: number) => { const Si = inv(Sig); return logdet(Sig) + trace2(S, Si) - ldS - S.length; };

// ---------- optimiser ----------
function startValues(M: Model, S: Mat): number[] {
  const th: number[] = [];
  const first = (f: number) => M.params.find((q) => q.t === 'l' && q.j === f)!;
  for (const q of M.params) {
    if (!q.free) continue;
    if (q.t === 'l') { const mk = M.scaling === 'marker' ? first(q.j).i : -1; th.push(M.scaling === 'marker' ? 0.9 * Math.sqrt(S[q.i][q.i] / S[mk][mk]) : 0.7 * Math.sqrt(S[q.i][q.i])); }
    else if (q.t === 'p') { if (q.i === q.j) { const fm = first(q.i); th.push(M.scaling === 'marker' ? 0.6 * S[fm.i][fm.i] : 1); } else th.push(0.25 * (M.scaling === 'marker' ? Math.sqrt(0.36 * S[first(q.i).i][first(q.i).i] * S[first(q.j).i][first(q.j).i]) : 1)); }
    else if (q.t === 'g') th.push(M.scaling === 'marker' ? 1 : 0.7);
    else if (q.t === 'w' || q.t === 'z') { const v0 = (f: number) => 0.6 * S[first(f).i][first(f).i], avg = Array.from({ length: M.m }, (_, f) => v0(f)).reduce((a, b) => a + b, 0) / M.m; th.push(q.t === 'w' ? 0.5 * avg : 0.5 * v0(q.i)); }
    else th.push(q.i === q.j ? 0.5 * S[q.i][q.i] : 0);
  }
  return th;
}
function infoAt(M: Model, th: number[], S: Mat) {
  const { L, Phi, Th } = build(M, th), Sig = sigmaOf(L, Phi, Th), Si = inv(Sig);
  const E = Sig.map((r, i) => r.map((v, j) => v - S[i][j])), G = mul(mul(Si, E), Si);
  const dS = M.free.map((k) => dSigma(M, L, Phi, M.params[k])), A = dS.map((d) => mul(Si, d));
  const grad = dS.map((d) => trace2(G, d)), K = A.map((a) => A.map((b) => 0.5 * trace2(a, b)));
  return { Sig, Si, G, dS, A, grad, K, L, Phi, Th };
}
/** Rank of the model Jacobian at generic values: fewer than the free parameters means the model is not identified. */
function identified(M: Model, S: Mat): { rank: number; n: number } {
  const th = startValues(M, S).map((v, i) => v * (1 + 0.07 * Math.sin(3 + 5 * i)));
  const { L, Phi } = build(M, th), p = M.p;
  const rows = M.free.map((k) => { const D = dSigma(M, L, Phi, M.params[k]), v: number[] = []; for (let i = 0; i < p; i++) for (let j = 0; j <= i; j++) v.push(D[i][j]); return v; });
  const n = rows.length; let rank = 0;
  const A = rows.map((r) => r.slice()), nc = A[0]?.length ?? 0;
  const scale = Math.max(1e-12, ...A.flat().map(Math.abs));
  for (let c = 0; c < nc && rank < n; c++) {
    let pr = rank; for (let r = rank + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[pr][c])) pr = r;
    if (rank >= n || Math.abs(A[pr]?.[c] ?? 0) < 1e-9 * scale) continue;
    [A[rank], A[pr]] = [A[pr], A[rank]];
    for (let r = rank + 1; r < n; r++) { const f = A[r][c] / A[rank][c]; if (f) for (let j = c; j < nc; j++) A[r][j] -= f * A[rank][j]; }
    rank++;
  }
  return { rank, n };
}

// ---------- results ----------
export type Row = { group: 'loading' | 'factorvar' | 'factorcov' | 'resvar' | 'rescov'; label: string; lhs: string; rhs: string; est: number; free: boolean; se: number; z: number; p: number; lo: number; hi: number; std: number; stdSe: number };
export type MI = { kind: 'loading' | 'rescov'; label: string; mi: number; p: number; epc: number; sepc: number };
export type Rel = { factor: string; items: number; omega: number; ave: number; alpha: number; sqrtAve: number };
export type Fit = {
  model: Model; N: number; items: string[]; factors: string[]; rows: Row[]; theta: number[];
  Lam: Mat; Phi: Mat; Th: Mat; Sigma: Mat; S: Mat; stdResidual: Mat; r2: number[];
  chi2: number; df: number; p: number; chi2Base: number; dfBase: number; pBase: number;
  cfi: number; tli: number; rmsea: number; rmseaLo: number; rmseaHi: number; pClose: number; srmr: number; logl: number; aic: number; bic: number; npar: number; nstat: number;
  mis: MI[]; rel: Rel[]; factorCor: Mat; iterations: number; converged: boolean; warnings: string[];
  estimator: Estimator; robust: RobustFit | null; ordinal: { K: number[]; thresholds: number[][]; polychoric: Mat } | null;
  /** the whole scale: omega-total (all items summed; error = every item error variance and error covariance), Cronbach's alpha, and for a second-order model omega-hierarchical (share of the total due to the general factor) */
  scale: { items: number; omega: number; alpha: number; omegaH: number | null };
  /** the second-order factor's name and, for each first-order factor, the share of its variance the general factor explains */
  higher: { name: string; r2: number[] } | null;
  /** which conventions were used (see Options) and what the other chi-square convention would give */
  conv: { chi2: 'ml' | 'wishart'; covDivisor: 'n-1' | 'n' | 'data'; rmseaN: number; rmseaLabel: 'N' | 'N-1'; nObs: number };
  alt: { chi2: 'ml' | 'wishart'; chi2Value: number; p: number; rmsea: number; cfi: number } | null;
};
/** Satorra-Bentler or Yuan-Bentler scaled test and the indices built from it (the plain ML values stay in the main fields). */
export type RobustFit = { kind: 'sb' | 'yb' | 'wlsmv'; /** WLSMV: the shift added after scaling (statistic = c x chi-square + shift); c is then the multiplier */ shift?: number; c: number; cBase: number; chi2: number; p: number; chi2Base: number; cfi: number; tli: number; rmsea: number; rmseaLo: number; rmseaHi: number; pClose: number; traceUG: number };
function ncpFor(x: number, df: number, prob: number): number {
  if (ncChi2Cdf(x, df, 0) < prob) return 0;
  let lo = 0, hi = Math.max(10, x);
  while (ncChi2Cdf(x, df, hi) > prob && hi < 1e7) hi *= 2;
  for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (ncChi2Cdf(x, df, m) > prob) lo = m; else hi = m; }
  return (lo + hi) / 2;
}

/** The standardised solution as a function of the free parameters (for delta-method standard errors). */
function stdVector(M: Model, th: number[]): number[] {
  const { L, Phi, Th } = build(M, th), Sig = sigmaOf(L, Phi, Th), out: number[] = [];
  for (const q of M.params) {
    if (q.t === 'l') out.push((L[q.i][q.j] * Math.sqrt(Phi[q.j][q.j])) / Math.sqrt(Sig[q.i][q.i]));
    else if (q.t === 'p') out.push(q.i === q.j ? 1 : Phi[q.i][q.j] / Math.sqrt(Phi[q.i][q.i] * Phi[q.j][q.j]));
    else if (q.t === 'g') out.push((Phi.ho!.gam[q.i] * Math.sqrt(Phi.ho!.w)) / Math.sqrt(Phi[q.i][q.i]));
    else if (q.t === 'w') out.push(1);
    else if (q.t === 'z') out.push((q.i === q.j ? Phi[q.i][q.i] - Phi.ho!.w * Phi.ho!.gam[q.i] ** 2 : 0) / Phi[q.i][q.i]);
    else out.push(q.i === q.j ? Th[q.i][q.i] / Sig[q.i][q.i] : Th[q.i][q.j] / Math.sqrt(Sig[q.i][q.i] * Sig[q.j][q.j]));
  }
  return out;
}

/** omega-total, alpha and omega-hierarchical of the whole scale from the implied covariance Sigma and error matrix Th. */
function scaleReliability(M: Model, Lam: Mat, Phi: PhiH, Th: Mat, Sigma: Mat, Sobs: Mat): Fit['scale'] {
  const sum = (A: Mat) => A.reduce((s, r) => s + r.reduce((t, v) => t + v, 0), 0), tot = sum(Sigma), p = M.p;
  let omegaH: number | null = null;
  if (M.higher && Phi.ho) { const { gam, w } = Phi.ho, lg = Lam.map((r) => r.reduce((s, v, f) => s + v * gam[f], 0)), sl = lg.reduce((a, b) => a + b, 0); omegaH = (sl * sl * w) / tot; }
  let tr0 = 0; for (let i = 0; i < p; i++) tr0 += Sobs[i][i];
  return { items: p, omega: 1 - sum(Th) / tot, alpha: (p / (p - 1)) * (1 - tr0 / sum(Sobs)), omegaH };
}
export function fitCfa(M: Model, names: string[], Sunbiased: Mat, Nobs: number, level = 0.95, rob?: { kind: 'sb' | 'yb'; cols: number[][] }, opt: { chi2?: 'ml' | 'wishart'; rmseaN?: 'auto' | 'n' | 'n1'; covDivisor?: 'n-1' | 'n' | 'data'; alt?: boolean } = {}): Fit {
  const wish = opt.chi2 === 'wishart';
  if (wish && rob) throw new Error('The N-1 (Wishart) chi-square is offered for plain maximum likelihood only.');
  // the count that multiplies F (chi-square), sets the standard errors and, unless chosen otherwise, RMSEA
  const N = wish ? Nobs - 1 : Nobs, rmN = opt.rmseaN === 'n' ? Nobs : opt.rmseaN === 'n1' ? Nobs - 1 : N;
  const idx = M.items.map((v) => names.indexOf(v));
  if (idx.some((i) => i < 0)) throw new Error('An indicator in the model is not in the data.');
  const p = M.p, S: Mat = idx.map((i) => idx.map((j) => (wish ? Sunbiased[i][j] : (Sunbiased[i][j] * (Nobs - 1)) / Nobs)));
  const nstat = (p * (p + 1)) / 2, npar = M.free.length, df = nstat - npar;
  if (Nobs <= p + 1) throw new Error(`Only ${Nobs} rows for ${p} indicators. Use many more rows than indicators (at least 5 to 10 per free parameter is a common rule).`);
  const ldS = logdet(S);
  if (!Number.isFinite(ldS)) throw new Error('The indicators are exactly related to each other (the covariance matrix is singular), so the model cannot be fitted. Drop one of them.');
  if (df < 0) throw new Error(`The model has ${npar} free numbers but the data give only ${nstat} variances and covariances (df = ${df}). Use fewer factors or loadings, or add indicators.`);
  const id = identified(M, S);
  if (id.rank < id.n) throw new Error(`The model is not identified: only ${id.rank} of its ${id.n} free numbers can be told apart. Give every factor three indicators (or two if the factor correlates with another), or fix a loading or covariance.`);
  const warnings: string[] = [];
  let th = startValues(M, S), F = Infinity, lam = 0, it = 0, converged = false;
  try { F = Fml(sigmaOf(...(Object.values(build(M, th)) as [Mat, Mat, Mat])), S, ldS); } catch { th = th.map((v) => v * 0.5); F = Infinity; }
  for (it = 0; it < 400; it++) {
    let info; try { info = infoAt(M, th, S); } catch { break; }
    const gmax = Math.max(...info.grad.map(Math.abs));
    if (it > 0 && gmax < 1e-9) { converged = true; break; }
    let ok = false;
    for (let tries = 0; tries < 40 && !ok; tries++) {
      const H = info.K.map((r, i) => r.map((v, j) => 2 * v + (i === j ? lam * (2 * info.K[i][i] + 1e-9) : 0)));
      let step: number[];
      try { const Hi = inv(H); step = Hi.map((r) => -r.reduce((s, v, k) => s + v * info.grad[k], 0)); } catch { lam = lam ? lam * 10 : 1e-3; continue; }
      let a = 1;
      for (let h = 0; h < 30; h++) {
        const t2 = th.map((v, i) => v + a * step[i]);
        try { const { L, Phi, Th } = build(M, t2), Sg = sigmaOf(L, Phi, Th), F2 = Fml(Sg, S, ldS); if (Number.isFinite(F2) && F2 < F + 1e-14) { th = t2; if (F - F2 < 1e-15 && gmax < 1e-6) converged = true; F = F2; ok = true; lam = Math.max(0, lam / 5); break; } } catch { /* shrink */ }
        a /= 2;
      }
      if (!ok) lam = lam ? lam * 10 : 1e-3;
    }
    if (!ok) break;
    if (converged) break;
  }
  const fin = infoAt(M, th, S);
  if (Math.max(...fin.grad.map(Math.abs)) < 1e-6) converged = true;
  if (!converged) warnings.push('The search for the best-fitting numbers did not settle. Treat the results with care: try the other scaling or simplify the model.');
  // flip signs under standardised-latent scaling so the first loading of every factor is positive
  if (M.scaling === 'std') for (let f = 0; f < M.m; f++) {
    const q0 = M.params.findIndex((q) => q.t === 'l' && q.j === f), o0 = M.params.slice(0, q0).filter((q) => q.free).length;
    if (th[o0] < 0) { M.params.forEach((q, k) => { const o = M.params.slice(0, k).filter((x) => x.free).length; if (q.free && ((q.t === 'l' && q.j === f) || (q.t === 'g' && q.i === f) || (q.t === 'p' && q.i !== q.j && (q.i === f || q.j === f)))) th[o] = -th[o]; }); }
  }
  const { L: Lam, Phi, Th } = build(M, th), Sigma = sigmaOf(Lam, Phi, Th);
  if (M.scaling === 'std') { /* signs changed only the sign of parameters, Sigma is identical */ }
  const Fv = Math.max(0, Fml(Sigma, S, ldS)), chi2 = df > 0 ? N * Fv : 0, pv = df > 0 ? chi2Sf(chi2, df) : NaN;
  const Fb = M.items.reduce((s, _, i) => s + Math.log(S[i][i]), 0) - ldS, chi2Base = N * Math.max(0, Fb), dfBase = (p * (p - 1)) / 2;
  const cfi = df > 0 ? 1 - Math.max(chi2 - df, 0) / Math.max(chi2 - df, chi2Base - dfBase, 1e-300) : 1;
  const tli = df > 0 ? (chi2Base / dfBase - chi2 / df) / (chi2Base / dfBase - 1) : 1;
  let rmsea = 0, rmseaLo = 0, rmseaHi = 0, pClose = NaN;
  if (df > 0) { rmsea = Math.sqrt(Math.max(chi2 - df, 0) / (df * rmN)); rmseaLo = Math.sqrt(ncpFor(chi2, df, 0.95) / (df * rmN)); rmseaHi = Math.sqrt(ncpFor(chi2, df, 0.05) / (df * rmN)); pClose = 1 - ncChi2Cdf(chi2, df, 0.0025 * rmN * df); }
  const stdResidual = S.map((r, i) => r.map((v, j) => (v - Sigma[i][j]) / Math.sqrt(S[i][i] * S[j][j])));
  let ss = 0; for (let i = 0; i < p; i++) for (let j = 0; j <= i; j++) ss += stdResidual[i][j] ** 2;
  const srmr = Math.sqrt(ss / nstat);
  const logl0 = -(N / 2) * (p * Math.log(2 * Math.PI) + logdet(Sigma) + trace2(S, inv(Sigma))), logl = wish ? NaN : logl0, aic = -2 * logl + 2 * npar, bic = -2 * logl + Math.log(N) * npar;
  // standard errors
  let acov: Mat | null = null;
  try { acov = inv(fin.K.map((r) => r.map((v) => v * N))); } catch { warnings.push('The information matrix is nearly singular, so standard errors could not be worked out. The model may be only weakly identified.'); }
  let robust: RobustFit | null = null;
  if (rob && acov && df > 0) {
    const cols = idx.map((i) => rob.cols[i]), pr = vechPairs(p), dS = M.free.map((k) => dSigma(M, Lam, Phi, M.params[k])), Delta = pr.map(([i, j]) => dS.map((d) => d[i][j]));
    const { s: sHat, Gam } = gammaOf(cols);
    let E: Mat | undefined;
    if (rob.kind === 'yb') { // observed information: numerical derivative of the analytic gradient of F/2
      const q = th.length, H: Mat = zeros(q, q);
      for (let b = 0; b < q; b++) { const h = 1e-5 * Math.max(Math.abs(th[b]), 1), up = th.slice(), dn = th.slice(); up[b] += h; dn[b] -= h; const gu = infoAt(M, up, S).grad, gd = infoAt(M, dn, S).grad; for (let a = 0; a < q; a++) H[a][b] = (gu[a] - gd[a]) / (4 * h); }
      E = H.map((r, a) => r.map((v, b) => 0.5 * (v + H[b][a])));
    }
    const R = robustFor(rob.kind, { Delta, Sig: Sigma, sHat, Gam, S, N, df, E });
    // independence model: every variance free, all covariances zero
    const Sb = S.map((r, i) => r.map((v, j) => (i === j ? v : 0))), DeltaB = pr.map(([i, j]) => M.items.map((_, k) => (i === j && i === k ? 1 : 0))), VB = weightNT(Sb), EB = DeltaB[0].map((_, a) => DeltaB[0].map((__, b) => pr.reduce((t, _r, x) => t + DeltaB[x][a] * VB[x][x] * DeltaB[x][b], 0)));
    const RB = robustFor(rob.kind, { Delta: DeltaB, Sig: Sb, sHat, Gam, S, N, df: dfBase, E: EB });
    const si = scaledIndices(chi2, R.c, df, chi2Base, RB.c, dfBase, rmN, ncpFor, ncChi2Cdf);
    robust = { kind: rob.kind, c: R.c, cBase: RB.c, chi2: si.chi2, p: chi2Sf(si.chi2, df), chi2Base: si.chi2Base, cfi: si.cfi, tli: si.tli, rmsea: si.rmsea, rmseaLo: si.rmseaLo, rmseaHi: si.rmseaHi, pClose: si.pClose, traceUG: R.traceUG };
    acov = R.acov;
    if (R.c < 0.3 || R.c > 3) warnings.push(`The scaling factor is ${R.c.toFixed(2)}, far from 1: the data are strongly non-normal, so trust the scaled values over the plain ones.`);
  }
  const zc = normPpf(1 - (1 - level) / 2);
  const std0 = stdVector(M, th), grads: number[][] = std0.map(() => []);
  th.forEach((t, j) => { const h = 1e-6 * Math.max(Math.abs(t), 1e-3), up = th.slice(), dn = th.slice(); up[j] += h; dn[j] -= h; const a = stdVector(M, up), b = stdVector(M, dn); a.forEach((v, i) => { grads[i][j] = (v - b[i]) / (2 * h); }); });
  const rows: Row[] = []; let o = 0;
  M.params.forEach((q, k) => {
    const est = q.free ? th[o] : q.value; let se = NaN;
    if (q.free) { se = acov ? Math.sqrt(Math.max(acov[o][o], 0)) : NaN; }
    let ssd = NaN; if (acov) { let v = 0; const g = grads[k]; for (let a = 0; a < g.length; a++) for (let b = 0; b < g.length; b++) v += g[a] * acov[a][b] * g[b]; ssd = Math.sqrt(Math.max(v, 0)); }
    const z = q.free ? est / se : NaN, pz = q.free ? Math.min(1, 2 * normSf(Math.abs(z))) : NaN;
    const fn = M.factors, it2 = M.items;
    const base = { est, free: q.free, se, z, p: pz, lo: est - zc * se, hi: est + zc * se, std: std0[k], stdSe: q.free || !((q.t === 'p' && q.i === q.j) || q.t === 'w') ? ssd : NaN };
    if (q.t === 'l') rows.push({ group: 'loading', label: `${fn[q.j]} → ${it2[q.i]}`, lhs: fn[q.j], rhs: it2[q.i], ...base });
    else if (q.t === 'g') rows.push({ group: 'loading', label: `${M.higher} → ${fn[q.i]}`, lhs: M.higher!, rhs: fn[q.i], ...base });
    else if (q.t === 'w') rows.push({ group: 'factorvar', label: M.higher!, lhs: M.higher!, rhs: M.higher!, ...base });
    else if (q.t === 'z') rows.push({ group: 'factorvar', label: `${fn[q.i]} (disturbance)`, lhs: fn[q.i], rhs: fn[q.i], ...base });
    else if (q.t === 'p') rows.push(q.i === q.j ? { group: 'factorvar', label: fn[q.i], lhs: fn[q.i], rhs: fn[q.i], ...base } : { group: 'factorcov', label: `${fn[q.i]} ↔ ${fn[q.j]}`, lhs: fn[q.i], rhs: fn[q.j], ...base });
    else rows.push(q.i === q.j ? { group: 'resvar', label: it2[q.i], lhs: it2[q.i], rhs: it2[q.i], ...base } : { group: 'rescov', label: `${it2[q.i]} ↔ ${it2[q.j]}`, lhs: it2[q.i], rhs: it2[q.j], ...base });
    if (q.free) o++;
  });
  const r2 = M.items.map((_, i) => 1 - Th[i][i] / Sigma[i][i]);
  const higher = M.higher && Phi.ho ? { name: M.higher, r2: Phi.ho.gam.map((gm, f) => (Phi.ho!.w * gm * gm) / Phi[f][f]) } : null;
  const scale = scaleReliability(M, Lam, Phi, Th, Sigma, S);
  const factorCor = Phi.map((r, i) => r.map((v, j) => v / Math.sqrt(Phi[i][i] * Phi[j][j])));
  if (Th.some((r, i) => r[i] < 0) || Phi.some((r, i) => r[i] < 0)) warnings.push('A variance came out negative (a Heywood case). That usually means a factor has too few indicators, two factors are almost the same, or the model is wrong for these data. Do not trust the fit indices until it is fixed.');
  if (factorCor.some((r, i) => r.some((v, j) => i !== j && Math.abs(v) > 1.0000001))) warnings.push('A factor correlation is above 1 in size, which is impossible. The two factors are probably one factor.');
  // modification indices (score tests)
  const mis: MI[] = [];
  if (df > 0 && acov) {
    const { Si, G, A, K } = fin, Ki = inv(K);
    const cands: Param[] = [];
    for (let f = 0; f < M.m; f++) for (let i = 0; i < p; i++) if (!M.params.some((q) => q.t === 'l' && q.i === i && q.j === f)) cands.push({ t: 'l', i, j: f, free: true, value: 0 });
    for (let i = 0; i < p; i++) for (let j = 0; j < i; j++) if (!M.params.some((q) => q.t === 't' && ((q.i === i && q.j === j) || (q.i === j && q.j === i)))) cands.push({ t: 't', i: j, j: i, free: true, value: 0 });
    for (const c of cands) {
      const d = dSigma(M, Lam, Phi, c), a = mul(Si, d), g = trace2(G, d), kpp = 0.5 * trace2(a, a), kpt = A.map((b) => 0.5 * trace2(a, b));
      const Kk = Ki.map((r) => r.reduce((s, v, k) => s + v * kpt[k], 0)); const eff = kpp - kpt.reduce((s, v, k) => s + v * Kk[k], 0);
      if (!(eff > 1e-10)) continue;
      const mi = (N * g * g) / (4 * eff), epc = -g / (2 * eff);
      const sep = c.t === 'l' ? (epc * Math.sqrt(Phi[c.j][c.j])) / Math.sqrt(Sigma[c.i][c.i]) : epc / Math.sqrt(Th[c.i][c.i] * Th[c.j][c.j]);
      mis.push({ kind: c.t === 'l' ? 'loading' : 'rescov', label: c.t === 'l' ? `${M.factors[c.j]} =~ ${M.items[c.i]}` : `${M.items[c.i]} ~~ ${M.items[c.j]}`, mi, p: chi2Sf(mi, 1), epc, sepc: sep });
    }
    mis.sort((a, b) => b.mi - a.mi);
  }
  // reliability and validity: items "belong" to the factor in whose =~ line they were listed
  const rel: Rel[] = M.factors.map((fn, f) => {
    const mine = M.params.filter((q) => q.t === 'l' && q.j === f).map((q) => q.i), ph = Phi[f][f], lams = mine.map((i) => Lam[i][f]);
    const sl = lams.reduce((s, v) => s + v, 0), shared = sl * sl * ph, err = mine.reduce((s, i) => s + Th[i][i], 0);
    const sd = mine.map((i, k) => (lams[k] * lams[k] * ph) / Sigma[i][i]);
    const ave = sd.reduce((s, v) => s + v, 0) / mine.length;
    // Cronbach alpha of the indicators on their own covariance matrix
    const k = mine.length, sum = mine.reduce((s, i) => s + S[i][i], 0); let tot = 0; for (const i of mine) for (const j of mine) tot += S[i][j];
    return { factor: fn, items: k, omega: shared / (shared + err), ave, alpha: (k / (k - 1)) * (1 - sum / tot), sqrtAve: Math.sqrt(Math.max(ave, 0)) };
  });
  const conv: Fit['conv'] = { chi2: wish ? 'wishart' : 'ml', covDivisor: opt.covDivisor ?? 'data', rmseaN: rmN, rmseaLabel: rmN === Nobs ? 'N' : 'N-1', nObs: Nobs };
  let alt: Fit['alt'] = null;
  if (opt.alt && !rob) { try { const o = fitCfa(M, names, Sunbiased, Nobs, level, undefined, { ...opt, chi2: wish ? 'ml' : 'wishart', alt: false }); alt = { chi2: o.conv.chi2, chi2Value: o.chi2, p: o.p, rmsea: o.rmsea, cfi: o.cfi }; } catch { alt = null; } }
  return { model: M, N: Nobs, items: M.items, factors: M.factors, rows, theta: th, Lam, Phi, Th, Sigma, S, stdResidual, r2, chi2, df, p: pv, chi2Base, dfBase, pBase: chi2Sf(chi2Base, dfBase), cfi, tli, rmsea, rmseaLo, rmseaHi, pClose, srmr, logl, aic, bic, npar, nstat, mis, rel, factorCor, iterations: it, converged, warnings, estimator: robust ? robust.kind : 'ml', robust, ordinal: null, scale, higher, conv, alt };
}

// ---------- ordinal indicators: polychoric correlations and diagonally weighted least squares (WLSMV) ----------
/** Model for the correlation structure of the latent responses: loadings, factor variances and covariances free; residual variances are 1 - communality (delta parameterisation). */
function sigmaOrd(M: Model, th: number[]) {
  const { L, Phi, Th } = build(M, th), A = sigmaOf(L, Phi, Th), Sig = A.map((r, i) => r.map((v, j) => (i === j ? 1 : v)));
  Th.forEach((r, i) => { r[i] = 1 - A[i][i]; });
  return { L, Phi, Th, Sig };
}
const mulv = (A: Mat, v: number[]) => A.map((r) => r.reduce((s, x, k) => s + x * v[k], 0));
export function fitCfaOrdinal(M0: Model, names: string[], cols: number[][], N0: number, level = 0.95, rmseaN: 'auto' | 'n' | 'n1' = 'auto'): Fit {
  const idx = M0.items.map((v) => names.indexOf(v));
  if (idx.some((i) => i < 0)) throw new Error('An indicator in the model is not in the data.');
  // residual variances are not free in the delta parameterisation
  const params = M0.params.map((q) => (q.t === 't' && q.i === q.j ? { ...q, free: false, value: 0 } : q)), M: Model = { ...M0, params, free: params.map((q, i) => (q.free ? i : -1)).filter((i) => i >= 0) };
  const ord = prepareOrdinal(M.items, idx.map((i) => cols[i])), N = ord.n, p = M.p, warnings: string[] = [];
  if (N <= p + 1) throw new Error(`Only ${N} rows for ${p} indicators. Use many more rows than indicators.`);
  const PA = polychoricAll(ord), pairs = PA.pairs, m = pairs.length, r = PA.rho, npar = M.free.length, df = m - npar;
  warnings.push(...PA.warnings.slice(0, 4), ...(PA.warnings.length > 4 ? [`${PA.warnings.length - 4} more warnings like these were left out.`] : []));
  if (df < 0) throw new Error(`The model has ${npar} free numbers but the data give only ${m} correlations (df = ${df}). Use fewer factors or loadings, or add indicators.`);
  const w = PA.Gam.map((row, a) => 1 / row[a]);
  const deltaAt = (th: number[]) => { const { L, Phi } = sigmaOrd(M, th); const dS = M.free.map((k) => dSigma(M, L, Phi, M.params[k])); return pairs.map(([i, j]) => dS.map((d) => d[i][j])); };
  const rhoAt = (th: number[]) => { const { Sig } = sigmaOrd(M, th); return pairs.map(([i, j]) => Sig[i][j]); };
  const Fof = (th: number[]) => { const rh = rhoAt(th); return r.reduce((s, v, a) => s + w[a] * (v - rh[a]) ** 2, 0); };
  // identification: the Jacobian of the correlations must have full column rank
  { const th = M.free.map((_, i) => 0.6 + 0.07 * Math.sin(3 + 5 * i)), D = deltaAt(th), n = npar; const A = Array.from({ length: n }, (_, c) => D.map((row) => row[c])); let rank = 0; const sc = Math.max(1e-12, ...A.flat().map(Math.abs));
    for (let c = 0; c < m && rank < n; c++) { let pr = rank; for (let q = rank + 1; q < n; q++) if (Math.abs(A[q][c]) > Math.abs(A[pr][c])) pr = q; if (Math.abs(A[pr][c]) < 1e-9 * sc) continue; [A[rank], A[pr]] = [A[pr], A[rank]]; for (let q = rank + 1; q < n; q++) { const f = A[q][c] / A[rank][c]; if (f) for (let j = c; j < m; j++) A[q][j] -= f * A[rank][j]; } rank++; }
    if (rank < n) throw new Error(`The model is not identified: only ${rank} of its ${n} free numbers can be told apart. Give every factor three indicators (or two if the factor correlates with another), or fix a loading or covariance.`); }
  let th: number[] = []; for (const q of M.params) if (q.free) th.push(q.t === 'l' || q.t === 'g' ? (M.scaling === 'marker' ? 1 : 0.7) : q.t === 'w' ? 0.5 : q.t === 'z' ? 0.25 : q.t === 'p' ? (q.i === q.j ? (M.scaling === 'marker' ? 0.5 : 1) : (M.scaling === 'marker' ? 0.15 : 0.3)) : 0);
  let F = Fof(th), converged = false, it = 0;
  for (it = 0; it < 200; it++) {
    const D = deltaAt(th), rh = rhoAt(th), e = r.map((v, a) => v - rh[a]);
    const A = M.free.map((_, a) => M.free.map((__, b) => D.reduce((s, row, k) => s + row[a] * w[k] * row[b], 0))), g = M.free.map((_, a) => D.reduce((s, row, k) => s + row[a] * w[k] * e[k], 0));
    if (Math.max(...g.map(Math.abs)) < 1e-11) { converged = true; break; }
    let step: number[]; try { const Ai = inv(A); step = Ai.map((row) => row.reduce((s, v, k) => s + v * g[k], 0)); } catch { break; }
    let a = 1, ok = false; for (let h = 0; h < 40; h++) { const t2 = th.map((v, i) => v + a * step[i]), F2 = Fof(t2); if (Number.isFinite(F2) && F2 <= F + 1e-16) { if (F - F2 < 1e-16) converged = true; th = t2; F = F2; ok = true; break; } a /= 2; }
    if (!ok || converged) { converged = converged || Math.max(...g.map(Math.abs)) < 1e-7; break; }
  }
  if (!converged) warnings.push('The search for the best-fitting numbers did not settle. Treat the results with care: try the other scaling or simplify the model.');
  if (M.scaling === 'std') for (let f = 0; f < M.m; f++) {
    const q0 = M.params.findIndex((q) => q.t === 'l' && q.j === f), o0 = M.params.slice(0, q0).filter((q) => q.free).length;
    if (th[o0] < 0) M.params.forEach((q, k) => { const o = M.params.slice(0, k).filter((x) => x.free).length; if (q.free && ((q.t === 'l' && q.j === f) || (q.t === 'g' && q.i === f) || (q.t === 'p' && q.i !== q.j && (q.i === f || q.j === f)))) th[o] = -th[o]; });
  }
  const { L: Lam, Phi, Th, Sig: Sigma } = sigmaOrd(M, th), D = deltaAt(th), rh = rhoAt(th), e = r.map((v, a) => v - rh[a]);
  F = Fof(th);
  const A = M.free.map((_, a) => M.free.map((__, b) => D.reduce((s, row, k) => s + row[a] * w[k] * row[b], 0))), Ai = inv(A);
  // statistic, scaling and shift (Asparouhov and Muthen 2010): the mean-and-variance adjusted test
  const WD = D.map((row, k) => row.map((v) => v * w[k])), U: Mat = Array.from({ length: m }, (_, a) => Array.from({ length: m }, (_, b) => (a === b ? w[a] : 0) - WD[a].reduce((s, v, i) => s + v * Ai[i].reduce((t, x, j) => t + x * WD[b][j], 0), 0)));
  const UG = U.map((row) => PA.Gam[0].map((_, b) => row.reduce((s, v, k) => s + v * PA.Gam[k][b], 0))), tr1 = UG.reduce((s, row, a) => s + row[a], 0), tr2 = UG.reduce((s, row, a) => s + row.reduce((t, v, b) => t + v * UG[b][a], 0), 0);
  const Nl = N - 1, rmN = rmseaN === 'n' ? N : Nl, chi2 = Nl * F, a1 = df > 0 ? Math.sqrt(df / tr2) : NaN, b1 = df > 0 ? df - a1 * tr1 : NaN, chi2s = df > 0 ? a1 * chi2 + b1 : 0;
  // independence model: all correlations 0
  const chi2Base = Nl * r.reduce((s, v, a) => s + w[a] * v * v, 0), dfBase = m, tb1 = m, tb2 = PA.Gam.reduce((s, row, a) => s + row.reduce((t, v, b) => t + w[a] * w[b] * v * v, 0), 0), ab = Math.sqrt(dfBase / tb2), bb = dfBase - ab * tb1, chi2Bs = ab * chi2Base + bb;
  const pv = df > 0 ? chi2Sf(chi2, df) : NaN;
  const idxFor = (T: number, Tb: number) => {
    const cfi = df > 0 ? 1 - Math.max(T - df, 0) / Math.max(T - df, Tb - dfBase, 1e-300) : 1, tli = df > 0 ? (Tb / dfBase - T / df) / (Tb / dfBase - 1) : 1;
    let rmsea = 0, lo = 0, hi = 0, pc = NaN; if (df > 0) { rmsea = Math.sqrt(Math.max(T - df, 0) / (df * rmN)); lo = Math.sqrt(ncpFor(T, df, 0.95) / (df * rmN)); hi = Math.sqrt(ncpFor(T, df, 0.05) / (df * rmN)); pc = 1 - ncChi2Cdf(T, df, 0.0025 * rmN * df); }
    return { cfi, tli, rmsea, lo, hi, pc };
  };
  const ix = idxFor(chi2, chi2Base), isc = idxFor(chi2s, chi2Bs);
  // standard errors: sandwich with the diagonal weights
  const GW = PA.Gam.map((row, a) => row.map((v, b) => v * w[b])), WDt = WD[0].map((_, i) => WD.map((row) => row[i])), mid = WDt.map((row) => PA.Gam[0].map((_, b) => row.reduce((s, v, k) => s + v * PA.Gam[k][b], 0)));
  void GW;
  const M2 = mulMat(mulMat(Ai, mulMat(mid, WD)), Ai), acov = M2.map((row) => row.map((v) => v / Nl));
  const zc = normPpf(1 - (1 - level) / 2);
  const stdOf = (t: number[]) => { const { L, Phi: Ph, Th: Te, Sig } = sigmaOrd(M, t); return M.params.map((q) => (q.t === 'l' ? L[q.i][q.j] * Math.sqrt(Ph[q.j][q.j]) : q.t === 'g' ? (Ph.ho!.gam[q.i] * Math.sqrt(Ph.ho!.w)) / Math.sqrt(Ph[q.i][q.i]) : q.t === 'w' ? 1 : q.t === 'z' ? (Ph[q.i][q.i] - Ph.ho!.w * Ph.ho!.gam[q.i] ** 2) / Ph[q.i][q.i] : q.t === 'p' ? (q.i === q.j ? 1 : Ph[q.i][q.j] / Math.sqrt(Ph[q.i][q.i] * Ph[q.j][q.j])) : q.i === q.j ? Te[q.i][q.i] : Te[q.i][q.j])); void Sig; };
  const std0 = stdOf(th), grads: number[][] = std0.map(() => []);
  th.forEach((t, j) => { const h = 1e-6 * Math.max(Math.abs(t), 1e-3), up = th.slice(), dn = th.slice(); up[j] += h; dn[j] -= h; const a = stdOf(up), b = stdOf(dn); a.forEach((v, i) => { grads[i][j] = (v - b[i]) / (2 * h); }); });
  const rows: Row[] = []; let o = 0;
  M.params.forEach((q, k) => {
    const est = q.free ? th[o] : q.t === 't' && q.i === q.j ? Th[q.i][q.i] : q.value; let se = NaN;
    if (q.free) se = Math.sqrt(Math.max(acov[o][o], 0));
    let ssd = NaN; { let v = 0; const g = grads[k]; for (let a = 0; a < g.length; a++) for (let b = 0; b < g.length; b++) v += g[a] * acov[a][b] * g[b]; ssd = Math.sqrt(Math.max(v, 0)); }
    const z = q.free ? est / se : NaN, pz = q.free ? Math.min(1, 2 * normSf(Math.abs(z))) : NaN, fn = M.factors, it2 = M.items;
    const base = { est, free: q.free, se, z, p: pz, lo: est - zc * se, hi: est + zc * se, std: std0[k], stdSe: q.t === 't' && q.i === q.j ? NaN : q.free || q.t !== 'p' || q.i !== q.j ? ssd : NaN };
    if (q.t === 'l') rows.push({ group: 'loading', label: `${fn[q.j]} → ${it2[q.i]}`, lhs: fn[q.j], rhs: it2[q.i], ...base });
    else if (q.t === 'g') rows.push({ group: 'loading', label: `${M.higher} → ${fn[q.i]}`, lhs: M.higher!, rhs: fn[q.i], ...base });
    else if (q.t === 'w') rows.push({ group: 'factorvar', label: M.higher!, lhs: M.higher!, rhs: M.higher!, ...base });
    else if (q.t === 'z') rows.push({ group: 'factorvar', label: `${fn[q.i]} (disturbance)`, lhs: fn[q.i], rhs: fn[q.i], ...base });
    else if (q.t === 'p') rows.push(q.i === q.j ? { group: 'factorvar', label: fn[q.i], lhs: fn[q.i], rhs: fn[q.i], ...base } : { group: 'factorcov', label: `${fn[q.i]} ↔ ${fn[q.j]}`, lhs: fn[q.i], rhs: fn[q.j], ...base });
    else rows.push(q.i === q.j ? { group: 'resvar', label: it2[q.i], lhs: it2[q.i], rhs: it2[q.i], ...base } : { group: 'rescov', label: `${it2[q.i]} ↔ ${it2[q.j]}`, lhs: it2[q.i], rhs: it2[q.j], ...base });
    if (q.free) o++;
  });
  const Rm: Mat = PA.R, stdResidual = Rm.map((row, i) => row.map((v, j) => v - Sigma[i][j]));
  let ss = 0; for (let i = 0; i < p; i++) for (let j = 0; j <= i; j++) ss += stdResidual[i][j] ** 2;
  const srmr = Math.sqrt(ss / ((p * (p + 1)) / 2)), r2 = M.items.map((_, i) => 1 - Th[i][i]);
  const factorCor = Phi.map((row, i) => row.map((v, j) => v / Math.sqrt(Phi[i][i] * Phi[j][j])));
  if (Th.some((row, i) => row[i] < 0) || Phi.some((row, i) => row[i] < 0)) warnings.push('A residual variance came out negative (a Heywood case): a factor explains more than all of an item\'s latent response. That usually means too few indicators, two factors that are almost one, or a model that does not suit these data.');
  if (factorCor.some((row, i) => row.some((v, j) => i !== j && Math.abs(v) > 1.0000001))) warnings.push('A factor correlation is above 1 in size, which is impossible. The two factors are probably one factor.');
  const rel: Rel[] = M.factors.map((fn, f) => {
    const mine = M.params.filter((q) => q.t === 'l' && q.j === f).map((q) => q.i), ph = Phi[f][f], lams = mine.map((i) => Lam[i][f]);
    const sl = lams.reduce((s, v) => s + v, 0), shared = sl * sl * ph, err = mine.reduce((s, i) => s + Th[i][i], 0), sd = mine.map((i, k) => (lams[k] * lams[k] * ph) / Sigma[i][i]), ave = sd.reduce((s, v) => s + v, 0) / mine.length;
    const k = mine.length; let tot = 0; for (const i of mine) for (const j of mine) tot += Rm[i][j];
    return { factor: fn, items: k, omega: shared / (shared + err), ave, alpha: (k / (k - 1)) * (1 - k / tot), sqrtAve: Math.sqrt(Math.max(ave, 0)) };
  });
  void mulv;
  const robust: RobustFit = { kind: 'wlsmv', c: 1 / a1, shift: b1, cBase: 1 / ab, chi2: chi2s, p: df > 0 ? chi2Sf(chi2s, df) : NaN, chi2Base: chi2Bs, cfi: isc.cfi, tli: isc.tli, rmsea: isc.rmsea, rmseaLo: isc.lo, rmseaHi: isc.hi, pClose: isc.pc, traceUG: tr1 };
  return {
    model: M, N, items: M.items, factors: M.factors, rows, theta: th, Lam, Phi, Th, Sigma, S: Rm, stdResidual, r2, chi2, df, p: pv, chi2Base, dfBase, pBase: chi2Sf(chi2Base, dfBase),
    cfi: ix.cfi, tli: ix.tli, rmsea: ix.rmsea, rmseaLo: ix.lo, rmseaHi: ix.hi, pClose: ix.pc, srmr, logl: NaN, aic: NaN, bic: NaN, npar, nstat: m, mis: [], rel, factorCor, iterations: it, converged, warnings,
    estimator: 'wlsmv', robust, ordinal: { K: ord.K, thresholds: ord.tau, polychoric: Rm },
    scale: scaleReliability(M, Lam, Phi, Th, Sigma, Rm), higher: M.higher && Phi.ho ? { name: M.higher, r2: Phi.ho.gam.map((gm, f) => (Phi.ho!.w * gm * gm) / Phi[f][f]) } : null,
    conv: { chi2: 'ml', covDivisor: 'data', rmseaN: rmN, rmseaLabel: rmN === N ? 'N' : 'N-1', nObs: N }, alt: null,
  };
}
const mulMat = (A: Mat, B: Mat): Mat => A.map((row) => B[0].map((_, j) => row.reduce((s, v, k) => s + v * B[k][j], 0)));

/** Parse, fit, return. `input` is raw data or a covariance matrix with N. */
export function analyse(modelText: string, input: { data?: Data; cov?: { names: string[]; S: Mat; N: number } }, opt: Options & { level?: number }) {
  const names = input.data ? input.data.names : input.cov!.names, est = opt.estimator ?? 'ml', chi2 = opt.chi2 ?? 'ml', rmseaN = opt.rmseaN ?? 'auto';
  if (est === 'wlsmv') {
    if (!input.data) throw new Error('The ordinal estimator needs the raw item responses (the whole table), because it works from the counts in each pair of categories. Paste the rows instead of a covariance matrix.');
    if (chi2 === 'wishart') throw new Error('The N-1 chi-square convention is for plain maximum likelihood. With the ordinal estimator the chi-square already uses N - 1, as lavaan does.');
    return fitCfaOrdinal(parseModel(modelText, names, opt), names, input.data.cols, input.data.n, opt.level ?? 0.95, rmseaN);
  }
  if ((est === 'sb' || est === 'yb') && !input.data) throw new Error('Robust (scaled) statistics need the raw data: they use the shape of the data (skewness and kurtosis), which a covariance matrix does not hold. Paste the raw rows, or choose maximum likelihood.');
  if ((est === 'sb' || est === 'yb') && chi2 === 'wishart') throw new Error('The N-1 chi-square convention is offered for plain maximum likelihood only. Choose maximum likelihood, or keep the default convention for the robust estimators.');
  const M = parseModel(modelText, names, opt), N = input.data ? input.data.n : input.cov!.N, div = input.data ? 'data' : opt.covDivisor ?? 'n-1';
  // a pasted matrix with divisor N is turned back into the sample (N-1) form that the fit takes in
  const S = input.data ? covOf(input.data.cols, 'n-1') : div === 'n' ? input.cov!.S.map((r) => r.map((v) => (v * N) / (N - 1))) : input.cov!.S;
  return fitCfa(M, names, S, N, opt.level ?? 0.95, est === 'sb' || est === 'yb' ? { kind: est, cols: input.data!.cols } : undefined, { chi2, rmseaN, covDivisor: div, alt: est === 'ml' });
}

// ---------- example data (made up, seeded so it is the same on every visit and in the tests) ----------
/** Three factors (visual, textual, speed) with three indicators each, N = 300, plus one cross-loading (x9 also reflects visual). */
export function exampleData(): { names: string[]; rows: number[][] } {
  const r = rng(20261208), N = 300, names = ['x1', 'x2', 'x3', 'x4', 'x5', 'x6', 'x7', 'x8', 'x9'];
  const lam = [[0.8, 0, 0], [0.55, 0, 0], [0.7, 0, 0], [0, 0.95, 0], [0, 0.9, 0], [0, 0.85, 0], [0, 0, 0.6], [0, 0, 0.7], [0.6, 0, 0.45]], sd = [0.75, 1.0, 0.8, 0.45, 0.55, 0.5, 0.8, 0.7, 0.75];
  const c = [[1, 0.45, 0.35], [0.45, 1, 0.3], [0.35, 0.3, 1]];
  const Lc = [[1, 0, 0], [0.45, Math.sqrt(1 - 0.45 ** 2), 0], [0, 0, 0]]; Lc[2][0] = 0.35; Lc[2][1] = (c[2][1] - 0.35 * 0.45) / Lc[1][1]; Lc[2][2] = Math.sqrt(1 - 0.35 ** 2 - Lc[2][1] ** 2);
  const rows: number[][] = [];
  for (let n = 0; n < N; n++) {
    const z = [r.normal(), r.normal(), r.normal()], f = Lc.map((row) => row.reduce((s, v, k) => s + v * z[k], 0));
    rows.push(lam.map((l, i) => +(l.reduce((s, v, k) => s + v * f[k], 0) + sd[i] * r.normal() + [4.2, 5.7, 2.3, 3.0, 4.2, 1.9, 4.3, 5.5, 5.0][i]).toFixed(3)));
  }
  return { names, rows };
}
export const exampleText = () => { const d = exampleData(); return d.names.join('\t') + '\n' + d.rows.map((r) => r.join('\t')).join('\n'); };
export const EXAMPLE_MODELS: Record<string, { name: string; model: string; hint: string }> = {
  second: { name: 'Second-order factor', model: 'visual =~ x1 + x2 + x3\ntextual =~ x4 + x5 + x6\nspeed =~ x7 + x8 + x9\ng =~ visual + textual + speed', hint: 'The three factors load on one general factor g.' },
  three: { name: 'Three factors', model: 'visual =~ x1 + x2 + x3\ntextual =~ x4 + x5 + x6\nspeed =~ x7 + x8 + x9', hint: 'Three correlated factors with three indicators each.' },
  one: { name: 'One factor (poor fit)', model: 'ability =~ x1 + x2 + x3 + x4 + x5 + x6 + x7 + x8 + x9', hint: 'All nine items on a single factor.' },
  cross: { name: 'Three factors + cross-loading', model: 'visual =~ x1 + x2 + x3 + x9\ntextual =~ x4 + x5 + x6\nspeed =~ x7 + x8 + x9', hint: 'x9 also loads on visual, as the modification indices of the first model suggest.' },
};

/** The example items cut into 3 to 5 ordered categories (like a Likert scale; x3 and x6 have 2 and 3), for the ordinal estimator. */
export function exampleOrdinalText(): string {
  const d = exampleData(), cuts = [[-0.8, 0.1, 0.9], [-0.3, 0.6, 1.2], [0.2], [-1, 0, 1], [-0.5, 0.5, 1.5], [-0.2, 0.8], [-0.6, 0.2, 0.7], [0, 1, 1.6], [-1.1, -0.2, 0.4]], N = d.rows.length;
  const mean = d.names.map((_, j) => d.rows.reduce((s, r) => s + r[j], 0) / N), sd = d.names.map((_, j) => Math.sqrt(d.rows.reduce((s, r) => s + (r[j] - mean[j]) ** 2, 0) / (N - 1)));
  return d.names.join('\t') + '\n' + d.rows.map((r) => r.map((v, j) => cuts[j].filter((c) => (v - mean[j]) / sd[j] > c).length + 1).join('\t')).join('\n');
}
