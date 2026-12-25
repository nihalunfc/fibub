// Analytic Hierarchy Process (Saaty): priority weights from a pairwise comparison matrix, the consistency ratio, three weight
// recipes side by side, a one-judgement sensitivity sweep and hierarchy aggregation. Plain TypeScript, no DOM.

/** Saaty's random index RI(n), n = 1..15 (index 0 unused). Saaty's original table as reproduced in textbooks; other authors
 *  (Golden-Wang, Alonso-Lamata) published slightly different values from their own simulations. */
export const RI_SAATY = [NaN, 0, 0, 0.58, 0.9, 1.12, 1.24, 1.32, 1.41, 1.45, 1.49, 1.51, 1.48, 1.56, 1.57, 1.59];
export const randomIndex = (n: number) => (n >= 1 && n < RI_SAATY.length ? RI_SAATY[n] : NaN);
export const MAX_N = 15;

export type Mat = number[][];

// ---------- reading a matrix ----------
/** One number: 3, 0.25, 1/3, 1e-2. NaN when it is not a number. */
export function parseNum(tok: string): number {
  const t = tok.trim().replace(/^\+/, '');
  if (!t) return NaN;
  const frac = t.match(/^([0-9.eE+-]+)\s*\/\s*([0-9.eE+-]+)$/);
  if (frac) { const a = Number(frac[1]), b = Number(frac[2]); return b === 0 ? NaN : a / b; }
  if (!/^[0-9.eE+-]+$/.test(t)) return NaN;
  return Number(t);
}
export type Parsed = { A: Mat; names: string[]; named: boolean; error?: string };
/** Split a pasted matrix. Separators: tab, comma, semicolon or spaces; fractions like 1/3 are fine; an optional header row
 *  and an optional first column of names are detected. */
export function parseMatrix(text: string): Parsed {
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter((l) => l.length);
  const fail = (error: string): Parsed => ({ A: [], names: [], named: false, error });
  if (!lines.length) return fail('Paste a square matrix, one row per line.');
  const split = (l: string) => {
    const sep = l.includes('\t') ? /\t/ : l.includes(';') ? /;/ : l.includes(',') ? /,/ : /\s+/;
    return l.split(sep).map((s) => s.trim());
  };
  let rows = lines.map(split);
  let colNames: string[] | null = null;
  if (rows.length > 1 && rows[0].every((t) => t === '' || Number.isNaN(parseNum(t)))) { colNames = rows[0].filter((t) => t !== ''); rows = rows.slice(1); }
  const names: string[] = []; let named = false;
  const A: Mat = [];
  for (let r = 0; r < rows.length; r++) {
    let row = rows[r];
    if (row.length && row[0] !== '' && Number.isNaN(parseNum(row[0]))) { names.push(row[0]); named = true; row = row.slice(1); } else names.push('');
    const vals = row.map(parseNum);
    const bad = vals.findIndex((v) => Number.isNaN(v));
    if (bad >= 0) return fail(`Row ${r + 1}, entry ${bad + 1} ("${row[bad]}") is not a number. Use digits or fractions such as 1/3.`);
    A.push(vals);
  }
  const n = A.length;
  if (n < 2) return fail('A comparison matrix needs at least 2 rows.');
  if (n > MAX_N) return fail(`This tool takes up to ${MAX_N} items; the paste has ${n} rows.`);
  for (let r = 0; r < n; r++) if (A[r].length !== n) return fail(`The matrix must be square: ${n} rows, but row ${r + 1} has ${A[r].length} entries.`);
  let nm = names.map((s, i) => s || String.fromCharCode(65 + i));
  if (!named && colNames && colNames.length === n) nm = colNames;
  return { A, names: nm, named: named || (!!colNames && colNames.length === n) };
}

