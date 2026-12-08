// #T1703 Differential expression: plain TypeScript, no DOM. A two-group negative binomial test in the style of
// DESeq2 (Love, Huber and Anders 2014): median-of-ratios size factors or edgeR's TMM, per-gene dispersion by
// Cox-Reid adjusted maximum likelihood (or method of moments), a parametric trend, empirical-Bayes shrinkage toward
// the trend, a Wald test, Benjamini-Hochberg with DESeq2's independent filtering. Close to DESeq2, not identical:
// no Cook's-distance outlier handling, no LFC shrinkage, two groups only.
import { lgamma, normCdf } from './distributions.ts';

export type Parsed = { genes: string[]; samples: string[]; counts: number[][]; notes: string[] };
const LN2 = Math.LN2;

// ---------- reading a count table ----------
/** Genes in rows, samples in columns, first row = sample names, first column = gene ids. Throws plain-English errors. */
export function parseCounts(text: string): Parsed {
  const lines = text.replace(/\r\n?/g, '\n').split('\n').filter((l) => l.trim() !== '' && !l.startsWith('#'));
  if (lines.length < 2) throw new Error('Paste a table with a header row of sample names and one row per gene.');
  const first = lines.slice(0, 20).join('\n');
  const sep = first.includes('\t') ? /\t/ : first.includes(';') ? /;/ : /,/.test(first) ? /,/ : /\s+/;
  const rows = lines.map((l) => l.split(sep).map((c) => c.trim().replace(/^"(.*)"$/, '$1')));
  const width = Math.max(...rows.map((r) => r.length));
  let head = rows[0];
  const body = rows.slice(1);
  // R-style header: one cell fewer than the data rows (no label over the gene column).
  const dataW = Math.max(...body.map((r) => r.length));
  const hasGeneCol = true;
  if (head.length === dataW - 1) head = ['gene', ...head];
  else if (head.length < dataW) throw new Error(`The header row has ${head.length} names but the gene rows have ${dataW} columns.`);
  if (width < 3) throw new Error('Need a gene column and at least two sample columns.');
  const samples = head.slice(1, dataW).map((s, i) => s || `Sample ${i + 1}`);
  const genes: string[] = [], counts: number[][] = [], notes: string[] = [], seen = new Map<string, number>();
  let rounded = 0, blanks = 0;
  body.forEach((r, ri) => {
    if (!hasGeneCol) return;
    let name = r[0] || `gene${ri + 1}`;
    const n = seen.get(name) ?? 0; seen.set(name, n + 1); if (n) name = `${name}.${n}`;
    const row: number[] = [];
    for (let j = 1; j <= samples.length; j++) {
      const raw = r[j] ?? '';
      if (raw === '') { blanks++; row.push(0); continue; }
      const v = Number(raw.replace(/,(?=\d{3}\b)/g, ''));
      if (!Number.isFinite(v)) throw new Error(`Row ${ri + 2} (${name}), column "${samples[j - 1]}": "${raw}" is not a number. Counts must be numbers, with sample names in the first row and gene names in the first column.`);
      if (v < 0) throw new Error(`Row ${ri + 2} (${name}), column "${samples[j - 1]}": counts cannot be negative.`);
      if (!Number.isInteger(v)) { rounded++; row.push(Math.round(v)); } else row.push(v);
    }
    genes.push(name); counts.push(row);
  });
  if (!genes.length) throw new Error('No gene rows found under the header.');
  if (rounded) notes.push(`${rounded.toLocaleString('en')} non-integer values were rounded to whole counts (this method needs raw counts, not TPM or FPKM).`);
  if (blanks) notes.push(`${blanks.toLocaleString('en')} empty cells were read as 0.`);
  if (new Set(samples).size !== samples.length) notes.push('Some sample names repeat; they are told apart by position.');
  return { genes, samples, counts, notes };
}

// ---------- small numeric helpers ----------
export function median(a: ArrayLike<number>): number {
  const s = Array.from(a).sort((x, y) => x - y), n = s.length;
  if (!n) return NaN;
  return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2;
}
/** R's type 7 quantile. */
export function quantile7(a: ArrayLike<number>, p: number): number {
  const s = Array.from(a).sort((x, y) => x - y), n = s.length;
  if (!n) return NaN;
  const h = (n - 1) * p, lo = Math.floor(h), hi = Math.ceil(h);
  return s[lo] + (h - lo) * (s[hi] - s[lo]);
}
function ranksAvg(a: number[]): number[] {
  const idx = a.map((v, i) => i).sort((i, j) => a[i] - a[j]), r = new Array(a.length);
  for (let i = 0; i < idx.length;) {
    let j = i; while (j + 1 < idx.length && a[idx[j + 1]] === a[idx[i]]) j++;
    const avg = (i + j) / 2 + 1; for (let k = i; k <= j; k++) r[idx[k]] = avg; i = j + 1;
  }
  return r;
}
export function trigamma(x: number): number {
  let r = 0;
  while (x < 15) { r += 1 / (x * x); x += 1; }
  const x2 = 1 / (x * x);
  return r + 1 / x + x2 / 2 + (1 / x) * x2 * (1 / 6 - x2 * (1 / 30 - x2 * (1 / 42 - x2 / 30)));
}
const mad = (a: number[]) => { const m = median(a); return 1.4826 * median(a.map((v) => Math.abs(v - m))); };

