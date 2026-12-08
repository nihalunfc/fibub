// One-way and two-way MANOVA for the everyday jobs people open SPSS (GLM Multivariate) or R manova() for.
// Plain TypeScript, no DOM. The model is the multivariate linear model Y = X B + E with sum-to-zero (effect) coding,
// so every term is tested "after all the others" (Type III, the SPSS default; for balanced data it equals the
// sequential tests of R). For each term the hypothesis matrix H and the error matrix E give the four classic
// statistics from the eigenvalues of E^-1 H, with the F approximations used by SAS, SPSS, R and statsmodels:
// Pillai (1955), Wilks (1932, Rao's F), Hotelling-Lawley (McKeon's F as in SAS) and Roy (1945, F upper bound).
// Box's M uses the chi-square approximation (Box 1949). Follow-up ANOVAs use the same H and E (diagonal entries).
import { fSf } from './stats.ts';
import { chi2Sf } from './hyptest.ts';
import { inv, logdet } from './path-analysis.ts';

type Mat = number[][];

export type Term = { name: string; cols: number[] };
export type Stat = { name: string; value: number; F: number; df1: number; df2: number; p: number; eta2: number };
export type UniRow = { dv: string; ssH: number; ssE: number; F: number; df1: number; df2: number; p: number; pAdj: number; eta2: number };
export type Canon = { eigen: number; corr: number; pct: number; chi2: number; df: number; p: number };
export type TermResult = {
  name: string; dfH: number; dfE: number; stats: Stat[]; uni: UniRow[]; canon: Canon[];
  /** Raw (unstandardised) discriminant coefficients, one row per function, scaled so the pooled within-cell variance of each score is 1. */
  rawCoef: Mat; stdCoef: Mat; structure: Mat; H: Mat;
};
export type CellInfo = { label: string; n: number; means: number[]; sds: number[] };
export type Fit = {
  n: number; p: number; dvNames: string[]; nameA: string; nameB: string | null;
  levelsA: string[]; levelsB: string[]; cells: CellInfo[];
  E: Mat; dfE: number; terms: TermResult[]; balanced: boolean;
  boxM: { M: number; chi2: number; df: number; p: number } | null; boxNote: string;
  levene: { dv: string; F: number; df1: number; df2: number; p: number }[];
  /** Per-term index of the cell each row belongs to (for plotting): groupOf[termIndex][row] = label. */
  groupOf: string[][];
  /** Canonical scores per term: scores[termIndex][row][function]. */
  scores: number[][][];
  shapiroNote: string;
};

// ---------- linear algebra ----------
const mul = (A: Mat, B: Mat): Mat => A.map((r) => B[0].map((_, j) => r.reduce((s, v, k) => s + v * B[k][j], 0)));
const tr = (A: Mat): Mat => A[0].map((_, j) => A.map((r) => r[j]));
function chol(A: Mat): Mat | null {
  const n = A.length, L = A.map((r) => r.map(() => 0));
  for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) {
    let s = A[i][j]; for (let k = 0; k < j; k++) s -= L[i][k] * L[j][k];
    if (i === j) { if (!(s > 1e-13 * (Math.abs(A[i][i]) + 1e-300))) return null; L[i][i] = Math.sqrt(s); } else L[i][j] = s / L[j][j];
  }
  return L;
}
/** Eigenvalues (descending) and eigenvectors (columns of V) of a symmetric matrix, by cyclic Jacobi rotations. */
export function eigSym(S: Mat): { values: number[]; vectors: Mat } {
  const n = S.length, A = S.map((r) => r.slice()), V = A.map((_, i) => A.map((__, j) => (i === j ? 1 : 0)));
  for (let sweep = 0; sweep < 100; sweep++) {
    let off = 0; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) off += A[i][j] ** 2;
    if (off < 1e-30) break;
    for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) {
      if (Math.abs(A[p][q]) < 1e-300) continue;
      const th = (A[q][q] - A[p][p]) / (2 * A[p][q]), t = Math.sign(th || 1) / (Math.abs(th) + Math.sqrt(th * th + 1)), c = 1 / Math.sqrt(t * t + 1), s = t * c;
      for (let k = 0; k < n; k++) { const a = A[k][p], b = A[k][q]; A[k][p] = c * a - s * b; A[k][q] = s * a + c * b; }
      for (let k = 0; k < n; k++) { const a = A[p][k], b = A[q][k]; A[p][k] = c * a - s * b; A[q][k] = s * a + c * b; }
      for (let k = 0; k < n; k++) { const a = V[k][p], b = V[k][q]; V[k][p] = c * a - s * b; V[k][q] = s * a + c * b; }
    }
  }
  const idx = A.map((_, i) => i).sort((a, b) => A[b][b] - A[a][a]);
  return { values: idx.map((i) => A[i][i]), vectors: V.map((r) => idx.map((i) => r[i])) };
}

