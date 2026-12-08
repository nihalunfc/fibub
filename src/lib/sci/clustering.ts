// Clustering: k-means (Lloyd steps, k-means++), Gaussian mixture by EM, DBSCAN, agglomerative
// (single, complete, average, Ward by Lance-Williams), spectral clustering on a k-NN graph,
// silhouette, adjusted Rand index. Plain TypeScript, no DOM.
export type P = { x: number; y: number };
export const LIM = 3;
export function mulberry32(a: number) { return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const gauss = (r: () => number) => { let u = 0; while (u === 0) u = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * r()); };

export type DataKind = 'blobs' | 'aniso' | 'moons' | 'rings' | 'uneven' | 'density' | 'noise';
export type Data = { pts: P[]; truth: number[] };
/** Make a dataset of about n points. truth = true group (-1 = noise). Coordinates sit inside +-LIM. */
export function dataset(kind: DataKind, n: number, noise: number, seed: number): Data {
  const r = mulberry32(seed * 7919 + 13), pts: P[] = [], truth: number[] = [];
  const add = (x: number, y: number, t: number) => { pts.push({ x, y }); truth.push(t); };
  const blob = (cx: number, cy: number, s: number, m: number, t: number, A = [1, 0, 0, 1]) => { for (let i = 0; i < m; i++) { const a = gauss(r) * s, b = gauss(r) * s; add(cx + A[0] * a + A[1] * b, cy + A[2] * a + A[3] * b, t); } };
  const sd = 0.25 + 0.5 * noise;
  if (kind === 'blobs') { const m = Math.round(n / 3); blob(-1.6, -1.2, sd, m, 0); blob(1.7, -1, sd, m, 1); blob(0, 1.7, sd, n - 2 * m, 2); }
  else if (kind === 'aniso') { const m = Math.round(n / 3), th = Math.PI / 6, c = Math.cos(th), sn = Math.sin(th), L = 0.8 + 0.5 * noise, W = 0.2 + 0.12 * noise, A = [c * L, -sn * W, sn * L, c * W]; for (let g = 0; g < 3; g++) blob((g - 1) * 1.15 * -sn, (g - 1) * 1.15 * c, 1, g < 2 ? m : n - 2 * m, g, A); }
  else if (kind === 'moons') { const m = Math.round(n / 2), s = 0.06 + 0.2 * noise; for (let i = 0; i < m; i++) { const a = Math.PI * r(); add(1.5 * Math.cos(a) - 0.75 + gauss(r) * s, 1.5 * Math.sin(a) - 0.5 + gauss(r) * s, 0); } for (let i = 0; i < n - m; i++) { const a = Math.PI * r(); add(0.75 + 1.5 * Math.cos(a) + gauss(r) * s, -1.5 * Math.sin(a) + 0.5 + gauss(r) * s, 1); } }
  else if (kind === 'rings') { const m = Math.round(n * 0.4), s = 0.05 + 0.14 * noise; for (let i = 0; i < m; i++) { const a = 2 * Math.PI * r(); add(0.9 * Math.cos(a) + gauss(r) * s, 0.9 * Math.sin(a) + gauss(r) * s, 0); } for (let i = 0; i < n - m; i++) { const a = 2 * Math.PI * r(); add(2.4 * Math.cos(a) + gauss(r) * s, 2.4 * Math.sin(a) + gauss(r) * s, 1); } }
  else if (kind === 'uneven') { const a = Math.round(n * 0.7), b = Math.round(n * 0.22); blob(-0.9, -0.2, 0.55 + 0.5 * noise, a, 0); blob(1.9, 1.3, 0.2, b, 1); blob(1.7, -1.7, 0.15, Math.max(6, n - a - b), 2); }
  else if (kind === 'density') { const m = Math.round(n / 3); blob(-1.3, 1.3, 0.05 + 0.04 * noise, m, 0); blob(1.7, 1.7, 0.18 + 0.1 * noise, m, 1); blob(0.3, -0.5, 0.75 + 0.3 * noise, n - 2 * m, 2); }
  else { const m = Math.round(n * 0.88 / 3), nz = n - 3 * m; blob(-1.6, -1.2, 0.35, m, 0); blob(1.7, -1, 0.35, m, 1); blob(0, 1.7, 0.35, m, 2); for (let i = 0; i < nz; i++) add((r() * 2 - 1) * 2.8, (r() * 2 - 1) * 2.8, -1); }
  for (const p of pts) { p.x = Math.max(-LIM + 0.05, Math.min(LIM - 0.05, p.x)); p.y = Math.max(-LIM + 0.05, Math.min(LIM - 0.05, p.y)); }
  return { pts, truth };
}

