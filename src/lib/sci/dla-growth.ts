// Fractal growth on a square lattice: diffusion-limited aggregation (Witten and Sander 1981), the Eden model (1961)
// and the dielectric breakdown model (Niemeyer, Pietronero and Wiesmann 1984) where growth goes as (gradient of a
// Laplace field)^eta. Plus the two ways of measuring a fractal dimension. Pure maths, no DOM.
/** A small seeded random generator (mulberry32) so runs can be repeated. */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export class Cluster {
  side: number; half: number; grid: Uint8Array; hits: Uint8Array;
  xs: Int32Array; ys: Int32Array; count = 0; rmax = 0; order: Int32Array;
  constructor(half: number) {
    this.half = half; this.side = 2 * half + 1; this.grid = new Uint8Array(this.side * this.side); this.hits = new Uint8Array(this.side * this.side);
    const cap = this.side * this.side; this.xs = new Int32Array(cap); this.ys = new Int32Array(cap); this.order = new Int32Array(cap);
    this.add(0, 0);
  }
  idx(x: number, y: number) { return (y + this.half) * this.side + (x + this.half); }
  has(x: number, y: number) { return this.grid[this.idx(x, y)] === 1; }
  add(x: number, y: number) {
    const i = this.idx(x, y); this.grid[i] = 1; this.xs[this.count] = x; this.ys[this.count] = y; this.order[i] = this.count; this.count++;
    const r = Math.hypot(x, y); if (r > this.rmax) this.rmax = r;
  }
  touches(x: number, y: number) { const g = this.grid, s = this.side, i = this.idx(x, y); return g[i - 1] === 1 || g[i + 1] === 1 || g[i - s] === 1 || g[i + s] === 1; }
}

export type DlaOpts = { stick?: number; hitsNeeded?: number };
/** Add one particle by diffusion-limited aggregation. Returns false when the cluster has grown too big for the lattice. */
export function dlaStep(cl: Cluster, rand: () => number, o: DlaOpts = {}): boolean {
  const stick = o.stick ?? 1, need = o.hitsNeeded ?? 1;
  const launch = Math.ceil(cl.rmax) + 5; const kill = Math.min(cl.half - 2, launch * 2 + 10);
  if (launch + 3 >= kill) return false;
  const k2 = kill * kill;
  for (;;) {
    const a = rand() * 2 * Math.PI; let x = Math.round(launch * Math.cos(a)), y = Math.round(launch * Math.sin(a));
    if (cl.has(x, y)) continue;
    let steps = 0;
    for (;;) {
      if (cl.touches(x, y) && (stick >= 1 || rand() < stick)) {
        if (need <= 1) { cl.add(x, y); return true; }
        const i = cl.idx(x, y); cl.hits[i]++; if (cl.hits[i] >= need) { cl.add(x, y); return true; } break;
      }
      const d = (rand() * 4) | 0; let nx = x, ny = y; if (d === 0) nx++; else if (d === 1) nx--; else if (d === 2) ny++; else ny--;
      if (!cl.has(nx, ny)) { x = nx; y = ny; }
      if (x * x + y * y > k2) break;
      if (++steps > 4e6) break;
    }
  }
}

/** Eden growth (type A): a random empty site next to the cluster is filled. */
export class Eden {
  cl: Cluster; per: Int32Array; n = 0; inPer: Uint8Array;
  constructor(half: number) { this.cl = new Cluster(half); this.per = new Int32Array(this.cl.grid.length); this.inPer = new Uint8Array(this.cl.grid.length); this.edge(0, 0); }
  private edge(x: number, y: number) {
    const c = this.cl; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (Math.abs(nx) >= c.half || Math.abs(ny) >= c.half) continue; const i = c.idx(nx, ny); if (!c.grid[i] && !this.inPer[i]) { this.inPer[i] = 1; this.per[this.n++] = i; } }
  }
  step(rand: () => number): boolean {
    if (this.n === 0 || this.cl.rmax > this.cl.half - 3) return false;
    const k = (rand() * this.n) | 0; const i = this.per[k]; this.per[k] = this.per[--this.n]; this.inPer[i] = 0;
    const x = (i % this.cl.side) - this.cl.half, y = Math.floor(i / this.cl.side) - this.cl.half; this.cl.add(x, y); this.edge(x, y); return true;
  }
}

