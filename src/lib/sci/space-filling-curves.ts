// Space-filling curves (no DOM): Hilbert, Moore, Peano, Z-order (Morton), row by row, Sierpinski (closed, square) and Gosper.
// Lattice curves map a position d in [0, side^2) to a cell (x, y) and back. Points are returned as cell centres in [0, 1].
export type Kind = 'hilbert' | 'moore' | 'peano' | 'morton' | 'rows' | 'sierpinski' | 'gosper';
export type Info = { name: string; lattice: boolean; base: number; min: number; max: number; closed: boolean; continuous: boolean; blurb: string };
export const KINDS: Record<Kind, Info> = {
  hilbert: { name: 'Hilbert', lattice: true, base: 2, min: 1, max: 7, closed: false, continuous: true, blurb: 'Quarters the square each time and keeps every quarter in one piece. The best-known curve for keeping neighbours close.' },
  moore: { name: 'Moore', lattice: true, base: 2, min: 1, max: 7, closed: true, continuous: true, blurb: 'Four Hilbert curves joined into a closed loop: it ends right next to where it began.' },
  peano: { name: 'Peano', lattice: true, base: 3, min: 1, max: 4, closed: false, continuous: true, blurb: 'The first space-filling curve (1890): the square is cut into nine, and the path snakes through them.' },
  morton: { name: 'Z-order (Morton)', lattice: true, base: 2, min: 1, max: 6, closed: false, continuous: false, blurb: 'Interleave the bits of x and y. Very cheap to compute, but the path jumps across the square.' },
  rows: { name: 'Row by row', lattice: true, base: 2, min: 1, max: 5, closed: false, continuous: false, blurb: 'The ordinary way pictures are stored: each row left to right. Neighbours in a row stay close; neighbours in a column are a whole row apart.' },
  sierpinski: { name: 'Sierpinski', lattice: false, base: 2, min: 1, max: 13, closed: true, continuous: true, blurb: 'Split a right triangle at its right angle, again and again (Sierpinski 1912, from Knopp 1917). A closed loop that fills the square.' },
  gosper: { name: 'Gosper (flowsnake)', lattice: false, base: 7, min: 1, max: 5, closed: false, continuous: true, blurb: 'Seven-step hexagonal curve (Gosper 1973). It fills a ragged hexagon-like island whose edge has dimension about 1.13.' },
};
export const KIND_IDS = Object.keys(KINDS) as Kind[];
export const sideOf = (k: Kind, order: number) => (k === 'peano' ? 3 : 2) ** order;
export const cellsOf = (k: Kind, order: number) => sideOf(k, order) ** 2;

