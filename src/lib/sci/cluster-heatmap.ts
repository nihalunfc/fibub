// Cluster heatmap: transform a matrix, cluster its rows and columns, order the leaves and colour the cells.
// Linkage is src/lib/sci/ordination.ts `cluster` (scipy.cluster.hierarchy.linkage rows). Plain maths, no DOM.
import { cluster, cutTree, type Linkage } from './ordination.ts';

export type Metric = 'euclidean' | 'correlation' | 'manhattan';
export type Scale = 'none' | 'row' | 'col';
export type { Linkage };

/** Replace blanks (NaN) by the mean of their row, so distances can be worked out. Returns how many were filled. */
export function fillBlanks(M: number[][]): { M: number[][]; filled: number } {
  let filled = 0;
  const out = M.map((r) => {
    const ok = r.filter(Number.isFinite), mu = ok.length ? ok.reduce((s, v) => s + v, 0) / ok.length : 0;
    return r.map((v) => (Number.isFinite(v) ? v : (filled++, mu)));
  });
  return { M: out, filled };
}

/** log2(x + pseudo) for every cell; cells at or below -pseudo become NaN. */
export const log2Transform = (M: number[][], pseudo = 1) => M.map((r) => r.map((v) => (v + pseudo > 0 ? Math.log2(v + pseudo) : NaN)));

/** Z-score each row or column (sample sd, n-1); a constant line becomes zeros. */
export function zScore(M: number[][], by: 'row' | 'col'): number[][] {
  const T = by === 'row' ? M : transpose(M);
  const Z = T.map((r) => {
    const ok = r.filter(Number.isFinite), n = ok.length, mu = ok.reduce((s, v) => s + v, 0) / (n || 1);
    const sd = n > 1 ? Math.sqrt(ok.reduce((s, v) => s + (v - mu) ** 2, 0) / (n - 1)) : 0;
    return r.map((v) => (!Number.isFinite(v) ? NaN : sd > 0 ? (v - mu) / sd : 0));
  });
  return by === 'row' ? Z : transpose(Z);
}
export const transpose = (M: number[][]) => (M.length ? M[0].map((_, j) => M.map((r) => r[j])) : []);

export function distanceMatrix(rows: number[][], metric: Metric): number[][] {
  const n = rows.length, D = Array.from({ length: n }, () => new Array(n).fill(0));
  const cen = metric === 'correlation' ? rows.map((r) => { const mu = r.reduce((s, v) => s + v, 0) / r.length; return r.map((v) => v - mu); }) : rows;
  const nrm = metric === 'correlation' ? cen.map((r) => Math.sqrt(r.reduce((s, v) => s + v * v, 0))) : [];
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
    let d = 0; const a = cen[i], b = cen[j];
    if (metric === 'euclidean') { for (let k = 0; k < a.length; k++) d += (a[k] - b[k]) ** 2; d = Math.sqrt(d); }
    else if (metric === 'manhattan') { for (let k = 0; k < a.length; k++) d += Math.abs(a[k] - b[k]); }
    else { let s = 0; for (let k = 0; k < a.length; k++) s += a[k] * b[k]; d = nrm[i] > 0 && nrm[j] > 0 ? Math.max(0, 1 - s / (nrm[i] * nrm[j])) : 1; }
    D[i][j] = D[j][i] = d;
  }
  return D;
}

/** Linkage rows [a, b, height, size] like scipy; Ward needs Euclidean distances. */
export function linkage(rows: number[][], metric: Metric, method: Linkage): number[][] {
  if (rows.length < 2) return [];
  return cluster(distanceMatrix(rows, metric), method);
}

export type Node = { id: number; left?: Node; right?: Node; h: number; size: number };
export function tree(Z: number[][], n: number): Node {
  const nodes: Node[] = Array.from({ length: n }, (_, i) => ({ id: i, h: 0, size: 1 }));
  Z.forEach(([a, b, h, s], k) => nodes.push({ id: n + k, left: nodes[a], right: nodes[b], h, size: s }));
  return nodes[nodes.length - 1];
}
/** Leaf order, top to bottom (left child first, like scipy.cluster.hierarchy.dendrogram). */
export function leafOrder(root: Node): number[] {
  const out: number[] = [], st = [root];
  while (st.length) { const t = st.pop()!; if (t.left && t.right) { st.push(t.right, t.left); } else out.push(t.id); }
  return out;
}