// ---------- the four statistics ----------
/** Test statistics from the eigenvalues of E^-1 H. p = number of outcomes, q = hypothesis df, v = error df. */
export function multivariateStats(lam: number[], p: number, q: number, v: number): Stat[] {
  const L = lam.map((x) => Math.max(0, x)), s = Math.min(p, q), m = (Math.abs(p - q) - 1) / 2, nn = (v - p - 1) / 2;
  const out: Stat[] = [];
  // Pillai
  { const V = L.reduce((a, l) => a + l / (1 + l), 0), df1 = s * (2 * m + s + 1), df2 = s * (2 * nn + s + 1), F = ((2 * nn + s + 1) / (2 * m + s + 1)) * (V / (s - V));
    out.push({ name: 'Pillai’s trace', value: V, F, df1, df2, p: df2 > 0 && V < s ? fSf(F, df1, df2) : NaN, eta2: V / s }); }
  // Wilks (Rao)
  { const W = L.reduce((a, l) => a / (1 + l), 1), r = v - (p - q + 1) / 2, u = (p * q - 2) / 4, tt = p * p + q * q - 5 > 0 ? Math.sqrt((p * p * q * q - 4) / (p * p + q * q - 5)) : 1;
    const df1 = p * q, df2 = r * tt - 2 * u, W1 = Math.pow(W, 1 / tt), F = ((1 - W1) / W1) * (df2 / df1);
    out.push({ name: 'Wilks’ lambda', value: W, F, df1, df2, p: df2 > 0 ? fSf(F, df1, df2) : NaN, eta2: 1 - W1 }); }
  // Hotelling-Lawley (McKeon / SAS)
  { const T = L.reduce((a, l) => a + l, 0);
    const df1 = s * (2 * m + s + 1), df2 = 2 * (s * nn + 1), F = (df2 * T) / (s * s * (2 * m + s + 1));
    out.push({ name: 'Hotelling-Lawley trace', value: T, F, df1, df2, p: df2 > 0 ? fSf(F, df1, df2) : NaN, eta2: T / (T + s) }); }
  // Roy's greatest root (F is an upper bound)
  { const l1 = L[0] ?? 0, r = Math.max(p, q), df1 = r, df2 = v - r + q, F = (l1 * df2) / r;
    out.push({ name: 'Roy’s greatest root', value: l1, F, df1, df2, p: df2 > 0 ? fSf(F, df1, df2) : NaN, eta2: l1 / (1 + l1) }); }
  return out;
}

// ---------- design ----------
function levelsOf(x: string[]): string[] {
  const seen = new Set<string>(); const out: string[] = [];
  for (const v of x) if (!seen.has(v)) { seen.add(v); out.push(v); }
  const allNum = out.every((s) => s !== '' && Number.isFinite(Number(s)));
  return allNum ? out.sort((a, b) => Number(a) - Number(b)) : out.sort((a, b) => a.localeCompare(b));
}
const sumCode = (levels: string[], v: string): number[] => {
  const k = levels.length, i = levels.indexOf(v);
  return Array.from({ length: k - 1 }, (_, j) => (i === k - 1 ? -1 : i === j ? 1 : 0));
};