const d2 = (a: P, b: P) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2;

// ---------- k-means ----------
export type KFrame = { centers: P[]; labels: number[]; inertia: number; phase: 'seed' | 'assign' | 'update' };
export function inertiaOf(pts: P[], centers: P[], labels: number[]) { let s = 0; for (let i = 0; i < pts.length; i++) if (labels[i] >= 0) s += d2(pts[i], centers[labels[i]]); return s; }
export function seeds(pts: P[], k: number, seed: number, init: 'random' | 'plusplus'): P[] {
  const r = mulberry32(seed * 104729 + 7), n = pts.length, kk = Math.min(k, n), out: P[] = [], used = new Set<number>();
  const first = Math.floor(r() * n); out.push({ ...pts[first] }); used.add(first);
  const dist = new Float64Array(n).fill(Infinity);
  while (out.length < kk) {
    if (init === 'random') { let j = Math.floor(r() * n), g = 0; while (used.has(j) && g++ < 1000) j = Math.floor(r() * n); used.add(j); out.push({ ...pts[j] }); continue; }
    const c = out[out.length - 1]; let tot = 0;
    for (let i = 0; i < n; i++) { dist[i] = Math.min(dist[i], d2(pts[i], c)); tot += dist[i]; }
    let t = r() * tot, j = n - 1; for (let i = 0; i < n; i++) { t -= dist[i]; if (t <= 0) { j = i; break; } }
    out.push({ ...pts[j] });
  }
  return out;
}
function assign(pts: P[], centers: P[]) { return pts.map((p) => { let b = 0, bd = Infinity; for (let c = 0; c < centers.length; c++) { const d = d2(p, centers[c]); if (d < bd) { bd = d; b = c; } } return b; }); }
/** Lloyd's algorithm. Frames alternate: seed, assign, update, assign, ... until an assignment changes nothing. */
export function kmeans(pts: P[], k: number, seed = 1, init: 'random' | 'plusplus' = 'plusplus', maxIter = 100) {
  let centers = seeds(pts, k, seed, init); const frames: KFrame[] = [{ centers: centers.map((c) => ({ ...c })), labels: pts.map(() => -1), inertia: NaN, phase: 'seed' }];
  let labels: number[] = pts.map(() => -1), converged = false;
  for (let it = 0; it < maxIter; it++) {
    const nl = assign(pts, centers), changed = nl.some((v, i) => v !== labels[i]); labels = nl;
    frames.push({ centers: centers.map((c) => ({ ...c })), labels: labels.slice(), inertia: inertiaOf(pts, centers, labels), phase: 'assign' });
    if (!changed) { converged = true; break; }
    const sx = new Float64Array(centers.length), sy = new Float64Array(centers.length), cnt = new Int32Array(centers.length);
    for (let i = 0; i < pts.length; i++) { sx[labels[i]] += pts[i].x; sy[labels[i]] += pts[i].y; cnt[labels[i]]++; }
    centers = centers.map((c, j) => (cnt[j] ? { x: sx[j] / cnt[j], y: sy[j] / cnt[j] } : c));
    frames.push({ centers: centers.map((c) => ({ ...c })), labels: labels.slice(), inertia: inertiaOf(pts, centers, labels), phase: 'update' });
  }
  const last = frames[frames.length - 1];
  return { frames, centers: last.centers, labels: last.labels, inertia: last.inertia, converged, iterations: Math.floor((frames.length - 1) / 2) };
}
/** Best inertia over several k-means++ starts for k = 1..kmax, and the silhouette for k = 2..kmax. */
export function elbow(pts: P[], kmax: number, tries = 4) {
  const inertia: number[] = [], sil: number[] = [];
  for (let k = 1; k <= kmax; k++) { let best: ReturnType<typeof kmeans> | null = null; for (let s = 1; s <= tries; s++) { const r = kmeans(pts, k, s, 'plusplus'); if (!best || r.inertia < best.inertia) best = r; } inertia.push(best!.inertia); sil.push(k >= 2 && pts.length > k ? silhouette(pts, best!.labels) : NaN); }
  return { inertia, sil };
}

