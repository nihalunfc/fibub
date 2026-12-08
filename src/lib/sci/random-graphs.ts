// Random graph models, plain TypeScript with no DOM (#T1806).
// Erdos-Renyi G(n,p), Watts-Strogatz small world, Barabasi-Albert preferential attachment, configuration model.
export type G = { n: number; adj: number[][] };

/** Small seeded random numbers (mulberry32). */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

const empty = (n: number): G => ({ n, adj: Array.from({ length: n }, () => [] as number[]) });
const link = (g: G, a: number, b: number) => { g.adj[a].push(b); g.adj[b].push(a); };
export const edgeCount = (g: G) => g.adj.reduce((s, a) => s + a.length, 0) / 2;
export const degrees = (g: G) => g.adj.map((a) => a.length);
export const meanDegree = (g: G) => (g.n ? (2 * edgeCount(g)) / g.n : 0);

/** G(n, p): every one of the n(n-1)/2 pairs is an edge with probability p, by geometric skipping (fast when p is small). */
export function erdosRenyi(n: number, p: number, rand: () => number): G {
  const g = empty(n);
  if (n < 2 || !(p > 0)) return g;
  if (p >= 1) { for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) link(g, i, j); return g; }
  const lq = Math.log(1 - p);
  let v = 1, w = -1;
  while (v < n) {
    w += 1 + Math.floor(Math.log(1 - rand()) / lq);
    while (w >= v && v < n) { w -= v; v++; }
    if (v < n) link(g, v, w);
  }
  return g;
}

/** One uniform number per pair of vertices, so that G(n,p) can be grown by raising p: the graph for a larger p contains the graph for a smaller p. */
export function pairUniforms(n: number, rand: () => number): Float32Array { const u = new Float32Array((n * (n - 1)) / 2); for (let i = 0; i < u.length; i++) u[i] = rand(); return u; }
export function erdosRenyiCoupled(n: number, p: number, u: Float32Array): G {
  const g = empty(n); let i = 0;
  for (let a = 1; a < n; a++) for (let b = 0; b < a; b++, i++) if (u[i] < p) link(g, a, b);
  return g;
}

/** Connected pieces: label of each vertex, sizes from biggest down. */
export function components(g: G) {
  const label = new Int32Array(g.n).fill(-1), sizes: number[] = [], stack: number[] = [];
  for (let s = 0; s < g.n; s++) {
    if (label[s] >= 0) continue;
    const id = sizes.length; let size = 0; label[s] = id; stack.push(s);
    while (stack.length) { const u = stack.pop()!; size++; for (const w of g.adj[u]) if (label[w] < 0) { label[w] = id; stack.push(w); } }
    sizes.push(size);
  }
  const order = sizes.map((_, i) => i).sort((a, b) => sizes[b] - sizes[a]);
  const rank = new Int32Array(sizes.length); order.forEach((id, r) => (rank[id] = r));
  const lab = Int32Array.from(label, (l) => rank[l]);
  const sorted = order.map((i) => sizes[i]);
  return { label: lab, sizes: sorted, count: sorted.length, largest: sorted[0] ?? 0, second: sorted[1] ?? 0, isolated: sorted.filter((s) => s === 1).length };
}

/** Size of the giant component as a fraction of n: the positive root of S = 1 - exp(-c S), or 0 for c <= 1. */
export function giantFraction(c: number): number {
  if (!(c > 1)) return 0;
  let s = 1 - 1 / c; // start close to the root, then Newton
  s = Math.min(Math.max(s, 1e-9), 1);
  for (let i = 0; i < 200; i++) { const f = s - 1 + Math.exp(-c * s), d = 1 - c * Math.exp(-c * s), t = s - f / d; if (!(t > 0 && t <= 1)) break; if (Math.abs(t - s) < 1e-15) { s = t; break; } s = t; }
  // Newton can land on the trivial root for c just above 1; fall back to bisection
  if (!(s > 1e-9) || Math.abs(s - 1 + Math.exp(-c * s)) > 1e-9) { let lo = 1e-12, hi = 1; for (let i = 0; i < 200; i++) { const mid = (lo + hi) / 2; if (mid - 1 + Math.exp(-c * mid) < 0) lo = mid; else hi = mid; } s = (lo + hi) / 2; }
  return s;
}

/** Triangles in a simple graph. */
export function triangles(g: G): number {
  const sets = g.adj.map((a) => new Set(a));
  let t = 0;
  for (let u = 0; u < g.n; u++) for (const v of g.adj[u]) if (v > u) for (const w of g.adj[v]) if (w > v && sets[u].has(w)) t++;
  return t;
}
export const expectedTriangles = (n: number, p: number) => (n * (n - 1) * (n - 2) / 6) * p ** 3;
/** Expected number of isolated vertices of G(n,p). */
export const expectedIsolated = (n: number, p: number) => n * (1 - p) ** (n - 1);
/** Erdos-Renyi 1959: with p = (ln n + x) / n, P(connected) tends to exp(-exp(-x)). */
export const pConnectedLimit = (x: number) => Math.exp(-Math.exp(-x));
export const connectivityShift = (n: number, p: number) => n * p - Math.log(n);

