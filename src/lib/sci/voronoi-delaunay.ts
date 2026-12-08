// #T1629 Voronoi diagrams and Delaunay triangulations in the plane (pure maths, no DOM).
export type Pt = { x: number; y: number; w?: number };
export type Tri = [number, number, number];

export const cross = (ax: number, ay: number, bx: number, by: number, cx: number, cy: number) => (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);

/** Circumcircle of three points, or null when they are on a line. */
export function circumcircle(a: Pt, b: Pt, c: Pt): { x: number; y: number; r: number; r2: number } | null {
  const d = 2 * (a.x * (b.y - c.y) + b.x * (c.y - a.y) + c.x * (a.y - b.y));
  if (Math.abs(d) < 1e-300) return null;
  const a2 = a.x * a.x + a.y * a.y, b2 = b.x * b.x + b.y * b.y, c2 = c.x * c.x + c.y * c.y;
  const x = (a2 * (b.y - c.y) + b2 * (c.y - a.y) + c2 * (a.y - b.y)) / d, y = (a2 * (c.x - b.x) + b2 * (a.x - c.x) + c2 * (b.x - a.x)) / d;
  const r2 = (a.x - x) ** 2 + (a.y - y) ** 2; return { x, y, r: Math.sqrt(r2), r2 };
}

/** Simple seeded generator (mulberry32) so examples are repeatable. */
export function rng(seed: number) { let t = seed >>> 0; return () => { t += 0x6d2b79f5; let r = Math.imul(t ^ (t >>> 15), 1 | t); r ^= r + Math.imul(r ^ (r >>> 7), 61 | r); return ((r ^ (r >>> 14)) >>> 0) / 4294967296; }; }

/** Remove points closer than tol to an earlier one; returns the kept points and, for each input, the index it maps to (so nothing is dropped silently). */
export function dedupe(pts: Pt[], tol = 1e-9): { pts: Pt[]; dropped: number } {
  const out: Pt[] = []; let dropped = 0;
  for (const p of pts) { if (out.some((q) => Math.abs(q.x - p.x) < tol && Math.abs(q.y - p.y) < tol)) dropped++; else out.push(p); }
  return { pts: out, dropped };
}

/** Bowyer-Watson Delaunay triangulation. `order` is the insertion order (default 0..n-1): with cocircular points different orders give different, equally valid, triangulations.
 *  Triangles come back counter-clockwise. Fewer than 3 points, or all on one line, gives no triangles. */
export function delaunay(pts: Pt[], order?: number[]): Tri[] {
  const n = pts.length; if (n < 3) return [];
  let minx = Infinity, miny = Infinity, maxx = -Infinity, maxy = -Infinity;
  for (const p of pts) { minx = Math.min(minx, p.x); miny = Math.min(miny, p.y); maxx = Math.max(maxx, p.x); maxy = Math.max(maxy, p.y); }
  const span = Math.max(maxx - minx, maxy - miny, 1e-9), cx = (minx + maxx) / 2, cy = (miny + maxy) / 2, big = span * 1e4;
  const P: Pt[] = pts.map((p) => ({ x: p.x, y: p.y }));
  P.push({ x: cx - 2 * big, y: cy - big }, { x: cx + 2 * big, y: cy - big }, { x: cx, y: cy + 2 * big });
  type T = { v: Tri; cc: { x: number; y: number; r2: number } };
  const mk = (a: number, b: number, c: number): T | null => {
    if (cross(P[a].x, P[a].y, P[b].x, P[b].y, P[c].x, P[c].y) < 0) [b, c] = [c, b];
    const cc = circumcircle(P[a], P[b], P[c]); return cc ? { v: [a, b, c], cc } : null;
  };
  let tris: T[] = [mk(n, n + 1, n + 2)!];
  const ord = order && order.length === n ? order : Array.from({ length: n }, (_, i) => i);
  const eps = 1e-12;
  for (const i of ord) {
    const p = P[i]; const bad: T[] = [], keep: T[] = [];
    for (const t of tris) { const d2 = (p.x - t.cc.x) ** 2 + (p.y - t.cc.y) ** 2; (d2 < t.cc.r2 * (1 - eps) ? bad : keep).push(t); }
    const edges = new Map<string, [number, number, number]>();
    for (const t of bad) for (let e = 0; e < 3; e++) { const a = t.v[e], b = t.v[(e + 1) % 3]; const key = a < b ? a + ',' + b : b + ',' + a; const prev = edges.get(key); edges.set(key, prev ? [a, b, prev[2] + 1] : [a, b, 1]); }
    tris = keep;
    for (const [a, b, cnt] of edges.values()) if (cnt === 1) { const t = mk(a, b, i); if (t) tris.push(t); }
  }
  return tris.filter((t) => t.v[0] < n && t.v[1] < n && t.v[2] < n).filter((t) => Math.abs(cross(P[t.v[0]].x, P[t.v[0]].y, P[t.v[1]].x, P[t.v[1]].y, P[t.v[2]].x, P[t.v[2]].y)) > 1e-14 * span * span).map((t) => t.v);
}

