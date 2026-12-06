// Descriptive statistics for columns of numbers: the usual summary, quantiles (types 6 and 7) and three
// normality tests (Shapiro-Wilk, D'Agostino-Pearson K², Anderson-Darling). Plain TypeScript, no DOM.
// Skewness and kurtosis use the sample-adjusted G1 and G2 that Excel (SKEW, KURT) and SPSS report.
import { parseTable, num } from './num.ts';
import { tInv } from './stats.ts';
import { normSf, chi2Sf, shapiroWilk } from './hyptest.ts';
import { normCdf } from './distributions.ts';

export type QType = 6 | 7;
/** Quantile of sorted data. Type 7 = R default and Excel QUARTILE.INC; type 6 = Minitab, SPSS and Excel QUARTILE.EXC. */
export function quantile(s: number[], p: number, type: QType = 7): number {
  const n = s.length;
  if (!n) return NaN;
  const h = type === 7 ? (n - 1) * p + 1 : (n + 1) * p;
  if (h <= 1) return s[0];
  if (h >= n) return s[n - 1];
  const i = Math.floor(h);
  return s[i - 1] + (h - i) * (s[i] - s[i - 1]);
}

export function mode(x: number[]): { values: number[]; count: number } {
  const m = new Map<number, number>();
  for (const v of x) m.set(v, (m.get(v) ?? 0) + 1);
  let best = 0; for (const c of m.values()) best = Math.max(best, c);
  if (best < 2) return { values: [], count: 1 };
  return { values: [...m.entries()].filter(([, c]) => c === best).map(([v]) => v).sort((a, b) => a - b), count: best };
}

export type Normality = { name: string; stat: string; value: number; p: number | null; note?: string };

/** Skewness g1, excess kurtosis g2 (biased moments) and the Excel/SPSS G1, G2. */
export function moments(x: number[]) {
  const n = x.length, m = x.reduce((s, v) => s + v, 0) / n;
  let m2 = 0, m3 = 0, m4 = 0;
  for (const v of x) { const d = v - m; m2 += d * d; m3 += d ** 3; m4 += d ** 4; }
  m2 /= n; m3 /= n; m4 /= n;
  const g1 = m3 / m2 ** 1.5, g2 = m4 / (m2 * m2) - 3;
  return {
    g1, g2,
    G1: n > 2 ? (g1 * Math.sqrt(n * (n - 1))) / (n - 2) : NaN,
    G2: n > 3 ? ((n - 1) / ((n - 2) * (n - 3))) * ((n + 1) * g2 + 6) : NaN,
  };
}

/** D'Agostino-Pearson omnibus K² = Z(skew)² + Z(kurtosis)², as scipy.stats.normaltest. Needs n ≥ 8. */
export function dagostinoPearson(x: number[]) {
  const n = x.length;
  if (n < 8) throw new Error('needs at least 8 values');
  const { g1, g2 } = moments(x), b2 = g2 + 3;
  // Skew test (D'Agostino 1970)
  let y = g1 * Math.sqrt(((n + 1) * (n + 3)) / (6 * (n - 2)));
  const beta2 = (3 * (n * n + 27 * n - 70) * (n + 1) * (n + 3)) / ((n - 2) * (n + 5) * (n + 7) * (n + 9));
  const W2 = -1 + Math.sqrt(2 * (beta2 - 1)), delta = 1 / Math.sqrt(0.5 * Math.log(W2)), alpha = Math.sqrt(2 / (W2 - 1));
  if (y === 0) y = 1;
  const Zs = delta * Math.log(y / alpha + Math.sqrt((y / alpha) ** 2 + 1));
  // Kurtosis test (Anscombe-Glynn 1983)
  const E = (3 * (n - 1)) / (n + 1), varb2 = (24 * n * (n - 2) * (n - 3)) / ((n + 1) * (n + 1) * (n + 3) * (n + 5));
  const xx = (b2 - E) / Math.sqrt(varb2);
  const sqrtbeta1 = ((6 * (n * n - 5 * n + 2)) / ((n + 7) * (n + 9))) * Math.sqrt((6 * (n + 3) * (n + 5)) / (n * (n - 2) * (n - 3)));
  const A = 6 + (8 / sqrtbeta1) * (2 / sqrtbeta1 + Math.sqrt(1 + 4 / sqrtbeta1 ** 2));
  const term1 = 1 - 2 / (9 * A), denom = 1 + xx * Math.sqrt(2 / (A - 4));
  const term2 = denom === 0 ? NaN : Math.sign(denom) * Math.cbrt((1 - 2 / A) / Math.abs(denom));
  const Zk = (term1 - term2) / Math.sqrt(2 / (9 * A));
  const K2 = Zs * Zs + Zk * Zk;
  return { K2, Zs, Zk, p: chi2Sf(K2, 2) };
}

