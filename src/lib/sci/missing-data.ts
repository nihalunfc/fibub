// Missing-data tools: report, patterns, Little's MCAR test and simple imputation. Plain TypeScript with no DOM.
import { logGamma } from './stats.ts';
export type Table = string[][];

export const DEFAULT_CODES = ['NA', 'N/A', 'n/a', 'NaN', 'null', '.', '-999', '-99'];
export const makeMissing = (codes: string[], blank = true) => {
  const set = new Set(codes.map((c) => c.trim()).filter((c) => c !== ''));
  return (s: string | undefined) => { const t = (s ?? '').trim(); return (blank && t === '') || set.has(t); };
};
const NUMRE = /^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i;
export const asNum = (s: string) => (NUMRE.test(s.trim()) ? Number(s.trim()) : NaN);
export const fmt = (x: number) => String(Number(x.toPrecision(12)));

export type Col = { name: string; missing: number; pct: number; numeric: boolean; filled: number };
export type Report = { rows: number; cols: Col[]; rowMissing: number[]; complete: number; cells: number; missingCells: number; patterns: { mask: boolean[]; count: number }[] };

export function report(head: string[], body: Table, isMiss: (s: string) => boolean): Report {
  const p = head.length, n = body.length;
  const miss = body.map((r) => head.map((_, j) => isMiss(r[j] ?? '')));
  const cols: Col[] = head.map((name, j) => {
    const m = miss.reduce((s, r) => s + (r[j] ? 1 : 0), 0);
    const vals = body.filter((_, i) => !miss[i][j]).map((r) => r[j]);
    return { name, missing: m, pct: n ? (100 * m) / n : 0, filled: vals.length, numeric: vals.length > 0 && vals.every((v) => !Number.isNaN(asNum(v))) };
  });
  const rowMissing = miss.map((r) => r.filter(Boolean).length);
  const pat = new Map<string, { mask: boolean[]; count: number }>();
  miss.forEach((r) => { const k = r.map((b) => (b ? 1 : 0)).join(''); const e = pat.get(k); if (e) e.count++; else pat.set(k, { mask: r, count: 1 }); });
  return {
    rows: n, cols, rowMissing, complete: rowMissing.filter((x) => x === 0).length, cells: n * p, missingCells: rowMissing.reduce((a, b) => a + b, 0),
    patterns: [...pat.values()].sort((a, b) => b.count - a.count),
  };
}

// ---------- linear algebra on small matrices ----------
type M = number[][];
function inv(a: M): M | null {
  const n = a.length; const m = a.map((r, i) => [...r, ...Array.from({ length: n }, (_, j) => (i === j ? 1 : 0))]);
  for (let c = 0; c < n; c++) {
    let piv = c; for (let r = c + 1; r < n; r++) if (Math.abs(m[r][c]) > Math.abs(m[piv][c])) piv = r;
    if (Math.abs(m[piv][c]) < 1e-12) return null;
    [m[c], m[piv]] = [m[piv], m[c]];
    const d = m[c][c]; for (let j = 0; j < 2 * n; j++) m[c][j] /= d;
    for (let r = 0; r < n; r++) if (r !== c) { const f = m[r][c]; if (f) for (let j = 0; j < 2 * n; j++) m[r][j] -= f * m[c][j]; }
  }
  return m.map((r) => r.slice(n));
}
const sub = (S: M, a: number[], b: number[]) => a.map((i) => b.map((j) => S[i][j]));
const mv = (A: M, v: number[]) => A.map((r) => r.reduce((s, x, j) => s + x * v[j], 0));
const mm = (A: M, B: M) => A.map((r) => B[0].map((_, j) => r.reduce((s, x, k) => s + x * B[k][j], 0)));
const tr = (A: M) => A[0].map((_, j) => A.map((r) => r[j]));