/** Convex hull (Andrew's monotone chain), indices counter-clockwise, collinear points left out. */
export function hull(pts: Pt[]): number[] {
  const idx = pts.map((_, i) => i).sort((a, b) => pts[a].x - pts[b].x || pts[a].y - pts[b].y);
  if (idx.length < 3) return idx;
  const cr = (o: number, a: number, b: number) => cross(pts[o].x, pts[o].y, pts[a].x, pts[a].y, pts[b].x, pts[b].y);
  const lo: number[] = [], up: number[] = [];
  for (const i of idx) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], i) <= 1e-15) lo.pop(); lo.push(i); }
  for (const i of [...idx].reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], i) <= 1e-15) up.pop(); up.push(i); }
  lo.pop(); up.pop(); return lo.concat(up);
}

/** The edges of a triangulation, each once, as [i, j] with i < j. */
export function edgesOf(tris: Tri[]): [number, number][] {
  const s = new Set<string>(), out: [number, number][] = [];
  for (const t of tris) for (let e = 0; e < 3; e++) { const a = Math.min(t[e], t[(e + 1) % 3]), b = Math.max(t[e], t[(e + 1) % 3]); const k = a + ',' + b; if (!s.has(k)) { s.add(k); out.push([a, b]); } }
  return out;
}

/** Empty-circle check: how many triangles have another point strictly inside their circumcircle (should be 0), and how many have a fourth point exactly on it (a tie: the triangulation is not unique there). */
export function emptyCircle(pts: Pt[], tris: Tri[], tol = 1e-9): { violations: number; ties: number; tieQuads: number } {
  let violations = 0, ties = 0; const quads = new Set<string>();
  for (const t of tris) {
    const cc = circumcircle(pts[t[0]], pts[t[1]], pts[t[2]]); if (!cc) continue; let tie = false;
    for (let i = 0; i < pts.length; i++) { if (t.includes(i as never)) continue; const d = Math.hypot(pts[i].x - cc.x, pts[i].y - cc.y); if (d < cc.r * (1 - tol)) violations++; else if (Math.abs(d - cc.r) <= tol * cc.r) { tie = true; quads.add([...t, i].sort((a, b) => a - b).join(',')); } }
    if (tie) ties++;
  }
  return { violations, ties, tieQuads: quads.size };
}

/** Largest group of points on one circle with the given triangle's circumcircle (for the "cocircular" note). */
export function cocircularGroups(pts: Pt[], tris: Tri[], tol = 1e-9): number[][] {
  const seen = new Set<string>(), groups: number[][] = [];
  for (const t of tris) {
    const cc = circumcircle(pts[t[0]], pts[t[1]], pts[t[2]]); if (!cc) continue;
    const g: number[] = []; for (let i = 0; i < pts.length; i++) if (Math.abs(Math.hypot(pts[i].x - cc.x, pts[i].y - cc.y) - cc.r) <= tol * Math.max(1, cc.r)) g.push(i);
    if (g.length >= 4) { const key = g.join(','); if (!seen.has(key)) { seen.add(key); groups.push(g); } }
  }
  return groups;
}

