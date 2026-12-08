// Self-avoiding walks on the square, triangular and hexagonal (honeycomb) lattices: exact counts, pivot algorithm, Rosenbluth growth.
// Sites are integer pairs (a, b). Square: steps (+-1, 0), (0, +-1). Triangular: the six steps of a triangular lattice with e2 = (1/2, sqrt3/2) e1.
// Honeycomb: the triangular lattice without the sites where (a - b) mod 3 = 0, which leaves every site with three neighbours.
export type Lat = 'square' | 'triangular' | 'hexagonal';
export const LATS: Lat[] = ['square', 'triangular', 'hexagonal'];
export const LAT_NAME: Record<Lat, string> = { square: 'Square', triangular: 'Triangular', hexagonal: 'Hexagonal (honeycomb)' };
/** Connective constants: square and triangular are numerical estimates (Jensen 2004, Clisby-Jensen 2012), hexagonal is exact. */
export const MU: Record<Lat, number> = { square: 2.63815853, triangular: 4.15079722, hexagonal: Math.sqrt(2 + Math.SQRT2) };
export const COORD: Record<Lat, number> = { square: 4, triangular: 6, hexagonal: 3 };
export const GAMMA = 43 / 32, NU = 3 / 4;
const SQ: number[][] = [[1, 0], [0, 1], [-1, 0], [0, -1]], TR: number[][] = [[1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]];
const mod3 = (x: number) => ((x % 3) + 3) % 3;
/** Steps available from site (a, b). */
export function steps(lat: Lat, a: number, b: number): number[][] {
  if (lat === 'square') return SQ;
  if (lat === 'triangular') return TR;
  return mod3(a - b) === 1 ? [[1, 0], [-1, 1], [0, -1]] : [[0, 1], [1, -1], [-1, 0]];
}
export const validSite = (lat: Lat, a: number, b: number) => lat !== 'hexagonal' || mod3(a - b) !== 0;
/** Cartesian position of a site (bond length 1). */
export const xy = (lat: Lat, a: number, b: number): [number, number] => (lat === 'square' ? [a, b] : [a + b / 2, (b * Math.sqrt(3)) / 2]);
export const dist2 = (lat: Lat, a: number, b: number) => (lat === 'square' ? a * a + b * b : a * a + a * b + b * b);

export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// ---------- exact enumeration ----------
export type Exact = { counts: number[]; r2: number[] };
/** c_n and the mean squared end-to-end distance for n = 0..nmax by depth-first search (first step fixed, then multiplied by the symmetry). */
export function enumerate(lat: Lat, nmax: number): Exact {
  const L = 2 * nmax + 3, off = nmax + 1, occ = new Uint8Array(L * L), cnt = new Float64Array(nmax + 1), sum = new Float64Array(nmax + 1);
  const z = COORD[lat], start = lat === 'hexagonal' ? [1, 0] : [0, 0];
  const dfs = (a: number, b: number, d: number) => {
    cnt[d]++; sum[d] += dist2(lat, a - start[0], b - start[1]);
    if (d === nmax) return;
    for (const [da, db] of steps(lat, a, b)) { const x = a + da, y = b + db, k = (x + off) * L + y + off; if (occ[k]) continue; occ[k] = 1; dfs(x, y, d + 1); occ[k] = 0; }
  };
  occ[(start[0] + off) * L + start[1] + off] = 1;
  cnt[0] = 1; sum[0] = 0;
  const [da, db] = steps(lat, start[0], start[1])[0], x = start[0] + da, y = start[1] + db; occ[(x + off) * L + y + off] = 1; dfs(x, y, 1);
  const counts = Array.from(cnt, (c, n) => (n === 0 ? 1 : c * z)), r2 = Array.from(sum, (s, n) => (n === 0 ? 0 : s / cnt[n]));
  return { counts, r2 };
}
/** Estimates of the connective constant from c_n: the raw ratio c_n / c_(n-1) and the ratio corrected for n^(gamma - 1). */
export function muEstimates(counts: number[], n: number): { ratio: number; corrected: number; extrap: number } {
  const r = counts[n] / counts[n - 1], r1 = n > 1 ? counts[n - 1] / counts[n - 2] : r;
  return { ratio: r, corrected: r / (1 + (GAMMA - 1) / n), extrap: n > 1 ? n * r - (n - 1) * r1 : r };
}