/** Dielectric breakdown model: Laplace's equation outside the cluster (field 0 on the cluster, 1 on a far circle), growth chance proportional to field^eta at the empty sites touching the cluster. eta = 1 is DLA, eta = 0 is Eden. */
export class Dbm {
  cl: Cluster; phi: Float64Array; R: number; sweeps: number; eta: number;
  constructor(half: number, eta: number, sweeps = 8) {
    this.cl = new Cluster(half); this.R = half - 2; this.eta = eta; this.sweeps = sweeps; const s = this.cl.side;
    this.phi = new Float64Array(s * s);
    for (let y = -half; y <= half; y++) for (let x = -half; x <= half; x++) { const r = Math.hypot(x, y); this.phi[this.cl.idx(x, y)] = Math.min(1, Math.log(Math.max(r, 0.6) / 0.6) / Math.log(this.R / 0.6)); }
    this.phi[this.cl.idx(0, 0)] = 0;
  }
  /** Gauss-Seidel with over-relaxation on the disc of radius R (field fixed at 1 outside it and 0 on the cluster). */
  relax(sweeps = this.sweeps, omega = 1.85) {
    const c = this.cl, s = c.side, h = c.half, p = this.phi, g = c.grid; const R2 = this.R * this.R;
    const lim = Math.min(h - 1, Math.ceil(this.R));
    for (let it = 0; it < sweeps; it++) for (let y = -lim; y <= lim; y++) { const row = (y + h) * s + h; for (let x = -lim; x <= lim; x++) {
      if (x * x + y * y >= R2) { p[row + x] = 1; continue; }
      const i = row + x; if (g[i]) { p[i] = 0; continue; }
      p[i] += omega * ((p[i - 1] + p[i + 1] + p[i - s] + p[i + s]) / 4 - p[i]);
    } }
  }
  /** Add one site. Returns false when the cluster has reached the far circle. */
  step(rand: () => number): boolean {
    const c = this.cl; if (c.rmax > this.R - 4) return false;
    this.relax();
    const s = c.side, g = c.grid, p = this.phi; const cand: number[] = [], w: number[] = []; let tot = 0;
    const lim = Math.ceil(c.rmax) + 2;
    for (let y = -lim; y <= lim; y++) for (let x = -lim; x <= lim; x++) {
      const i = c.idx(x, y); if (g[i]) continue; if (!(g[i - 1] || g[i + 1] || g[i - s] || g[i + s])) continue;
      const v = Math.max(0, p[i]) ** this.eta; cand.push(i); w.push(v); tot += v;
    }
    if (!cand.length) return false;
    let u = rand() * tot, k = 0; while (k < cand.length - 1 && u >= w[k]) { u -= w[k]; k++; }
    const i = cand[k]; const x = (i % s) - c.half, y = Math.floor(i / s) - c.half; c.add(x, y); p[i] = 0; return true;
  }
  /** Growth probabilities of the current perimeter sites, for checks. */
  perimeterWeights(): { i: number; w: number }[] {
    const c = this.cl, s = c.side, g = c.grid, p = this.phi, out: { i: number; w: number }[] = [];
    const lim = Math.ceil(c.rmax) + 2; let tot = 0;
    for (let y = -lim; y <= lim; y++) for (let x = -lim; x <= lim; x++) { const i = c.idx(x, y); if (g[i] || !(g[i - 1] || g[i + 1] || g[i - s] || g[i + s])) continue; const v = Math.max(0, p[i]) ** this.eta; out.push({ i, w: v }); tot += v; }
    return out.map((o) => ({ i: o.i, w: o.w / tot }));
  }
}

/** Mass inside radius r of the seed (or of the given centre): N(r). Returns the sizes r and counts and the slope of log N against log r (the mass-radius dimension). */
export function massRadius(xs: ArrayLike<number>, ys: ArrayLike<number>, count: number, cx = 0, cy = 0, rMin = 3, rMaxFrac = 0.7): { r: number[]; n: number[]; dim: number } {
  const d: number[] = []; for (let i = 0; i < count; i++) d.push(Math.hypot(xs[i] - cx, ys[i] - cy)); d.sort((a, b) => a - b);
  const R = d[d.length - 1] * rMaxFrac; const r: number[] = [], n: number[] = []; let j = 0;
  for (let k = 0; ; k++) { const rr = rMin * 1.18 ** k; if (rr > R) break; while (j < d.length && d[j] <= rr) j++; r.push(rr); n.push(j); }
  return { r, n, dim: slope(r.map(Math.log), n.map(Math.log)) };
}
/** Box counting: number of s by s boxes holding at least one site, for s = 1, 2, 4, ... while at least minBoxes boxes fit across. Returns the slope of log N against log (1/s) over the sizes s >= sMin. */
export function boxCount(xs: ArrayLike<number>, ys: ArrayLike<number>, count: number, minBoxes = 4, sMin = 1): { s: number[]; n: number[]; dim: number } {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity; for (let i = 0; i < count; i++) { x0 = Math.min(x0, xs[i]); x1 = Math.max(x1, xs[i]); y0 = Math.min(y0, ys[i]); y1 = Math.max(y1, ys[i]); }
  const ext = Math.max(x1 - x0, y1 - y0) + 1; const S: number[] = [], N: number[] = [];
  for (let s = 1; s * minBoxes <= ext; s *= 2) { const set = new Set<number>(); const W = Math.ceil(ext / s) + 1; for (let i = 0; i < count; i++) set.add(Math.floor((ys[i] - y0) / s) * W + Math.floor((xs[i] - x0) / s)); S.push(s); N.push(set.size); }
  const k = S.map((v, i) => i).filter((i) => S[i] >= sMin);
  return { s: S, n: N, dim: slope(k.map((i) => -Math.log(S[i])), k.map((i) => Math.log(N[i]))) };
}
export function slope(x: number[], y: number[]): number {
  const n = x.length; if (n < 2) return NaN; const mx = x.reduce((a, b) => a + b, 0) / n, my = y.reduce((a, b) => a + b, 0) / n; let sxy = 0, sxx = 0;
  for (let i = 0; i < n; i++) { sxy += (x[i] - mx) * (y[i] - my); sxx += (x[i] - mx) ** 2; } return sxy / sxx;
}
/** Four-fold anisotropy: |sum r e^(4 i phi)| / sum r over the sites. 0 for a round cluster, 1 when every site lies on the axes or diagonals in the same pattern. */
export function anisotropy(xs: ArrayLike<number>, ys: ArrayLike<number>, count: number): number {
  let a = 0, b = 0, t = 0; for (let i = 0; i < count; i++) { const r = Math.hypot(xs[i], ys[i]); if (!r) continue; const ph = Math.atan2(ys[i], xs[i]); a += r * Math.cos(4 * ph); b += r * Math.sin(4 * ph); t += r; }
  return t ? Math.hypot(a, b) / t : 0;
}
