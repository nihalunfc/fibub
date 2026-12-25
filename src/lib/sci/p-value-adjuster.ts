// Multiple-testing corrections, written to match R's p.adjust() (Bonferroni, Holm, Hochberg, Hommel,
// Benjamini-Hochberg, Benjamini-Yekutieli) plus Sidak and Storey's q-value with a fixed lambda.
// Plain TypeScript, no DOM. Checked in tests/sci-tools/p-value-adjuster.mjs.
import { parseTable, num } from './num.ts';

export type Method = 'bonferroni' | 'holm' | 'sidak' | 'hochberg' | 'hommel' | 'bh' | 'by' | 'storey';
export const METHODS: { id: Method; name: string; kind: 'FWER' | 'FDR'; line: string }[] = [
  { id: 'bonferroni', name: 'Bonferroni', kind: 'FWER', line: 'Multiplies each p by the number of tests. Simple and safe, but the strictest.' },
  { id: 'holm', name: 'Holm', kind: 'FWER', line: 'Step-down version of Bonferroni. Always at least as powerful, with the same guarantee.' },
  { id: 'sidak', name: 'Šidák', kind: 'FWER', line: '1 − (1 − p)^m. A hair less strict than Bonferroni when the tests are independent.' },
  { id: 'hochberg', name: 'Hochberg', kind: 'FWER', line: 'Step-up. A little more powerful than Holm; needs independent or positively related tests.' },
  { id: 'hommel', name: 'Hommel', kind: 'FWER', line: 'The most powerful of these, same assumption as Hochberg. Slower for thousands of tests.' },
  { id: 'bh', name: 'Benjamini-Hochberg', kind: 'FDR', line: 'Controls the share of false discoveries among the hits (FDR). The usual choice for many tests.' },
  { id: 'by', name: 'Benjamini-Yekutieli', kind: 'FDR', line: 'FDR control for any dependence between tests. Safer and more conservative than BH.' },
  { id: 'storey', name: 'Storey q-value', kind: 'FDR', line: 'FDR that also estimates how many tests are truly null (π0, from the p above λ). More powerful than BH when many tests are real.' },
];

const order = (p: number[], decreasing = false) => p.map((_, i) => i).sort((a, b) => (decreasing ? p[b] - p[a] : p[a] - p[b]) || a - b);
const unorder = (o: number[]) => { const r = new Array<number>(o.length); o.forEach((v, i) => (r[v] = i)); return r; };

/** Adjusted p-values, in the order given. Same results as R's p.adjust(p, method). Storey needs `lambda`. */
export function adjust(p: number[], method: Method, lambda = 0.5, nTests?: number): number[] {
  const lp = p.length, n = nTests ?? lp;
  if (!lp) return [];
  if (n < lp) throw new Error('The number of tests cannot be smaller than the number of p-values.');
  if (method === 'bonferroni') return p.map((x) => Math.min(1, n * x));
  if (method === 'sidak') return p.map((x) => Math.min(1, 1 - (1 - x) ** n));
  if (lp <= 1 && method !== 'storey') return p.map((x) => Math.min(1, x));
  if (method === 'holm') {
    const o = order(p); let run = 0; const out = new Array<number>(lp);
    o.forEach((idx, k) => { run = Math.max(run, (n - k) * p[idx]); out[idx] = Math.min(1, run); });
    return out;
  }
  if (method === 'hochberg') {
    const o = order(p, true); let run = Infinity; const out = new Array<number>(lp);
    o.forEach((idx, k) => { run = Math.min(run, (n - (lp - k) + 1) * p[idx]); out[idx] = Math.min(1, run); });
    return out;
  }
  if (method === 'bh' || method === 'by') {
    const q = method === 'by' ? Array.from({ length: n }, (_, i) => 1 / (i + 1)).reduce((s, v) => s + v, 0) : 1;
    const o = order(p, true); let run = Infinity; const out = new Array<number>(lp);
    o.forEach((idx, k) => { const i = lp - k; run = Math.min(run, ((q * n) / i) * p[idx]); out[idx] = Math.min(1, run); });
    return out;
  }
  if (method === 'hommel') return hommel(p, n);
  return storey(p, lambda).q;
}