// ---------- pivot algorithm ----------
function groupOps(lat: Lat): number[][] {
  const gens = lat === 'square' ? [[0, -1, 1, 0], [1, 0, 0, -1]] : [[0, -1, 1, 1], [0, 1, 1, 0]];
  const key = (m: number[]) => m.join(','), mul = (p: number[], q: number[]) => [p[0] * q[0] + p[1] * q[2], p[0] * q[1] + p[1] * q[3], p[2] * q[0] + p[3] * q[2], p[2] * q[1] + p[3] * q[3]];
  const seen = new Map<string, number[]>([[key([1, 0, 0, 1]), [1, 0, 0, 1]]]); let grow = true;
  while (grow) { grow = false; for (const m of [...seen.values()]) for (const g of gens) { const p = mul(g, m); if (!seen.has(key(p))) { seen.set(key(p), p); grow = true; } } }
  return [...seen.values()].filter((m) => !(m[0] === 1 && m[1] === 0 && m[2] === 0 && m[3] === 1));
}
export class PivotWalk {
  lat: Lat; n: number; a: Int32Array; b: Int32Array; L: number; occ: Uint8Array; ops: number[][]; rand: () => number; tries = 0; accepted = 0;
  constructor(lat: Lat, n: number, rand: () => number) {
    this.lat = lat; this.n = n; this.rand = rand; this.a = new Int32Array(n + 1); this.b = new Int32Array(n + 1); this.L = n + 3; this.occ = new Uint8Array(this.L * this.L); this.ops = groupOps(lat);
    let x = lat === 'hexagonal' ? 1 : 0, y = 0; const zig = lat === 'hexagonal' ? [[1, 0], [1, -1]] : [[1, 0]];
    for (let i = 0; i <= n; i++) { this.a[i] = x; this.b[i] = y; this.occ[this.idx(x, y)] = 1; const s = zig[i % zig.length]; x += s[0]; y += s[1]; }
  }
  idx(x: number, y: number) { const L = this.L; return (((x % L) + L) % L) * L + (((y % L) + L) % L); }
  /** One pivot attempt. Returns true when the walk changed. */
  attempt(): boolean {
    const { n, a, b, occ, ops, lat } = this; this.tries++;
    const k = 1 + Math.floor(this.rand() * (n - 1)), g = ops[Math.floor(this.rand() * ops.length)], tail = n - k <= k;
    const lo = tail ? k + 1 : 0, hi = tail ? n : k - 1, pa = a[k], pb = b[k];
    const na: number[] = [], nb: number[] = [];
    for (let i = lo; i <= hi; i++) { const da = a[i] - pa, db = b[i] - pb; const x = pa + g[0] * da + g[1] * db, y = pb + g[2] * da + g[3] * db; if (!validSite(lat, x, y)) return false; na.push(x); nb.push(y); }
    for (let i = lo; i <= hi; i++) occ[this.idx(a[i], b[i])] = 0;
    let placed = 0, ok = true;
    for (; placed < na.length; placed++) { const id = this.idx(na[placed], nb[placed]); if (occ[id]) { ok = false; break; } occ[id] = 1; }
    if (!ok) { for (let i = 0; i < placed; i++) occ[this.idx(na[i], nb[i])] = 0; for (let i = lo; i <= hi; i++) occ[this.idx(a[i], b[i])] = 1; return false; }
    for (let i = lo; i <= hi; i++) { a[i] = na[i - lo]; b[i] = nb[i - lo]; }
    this.accepted++; return true;
  }
  r2() { return dist2(this.lat, this.a[this.n] - this.a[0], this.b[this.n] - this.b[0]); }
  /** Run until `count` accepted pivots (for burning in; do not sample after a fixed number of accepted moves). */
  run(count: number, maxTries = 1e9) { let got = 0; while (got < count && maxTries-- > 0) if (this.attempt()) got++; return got; }
  isSelfAvoiding(): boolean { const s = new Set<string>(); for (let i = 0; i <= this.n; i++) { const k = this.a[i] + ',' + this.b[i]; if (s.has(k) || !validSite(this.lat, this.a[i], this.b[i])) return false; s.add(k); if (i > 0 && !steps(this.lat, this.a[i - 1], this.b[i - 1]).some(([da, db]) => this.a[i - 1] + da === this.a[i] && this.b[i - 1] + db === this.b[i])) return false; } return true; }
}
/** Mean squared end-to-end distance by the pivot algorithm: burn-in, then `samples` readings with `gap` pivot attempts (accepted or not) between them; counting only accepted pivots would bias the sample; the error comes from 10 blocks. */
export function pivotR2(lat: Lat, n: number, samples: number, rand: () => number, burn = 0, gap = 4): { mean: number; sem: number; acceptance: number } {
  const w = new PivotWalk(lat, n, rand); w.run(burn || Math.max(60, 3 * n)); const vals: number[] = [];
  for (let s = 0; s < samples; s++) { for (let g = 0; g < gap; g++) w.attempt(); vals.push(w.r2()); }
  const mean = vals.reduce((p, v) => p + v, 0) / samples, B = 10, per = Math.floor(samples / B), bm: number[] = [];
  for (let k = 0; k < B; k++) bm.push(vals.slice(k * per, (k + 1) * per).reduce((p, v) => p + v, 0) / per);
  const bmean = bm.reduce((p, v) => p + v, 0) / B, sem = Math.sqrt(bm.reduce((p, v) => p + (v - bmean) ** 2, 0) / (B - 1) / B);
  return { mean, sem, acceptance: w.accepted / w.tries };
}