/** Average local clustering coefficient (vertices with degree below 2 count as 0, as in Watts and Strogatz's own paper they are skipped; here they are skipped). */
export function clustering(g: G): number {
  const sets = g.adj.map((a) => new Set(a)); let sum = 0, cnt = 0;
  for (let u = 0; u < g.n; u++) {
    const a = g.adj[u], k = a.length; if (k < 2) continue; let t = 0;
    for (let i = 0; i < k; i++) for (let j = i + 1; j < k; j++) if (sets[a[i]].has(a[j])) t++;
    sum += (2 * t) / (k * (k - 1)); cnt++;
  }
  return cnt ? sum / cnt : 0;
}
/** Global transitivity: 3 x triangles / connected triples. */
export function transitivity(g: G): number {
  let triples = 0; for (const a of g.adj) triples += (a.length * (a.length - 1)) / 2;
  return triples ? (3 * triangles(g)) / triples : 0;
}

/** Average shortest path between connected pairs, from every vertex (n <= exactBelow) or from `samples` random sources. */
export function avgPath(g: G, rand: () => number, samples = 80, exactBelow = 400): { mean: number; reach: number; diameter: number } {
  const n = g.n; if (n < 2) return { mean: 0, reach: 1, diameter: 0 };
  const src: number[] = [];
  if (n <= exactBelow || samples >= n) for (let i = 0; i < n; i++) src.push(i); else for (let i = 0; i < samples; i++) src.push(Math.floor(rand() * n));
  const dist = new Int32Array(n), q = new Int32Array(n); let tot = 0, pairs = 0, diam = 0;
  const use = src;
  for (const s of use) {
    dist.fill(-1); dist[s] = 0; let h = 0, t = 0; q[t++] = s;
    while (h < t) { const u = q[h++]; for (const w of g.adj[u]) if (dist[w] < 0) { dist[w] = dist[u] + 1; q[t++] = w; } }
    for (let i = 1; i < t; i++) { const d = dist[q[i]]; tot += d; if (d > diam) diam = d; }
    pairs += t - 1;
  }
  return { mean: pairs ? tot / pairs : 0, reach: pairs / (use.length * (n - 1)), diameter: diam };
}

/** Watts-Strogatz: ring of n vertices each joined to its k nearest (k even), every edge's far end moved to a random vertex with probability beta. */
export function wattsStrogatz(n: number, k: number, beta: number, rand: () => number): G {
  const g = empty(n), half = Math.max(1, Math.floor(k / 2));
  const has = new Set<number>(), key = (a: number, b: number) => (a < b ? a * n + b : b * n + a);
  const edges: [number, number][] = [];
  for (let d = 1; d <= half; d++) for (let i = 0; i < n; i++) { const j = (i + d) % n; if (i !== j && !has.has(key(i, j))) { has.add(key(i, j)); edges.push([i, j]); } }
  for (const e of edges) {
    if (rand() < beta) {
      const [a, b] = e; let tries = 0, c = b;
      do { c = Math.floor(rand() * n); tries++; } while ((c === a || has.has(key(a, c))) && tries < 100);
      if (tries < 100) { has.delete(key(a, b)); has.add(key(a, c)); e[1] = c; }
    }
  }
  for (const [a, b] of edges) link(g, a, b);
  return g;
}
/** Clustering of the unrewired ring: 3(k-2) / (4(k-1)). Barrat and Weigt: C(beta) is close to C(0)(1-beta)^3. */
export const ringClustering = (k: number) => (3 * (k - 2)) / (4 * (k - 1));
export const clusteringTheory = (k: number, beta: number) => ringClustering(k) * (1 - beta) ** 3;
/** Exact mean path length of the unrewired ring lattice, from all vertices (n large enough that k/2 < n/2). */
export function ringPathExact(n: number, k: number): number {
  const half = Math.floor(k / 2); let tot = 0;
  for (let d = 1; d <= n - 1; d++) { const dd = Math.min(d, n - d); tot += Math.ceil(dd / half); }
  return tot / (n - 1);
}

/** Barabasi-Albert: start from a clique of m+1 vertices; each new vertex joins m distinct existing vertices chosen in proportion to their degree. */
export function barabasiAlbert(n: number, m: number, rand: () => number): G {
  m = Math.max(1, Math.min(m, Math.max(1, n - 1)));
  const g = empty(n), pool: number[] = [], m0 = Math.min(n, m + 1);
  for (let i = 0; i < m0; i++) for (let j = i + 1; j < m0; j++) { link(g, i, j); pool.push(i, j); }
  for (let v = m0; v < n; v++) {
    const chosen = new Set<number>();
    while (chosen.size < m) chosen.add(pool[Math.floor(rand() * pool.length)]);
    for (const u of chosen) { link(g, v, u); pool.push(v, u); }
  }
  return g;
}
/** Large-n degree distribution of the BA model with m links per newcomer: 2m(m+1) / (k(k+1)(k+2)) for k >= m. It falls like k^-3. */
export const baDegreeLaw = (m: number, k: number) => (k < m ? 0 : (2 * m * (m + 1)) / (k * (k + 1) * (k + 2)));

