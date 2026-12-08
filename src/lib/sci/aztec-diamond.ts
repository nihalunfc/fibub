// Aztec diamond: random domino tilings by domino shuffling (Elkies, Kuperberg, Larsen, Propp 1992), tiling counts for rectangles.
// Squares have lower-left corner (i, j), stored at grid cell (i + N, j + N). Domino types: 1 north, 2 south (horizontal), 3 east, 4 west (vertical).
export const N_TYPE = 1, S_TYPE = 2, E_TYPE = 3, W_TYPE = 4;

export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/** Is the unit square with lower-left corner (i, j) inside the Aztec diamond of order n? */
export const inside = (i: number, j: number, n: number) => Math.abs(i + 0.5) + Math.abs(j + 0.5) <= n;

export class Tiling {
  n = 0; W: number; N: number; g: Int8Array; max: number;
  constructor(max: number) { this.max = max; this.N = max; this.W = 2 * max; this.g = new Int8Array(this.W * this.W); }
  at(i: number, j: number) { return i < -this.N || j < -this.N || i >= this.N || j >= this.N ? 0 : this.g[(j + this.N) * this.W + i + this.N]; }
  /** Is the cell (i, j) the left (horizontal) or bottom (vertical) square of its domino, at the current order? */
  first(i: number, j: number, t: number, n = this.n) { const p = (i + j + n) & 1; return t === N_TYPE || t === E_TYPE ? p === 0 : p === 1; }
}

/** One shuffle: order n to order n + 1. Returns false at the size limit. */
export function shuffle(T: Tiling, rand: () => number): boolean {
  const m = T.n, n = m + 1; if (n > T.max) return false;
  const W = T.W, N = T.N, g = T.g, h = new Int8Array(W * W);
  if (n > N) return false;
  // 1 destroy bad blocks: a north domino under a south one, an east domino left of a west one
  const dead = new Uint8Array(W * W);
  for (let j = -m; j < m; j++) for (let i = -m; i < m; i++) {
    const t = T.at(i, j); if (!t) continue; const k = (j + N) * W + i + N;
    if (t === N_TYPE && T.first(i, j, t, m) && T.at(i, j + 1) === S_TYPE) { dead[k] = dead[k + 1] = dead[k + W] = dead[k + W + 1] = 1; }
    else if (t === E_TYPE && T.first(i, j, t, m) && T.at(i + 1, j) === W_TYPE) { dead[k] = dead[k + 1] = dead[k + W] = dead[k + W + 1] = 1; }
  }
  // 2 slide every other domino one step in its direction
  for (let j = -m; j < m; j++) for (let i = -m; i < m; i++) {
    const k = (j + N) * W + i + N, t = g[k]; if (!t || dead[k]) continue;
    const ni = i + (t === E_TYPE ? 1 : t === W_TYPE ? -1 : 0), nj = j + (t === N_TYPE ? 1 : t === S_TYPE ? -1 : 0);
    if (ni < -N || nj < -N || ni >= N || nj >= N || !inside(ni, nj, n) || h[(nj + N) * W + ni + N]) throw new Error('slide clash');
    h[(nj + N) * W + ni + N] = t;
  }
  // 3 fill each empty 2 x 2 block with two dominoes that will move apart, horizontal or vertical on a fair coin
  for (let j = -n; j < n; j++) for (let i = -n; i < n; i++) {
    if (!inside(i, j, n) || h[(j + N) * W + i + N]) continue;
    const k = (j + N) * W + i + N;
    if (h[k + 1] || h[k + W] || h[k + W + 1] || !inside(i + 1, j + 1, n)) throw new Error('hole is not a block');
    if (rand() < 0.5) { h[k] = h[k + 1] = S_TYPE; h[k + W] = h[k + W + 1] = N_TYPE; } else { h[k] = h[k + W] = W_TYPE; h[k + 1] = h[k + W + 1] = E_TYPE; }
  }
  g.set(h); T.n = n; return true;
}

export function randomTiling(n: number, seed: number, max = n): Tiling { const T = new Tiling(Math.max(max, 1)), r = rng(seed); for (let k = 0; k < n; k++) shuffle(T, r); return T; }

/** Dominoes as [i, j, horizontal(1)/vertical(0), type]. */
export function dominoes(T: Tiling): number[][] {
  const out: number[][] = [];
  for (let j = -T.n; j < T.n; j++) for (let i = -T.n; i < T.n; i++) { const t = T.at(i, j); if (t && T.first(i, j, t)) out.push([i, j, t <= S_TYPE ? 1 : 0, t]); }
  return out;
}

/** True when the dominoes cover every square of the diamond exactly once. */
export function isTiling(T: Tiling): boolean {
  const n = T.n, seen = new Map<string, number>(); let cells = 0;
  for (const [i, j, hz] of dominoes(T)) for (const [a, b] of [[i, j], hz ? [i + 1, j] : [i, j + 1]]) { if (!inside(a, b, n)) return false; const key = a + ',' + b; if (seen.has(key)) return false; seen.set(key, 1); cells++; }
  return cells === 2 * n * (n + 1);
}

/** Number of domino tilings of the Aztec diamond of order n: 2^(n(n+1)/2). */
export const countAztec = (n: number): bigint => 1n << BigInt((n * (n + 1)) / 2);