function hommel(pIn: number[], n: number): number[] {
  const lp = pIn.length;
  if (n === 2) return adjust(pIn, 'hochberg', 0, n);
  const p = pIn.slice(); while (p.length < n) p.push(1);
  const o = order(p), ro = unorder(o), ps = o.map((i) => p[i]);
  let m0 = Infinity; for (let i = 0; i < n; i++) m0 = Math.min(m0, (n * ps[i]) / (i + 1));
  const q = new Array<number>(n).fill(m0); let pa = new Array<number>(n).fill(m0);
  for (let m = n - 1; m >= 2; m--) {
    const n1 = n - m + 1; // i1 = 1..n1, i2 = n1+1..n
    let q1 = Infinity;
    for (let j = n1; j < n; j++) q1 = Math.min(q1, (m * ps[j]) / (j - n1 + 2)); // i2 index j (0-based) pairs with 2..m
    for (let i = 0; i < n1; i++) q[i] = Math.min(m * ps[i], q1);
    for (let i = n1; i < n; i++) q[i] = q[n1 - 1];
    pa = pa.map((v, i) => Math.max(v, q[i]));
  }
  const res = pa.map((v, i) => Math.max(v, ps[i]));
  return Array.from({ length: lp }, (_, i) => Math.min(1, res[ro[i]]));
}

/** Storey's q-values: π0 = (share of p above λ) / (1 − λ), capped at 1; q = π0 · m · p / rank, made monotone. */
export function storey(p: number[], lambda = 0.5) {
  const m = p.length;
  if (!(lambda >= 0 && lambda < 1)) throw new Error('λ must be at least 0 and below 1.');
  const above = p.filter((x) => x > lambda).length;
  let pi0 = above / (m * (1 - lambda));
  if (!(pi0 > 0)) throw new Error('No p-value is above λ, so the share of true nulls cannot be estimated. Lower λ (for example 0.25) or use Benjamini-Hochberg.');
  pi0 = Math.min(1, pi0);
  const o = order(p, true); let run = Infinity; const q = new Array<number>(m);
  o.forEach((idx, k) => { const rank = m - k; run = Math.min(run, (pi0 * m * p[idx]) / rank); q[idx] = Math.min(1, run); });
  return { q, pi0 };
}

export type Item = { label: string; p: number; line: number };
export type Parsed = { items: Item[]; skipped: number; header: boolean };

/** Reads p-values pasted one per line, optionally with a label in another column ("gene, p" or "p, gene"). Accepts "<0.001" and "p=0.03". */
export function parse(text: string): Parsed {
  const rows = parseTable(text);
  const cell = (c: string) => { const t = c.trim().replace(/^p\s*[=<]?\s*/i, '').replace(/^[<≤]\s*/, ''); const v = num(t); return v; };
  const width = rows.length ? Math.max(...rows.map((r) => r.length)) : 0;
  // The p column: the last column where most cells are numbers between 0 and 1.
  let col = -1, best = 0;
  for (let j = 0; j < width; j++) {
    const ok = rows.filter((r) => { const v = cell(r[j] ?? ''); return v >= 0 && v <= 1; }).length;
    if (ok >= best && ok > 0) { best = ok; col = j; }
  }
  const items: Item[] = []; let skipped = 0, header = false;
  rows.forEach((r, i) => {
    const v = col >= 0 ? cell(r[col] ?? '') : NaN;
    if (v >= 0 && v <= 1) {
      const lab = r.filter((_, j) => j !== col).join(' ').trim();
      items.push({ label: lab || `Test ${items.length + 1}`, p: v, line: i + 1 });
    } else if (i === 0 && width > 0) header = true; else skipped++;
  });
  return { items, skipped, header };
}

export type Row = { label: string; p: number; adj: number; sig: boolean };
export function run(items: Item[], method: Method, alpha: number, lambda = 0.5): { rows: Row[]; pi0?: number; nSig: number } {
  const p = items.map((x) => x.p);
  const adj = adjust(p, method, lambda);
  const rows = items.map((x, i) => ({ label: x.label, p: x.p, adj: adj[i], sig: adj[i] <= alpha }));
  return { rows, pi0: method === 'storey' ? storey(p, lambda).pi0 : undefined, nSig: rows.filter((r) => r.sig).length };
}
