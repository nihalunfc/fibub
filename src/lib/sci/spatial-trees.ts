// Quadtree, k-d tree, nearest-neighbour and range search with work counters, Barnes-Hut forces and Morton codes (no DOM).
export type P2 = [number, number];
export const MAX_DEPTH = 24;
export function mulberry32(seed: number) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export type Box = [number, number, number, number]; // x0, y0, x1, y1

// ---------- point sets in the unit square ----------
export type Kind = 'uniform' | 'clusters' | 'line' | 'dupes' | 'grid';
export function makePoints(kind: Kind, n: number, seed = 1): P2[] {
  const r = mulberry32(seed), o: P2[] = [], cl = (v: number) => Math.min(0.999, Math.max(0.001, v));
  const g = () => Math.sqrt(-2 * Math.log(Math.max(r(), 1e-12))) * Math.cos(2 * Math.PI * r());
  const centres: P2[] = [[0.2, 0.25], [0.75, 0.2], [0.5, 0.6], [0.2, 0.8], [0.85, 0.8]];
  const spots: P2[] = [[0.3, 0.3], [0.7, 0.4], [0.5, 0.8], [0.15, 0.6]];
  for (let i = 0; i < n; i++) {
    if (kind === 'uniform') o.push([r(), r()]);
    else if (kind === 'grid') { const m = Math.max(1, Math.ceil(Math.sqrt(n))); o.push([(Math.floor(i / m) + 0.5) / m, ((i % m) + 0.5) / m]); }
    else if (kind === 'clusters') { const c = centres[Math.floor(r() * centres.length)]; o.push([cl(c[0] + 0.04 * g()), cl(c[1] + 0.04 * g())]); }
    else if (kind === 'line') { const t = (i + 0.5) / n; o.push([t, t]); }
    else o.push([...spots[Math.floor(r() * spots.length)]] as P2);
  }
  return o;
}
export function uniformD(n: number, d: number, seed = 1): number[][] { const r = mulberry32(seed); return Array.from({ length: n }, () => Array.from({ length: d }, () => r())); }

// ---------- quadtree (point region) ----------
export type QNode = { box: Box; depth: number; pts: number[]; kids: QNode[] | null };
export type Quad = { root: QNode; depth: number; nodes: number; leaves: number; overfull: number; cap: number };
function split(n: QNode, P: P2[], cap: number, st: { depth: number; nodes: number }) {
  const [x0, y0, x1, y1] = n.box, mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
  n.kids = [[x0, y0, mx, my], [mx, y0, x1, my], [x0, my, mx, y1], [mx, my, x1, y1]].map((b) => ({ box: b as Box, depth: n.depth + 1, pts: [], kids: null }));
  st.nodes += 4; st.depth = Math.max(st.depth, n.depth + 1);
  const old = n.pts; n.pts = [];
  for (const i of old) put(n, i, P, cap, st);
}
function put(n: QNode, i: number, P: P2[], cap: number, st: { depth: number; nodes: number }) {
  if (n.kids) { const [x0, y0, x1, y1] = n.box, mx = (x0 + x1) / 2, my = (y0 + y1) / 2; put(n.kids[(P[i][0] >= mx ? 1 : 0) + (P[i][1] >= my ? 2 : 0)], i, P, cap, st); return; }
  n.pts.push(i); if (n.pts.length > cap && n.depth < MAX_DEPTH) split(n, P, cap, st);
}
export function buildQuad(P: P2[], cap = 1): Quad {
  const root: QNode = { box: [0, 0, 1, 1], depth: 0, pts: [], kids: null }, st = { depth: 0, nodes: 1 };
  for (let i = 0; i < P.length; i++) put(root, i, P, Math.max(1, cap), st);
  let leaves = 0, over = 0; (function walk(n: QNode) { if (n.kids) n.kids.forEach(walk); else { leaves++; if (n.pts.length > cap) over++; } })(root);
  return { root, depth: st.depth, nodes: st.nodes, leaves, overfull: over, cap };
}
export function quadLeaves(q: Quad): QNode[] { const o: QNode[] = []; (function w(n: QNode) { if (n.kids) n.kids.forEach(w); else o.push(n); })(q.root); return o; }