/** Benjamini-Hochberg adjusted p-values; NaN is skipped. */
export function bh(p: ArrayLike<number>): number[] {
  const idx: number[] = [];
  for (let i = 0; i < p.length; i++) if (Number.isFinite(p[i])) idx.push(i);
  idx.sort((a, b) => p[a] - p[b]);
  const m = idx.length, q = new Array<number>(p.length).fill(NaN);
  let min = 1;
  for (let k = m - 1; k >= 0; k--) { min = Math.min(min, (p[idx[k]] * m) / (k + 1)); q[idx[k]] = min; }
  return q;
}

/** Bonferroni adjusted p-values: p times the number of tests (finite p-values only), capped at 1. R's p.adjust(method = "bonferroni"). */
export function bonferroni(p: ArrayLike<number>): number[] {
  let m = 0; for (let i = 0; i < p.length; i++) if (Number.isFinite(p[i])) m++;
  return Array.from(p, (v) => (Number.isFinite(v) ? Math.min(1, v * m) : NaN));
}
export type PAdj = 'bh' | 'bonferroni';
export const adjustP = (p: ArrayLike<number>, method: PAdj = 'bh') => (method === 'bonferroni' ? bonferroni(p) : bh(p));

// ---------- normalisation ----------
/** DESeq2's median of ratios. Falls back to "poscounts" (zeros ignored) when no gene is non-zero in every sample. */
export function sizeFactorsRatio(counts: number[][]): { sf: number[]; method: 'ratio' | 'poscounts' } {
  const n = counts[0].length;
  const logGeo: number[] = [], rows: number[][] = [];
  for (const r of counts) if (r.every((v) => v > 0)) { logGeo.push(r.reduce((s, v) => s + Math.log(v), 0) / n); rows.push(r); }
  if (rows.length >= 1) {
    const sf = Array.from({ length: n }, (_, j) => Math.exp(median(rows.map((r, i) => Math.log(r[j]) - logGeo[i]))));
    return { sf, method: 'ratio' };
  }
  const lg = counts.map((r) => r.reduce((s, v) => s + (v > 0 ? Math.log(v) : 0), 0) / n);
  const sf = Array.from({ length: n }, (_, j) => {
    const x: number[] = []; counts.forEach((r, i) => { if (r[j] > 0 && lg[i] !== 0) x.push(Math.log(r[j]) - lg[i]); });
    return Math.exp(median(x));
  });
  const g = Math.exp(sf.reduce((s, v) => s + Math.log(v), 0) / n);
  return { sf: sf.map((v) => v / g), method: 'poscounts' };
}
function tmmOne(obs: number[], ref: number[], nO: number, nR: number): number {
  const logR: number[] = [], absE: number[] = [], v: number[] = [];
  for (let i = 0; i < obs.length; i++) {
    if (obs[i] > 0 && ref[i] > 0) {
      const lr = Math.log2(obs[i] / nO / (ref[i] / nR)), ae = (Math.log2(obs[i] / nO) + Math.log2(ref[i] / nR)) / 2;
      logR.push(lr); absE.push(ae); v.push((nO - obs[i]) / nO / obs[i] + (nR - ref[i]) / nR / ref[i]);
    }
  }
  if (!logR.length || Math.max(...logR.map(Math.abs)) < 1e-6) return 1;
  const n = logR.length, loL = Math.floor(n * 0.3) + 1, hiL = n + 1 - loL, loS = Math.floor(n * 0.05) + 1, hiS = n + 1 - loS;
  const rl = ranksAvg(logR), ra = ranksAvg(absE);
  let num = 0, den = 0;
  for (let i = 0; i < n; i++) if (rl[i] >= loL && rl[i] <= hiL && ra[i] >= loS && ra[i] <= hiS) { num += logR[i] / v[i]; den += 1 / v[i]; }
  const f = num / den;
  return Number.isFinite(f) ? 2 ** f : 1;
}
/** edgeR's TMM factors (reference sample chosen by the 75th percentile rule, factors with geometric mean 1) and the library sizes. */
export function tmmFactors(counts: number[][]): { factors: number[]; libSize: number[]; ref: number } {
  const n = counts[0].length;
  const rows = counts.filter((r) => r.some((v) => v > 0));
  const libSize = Array.from({ length: n }, (_, j) => rows.reduce((s, r) => s + r[j], 0));
  const f75 = Array.from({ length: n }, (_, j) => quantile7(rows.map((r) => r[j] / libSize[j]), 0.75));
  const mean75 = f75.reduce((s, v) => s + v, 0) / n;
  let ref = 0; f75.forEach((v, j) => { if (Math.abs(v - mean75) < Math.abs(f75[ref] - mean75)) ref = j; });
  const col = (j: number) => rows.map((r) => r[j]);
  const f = Array.from({ length: n }, (_, j) => (j === ref ? 1 : tmmOne(col(j), col(ref), libSize[j], libSize[ref])));
  const g = Math.exp(f.reduce((s, v) => s + Math.log(v), 0) / n);
  return { factors: f.map((v) => v / g), libSize, ref };
}