// Regularised upper incomplete gamma Q(a, x): the chi-square p-value is Q(df/2, x/2).
export function gammaQ(a: number, x: number): number {
  if (x <= 0) return 1;
  if (x < a + 1) { let sum = 1 / a, term = sum; for (let n = 1; n < 1000; n++) { term *= x / (a + n); sum += term; if (Math.abs(term) < Math.abs(sum) * 1e-15) break; } return 1 - sum * Math.exp(-x + a * Math.log(x) - logGamma(a)); }
  let b = x + 1 - a, c = 1e300, d = 1 / b, h = d;
  for (let i = 1; i < 1000; i++) { const an = -i * (i - a); b += 2; d = an * d + b; if (Math.abs(d) < 1e-300) d = 1e-300; c = b + an / c; if (Math.abs(c) < 1e-300) c = 1e-300; d = 1 / d; const del = d * c; h *= del; if (Math.abs(del - 1) < 1e-15) break; }
  return Math.exp(-x + a * Math.log(x) - logGamma(a)) * h;
}
export const chiSqP = (x: number, df: number) => (df > 0 ? gammaQ(df / 2, x / 2) : NaN);

export type EM = { mu: number[]; sigma: M; iterations: number; converged: boolean };
// Maximum-likelihood mean and covariance of a multivariate normal with missing values (EM algorithm).
export function emMvn(X: number[][], tol = 1e-9, maxIter = 5000): EM | null {
  const n = X.length, p = X[0].length;
  const obs = X.map((r) => r.map((v) => !Number.isNaN(v)));
  const mu = Array.from({ length: p }, (_, j) => { const v = X.map((r) => r[j]).filter((x) => !Number.isNaN(x)); return v.reduce((a, b) => a + b, 0) / v.length; });
  let S: M = Array.from({ length: p }, (_, i) => Array.from({ length: p }, (_, j) => { if (i !== j) return 0; const v = X.map((r) => r[j]).filter((x) => !Number.isNaN(x)); return v.reduce((a, b) => a + (b - mu[j]) ** 2, 0) / v.length || 1; }));
  let it = 0, converged = false;
  for (; it < maxIter; it++) {
    const T1 = new Array(p).fill(0), T2: M = Array.from({ length: p }, () => new Array(p).fill(0));
    for (let r = 0; r < n; r++) {
      const o: number[] = [], m: number[] = [];
      obs[r].forEach((b, j) => (b ? o : m).push(j));
      const x = X[r].slice(); const C: M = Array.from({ length: p }, () => new Array(p).fill(0));
      if (m.length && o.length) {
        const Soo = inv(sub(S, o, o)); if (!Soo) return null;
        const B = mm(sub(S, m, o), Soo);                       // |m| x |o|
        const d = mv(B, o.map((j) => X[r][j] - mu[j]));
        m.forEach((j, a) => { x[j] = mu[j] + d[a]; });
        const Cm = sub(S, m, m).map((row, a) => row.map((v, b) => v - mm(B, sub(S, o, m))[a][b]));
        m.forEach((i, a) => m.forEach((j, b) => { C[i][j] = Cm[a][b]; }));
      } else if (m.length) { m.forEach((j) => { x[j] = mu[j]; }); m.forEach((i) => m.forEach((j) => { C[i][j] = S[i][j]; })); }
      for (let i = 0; i < p; i++) { T1[i] += x[i]; for (let j = 0; j < p; j++) T2[i][j] += x[i] * x[j] + C[i][j]; }
    }
    const mu2 = T1.map((v) => v / n);
    const S2 = T2.map((row, i) => row.map((v, j) => v / n - mu2[i] * mu2[j]));
    let dmax = 0; for (let i = 0; i < p; i++) { dmax = Math.max(dmax, Math.abs(mu2[i] - mu[i])); for (let j = 0; j < p; j++) dmax = Math.max(dmax, Math.abs(S2[i][j] - S[i][j])); }
    for (let i = 0; i < p; i++) mu[i] = mu2[i];
    S = S2;
    if (dmax < tol) { converged = true; it++; break; }
  }
  return { mu, sigma: S, iterations: it, converged };
}