export type Input = { y: number[][]; dvNames: string[]; a: string[]; b?: string[]; nameA?: string; nameB?: string };

export function manova(inp: Input): Fit {
  const n = inp.y.length, p = inp.dvNames.length, nameA = inp.nameA ?? 'Factor A', nameB = inp.b ? inp.nameB ?? 'Factor B' : null;
  if (p < 2) throw new Error('MANOVA needs at least two outcome (dependent) columns. For one outcome use a one-way or two-way ANOVA.');
  if (n < 4) throw new Error('Need at least 4 rows of data.');
  const levelsA = levelsOf(inp.a), levelsB = inp.b ? levelsOf(inp.b) : [];
  if (levelsA.length < 2) throw new Error(`The factor ${nameA} has only one level. Pick a column with at least two different values.`);
  if (inp.b && levelsB.length < 2) throw new Error(`The factor ${nameB} has only one level. Pick a column with at least two different values, or choose "none".`);
  if (levelsA.length > 12 || levelsB.length > 12) throw new Error('A factor with more than 12 levels is probably a number or an ID, not a group. Pick a different column.');
  // cells
  const cellOf = inp.a.map((a, i) => (inp.b ? `${a} × ${inp.b[i]}` : a));
  const cellLabels = inp.b ? levelsA.flatMap((a) => levelsB.map((b) => `${a} × ${b}`)) : levelsA;
  const counts = new Map<string, number>(); cellOf.forEach((c) => counts.set(c, (counts.get(c) ?? 0) + 1));
  const empty = cellLabels.filter((c) => !counts.get(c));
  if (empty.length) throw new Error(`No rows for the combination ${empty[0]}. Every combination of the two factors needs at least one subject.`);
  // design matrix and terms
  const X: Mat = [], terms: Term[] = [];
  const ka = levelsA.length - 1, kb = levelsB.length - 1;
  for (let i = 0; i < n; i++) {
    const ra = sumCode(levelsA, inp.a[i]), rb = inp.b ? sumCode(levelsB, inp.b[i]) : [];
    const rab = inp.b ? ra.flatMap((x) => rb.map((z) => x * z)) : [];
    X.push([1, ...ra, ...rb, ...rab]);
  }
  terms.push({ name: nameA, cols: Array.from({ length: ka }, (_, j) => 1 + j) });
  if (inp.b) {
    terms.push({ name: nameB!, cols: Array.from({ length: kb }, (_, j) => 1 + ka + j) });
    terms.push({ name: `${nameA} × ${nameB}`, cols: Array.from({ length: ka * kb }, (_, j) => 1 + ka + kb + j) });
  }
  const q = X[0].length, dfE = n - q;
  if (dfE < p + 1) throw new Error(`Not enough rows: after the model uses ${q} degrees of freedom only ${dfE} are left for ${p} outcomes. Need at least ${q + p + 1} rows.`);
  const XtX = mul(tr(X), X); let XtXi: Mat;
  try { XtXi = inv(XtX); } catch { throw new Error('The design is rank deficient (some factor combinations are missing). Use the two factors only if every combination has data.'); }
  const Bhat = mul(XtXi, mul(tr(X), inp.y));
  const resid = inp.y.map((row, i) => row.map((v, j) => v - X[i].reduce((s, x, k) => s + x * Bhat[k][j], 0)));
  const E: Mat = Array.from({ length: p }, (_, a) => Array.from({ length: p }, (_, b) => resid.reduce((s, r) => s + r[a] * r[b], 0)));
  const LE = chol(E);
  if (!LE) throw new Error('The error covariance matrix is singular: two outcome columns are exactly related (or one is constant inside every group). Remove one of them.');
  const Linv = inv(LE);
  const grand = inp.dvNames.map((_, j) => inp.y.reduce((s, r) => s + r[j], 0) / n);
  const termRes: TermResult[] = []; const groupOf: string[][] = [], scores: number[][][] = [];
  for (const t of terms) {
    const J = t.cols, dfH = J.length;
    const Bj = J.map((c) => Bhat[c]), Vj = inv(J.map((a) => J.map((b) => XtXi[a][b])));
    const H = mul(tr(Bj), mul(Vj, Bj));
    const M = mul(Linv, mul(H, tr(Linv))), eg = eigSym(M.map((r, i) => r.map((v, j) => (v + M[j][i]) / 2)));
    const lam = eg.values.map((x) => Math.max(0, x)), nf = Math.min(p, dfH);
    const stats = multivariateStats(lam.slice(0, nf), p, dfH, dfE);
    // univariate follow-ups
    const uni: UniRow[] = inp.dvNames.map((dv, j) => { const ssH = H[j][j], ssE = E[j][j], F = (ssH / dfH) / (ssE / dfE); return { dv, ssH, ssE, F, df1: dfH, df2: dfE, p: fSf(F, dfH, dfE), pAdj: NaN, eta2: ssH / (ssH + ssE) }; });
    const order = uni.map((_, i) => i).sort((a, b) => uni[a].p - uni[b].p); let run = 0;
    order.forEach((i, rank) => { run = Math.max(run, Math.min(1, uni[i].p * (p - rank))); uni[i].pAdj = run; });
    // discriminant functions: v = L^-T u, scaled so v' (E/dfE) v = 1
    const sdE = E.map((_, i) => Math.sqrt(E[i][i] / dfE));
    const rawCoef: Mat = [], stdCoef: Mat = [], structure: Mat = [], canon: Canon[] = [];
    for (let k = 0; k < nf; k++) {
      const u = eg.vectors.map((r) => r[k]);
      let v = Array.from({ length: p }, (_, i) => Math.sqrt(dfE) * u.reduce((s, uu, j) => s + Linv[j][i] * uu, 0));
      const Ev = E.map((r) => r.reduce((s, e, j) => s + e * v[j], 0));
      const st = v.map((_, j) => Ev[j] / (Math.sqrt(E[j][j]) * Math.sqrt(dfE)));
      const big = st.reduce((bi, x, i) => (Math.abs(x) > Math.abs(st[bi]) ? i : bi), 0);
      if (st[big] < 0) v = v.map((x) => -x);
      rawCoef.push(v); stdCoef.push(v.map((x, j) => x * sdE[j])); structure.push(st.map((x) => (st[big] < 0 ? -x : x)));
      const rest = lam.slice(k, nf), prod = rest.reduce((a, l) => a * (1 + l), 1), chi2 = (dfE - (p + dfH + 1) / 2) * Math.log(prod), df = (p - k) * (dfH - k);
      canon.push({ eigen: lam[k], corr: Math.sqrt(lam[k] / (1 + lam[k])), pct: 0, chi2, df, p: chi2Sf(chi2, df) });
    }
    const tot = canon.reduce((s, c) => s + c.eigen, 0); canon.forEach((c) => (c.pct = tot > 0 ? (100 * c.eigen) / tot : 0));
    termRes.push({ name: t.name, dfH, dfE, stats, uni, canon, rawCoef, stdCoef, structure, H });
    const g = inp.y.map((_, i) => (t.name === nameA ? inp.a[i] : t.name === nameB ? inp.b![i] : cellOf[i]));
    groupOf.push(g);
    scores.push(inp.y.map((r) => rawCoef.map((v) => r.reduce((s, x, j) => s + (x - grand[j]) * v[j], 0))));
  }
  // cells
  const cells: CellInfo[] = cellLabels.map((label) => {
    const rows = inp.y.filter((_, i) => cellOf[i] === label), nn = rows.length;
    const means = inp.dvNames.map((_, j) => rows.reduce((s, r) => s + r[j], 0) / nn);
    const sds = inp.dvNames.map((_, j) => (nn > 1 ? Math.sqrt(rows.reduce((s, r) => s + (r[j] - means[j]) ** 2, 0) / (nn - 1)) : NaN));
    return { label, n: nn, means, sds };
  });
  // Box's M and Levene (mean-centred, as SPSS; Brown-Forsythe median version is the scipy default)
  let boxM: Fit['boxM'] = null, boxNote = '';
  const g = cells.length;
  if (g < 2) boxNote = 'Box’s M needs at least two groups.';
  else if (cells.some((c) => c.n <= p)) boxNote = `Box’s M needs every group to have more rows than outcomes (${p}); the smallest group has ${Math.min(...cells.map((c) => c.n))}.`;
  else {
    const Ss = cells.map((c) => { const rows = inp.y.filter((_, i) => cellOf[i] === c.label); return Array.from({ length: p }, (_, a) => Array.from({ length: p }, (_, b) => rows.reduce((s, r) => s + (r[a] - c.means[a]) * (r[b] - c.means[b]), 0) / (c.n - 1))); });
    const dfs = cells.map((c) => c.n - 1), N = dfs.reduce((s, x) => s + x, 0);
    const Sp: Mat = Array.from({ length: p }, (_, a) => Array.from({ length: p }, (_, b) => Ss.reduce((s, S, i) => s + dfs[i] * S[a][b], 0) / N));
    const ldp = logdet(Sp), lds = Ss.map((S) => logdet(S));
    if (!Number.isFinite(ldp) || lds.some((x) => !Number.isFinite(x))) boxNote = 'Box’s M could not be computed because a group covariance matrix is singular.';
    else {
      const M = N * ldp - dfs.reduce((s, d, i) => s + d * lds[i], 0);
      const c1 = (dfs.reduce((s, d) => s + 1 / d, 0) - 1 / N) * (2 * p * p + 3 * p - 1) / (6 * (p + 1) * (g - 1));
      const chi2 = M * (1 - c1), df = (p * (p + 1) * (g - 1)) / 2; boxM = { M, chi2, df, p: chi2Sf(chi2, df) };
    }
  }
  const lev = inp.dvNames.map((dv, j) => {
    const z = cells.map((c) => inp.y.filter((_, i) => cellOf[i] === c.label).map((r) => Math.abs(r[j] - c.means[j])));
    const k = z.length, N = z.reduce((s, a) => s + a.length, 0), gm = z.flat().reduce((s, x) => s + x, 0) / N;
    const ssb = z.reduce((s, a) => { const m = a.reduce((x, y) => x + y, 0) / a.length; return s + a.length * (m - gm) ** 2; }, 0);
    const ssw = z.reduce((s, a) => { const m = a.reduce((x, y) => x + y, 0) / a.length; return s + a.reduce((u, x) => u + (x - m) ** 2, 0); }, 0);
    const F = ssw > 0 ? (ssb / (k - 1)) / (ssw / (N - k)) : NaN;
    return { dv, F, df1: k - 1, df2: N - k, p: Number.isFinite(F) ? fSf(F, k - 1, N - k) : NaN };
  });
  const sizes = cells.map((c) => c.n);
  return { n, p, dvNames: inp.dvNames, nameA, nameB, levelsA, levelsB, cells, E, dfE, terms: termRes, balanced: Math.min(...sizes) === Math.max(...sizes), boxM, boxNote, levene: lev, groupOf, scores, shapiroNote: '' };
}