// ---- Hilbert (standard bit-twiddling form; n = 2^order) ----
function rot(n: number, x: number, y: number, rx: number, ry: number): [number, number] {
  if (ry === 0) { if (rx === 1) { x = n - 1 - x; y = n - 1 - y; } return [y, x]; }
  return [x, y];
}
export function hilbertD2xy(order: number, d: number): [number, number] {
  const n = 2 ** order; let x = 0, y = 0, t = d;
  for (let s = 1; s < n; s *= 2) {
    const rx = 1 & Math.floor(t / 2), ry = 1 & (t ^ rx);
    [x, y] = rot(s, x, y, rx, ry); x += s * rx; y += s * ry; t = Math.floor(t / 4);
  }
  return [x, y];
}
export function hilbertXy2d(order: number, x: number, y: number): number {
  const n = 2 ** order; let d = 0;
  for (let s = n / 2; s >= 1; s /= 2) {
    const rx = (x & s) > 0 ? 1 : 0, ry = (y & s) > 0 ? 1 : 0;
    d += s * s * ((3 * rx) ^ ry); [x, y] = rot(n, x, y, rx, ry);
  }
  return d;
}
// ---- Moore: four Hilbert curves in a loop ----
export function mooreD2xy(order: number, d: number): [number, number] {
  const s = 2 ** (order - 1), q = Math.floor(d / (s * s)), [lx, ly] = hilbertD2xy(order - 1, d - q * s * s);
  if (q < 2) return [s - 1 - ly, lx + (q === 1 ? s : 0)];
  return [ly + s, s - 1 - lx + (q === 2 ? s : 0)];
}
export function mooreXy2d(order: number, x: number, y: number): number {
  const s = 2 ** (order - 1), qx = x >= s ? 1 : 0, qy = y >= s ? 1 : 0, q = qx === 0 ? qy : qy === 1 ? 2 : 3;
  const X = x - qx * s, Y = y - qy * s;
  const [lx, ly] = q < 2 ? [Y, s - 1 - X] : [s - 1 - Y, X];
  return q * s * s + hilbertXy2d(order - 1, lx, ly);
}
// ---- Z-order ----
export function mortonD2xy(order: number, d: number): [number, number] {
  let x = 0, y = 0, t = d;
  for (let i = 0; i < order; i++) { x += (t % 2) * 2 ** i; t = Math.floor(t / 2); y += (t % 2) * 2 ** i; t = Math.floor(t / 2); }
  return [x, y];
}
export function mortonXy2d(order: number, x: number, y: number): number {
  let d = 0;
  for (let i = 0; i < order; i++) { d += (Math.floor(x / 2 ** i) % 2) * 4 ** i + (Math.floor(y / 2 ** i) % 2) * 2 * 4 ** i; }
  return d;
}
// ---- Peano (base 3, serpentine) ----
export function peanoD2xy(order: number, d: number): [number, number] {
  const dig: number[] = []; let t = d; for (let i = 0; i < 2 * order; i++) { dig.unshift(t % 3); t = Math.floor(t / 3); }
  let x = 0, y = 0, sx = 0, sy = 0;
  for (let i = 0; i < order; i++) {
    const tx = dig[2 * i], ty = dig[2 * i + 1];
    x = x * 3 + (sy % 2 ? 2 - tx : tx); sx += tx; y = y * 3 + (sx % 2 ? 2 - ty : ty); sy += ty;
  }
  return [x, y];
}
export function peanoXy2d(order: number, x: number, y: number): number {
  const X: number[] = [], Y: number[] = []; let a = x, b = y;
  for (let i = 0; i < order; i++) { X.unshift(a % 3); Y.unshift(b % 3); a = Math.floor(a / 3); b = Math.floor(b / 3); }
  let d = 0, sx = 0, sy = 0;
  for (let i = 0; i < order; i++) {
    const tx = sy % 2 ? 2 - X[i] : X[i]; sx += tx; const ty = sx % 2 ? 2 - Y[i] : Y[i]; sy += ty; d = d * 9 + tx * 3 + ty;
  }
  return d;
}
export function rowsD2xy(order: number, d: number): [number, number] { const s = 2 ** order; return [d % s, Math.floor(d / s)]; }
export function rowsXy2d(order: number, x: number, y: number) { return y * 2 ** order + x; }

/** Cell of position d on a lattice curve. */
export function d2xy(kind: Kind, order: number, d: number): [number, number] {
  switch (kind) { case 'hilbert': return hilbertD2xy(order, d); case 'moore': return mooreD2xy(order, d); case 'peano': return peanoD2xy(order, d); case 'morton': return mortonD2xy(order, d); case 'rows': return rowsD2xy(order, d); default: throw new Error('not a lattice curve'); }
}
/** Position of a cell on a lattice curve. */
export function xy2d(kind: Kind, order: number, x: number, y: number): number {
  switch (kind) { case 'hilbert': return hilbertXy2d(order, x, y); case 'moore': return mooreXy2d(order, x, y); case 'peano': return peanoXy2d(order, x, y); case 'morton': return mortonXy2d(order, x, y); case 'rows': return rowsXy2d(order, x, y); default: throw new Error('not a lattice curve'); }
}

