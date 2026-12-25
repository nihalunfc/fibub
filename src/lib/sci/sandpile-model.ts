// Abelian sandpile (Bak, Tang and Wiesenfeld 1987; Dhar 1990): grains are dropped on a grid, a site with 4 or more
// grains topples (loses 4, gives one to each neighbour), grains that fall off the edge are lost. Pure maths, no DOM.

/** A small seeded random generator (mulberry32) so runs can be repeated. */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export type Avalanche = { topples: number; area: number; done: boolean };
export type Order = 'stack' | 'queue' | 'sweep';
export type Opts = {
  /** Closed walls: the toppling limit of a site is its number of neighbours and no grain is ever lost. Never settles when there are too many grains. */
  closed?: boolean;
  /** Stop and report done = false after this many topplings. */
  maxTopples?: number;
  order?: Order;
  /** Optional: counts how many times each site toppled (the odometer). */
  odometer?: Int32Array;
};

export class Sandpile {
  W: number; H: number; h: Int32Array;
  private seen: Uint32Array; private stamp = 0; private buf: Int32Array; private inq: Uint8Array;
  constructor(W: number, H = W) {
    this.W = W; this.H = H; this.h = new Int32Array(W * H);
    this.seen = new Uint32Array(W * H); this.buf = new Int32Array(W * H); this.inq = new Uint8Array(W * H);
  }
  limit(i: number, closed: boolean): number {
    if (!closed) return 4;
    const x = i % this.W, y = (i - x) / this.W;
    return (x > 0 ? 1 : 0) + (x < this.W - 1 ? 1 : 0) + (y > 0 ? 1 : 0) + (y < this.H - 1 ? 1 : 0);
  }
  /** Stabilise starting from the given sites (every site that may be unstable). */
  settle(starts: number[] | Int32Array, o: Opts = {}): Avalanche {
    const { W, H, h, buf, inq } = this; const N = W * H; const closed = !!o.closed; const cap = o.maxTopples ?? 5e7;
    const order = o.order ?? 'stack'; const odo = o.odometer;
    this.stamp++; const st = this.stamp; const seen = this.seen;
    let topples = 0, area = 0, done = true;
    if (order === 'sweep') {
      // repeated sweeps from the last site back to the first, until nothing is left to topple
      let any = true;
      while (any && done) {
        any = false;
        for (let i = N - 1; i >= 0; i--) {
          const lim = this.limit(i, closed);
          if (h[i] >= lim) {
            const t = Math.floor(h[i] / lim); h[i] -= t * lim; topples += t; any = true;
            if (seen[i] !== st) { seen[i] = st; area++; }
            if (odo) odo[i] += t;
            const x = i % W;
            if (x > 0) h[i - 1] += t; if (x < W - 1) h[i + 1] += t; if (i >= W) h[i - W] += t; if (i < N - W) h[i + W] += t;
            if (topples > cap) { done = false; break; }
          }
        }
      }
      return { topples, area, done };
    }
    let head = 0, tail = 0, top = 0; // buf as queue (circular) or stack
    const push = (i: number) => { if (inq[i]) return; inq[i] = 1; if (order === 'queue') { buf[tail] = i; tail = (tail + 1) % N; } else buf[top++] = i; };
    const count = () => (order === 'queue' ? (tail - head + N) % N : top);
    for (const s of starts) if (h[s] >= this.limit(s, closed)) push(s);
    while (count() > 0) {
      let i: number;
      if (order === 'queue') { i = buf[head]; head = (head + 1) % N; } else i = buf[--top];
      inq[i] = 0;
      const lim = this.limit(i, closed);
      if (h[i] < lim) continue;
      const t = Math.floor(h[i] / lim); h[i] -= t * lim; topples += t;
      if (seen[i] !== st) { seen[i] = st; area++; }
      if (odo) odo[i] += t;
      const x = i % W;
      if (x > 0) { h[i - 1] += t; if (h[i - 1] >= this.limit(i - 1, closed)) push(i - 1); }
      if (x < W - 1) { h[i + 1] += t; if (h[i + 1] >= this.limit(i + 1, closed)) push(i + 1); }
      if (i >= W) { h[i - W] += t; if (h[i - W] >= this.limit(i - W, closed)) push(i - W); }
      if (i < N - W) { h[i + W] += t; if (h[i + W] >= this.limit(i + W, closed)) push(i + W); }
      if (h[i] >= lim) push(i);
      if (topples > cap) { done = false; break; }
    }
    if (!done) inq.fill(0);
    return { topples, area, done };
  }
  /** Stabilise the whole grid. */
  settleAll(o: Opts = {}): Avalanche {
    const st: number[] = []; for (let i = 0; i < this.h.length; i++) if (this.h[i] >= this.limit(i, !!o.closed)) st.push(i);
    return this.settle(st, o);
  }
  /** Drop n grains at one site, then settle. */
  drop(x: number, y: number, n = 1, o: Opts = {}): Avalanche {
    const i = y * this.W + x; this.h[i] += n; return this.settle([i], o);
  }
  total(): number { let s = 0; for (let i = 0; i < this.h.length; i++) s += this.h[i]; return s; }
  fill(v: number) { this.h.fill(v); }
  clone(): Sandpile { const c = new Sandpile(this.W, this.H); c.h.set(this.h); return c; }
}