// ---------- negative binomial pieces ----------
/** log of the NB probability mass without the -lgamma(k+1) constant (it does not depend on the dispersion). Accurate for tiny alpha. */
export function nbLogLik(k: ArrayLike<number>, mu: ArrayLike<number>, alpha: number): number {
  const r = 1 / alpha;
  let s = 0;
  for (let i = 0; i < k.length; i++) {
    const ki = k[i], m = mu[i];
    let lg: number;
    if (ki === 0) lg = 0;
    else if (r >= 30) {
      const y = r + ki;
      lg = (r - 0.5) * Math.log1p(ki / r) + ki * Math.log(y) - ki + 1 / (12 * y) - 1 / (12 * r) - 1 / (360 * y ** 3) + 1 / (360 * r ** 3);
    } else lg = lgamma(ki + r) - lgamma(r);
    s += lg - r * Math.log1p(m / r) + ki * (Math.log(m) - Math.log(r + m));
  }
  return s;
}
/** Full NB log-likelihood of one count (with the factorial term), for checks. */
export const nbLogPmf = (k: number, mu: number, alpha: number) => nbLogLik([k], [mu], alpha) - lgamma(k + 1);

export type DesignInfo = { a: number[]; b: number[] }; // sample indices of group 0 and group 1

function crTerm(mu: ArrayLike<number>, alpha: number, d: DesignInfo): number {
  let w0 = 0, w1 = 0;
  for (const j of d.a) w0 += mu[j] / (1 + alpha * mu[j]);
  for (const j of d.b) w1 += mu[j] / (1 + alpha * mu[j]);
  return 0.5 * Math.log(w0 * w1);
}
/** Maximise over log(alpha): a coarse grid, then golden-section on the best bracket. */
function maximiseLogAlpha(f: (la: number) => number, lo: number, hi: number): number {
  const N = 24, step = (hi - lo) / N;
  let best = 0, bv = -Infinity;
  for (let i = 0; i <= N; i++) { const v = f(lo + i * step); if (v > bv) { bv = v; best = i; } }
  let a = lo + Math.max(0, best - 1) * step, b = lo + Math.min(N, best + 1) * step;
  const gr = 0.6180339887498949;
  let c = b - gr * (b - a), dd = a + gr * (b - a), fc = f(c), fd = f(dd);
  for (let it = 0; it < 40 && b - a > 1e-7; it++) {
    if (fc > fd) { b = dd; dd = c; fd = fc; c = b - gr * (b - a); fc = f(c); } else { a = c; c = dd; fc = fd; dd = a + gr * (b - a); fd = f(dd); }
  }
  const x = (a + b) / 2;
  // keep the grid end if it beats the refined point (a boundary optimum)
  const edge = best === 0 ? lo : best === N ? hi : NaN;
  return Number.isFinite(edge) && f(edge) >= f(x) ? edge : x;
}
/** Cox-Reid adjusted ML dispersion for one gene, with an optional log-normal prior centred on the trend. */
export function fitAlpha(k: ArrayLike<number>, mu: ArrayLike<number>, d: DesignInfo, minDisp: number, maxDisp: number, prior?: { logCentre: number; variance: number }): number {
  const f = (la: number) => {
    const al = Math.exp(la);
    let v = nbLogLik(k, mu, al) - crTerm(mu, al, d);
    if (prior) v -= (la - prior.logCentre) ** 2 / (2 * prior.variance);
    return v;
  };
  return Math.exp(maximiseLogAlpha(f, Math.log(minDisp), Math.log(maxDisp)));
}

