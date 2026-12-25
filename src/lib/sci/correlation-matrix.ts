// Correlation matrix: Pearson, Spearman and Kendall (tau-b) for every pair of columns, with p-values like
// scipy.stats (pearsonr, spearmanr, kendalltau) and Holm or Benjamini-Hochberg adjustment. Blanks are dropped
// pair by pair. Plain maths, no DOM; tests/sci.mjs and tests/tools/correlation-matrix.mjs check it.
import { ibeta, lgamma } from '../stats/dist.ts';

export type Method = 'pearson' | 'spearman' | 'kendall';
export type Adjust = 'none' | 'holm' | 'bh';

/** Two-sided p for a t statistic with df degrees of freedom. */
export function pT(t: number, df: number): number {
  if (!(df > 0) || !Number.isFinite(t)) return Number.isNaN(t) ? NaN : 0;
  return ibeta(df / (df + t * t), df / 2, 0.5);
}

/** Two-sided normal p: erfc(|z|/sqrt 2), accurate in the far tail. */
export function pZ(z: number): number {
  const x = (z * z) / 2, a = 0.5;
  if (x === 0) return 1;
  if (x < a + 1) {
    let ap = a, s = 1 / a, del = s;
    for (let n = 0; n < 500; n++) { ap++; del *= x / ap; s += del; if (Math.abs(del) < Math.abs(s) * 1e-16) break; }
    return Math.max(0, 1 - s * Math.exp(-x + a * Math.log(x) - lgamma(a)));
  }
  let b = x + 1 - a, c = 1e300, d = 1 / b, h = d;
  for (let i = 1; i < 500; i++) {
    const an = -i * (i - a); b += 2;
    d = an * d + b; if (Math.abs(d) < 1e-300) d = 1e-300;
    c = b + an / c; if (Math.abs(c) < 1e-300) c = 1e-300;
    d = 1 / d; const del = d * c; h *= del;
    if (Math.abs(del - 1) < 1e-16) break;
  }
  return Math.exp(-x + a * Math.log(x) - lgamma(a)) * h;
}

/** Average ranks (ties share the mean rank), 1-based. */
export function rankAvg(v: number[]): number[] {
  const idx = v.map((_, i) => i).sort((a, b) => v[a] - v[b]), r = new Array(v.length);
  for (let i = 0; i < idx.length;) {
    let j = i; while (j + 1 < idx.length && v[idx[j + 1]] === v[idx[i]]) j++;
    for (let k = i; k <= j; k++) r[idx[k]] = (i + j) / 2 + 1;
    i = j + 1;
  }
  return r;
}

export function pearsonR(x: number[], y: number[]): number {
  const n = x.length; if (n < 2) return NaN;
  let mx = 0, my = 0; for (let i = 0; i < n; i++) { mx += x[i]; my += y[i]; } mx /= n; my /= n;
  let sxy = 0, sxx = 0, syy = 0;
  for (let i = 0; i < n; i++) { const a = x[i] - mx, b = y[i] - my; sxy += a * b; sxx += a * a; syy += b * b; }
  if (sxx <= 0 || syy <= 0) return NaN;
  return Math.max(-1, Math.min(1, sxy / Math.sqrt(sxx * syy)));
}

const tieSums = (v: number[]) => {
  const m = new Map<number, number>(); for (const a of v) m.set(a, (m.get(a) ?? 0) + 1);
  let s1 = 0, s2 = 0, s3 = 0, any = 0;
  for (const t of m.values()) if (t > 1) { any += t; s1 += t * (t - 1) / 2; s2 += t * (t - 1) * (2 * t + 5); s3 += t * (t - 1) * (t - 2); }
  return { pairs: s1, s2, s3, s1b: s1 * 2, any };
};

/** Number of permutations of n items with k inversions (Mahonian numbers), as floats up to k. */
function inversionCdf(n: number, kmax: number): number[] {
  let row = [1];
  for (let m = 2; m <= n; m++) {
    const len = Math.min(row.length + m - 1, kmax + 1), nr = new Array(len).fill(0);
    // prefix sums: nr[k] = sum row[k-m+1..k]
    const pre = [0]; for (let i = 0; i < row.length; i++) pre.push(pre[i] + row[i]);
    for (let k = 0; k < len; k++) nr[k] = pre[Math.min(k + 1, row.length)] - pre[Math.max(0, k - m + 1)];
    row = nr;
  }
  // scale to probabilities using n!
  let f = 0; for (let i = 2; i <= n; i++) f += Math.log(i);
  let c = 0; const out: number[] = [];
  // Normalise carefully: values are counts, divide by n!
  for (let k = 0; k < row.length; k++) { c += row[k]; out.push(c / Math.exp(f)); }
  return out;
}