// ---------- scores ----------
/** Mean silhouette width; points labelled -1 (noise) are left out. */
export function silhouette(pts: P[], labels: number[]): number {
  const ids = [...new Set(labels.filter((l) => l >= 0))]; if (ids.length < 2) return NaN;
  const idx = ids.map((c) => labels.map((l, i) => (l === c ? i : -1)).filter((i) => i >= 0)); let tot = 0, cnt = 0;
  for (let ci = 0; ci < ids.length; ci++) for (const i of idx[ci]) {
    if (idx[ci].length < 2) { cnt++; continue; } // a singleton scores 0
    let a = 0; for (const j of idx[ci]) if (j !== i) a += Math.sqrt(d2(pts[i], pts[j])); a /= idx[ci].length - 1;
    let b = Infinity; for (let cj = 0; cj < ids.length; cj++) if (cj !== ci) { let s = 0; for (const j of idx[cj]) s += Math.sqrt(d2(pts[i], pts[j])); b = Math.min(b, s / idx[cj].length); }
    tot += (b - a) / Math.max(a, b); cnt++;
  }
  return cnt ? tot / cnt : NaN;
}
/** Adjusted Rand index of two labelings (every distinct label, including -1, counts as one group). */
export function ari(a: number[], b: number[]): number {
  const n = a.length; if (n < 2) return NaN; const tab = new Map<string, number>(), ra = new Map<number, number>(), rb = new Map<number, number>();
  for (let i = 0; i < n; i++) { const k = a[i] + ',' + b[i]; tab.set(k, (tab.get(k) ?? 0) + 1); ra.set(a[i], (ra.get(a[i]) ?? 0) + 1); rb.set(b[i], (rb.get(b[i]) ?? 0) + 1); }
  const c2 = (m: number) => (m * (m - 1)) / 2; let sij = 0, sa = 0, sb = 0; for (const v of tab.values()) sij += c2(v); for (const v of ra.values()) sa += c2(v); for (const v of rb.values()) sb += c2(v);
  const exp = (sa * sb) / c2(n), mx = (sa + sb) / 2; return mx === exp ? 1 : (sij - exp) / (mx - exp);
}