export type Issues = { nonPositive: [number, number][]; badDiagonal: number[]; maxReciprocalError: number; worst: [number, number] | null };
/** What is wrong with a matrix as typed: entries that are not positive, a diagonal that is not 1, and how far a_ij * a_ji is from 1. */
export function inspect(A: Mat): Issues {
  const n = A.length, nonPositive: [number, number][] = [], badDiagonal: number[] = [];
  let maxReciprocalError = 0, worst: [number, number] | null = null;
  for (let i = 0; i < n; i++) {
    if (Math.abs(A[i][i] - 1) > 1e-12) badDiagonal.push(i);
    for (let j = 0; j < n; j++) {
      if (!(A[i][j] > 0) || !Number.isFinite(A[i][j])) nonPositive.push([i, j]);
      else if (j > i && A[j][i] > 0) { const e = Math.abs(A[i][j] * A[j][i] - 1); if (e > maxReciprocalError) { maxReciprocalError = e; worst = [i, j]; } }
    }
  }
  return { nonPositive, badDiagonal, maxReciprocalError, worst };
}
/** Set the diagonal to 1. */
export const fixDiagonal = (A: Mat): Mat => A.map((r, i) => r.map((v, j) => (i === j ? 1 : v)));
/** Keep the upper triangle and fill the lower one with reciprocals (this is a change, so the tool says so). */
export const fromUpper = (A: Mat): Mat => A.map((r, i) => r.map((v, j) => (i === j ? 1 : j > i ? v : 1 / A[j][i])));
/** A consistent matrix a_ij = w_i / w_j. */
export const consistentMatrix = (w: number[]): Mat => w.map((a) => w.map((b) => a / b));

// ---------- weights ----------
const sum = (v: number[]) => v.reduce((a, b) => a + b, 0);
const normalise = (v: number[]) => { const s = sum(v); return v.map((x) => x / s); };

export type Eigen = { lambda: number; w: number[]; iterations: number; converged: boolean; change: number };
/** Principal eigenvalue and eigenvector (sum 1) of a positive matrix by the power method. Perron-Frobenius says the iteration
 *  converges for a positive matrix; it stops when the normalised vector moves by less than tol, or after maxIter steps. */
export function principal(A: Mat, tol = 1e-12, maxIter = 100000): Eigen {
  const n = A.length;
  let w = new Array(n).fill(1 / n), change = Infinity, it = 0;
  while (it < maxIter && change >= tol) {
    const nw = normalise(A.map((r) => sum(r.map((a, j) => a * w[j]))));
    change = Math.max(...nw.map((x, i) => Math.abs(x - w[i])));
    w = nw; it++;
  }
  // with sum(w) = 1 and A w = lambda w, summing the rows gives lambda = sum(A w)
  const lambda = sum(A.map((r) => sum(r.map((a, j) => a * w[j]))));
  return { lambda, w, iterations: it, converged: change < tol, change };
}
/** Row geometric means, normalised (the logarithmic least squares weights). */
export const geometricMean = (A: Mat): number[] => normalise(A.map((r) => Math.exp(sum(r.map((a) => Math.log(a))) / r.length)));
/** Mean of the columns after each column is normalised to sum 1 (the "additive normalisation" shortcut). */
export function columnAverage(A: Mat): number[] {
  const n = A.length, cs = Array.from({ length: n }, (_, j) => sum(A.map((r) => r[j])));
  return A.map((r) => sum(r.map((a, j) => a / cs[j])) / n);
}

/** Rank of each item, 1 = highest weight; weights within `tie` of each other share a rank. */
export function ranks(w: number[], tie = 1e-9): number[] {
  return w.map((x) => 1 + w.filter((y) => y > x + tie).length);
}
export const topIndex = (w: number[]) => w.reduce((b, x, i) => (x > w[b] ? i : b), 0);

export type Consistency = { n: number; lambda: number; ci: number; ri: number; cr: number; ok: boolean };
export function consistency(lambda: number, n: number): Consistency {
  const ci = n > 1 ? (lambda - n) / (n - 1) : 0, ri = randomIndex(n);
  // for n = 1 or 2 RI is 0: every 2x2 reciprocal matrix is consistent, so the ratio is 0 by convention
  const cr = ri > 0 ? ci / ri : 0;
  return { n, lambda, ci, ri, cr, ok: cr <= 0.1 + 1e-12 };
}