/** Kendall tau-b and its two-sided p, as scipy.stats.kendalltau(method='auto'): exact for n <= 33 without ties, else normal. */
export function kendall(x: number[], y: number[]): { r: number; p: number } {
  const n = x.length; if (n < 2) return { r: NaN, p: NaN };
  let con = 0, dis = 0, tx = 0, ty = 0;
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
    const a = Math.sign(x[i] - x[j]), b = Math.sign(y[i] - y[j]);
    if (a === 0 && b === 0) continue;
    if (a === 0) tx++; else if (b === 0) ty++; else if (a === b) con++; else dis++;
  }
  const tot = n * (n - 1) / 2, xt = tieSums(x), yt = tieSums(y);
  const denom = Math.sqrt((tot - xt.pairs) * (tot - yt.pairs));
  if (denom === 0) return { r: NaN, p: NaN };
  const S = con - dis, tau = Math.max(-1, Math.min(1, S / denom));
  if (xt.any === 0 && yt.any === 0 && n <= 33) {
    const d = Math.min(dis, tot - dis), cdf = inversionCdf(n, d);
    return { r: tau, p: Math.min(1, 2 * cdf[d]) };
  }
  const v0 = n * (n - 1) * (2 * n + 5);
  const v1 = xt.s1b * yt.s1b, v2 = xt.s3 * yt.s3;
  const varS = (v0 - xt.s2 - yt.s2) / 18 + v1 / (2 * n * (n - 1)) + (n > 2 ? v2 / (9 * n * (n - 1) * (n - 2)) : 0);
  const z = S / Math.sqrt(varS);
  return { r: tau, p: varS > 0 ? pZ(z) : NaN };
}

export function corrPair(x: number[], y: number[], method: Method): { r: number; p: number; n: number } {
  const xs: number[] = [], ys: number[] = [];
  for (let i = 0; i < x.length; i++) if (Number.isFinite(x[i]) && Number.isFinite(y[i])) { xs.push(x[i]); ys.push(y[i]); }
  const n = xs.length;
  if (n < 3) return { r: n === 2 && method !== 'kendall' ? pearsonR(xs, ys) : NaN, p: NaN, n };
  if (method === 'kendall') { const k = kendall(xs, ys); return { ...k, n }; }
  const r = method === 'pearson' ? pearsonR(xs, ys) : pearsonR(rankAvg(xs), rankAvg(ys));
  if (Number.isNaN(r)) return { r, p: NaN, n };
  if (Math.abs(r) === 1) return { r, p: 0, n };
  return { r, p: pT(r * Math.sqrt((n - 2) / (1 - r * r)), n - 2), n };
}

/** Holm step-down or Benjamini-Hochberg step-up adjusted p-values (NaN entries are left out of the count). */
export function adjustP(ps: number[], how: Adjust): number[] {
  if (how === 'none') return ps.slice();
  const idx = ps.map((p, i) => i).filter((i) => Number.isFinite(ps[i])).sort((a, b) => ps[a] - ps[b]);
  const m = idx.length, out = ps.map(() => NaN);
  if (how === 'holm') {
    let run = 0;
    idx.forEach((i, k) => { run = Math.max(run, Math.min(1, (m - k) * ps[i])); out[i] = run; });
  } else {
    let run = 1;
    for (let k = m - 1; k >= 0; k--) { const i = idx[k]; run = Math.min(run, Math.min(1, (ps[i] * m) / (k + 1))); out[i] = run; }
  }
  return out;
}

export type Matrix = { names: string[]; r: number[][]; p: number[][]; padj: number[][]; n: number[][]; pairs: number };
export function corrMatrix(names: string[], cols: number[][], method: Method, adjust: Adjust): Matrix {
  const k = cols.length;
  const r = Array.from({ length: k }, () => new Array(k).fill(NaN)), p = r.map((a) => a.slice()), n = r.map((a) => a.slice());
  const list: [number, number][] = [];
  for (let i = 0; i < k; i++) {
    const ok = cols[i].filter(Number.isFinite).length;
    n[i][i] = ok; r[i][i] = new Set(cols[i].filter(Number.isFinite)).size > 1 ? 1 : NaN; p[i][i] = NaN;
    for (let j = i + 1; j < k; j++) {
      const c = corrPair(cols[i], cols[j], method);
      r[i][j] = r[j][i] = c.r; p[i][j] = p[j][i] = c.p; n[i][j] = n[j][i] = c.n; list.push([i, j]);
    }
  }
  const adj = adjustP(list.map(([i, j]) => p[i][j]), adjust);
  const padj = p.map((a) => a.slice());
  list.forEach(([i, j], t) => { padj[i][j] = padj[j][i] = adj[t]; });
  return { names, r, p, padj, n, pairs: list.length };
}

export const stars = (p: number) => (!(p <= 1) ? '' : p < 0.001 ? '***' : p < 0.01 ? '**' : p < 0.05 ? '*' : '');

/** Format p like a paper: <0.001 or 3 decimals. */
export const fmtP = (p: number) => (!Number.isFinite(p) ? '' : p < 0.001 ? '<0.001' : p.toFixed(3));

function lin(c: string): number { const v = parseInt(c, 16) / 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }
export function luminance(hex: string): number { return 0.2126 * lin(hex.slice(1, 3)) + 0.7152 * lin(hex.slice(3, 5)) + 0.0722 * lin(hex.slice(5, 7)); }
export const contrast = (a: string, b: string) => { const x = luminance(a), y = luminance(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
/** Black or white, whichever reads better on the cell colour (always at least 4.5:1). */
export const inkOn = (bg: string) => (contrast(bg, '#000000') >= contrast(bg, '#ffffff') ? '#000000' : '#ffffff');

const mix = (a: number[], b: number[], t: number) => '#' + a.map((v, i) => Math.round(v + (b[i] - v) * t).toString(16).padStart(2, '0')).join('');
const BLUE = [33, 102, 172], WHITE = [247, 247, 247], RED = [178, 24, 43];
/** Diverging blue-white-red for r from -1 to 1 (ColorBrewer RdBu ends). Missing values are light grey. */
export function divergingColor(r: number): string {
  if (!Number.isFinite(r)) return '#e5e5e5';
  const t = Math.max(-1, Math.min(1, r));
  return t < 0 ? mix(WHITE, BLUE, -t) : mix(WHITE, RED, t);
}