// ---- Sierpinski (Knopp) and Gosper ----
function sierpinski(order: number) {
  const xs: number[] = [], ys: number[] = [];
  const rec = (ax: number, ay: number, bx: number, by: number, cx: number, cy: number, k: number) => {
    if (k === 0) { xs.push(ax); ys.push(ay); return; }
    const mx = (ax + bx) / 2, my = (ay + by) / 2; rec(ax, ay, cx, cy, mx, my, k - 1); rec(cx, cy, bx, by, mx, my, k - 1);
  };
  rec(0, 0, 1, 1, 1, 0, order); rec(1, 1, 0, 0, 0, 1, order);
  return { x: Float64Array.from(xs), y: Float64Array.from(ys) };
}
function gosper(order: number) {
  let s = 'A'; for (let i = 0; i < order; i++) s = s.replace(/[AB]/g, (c) => (c === 'A' ? 'A-B--B+A++AA+B-' : '+A-BB--B-A++A+B'));
  const xs = [0], ys = [0]; let x = 0, y = 0, a = 0;
  for (const c of s) { if (c === '+') a += 1; else if (c === '-') a -= 1; else { x += Math.cos((a * Math.PI) / 3); y += Math.sin((a * Math.PI) / 3); xs.push(x); ys.push(y); } }
  return { x: Float64Array.from(xs), y: Float64Array.from(ys) };
}
export type Path = { x: Float64Array; y: Float64Array; n: number; box: [number, number, number, number]; side: number };
/** Points of the curve in order. Lattice curves give cell centres in [0, 1]; the others are scaled to fit [0, 1] with the aspect ratio kept. */
export function curvePath(kind: Kind, order: number): Path {
  const inf = KINDS[kind]; order = Math.max(inf.min, Math.min(inf.max, Math.round(order)));
  let x: Float64Array, y: Float64Array, side = 0;
  if (inf.lattice) {
    side = sideOf(kind, order); const n = side * side; x = new Float64Array(n); y = new Float64Array(n);
    for (let d = 0; d < n; d++) { const [a, b] = d2xy(kind, order, d); x[d] = (a + 0.5) / side; y[d] = (b + 0.5) / side; }
  } else { const r = kind === 'sierpinski' ? sierpinski(order) : gosper(order); x = r.x; y = r.y; }
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (let i = 0; i < x.length; i++) { x0 = Math.min(x0, x[i]); x1 = Math.max(x1, x[i]); y0 = Math.min(y0, y[i]); y1 = Math.max(y1, y[i]); }
  if (!inf.lattice) { const m = Math.max(x1 - x0, y1 - y0) || 1; for (let i = 0; i < x.length; i++) { x[i] = (x[i] - x0) / m; y[i] = (y[i] - y0) / m; } x1 = (x1 - x0) / m; y1 = (y1 - y0) / m; x0 = 0; y0 = 0; }
  return { x, y, n: x.length, box: [x0, y0, x1, y1], side };
}
export type Stats = { points: number; steps: number; step: number; maxStep: number; jumps: number; length: number };
/** Step lengths: `step` is the shortest, `jumps` counts steps longer than 1.5 times it. Lengths are in the unit square's units. */
export function pathStats(p: Path, closed = false): Stats {
  let min = Infinity, max = 0, len = 0; const d: number[] = [];
  const m = p.n - 1 + (closed ? 1 : 0);
  for (let i = 0; i < m; i++) { const j = (i + 1) % p.n, s = Math.hypot(p.x[j] - p.x[i], p.y[j] - p.y[i]); d.push(s); min = Math.min(min, s); max = Math.max(max, s); len += s; }
  let jumps = 0; for (const s of d) if (s > 1.5 * min) jumps++;
  return { points: p.n, steps: m, step: min === Infinity ? 0 : min, maxStep: max, jumps, length: len };
}
/** Box-counting estimate from two orders: ln(steps ratio) / ln(step size ratio), each step size measured against the picture's width. */
export function dimension(kind: Kind, order: number): number {
  const inf = KINDS[kind]; if (order <= inf.min) return NaN;
  const a = curvePath(kind, order - 1), b = curvePath(kind, order), sa = pathStats(a, inf.closed), sb = pathStats(b, inf.closed);
  const pad = inf.lattice ? 1 : 0, wa = Math.max(a.box[2] - a.box[0], a.box[3] - a.box[1]) + pad * sa.step, wb = Math.max(b.box[2] - b.box[0], b.box[3] - b.box[1]) + pad * sb.step;
  const ca = inf.lattice ? sa.points : sa.steps, cb = inf.lattice ? sb.points : sb.steps;
  return Math.log(cb / ca) / Math.log((sa.step / wa) / (sb.step / wb));
}