/** Thurston height function at the lattice points; returns a Map keyed "i,j". */
export function heights(T: Tiling): Map<string, number> {
  const n = T.n, H = new Map<string, number>(), key = (i: number, j: number) => i + ',' + j;
  // square -> domino id by its first square
  const owner = new Map<string, string>();
  for (const [i, j, hz] of dominoes(T)) { const id = key(i, j); owner.set(id, id); owner.set(hz ? key(i + 1, j) : key(i, j + 1), id); }
  const sq = (i: number, j: number) => (inside(i, j, n) ? owner.get(key(i, j)) : undefined);
  const black = (i: number, j: number) => ((i + j) & 1) === 0;
  // moving along an edge with the square on the left black: +1; white: -1; along an edge inside a domino the sign is reversed and the size is 3
  const step = (i: number, j: number, di: number, dj: number) => {
    // left of travel direction (di, dj) is (-dj, di); the square on the left of the edge starting at (i, j)
    let li: number, lj: number, ri: number, rj: number;
    if (di === 1) { li = i; lj = j; ri = i; rj = j - 1; } else if (di === -1) { li = i - 1; lj = j - 1; ri = i - 1; rj = j; }
    else if (dj === 1) { li = i - 1; lj = j; ri = i; rj = j; } else { li = i; lj = j - 1; ri = i - 1; rj = j - 1; }
    const a = sq(li, lj), b = sq(ri, rj), col = inside(li, lj, n) ? black(li, lj) : !black(ri, rj);
    const inner = a !== undefined && a === b; return (col ? 1 : -1) * (inner ? -3 : 1);
  };
  const q: number[][] = [[-n, 0]]; H.set(key(-n, 0), 0);
  const ok = (i: number, j: number) => inside(i, j, n) || inside(i - 1, j, n) || inside(i, j - 1, n) || inside(i - 1, j - 1, n);
  while (q.length) {
    const [i, j] = q.pop()!, h = H.get(key(i, j))!;
    for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const a = i + di, b = j + dj; if (!ok(a, b) || H.has(key(a, b))) continue;
      // the edge must be on the boundary of the region or inside it
      const sa = di === 1 || dj === 1 ? [i, j] : [a, b];
      const e = di !== 0 ? [[sa[0], sa[1]], [sa[0], sa[1] - 1]] : [[sa[0], sa[1]], [sa[0] - 1, sa[1]]];
      if (!e.some(([x, y]) => inside(x, y, n))) continue;
      H.set(key(a, b), h + step(i, j, di, dj)); q.push([a, b]);
    }
  }
  return H;
}

// ---------- rectangles: exact counts with a profile (transfer-matrix) DP, Kasteleyn's formula, mutilated boards ----------
/** Number of domino tilings of a board with m rows and n columns with some cells removed (blocked[row * n + col] = true). Exact (BigInt). */
export function countTilings(m: number, n: number, blocked?: boolean[]): bigint {
  if (m < n) { const b2 = blocked ? Array.from({ length: m * n }, (_, k) => blocked[(k % m) * n + ((k / m) | 0)]) : undefined; return countTilings(n, m, b2); }
  // here width n <= m is the profile width, rows are of length n
  const w = n, h = m;
  const isB = (r: number, c: number) => !!blocked && blocked[r * w + c];
  // cells in row-major order; state = bitmask of the next w cells already filled
  let cur = new Map<number, bigint>([[0, 1n]]);
  for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) {
    const nxt = new Map<number, bigint>(); const add = (s: number, v: bigint) => nxt.set(s, (nxt.get(s) ?? 0n) + v);
    for (const [s, v] of cur) {
      const filled = (s & 1) !== 0, rest = s >> 1;
      if (isB(r, c)) { if (!filled) add(rest, v); continue; }
      if (filled) { add(rest, v); continue; }
      // horizontal: needs c + 1 < w, next cell free, and not blocked
      if (c + 1 < w && !(rest & 1) && !isB(r, c + 1)) add(rest | 1, v);
      // vertical: needs r + 1 < h, cell below free
      if (r + 1 < h && !isB(r + 1, c)) add(rest | (1 << (w - 1)), v);
    }
    cur = nxt;
  }
  return cur.get(0) ?? 0n;
}

/** Kasteleyn / Temperley-Fisher product formula for the m x n board (floating point; accurate to ~12 digits for small boards). */
export function kasteleyn(m: number, n: number): number { return (m * n) % 2 ? 0 : Math.exp(lnKasteleyn(m, n)); }
/** Natural log of the same count (safe for big boards). */
export function lnKasteleyn(m: number, n: number): number {
  if ((m * n) % 2) return -Infinity;
  let lg = 0;
  for (let j = 1; j <= m; j++) for (let k = 1; k <= n; k++) lg += Math.log(4 * Math.cos((Math.PI * j) / (m + 1)) ** 2 + 4 * Math.cos((Math.PI * k) / (n + 1)) ** 2);
  return lg / 4;
}

/** Entropy per square of domino tilings of a large board: Catalan's constant / pi. */
export const CATALAN = 0.915965594177219;
export const entropyPerSquare = CATALAN / Math.PI;