// ---------- Gaussian mixture (EM, full covariance) ----------
export type Comp = { w: number; mx: number; my: number; sxx: number; sxy: number; syy: number };
export type GFrame = { comps: Comp[]; ll: number; labels: number[]; resp: Float64Array };
const REG = 1e-4;
function logpdf(c: Comp, p: P) { const det = c.sxx * c.syy - c.sxy * c.sxy, dx = p.x - c.mx, dy = p.y - c.my; const q = (c.syy * dx * dx - 2 * c.sxy * dx * dy + c.sxx * dy * dy) / det; return -Math.log(2 * Math.PI) - 0.5 * Math.log(det) - 0.5 * q; }
function estep(pts: P[], comps: Comp[]) {
  const n = pts.length, k = comps.length, resp = new Float64Array(n * k); let ll = 0; const labels: number[] = [];
  for (let i = 0; i < n; i++) { let mx = -Infinity; const l = new Array(k); for (let c = 0; c < k; c++) { l[c] = Math.log(Math.max(comps[c].w, 1e-300)) + logpdf(comps[c], pts[i]); if (l[c] > mx) mx = l[c]; } let s = 0; for (let c = 0; c < k; c++) { l[c] = Math.exp(l[c] - mx); s += l[c]; } ll += mx + Math.log(s); let b = 0; for (let c = 0; c < k; c++) { resp[i * k + c] = l[c] / s; if (resp[i * k + c] > resp[i * k + b]) b = c; } labels.push(b); }
  return { resp, ll, labels };
}
export function gmm(pts: P[], k: number, seed = 1, init: 'random' | 'plusplus' = 'plusplus', maxIter = 150, tol = 1e-7) {
  const n = pts.length, mean = { x: pts.reduce((s, p) => s + p.x, 0) / n, y: pts.reduce((s, p) => s + p.y, 0) / n }; let vx = 0, vy = 0; for (const p of pts) { vx += (p.x - mean.x) ** 2; vy += (p.y - mean.y) ** 2; } vx = vx / n / 2 + REG; vy = vy / n / 2 + REG;
  let comps: Comp[] = seeds(pts, k, seed, init).map((c) => ({ w: 1 / k, mx: c.x, my: c.y, sxx: Math.max(vx, vy) / 2 + REG, sxy: 0, syy: Math.max(vx, vy) / 2 + REG }));
  const frames: GFrame[] = []; let prev = -Infinity, converged = false;
  for (let it = 0; it < maxIter; it++) {
    const e = estep(pts, comps); frames.push({ comps: comps.map((c) => ({ ...c })), ll: e.ll, labels: e.labels, resp: e.resp });
    if (e.ll - prev < tol * Math.max(1, Math.abs(e.ll))) { converged = it > 0; break; } prev = e.ll;
    const K = comps.length; comps = comps.map((_, c) => { let nk = 0, mx = 0, my = 0; for (let i = 0; i < n; i++) { const g = e.resp[i * K + c]; nk += g; mx += g * pts[i].x; my += g * pts[i].y; } nk = Math.max(nk, 1e-9); mx /= nk; my /= nk; let sxx = 0, sxy = 0, syy = 0; for (let i = 0; i < n; i++) { const g = e.resp[i * K + c], dx = pts[i].x - mx, dy = pts[i].y - my; sxx += g * dx * dx; sxy += g * dx * dy; syy += g * dy * dy; } return { w: nk / n, mx, my, sxx: sxx / nk + REG, sxy: sxy / nk, syy: syy / nk + REG }; });
  }
  const last = frames[frames.length - 1]; return { frames, comps: last.comps, labels: last.labels, ll: last.ll, converged, iterations: frames.length - 1 };
}
/** Two-sigma ellipse of a component: centre, radii and angle (radians). */
export function ellipse(c: Comp, sigmas = 2) { const m = (c.sxx + c.syy) / 2, d = Math.sqrt(((c.sxx - c.syy) / 2) ** 2 + c.sxy ** 2); return { x: c.mx, y: c.my, a: sigmas * Math.sqrt(Math.max(m + d, 1e-12)), b: sigmas * Math.sqrt(Math.max(m - d, 1e-12)), ang: 0.5 * Math.atan2(2 * c.sxy, c.sxx - c.syy) }; }

