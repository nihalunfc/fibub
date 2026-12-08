// Pure maths for the Origami maths tool: Huzita-Hatori axioms, Abe trisection, Beloch/Messer cube root, Haga folds,
// single-vertex flat-folding checks (Maekawa, Kawasaki, crimp) and a layer-order test for grid crease patterns.
export type Pt = { x: number; y: number };
/** A fold line n.x = c with |n| = 1. */
export type Line = { nx: number; ny: number; c: number };
export const P = (x: number, y: number): Pt => ({ x, y });
const EPS = 1e-12;
export const dist = (a: Pt, b: Pt) => Math.hypot(a.x - b.x, a.y - b.y);
export function lineThrough(a: Pt, b: Pt): Line | null { const dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy); if (l < EPS) return null; const nx = -dy / l, ny = dx / l; return { nx, ny, c: nx * a.x + ny * a.y }; }
export const side = (l: Line, p: Pt) => l.nx * p.x + l.ny * p.y - l.c;
export function reflect(l: Line, p: Pt): Pt { const s = side(l, p); return { x: p.x - 2 * s * l.nx, y: p.y - 2 * s * l.ny }; }
export const onLine = (l: Line, p: Pt, tol = 1e-9) => Math.abs(side(l, p)) < tol;
export function meet(a: Line, b: Line): Pt | null { const det = a.nx * b.ny - a.ny * b.nx; if (Math.abs(det) < 1e-12) return null; return { x: (a.c * b.ny - a.ny * b.c) / det, y: (a.nx * b.c - a.c * b.nx) / det }; }
/** Angle (degrees, 0..180) of a line's direction. */
export const dirAngle = (l: Line) => { let a = (Math.atan2(l.nx, -l.ny) * 180) / Math.PI; if (a < 0) a += 180; if (a >= 180) a -= 180; return a; };
/** Clip a line to the box [x0,x1] x [y0,y1]; returns two end points or null. */
export function clipLine(l: Line, x0 = 0, y0 = 0, x1 = 1, y1 = 1): [Pt, Pt] | null {
  const pts: Pt[] = []; const add = (p: Pt) => { if (!pts.some((q) => dist(p, q) < 1e-9)) pts.push(p); };
  for (const x of [x0, x1]) if (Math.abs(l.ny) > 1e-12) { const y = (l.c - l.nx * x) / l.ny; if (y >= y0 - 1e-9 && y <= y1 + 1e-9) add({ x, y: Math.min(y1, Math.max(y0, y)) }); }
  for (const y of [y0, y1]) if (Math.abs(l.nx) > 1e-12) { const x = (l.c - l.ny * y) / l.nx; if (x >= x0 - 1e-9 && x <= x1 + 1e-9) add({ x: Math.min(x1, Math.max(x0, x)), y }); }
  return pts.length >= 2 ? [pts[0], pts[1]] : null;
}
// ---- the seven axioms: each returns all fold lines that work ----
export const axiom1 = (p1: Pt, p2: Pt): Line[] => { const l = lineThrough(p1, p2); return l ? [l] : []; };
export const axiom2 = (p1: Pt, p2: Pt): Line[] => { const d = dist(p1, p2); if (d < EPS) return []; const nx = (p2.x - p1.x) / d, ny = (p2.y - p1.y) / d; return [{ nx, ny, c: nx * (p1.x + p2.x) / 2 + ny * (p1.y + p2.y) / 2 }]; };
export function axiom3(l1: Line, l2: Line): Line[] { // fold l1 onto l2: angle bisectors (one if parallel)
  const out: Line[] = []; const det = l1.nx * l2.ny - l1.ny * l2.nx;
  if (Math.abs(det) < 1e-12) { const same = l1.nx * l2.nx + l1.ny * l2.ny > 0; const c2 = same ? l2.c : -l2.c; out.push({ nx: l1.nx, ny: l1.ny, c: (l1.c + c2) / 2 }); return out; }
  const q = meet(l1, l2)!; let bx = l1.nx + l2.nx, by = l1.ny + l2.ny, m = Math.hypot(bx, by); if (m > 1e-12) { bx /= m; by /= m; out.push({ nx: -by, ny: bx, c: -by * q.x + bx * q.y }); }
  bx = l1.nx - l2.nx; by = l1.ny - l2.ny; m = Math.hypot(bx, by); if (m > 1e-12) { bx /= m; by /= m; out.push({ nx: -by, ny: bx, c: -by * q.x + bx * q.y }); } return out; }
