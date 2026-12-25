// Friedman test (tie-corrected), Kendall's W, Nemenyi and pairwise Wilcoxon post hoc tests, Cochran's Q with
// pairwise exact McNemar tests, and the parsing of a subjects x conditions table. Plain TypeScript, no DOM.
// Follows scipy.stats.friedmanchisquare, scikit-posthocs posthoc_nemenyi_friedman and pingouin (friedman, cochran).
import { rank, chi2Sf, ptukey, qtukey, wilcoxon } from './hyptest.ts';
import { adjust } from './p-value-adjuster.ts';
import { num } from './num.ts';
import { parseTable } from './num.ts';

export type Adj = 'holm' | 'bonferroni' | 'none';
export type Parsed = { names: string[]; subjects: string[]; data: number[][]; dropped: number; header: boolean; idColumn: boolean };

/** Reads a subjects x conditions table. A header row (any non-number in row 1) names the conditions; a first text column names subjects. */
export function parseWide(text: string, binary = false): Parsed {
  const rows = parseTable(text);
  if (!rows.length) throw new Error('Paste your table: one row per subject, one column per condition.');
  const val = (s: string) => { if (binary) { const t = (s ?? '').trim().toLowerCase(); if (['1', 'yes', 'y', 'true', 't', 'success', 'pass'].includes(t)) return 1; if (['0', 'no', 'n', 'false', 'f', 'fail'].includes(t)) return 0; return NaN; } return num(s); };
  const width = Math.max(...rows.map((r) => r.length));
  const header = rows[0].some((c) => c !== '' && Number.isNaN(val(c)));
  const body = header ? rows.slice(1) : rows;
  // The first column holds subject names or ids when it is text, is called subject/id/..., or counts 1, 2, 3 ... in order.
  const col0 = body.map((r) => r[0] ?? '');
  const idHeader = header && /^(subjects?|participants?|ids?|patients?|cases?|names?|raters?|judges?|row|no\.?|#)$/i.test(rows[0][0] ?? '');
  const counting = width >= 4 && col0.length >= 4 && col0.every((c, i) => num(c) === i + 1);
  const textFirst = body.length > 0 && width > 2 && (col0.filter((c) => c !== '' && Number.isNaN(val(c))).length > body.length / 2 || (idHeader && width > 3) || counting);
  const c0 = textFirst ? 1 : 0;
  const names = Array.from({ length: width - c0 }, (_, i) => (header ? rows[0][i + c0] || '' : '') || `Condition ${i + 1}`);
  const data: number[][] = [], subjects: string[] = []; let dropped = 0;
  body.forEach((r, i) => {
    const v = names.map((_, j) => val(r[j + c0] ?? ''));
    if (v.some((x) => !Number.isFinite(x))) { dropped++; return; }
    data.push(v); subjects.push(textFirst ? r[0] : String(i + 1));
  });
  return { names, subjects, data, dropped, header, idColumn: textFirst };
}

export type PairRow = { i: number; j: number; diff: number; stat: number; p: number; padj: number; method?: 'exact' | 'normal approximation' | 'none' };
export type Friedman = {
  n: number; k: number; chi2: number; df: number; p: number; W: number; tieCorrection: number;
  meanRanks: number[]; rankSums: number[]; medians: number[]; ranks: number[][];
};

export function friedman(data: number[][]): Friedman {
  const n = data.length, k = n ? data[0].length : 0;
  if (k < 3) throw new Error('The Friedman test needs at least 3 conditions (columns). For 2 conditions use the Wilcoxon signed-rank test in Hypothesis tests.');
  if (n < 2) throw new Error('Need at least 2 subjects (rows) with a value in every column.');
  const ranks: number[][] = []; let tieSum = 0;
  for (const row of data) { const r = rank(row); ranks.push(r.r); for (const t of r.ties) tieSum += t ** 3 - t; }
  const rankSums = Array.from({ length: k }, (_, j) => ranks.reduce((s, r) => s + r[j], 0));
  const raw = (12 / (n * k * (k + 1))) * rankSums.reduce((s, x) => s + x * x, 0) - 3 * n * (k + 1);
  const corr = 1 - tieSum / (n * k * (k * k - 1));
  if (!(corr > 0)) throw new Error('Every subject has the same value in every condition, so there is nothing to rank.');
  const chi2 = Math.max(0, raw / corr), df = k - 1;
  const med = (a: number[]) => { const s = [...a].sort((x, y) => x - y), m = s.length; return m % 2 ? s[(m - 1) / 2] : (s[m / 2 - 1] + s[m / 2]) / 2; };
  return { n, k, chi2, df, p: chi2Sf(chi2, df), W: chi2 / (n * (k - 1)), tieCorrection: corr, meanRanks: rankSums.map((s) => s / n), rankSums, medians: Array.from({ length: k }, (_, j) => med(data.map((r) => r[j]))), ranks };
}

/** Kendall's W strength words (Landis-Koch style cut-offs are not used; Cohen-type: 0.1 small, 0.3 moderate, 0.5 strong). */
export function wWord(w: number) { return w < 0.1 ? 'very weak' : w < 0.3 ? 'weak' : w < 0.5 ? 'moderate' : 'strong'; }

const pairs = (k: number) => { const o: [number, number][] = []; for (let i = 0; i < k; i++) for (let j = i + 1; j < k; j++) o.push([i, j]); return o; };
const applyAdj = (ps: number[], m: Adj) => (m === 'none' ? ps : adjust(ps, m));

/** Nemenyi test on the mean ranks: q = sqrt(2) |diff| / sqrt(k(k+1)/(6n)), p from the studentized range with infinite df. */
export function nemenyi(f: Friedman): PairRow[] {
  const se = Math.sqrt((f.k * (f.k + 1)) / (6 * f.n));
  return pairs(f.k).map(([i, j]) => {
    const diff = f.meanRanks[i] - f.meanRanks[j], q = (Math.abs(diff) / se) * Math.SQRT2;
    const p = Math.min(1, 1 - ptukey(q, f.k, Infinity));
    return { i, j, diff, stat: q, p, padj: p };
  });
}
/** Nemenyi critical difference in mean ranks at level alpha. */
export const criticalDifference = (k: number, n: number, alpha = 0.05) => (qtukey(1 - alpha, k, Infinity) / Math.SQRT2) * Math.sqrt((k * (k + 1)) / (6 * n));

/**
 * What the design can and cannot show, worked out before any data are seen: how big the Nemenyi critical difference is
 * against the largest possible gap between two mean ranks (k - 1), and the smallest p the pairwise exact Wilcoxon route can
 * reach (2 / 2^n for n subjects, times the number of pairs once Holm or Bonferroni is applied, capped at 1).
 */
export function designFacts(k: number, n: number, alpha = 0.05, adj: Adj = 'holm') {
  const span = k - 1, cd = criticalDifference(k, n, alpha), pairsN = (k * (k - 1)) / 2;
  const minRaw = n >= 1100 ? 0 : 2 / 2 ** n, minAdj = adj === 'none' ? minRaw : Math.min(1, minRaw * pairsN);
  return { k, n, alpha, span, cd, cdPct: (100 * cd) / span, cdUseless: cd >= span, pairs: pairsN, minRaw, minAdj, adjUseless: minAdj >= alpha };
}

/** Pairwise Wilcoxon signed-rank tests between conditions, adjusted for the number of pairs. Each row says whether the exact or the normal-approximation p was used. */
export function pairwiseWilcoxon(data: number[][], adj: Adj = 'holm'): PairRow[] {
  const k = data[0].length;
  const rows = pairs(k).map(([i, j]) => {
    const d = data.map((r) => r[i] - r[j]);
    let p = 1, stat = 0, diff = 0, method: PairRow['method'] = 'none';
    if (d.some((v) => v !== 0)) { const w = wilcoxon(d); p = w.p; stat = w.W; method = w.exact ? 'exact' : 'normal approximation'; }
    diff = d.reduce((s, v) => s + v, 0) / d.length;
    return { i, j, diff, stat, p, padj: p, method };
  });
  const a = applyAdj(rows.map((r) => r.p), adj);
  rows.forEach((r, x) => (r.padj = a[x]));
  return rows;
}

export type Cochran = { n: number; k: number; Q: number; df: number; p: number; successes: number[]; props: number[]; dropped: number };
export function cochranQ(data: number[][]): Cochran {
  const n = data.length, k = n ? data[0].length : 0;
  if (k < 3) throw new Error("Cochran's Q needs at least 3 conditions (columns). For 2 use McNemar's test.");
  if (n < 2) throw new Error('Need at least 2 subjects (rows).');
  if (data.some((r) => r.some((v) => v !== 0 && v !== 1))) throw new Error("Cochran's Q needs every value to be 0 or 1 (yes/no).");
  const C = Array.from({ length: k }, (_, j) => data.reduce((s, r) => s + r[j], 0));
  const R = data.map((r) => r.reduce((s, v) => s + v, 0));
  const T = C.reduce((s, x) => s + x, 0), sumR2 = R.reduce((s, x) => s + x * x, 0), den = k * T - sumR2;
  if (den === 0) throw new Error('Every subject gave the same answer in every condition (all 0 or all 1), so Q is undefined.');
  const Q = ((k - 1) * (k * C.reduce((s, x) => s + x * x, 0) - T * T)) / den, df = k - 1;
  return { n, k, Q, df, p: chi2Sf(Q, df), successes: C, props: C.map((c) => c / n), dropped: 0 };
}
const lchoose = (n: number, k: number) => { let s = 0; for (let i = 1; i <= k; i++) s += Math.log((n - k + i) / i); return s; };
/** Exact two-sided McNemar p from the discordant counts b and c. */
export function mcnemarExact(b: number, c: number) {
  const m = b + c; if (m === 0) return 1;
  const lo = Math.min(b, c); let s = 0;
  for (let i = 0; i <= lo; i++) s += Math.exp(lchoose(m, i) - m * Math.LN2);
  return Math.min(1, 2 * s);
}
export function pairwiseMcnemar(data: number[][], adj: Adj = 'holm'): PairRow[] {
  const k = data[0].length;
  const rows = pairs(k).map(([i, j]) => {
    const b = data.filter((r) => r[i] === 1 && r[j] === 0).length, c = data.filter((r) => r[i] === 0 && r[j] === 1).length;
    const p = mcnemarExact(b, c);
    return { i, j, diff: (b - c) / data.length, stat: b + c, p, padj: p };
  });
  const a = applyAdj(rows.map((r) => r.p), adj);
  rows.forEach((r, x) => (r.padj = a[x]));
  return rows;
}

/** Groups of conditions whose mean ranks do not differ by more than the critical difference (maximal runs on the sorted order). */
export function cdGroups(meanRanks: number[], cd: number): number[][] {
  const order = meanRanks.map((_, i) => i).sort((a, b) => meanRanks[a] - meanRanks[b]);
  const out: number[][] = [];
  for (let s = 0; s < order.length; s++) {
    let e = s; while (e + 1 < order.length && meanRanks[order[e + 1]] - meanRanks[order[s]] <= cd + 1e-12) e++;
    if (e > s && !out.some((g) => g[0] <= s && g[1] >= e)) out.push([s, e]);
  }
  return out.map(([s, e]) => order.slice(s, e + 1));
}