// ---------- k-d tree (any number of dimensions) ----------
export type KNode = { idx: number; axis: number; left: KNode | null; right: KNode | null; lo: number[]; hi: number[] };
export type Kd = { root: KNode | null; depth: number; nodes: number; d: number };
const inf = (d: number, v: number) => new Array(d).fill(v);
/** Balanced k-d tree: split at the median along axes in turn. Depth is ceil(log2(n + 1)). */
export function buildKdMedian(P: number[][], d = 2, box?: Box): Kd {
  let nodes = 0, depth = 0;
  const lo0 = inf(d, 0), hi0 = inf(d, 1); if (box && d >= 2) { lo0[0] = box[0]; lo0[1] = box[1]; hi0[0] = box[2]; hi0[1] = box[3]; }
  const rec = (ids: number[], ax: number, dep: number, lo: number[], hi: number[]): KNode | null => {
    if (!ids.length) return null; nodes++; depth = Math.max(depth, dep + 1);
    ids.sort((a, b) => P[a][ax] - P[b][ax] || a - b); const m = ids.length >> 1, v = P[ids[m]][ax], nx = (ax + 1) % d;
    const hl = hi.slice(); hl[ax] = v; const lr = lo.slice(); lr[ax] = v;
    return { idx: ids[m], axis: ax, lo, hi, left: rec(ids.slice(0, m), nx, dep + 1, lo, hl), right: rec(ids.slice(m + 1), nx, dep + 1, lr, hi) };
  };
  const root = rec(P.map((_, i) => i), 0, 0, lo0, hi0); return { root, depth, nodes, d };
}
/** Naive k-d tree: insert the points one by one in the order given. Sorted input makes it a chain. */
export function buildKdInsert(P: number[][], d = 2, box?: Box): Kd {
  const lo0 = inf(d, 0), hi0 = inf(d, 1); if (box && d >= 2) { lo0[0] = box[0]; lo0[1] = box[1]; hi0[0] = box[2]; hi0[1] = box[3]; }
  let root: KNode | null = null, depth = 0, nodes = 0;
  for (let i = 0; i < P.length; i++) {
    nodes++;
    if (!root) { root = { idx: i, axis: 0, left: null, right: null, lo: lo0, hi: hi0 }; depth = 1; continue; }
    let cur = root, dep = 1;
    for (;;) {
      const ax = cur.axis, v = P[cur.idx][ax], goLeft = P[i][ax] < v, nx = (ax + 1) % d; dep++;
      const nxt = goLeft ? cur.left : cur.right;
      if (nxt) { cur = nxt; continue; }
      const lo = cur.lo.slice(), hi = cur.hi.slice(); if (goLeft) hi[ax] = v; else lo[ax] = v;
      const nn: KNode = { idx: i, axis: nx, left: null, right: null, lo, hi }; if (goLeft) cur.left = nn; else cur.right = nn; break;
    }
    if (dep > depth) depth = dep;
  }
  return { root, depth, nodes, d };
}
const dist2 = (a: number[], b: number[]) => { let s = 0; for (let k = 0; k < a.length; k++) { const t = a[k] - b[k]; s += t * t; } return s; };

