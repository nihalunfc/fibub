// Polychoric (and tetrachoric) correlations with their asymptotic covariance, for ordinal factor analysis (WLSMV / DWLS, as lavaan with ordered = ...).
// Plain TypeScript, no DOM. Thresholds come from the marginal proportions, each correlation is the maximum-likelihood value for its pair given
// those thresholds (Olsson 1979), and the asymptotic covariance of the correlations follows from the influence function of each estimate,
// which includes the effect of estimating the thresholds (Muthen 1984; Joreskog 1994).
import { gaussLegendre } from './hyptest.ts';
import { normCdf, normPpf } from './distributions.ts';
type Mat = number[][];
const SQ2PI = Math.sqrt(2 * Math.PI), phi = (x: number) => (Number.isFinite(x) ? Math.exp(-0.5 * x * x) / SQ2PI : 0);
const Phi1 = (x: number) => (x === Infinity ? 1 : x === -Infinity ? 0 : normCdf(x));
/** Bivariate normal density with correlation r. */
const phi2 = (h: number, k: number, r: number) => (Number.isFinite(h) && Number.isFinite(k) ? Math.exp(-(h * h - 2 * r * h * k + k * k) / (2 * (1 - r * r))) / (2 * Math.PI * Math.sqrt(1 - r * r)) : 0);
/** P(X <= h, Y <= k): Phi(h) Phi(k) + integral from 0 to rho of the bivariate density (Plackett's identity). */
export function bvn(h: number, k: number, rho: number): number {
  if (h === -Infinity || k === -Infinity) return 0;
  if (h === Infinity) return Phi1(k);
  if (k === Infinity) return Phi1(h);
  return Phi1(h) * Phi1(k) + (rho === 0 ? 0 : gaussLegendre((r) => phi2(h, k, r), 0, rho, 6));
}
export type Ord = { names: string[]; K: number[]; values: number[][]; x: number[][]; n: number; tau: number[][] };
/** Recodes each column to 0..K-1 (sorted distinct values) and takes thresholds from the cumulative proportions. */
export function prepareOrdinal(names: string[], cols: number[][], maxCats = 12): Ord {
  const n = cols[0].length, values: number[][] = [], x: number[][] = [], K: number[] = [], tau: number[][] = [];
  cols.forEach((c, j) => {
    const v = [...new Set(c)].sort((a, b) => a - b);
    if (v.length < 2) throw new Error(`${names[j]} has only one value, so it cannot be an ordinal indicator. Drop it from the model.`);
    if (v.length > maxCats) throw new Error(`${names[j]} has ${v.length} different values. Ordinal estimation is meant for items with a few categories (up to ${maxCats}, such as a 1 to 5 scale); for a measured quantity use maximum likelihood.`);
    values.push(v); K.push(v.length); const idx = new Map(v.map((a, i) => [a, i])); x.push(c.map((a) => idx.get(a)!));
    const cnt = new Array(v.length).fill(0); x[j].forEach((a) => cnt[a]++);
    let cum = 0; tau.push(cnt.slice(0, -1).map((q) => normPpf((cum += q) / n)));
  });
  return { names, K, values, x, n, tau };
}
const lim = (t: number[], a: number) => [a === 0 ? -Infinity : t[a - 1], a === t.length ? Infinity : t[a]];
/** Cell probabilities and the derivatives that matter, for the pair of variables with thresholds ti, tj and correlation rho. */
function cells(ti: number[], tj: number[], rho: number, wantD: boolean) {
  const Ki = ti.length + 1, Kj = tj.length + 1, s = Math.sqrt(1 - rho * rho);
  const F = Array.from({ length: Ki + 1 }, (_, a) => Array.from({ length: Kj + 1 }, (_, b) => bvn(a === 0 ? -Infinity : a === Ki ? Infinity : ti[a - 1], b === 0 ? -Infinity : b === Kj ? Infinity : tj[b - 1], rho)));
  const pi = Array.from({ length: Ki }, (_, a) => Array.from({ length: Kj }, (_, b) => F[a + 1][b + 1] - F[a][b + 1] - F[a + 1][b] + F[a][b]));
  if (!wantD) return { pi };
  const G = Array.from({ length: Ki + 1 }, (_, a) => Array.from({ length: Kj + 1 }, (_, b) => phi2(a === 0 || a === Ki ? NaN : ti[a - 1], b === 0 || b === Kj ? NaN : tj[b - 1], rho)));
  const dr = Array.from({ length: Ki }, (_, a) => Array.from({ length: Kj }, (_, b) => G[a + 1][b + 1] - G[a][b + 1] - G[a + 1][b] + G[a][b]));
  // derivative of the lower-left probability P(X <= h, Y <= k) with respect to h: phi(h) Phi((k - rho h) / s); wrt k symmetric
  const dh = (h: number, k: number) => (Number.isFinite(h) ? phi(h) * Phi1(k === Infinity ? Infinity : k === -Infinity ? -Infinity : (k - rho * h) / s) : 0);
  const dk = (h: number, k: number) => (Number.isFinite(k) ? phi(k) * Phi1(h === Infinity ? Infinity : h === -Infinity ? -Infinity : (h - rho * k) / s) : 0);
  const cut = (t: number[], a: number) => (a === 0 ? -Infinity : a === t.length + 1 ? Infinity : t[a - 1]);
  // d pi_ab / d ti[m]: ti[m] is the upper edge of category m and the lower edge of category m + 1
  const dti = Array.from({ length: Ki - 1 }, (_, m) => Array.from({ length: Ki }, (_, a) => Array.from({ length: Kj }, (_, b) => {
    if (a !== m && a !== m + 1) return 0;
    const h = ti[m], v = dh(h, cut(tj, b + 1)) - dh(h, cut(tj, b));
    return a === m ? v : -v;
  })));
  const dtj = Array.from({ length: Kj - 1 }, (_, m) => Array.from({ length: Ki }, (_, a) => Array.from({ length: Kj }, (_, b) => {
    if (b !== m && b !== m + 1) return 0;
    const k = tj[m], v = dk(cut(ti, a + 1), k) - dk(cut(ti, a), k);
    return b === m ? v : -v;
  })));
  return { pi, dr, dti, dtj };
}
/** Maximum-likelihood correlation of two ordinal variables given their thresholds (bisection on the score). */
export function polychoric(tab: number[][], ti: number[], tj: number[]): { rho: number; boundary: boolean } {
  const score = (r: number) => { const c = cells(ti, tj, r, true); let s = 0; for (let a = 0; a < tab.length; a++) for (let b = 0; b < tab[0].length; b++) if (tab[a][b] > 0) s += (tab[a][b] * c.dr![a][b]) / Math.max(c.pi[a][b], 1e-300); return s; };
  let lo = -0.995, hi = 0.995; if (score(lo) < 0) return { rho: lo, boundary: true }; if (score(hi) > 0) return { rho: hi, boundary: true };
  for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (score(m) > 0) lo = m; else hi = m; if (hi - lo < 1e-12) break; }
  return { rho: (lo + hi) / 2, boundary: false };
}
export type PolyAll = { R: Mat; Gam: Mat; pairs: [number, number][]; rho: number[]; warnings: string[] };
function invSmall(A: Mat): Mat { const n = A.length, M = A.map((r, i) => [...r, ...Array.from({ length: n }, (_, j) => (i === j ? 1 : 0))]); for (let c = 0; c < n; c++) { let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r; [M[c], M[p]] = [M[p], M[c]]; const d = M[c][c]; for (let j = 0; j < 2 * n; j++) M[c][j] /= d; for (let r = 0; r < n; r++) if (r !== c) { const f = M[r][c]; for (let j = 0; j < 2 * n; j++) M[r][j] -= f * M[c][j]; } } return M.map((r) => r.slice(n)); }
/** All pairwise polychoric correlations (pairs i > j, row by row) and Gamma, the asymptotic covariance of sqrt(N) (r - rho): N times the sandwich covariance of the estimates. */
export function polychoricAll(o: Ord): PolyAll {
  const p = o.K.length, n = o.n, pairs: [number, number][] = [], warnings: string[] = [];
  for (let i = 1; i < p; i++) for (let j = 0; j < i; j++) pairs.push([i, j]);
  const R: Mat = Array.from({ length: p }, (_, i) => Array.from({ length: p }, (_, j) => (i === j ? 1 : 0)));
  // univariate threshold scores s_m = (phi(tau_m) / pi_a) ([a == m] - [a == m + 1]); the influence of the threshold estimates is A^-1 s with A the outer-product matrix
  const psiT = o.tau.map((t, v) => {
    const sc = t.map((tm, m) => o.x[v].map((a) => { const up = a === t.length ? 1 : normCdf(t[a]), lo = a === 0 ? 0 : normCdf(t[a - 1]), pi = up - lo; return (a === m ? phi(tm) / pi : a === m + 1 ? -phi(tm) / pi : 0); }));
    const A = t.map((_, m) => t.map((__, l) => sc[m].reduce((s, x, k) => s + x * sc[l][k], 0))), Ai = invSmall(A);
    return t.map((_, m) => o.x[v].map((__, k) => t.reduce((s, ___, l) => s + Ai[m][l] * sc[l][k], 0)));
  });
  const psi: number[][] = [], rho: number[] = [];
  for (const [i, j] of pairs) {
    const tab = Array.from({ length: o.K[i] }, () => new Array(o.K[j]).fill(0)); for (let c = 0; c < n; c++) tab[o.x[i][c]][o.x[j][c]]++;
    const { rho: r, boundary } = polychoric(tab, o.tau[i], o.tau[j]);
    if (boundary) warnings.push(`${o.names[i]} and ${o.names[j]}: the polychoric correlation is at its limit (${r > 0 ? '+' : '-'}1), so the estimates for this pair are unreliable.`);
    if (tab.flat().some((c) => c === 0) && n < 5 * tab.flat().length) warnings.push(`${o.names[i]} and ${o.names[j]}: many empty cells in the cross-table (sparse data), so the correlation is imprecise.`);
    rho.push(r); R[i][j] = R[j][i] = r;
    const c = cells(o.tau[i], o.tau[j], r, true), pcell = (a: number, b: number) => Math.max(c.pi[a][b], 1e-300);
    // outer-product versions of the information blocks (the pair's scores for rho and for its two sets of thresholds)
    let Irr = 0; const Iri = new Array(c.dti!.length).fill(0), Irj = new Array(c.dtj!.length).fill(0);
    for (let k = 0; k < n; k++) {
      const a = o.x[i][k], b = o.x[j][k], sr = c.dr![a][b] / pcell(a, b); Irr += sr * sr;
      for (let m = 0; m < Iri.length; m++) Iri[m] += sr * (c.dti![m][a][b] / pcell(a, b));
      for (let m = 0; m < Irj.length; m++) Irj[m] += sr * (c.dtj![m][a][b] / pcell(a, b));
    }
    const ps = new Array(n);
    for (let k = 0; k < n; k++) {
      const a = o.x[i][k], b = o.x[j][k]; let v = c.dr![a][b] / pcell(a, b);
      for (let m = 0; m < Iri.length; m++) v -= Iri[m] * psiT[i][m][k];
      for (let m = 0; m < Irj.length; m++) v -= Irj[m] * psiT[j][m][k];
      ps[k] = v / Irr;
    }
    psi.push(ps);
  }
  const m = pairs.length, Gam: Mat = Array.from({ length: m }, () => new Array(m).fill(0));
  for (let a = 0; a < m; a++) for (let b = a; b < m; b++) { let s = 0; for (let k = 0; k < n; k++) s += psi[a][k] * psi[b][k]; Gam[a][b] = Gam[b][a] = s * n; } // N times the covariance of the estimates
  return { R, Gam, pairs, rho, warnings };
}