export type Analysis = {
  n: number; eig: Eigen; cons: Consistency;
  eigenvector: number[]; geometric: number[]; columns: number[];
  ranksEig: number[]; ranksGeo: number[]; ranksCol: number[];
  maxDiff: { eigGeo: number; eigCol: number; geoCol: number; all: number };
  rankingsDiffer: boolean;
};
export function analyse(A: Mat): Analysis {
  const n = A.length, eig = principal(A), geometric = geometricMean(A), columns = columnAverage(A);
  const ranksEig = ranks(eig.w), ranksGeo = ranks(geometric), ranksCol = ranks(columns);
  const d = (a: number[], b: number[]) => Math.max(...a.map((x, i) => Math.abs(x - b[i])));
  const eigGeo = d(eig.w, geometric), eigCol = d(eig.w, columns), geoCol = d(geometric, columns);
  const same = (a: number[], b: number[]) => a.every((x, i) => x === b[i]);
  return { n, eig, cons: consistency(eig.lambda, n), eigenvector: eig.w, geometric, columns, ranksEig, ranksGeo, ranksCol,
    maxDiff: { eigGeo, eigCol, geoCol, all: Math.max(eigGeo, eigCol, geoCol) }, rankingsDiffer: !(same(ranksEig, ranksGeo) && same(ranksEig, ranksCol)) };
}

// ---------- sensitivity to one judgement ----------
/** The matrix with a_ij = v and a_ji = 1/v. */
export function withJudgement(A: Mat, i: number, j: number, v: number): Mat {
  return A.map((r, a) => r.map((x, b) => (a === i && b === j ? v : a === j && b === i ? 1 / v : x)));
}
export const SAATY_SCALE = [1 / 9, 1 / 8, 1 / 7, 1 / 6, 1 / 5, 1 / 4, 1 / 3, 1 / 2, 1, 2, 3, 4, 5, 6, 7, 8, 9];
export type SweepPoint = { v: number; w: number[]; cr: number; top: number };
export type Sweep = { i: number; j: number; current: number; points: SweepPoint[]; flips: { v: number; from: number; to: number }[]; threshold: { v: number; from: number; to: number; ratio: number } | null; topNow: number };
const at = (A: Mat, i: number, j: number, v: number): SweepPoint => {
  const B = withJudgement(A, i, j, v), e = principal(B);
  return { v, w: e.w, cr: consistency(e.lambda, B.length).cr, top: topIndex(e.w) };
};
/** Sweep a_ij from 1/9 to 9 (log scale, `steps` + 1 points), watch the top-ranked item, and find the values where it changes
 *  (bisection on the log of the value). The threshold is the flip closest to the current judgement, in ratio terms. */
export function sweep(A: Mat, i: number, j: number, steps = 160): Sweep {
  const lo = Math.log(1 / 9), hi = Math.log(9), pts: SweepPoint[] = [];
  for (let k = 0; k <= steps; k++) pts.push(at(A, i, j, Math.exp(lo + ((hi - lo) * k) / steps)));
  const flips: Sweep['flips'] = [];
  for (let k = 1; k < pts.length; k++) {
    if (pts[k].top === pts[k - 1].top) continue;
    let a = Math.log(pts[k - 1].v), b = Math.log(pts[k].v); const ta = pts[k - 1].top;
    for (let s = 0; s < 60; s++) { const m = (a + b) / 2; if (at(A, i, j, Math.exp(m)).top === ta) a = m; else b = m; }
    flips.push({ v: Math.exp((a + b) / 2), from: ta, to: pts[k].top });
  }
  const cur = A[i][j], topNow = topIndex(principal(A).w);
  let best: Sweep['threshold'] = null;
  // only flips away from the item that is on top now count; a flip back later on is still a flip but is further away
  for (const f of flips) {
    const ratio = Math.abs(Math.log(f.v / cur));
    if (!best || ratio < best.ratio) best = { ...f, ratio };
  }
  return { i, j, current: cur, points: pts, flips, threshold: best, topNow };
}

// ---------- hierarchy ----------
export type Hierarchy = { criteria: Analysis; local: Analysis[]; global: number[]; contribution: number[][] };
/** Criteria matrix plus one alternatives matrix per criterion. Global weight = sum over criteria of (criterion weight x local weight). */
export function aggregate(criteria: Mat, alts: Mat[]): Hierarchy {
  if (alts.length !== criteria.length) throw new Error(`The criteria matrix has ${criteria.length} criteria, so ${criteria.length} alternative matrices are needed (got ${alts.length}).`);
  const m = alts[0].length;
  if (alts.some((a) => a.length !== m)) throw new Error('Every alternatives matrix must have the same size.');
  const c = analyse(criteria), local = alts.map(analyse);
  const contribution = Array.from({ length: m }, (_, a) => local.map((l, k) => c.eigenvector[k] * l.eigenvector[a]));
  return { criteria: c, local, global: contribution.map(sum), contribution };
}