/** Pooled within-group correlations of the outcomes (from E), for the "are my outcomes related?" check. */
export function withinCorrelations(f: Fit): Mat { return f.E.map((r, i) => r.map((v, j) => v / Math.sqrt(f.E[i][i] * f.E[j][j]))); }

/** 95 % confidence ellipse (as a closed polyline) of a bivariate normal mean cloud: used for the group clouds on the scores plot. */
export function ellipse(xs: number[], ys: number[], k = 2.4477): [number, number][] {
  const n = xs.length; if (n < 3) return [];
  const mx = xs.reduce((s, x) => s + x, 0) / n, my = ys.reduce((s, x) => s + x, 0) / n;
  const sxx = xs.reduce((s, x) => s + (x - mx) ** 2, 0) / (n - 1), syy = ys.reduce((s, x) => s + (x - my) ** 2, 0) / (n - 1), sxy = xs.reduce((s, x, i) => s + (x - mx) * (ys[i] - my), 0) / (n - 1);
  const e = eigSym([[sxx, sxy], [sxy, syy]]); if (e.values[1] < 0) return [];
  const pts: [number, number][] = [];
  for (let i = 0; i <= 60; i++) { const a = (2 * Math.PI * i) / 60, u = k * Math.sqrt(e.values[0]) * Math.cos(a), w = k * Math.sqrt(Math.max(0, e.values[1])) * Math.sin(a); pts.push([mx + u * e.vectors[0][0] + w * e.vectors[0][1], my + u * e.vectors[1][0] + w * e.vectors[1][1]]); }
  return pts;
}