/** Gamma GLM with identity link, y = a0 + a1 / mean, as in DESeq2's parametric trend; null when it fails. */
export function fitParametricTrend(means: number[], disps: number[]): { a0: number; a1: number } | null {
  let c0 = 0.1, c1 = 1;
  for (let iter = 0; iter < 12; iter++) {
    const keep: number[] = [];
    for (let i = 0; i < means.length; i++) { const r = disps[i] / (c0 + c1 / means[i]); if (r > 1e-4 && r < 15) keep.push(i); }
    if (keep.length < 3) return null;
    let a0 = c0, a1 = c1, ok = true;
    for (let it = 0; it < 50; it++) {
      let s11 = 0, s12 = 0, s22 = 0, t1 = 0, t2 = 0;
      for (const i of keep) {
        const x = 1 / means[i], mu = a0 + a1 * x;
        if (!(mu > 0)) { ok = false; break; }
        const w = 1 / (mu * mu);
        s11 += w; s12 += w * x; s22 += w * x * x; t1 += w * disps[i]; t2 += w * x * disps[i];
      }
      if (!ok) return null;
      const det = s11 * s22 - s12 * s12;
      if (!(Math.abs(det) > 0)) return null;
      const n0 = (t1 * s22 - t2 * s12) / det, n1 = (s11 * t2 - s12 * t1) / det;
      const done = Math.abs(n0 - a0) < 1e-10 * Math.abs(a0) + 1e-14 && Math.abs(n1 - a1) < 1e-10 * Math.abs(a1) + 1e-14;
      a0 = n0; a1 = n1;
      if (done) break;
    }
    if (!(a0 > 0 && a1 > 0)) return null;
    const change = Math.log(a0 / c0) ** 2 + Math.log(a1 / c1) ** 2;
    c0 = a0; c1 = a1;
    if (change < 1e-6) return { a0, a1 };
  }
  return null;
}

// ---------- lowess (Cleveland 1979; the algorithm of R's lowess, with delta) ----------
export function lowess(x: number[], y: number[], f = 2 / 3, nsteps = 3, delta?: number): number[] {
  const n = x.length;
  if (n < 2) return y.slice();
  if (delta == null) delta = 0.01 * (x[n - 1] - x[0]);
  const ys = new Array<number>(n).fill(0), rw = new Array<number>(n).fill(1), res = new Array<number>(n).fill(0);
  const ns = Math.max(2, Math.min(n, Math.floor(f * n + 1e-7)));
  const lowest = (xs: number, nleft: number, nright: number, userw: boolean): number | null => {
    const range = x[n - 1] - x[0], h = Math.max(xs - x[nleft], x[nright] - xs), h9 = 0.999 * h, h1 = 0.001 * h;
    const w = new Array<number>(n).fill(0);
    let a = 0, j = nleft;
    while (j < n) {
      w[j] = 0; const r = Math.abs(x[j] - xs);
      if (r <= h9) { w[j] = r <= h1 ? 1 : (1 - (r / h) ** 3) ** 3; if (userw) w[j] *= rw[j]; a += w[j]; } else if (x[j] > xs) break;
      j++;
    }
    const nrt = j - 1;
    if (a <= 0) return null;
    for (j = nleft; j <= nrt; j++) w[j] /= a;
    if (h > 0) {
      a = 0; for (j = nleft; j <= nrt; j++) a += w[j] * x[j];
      let c = 0; for (j = nleft; j <= nrt; j++) c += w[j] * (x[j] - a) ** 2;
      if (Math.sqrt(c) > 0.001 * range) { const b = (xs - a) / c; for (j = nleft; j <= nrt; j++) w[j] *= b * (x[j] - a) + 1; }
    }
    let out = 0; for (j = nleft; j <= nrt; j++) out += w[j] * y[j];
    return out;
  };
  for (let iter = 0; iter <= nsteps; iter++) {
    let nleft = 0, nright = ns - 1, last = -1, i = 0;
    for (;;) {
      if (nright < n - 1) {
        const d1 = x[i] - x[nleft], d2 = x[nright + 1] - x[i];
        if (d1 > d2) { nleft++; nright++; continue; }
      }
      const v = lowest(x[i], nleft, nright, iter > 0);
      ys[i] = v == null ? y[i] : v;
      if (last < i - 1) {
        const denom = x[i] - x[last];
        for (let j = last + 1; j < i; j++) { const al = (x[j] - x[last]) / denom; ys[j] = al * ys[i] + (1 - al) * ys[last]; }
      }
      last = i;
      const cut = x[last] + delta;
      for (i = last + 1; i < n; i++) {
        if (x[i] > cut) break;
        if (x[i] === x[last]) { ys[i] = ys[last]; last = i; }
      }
      i = Math.max(last + 1, i - 1);
      if (last >= n - 1) break;
    }
    for (let k = 0; k < n; k++) res[k] = y[k] - ys[k];
    if (iter >= nsteps) break;
    const sc = res.reduce((s, v) => s + Math.abs(v), 0) / n;
    const ar = res.map(Math.abs).sort((p, q) => p - q), m1 = Math.floor(n / 2);
    const cmad = n % 2 === 0 ? 3 * (ar[m1] + ar[n - m1 - 1]) : 6 * ar[m1];
    if (cmad < 1e-7 * sc) break;
    const c9 = 0.999 * cmad, c1 = 0.001 * cmad;
    for (let k = 0; k < n; k++) { const r = Math.abs(res[k]); rw[k] = r <= c1 ? 1 : r <= c9 ? (1 - (r / cmad) ** 2) ** 2 : 0; }
  }
  return ys;
}

