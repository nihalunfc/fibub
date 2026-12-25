// Robust corrections for maximum-likelihood factor models (plain TypeScript, no DOM).
//  - Satorra-Bentler (1994), as lavaan estimator "MLM": scaling c = tr(U Gamma) / df, U = V - V D (D'VD)^-1 D'V, V the normal-theory weight,
//    Gamma the sample covariance of the (centred) cross-product vectors; robust covariance of the estimates (D'VD)^-1 D'V Gamma V D (D'VD)^-1 / N.
//  - Yuan-Bentler (2000) with observed information, as lavaan estimator "MLR" (Mplus variant): c = [tr(A1 Gamma) - tr(B0 E^-1)] / df,
//    where A1 is the weight at the sample covariance, B0 the first-order information of the model and E the observed information
//    (Hessian); robust covariance E^-1 B0 E^-1 / N.
// Everything is in half-vectorised (vech) coordinates: row-major lower triangle.
import { inv } from './path-analysis.ts';
type Mat = number[][];
export const vechPairs = (p: number): [number, number][] => { const o: [number, number][] = []; for (let i = 0; i < p; i++) for (let j = 0; j <= i; j++) o.push([i, j]); return o; };
/** Normal-theory weight V = 1/2 D'(A x A)D with A = Sigma^-1, in vech coordinates. */
export function weightNT(Sig: Mat): Mat {
  const A = inv(Sig), pr = vechPairs(Sig.length), n = pr.length, V: Mat = Array.from({ length: n }, () => new Array(n).fill(0));
  const dup = (i: number, j: number): [number, number][] => (i === j ? [[i, i]] : [[i, j], [j, i]]);
  for (let x = 0; x < n; x++) for (let y = x; y < n; y++) {
    let w = 0; for (const [a, b] of dup(...pr[x])) for (const [c, d] of dup(...pr[y])) w += A[a][c] * A[b][d];
    V[x][y] = V[y][x] = 0.5 * w;
  }
  return V;
}
/** Sample vech(S) and Gamma = (1/N) sum (d_i - s)(d_i - s)', d_i = vech(z_i z_i'), z_i the centred row (divisor N). */
export function gammaOf(cols: number[][]): { s: number[]; Gam: Mat } {
  const p = cols.length, N = cols[0].length, pr = vechPairs(p), m = pr.length, mean = cols.map((c) => c.reduce((a, v) => a + v, 0) / N);
  const s = new Array(m).fill(0), d: number[] = new Array(m);
  for (let n = 0; n < N; n++) { for (let k = 0; k < m; k++) { const [i, j] = pr[k]; s[k] += ((cols[i][n] - mean[i]) * (cols[j][n] - mean[j])) / N; } }
  const G: Mat = Array.from({ length: m }, () => new Array(m).fill(0));
  for (let n = 0; n < N; n++) {
    for (let k = 0; k < m; k++) { const [i, j] = pr[k]; d[k] = (cols[i][n] - mean[i]) * (cols[j][n] - mean[j]) - s[k]; }
    for (let a = 0; a < m; a++) { const da = d[a], row = G[a]; for (let b = a; b < m; b++) row[b] += da * d[b]; }
  }
  for (let a = 0; a < m; a++) for (let b = a; b < m; b++) { G[a][b] /= N; G[b][a] = G[a][b]; }
  return { s, Gam: G };
}
const mm = (A: Mat, B: Mat): Mat => { const n = A.length, k = B.length, m = B[0].length, O: Mat = Array.from({ length: n }, () => new Array(m).fill(0)); for (let i = 0; i < n; i++) for (let l = 0; l < k; l++) { const a = A[i][l]; if (a) for (let j = 0; j < m; j++) O[i][j] += a * B[l][j]; } return O; };
const tp = (A: Mat): Mat => A[0].map((_, j) => A.map((r) => r[j]));
const trAB = (A: Mat, B: Mat) => { let s = 0; for (let i = 0; i < A.length; i++) for (let j = 0; j < A[0].length; j++) s += A[i][j] * B[i][j]; return s; };
export type Robust = { kind: 'sb' | 'yb'; c: number; acov: Mat; traceUG: number };
/**
 * Delta: vech(Sigma) derivatives, rows = vech coordinates, columns = free parameters. Sig: model-implied covariance; S: sample covariance as vech (`s`) and
 * full; E: observed information (per observation, needed for Yuan-Bentler only).
 */
export function robustFor(kind: 'sb' | 'yb', o: { Delta: Mat; Sig: Mat; sHat: number[]; Gam: Mat; S: Mat; N: number; df: number; E?: Mat }): Robust {
  const { Delta, Sig, Gam, N, df } = o, V = weightNT(Sig), VD = mm(V, Delta), A = mm(tp(Delta), VD), Ai = inv(A), GVD = mm(Gam, VD), M = mm(tp(VD), GVD);
  if (kind === 'sb') {
    const traceUG = trAB(V, Gam) - trAB(M, Ai), acov = mm(mm(Ai, M), Ai).map((r) => r.map((v) => v / N));
    return { kind, c: traceUG / df, acov, traceUG };
  }
  const sigVec = vechPairs(Sig.length).map(([i, j]) => Sig[i][j]), diff = o.sHat.map((v, k) => v - sigVec[k]);
  const g = tp(VD).map((r) => r.reduce((s, v, k) => s + v * diff[k], 0)); // D'V (s - sigma)
  const B0 = M.map((r, a) => r.map((v, b) => v + g[a] * g[b])), E = o.E!, Ei = inv(E);
  const tr1 = trAB(weightNT(o.S), Gam), tr0 = trAB(B0, Ei), traceUG = tr1 - tr0;
  return { kind, c: traceUG / df, acov: mm(mm(Ei, B0), Ei).map((r) => r.map((v) => v / N)), traceUG };
}
/** Scaled chi-square and fit indices from the scaled statistics of the model and of the independence model (lavaan's "scaled" family). */
export function scaledIndices(chi2: number, c: number, df: number, chi2B: number, cB: number, dfB: number, N: number, ncp: (x: number, df: number, prob: number) => number, ncCdf: (x: number, df: number, l: number) => number) {
  const Ts = chi2 / c, Tb = chi2B / cB;
  const cfi = df > 0 ? 1 - Math.max(Ts - df, 0) / Math.max(Ts - df, Tb - dfB, 1e-300) : 1, tli = df > 0 ? (Tb / dfB - Ts / df) / (Tb / dfB - 1) : 1;
  // lavaan: the interval and close-fit p treat the UNscaled statistic as a chi-square with tr(U Gamma) = c df degrees of freedom
  let rmsea = 0, lo = 0, hi = 0, pClose = NaN; const d2 = c * df;
  if (df > 0) { rmsea = Math.sqrt(Math.max(Ts - df, 0) / (df * N)); lo = Math.sqrt(ncp(chi2, d2, 0.95) / (d2 * N)); hi = Math.sqrt(ncp(chi2, d2, 0.05) / (d2 * N)); pClose = 1 - ncCdf(chi2, d2, 0.0025 * N * d2); }
  return { chi2: Ts, cfi, tli, rmsea, rmseaLo: lo, rmseaHi: hi, pClose, chi2Base: Tb };
}