/** Made-up example: 60 pupils, three teaching methods, two school types, three test scores. */
export const EXAMPLE = `method,school,maths,reading,science
Lecture,Urban,64.2,65.8,69.5
Lecture,Urban,60.9,56.3,57.6
Lecture,Urban,67.4,60.1,67.3
Lecture,Urban,52.9,62.5,57.6
Lecture,Urban,68.1,59.9,62.0
Lecture,Urban,66.8,64.2,63.2
Lecture,Urban,63.1,62.0,58.0
Lecture,Urban,54.9,57.4,54.6
Lecture,Urban,52.5,50.5,53.1
Lecture,Urban,56.8,48.8,57.1
Lecture,Rural,65.4,57.9,55.8
Lecture,Rural,62.3,61.5,57.4
Lecture,Rural,63.3,63.4,58.7
Lecture,Rural,55.1,56.8,56.1
Lecture,Rural,66.6,53.2,55.8
Lecture,Rural,55.0,46.5,53.4
Lecture,Rural,63.2,54.6,64.6
Lecture,Rural,64.9,62.0,62.1
Lecture,Rural,65.7,52.6,61.5
Lecture,Rural,63.6,49.6,58.7
Online,Urban,66.5,64.3,60.9
Online,Urban,67.9,62.7,59.0
Online,Urban,71.6,61.9,67.1
Online,Urban,64.9,65.2,65.5
Online,Urban,66.9,63.7,69.3
Online,Urban,78.7,57.4,71.1
Online,Urban,70.8,61.6,59.4
Online,Urban,75.5,57.7,68.3
Online,Urban,75.8,56.1,63.8
Online,Urban,60.1,59.2,66.7
Online,Rural,76.1,54.9,59.5
Online,Rural,68.2,68.5,63.8
Online,Rural,59.5,58.7,56.0
Online,Rural,62.8,54.9,58.5
Online,Rural,65.8,59.3,57.7
Online,Rural,56.3,53.6,59.6
Online,Rural,62.9,51.4,62.5
Online,Rural,67.2,70.7,62.0
Online,Rural,61.2,50.7,61.6
Online,Rural,79.4,60.9,61.7
Project,Urban,76.6,62.3,68.6
Project,Urban,70.9,65.1,73.5
Project,Urban,73.1,69.6,67.9
Project,Urban,75.0,55.2,60.7
Project,Urban,77.8,63.9,73.6
Project,Urban,76.3,72.8,75.9
Project,Urban,79.1,66.8,68.5
Project,Urban,68.6,60.9,60.8
Project,Urban,69.7,63.3,68.5
Project,Urban,71.0,54.7,65.7
Project,Rural,70.4,68.9,68.6
Project,Rural,65.1,57.9,71.2
Project,Rural,73.5,73.8,78.5
Project,Rural,64.1,63.0,64.2
Project,Rural,72.4,67.0,67.2
Project,Rural,70.0,56.0,62.2
Project,Rural,64.5,61.9,59.6
Project,Rural,72.7,68.5,68.2
Project,Rural,70.9,64.2,62.8
Project,Rural,68.0,60.2,64.9
`;