/** Degree histogram: count of vertices at each degree. */
export function degreeCounts(deg: number[]): Map<number, number> { const h = new Map<number, number>(); for (const d of deg) h.set(d, (h.get(d) ?? 0) + 1); return h; }
/** Maximum-likelihood power-law exponent for degrees >= kmin (Clauset, Shalizi and Newman 2009, eq. 3.7 for discrete data). */
export function powerLawFit(deg: number[], kmin: number): { gamma: number; n: number } {
  const xs = deg.filter((d) => d >= kmin); if (xs.length < 10) return { gamma: NaN, n: xs.length };
  let s = 0; for (const x of xs) s += Math.log(x / (kmin - 0.5));
  return { gamma: 1 + xs.length / s, n: xs.length };
}
/** Log-binned degree density (counts divided by bin width), for a clean log-log picture. */
export function logBins(deg: number[], perDecade = 4): { x: number[]; y: number[] } {
  const n = deg.length, kmax = Math.max(...deg, 1), edges: number[] = [1]; let e = 1;
  while (e <= kmax) { e = Math.max(e + 1, Math.round(e * 10 ** (1 / perDecade))); edges.push(e); }
  const x: number[] = [], y: number[] = [];
  for (let i = 0; i + 1 < edges.length; i++) {
    const lo = edges[i], hi = edges[i + 1]; let c = 0; for (const d of deg) if (d >= lo && d < hi) c++;
    if (c > 0 && lo >= 1) { x.push(Math.sqrt(lo * (hi - 1 || lo))); y.push(c / n / (hi - lo)); }
  }
  return { x, y };
}

// ---- configuration model ----
export function poissonSample(mean: number, rand: () => number): number {
  if (mean > 50) return Math.max(0, Math.round(mean + Math.sqrt(mean) * Math.sqrt(-2 * Math.log(1 - rand())) * Math.cos(2 * Math.PI * rand())));
  const L = Math.exp(-mean); let k = 0, p = 1; do { k++; p *= rand(); } while (p > L); return k - 1;
}
export function powerLawSample(gamma: number, kmin: number, kmax: number, rand: () => number): number {
  const k = Math.floor(kmin * (1 - rand()) ** (-1 / (gamma - 1))); return Math.min(Math.max(k, kmin), kmax);
}
/** Make the sum of stubs even by adding one to a random entry. */
export function makeEven(deg: number[], rand: () => number): number[] { const d = deg.slice(); if (d.reduce((a, b) => a + b, 0) % 2 && d.length) d[Math.floor(rand() * d.length)]++; return d; }

/** Configuration model: shuffle the stubs and pair them up. Loops and repeated edges are counted and then erased. */
export function configurationModel(deg: number[], rand: () => number): { g: G; loops: number; multi: number } {
  const n = deg.length, stubs: number[] = [];
  deg.forEach((d, v) => { for (let i = 0; i < d; i++) stubs.push(v); });
  if (stubs.length % 2) stubs.pop();
  for (let i = stubs.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); const t = stubs[i]; stubs[i] = stubs[j]; stubs[j] = t; }
  const g = empty(n), seen = new Set<number>(); let loops = 0, multi = 0;
  for (let i = 0; i + 1 < stubs.length; i += 2) {
    const a = stubs[i], b = stubs[i + 1];
    if (a === b) { loops++; continue; }
    const key = a < b ? a * n + b : b * n + a;
    if (seen.has(key)) { multi++; continue; }
    seen.add(key); link(g, a, b);
  }
  return { g, loops, multi };
}
/** Molloy-Reed: a giant component exists when sum k(k-2) p_k > 0, i.e. <k^2> - 2<k> > 0. */
export function molloyReed(deg: number[]): { q: number; mean: number; second: number } {
  const n = deg.length || 1; let s1 = 0, s2 = 0; for (const d of deg) { s1 += d; s2 += d * d; }
  return { q: s2 / n - 2 * (s1 / n), mean: s1 / n, second: s2 / n };
}
/** Predicted giant fraction for a degree sequence: S = 1 - G0(u), u the smallest root of u = G1(u) (Newman, Strogatz and Watts 2001). */
export function configGiant(deg: number[]): number {
  const n = deg.length, mean = deg.reduce((a, b) => a + b, 0) / (n || 1); if (!(mean > 0)) return 0;
  if (molloyReed(deg).q <= 0) return 0; // Molloy-Reed: no giant at or below the threshold (a 2-regular graph is only loops)
  const h = degreeCounts(deg), ks = [...h.keys()].filter((k) => k > 0);
  const G0 = (x: number) => { let s = 0; for (const [k, c] of h) s += (c / n) * x ** k; return s; };
  const G1 = (x: number) => { let s = 0; for (const k of ks) s += ((k * h.get(k)!) / n / mean) * x ** (k - 1); return s; };
  let u = 0; for (let i = 0; i < 5000; i++) { const t = G1(u); if (Math.abs(t - u) < 1e-14) { u = t; break; } u = t; }
  return Math.max(0, 1 - G0(u));
}