// ---------- the pipeline ----------
export type Options = {
  norm: 'deseq2' | 'tmm'; disp: 'cr' | 'mom';
  /** Keep genes with at least this many counts summed over all samples. */
  minTotal: number; independentFiltering: boolean; alpha: number;
  /** How many genes for the PCA (by variance). */
  pcaTop: number;
  /** How p-values are adjusted for the number of genes tested: Benjamini-Hochberg (false discovery rate, the default) or Bonferroni (family-wise error). */
  padjMethod?: PAdj;
};
export const defaultOptions: Options = { norm: 'deseq2', disp: 'cr', minTotal: 10, independentFiltering: true, alpha: 0.05, pcaTop: 500 };
export type GeneRow = { gene: string; baseMean: number; log2FC: number; lfcSE: number; stat: number; pvalue: number; padj: number; dispGW: number; dispTrend: number; dispFinal: number; meanA: number; meanB: number };
export type DEResult = {
  rows: GeneRow[]; sizeFactors: number[]; sfMethod: string; nInput: number; nKept: number; nLowCount: number;
  trend: { a0: number; a1: number } | null; priorVar: number; filterCutoff: number | null; nFilteredOut: number;
  /** normalised counts of the kept genes (genes x samples) */ normed: number[][]; keptGenes: string[];
  vst: number[][]; vstMethod: 'parametric' | 'log2';
  pca: { scores: number[][]; pct: number[]; nGenes: number } | null;
  corr: number[][];
  notes: string[];
};

const MIN_DISP = 1e-8, MIN_MU = 0.5;
const groupMean = (x: ArrayLike<number>, idx: number[]) => { let s = 0; for (const j of idx) s += x[j]; return s / idx.length; };

/** Per-group NB means by Newton on the log scale (with DESeq2's tiny ridge), and the Wald test for B versus A. */
export function waldFit(k: ArrayLike<number>, sf: number[], alpha: number, d: DesignInfo) {
  const lam = 1e-6 / (LN2 * LN2);
  const one = (idx: number[]) => {
    let sk = 0, ss = 0; for (const j of idx) { sk += k[j]; ss += sf[j]; }
    let beta = Math.log(Math.max(sk / ss, 0.1));
    // As in DESeq2, fitted means are floored at 0.5 inside the iteration; stop when the deviance settles.
    const dev = (b: number) => { let D = 0; const r = 1 / alpha; for (const j of idx) { const mu = Math.max(sf[j] * Math.exp(b), MIN_MU), y = k[j]; D += 2 * ((y > 0 ? y * Math.log(y / mu) : 0) - (y + r) * Math.log((y + r) / (mu + r))); } return D; };
    let dOld = dev(beta);
    for (let it = 0; it < 100; it++) {
      let sc = -lam * beta, h = lam;
      for (const j of idx) { const mu = Math.max(sf[j] * Math.exp(beta), MIN_MU); const den = 1 + alpha * mu; sc += (k[j] - mu) / den; h += mu / den; }
      beta += Math.max(-5, Math.min(5, sc / h));
      const dn = dev(beta); const done = Math.abs(dn - dOld) / (Math.abs(dn) + 0.1) < 1e-8; dOld = dn; if (done) break;
    }
    let info = lam;
    for (const j of idx) { const mu = Math.max(sf[j] * Math.exp(beta), MIN_MU); info += mu / (1 + alpha * mu); }
    return { beta, info };
  };
  const A = one(d.a), B = one(d.b);
  const lfc = (B.beta - A.beta) / LN2, se = Math.sqrt(1 / A.info + 1 / B.info) / LN2, z = lfc / se;
  return { lfc, se, z, p: 2 * normCdf(-Math.abs(z)) };
}

/** DESeq2's independent filtering: choose the mean-count cutoff that gives the most BH rejections. */
export function independentFilter(baseMean: number[], p: number[], alpha: number, method: PAdj = 'bh'): { padj: number[]; cutoff: number | null; nOut: number } {
  const n = p.length, ok = p.map((v) => Number.isFinite(v));
  const lower = baseMean.filter((v) => v === 0).length / n, upper = 0.95;
  if (lower >= upper) return { padj: adjustP(p, method), cutoff: null, nOut: 0 };
  const theta: number[] = [], K = 50;
  for (let i = 0; i < K; i++) theta.push(lower + ((upper - lower) * i) / (K - 1));
  const cutoffs = theta.map((t) => quantile7(baseMean, t));
  const adj = (c: number) => { const pp = p.map((v, i) => (ok[i] && baseMean[i] >= c ? v : NaN)); return adjustP(pp, method); };
  const numRej = cutoffs.map((c) => adj(c).filter((v) => v < alpha).length);
  let j = 0;
  if (Math.max(...numRej) > 10) {
    const fit = lowess(theta, numRej, 1 / 5, 3);
    const resid: number[] = []; numRej.forEach((v, i) => { if (v > 0) resid.push(v - fit[i]); });
    const rmse = Math.sqrt(resid.reduce((s, v) => s + v * v, 0) / resid.length);
    const thresh = Math.max(...fit) - rmse;
    const hit = numRej.findIndex((v) => v > thresh);
    j = hit >= 0 ? hit : 0;
  }
  const padj = adj(cutoffs[j]);
  return { padj, cutoff: cutoffs[j], nOut: padj.filter((v, i) => ok[i] && !Number.isFinite(v)).length };
}