export const axiom4 = (p: Pt, l: Line): Line[] => [{ nx: -l.ny, ny: l.nx, c: -l.ny * p.x + l.nx * p.y }];
export function axiom5(p1: Pt, l: Line, p2: Pt): Line[] { // fold p1 onto l with the crease through p2
  const r = dist(p1, p2); const d = side(l, p2); if (Math.abs(d) > r + 1e-12) return []; const h = Math.sqrt(Math.max(0, r * r - d * d)); const foot: Pt = { x: p2.x - d * l.nx, y: p2.y - d * l.ny }; const tx = -l.ny, ty = l.nx;
  const qs = h < 1e-9 ? [foot] : [{ x: foot.x + h * tx, y: foot.y + h * ty }, { x: foot.x - h * tx, y: foot.y - h * ty }]; const out: Line[] = [];
  for (const q of qs) { if (dist(q, p1) < 1e-12) { const t = lineThrough(p2, p1); if (t) out.push({ nx: -t.ny, ny: t.nx, c: -t.ny * p2.x + t.nx * p2.y }); continue; } out.push(...axiom2(p1, q)); } return out; }
export function axiom6(p1: Pt, l1: Line, p2: Pt, l2: Line): Line[] { // fold p1 onto l1 and p2 onto l2: up to three lines (common tangents of two parabolas)
  const e1 = side(l1, p1), e2 = side(l2, p2); const g = (th: number) => { const nx = Math.cos(th), ny = Math.sin(th); const a = l1.nx * nx + l1.ny * ny, b = l2.nx * nx + l2.ny * ny; return a * b * (nx * (p1.x - p2.x) + ny * (p1.y - p2.y)) - (e1 * b) / 2 + (e2 * a) / 2; };
  const N = 7200, roots: number[] = []; let prev = g(0), prevAbs = Math.abs(prev), prev2 = prevAbs; const vals: number[] = [prev];
  for (let i = 1; i <= N; i++) vals.push(g((Math.PI * i) / N));
  for (let i = 0; i < N; i++) { const a = vals[i], b = vals[i + 1]; if (a === 0) { roots.push((Math.PI * i) / N); continue; } if (a * b < 0) { let lo = (Math.PI * i) / N, hi = (Math.PI * (i + 1)) / N, flo = a; for (let k = 0; k < 60; k++) { const m = (lo + hi) / 2, fm = g(m); if (flo * fm <= 0) hi = m; else { lo = m; flo = fm; } } roots.push((lo + hi) / 2); }
    else if (i > 0 && Math.abs(a) < Math.abs(vals[i - 1]) && Math.abs(a) <= Math.abs(b) && Math.abs(a) < 1e-4) { let lo = (Math.PI * (i - 1)) / N, hi = (Math.PI * (i + 1)) / N; for (let k = 0; k < 80; k++) { const m1 = lo + (hi - lo) / 3, m2 = hi - (hi - lo) / 3; if (Math.abs(g(m1)) < Math.abs(g(m2))) hi = m2; else lo = m1; } const th = (lo + hi) / 2; if (Math.abs(g(th)) < 1e-9) roots.push(th); } }
  void prev2; void prevAbs;
  const out: Line[] = []; for (const th of roots) { const nx = Math.cos(th), ny = Math.sin(th); const a = l1.nx * nx + l1.ny * ny; if (Math.abs(a) < 1e-9) continue; const c = nx * p1.x + ny * p1.y - e1 / (2 * a); const ln: Line = { nx, ny, c }; const r1 = reflect(ln, p1), r2 = reflect(ln, p2); if (Math.abs(side(l1, r1)) < 1e-7 && Math.abs(side(l2, r2)) < 1e-7 && !out.some((o) => Math.abs(o.nx * nx + o.ny * ny - 1) < 1e-9 && Math.abs(o.c - c) < 1e-7)) out.push(ln); }
  // a point that already sits on its line: the crease may also be perpendicular to that line (point slides along it)
  const addSpecial = (e: number, la: Line, pa: Pt, lb: Line, pb: Pt, eb: number) => { if (Math.abs(e) > 1e-12) return; const nx = -la.ny, ny = la.nx; const b = lb.nx * nx + lb.ny * ny; if (Math.abs(b) < 1e-9) return; const c = nx * pb.x + ny * pb.y - eb / (2 * b); const ln: Line = { nx, ny, c }; const ra = reflect(ln, pa), rb = reflect(ln, pb); if (Math.abs(side(la, ra)) < 1e-7 && Math.abs(side(lb, rb)) < 1e-7 && !out.some((o) => Math.abs(Math.abs(o.nx * nx + o.ny * ny) - 1) < 1e-9 && Math.abs(o.nx * nx + o.ny * ny > 0 ? o.c - c : o.c + c) < 1e-7)) out.push(ln); };
  addSpecial(e1, l1, p1, l2, p2, e2); addSpecial(e2, l2, p2, l1, p1, e1);
  return out; }