// ---------- DBSCAN ----------
export type DbKind = 'core' | 'border' | 'noise';
/** minPts counts the point itself (as in the original paper and scikit-learn). Labels: -1 = noise. */
export function dbscan(pts: P[], eps: number, minPts: number) {
  const n = pts.length, e2 = eps * eps, nb: number[][] = pts.map(() => []);
  for (let i = 0; i < n; i++) for (let j = i; j < n; j++) if (d2(pts[i], pts[j]) <= e2) { nb[i].push(j); if (j !== i) nb[j].push(i); }
  const core = nb.map((l) => l.length >= minPts), labels = new Array(n).fill(-2); let cl = 0;
  for (let i = 0; i < n; i++) { if (labels[i] !== -2 || !core[i]) continue; labels[i] = cl; const stack = [i]; while (stack.length) { const u = stack.pop()!; if (!core[u]) continue; for (const v of nb[u]) if (labels[v] < 0) { labels[v] = cl; stack.push(v); } } cl++; }
  const kind: DbKind[] = labels.map((l, i) => (core[i] ? 'core' : l >= 0 ? 'border' : 'noise'));
  return { labels: labels.map((l) => (l < 0 ? -1 : l)), kind, clusters: cl, noise: kind.filter((k) => k === 'noise').length };
}
/** Sorted distance of each point to its m-th nearest other point (the "k-distance" plot used to choose eps). */
export function kDistances(pts: P[], m: number): number[] { const out: number[] = []; for (let i = 0; i < pts.length; i++) { const d: number[] = []; for (let j = 0; j < pts.length; j++) if (j !== i) d.push(d2(pts[i], pts[j])); d.sort((a, b) => a - b); out.push(Math.sqrt(d[Math.min(m - 1, d.length - 1)] ?? 0)); } return out.sort((a, b) => a - b); }

// ---------- hierarchical ----------
export type Linkage = 'single' | 'complete' | 'average' | 'ward';
export type Merge = { a: number; b: number; h: number; size: number };
/** Agglomerative clustering. Nodes 0..n-1 are points; merge i creates node n+i (like SciPy). Ward heights match SciPy. */
export function agglomerate(pts: P[], link: Linkage): Merge[] {
  const n = pts.length; if (n < 2) return [];
  const D = new Float64Array(n * n), sq = link === 'ward';
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) D[i * n + j] = sq ? d2(pts[i], pts[j]) : Math.sqrt(d2(pts[i], pts[j]));
  const id = Array.from({ length: n }, (_, i) => i), size = new Array(n).fill(1), alive = new Array(n).fill(true), out: Merge[] = [];
  for (let step = 0; step < n - 1; step++) {
    let bi = -1, bj = -1, bd = Infinity;
    for (let i = 0; i < n; i++) if (alive[i]) for (let j = i + 1; j < n; j++) if (alive[j] && D[i * n + j] < bd) { bd = D[i * n + j]; bi = i; bj = j; }
    const ni = size[bi], nj = size[bj];
    out.push({ a: id[bi], b: id[bj], h: sq ? Math.sqrt(bd) : bd, size: ni + nj });
    for (let k = 0; k < n; k++) if (alive[k] && k !== bi && k !== bj) {
      const dik = D[bi * n + k], djk = D[bj * n + k], nk = size[k]; let v: number;
      if (link === 'single') v = Math.min(dik, djk); else if (link === 'complete') v = Math.max(dik, djk); else if (link === 'average') v = (ni * dik + nj * djk) / (ni + nj);
      else v = ((nk + ni) * dik + (nk + nj) * djk - nk * bd) / (nk + ni + nj);
      D[bi * n + k] = D[k * n + bi] = v;
    }
    alive[bj] = false; size[bi] = ni + nj; id[bi] = n + step;
  }
  return out;
}
/** Cut the tree into k clusters. */
export function cutTree(n: number, merges: Merge[], k: number): number[] {
  const parent = Array.from({ length: n + merges.length }, (_, i) => i), find = (x: number): number => (parent[x] === x ? x : (parent[x] = find(parent[x])));
  const m = Math.max(0, Math.min(merges.length, n - Math.max(1, Math.min(k, n)))); for (let i = 0; i < m; i++) { parent[find(merges[i].a)] = n + i; parent[find(merges[i].b)] = n + i; }
  const ids = new Map<number, number>(); return Array.from({ length: n }, (_, i) => { const r = find(i); if (!ids.has(r)) ids.set(r, ids.size); return ids.get(r)!; });
}
/** Layout for a dendrogram: leaf order and x (leaf position) of every node. */
export function dendrogram(n: number, merges: Merge[]) {
  const x = new Float64Array(n + merges.length), order: number[] = [], kids = merges.map((m) => [m.a, m.b]);
  const walk = (root: number) => { const st = [root]; while (st.length) { const u = st.pop()!; if (u < n) order.push(u); else { const [a, b] = kids[u - n]; st.push(b, a); } } };
  if (merges.length) walk(n + merges.length - 1); else walk(0);
  order.forEach((leaf, pos) => { x[leaf] = pos; }); merges.forEach((m, i) => { x[n + i] = (x[m.a] + x[m.b]) / 2; });
  return { order, x };
}