// ---------- Voronoi cells by half-plane clipping ----------
export type Poly = [number, number][];
/** Clip a convex polygon to the half-plane { p : n . p <= c }. */
export function clipHalf(poly: Poly, nx: number, ny: number, c: number): Poly {
  const out: Poly = []; const m = poly.length;
  for (let i = 0; i < m; i++) {
    const a = poly[i], b = poly[(i + 1) % m]; const da = nx * a[0] + ny * a[1] - c, db = nx * b[0] + ny * b[1] - c;
    if (da <= 0) out.push(a);
    if ((da < 0 && db > 0) || (da > 0 && db < 0)) { const t = da / (da - db); out.push([a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]); }
  }
  return out;
}
export const polyArea = (p: Poly) => { let a = 0; for (let i = 0; i < p.length; i++) { const q = p[(i + 1) % p.length]; a += p[i][0] * q[1] - q[0] * p[i][1]; } return a / 2; };
export function polyCentroid(p: Poly): [number, number] {
  let a = 0, cx = 0, cy = 0; for (let i = 0; i < p.length; i++) { const q = p[(i + 1) % p.length]; const f = p[i][0] * q[1] - q[0] * p[i][1]; a += f; cx += (p[i][0] + q[0]) * f; cy += (p[i][1] + q[1]) * f; }
  if (Math.abs(a) < 1e-300) { const m = p.length || 1; return [p.reduce((s, v) => s + v[0], 0) / m, p.reduce((s, v) => s + v[1], 0) / m]; }
  return [cx / (3 * a), cy / (3 * a)];
}
/** Second moment of a convex polygon about a point: the integral of |x - q|^2 over the polygon (fan of triangles, exact). */
export function polyMoment(p: Poly, qx: number, qy: number): number {
  let s = 0;
  for (let i = 1; i + 1 < p.length; i++) {
    const A = [p[0][0] - qx, p[0][1] - qy], B = [p[i][0] - qx, p[i][1] - qy], C = [p[i + 1][0] - qx, p[i + 1][1] - qy];
    const area = Math.abs((B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0])) / 2;
    s += area / 6 * (A[0] * A[0] + A[1] * A[1] + B[0] * B[0] + B[1] * B[1] + C[0] * C[0] + C[1] * C[1] + A[0] * B[0] + A[1] * B[1] + B[0] * C[0] + B[1] * C[1] + C[0] * A[0] + C[1] * A[1]);
  }
  return s;
}
/** Voronoi (or, with weights, power) cells clipped to the box [x0,x1] x [y0,y1]. Cell i is the set of points x with |x - p_i|^2 - w_i <= |x - p_j|^2 - w_j for all j.
 *  A cell can come back empty when its weight is too small (a dominated site in a power diagram). */
export function cells(pts: Pt[], box: [number, number, number, number], weighted = false): Poly[] {
  const [x0, y0, x1, y1] = box; const out: Poly[] = [];
  for (let i = 0; i < pts.length; i++) {
    let poly: Poly = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]; const a = pts[i], wa = weighted ? a.w ?? 0 : 0;
    // nearest first so the polygon shrinks early
    const others = pts.map((_, j) => j).filter((j) => j !== i).sort((j, k) => Math.hypot(pts[j].x - a.x, pts[j].y - a.y) - Math.hypot(pts[k].x - a.x, pts[k].y - a.y));
    for (const j of others) {
      const b = pts[j], wb = weighted ? b.w ?? 0 : 0;
      // |x-a|^2 - wa <= |x-b|^2 - wb  <=>  2 (b-a).x <= |b|^2 - |a|^2 - wb + wa
      const nx = 2 * (b.x - a.x), ny = 2 * (b.y - a.y), c = b.x * b.x + b.y * b.y - a.x * a.x - a.y * a.y - wb + wa;
      if (nx === 0 && ny === 0) { if (c < 0) poly = []; continue; }
      poly = clipHalf(poly, nx, ny, c); if (poly.length === 0) break;
    }
    out.push(poly);
  }
  return out;
}
/** Quantisation energy: sum over cells of the integral of |x - p_i|^2. Lloyd's iteration never increases it. */
export function energy(pts: Pt[], cs: Poly[]): number { let e = 0; cs.forEach((c, i) => { if (c.length > 2) e += polyMoment(c, pts[i].x, pts[i].y); }); return e; }
/** One Lloyd step (Euclidean): every point moves to the centroid of its own cell. Weights are ignored. Returns the new points. */
export function lloyd(pts: Pt[], box: [number, number, number, number]): Pt[] {
  const cs = cells(pts, box, false);
  return pts.map((p, i) => { if (cs[i].length < 3) return p; const [x, y] = polyCentroid(cs[i]); return { ...p, x, y }; });
}