export function axiom7(p: Pt, l1: Line, l2: Line): Line[] { // fold p onto l1 with the crease perpendicular to l2
  const ux = l2.nx, uy = l2.ny; const a = l1.nx * ux + l1.ny * uy; if (Math.abs(a) < 1e-12) return []; const e = side(l1, p); const c = ux * p.x + uy * p.y - e / (2 * a); return [{ nx: ux, ny: uy, c }]; }

// ---- constructions ----
/** Abe's trisection. Angle alpha (radians, 0 < alpha < 90 deg) between the bottom edge of the unit square and a line from the corner A=(0,0).
 *  Creases at heights h and h/2. Fold so that A lands on the lower crease and D=(0,h) lands on the angle line: A' then sits at angle alpha/3 from A. */
export function abeTrisect(alpha: number, h = 0.5): { ok: boolean; fold: Line | null; a2: Pt | null; d2: Pt | null; third: number; error: number } {
  const A = P(0, 0), D = P(0, h); const ray: Line = { nx: -Math.sin(alpha), ny: Math.cos(alpha), c: 0 }; const low: Line = { nx: 0, ny: 1, c: h / 2 };
  const sols = axiom6(A, low, D, ray); let best: Line | null = null, bestErr = Infinity, bt = NaN;
  for (const l of sols) { const a2 = reflect(l, A); if (dist(a2, A) < 1e-9) continue; const t = Math.atan2(a2.y, a2.x); const e = Math.abs(t - alpha / 3); if (e < bestErr) { bestErr = e; best = l; bt = t; } }
  if (!best) return { ok: false, fold: null, a2: null, d2: null, third: NaN, error: NaN };
  return { ok: true, fold: best, a2: reflect(best, A), d2: reflect(best, D), third: bt, error: bestErr };
}
/** Beloch fold for the cube root of k: x^3 - k = 0 scaled by s so everything fits the paper: P1=(0,s), L1: y=-s, P2=(-k s, 0)... returns the crease whose slope is the root. */
export function belochCubeRoot(k: number): { fold: Line | null; root: number; p1: Pt; p2: Pt; l1: Line; l2: Line } {
  // Beloch: for x^3 + a x^2 + b x + c = 0 use P1 = (a, 1), L1: y = -1, P2 = (c, b), L2: x = -c; the crease has slope equal to a root.
  const a = 0, b = 0, c = -k; const p1 = P(a, 1), p2 = P(c, b), l1: Line = { nx: 0, ny: 1, c: -1 }, l2: Line = { nx: 1, ny: 0, c: -c };
  const sols = axiom6(p1, l1, p2, l2); let fold: Line | null = null, root = NaN;
  for (const l of sols) { const slope = Math.abs(l.ny) < 1e-12 ? Infinity : -l.nx / l.ny; if (Number.isFinite(slope) && Math.abs(slope * slope * slope - k) < 1e-6) { fold = l; root = slope; } }
  return { fold, root, p1, p2, l1, l2 };
}
/** Messer-style cube root on the unit square: fold corner A=(0,0) onto the top edge and the point (1/3,0) onto the crease x = 2/3.
 *  The corner lands at x = 1/(1+cbrt 2), so the top edge is cut into pieces in the ratio 1 : cbrt 2. */