// ---------- spectral ----------
/** Spectral clustering: symmetric k-NN graph, S = D^-1/2 A D^-1/2, top-k eigenvectors, rows normalised, k-means. */
export function spectral(pts: P[], k: number, nn: number, seed = 1) {
  const n = pts.length, adj: Set<number>[] = pts.map(() => new Set<number>());
  for (let i = 0; i < n; i++) { const d = pts.map((p, j) => [d2(pts[i], p), j]).filter((v) => v[1] !== i).sort((a, b) => a[0] - b[0]).slice(0, Math.min(nn, n - 1)); for (const [, j] of d) { adj[i].add(j); adj[j].add(i); } }
  const nbr = adj.map((s) => Array.from(s)), deg = nbr.map((l) => Math.max(l.length, 1)), edges: [number, number][] = [];
  for (let i = 0; i < n; i++) for (const j of nbr[i]) if (j > i) edges.push([i, j]);
  const m = Math.min(n, k + 3), r = mulberry32(seed + 99); let Q = Array.from({ length: m }, () => Float64Array.from({ length: n }, () => r() - 0.5));
  const mul = (v: Float64Array) => { const o = new Float64Array(n); for (let i = 0; i < n; i++) { let s = v[i]; /* +I shift */ for (const j of nbr[i]) s += v[j] / Math.sqrt(deg[i] * deg[j]); o[i] = s; } return o; };
  const orth = (V: Float64Array[]) => { for (let a = 0; a < V.length; a++) { for (let b = 0; b < a; b++) { let d = 0; for (let i = 0; i < n; i++) d += V[a][i] * V[b][i]; for (let i = 0; i < n; i++) V[a][i] -= d * V[b][i]; } let nr = 0; for (let i = 0; i < n; i++) nr += V[a][i] ** 2; nr = Math.sqrt(nr) || 1; for (let i = 0; i < n; i++) V[a][i] /= nr; } };
  orth(Q); for (let it = 0; it < 220; it++) { Q = Q.map(mul); orth(Q); }
  // Rayleigh-Ritz on the small subspace by Jacobi
  const AQ = Q.map(mul), H = Array.from({ length: m }, (_, a) => Array.from({ length: m }, (_, b) => { let s = 0; for (let i = 0; i < n; i++) s += Q[a][i] * AQ[b][i]; return s; }));
  const { vals, vecs } = jacobi(H); const ord = vals.map((v, i) => i).sort((a, b) => vals[b] - vals[a]);
  const U = ord.slice(0, k).map((o) => { const v = new Float64Array(n); for (let a = 0; a < m; a++) for (let i = 0; i < n; i++) v[i] += vecs[a][o] * Q[a][i]; return v; });
  const rows: P[] = Array.from({ length: n }, (_, i) => ({ x: U[0]?.[i] ?? 0, y: U[1]?.[i] ?? 0 })); const emb: number[][] = Array.from({ length: n }, (_, i) => { const v = U.map((u) => u[i]), nr = Math.sqrt(v.reduce((s, c) => s + c * c, 0)) || 1; return v.map((c) => c / nr); });
  // k-means in k dimensions (reuse 2-D code by embedding dimension-agnostic Lloyd here)
  const labels = kmeansND(emb, k, seed);
  return { labels, eigenvalues: ord.map((o) => vals[o] - 1), edges, embedding: rows };
}
function jacobi(A0: number[][]) { const m = A0.length, A = A0.map((r) => r.slice()), V = Array.from({ length: m }, (_, i) => Array.from({ length: m }, (_, j) => (i === j ? 1 : 0)));
  for (let sweep = 0; sweep < 60; sweep++) { let off = 0; for (let p = 0; p < m; p++) for (let q = p + 1; q < m; q++) off += A[p][q] ** 2; if (off < 1e-24) break;
    for (let p = 0; p < m; p++) for (let q = p + 1; q < m; q++) { if (Math.abs(A[p][q]) < 1e-300) continue; const th = (A[q][q] - A[p][p]) / (2 * A[p][q]), t = Math.sign(th || 1) / (Math.abs(th) + Math.sqrt(th * th + 1)), c = 1 / Math.sqrt(t * t + 1), s = t * c;
      for (let k = 0; k < m; k++) { const akp = A[k][p], akq = A[k][q]; A[k][p] = c * akp - s * akq; A[k][q] = s * akp + c * akq; } for (let k = 0; k < m; k++) { const apk = A[p][k], aqk = A[q][k]; A[p][k] = c * apk - s * aqk; A[q][k] = s * apk + c * aqk; } for (let k = 0; k < m; k++) { const vkp = V[k][p], vkq = V[k][q]; V[k][p] = c * vkp - s * vkq; V[k][q] = s * vkp + c * vkq; } } }
  return { vals: A.map((r, i) => r[i]), vecs: V }; }