/** The recurrent configuration that is the identity of the sandpile group on an n by n grid (Dhar). */
export function identity(n: number): Int32Array {
  const a = new Sandpile(n); a.fill(6); a.settleAll();           // stab(2m), m = all 3
  const d = new Sandpile(n); for (let i = 0; i < d.h.length; i++) d.h[i] = 6 - a.h[i];
  d.settleAll(); return d.h;                                        // stab(2m - stab(2m))
}
/** Sandpile group addition: add the piles site by site, then topple. */
export function addPiles(a: Int32Array, b: Int32Array, n: number): Int32Array {
  const s = new Sandpile(n); for (let i = 0; i < s.h.length; i++) s.h[i] = a[i] + b[i]; s.settleAll(); return s.h;
}
/** A stable configuration is recurrent exactly when adding the "burning" grains (one for each edge to the sink) and toppling gives it back (Dhar's burning test). */
export function isRecurrent(h: Int32Array, n: number): boolean {
  const s = new Sandpile(n);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const sink = (x === 0 ? 1 : 0) + (x === n - 1 ? 1 : 0) + (y === 0 ? 1 : 0) + (y === n - 1 ? 1 : 0); s.h[y * n + x] = h[y * n + x] + sink; }
  s.settleAll(); for (let i = 0; i < h.length; i++) if (s.h[i] !== h[i]) return false; return true;
}
/** Brute-force count of recurrent configurations on an n by n grid (n of 1, 2 or 3). */
export function countRecurrent(n: number): number {
  const N = n * n; const h = new Int32Array(N); let c = 0;
  for (let k = 0; k < 4 ** N; k++) { let v = k; for (let i = 0; i < N; i++) { h[i] = v & 3; v >>= 2; } if (isRecurrent(h, n)) c++; }
  return c;
}
/** Order of the sandpile group = number of spanning trees of the grid with the edge sites joined to a sink = determinant of the toppling matrix (exact, fraction free). */
export function groupOrder(n: number): bigint {
  const N = n * n; const M: bigint[][] = [];
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const row = new Array<bigint>(N).fill(0n); const i = y * n + x; row[i] = 4n;
    if (x > 0) row[i - 1] = -1n; if (x < n - 1) row[i + 1] = -1n; if (y > 0) row[i - n] = -1n; if (y < n - 1) row[i + n] = -1n; M.push(row);
  }
  let sign = 1n, prev = 1n;
  for (let k = 0; k < N - 1; k++) {
    if (M[k][k] === 0n) { let r = k + 1; while (r < N && M[r][k] === 0n) r++; if (r === N) return 0n; [M[k], M[r]] = [M[r], M[k]]; sign = -sign; }
    for (let i = k + 1; i < N; i++) for (let j = k + 1; j < N; j++) M[i][j] = (M[i][j] * M[k][k] - M[i][k] * M[k][j]) / prev;
    prev = M[k][k];
  }
  return sign * M[N - 1][N - 1];
}

/** Grains at one site, then settle on a (2r+1) square grid; returns the pile. */
export function pileAtCentre(grains: number, side: number): Sandpile {
  const s = new Sandpile(side); const c = (side - 1) >> 1; s.drop(c, c, grains); return s;
}

/** Drive a pile with random single grains; returns avalanche sizes (topplings) and areas after a warm-up. */
export function drive(s: Sandpile, drops: number, seed: number, warm = 0): { topples: number[]; areas: number[]; density: number } {
  const r = rng(seed); const topples: number[] = [], areas: number[] = [];
  for (let k = 0; k < warm + drops; k++) {
    const x = Math.floor(r() * s.W), y = Math.floor(r() * s.H);
    const a = s.drop(x, y);
    if (k >= warm) { topples.push(a.topples); areas.push(a.area); }
  }
  return { topples, areas, density: s.total() / s.h.length };
}

/** Log-binned power-law fit of the sizes at least `min`: slope of log10(density) against log10(size) (about -tau). */
export function fitPowerLaw(sizes: number[], min = 1, perDecade = 4, maxFrac = 1): { slope: number; xs: number[]; ys: number[]; points: number } {
  const v = sizes.filter((s) => s >= min); if (!v.length) return { slope: NaN, xs: [], ys: [], points: 0 };
  let mx = 0; for (const s of v) if (s > mx) mx = s; const lo = Math.log10(min), hi = Math.log10(mx * 1.0001);
  const nb = Math.max(1, Math.ceil((hi - lo) * perDecade)); const cnt = new Array(nb).fill(0);
  for (const s of v) cnt[Math.min(nb - 1, Math.floor((Math.log10(s) - lo) * perDecade))]++;
  const xs: number[] = [], ys: number[] = [];
  for (let b = 0; b < nb; b++) {
    if (!cnt[b]) continue; const a = 10 ** (lo + b / perDecade), c = 10 ** (lo + (b + 1) / perDecade);
    xs.push(Math.sqrt(a * c)); ys.push(cnt[b] / (c - a) / v.length);
  }
  const m = Math.max(2, Math.floor(xs.length * maxFrac)); const X = xs.slice(0, m).map(Math.log10), Y = ys.slice(0, m).map(Math.log10);
  const n = X.length; if (n < 2) return { slope: NaN, xs, ys, points: n };
  const mxm = X.reduce((a, b) => a + b, 0) / n, mym = Y.reduce((a, b) => a + b, 0) / n;
  let sxy = 0, sxx = 0; for (let i = 0; i < n; i++) { sxy += (X[i] - mxm) * (Y[i] - mym); sxx += (X[i] - mxm) ** 2; }
  return { slope: sxy / sxx, xs, ys, points: n };
}