export function messerCubeRoot(): { fold: Line; a2: Pt; b2: Pt; ratio: number; error: number } {
  const A = P(0, 0), B1 = P(1 / 3, 0); const sols = axiom6(A, { nx: 0, ny: 1, c: 1 }, B1, { nx: 1, ny: 0, c: 2 / 3 }); const target = 1 / (1 + Math.cbrt(2)); let best = sols[0], err = Infinity;
  for (const l of sols) { const a2 = reflect(l, A); const b2 = reflect(l, B1); if (a2.x < -1e-9 || a2.x > 1 + 1e-9 || b2.x > 1 + 1e-9) continue; const e = Math.abs(a2.x - target); if (e < err) { err = e; best = l; } }
  const a2 = reflect(best, A); return { fold: best, a2, b2: reflect(best, B1), ratio: (1 - a2.x) / a2.x, error: Math.abs(((1 - a2.x) / a2.x) - Math.cbrt(2)) };
}
/** Haga: fold the corner (0,0) of the unit square onto (t,1) on the top edge. Crease meets the left edge at (1+t^2)/2; the folded bottom edge meets the right edge at height y. */
export function haga(t: number): { crease: Line; leftHit: number; rightHit: number | null; bImage: Pt; triangle: [number, number, number] } {
  const crease = axiom2(P(0, 0), P(t, 1))[0]; const leftHit = (1 + t * t) / 2; const b2 = reflect(crease, P(1, 0)); const a2 = P(t, 1);
  let rightHit: number | null = null; const dx = b2.x - a2.x; if (Math.abs(dx) > 1e-12) { const s = (1 - a2.x) / dx; if (s > 0) { const y = a2.y + s * (b2.y - a2.y); if (y >= -1e-9 && y <= 1 + 1e-9) rightHit = y; } }
  const lo = 1 - leftHit; const legA = lo, legB = t, hyp = Math.hypot(lo, t); return { crease, leftHit, rightHit, bImage: b2, triangle: [legA, legB, hyp] };
}
// ---- single vertex ----
export type MV = 'M' | 'V';
export const sumAngles = (a: number[]) => a.reduce((s, x) => s + x, 0);
/** Kawasaki-Justin: with an even number of creases, alternate sector angles add to 180 each. */
export function kawasaki(angles: number[], tol = 1e-6) { const n = angles.length; if (n % 2 || n < 2) return { ok: false, odd: 0, even: 0, reason: n % 2 ? 'An odd number of creases can never fold flat.' : 'Need at least two creases.' }; let o = 0, e = 0; angles.forEach((a, i) => (i % 2 ? (o += a) : (e += a))); return { ok: Math.abs(o - 180) < tol && Math.abs(e - 180) < tol, odd: o, even: e, reason: '' }; }
export function maekawa(mv: MV[]) { const m = mv.filter((x) => x === 'M').length, v = mv.length - m; return { ok: Math.abs(m - v) === 2, m, v }; }
/** Crimp reduction: the real test for one vertex with a given mountain/valley pattern. creases[i] lies between sector i-1 and i. */
export function flatFoldable(angles: number[], mv: MV[], tol = 1e-6): boolean {
  if (angles.length !== mv.length || angles.length < 2 || Math.abs(sumAngles(angles) - 360) > 1e-6) return false;
  let a = angles.slice(), c = mv.slice();
  while (a.length > 2) { const n = a.length; let k = -1; for (let i = 0; i < n; i++) { const l = a[(i + n - 1) % n], r = a[(i + 1) % n]; if (a[i] <= l + tol && a[i] <= r + tol && c[i] !== c[(i + 1) % n]) { k = i; break; } } if (k < 0) return false;
    const il = (k + n - 1) % n, ir = (k + 1) % n; const merged = a[il] - a[k] + a[ir]; if (merged < -tol) return false;
    // sectors il, k, ir become one sector (it keeps the crease in front of il); creases k and k+1 vanish
    const na: number[] = [], nc: MV[] = []; for (let j = (k + 2) % n, cnt = 0; cnt < n - 3; j = (j + 1) % n, cnt++) { na.push(a[j]); nc.push(c[j]); } na.push(merged); nc.push(c[il]); a = na; c = nc; }
  return Math.abs(a[0] - a[1]) < 1e-6 && c[0] === c[1];
}
/** Every mountain/valley assignment that folds flat (n <= 14). */
export function validAssignments(angles: number[]): { count: number; maekawaCount: number; first: MV[] | null } {
  const n = angles.length; if (n > 14) return { count: -1, maekawaCount: -1, first: null }; let count = 0, mk = 0, first: MV[] | null = null;
  for (let mask = 0; mask < 1 << n; mask++) { const mv: MV[] = []; for (let i = 0; i < n; i++) mv.push(mask >> i & 1 ? 'M' : 'V'); if (!maekawa(mv).ok) continue; mk++; if (flatFoldable(angles, mv)) { count++; if (!first) first = mv; } }
  return { count, maekawaCount: mk, first };
}
// ---- grid patterns: fold state and layer order ----
export type Grid = { rows: number; cols: number; /** horizontal interior creases: h[r][c] between row r and r+1 in column c (r = 0..rows-2); vertical v[r][c]: between column c and c+1 in row r */ h: MV[][]; v: MV[][] };
export function gridVertexChecks(g: Grid) { const out: { r: number; c: number; maekawa: boolean; m: number; v: number }[] = []; for (let r = 0; r < g.rows - 1; r++) for (let c = 0; c < g.cols - 1; c++) { const e = [g.h[r][c], g.h[r][c + 1], g.v[r][c], g.v[r + 1][c]]; const m = e.filter((x) => x === 'M').length; out.push({ r, c, maekawa: Math.abs(m - (4 - m)) === 2, m, v: 4 - m }); } return out; }
/** Folded position of each cell (as an affine map applied to the cell) and whether it faces up. Cell (r,c) has corners (c,r)-(c+1,r+1) in the crease pattern. */
export function foldedCells(g: Grid) {
  type T = { a: number; b: number; c: number; d: number; e: number; f: number }; // x' = a x + b y + e ; y' = c x + d y + f
  const T0: T = { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 }; const N = g.rows * g.cols; const tf: (T | null)[] = new Array(N).fill(null), up: boolean[] = new Array(N).fill(true); tf[0] = T0; const q = [0];
  while (q.length) { const i = q.shift()!, r = Math.floor(i / g.cols), c = i % g.cols; const t = tf[i]!; const nb: [number, number, boolean][] = []; if (c + 1 < g.cols) nb.push([r, c + 1, true]); if (r + 1 < g.rows) nb.push([r + 1, c, false]); if (c > 0) nb.push([r, c - 1, true]); if (r > 0) nb.push([r - 1, c, false]);
    for (const [nr, nc, vert] of nb) { const j = nr * g.cols + nc; if (tf[j]) continue; const cx = vert ? Math.max(c, nc) : c, cy = vert ? r : Math.max(r, nr); // shared edge location in pattern coordinates
      const ap = (x: number, y: number) => ({ x: t.a * x + t.b * y + t.e, y: t.c * x + t.d * y + t.f }); const e0 = vert ? ap(cx, cy) : ap(cx, cy), e1 = vert ? ap(cx, cy + 1) : ap(cx + 1, cy); const l = lineThrough(e0, e1)!; const m = (x: number, y: number) => reflect(l, ap(x, y)); const o = m(0, 0), ux = m(1, 0), uy = m(0, 1);
      tf[j] = { a: ux.x - o.x, b: uy.x - o.x, c: ux.y - o.y, d: uy.y - o.y, e: o.x, f: o.y }; up[j] = !up[i]; q.push(j); } }
  return { tf: tf as T[], up };
}
export type LayerResult = { ok: boolean; order: number[] | null; nodes: number; reason: string };
/** Is there a layer order (bottom to top) for the folded grid? Backtracking search; each crease needs the right face on top and no face may cut through a crease. */
export function gridLayerOrder(g: Grid, maxNodes = 4e6): LayerResult {
  if (!gridVertexChecks(g).every((c) => c.maekawa)) return { ok: false, order: null, nodes: 0, reason: 'Maekawa fails at an inner corner, so it cannot fold flat.' };
  const N = g.rows * g.cols; const { tf, up } = foldedCells(g); const ap = (t: typeof tf[0], x: number, y: number) => ({ x: t.a * x + t.b * y + t.e, y: t.c * x + t.d * y + t.f });
  const key = (v: number) => Math.round(v * 1e6) / 1e6;
  // creases between adjacent cells: face i, face j, which one is above (given M/V and orientation). Rule: looking at the face that faces up, a valley crease folds the neighbour onto the top, a mountain folds it underneath.
  type Cr = { i: number; j: number; mv: MV; mid: Pt[] }; const creases: Cr[] = [];
  for (let r = 0; r < g.rows; r++) for (let c = 0; c < g.cols; c++) { const i = r * g.cols + c; if (c + 1 < g.cols) creases.push({ i, j: i + 1, mv: g.v[r][c], mid: [0.25, 0.5, 0.75].map((s) => ap(tf[i], c + 1, r + s)) }); if (r + 1 < g.rows) creases.push({ i, j: i + g.cols, mv: g.h[r][c], mid: [0.25, 0.5, 0.75].map((s) => ap(tf[i], c + s, r + 1)) }); }
  const inside = (cell: number, p: Pt) => { const r = Math.floor(cell / g.cols), c = cell % g.cols; const t = tf[cell]; const det = t.a * t.d - t.b * t.c; const dx = p.x - t.e, dy = p.y - t.f; const x = (t.d * dx - t.b * dy) / det, y = (-t.c * dx + t.a * dy) / det; return x > c + 1e-7 && x < c + 1 - 1e-7 && y > r + 1e-7 && y < r + 1 - 1e-7; };
  // rel[crease] = +1 if j above i required, -1 if i above j
  const need = creases.map((cr) => { const iUp = up[cr.i]; const jAbove = (cr.mv === 'V') === iUp; return jAbove ? 1 : -1; });
  const blockers = creases.map((cr) => { const bl: number[] = []; for (let h = 0; h < N; h++) { if (h === cr.i || h === cr.j) continue; if (cr.mid.some((p) => inside(h, p))) bl.push(h); } return bl; });
  const pos = new Int32Array(N).fill(-1); const order: number[] = []; let nodes = 0; let fail = '';
  const okPartial = (): boolean => { for (let k = 0; k < creases.length; k++) { const cr = creases[k]; const pi = pos[cr.i], pj = pos[cr.j]; if (pi < 0 || pj < 0) continue; if (need[k] === 1 ? pj < pi : pj > pi) return false; const lo = Math.min(pi, pj), hi = Math.max(pi, pj); for (const h of blockers[k]) { const ph = pos[h]; if (ph >= 0 && ph > lo && ph < hi) return false; } } return true; };
  const rec = (): boolean => { if (order.length === N) return true; if (++nodes > maxNodes) { fail = 'search limit'; return false; } for (let f = 0; f < N; f++) { if (pos[f] >= 0) continue; // insert face f at the top of the current order (we build bottom to top)
      pos[f] = order.length; order.push(f); if (okPartial() && rec()) return true; order.pop(); pos[f] = -1; if (fail) return false; } return false; };
  void key;
  const ok = rec(); return { ok, order: ok ? order.slice() : null, nodes, reason: ok ? '' : fail || 'No stacking order of the layers lets every crease fold without a layer cutting through it.' };
}
export const emptyGrid = (rows: number, cols: number, f: (kind: 'h' | 'v', r: number, c: number) => MV): Grid => ({ rows, cols, h: Array.from({ length: rows - 1 }, (_, r) => Array.from({ length: cols }, (_, c) => f('h', r, c))), v: Array.from({ length: rows }, (_, r) => Array.from({ length: cols - 1 }, (_, c) => f('v', r, c))) });
// ---- strips ----
export function stripPolygon(n: number, w = 1) { const half = Math.PI / n; return { turn: 360 / n, creaseAngle: 180 / n, creaseLength: w / Math.sin(half), minSide: w / Math.tan(half), interior: 180 - 360 / n }; }