/** VST from the fitted trend (DESeq2's closed form), on normalised counts. */
export const vstValue = (q: number, a0: number, a1: number) => Math.log2((1 + a1 + 2 * a0 * q + 2 * Math.sqrt(a0 * q * (1 + a1 + a0 * q))) / (4 * a0));

/** Principal components of the samples from the genes' variance-stabilised values (centred by gene, not scaled). */
export function pcaSamples(x: number[][], top: number): { scores: number[][]; pct: number[]; nGenes: number } | null {
  const g = x.length, n = g ? x[0].length : 0;
  if (n < 2 || g < 2) return null;
  const vars = x.map((r, i) => { const m = r.reduce((s, v) => s + v, 0) / n; return { i, v: r.reduce((s, v) => s + (v - m) ** 2, 0) / (n - 1), m }; }).sort((a, b) => b.v - a.v);
  const sel = vars.slice(0, Math.min(top, g)).filter((o) => o.v > 0);
  if (sel.length < 2) return null;
  const c = sel.map((o) => x[o.i].map((v) => v - o.m)); // genes x samples, centred
  const G = Array.from({ length: n }, (_, a) => Array.from({ length: n }, (_, b) => { let s = 0; for (const r of c) s += r[a] * r[b]; return s; }));
  const { values, vectors } = jacobiEigen(G);
  const order = values.map((v, i) => i).sort((a, b) => values[b] - values[a]);
  const total = values.reduce((s, v) => s + Math.max(v, 0), 0);
  const k = Math.min(n, 4);
  const scores = Array.from({ length: n }, (_, s) => order.slice(0, k).map((o) => vectors[s][o] * Math.sqrt(Math.max(values[o], 0))));
  // fix the sign so the largest-magnitude loading is positive (reproducible)
  for (let c2 = 0; c2 < k; c2++) { let big = 0; for (let s = 0; s < n; s++) if (Math.abs(scores[s][c2]) > Math.abs(scores[big][c2])) big = s; if (scores[big][c2] < 0) for (let s = 0; s < n; s++) scores[s][c2] *= -1; }
  return { scores, pct: order.slice(0, k).map((o) => (total > 0 ? (100 * Math.max(values[o], 0)) / total : 0)), nGenes: sel.length };
}
export function jacobiEigen(A: number[][]): { values: number[]; vectors: number[][] } {
  const n = A.length, a = A.map((r) => r.slice()), v = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)));
  for (let sweep = 0; sweep < 100; sweep++) {
    let off = 0; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) off += a[i][j] ** 2;
    if (off < 1e-24) break;
    for (let p = 0; p < n - 1; p++) for (let q = p + 1; q < n; q++) {
      if (Math.abs(a[p][q]) < 1e-300) continue;
      const th = (a[q][q] - a[p][p]) / (2 * a[p][q]), t = Math.sign(th || 1) / (Math.abs(th) + Math.sqrt(th * th + 1)), c = 1 / Math.sqrt(t * t + 1), s = t * c;
      for (let k = 0; k < n; k++) { const akp = a[k][p], akq = a[k][q]; a[k][p] = c * akp - s * akq; a[k][q] = s * akp + c * akq; }
      for (let k = 0; k < n; k++) { const apk = a[p][k], aqk = a[q][k]; a[p][k] = c * apk - s * aqk; a[q][k] = s * apk + c * aqk; }
      for (let k = 0; k < n; k++) { const vkp = v[k][p], vkq = v[k][q]; v[k][p] = c * vkp - s * vkq; v[k][q] = s * vkp + c * vkq; }
    }
  }
  return { values: a.map((r, i) => r[i]), vectors: v };
}
export function pearson(x: ArrayLike<number>, y: ArrayLike<number>): number {
  const n = x.length; let mx = 0, my = 0;
  for (let i = 0; i < n; i++) { mx += x[i]; my += y[i]; }
  mx /= n; my /= n;
  let sxy = 0, sxx = 0, syy = 0;
  for (let i = 0; i < n; i++) { const a = x[i] - mx, b = y[i] - my; sxy += a * b; sxx += a * a; syy += b * b; }
  return sxy / Math.sqrt(sxx * syy);
}