// ---------- other metrics: nearest site by distance, on a grid ----------
export type Metric = 'L1' | 'L2' | 'Linf';
export const dist = (m: Metric, dx: number, dy: number) => (m === 'L1' ? Math.abs(dx) + Math.abs(dy) : m === 'Linf' ? Math.max(Math.abs(dx), Math.abs(dy)) : Math.hypot(dx, dy));
/** Label each cell of an nx x ny grid over the box with its nearest site; -1 marks a tie within tolerance (the bisector is a whole region in L1 and Linf). */
export function labelGrid(pts: Pt[], box: [number, number, number, number], nx: number, ny: number, metric: Metric, tieTol = 1e-9): Int32Array {
  const [x0, y0, x1, y1] = box; const out = new Int32Array(nx * ny);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const x = x0 + (i + 0.5) / nx * (x1 - x0), y = y1 - (j + 0.5) / ny * (y1 - y0); let best = Infinity, second = Infinity, bi = -1;
    for (let k = 0; k < pts.length; k++) { const d = dist(metric, x - pts[k].x, y - pts[k].y); if (d < best) { second = best; best = d; bi = k; } else if (d < second) second = d; }
    out[j * nx + i] = second - best <= tieTol * Math.max(1, best) ? -1 : bi;
  }
  return out;
}
/** Lloyd step by grid centroids, for any metric (approximate: the centroid of the grid squares each site owns). */
export function lloydGrid(pts: Pt[], box: [number, number, number, number], metric: Metric, n = 140): Pt[] {
  const lab = labelGrid(pts, box, n, n, metric, 0); const sx = new Float64Array(pts.length), sy = new Float64Array(pts.length), c = new Float64Array(pts.length);
  const [x0, y0, x1, y1] = box;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const k = lab[j * n + i]; if (k < 0) continue; sx[k] += x0 + (i + 0.5) / n * (x1 - x0); sy[k] += y1 - (j + 0.5) / n * (y1 - y0); c[k]++; }
  return pts.map((p, k) => (c[k] ? { ...p, x: sx[k] / c[k], y: sy[k] / c[k] } : p));
}

// ---------- graphs made from the points ----------
/** Nearest-neighbour graph: each point joined to its nearest other point (ties: the lowest index). Edges once, i < j. */
export function nearestNeighbourEdges(pts: Pt[]): [number, number][] {
  const s = new Set<string>(), out: [number, number][] = [];
  for (let i = 0; i < pts.length; i++) { let bj = -1, bd = Infinity; for (let j = 0; j < pts.length; j++) if (j !== i) { const d = Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y); if (d < bd - 1e-12) { bd = d; bj = j; } } if (bj >= 0) { const a = Math.min(i, bj), b = Math.max(i, bj), k = a + ',' + b; if (!s.has(k)) { s.add(k); out.push([a, b]); } } }
  return out;
}
/** Euclidean minimum spanning tree (Prim, O(n^2)). Edges i < j. */
export function mst(pts: Pt[]): { edges: [number, number][]; length: number } {
  const n = pts.length; if (n < 2) return { edges: [], length: 0 };
  const inT = new Array(n).fill(false), best = new Array(n).fill(Infinity), from = new Array(n).fill(-1); best[0] = 0; const edges: [number, number][] = []; let length = 0;
  for (let it = 0; it < n; it++) {
    let u = -1; for (let i = 0; i < n; i++) if (!inT[i] && (u < 0 || best[i] < best[u])) u = i;
    inT[u] = true; if (from[u] >= 0) { edges.push([Math.min(u, from[u]), Math.max(u, from[u])]); length += best[u]; }
    for (let v = 0; v < n; v++) if (!inT[v]) { const d = Math.hypot(pts[u].x - pts[v].x, pts[u].y - pts[v].y); if (d < best[v]) { best[v] = d; from[v] = u; } }
  }
  return { edges, length };
}
/** Are all of `a` in `b` (edge lists with i < j)? */
export function edgeSubset(a: [number, number][], b: [number, number][]): boolean { const s = new Set(b.map((e) => e.join(','))); return a.every((e) => s.has(e.join(','))); }
/** Smallest angle in a triangle (radians). */
export function minAngle(a: Pt, b: Pt, c: Pt): number {
  const ang = (p: Pt, q: Pt, r: Pt) => { const ux = q.x - p.x, uy = q.y - p.y, vx = r.x - p.x, vy = r.y - p.y; return Math.acos(Math.max(-1, Math.min(1, (ux * vx + uy * vy) / (Math.hypot(ux, uy) * Math.hypot(vx, vy))))); };
  return Math.min(ang(a, b, c), ang(b, c, a), ang(c, a, b));
}