export type NNResult = { best: number; d2: number; visited: number; dists: number; pruned: number; visitedNodes: number[]; prunedBoxes: Box[]; visitedBoxes: Box[] };
const boxOf = (lo: number[], hi: number[]): Box => [lo[0], lo[1], hi[0], hi[1]];
export function nnKd(t: Kd, P: number[][], q: number[], trace = false): NNResult {
  const r: NNResult = { best: -1, d2: Infinity, visited: 0, dists: 0, pruned: 0, visitedNodes: [], prunedBoxes: [], visitedBoxes: [] };
  const go = (n: KNode | null) => {
    if (!n) return; r.visited++; if (trace) { r.visitedNodes.push(n.idx); r.visitedBoxes.push(boxOf(n.lo, n.hi)); }
    const d2 = dist2(P[n.idx], q); r.dists++; if (d2 < r.d2) { r.d2 = d2; r.best = n.idx; }
    const diff = q[n.axis] - P[n.idx][n.axis], near = diff < 0 ? n.left : n.right, far = diff < 0 ? n.right : n.left;
    go(near);
    if (far) { if (diff * diff < r.d2) go(far); else { r.pruned++; if (trace) r.prunedBoxes.push(boxOf(far.lo, far.hi)); } }
  };
  go(t.root); return r;
}
export function nnQuad(t: Quad, P: P2[], q: P2, trace = false): NNResult {
  const r: NNResult = { best: -1, d2: Infinity, visited: 0, dists: 0, pruned: 0, visitedNodes: [], prunedBoxes: [], visitedBoxes: [] };
  const bd = (b: Box) => { const dx = Math.max(b[0] - q[0], 0, q[0] - b[2]), dy = Math.max(b[1] - q[1], 0, q[1] - b[3]); return dx * dx + dy * dy; };
  const go = (n: QNode) => {
    r.visited++; if (trace) r.visitedBoxes.push(n.box);
    if (!n.kids) { for (const i of n.pts) { const d2 = dist2(P[i], q); r.dists++; if (trace) r.visitedNodes.push(i); if (d2 < r.d2) { r.d2 = d2; r.best = i; } } return; }
    const ks = n.kids.map((k) => ({ k, d: bd(k.box) })).sort((a, b) => a.d - b.d);
    for (const { k, d } of ks) { if (d < r.d2) go(k); else { r.pruned++; if (trace) r.prunedBoxes.push(k.box); } }
  };
  go(t.root); return r;
}
export function bruteNN(P: number[][], q: number[]): { best: number; d2: number; dists: number } { let b = -1, bd = Infinity; for (let i = 0; i < P.length; i++) { const d = dist2(P[i], q); if (d < bd) { bd = d; b = i; } } return { best: b, d2: bd, dists: P.length }; }

export type RangeResult = { inside: number[]; visited: number };
/** Axis-aligned box query [lo, hi] (inclusive) on a k-d tree. */
export function rangeKd(t: Kd, P: number[][], lo: number[], hi: number[]): RangeResult {
  const r: RangeResult = { inside: [], visited: 0 };
  const go = (n: KNode | null) => {
    if (!n) return; r.visited++; const p = P[n.idx]; let ok = true; for (let k = 0; k < t.d; k++) if (p[k] < lo[k] || p[k] > hi[k]) ok = false; if (ok) r.inside.push(n.idx);
    if (lo[n.axis] < p[n.axis]) go(n.left); if (hi[n.axis] >= p[n.axis]) go(n.right);
  };
  go(t.root); return r;
}
export function rangeQuad(t: Quad, P: P2[], lo: P2, hi: P2): RangeResult {
  const r: RangeResult = { inside: [], visited: 0 };
  const go = (n: QNode) => {
    const b = n.box; if (b[2] < lo[0] || b[0] > hi[0] || b[3] < lo[1] || b[1] > hi[1]) return; r.visited++;
    if (n.kids) n.kids.forEach(go); else for (const i of n.pts) if (P[i][0] >= lo[0] && P[i][0] <= hi[0] && P[i][1] >= lo[1] && P[i][1] <= hi[1]) r.inside.push(i);
  };
  go(t.root); return r;
}
export const bruteRange = (P: number[][], lo: number[], hi: number[]) => P.reduce((c, p, i) => (p.every((v, k) => v >= lo[k] && v <= hi[k]) ? (c.push(i), c) : c), [] as number[]);