// ---------- Rosenbluth growth ----------
export type Growth = { path: number[]; alive: number; W: number[] };
/** Grow one walk of up to n steps choosing a free neighbour uniformly. alive is the number of steps made before it was trapped (n if it was not). W[k] is the Rosenbluth weight after k steps. */
export function grow(lat: Lat, n: number, rand: () => number): Growth {
  const L = 2 * n + 5, off = n + 2, occ = new Uint8Array(L * L), start = lat === 'hexagonal' ? [1, 0] : [0, 0];
  let x = start[0], y = start[1]; const path = [x, y], W = [1]; occ[(x + off) * L + y + off] = 1; let w = 1, k = 0;
  for (; k < n; k++) {
    const free: number[][] = []; for (const s of steps(lat, x, y)) if (!occ[(x + s[0] + off) * L + y + s[1] + off]) free.push(s);
    if (!free.length) break; const s = free[Math.floor(rand() * free.length)]; w *= free.length; x += s[0]; y += s[1]; occ[(x + off) * L + y + off] = 1; path.push(x, y); W.push(w);
  }
  return { path, alive: k, W };
}
export type GrowthBatch = { alive: number[]; meanW: number[]; semW: number[]; N: number };
/** Many growths: alive[k] = how many were still going after k steps; meanW[k] estimates c_k (zero weight once trapped). */
export function growBatch(lat: Lat, n: number, N: number, rand: () => number): GrowthBatch {
  const alive = new Array(n + 1).fill(0), s1 = new Float64Array(n + 1), s2 = new Float64Array(n + 1);
  for (let t = 0; t < N; t++) { const g = grow(lat, n, rand); for (let k = 0; k <= g.alive; k++) { alive[k]++; s1[k] += g.W[k]; s2[k] += g.W[k] * g.W[k]; } }
  const meanW = Array.from(s1, (v) => v / N), semW = Array.from(s2, (v, k) => Math.sqrt(Math.max(0, v / N - meanW[k] ** 2) / N));
  return { alive, meanW, semW, N };
}

// ---------- simple sampling ----------
/** Plain random walks of n steps (each step uniform among all z neighbours); returns how many of N never revisit a site. */
export function simpleSample(lat: Lat, n: number, N: number, rand: () => number): number {
  const L = 2 * n + 5, off = n + 2, stamp = new Uint32Array(L * L); let good = 0;
  for (let t = 1; t <= N; t++) {
    let x = lat === 'hexagonal' ? 1 : 0, y = 0, ok = true; stamp[(x + off) * L + y + off] = t;
    for (let k = 0; k < n; k++) { const st = steps(lat, x, y), s = st[Math.floor(rand() * st.length)]; x += s[0]; y += s[1]; const id = (x + off) * L + y + off; if (stamp[id] === t) { ok = false; break; } stamp[id] = t; }
    if (ok) good++;
  }
  return good;
}
/** Walks of n steps tried, one at a time, until one is self-avoiding (or maxTries). Returns the path, the number of tries and the last failed walk (it ends at the step that crossed itself). */
export function firstSuccess(lat: Lat, n: number, rand: () => number, maxTries: number): { path: number[] | null; tries: number; fail: number[] } {
  const L = 2 * n + 5, off = n + 2, stamp = new Uint32Array(L * L);
  let fail: number[] = [];
  for (let t = 1; t <= maxTries; t++) {
    let x = lat === 'hexagonal' ? 1 : 0, y = 0, ok = true; const path = [x, y]; stamp[(x + off) * L + y + off] = t;
    for (let k = 0; k < n; k++) { const st = steps(lat, x, y), s = st[Math.floor(rand() * st.length)]; x += s[0]; y += s[1]; const id = (x + off) * L + y + off; if (stamp[id] === t) { ok = false; fail = path.concat([x, y]); break; } stamp[id] = t; path.push(x, y); }
    if (ok) return { path, tries: t, fail };
  }
  return { path: null, tries: maxTries, fail };
}