/** Run the whole analysis. `group[j]` is 0 (reference) or 1 (compared) for sample j. */
export function runDE(p: Parsed, group: number[], opt: Options = defaultOptions, progress?: (frac: number, what: string) => void): DEResult {
  const n = p.samples.length, d: DesignInfo = { a: [], b: [] };
  group.forEach((g, j) => (g === 0 ? d.a : d.b).push(j));
  if (d.a.length < 2 || d.b.length < 2) throw new Error('Each group needs at least 2 samples: with one sample there is no way to tell real differences from noise. Three or more per group is much better.');
  const notes: string[] = [];
  const prog = progress ?? (() => {});
  // size factors
  prog(0.02, 'Size factors');
  let sf: number[], sfMethod: string;
  if (opt.norm === 'tmm') {
    const t = tmmFactors(p.counts), eff = t.factors.map((f, j) => f * t.libSize[j]), g = Math.exp(eff.reduce((s, v) => s + Math.log(v), 0) / n);
    sf = eff.map((v) => v / g); sfMethod = `TMM (reference sample ${p.samples[t.ref]})`;
  } else {
    const r = sizeFactorsRatio(p.counts); sf = r.sf; sfMethod = r.method === 'ratio' ? 'median of ratios' : 'median of ratios, zeros ignored (no gene was non-zero in every sample)';
    if (r.method === 'poscounts') notes.push('No gene had a count above 0 in every sample, so size factors ignore zeros (DESeq2 "poscounts"). Check your data.');
  }
  // filter low counts
  const keep: number[] = [];
  p.counts.forEach((r, i) => { if (r.reduce((s, v) => s + v, 0) >= Math.max(1, opt.minTotal)) keep.push(i); });
  const nKept = keep.length;
  if (nKept < 10) throw new Error(`Only ${nKept} gene${nKept === 1 ? '' : 's'} pass the low-count filter. Lower the minimum total count, or check that the table holds raw counts.`);
  const counts = keep.map((i) => p.counts[i]), genes = keep.map((i) => p.genes[i]);
  const normed = counts.map((r) => r.map((v, j) => v / sf[j]));
  const baseMean = normed.map((r) => r.reduce((s, v) => s + v, 0) / n);
  // rough and moments starting values; group-mean mu
  prog(0.1, 'Dispersions');
  const invSf = sf.reduce((s, v) => s + 1 / v, 0) / n;
  const mus = counts.map((_, i) => { const ma = groupMean(normed[i], d.a), mb = groupMean(normed[i], d.b); return sf.map((s, j) => Math.max(s * (group[j] === 0 ? ma : mb), MIN_MU)); });
  const maxDisp = Math.max(10, n);
  const gw = new Array<number>(nKept);
  for (let i = 0; i < nKept; i++) {
    const nm = normed[i], mu = mus[i];
    if (opt.disp === 'mom') {
      let rough = 0; for (let j = 0; j < n; j++) { const y = Math.max(mu[j] / sf[j], 1); rough += ((nm[j] - y) ** 2 - y) / ((n - 2) * y * y); }
      const m = baseMean[i], v = nm.reduce((s, x) => s + (x - m) ** 2, 0) / (n - 1);
      const mom = m > 0 ? (v - invSf * m) / (m * m) : 0;
      gw[i] = Math.min(maxDisp, Math.max(MIN_DISP, Math.min(Math.max(rough, 0), Math.max(mom, 0)) || MIN_DISP));
    } else gw[i] = Math.min(maxDisp, Math.max(MIN_DISP, fitAlpha(counts[i], mu, d, MIN_DISP, maxDisp)));
    if (i % 1000 === 0) prog(0.1 + 0.4 * (i / nKept), 'Dispersions');
  }
  // trend
  prog(0.5, 'Trend and shrinkage');
  const use: number[] = []; for (let i = 0; i < nKept; i++) if (gw[i] > 100 * MIN_DISP && baseMean[i] > 0) use.push(i);
  let trend = use.length >= 10 ? fitParametricTrend(use.map((i) => baseMean[i]), use.map((i) => gw[i])) : null;
  let fitted: number[];
  if (trend) fitted = baseMean.map((m) => trend!.a0 + trend!.a1 / m);
  else {
    const g = use.length ? use.map((i) => gw[i]) : gw.slice();
    const mdisp = g.reduce((s, v) => s + v, 0) / g.length;
    fitted = baseMean.map(() => mdisp);
    notes.push('The dispersion trend could not be fitted as a curve (too few genes or a poor fit), so a single average dispersion is used as the trend.');
  }
  const resid = use.map((i) => Math.log(gw[i]) - Math.log(fitted[i]));
  const df = n - 2;
  const varLog = resid.length ? mad(resid) ** 2 : 0.25;
  const priorVar = Math.max(varLog - trigamma(df / 2), 0.25);
  if (df <= 3) notes.push(`With only ${df} residual degrees of freedom the spread of the dispersions is hard to estimate; DESeq2 uses a simulation there, this tool a formula, so results can differ more from DESeq2.`);
  const final = new Array<number>(nKept);
  const sdLog = Math.sqrt(varLog);
  for (let i = 0; i < nKept; i++) {
    const map = Math.min(maxDisp, Math.max(MIN_DISP, fitAlpha(counts[i], mus[i], d, MIN_DISP, maxDisp, { logCentre: Math.log(fitted[i]), variance: priorVar })));
    // genes far above the trend keep their own estimate (DESeq2 does not shrink them)
    final[i] = Math.log(gw[i]) > Math.log(fitted[i]) + 2 * sdLog ? gw[i] : map;
    if (i % 1000 === 0) prog(0.5 + 0.25 * (i / nKept), 'Trend and shrinkage');
  }
  // Wald
  prog(0.78, 'Testing');
  const lfc = new Array<number>(nKept), se = new Array<number>(nKept), z = new Array<number>(nKept), pv = new Array<number>(nKept);
  for (let i = 0; i < nKept; i++) {
    const w = waldFit(counts[i], sf, final[i], d);
    lfc[i] = w.lfc; se[i] = w.se; z[i] = w.z; pv[i] = w.p;
    if (i % 2000 === 0) prog(0.78 + 0.1 * (i / nKept), 'Testing');
  }
  prog(0.88, 'Adjusting p-values');
  let padj: number[], cutoff: number | null = null, nOut = 0;
  if (opt.independentFiltering) { const r = independentFilter(baseMean, pv, opt.alpha, opt.padjMethod); padj = r.padj; cutoff = r.cutoff; nOut = r.nOut; } else padj = adjustP(pv, opt.padjMethod);
  // VST and plots
  prog(0.92, 'Figures');
  let vst: number[][], vstMethod: 'parametric' | 'log2';
  if (trend) { const { a0, a1 } = trend; vst = normed.map((r) => r.map((q) => vstValue(q, a0, a1))); vstMethod = 'parametric'; }
  else { vst = normed.map((r) => r.map((q) => Math.log2(q + 1))); vstMethod = 'log2'; }
  const pca = pcaSamples(vst, opt.pcaTop);
  const corr = Array.from({ length: n }, (_, a) => Array.from({ length: n }, (_, b) => (a === b ? 1 : NaN)));
  const col = (j: number) => Float64Array.from(vst, (r) => r[j]);
  const cols = Array.from({ length: n }, (_, j) => col(j));
  for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) corr[a][b] = corr[b][a] = pearson(cols[a], cols[b]);
  const rows: GeneRow[] = genes.map((g, i) => ({
    gene: g, baseMean: baseMean[i], log2FC: lfc[i], lfcSE: se[i], stat: z[i], pvalue: pv[i], padj: padj[i],
    dispGW: gw[i], dispTrend: fitted[i], dispFinal: final[i], meanA: groupMean(normed[i], d.a), meanB: groupMean(normed[i], d.b),
  }));
  prog(1, 'Done');
  return { rows, sizeFactors: sf, sfMethod, nInput: p.genes.length, nKept, nLowCount: p.genes.length - nKept, trend, priorVar, filterCutoff: cutoff, nFilteredOut: nOut, normed, keptGenes: genes, vst, vstMethod, pca, corr, notes };
}