// ---------- Barnes-Hut ----------
type BH = { box: Box; m: number; cx: number; cy: number; kids: BH[] | null; body: number; depth: number };
export function buildBH(P: P2[]): BH {
  const mk = (box: Box, depth: number): BH => ({ box, m: 0, cx: 0, cy: 0, kids: null, body: -1, depth });
  const root = mk([0, 0, 1, 1], 0);
  const ins = (n: BH, i: number) => {
    const p = P[i];
    if (n.m === 0 && !n.kids) { n.body = i; n.m = 1; n.cx = p[0]; n.cy = p[1]; return; }
    if (!n.kids) {
      if (n.depth >= MAX_DEPTH) { n.cx = (n.cx * n.m + p[0]) / (n.m + 1); n.cy = (n.cy * n.m + p[1]) / (n.m + 1); n.m++; return; } // coincident bodies share a cell
      const [x0, y0, x1, y1] = n.box, mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
      n.kids = [[x0, y0, mx, my], [mx, y0, x1, my], [x0, my, mx, y1], [mx, my, x1, y1]].map((b) => mk(b as Box, n.depth + 1));
      const old = n.body, op: P2 = [n.cx, n.cy]; n.body = -1; const m0 = n.m; n.m = 0; n.cx = n.cy = 0;
      const k = n.kids[(op[0] >= mx ? 1 : 0) + (op[1] >= my ? 2 : 0)]; k.body = old; k.m = m0; k.cx = op[0]; k.cy = op[1];
      n.m = m0; n.cx = op[0]; n.cy = op[1];
    }
    const [x0, y0, x1, y1] = n.box, mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
    ins(n.kids![(p[0] >= mx ? 1 : 0) + (p[1] >= my ? 2 : 0)], i);
    n.cx = (n.cx * n.m + p[0]) / (n.m + 1); n.cy = (n.cy * n.m + p[1]) / (n.m + 1); n.m++;
  };
  for (let i = 0; i < P.length; i++) ins(root, i);
  return root;
}
export type Force = { fx: number; fy: number; interactions: number; cells: { box: Box; m: number; leaf: boolean; cx: number; cy: number }[] };
const EPS2 = 1e-6;
/** Gravity-like force on body i (unit masses, softened): sum of m r / (r^2 + eps^2)^(3/2). theta = 0 opens every cell (exact). */
export function bhForce(root: BH, P: P2[], i: number, theta: number, trace = false): Force {
  const f: Force = { fx: 0, fy: 0, interactions: 0, cells: [] }, p = P[i];
  const go = (n: BH) => {
    if (n.m === 0) return;
    if (!n.kids) { if (n.body === i && n.m === 1) return; const m = n.body === i ? n.m - 1 : n.m; if (m <= 0) return; add(n, m, true); return; }
    const s = n.box[2] - n.box[0], dx = n.cx - p[0], dy = n.cy - p[1], d = Math.hypot(dx, dy);
    if (d > 0 && s / d < theta) { add(n, n.m, false); return; }
    n.kids.forEach(go);
  };
  const add = (n: BH, m: number, leaf: boolean) => { const dx = n.cx - p[0], dy = n.cy - p[1], r2 = dx * dx + dy * dy + EPS2, inv = m / (r2 * Math.sqrt(r2)); f.fx += dx * inv; f.fy += dy * inv; f.interactions++; if (trace) f.cells.push({ box: n.box, m, leaf, cx: n.cx, cy: n.cy }); };
  go(root); return f;
}
export function directForce(P: P2[], i: number): { fx: number; fy: number } {
  let fx = 0, fy = 0; const p = P[i];
  for (let j = 0; j < P.length; j++) { if (j === i) continue; const dx = P[j][0] - p[0], dy = P[j][1] - p[1], r2 = dx * dx + dy * dy + EPS2, inv = 1 / (r2 * Math.sqrt(r2)); fx += dx * inv; fy += dy * inv; }
  return { fx, fy };
}
/** Mean relative force error and mean interactions per body for a given theta, over every body (or a sample). */
export function bhSweep(P: P2[], theta: number, sample = 400) {
  const root = buildBH(P), n = P.length, step = Math.max(1, Math.floor(n / sample)); let err = 0, inter = 0, c = 0, maxErr = 0;
  for (let i = 0; i < n; i += step) { const a = bhForce(root, P, i, theta), b = directForce(P, i), nb = Math.hypot(b.fx, b.fy), e = nb > 0 ? Math.hypot(a.fx - b.fx, a.fy - b.fy) / nb : 0; err += e; if (e > maxErr) maxErr = e; inter += a.interactions; c++; }
  return { err: err / c, maxErr, interactions: inter / c, direct: n - 1 };
}