/** Segments of a dendrogram: each merge is an elbow. Leaves sit at positions 0..n-1 in leaf order. */
export function dendrogramSegments(root: Node, order: number[]): { x: number; y1: number; y2: number; h1: number; h2: number }[] {
  const pos = new Map(order.map((id, i) => [id, i])), segs: any[] = [];
  const at = new Map<Node, number>();
  const walk = (t: Node): number => {
    if (!t.left || !t.right) return pos.get(t.id)!;
    const a = walk(t.left), b = walk(t.right);
    segs.push({ x: t.h, y1: a, y2: b, h1: t.left.h, h2: t.right.h });
    const m = (a + b) / 2; at.set(t, m); return m;
  };
  walk(root);
  return segs;
}

/** k-means (k-means++ start, 20 tries, fixed seed) on rows; returns group 1..k per row, groups numbered by first appearance. */
export function kmeans(X: number[][], k: number, seed = 7): number[] {
  const n = X.length; if (k >= n) return X.map((_, i) => i + 1); if (k < 2) return X.map(() => 1);
  let s = seed >>> 0; const rnd = () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const d2 = (a: number[], b: number[]) => { let d = 0; for (let i = 0; i < a.length; i++) d += (a[i] - b[i]) ** 2; return d; };
  let best: number[] = [], bestSse = Infinity;
  for (let t = 0; t < 20; t++) {
    const C = [X[Math.floor(rnd() * n)].slice()];
    while (C.length < k) { const w = X.map((x) => Math.min(...C.map((c) => d2(x, c)))); const tot = w.reduce((a, b) => a + b, 0); let r = rnd() * tot, i = 0; while (i < n - 1 && (r -= w[i]) > 0) i++; C.push(X[i].slice()); }
    let lab = new Array(n).fill(-1);
    for (let it = 0; it < 100; it++) {
      let moved = false;
      for (let i = 0; i < n; i++) { let bj = 0, bd = Infinity; for (let j = 0; j < k; j++) { const d = d2(X[i], C[j]); if (d < bd) { bd = d; bj = j; } } if (lab[i] !== bj) { lab[i] = bj; moved = true; } }
      if (!moved) break;
      for (let j = 0; j < k; j++) { const m = X.filter((_, i) => lab[i] === j); if (m.length) C[j] = X[0].map((_, c) => m.reduce((a, r) => a + r[c], 0) / m.length); }
    }
    const sse = X.reduce((a, x, i) => a + d2(x, C[lab[i]]), 0);
    if (sse < bestSse - 1e-12) { bestSse = sse; best = lab.slice(); }
  }
  const map = new Map<number, number>();
  return best.map((l) => { if (!map.has(l)) map.set(l, map.size + 1); return map.get(l)!; });
}

export { cutTree };

/** Colour scales for a heatmap. Values are mapped from [lo, hi]; diverging scales centre on 0 or the middle. */
export type Palette = 'diverging' | 'viridis' | 'greys';
const VIR = [[68, 1, 84], [59, 82, 139], [33, 145, 140], [94, 201, 98], [253, 231, 37]];
const mix = (a: number[], b: number[], t: number) => a.map((v, i) => v + (b[i] - v) * t);
const hex = (c: number[]) => '#' + c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
export function colorFor(v: number, lo: number, hi: number, pal: Palette): string {
  if (!Number.isFinite(v)) return '#e5e5e5';
  if (pal === 'diverging') {
    const m = Math.max(Math.abs(lo), Math.abs(hi)) || 1, t = Math.max(-1, Math.min(1, v / m));
    return hex(t < 0 ? mix([247, 247, 247], [33, 102, 172], -t) : mix([247, 247, 247], [178, 24, 43], t));
  }
  const t = hi > lo ? Math.max(0, Math.min(1, (v - lo) / (hi - lo))) : 0.5;
  if (pal === 'greys') return hex(mix([250, 250, 250], [20, 20, 20], t));
  const p = t * (VIR.length - 1), i = Math.min(VIR.length - 2, Math.floor(p));
  return hex(mix(VIR[i], VIR[i + 1], p - i));
}

/** Re-ordered matrix as CSV text (comma separated, quoted when needed). */
export function orderedCsv(rowNames: string[], colNames: string[], M: number[][], rowOrder: number[], colOrder: number[], extra?: { name: string; v: number[] }): string {
  const q = (s: string | number) => { const t = String(s); return /[",\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t; };
  const head = ['', ...colOrder.map((j) => colNames[j])]; if (extra) head.push(extra.name);
  const lines = [head.map(q).join(',')];
  for (const i of rowOrder) lines.push([rowNames[i], ...colOrder.map((j) => (Number.isFinite(M[i][j]) ? +M[i][j].toPrecision(10) : '')), ...(extra ? [extra.v[i]] : [])].map(q).join(','));
  return lines.join('\n');
}