export type Mcar = { chi2: number; df: number; p: number; patterns: number; vars: number; n: number; iterations: number; converged: boolean } | { error: string };
// Little's (1988) test: H0 = data are missing completely at random. X: numbers, NaN where missing.
export function littleMcar(X: number[][]): Mcar {
  const rows = X.filter((r) => r.some((v) => !Number.isNaN(v)));
  const p = rows[0]?.length ?? 0;
  if (p < 2) return { error: 'Little\'s test needs at least two numeric columns.' };
  if (!rows.some((r) => r.some((v) => Number.isNaN(v)))) return { error: 'No numbers are missing in the numeric columns, so there is nothing to test.' };
  const em = emMvn(rows); if (!em) return { error: 'The columns are too closely related (or constant) for the test: remove duplicate or constant columns.' };
  const groups = new Map<string, number[][]>();
  rows.forEach((r) => { const k = r.map((v) => (Number.isNaN(v) ? 0 : 1)).join(''); (groups.get(k) ?? groups.set(k, []).get(k)!).push(r); });
  let chi2 = 0, sumK = 0;
  for (const [k, g] of groups) {
    const o = [...k].map((c, j) => (c === '1' ? j : -1)).filter((j) => j >= 0);
    const S = inv(sub(em.sigma, o, o)); if (!S) return { error: 'The columns are too closely related (or constant) for the test.' };
    const d = o.map((j) => g.reduce((s, r) => s + r[j], 0) / g.length - em.mu[j]);
    chi2 += g.length * d.reduce((s, x, a) => s + x * mv(S, d)[a], 0); sumK += o.length;
  }
  const df = sumK - p;
  if (df <= 0) return { error: 'There is only one missingness pattern, so the test has no degrees of freedom.' };
  return { chi2, df, p: chiSqP(chi2, df), patterns: groups.size, vars: p, n: rows.length, iterations: em.iterations, converged: em.converged };
}

// ---------- imputation ----------
export type Method = 'mean' | 'median' | 'mode' | 'locf' | 'nocb' | 'linear' | 'group' | 'knn';
export type ImputeOpts = { method: Method; cols: number[]; group?: number; k?: number };
export type ImputeResult = { table: Table; filled: number; left: number; notes: string[]; perCol: { name: string; filled: number; left: number }[] };