// ---------- Morton (Z-order) ----------
const spread = (v: number) => { let x = v & 0xffff; x = (x | (x << 8)) & 0x00ff00ff; x = (x | (x << 4)) & 0x0f0f0f0f; x = (x | (x << 2)) & 0x33333333; x = (x | (x << 1)) & 0x55555555; return x >>> 0; };
const compact = (v: number) => { let x = v & 0x55555555; x = (x | (x >> 1)) & 0x33333333; x = (x | (x >> 2)) & 0x0f0f0f0f; x = (x | (x >> 4)) & 0x00ff00ff; x = (x | (x >> 8)) & 0x0000ffff; return x; };
/** Interleave the bits of x (even positions) and y (odd positions), each below 2^16. */
export const morton = (x: number, y: number) => (spread(x) | (spread(y) << 1)) >>> 0;
export const unmorton = (z: number): [number, number] => [compact(z), compact(z >>> 1)];
export function mortonOrder(P: P2[], bits: number): number[] {
  const g = 2 ** bits, code = P.map((p) => morton(Math.min(g - 1, Math.floor(p[0] * g)), Math.min(g - 1, Math.floor(p[1] * g))));
  return P.map((_, i) => i).sort((a, b) => code[a] - code[b] || a - b);
}
/** Share of points whose true nearest neighbour sits next to them in Morton order. */
export function mortonLocality(P: P2[], bits: number): number {
  const ord = mortonOrder(P, bits), pos = new Array(P.length); ord.forEach((i, k) => (pos[i] = k)); let ok = 0;
  for (let i = 0; i < P.length; i++) { let b = -1, bd = Infinity; for (let j = 0; j < P.length; j++) if (j !== i) { const d = dist2(P[i], P[j]); if (d < bd) { bd = d; b = j; } } if (b >= 0 && Math.abs(pos[b] - pos[i]) === 1) ok++; }
  return ok / P.length;
}

// ---------- studies ----------
export function depthStudy(ns: number[], seed = 1) {
  return ns.map((n) => {
    const u = makePoints('uniform', n, seed), line = makePoints('line', n, seed), dup = makePoints('dupes', n, seed), grid = makePoints('grid', n, seed);
    return { n, quad: buildQuad(u, 1).depth, kdMedian: buildKdMedian(u).depth, kdRandom: buildKdInsert(u).depth, kdGrid: buildKdInsert(grid).depth, kdLine: buildKdInsert(line).depth, quadDup: buildQuad(dup, 1).depth, log2: Math.log2(n) };
  });
}
/** Average share of the points a k-d tree must examine to find a nearest neighbour in d dimensions. */
export function highDimStudy(d: number, n = 4000, queries = 60, seed = 3) {
  const P = uniformD(n, d, seed), Q = uniformD(queries, d, seed + 1), t = buildKdMedian(P, d); let s = 0;
  for (const q of Q) s += nnKd(t, P, q).dists; return s / queries / n;
}