// ---------- the built-in example ----------
export function mulberry(seed: number) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function normal(u: () => number) { return Math.sqrt(-2 * Math.log(1 - u())) * Math.cos(2 * Math.PI * u()); }
function gammaDraw(shape: number, u: () => number): number {
  if (shape < 1) return gammaDraw(shape + 1, u) * Math.pow(u(), 1 / shape);
  const d = shape - 1 / 3, c = 1 / Math.sqrt(9 * d);
  for (;;) { let x: number, v: number; do { x = normal(u); v = 1 + c * x; } while (v <= 0); v = v * v * v; const w = u(); if (w < 1 - 0.0331 * x ** 4 || Math.log(w) < 0.5 * x * x + d * (1 - v + Math.log(v))) return d * v; }
}
function poisson(l: number, u: () => number): number {
  if (l < 30) { const L = Math.exp(-l); let k = 0, p = 1; do { k++; p *= u(); } while (p > L); return k - 1; }
  return Math.max(0, Math.round(l + Math.sqrt(l) * normal(u)));
}
/** A simulated two-group experiment (control vs treated, `per` samples each) with a dispersion trend and about 12% truly changed genes. */
export function exampleCounts(nGenes = 2000, per = 4, seed = 20261208): string {
  const u = mulberry(seed), n = per * 2;
  const lib = Array.from({ length: n }, () => 0.7 + 0.8 * u());
  const names = Array.from({ length: n }, (_, j) => (j < per ? `ctrl${j + 1}` : `treat${j - per + 1}`));
  const lines = [['gene', ...names].join('\t')];
  for (let g = 0; g < nGenes; g++) {
    const base = Math.exp(1.5 + 2.6 * (-Math.log(1 - u()) ) ** 0.8 * 0.9);
    const disp = 0.02 + 1.2 / Math.sqrt(base + 3);
    const de = u() < 0.12, fc = de ? (u() < 0.5 ? -1 : 1) * (0.7 + 1.8 * u()) : 0;
    const row: number[] = [];
    for (let j = 0; j < n; j++) {
      const mu = base * lib[j] * 2 ** (j >= per ? fc : 0);
      const lam = gammaDraw(1 / disp, u) * disp * mu;
      row.push(poisson(lam, u));
    }
    lines.push([`GENE${String(g + 1).padStart(4, '0')}`, ...row].join('\t'));
  }
  return lines.join('\n');
}