const median = (a: number[]) => { const s = [...a].sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const mode = (a: string[]) => { const c = new Map<string, number>(); a.forEach((x) => c.set(x, (c.get(x) ?? 0) + 1)); let best = '', bn = 0; for (const [k, v] of c) if (v > bn) { best = k; bn = v; } return best; };

export function impute(head: string[], body: Table, isMiss: (s: string) => boolean, o: ImputeOpts): ImputeResult {
  const n = body.length;
  const out = body.map((r) => head.map((_, j) => r[j] ?? ''));
  const miss = out.map((r) => r.map((v) => isMiss(v)));
  const rep = report(head, body, isMiss);
  const flags: boolean[][] = out.map(() => []);
  const notes: string[] = [];
  const perCol: ImputeResult['perCol'] = [];
  // Numeric matrix for k-nearest neighbours: standardised numeric columns.
  const numCols = rep.cols.map((c, j) => (c.numeric ? j : -1)).filter((j) => j >= 0);
  let z: number[][] = [];
  if (o.method === 'knn') {
    const sd = numCols.map((j) => { const v = out.filter((_, i) => !miss[i][j]).map((r) => Number(r[j])); const m = v.reduce((a, b) => a + b, 0) / v.length; return { m, s: Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / Math.max(1, v.length - 1)) || 1 }; });
    z = out.map((r, i) => numCols.map((j, a) => (miss[i][j] ? NaN : (Number(r[j]) - sd[a].m) / sd[a].s)));
  }
  for (const j of o.cols) {
    const c = rep.cols[j]; const set = new Set<number>();
    const isNum = c.numeric;
    const put = (i: number, v: string) => { out[i][j] = v; set.add(i); };
    const idx = out.map((_, i) => i).filter((i) => miss[i][j]);
    const m = o.method;
    if (c.filled === 0) { notes.push(`"${c.name}" has no values to learn from, so it was left alone.`); perCol.push({ name: c.name, filled: 0, left: idx.length }); continue; }
    if ((m === 'mean' || m === 'median' || m === 'linear') && !isNum) { notes.push(`"${c.name}" is not a number column, so ${m} was skipped (use mode, carry forward/back or nearest neighbours for text).`); perCol.push({ name: c.name, filled: 0, left: idx.length }); continue; }
    const have = out.map((_, i) => i).filter((i) => !miss[i][j]);
    if (m === 'mean') { const a = have.map((i) => Number(out[i][j])); const v = fmt(a.reduce((s, x) => s + x, 0) / a.length); idx.forEach((i) => put(i, v)); }
    else if (m === 'median') { const v = fmt(median(have.map((i) => Number(out[i][j])))); idx.forEach((i) => put(i, v)); }
    else if (m === 'mode') { const v = mode(have.map((i) => out[i][j])); idx.forEach((i) => put(i, v)); }
    else if (m === 'locf') { let last: string | null = null; for (let i = 0; i < n; i++) { if (!miss[i][j]) last = out[i][j]; else if (last !== null) put(i, last); } }
    else if (m === 'nocb') { let next: string | null = null; for (let i = n - 1; i >= 0; i--) { if (!miss[i][j]) next = out[i][j]; else if (next !== null) put(i, next); } }
    else if (m === 'linear') {
      for (const i of idx) {
        let a = i - 1; while (a >= 0 && miss[a][j]) a--;
        let b = i + 1; while (b < n && miss[b][j]) b++;
        if (a < 0 || b >= n) continue;   // only between two known values
        const ya = Number(out[a][j]), yb = Number(out[b][j]);
        put(i, fmt(ya + ((yb - ya) * (i - a)) / (b - a)));
      }
    } else if (m === 'group') {
      if (o.group === undefined || o.group < 0) { notes.push('Choose a grouping column for the group mean.'); perCol.push({ name: c.name, filled: 0, left: idx.length }); continue; }
      const g = o.group;
      for (const i of idx) {
        const same = have.filter((h) => out[h][g] === out[i][g] && !isMiss(out[h][g]));
        if (!same.length || isMiss(out[i][g])) continue;
        if (isNum) put(i, fmt(same.reduce((s, h) => s + Number(out[h][j]), 0) / same.length)); else put(i, mode(same.map((h) => out[h][j])));
      }
    } else if (m === 'knn') {
      const k = Math.max(1, o.k ?? 5);
      for (const i of idx) {
        const dist: [number, number][] = [];
        for (const h of have) {
          let s = 0, cnt = 0;
          z[i].forEach((v, a) => { if (numCols[a] !== j && !Number.isNaN(v) && !Number.isNaN(z[h][a])) { s += (v - z[h][a]) ** 2; cnt++; } });
          if (cnt) dist.push([Math.sqrt(s / cnt), h]);
        }
        dist.sort((x, y) => x[0] - y[0] || x[1] - y[1]);
        const nb = dist.slice(0, k).map((d) => d[1]);
        if (!nb.length) continue;
        if (isNum) put(i, fmt(nb.reduce((s, h) => s + Number(out[h][j]), 0) / nb.length)); else put(i, mode(nb.map((h) => out[h][j])));
      }
    }
    perCol.push({ name: c.name, filled: set.size, left: idx.length - set.size });
    set.forEach((i) => { flags[i][j] = true; });
  }
  const newHead = [...head, ...o.cols.filter((j) => perCol.find((p) => p.name === head[j])?.filled).map((j) => `${head[j]}_imputed`)];
  const flagCols = o.cols.filter((j) => perCol.find((p) => p.name === head[j])?.filled);
  const table: Table = [newHead, ...out.map((r, i) => [...r, ...flagCols.map((j) => (flags[i][j] ? '1' : '0'))])];
  const filled = perCol.reduce((s, c) => s + c.filled, 0), left = perCol.reduce((s, c) => s + c.left, 0);
  return { table, filled, left, notes, perCol };
}