// ---- Locality ----
/** Mean straight-line distance, in cells, between positions d and d + k on a lattice curve. */
export function meanDistance(kind: Kind, order: number, k: number): number {
  const n = cellsOf(kind, order); if (k >= n) return NaN; let s = 0;
  const X = new Int32Array(n), Y = new Int32Array(n); for (let d = 0; d < n; d++) { const [a, b] = d2xy(kind, order, d); X[d] = a; Y[d] = b; }
  for (let d = 0; d + k < n; d++) s += Math.hypot(X[d + k] - X[d], Y[d + k] - Y[d]);
  return s / (n - k);
}
/** Position of every cell (index y * side + x). */
export function gridIndex(kind: Kind, order: number): Int32Array {
  const side = sideOf(kind, order), g = new Int32Array(side * side);
  for (let y = 0; y < side; y++) for (let x = 0; x < side; x++) g[y * side + x] = xy2d(kind, order, x, y);
  return g;
}
/** Number of separate runs of consecutive positions a w by h box of cells breaks into, for the box at (bx, by). */
export function boxRuns(g: Int32Array, side: number, bx: number, by: number, w: number, h: number): number {
  const v: number[] = []; for (let y = by; y < by + h; y++) for (let x = bx; x < bx + w; x++) v.push(g[y * side + x]);
  v.sort((a, b) => a - b); let r = 1; for (let i = 1; i < v.length; i++) if (v[i] !== v[i - 1] + 1) r++; return r;
}
/** Average number of runs over every position of the box (up to about 4000 positions, otherwise an even sample). */
export function meanRuns(g: Int32Array, side: number, w: number, h: number): { mean: number; max: number } {
  const nx = side - w + 1, ny = side - h + 1; if (nx < 1 || ny < 1) return { mean: NaN, max: NaN };
  const stride = Math.max(1, Math.ceil(Math.sqrt((nx * ny) / 4000))); let s = 0, c = 0, mx = 0;
  for (let y = 0; y < ny; y += stride) for (let x = 0; x < nx; x += stride) { const r = boxRuns(g, side, x, y, w, h); s += r; c++; if (r > mx) mx = r; }
  return { mean: s / c, max: mx };
}
// ---- Pictures unfolded along a curve ----
export type Rgb = [number, number, number];
export const PICTURES: Record<string, { name: string; at: (x: number, y: number) => Rgb }> = {
  gradient: { name: 'Smooth gradient', at: (x, y) => { const t = (x + y) / 2; return [255 * t, 255 * (0.3 + 0.5 * t), 255 * (1 - t)]; } },
  rings: { name: 'Rings', at: (x, y) => { const v = 0.5 + 0.5 * Math.cos(Math.hypot(x - 0.5, y - 0.5) * 40); return [255 * v, 255 * v, 255 * (0.4 + 0.6 * v)]; } },
  stripes: { name: 'Diagonal stripes', at: (x, y) => { const v = Math.floor((x + y) * 8) % 2; return v ? [20, 20, 20] : [240, 220, 120]; } },
  checker: { name: 'Checkerboard 8 by 8', at: (x, y) => ((Math.floor(x * 8) + Math.floor(y * 8)) % 2 ? [30, 60, 150] : [240, 240, 240]) },
};
export const luma = (c: ArrayLike<number>) => (0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]) / 255;
/** Mean absolute change of a signal from one entry to the next: small means smooth. */
export function roughness(v: ArrayLike<number>): number { let s = 0; for (let i = 1; i < v.length; i++) s += Math.abs(v[i] - v[i - 1]); return v.length > 1 ? s / (v.length - 1) : 0; }
/** The picture's brightness listed in curve order (a lattice curve of the given order). */
export function unfold(kind: Kind, order: number, lum: (x: number, y: number) => number): Float64Array {
  const side = sideOf(kind, order), n = side * side, out = new Float64Array(n);
  for (let d = 0; d < n; d++) { const [a, b] = d2xy(kind, order, d); out[d] = lum((a + 0.5) / side, (b + 0.5) / side); }
  return out;
}

// ---- Visited more than once (Netto) ----
/** Positions of the cells whose closed squares contain the point (px, py) in [0,1]^2 (1, 2 or 4 cells), sorted. */
export function touching(kind: Kind, order: number, px: number, py: number): number[] {
  const side = sideOf(kind, order), fx = px * side, fy = py * side, eps = 1e-9, xs: number[] = [], ys: number[] = [];
  const cands = (f: number, o: number[]) => { const r = Math.round(f); if (Math.abs(f - r) < eps) { if (r - 1 >= 0) o.push(r - 1); if (r < side) o.push(r); } else o.push(Math.floor(f)); };
  cands(fx, xs); cands(fy, ys);
  const out: number[] = []; for (const x of xs) for (const y of ys) out.push(xy2d(kind, order, x, y)); return out.sort((a, b) => a - b);
}
/** Group sorted positions into separate passes: neighbours at most `gap` apart are the same pass. */
export function passes(d: number[], gap = 1): number[][] {
  const g: number[][] = []; for (const v of d) { const l = g[g.length - 1]; if (l && v - l[l.length - 1] <= gap) l.push(v); else g.push([v]); } return g;
}

// ---- Colour by position (viridis, 5 stops) ----
const V: Rgb[] = [[68, 1, 84], [59, 82, 139], [33, 145, 140], [94, 201, 98], [253, 231, 37]];
export function viridis(t: number): Rgb {
  const u = Math.max(0, Math.min(1, t)) * 4, i = Math.min(3, Math.floor(u)), f = u - i;
  return [0, 1, 2].map((c) => Math.round(V[i][c] + (V[i + 1][c] - V[i][c]) * f)) as Rgb;
}