function kmeansND(X: number[][], k: number, seed: number): number[] {
  const n = X.length, dim = X[0]?.length ?? 0; let best: number[] = new Array(n).fill(0), bestI = Infinity;
  for (let s = 0; s < 6; s++) { const r = mulberry32(seed * 31 + s + 5); const C: number[][] = [X[Math.floor(r() * n)].slice()]; const dd = new Float64Array(n).fill(Infinity);
    while (C.length < k) { const c = C[C.length - 1]; let tot = 0; for (let i = 0; i < n; i++) { let d = 0; for (let a = 0; a < dim; a++) d += (X[i][a] - c[a]) ** 2; dd[i] = Math.min(dd[i], d); tot += dd[i]; } let t = r() * tot, j = n - 1; for (let i = 0; i < n; i++) { t -= dd[i]; if (t <= 0) { j = i; break; } } C.push(X[j].slice()); }
    let lab = new Array(n).fill(-1);
    for (let it = 0; it < 100; it++) { let ch = false; const nl = X.map((x, i) => { let b = 0, bd = Infinity; for (let c = 0; c < k; c++) { let d = 0; for (let a = 0; a < dim; a++) d += (x[a] - C[c][a]) ** 2; if (d < bd) { bd = d; b = c; } } if (nl_ne(lab[i], b)) ch = true; return b; }); lab = nl; if (!ch) break;
      for (let c = 0; c < k; c++) { const m = new Array(dim).fill(0); let cnt = 0; for (let i = 0; i < n; i++) if (lab[i] === c) { cnt++; for (let a = 0; a < dim; a++) m[a] += X[i][a]; } if (cnt) C[c] = m.map((v) => v / cnt); } }
    let I = 0; for (let i = 0; i < n; i++) for (let a = 0; a < dim; a++) I += (X[i][a] - C[lab[i]][a]) ** 2; if (I < bestI) { bestI = I; best = lab; } }
  return best;
}
const nl_ne = (a: number, b: number) => a !== b;