/** Anderson-Darling normality test with estimated mean and SD (case 3). A² and the adjusted A²* with D'Agostino and Stephens' p-value formulas (as R nortest::ad.test). */
export function andersonDarling(x: number[]) {
  const n = x.length;
  if (n < 8) throw new Error('needs at least 8 values');
  const s = [...x].sort((a, b) => a - b), m = s.reduce((t, v) => t + v, 0) / n;
  const sd = Math.sqrt(s.reduce((t, v) => t + (v - m) ** 2, 0) / (n - 1));
  if (!(sd > 0)) throw new Error('all values are the same');
  const F = s.map((v) => Math.min(1 - 1e-16, Math.max(1e-16, normCdf((v - m) / sd))));
  let a2 = -n;
  for (let i = 0; i < n; i++) a2 -= ((2 * (i + 1) - 1) / n) * (Math.log(F[i]) + Math.log(1 - F[n - 1 - i]));
  const A = a2 * (1 + 0.75 / n + 2.25 / (n * n));
  const p = A >= 0.6 ? Math.exp(1.2937 - 5.709 * A + 0.0186 * A * A) : A > 0.34 ? Math.exp(0.9177 - 4.279 * A - 1.38 * A * A) : A > 0.2 ? 1 - Math.exp(-8.318 + 42.796 * A - 59.938 * A * A) : 1 - Math.exp(-13.436 + 101.14 * A - 223.73 * A * A);
  return { A2: a2, A2star: A, p: Math.min(1, Math.max(0, p)) };
}

export type Summary = {
  n: number; missing: number; mean: number; sd: number; sem: number; ciLo: number; ciHi: number; median: number; q1: number; q3: number; iqr: number;
  min: number; max: number; range: number; cv: number; gmean: number; skew: number; kurt: number; mode: { values: number[]; count: number }; sum: number;
  normality: Normality[]; sorted: number[]; conf: number;
};
export function describe(values: number[], missing = 0, qtype: QType = 7, conf = 0.95): Summary {
  const x = values.filter((v) => Number.isFinite(v)), n = x.length;
  const sorted = [...x].sort((a, b) => a - b);
  const sum = x.reduce((s, v) => s + v, 0), mean = n ? sum / n : NaN;
  const sd = n > 1 ? Math.sqrt(x.reduce((s, v) => s + (v - mean) ** 2, 0) / (n - 1)) : NaN, sem = sd / Math.sqrt(n);
  const t = n > 1 ? tInv(1 - (1 - conf) / 2, n - 1) : NaN;
  const q1 = quantile(sorted, 0.25, qtype), q3 = quantile(sorted, 0.75, qtype);
  const mo = moments(x);
  const normality: Normality[] = [];
  const tryTest = (name: string, stat: string, f: () => { value: number; p: number }, minN: number) => {
    if (n < minN) { normality.push({ name, stat, value: NaN, p: null, note: `needs at least ${minN} values` }); return; }
    try { const r = f(); normality.push({ name, stat, ...r, note: name.startsWith('D') && n < 20 ? 'rough below 20 values' : undefined }); } catch (e) { normality.push({ name, stat, value: NaN, p: null, note: (e as Error).message }); }
  };
  tryTest('Shapiro-Wilk', 'W', () => { const r = shapiroWilk(x); return { value: r.W, p: r.p }; }, 3);
  tryTest("D'Agostino-Pearson", 'K²', () => { const r = dagostinoPearson(x); return { value: r.K2, p: r.p }; }, 8);
  tryTest('Anderson-Darling', 'A²*', () => { const r = andersonDarling(x); return { value: r.A2star, p: r.p }; }, 8);
  return {
    n, missing, mean, sd, sem, ciLo: mean - t * sem, ciHi: mean + t * sem, median: quantile(sorted, 0.5, 7), q1, q3, iqr: q3 - q1,
    min: sorted[0] ?? NaN, max: sorted[n - 1] ?? NaN, range: n ? sorted[n - 1] - sorted[0] : NaN, cv: n > 1 && mean !== 0 ? (100 * sd) / Math.abs(mean) : NaN,
    gmean: n && x.every((v) => v > 0) ? Math.exp(x.reduce((s, v) => s + Math.log(v), 0) / n) : NaN,
    skew: mo.G1, kurt: mo.G2, mode: mode(x), sum, normality, sorted, conf,
  };
}

export type Column = { name: string; values: number[]; rows: number[]; missing: number; text: number };
/** Columns of numbers from a pasted table. Blank cells and NA count as missing; other text is counted separately and left out. */
export function readColumns(text: string): { columns: Column[]; header: boolean } {
  const rows = parseTable(text);
  if (!rows.length) return { columns: [], header: false };
  const width = Math.max(...rows.map((r) => r.length));
  const header = rows[0].some((c) => c !== '' && Number.isNaN(num(c))) && rows.length > 1;
  const body = header ? rows.slice(1) : rows;
  const columns: Column[] = [];
  for (let j = 0; j < width; j++) {
    const col: Column = { name: header ? rows[0][j] || `Column ${j + 1}` : `Column ${j + 1}`, values: [], rows: [], missing: 0, text: 0 };
    body.forEach((r, ri) => {
      const c = (r[j] ?? '').trim();
      if (c === '' || /^(na|nan|n\/a|null|none|-|\.|missing)$/i.test(c)) col.missing++;
      else { const v = num(c); if (Number.isFinite(v)) { col.values.push(v); col.rows.push(ri + 1); } else col.text++; }
    });
    if (col.values.length || col.text) columns.push(col);
  }
  return { columns, header };
}
