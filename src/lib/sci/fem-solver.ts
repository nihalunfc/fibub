// 2D finite elements in plain TypeScript (no DOM): polygon domains with holes, an automatic Delaunay-refinement triangle
// mesh, P1 and P2 elements, sparse matrices with conjugate gradients, and four problems: Poisson/Helmholtz, steady and
// transient heat (theta method), membrane eigenmodes (shift-invert subspace iteration) and plane stress/strain elasticity.
// Standard references: Ruppert (1995) for the mesh refinement, Hughes (2000) The Finite Element Method, Saad (2003).
import { parse, compile } from './expr.ts';

export type Pt = [number, number];
export interface Ring { pts: Pt[]; grp: number[] }          // grp[i] = boundary group of the edge pts[i] -> pts[i+1]
export interface Geometry { rings: Ring[]; groupNames: string[] }

// ---------------------------------------------------------------- geometry
const circle = (cx: number, cy: number, r: number, n: number, g: number, ccw = true): Ring => {
  const pts: Pt[] = []; for (let i = 0; i < n; i++) { const a = (2 * Math.PI * i) / n * (ccw ? 1 : -1); pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
  return { pts, grp: new Array(n).fill(g) };
};
const poly = (pts: Pt[], grp?: number[]): Ring => ({ pts, grp: grp ?? pts.map((_, i) => i) });
const edgeNames = (n: number) => Array.from({ length: n }, (_, i) => `Edge ${i + 1}`);
const rect = (w: number, h: number): Geometry => ({ rings: [poly([[0, 0], [w, 0], [w, h], [0, h]])], groupNames: ['Bottom', 'Right', 'Top', 'Left'] });

export const SHAPES: Record<string, { name: string; make: () => Geometry }> = {
  square: { name: 'Square (1 by 1)', make: () => rect(1, 1) },
  rectangle: { name: 'Rectangle (1 by 0.2)', make: () => rect(1, 0.2) },
  lshape: { name: 'L-shape (three unit squares)', make: () => ({ rings: [poly([[0, 0], [2, 0], [2, 1], [1, 1], [1, 2], [0, 2]])], groupNames: edgeNames(6) }) },
  plate: { name: 'Plate with a round hole', make: () => ({ rings: [poly([[-1, -1], [1, -1], [1, 1], [-1, 1]], [0, 1, 2, 3]), circle(0, 0, 0.3, 128, 4, false)], groupNames: ['Bottom', 'Right', 'Top', 'Left', 'Hole'] }) },
  annulus: { name: 'Annulus (radii 0.3 and 1)', make: () => ({ rings: [circle(0, 0, 1, 96, 0), circle(0, 0, 0.3, 64, 1, false)], groupNames: ['Outer circle', 'Inner circle'] }) },
  notch: { name: 'Rectangle with a V notch', make: () => ({ rings: [poly([[0, 0], [3, 0], [3, 1], [1.6, 1], [1.5, 0.6], [1.4, 1], [0, 1]])], groupNames: ['Bottom', 'Right', 'Top right', 'Notch right', 'Notch left', 'Top left', 'Left'] }) },
  disk: { name: 'Disk (radius 1)', make: () => ({ rings: [circle(0, 0, 1, 96, 0)], groupNames: ['Rim'] }) },
  quarterhole: {
    name: 'Quarter plate with a hole (symmetry model)',
    make: () => {
      const n = 96, r = 0.1, pts: Pt[] = [], grp: number[] = [];
      for (let i = 0; i <= n; i++) { const a = (Math.PI / 2) * (i / n); pts.push([r * Math.cos(a), r * Math.sin(a)]); }
      // Domain on the left: along the bottom from the hole to the right edge, up the right side, along the top, down the left side to the hole, then the hole arc back.
      const ring: Pt[] = [[r, 0], [1, 0], [1, 1], [0, 1], [0, r]];
      const arc = pts.slice(1, -1).reverse();
      const all = ring.concat(arc);
      for (let i = 0; i < all.length; i++) grp.push(i < 4 ? i : 4);
      return { rings: [{ pts: all, grp }], groupNames: ['Bottom (symmetry)', 'Right (loaded)', 'Top', 'Left (symmetry)', 'Hole'] };
    },
  },
  cantilever: { name: 'Cantilever beam (5 by 1)', make: () => ({ rings: [poly([[0, 0], [5, 0], [5, 1], [0, 1]])], groupNames: ['Bottom', 'Right (tip)', 'Top', 'Left (wall)'] }) },
};

export function parseGeometryText(text: string): Geometry | string {
  const rings: Ring[] = []; let cur: Pt[] = [];
  const flush = () => { if (cur.length) rings.push(poly(cur)); cur = []; };
  for (const raw of text.replace(/\r/g, '').split('\n')) {
    const line = raw.replace(/#.*/, '').trim();
    if (!line) { flush(); continue; }
    const m = line.split(/[\s,;]+/).filter(Boolean).map(Number);
    if (m.length !== 2 || m.some((v) => !Number.isFinite(v))) return `Each line needs two numbers, "x y". "${raw.trim().slice(0, 30)}" does not. Leave a blank line between the outer outline and each hole.`;
    cur.push([m[0], m[1]]);
  }
  flush();
  if (!rings.length) return 'Type at least three corner points, one "x y" pair per line.';
  let k = 0; for (const r of rings) { if (r.pts.length < 3) return 'Each outline needs at least 3 points.'; r.grp = r.pts.map(() => k++); }
  return { rings, groupNames: edgeNames(k) };
}
export function geometryToText(g: Geometry): string {
  return g.rings.map((r) => r.pts.map((p) => `${+p[0].toPrecision(6)} ${+p[1].toPrecision(6)}`).join('\n')).join('\n\n');
}

const area2 = (p: Pt[]) => { let s = 0; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; s += a[0] * b[1] - b[0] * a[1]; } return s; };

/** Checks the outline and returns it with the outer ring first and counter-clockwise, holes clockwise (domain on the left). */
export function normaliseGeometry(g: Geometry): Geometry | string {
  if (!g.rings.length) return 'No outline yet.';
  const rings = g.rings.map((r) => ({ pts: r.pts.map((p) => [p[0], p[1]] as Pt), grp: r.grp.slice() }));
  for (const r of rings) {
    // drop repeated closing point
    const a = r.pts[0], b = r.pts[r.pts.length - 1];
    if (r.pts.length > 3 && Math.hypot(a[0] - b[0], a[1] - b[1]) < 1e-12) { r.pts.pop(); r.grp.pop(); }
    if (r.pts.length < 3) return 'Each outline needs at least 3 distinct points.';
    for (const p of r.pts) if (!Number.isFinite(p[0]) || !Number.isFinite(p[1])) return 'A corner point is not a number.';
  }
  rings.sort((a, b) => Math.abs(area2(b.pts)) - Math.abs(area2(a.pts)));
  rings.forEach((r, i) => {
    const ccw = area2(r.pts) > 0;
    if (ccw !== (i === 0)) { // reverse: new edge i goes from old point n-i to n-i-1 => old edge n-i-1
      const n = r.pts.length; r.pts.reverse(); const og = r.grp.slice(); r.grp = r.pts.map((_, k) => og[(n - 2 - k + n) % n]);
    }
  });
  if (Math.abs(area2(rings[0].pts)) < 1e-14) return 'The outline has no area.';
  // self-intersections and touching between all edges
  const segs: { a: Pt; b: Pt; r: number; i: number }[] = [];
  rings.forEach((r, ri) => r.pts.forEach((p, i) => segs.push({ a: p, b: r.pts[(i + 1) % r.pts.length], r: ri, i })));
  const ori = (a: Pt, b: Pt, c: Pt) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  const scale = Math.max(...segs.map((s) => Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1])));
  for (let i = 0; i < segs.length; i++) for (let j = i + 1; j < segs.length; j++) {
    const s = segs[i], t = segs[j]; const nSeg = rings[s.r].pts.length;
    const adjacent = s.r === t.r && (t.i === (s.i + 1) % nSeg || s.i === (t.i + 1) % nSeg);
    const d1 = ori(s.a, s.b, t.a), d2 = ori(s.a, s.b, t.b), d3 = ori(t.a, t.b, s.a), d4 = ori(t.a, t.b, s.b);
    const eps = 1e-12 * scale * scale;
    if (adjacent) {
      // adjacent edges may only share their common vertex: check for folding back on each other
      const shared = t.i === (s.i + 1) % nSeg ? s.b : s.a, o1 = shared === s.b ? s.a : s.b, o2 = shared === t.a ? t.b : t.a;
      if (Math.abs(ori(shared, o1, o2)) < eps && (o1[0] - shared[0]) * (o2[0] - shared[0]) + (o1[1] - shared[1]) * (o2[1] - shared[1]) > 0) return 'Two neighbouring edges fold back over each other. Check the corner points.';
      continue;
    }
    if (((d1 > eps && d2 < -eps) || (d1 < -eps && d2 > eps)) && ((d3 > eps && d4 < -eps) || (d3 < -eps && d4 > eps))) return 'The outline crosses itself (edges cross). Reorder or move the points.';
    if (Math.abs(d1) <= eps || Math.abs(d2) <= eps || Math.abs(d3) <= eps || Math.abs(d4) <= eps) {
      const onSeg = (p: Pt, a: Pt, b: Pt) => Math.abs(ori(a, b, p)) <= eps && p[0] >= Math.min(a[0], b[0]) - 1e-12 && p[0] <= Math.max(a[0], b[0]) + 1e-12 && p[1] >= Math.min(a[1], b[1]) - 1e-12 && p[1] <= Math.max(a[1], b[1]) + 1e-12;
      if (onSeg(t.a, s.a, s.b) || onSeg(t.b, s.a, s.b) || onSeg(s.a, t.a, t.b) || onSeg(s.b, t.a, t.b)) return 'Two edges touch each other. Keep holes away from the outline and from each other.';
    }
  }
  for (let r = 1; r < rings.length; r++) if (!inPoly(rings[r].pts[0][0], rings[r].pts[0][1], rings[0].pts)) return 'A hole lies outside the outer outline. The first outline (before the first blank line) is the outside.';
  for (let r = 1; r < rings.length; r++) for (let q = 1; q < rings.length; q++) if (q !== r && inPoly(rings[r].pts[0][0], rings[r].pts[0][1], rings[q].pts)) return 'A hole lies inside another hole. Holes must be separate.';
  const names = g.groupNames.slice(); // keep names; groups referenced beyond the list get default names
  let mx = -1; for (const r of rings) for (const k of r.grp) mx = Math.max(mx, k);
  while (names.length <= mx) names.push(`Edge ${names.length + 1}`);
  return { rings, groupNames: names };
}
function inPoly(x: number, y: number, p: Pt[]): boolean {
  let c = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < ((p[j][0] - p[i][0]) * (y - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]) c = !c;
  return c;
}

// ---------------------------------------------------------------- Delaunay triangulation (Bowyer-Watson)
/** Triangles (counter-clockwise, as vertex triples) of the points; the three huge helper vertices are removed. */
export function delaunay(px: ArrayLike<number>, py: ArrayLike<number>, n: number): Int32Array {
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (let i = 0; i < n; i++) { x0 = Math.min(x0, px[i]); x1 = Math.max(x1, px[i]); y0 = Math.min(y0, py[i]); y1 = Math.max(y1, py[i]); }
  const D = Math.max(x1 - x0, y1 - y0, 1e-9) * 3000, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  const X = new Float64Array(n + 3), Y = new Float64Array(n + 3);
  for (let i = 0; i < n; i++) { X[i] = px[i]; Y[i] = py[i]; }
  X[n] = cx - D; Y[n] = cy - D; X[n + 1] = cx + D; Y[n + 1] = cy - D; X[n + 2] = cx; Y[n + 2] = cy + D;
  let cap = 8 * n + 64;
  let tv = new Int32Array(3 * cap), tn = new Int32Array(3 * cap), alive = new Uint8Array(cap), mark = new Int32Array(cap);
  let nt = 0; const free: number[] = [];
  const newTri = () => { if (free.length) return free.pop()!; if (nt >= cap) { cap *= 2; const a = new Int32Array(3 * cap); a.set(tv); tv = a; const b = new Int32Array(3 * cap); b.set(tn); tn = b; const c = new Uint8Array(cap); c.set(alive); alive = c; const d = new Int32Array(cap); d.set(mark); mark = d; } return nt++; };
  const t0 = newTri(); tv[0] = n; tv[1] = n + 1; tv[2] = n + 2; tn[0] = tn[1] = tn[2] = -1; alive[t0] = 1;
  const orient = (a: number, b: number, px_: number, py_: number) => (X[b] - X[a]) * (py_ - Y[a]) - (Y[b] - Y[a]) * (px_ - X[a]);
  const inCircle = (t: number, qx: number, qy: number) => {
    const a = tv[3 * t], b = tv[3 * t + 1], c = tv[3 * t + 2];
    const ax = X[a] - qx, ay = Y[a] - qy, bx = X[b] - qx, by = Y[b] - qy, cx_ = X[c] - qx, cy_ = Y[c] - qy;
    const det = (ax * ax + ay * ay) * (bx * cy_ - cx_ * by) - (bx * bx + by * by) * (ax * cy_ - cx_ * ay) + (cx_ * cx_ + cy_ * cy_) * (ax * by - bx * ay);
    const sc = Math.max(ax * ax + ay * ay, bx * bx + by * by, cx_ * cx_ + cy_ * cy_);
    return det > 1e-13 * sc * Math.sqrt(sc) * 1e-3;
  };
  // insertion order: snake through a grid to keep the walk short
  const ord = Array.from({ length: n }, (_, i) => i);
  const g = Math.max(1, Math.round(Math.sqrt(n / 2))), wx = (x1 - x0) || 1, wy = (y1 - y0) || 1;
  const key = (i: number) => { const r = Math.min(g - 1, Math.floor(((py[i] - y0) / wy) * g)), c = Math.min(g - 1, Math.floor(((px[i] - x0) / wx) * g)); return r * (g + 1) + (r % 2 ? g - c : c); };
  const keys = ord.map(key); ord.sort((a, b) => keys[a] - keys[b]);
  let last = t0, stamp = 0; const cav: number[] = [], stack: number[] = [];
  const startOf = new Int32Array(n + 3).fill(-1), endOf = new Int32Array(n + 3).fill(-1);
  for (const p of ord) {
    const qx = X[p], qy = Y[p];
    // locate by walking
    let t = alive[last] ? last : 0; while (!alive[t]) t++;
    for (let steps = 0; steps < 4 * nt + 10; steps++) {
      let moved = false;
      for (let e = 0; e < 3; e++) {
        const a = tv[3 * t + (e + 1) % 3], b = tv[3 * t + (e + 2) % 3];
        if (orient(a, b, qx, qy) < 0 && tn[3 * t + e] >= 0) { t = tn[3 * t + e]; moved = true; break; }
      }
      if (!moved) break;
    }
    stamp++; cav.length = 0; stack.length = 0;
    if (!inCircle(t, qx, qy)) { // point sits exactly on a vertex or numerical trouble: find any triangle whose circle contains it
      let f = -1; for (let k = 0; k < nt; k++) if (alive[k] && inCircle(k, qx, qy)) { f = k; break; }
      if (f < 0) continue; t = f;
    }
    stack.push(t); mark[t] = stamp;
    while (stack.length) {
      const c = stack.pop()!; cav.push(c);
      for (let e = 0; e < 3; e++) { const nb = tn[3 * c + e]; if (nb >= 0 && mark[nb] !== stamp && inCircle(nb, qx, qy)) { mark[nb] = stamp; stack.push(nb); } }
    }
    const created: number[] = [], bnd: { a: number; b: number; out: number }[] = [];
    for (const c of cav) for (let e = 0; e < 3; e++) {
      const nb = tn[3 * c + e];
      if (nb < 0 || mark[nb] !== stamp) bnd.push({ a: tv[3 * c + (e + 1) % 3], b: tv[3 * c + (e + 2) % 3], out: nb });
    }
    for (const c of cav) { alive[c] = 0; free.push(c); }
    for (const e of bnd) {
      const t2 = newTri(); alive[t2] = 1; mark[t2] = 0;
      tv[3 * t2] = e.a; tv[3 * t2 + 1] = e.b; tv[3 * t2 + 2] = p;
      tn[3 * t2 + 2] = e.out; // edge (a,b) is opposite p (index 2)
      if (e.out >= 0) { for (let k = 0; k < 3; k++) { const a2 = tv[3 * e.out + (k + 1) % 3], b2 = tv[3 * e.out + (k + 2) % 3]; if (a2 === e.b && b2 === e.a) { tn[3 * e.out + k] = t2; break; } } }
      startOf[e.a] = t2; endOf[e.b] = t2; created.push(t2);
    }
    for (const t2 of created) {
      const a = tv[3 * t2], b = tv[3 * t2 + 1];
      tn[3 * t2] = startOf[b];  // edge (b,p) opposite a: the new triangle starting at b
      tn[3 * t2 + 1] = endOf[a]; // edge (p,a) opposite b: the new triangle ending at a
    }
    last = created[0];
  }
  const out: number[] = [];
  for (let t = 0; t < nt; t++) if (alive[t]) { const a = tv[3 * t], b = tv[3 * t + 1], c = tv[3 * t + 2]; if (a < n && b < n && c < n) out.push(a, b, c); }
  return Int32Array.from(out);
}

// ---------------------------------------------------------------- meshing
export interface MeshOptions { n: number; grade: number; maxNodes?: number }
export interface MeshStats { nodes: number; elements: number; minAngle: number; maxAngle: number; meanMinAngle: number; worstRatio: number; hist: number[]; hMin: number; hMax: number; area: number }
export interface Mesh {
  x: Float64Array; y: Float64Array; tri: Int32Array; nNodes: number; nTri: number;
  bedge: Int32Array; bgrp: Int32Array; nB: number; stats: MeshStats; groupNames: string[];
}

export function meshQuality(x: ArrayLike<number>, y: ArrayLike<number>, tri: Int32Array): MeshStats {
  const nt = tri.length / 3; let minA = 180, maxA = 0, sumMin = 0, worst = 0, hMin = Infinity, hMax = 0, area = 0; const hist = new Array(6).fill(0);
  for (let t = 0; t < nt; t++) {
    const a = tri[3 * t], b = tri[3 * t + 1], c = tri[3 * t + 2];
    const l = [Math.hypot(x[b] - x[c], y[b] - y[c]), Math.hypot(x[c] - x[a], y[c] - y[a]), Math.hypot(x[a] - x[b], y[a] - y[b])];
    const ar = 0.5 * Math.abs((x[b] - x[a]) * (y[c] - y[a]) - (x[c] - x[a]) * (y[b] - y[a])); area += ar;
    const ang = [0, 1, 2].map((i) => Math.acos(Math.max(-1, Math.min(1, (l[(i + 1) % 3] ** 2 + l[(i + 2) % 3] ** 2 - l[i] ** 2) / (2 * l[(i + 1) % 3] * l[(i + 2) % 3])))) * 180 / Math.PI);
    const mn = Math.min(...ang), mx = Math.max(...ang); minA = Math.min(minA, mn); maxA = Math.max(maxA, mx); sumMin += mn;
    hist[Math.min(5, Math.floor(mn / 10))]++;
    const R = (l[0] * l[1] * l[2]) / (4 * ar), r = (2 * ar) / (l[0] + l[1] + l[2]); worst = Math.max(worst, R / (2 * r));
    hMin = Math.min(hMin, ...l); hMax = Math.max(hMax, ...l);
  }
  return { nodes: x.length, elements: nt, minAngle: minA, maxAngle: maxA, meanMinAngle: nt ? sumMin / nt : 0, worstRatio: worst, hist, hMin, hMax, area };
}

export function buildMesh(geomIn: Geometry, opt: MeshOptions): Mesh | string {
  const gm = normaliseGeometry(geomIn); if (typeof gm === 'string') return gm;
  const rings = gm.rings;
  let bx0 = Infinity, bx1 = -Infinity, by0 = Infinity, by1 = -Infinity;
  for (const r of rings) for (const p of r.pts) { bx0 = Math.min(bx0, p[0]); bx1 = Math.max(bx1, p[0]); by0 = Math.min(by0, p[1]); by1 = Math.max(by1, p[1]); }
  const L = Math.max(bx1 - bx0, by1 - by0), h0 = L / Math.max(2, opt.n), grade = Math.max(0, Math.min(1, opt.grade));
  // features that get finer elements: re-entrant corners and the points of holes
  const feat: Pt[] = [];
  rings.forEach((r, ri) => {
    const n = r.pts.length;
    r.pts.forEach((p, i) => {
      const a = r.pts[(i + n - 1) % n], b = r.pts[(i + 1) % n];
      const cr = (p[0] - a[0]) * (b[1] - p[1]) - (p[1] - a[1]) * (b[0] - p[0]);
      const la = Math.hypot(p[0] - a[0], p[1] - a[1]), lb = Math.hypot(b[0] - p[0], b[1] - p[1]);
      if (cr < -0.17 * la * lb) feat.push(p);  // turns away from the domain by more than ~10 degrees
    });
  });
  const featStep = Math.max(1, Math.ceil(feat.length / 60)); const F = feat.filter((_, i) => i % featStep === 0);
  const size = (px: number, py: number) => {
    if (grade <= 0 || !F.length) return h0;
    let d = Infinity; for (const f of F) { const dd = Math.hypot(px - f[0], py - f[1]); if (dd < d) d = dd; }
    return h0 * (1 - 0.75 * grade * Math.max(0, 1 - d / (7 * h0)));
  };
  const X: number[] = [], Y: number[] = []; const segs: [number, number, number][] = [];
  const push = (p: Pt) => { X.push(p[0]); Y.push(p[1]); return X.length - 1; };
  // boundary nodes: split each ring into chains at corners and group changes, then walk each chain by the local size
  for (const r of rings) {
    const n = r.pts.length, corner: boolean[] = [];
    for (let i = 0; i < n; i++) {
      const a = r.pts[(i + n - 1) % n], p = r.pts[i], b = r.pts[(i + 1) % n];
      const ux = p[0] - a[0], uy = p[1] - a[1], vx = b[0] - p[0], vy = b[1] - p[1];
      const cos = (ux * vx + uy * vy) / (Math.hypot(ux, uy) * Math.hypot(vx, vy));
      corner.push(cos < Math.cos((25 * Math.PI) / 180) || r.grp[(i + n - 1) % n] !== r.grp[i]);
    }
    let first = corner.indexOf(true); if (first < 0) first = 0;
    const idx: number[] = []; for (let k = 0; k < n; k++) idx.push((first + k) % n);
    // chains start at each corner vertex and end at the next
    const chains: number[][] = []; let cur: number[] = [idx[0]];
    for (let k = 1; k <= n; k++) { const v = idx[k % n]; cur.push(v); if (corner[v] || k === n) { chains.push(cur); cur = [v]; } }
    const startNode: number[] = []; // first node of each chain
    const chainNodes: number[][] = [];
    for (const ch of chains) {
      const g = r.grp[ch[0]];
      const pts = ch.map((v) => r.pts[v]);
      // cumulative arclength
      const cum = [0]; for (let k = 1; k < pts.length; k++) cum.push(cum[k - 1] + Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]));
      const total = cum[cum.length - 1];
      const at = (s: number): Pt => { let k = 1; while (k < cum.length - 1 && cum[k] < s) k++; const f = (s - cum[k - 1]) / ((cum[k] - cum[k - 1]) || 1); return [pts[k - 1][0] + f * (pts[k][0] - pts[k - 1][0]), pts[k - 1][1] + f * (pts[k][1] - pts[k - 1][1])]; };
      const ss: number[] = [0]; let s = 0;
      for (let guard = 0; guard < 100000; guard++) {
        const p = at(s), step = size(p[0], p[1]);
        let t = s + step;
        if (total - t < 0.55 * step) break;
        // snap to a polyline vertex when one is close, so curved boundaries keep their nodes on the curve
        let bestK = -1, bestD = 0.35 * step; for (let k = 1; k < cum.length - 1; k++) { const d = Math.abs(cum[k] - t); if (d < bestD && cum[k] > s + 0.3 * step) { bestD = d; bestK = k; } }
        if (bestK >= 0) t = cum[bestK];
        ss.push(t); s = t;
      }
      ss.push(total);
      const nodes: number[] = [];
      ss.forEach((sv, k) => { if (k === 0) nodes.push(-1); else if (k === ss.length - 1) nodes.push(-2); else nodes.push(push(at(sv))); });
      chainNodes.push(nodes); startNode.push(g);
    }
    // corner nodes (shared between chains)
    const cornerNode: Record<number, number> = {};
    for (const ch of chains) for (const v of [ch[0], ch[ch.length - 1]]) if (!(v in cornerNode)) cornerNode[v] = push(r.pts[v]);
    chains.forEach((ch, ci) => {
      const nodes = chainNodes[ci]; nodes[0] = cornerNode[ch[0]]; nodes[nodes.length - 1] = cornerNode[ch[ch.length - 1]];
      for (let k = 0; k + 1 < nodes.length; k++) segs.push([nodes[k], nodes[k + 1], startNode[ci]]);
    });
  }
  const hMinLocal = h0 * (1 - 0.75 * grade);
  const maxNodes = opt.maxNodes ?? 30000;
  const inside = (qx: number, qy: number) => {
    let c = false;
    for (let k = 0; k < segs.length; k++) {
      const a = segs[k][0], b = segs[k][1];
      if ((Y[a] > qy) !== (Y[b] > qy) && qx < ((X[b] - X[a]) * (qy - Y[a])) / (Y[b] - Y[a]) + X[a]) c = !c;
    }
    return c;
  };
  let nB = X.length, tri: Int32Array = new Int32Array(0);
  const keyOf = (a: number, b: number) => (a < b ? a * 1048576 + b : b * 1048576 + a);
  const triangulate = () => {
    const all = delaunay(X, Y, X.length); const keep: number[] = [];
    for (let t = 0; t < all.length; t += 3) {
      const a = all[t], b = all[t + 1], c = all[t + 2];
      if (inside((X[a] + X[b] + X[c]) / 3, (Y[a] + Y[b] + Y[c]) / 3)) keep.push(a, b, c);
    }
    return Int32Array.from(keep);
  };
  const edgeSet = (tr: Int32Array) => { const s = new Set<number>(); for (let t = 0; t < tr.length; t += 3) for (let e = 0; e < 3; e++) s.add(keyOf(tr[t + e], tr[t + (e + 1) % 3])); return s; };
  // 1. make every boundary segment an edge of the triangulation (split encroached ones)
  const splitSeg = (k: number) => { const [a, b, g] = segs[k]; const m = X.length; X.push((X[a] + X[b]) / 2); Y.push((Y[a] + Y[b]) / 2); segs[k] = [a, m, g]; segs.push([m, b, g]); };
  for (let round = 0; round < 12; round++) {
    const all = delaunay(X, Y, X.length); const es = edgeSet(all); let any = false;
    for (let k = segs.length - 1; k >= 0; k--) if (!es.has(keyOf(segs[k][0], segs[k][1])) && Math.hypot(X[segs[k][0]] - X[segs[k][1]], Y[segs[k][0]] - Y[segs[k][1]]) > 1e-6 * h0) { splitSeg(k); any = true; }
    if (!any) break;
  }
  // 2. Delaunay refinement: insert circumcentres of big or skinny triangles; split boundary segments they would encroach
  let failed = false;
  for (let round = 0; round < 60 && !failed; round++) {
    tri = triangulate();
    const nt = tri.length / 3; const cand: { cx: number; cy: number; R: number; t: number }[] = [];
    for (let t = 0; t < nt; t++) {
      const a = tri[3 * t], b = tri[3 * t + 1], c = tri[3 * t + 2];
      const ax = X[a], ay = Y[a], bx = X[b] - ax, by = Y[b] - ay, cx = X[c] - ax, cy = Y[c] - ay;
      const d = 2 * (bx * cy - by * cx); if (Math.abs(d) < 1e-300) continue;
      const ux = (cy * (bx * bx + by * by) - by * (cx * cx + cy * cy)) / d, uy = (bx * (cx * cx + cy * cy) - cx * (bx * bx + by * by)) / d;
      const R = Math.hypot(ux, uy), ccx = ax + ux, ccy = ay + uy;
      const lmin = Math.min(Math.hypot(bx, by), Math.hypot(cx, cy), Math.hypot(cx - bx, cy - by));
      const sz = size((X[a] + X[b] + X[c]) / 3, (Y[a] + Y[b] + Y[c]) / 3);
      if (R > 0.72 * sz || (R / lmin > 1.35 && R > 0.3 * sz)) cand.push({ cx: ccx, cy: ccy, R, t });
    }
    if (!cand.length) break;
    cand.sort((p, q) => q.R - p.R);
    const taken: [number, number, number][] = []; let added = 0; const splitDone = new Set<number>();
    for (const c of cand) {
      if (taken.some((q) => Math.hypot(q[0] - c.cx, q[1] - c.cy) < Math.max(0.55 * q[2], 0.25 * c.R))) continue;
      // encroachment
      let enc = -1, bestD = Infinity;
      for (let k = 0; k < segs.length; k++) {
        const [a, b] = segs[k]; const mx = (X[a] + X[b]) / 2, my = (Y[a] + Y[b]) / 2, r = Math.hypot(X[a] - X[b], Y[a] - Y[b]) / 2;
        const d = Math.hypot(c.cx - mx, c.cy - my);
        if (d < r * 0.999 && d / r < bestD) { bestD = d / r; enc = k; }
      }
      const outside = enc < 0 && !inside(c.cx, c.cy);
      if (enc >= 0 || outside) {
        if (enc < 0) { // outside without an encroached segment: split the nearest boundary segment to the centre
          let bd = Infinity; for (let k = 0; k < segs.length; k++) { const [a, b] = segs[k]; const d = Math.hypot(c.cx - (X[a] + X[b]) / 2, c.cy - (Y[a] + Y[b]) / 2); if (d < bd) { bd = d; enc = k; } }
        }
        if (splitDone.has(enc)) continue;
        const [a, b] = segs[enc]; if (Math.hypot(X[a] - X[b], Y[a] - Y[b]) < 0.2 * hMinLocal) continue;
        splitDone.add(enc); splitSeg(enc); added++;
        taken.push([(X[a] + X[b]) / 2, (Y[a] + Y[b]) / 2, c.R]);
      } else { X.push(c.cx); Y.push(c.cy); added++; taken.push([c.cx, c.cy, c.R]); }
    }
    if (!added) break;
    if (X.length > maxNodes) return `The mesh would need more than ${maxNodes.toLocaleString('en')} points. Use a larger mesh size (fewer elements along the long side).`;
  }
  // 3. smoothing (interior nodes only) with a safety check that all boundary segments survive
  const onB = new Uint8Array(X.length); for (const s of segs) { onB[s[0]] = 1; onB[s[1]] = 1; }
  tri = triangulate();
  for (let pass = 0; pass < 3; pass++) {
    const nx = Float64Array.from(X), ny = Float64Array.from(Y), cnt = new Int32Array(X.length), sx = new Float64Array(X.length), sy = new Float64Array(X.length);
    for (let t = 0; t < tri.length; t += 3) for (let e = 0; e < 3; e++) { const a = tri[t + e], b = tri[t + (e + 1) % 3]; sx[a] += X[b]; sy[a] += Y[b]; cnt[a]++; sx[b] += X[a]; sy[b] += Y[a]; cnt[b]++; }
    for (let i = 0; i < X.length; i++) if (!onB[i] && cnt[i]) { nx[i] = X[i] + 0.6 * (sx[i] / cnt[i] - X[i]); ny[i] = Y[i] + 0.6 * (sy[i] / cnt[i] - Y[i]); }
    const ox = X.slice(), oy = Y.slice(); for (let i = 0; i < X.length; i++) { X[i] = nx[i]; Y[i] = ny[i]; }
    const t2 = triangulate(), es = edgeSet(t2); let ok = true;
    for (const s of segs) if (!es.has(keyOf(s[0], s[1]))) { ok = false; break; }
    if (!ok) { for (let i = 0; i < X.length; i++) { X[i] = ox[i]; Y[i] = oy[i]; } tri = triangulate(); break; }
    tri = t2;
  }
  // 4. final check, orientation, compact numbering
  const es = edgeSet(tri);
  for (const s of segs) if (!es.has(keyOf(s[0], s[1]))) failed = true;
  if (failed || !tri.length) return 'The mesh could not follow the outline. Try a larger mesh size, or fewer sharp corners and very thin parts.';
  const used = new Int32Array(X.length).fill(-1); let m = 0; for (let i = 0; i < tri.length; i++) if (used[tri[i]] < 0) used[tri[i]] = m++;
  const x = new Float64Array(m), y = new Float64Array(m); for (let i = 0; i < X.length; i++) if (used[i] >= 0) { x[used[i]] = X[i]; y[used[i]] = Y[i]; }
  const tr = new Int32Array(tri.length);
  for (let t = 0; t < tri.length; t += 3) {
    let a = used[tri[t]], b = used[tri[t + 1]], c = used[tri[t + 2]];
    if ((x[b] - x[a]) * (y[c] - y[a]) - (x[c] - x[a]) * (y[b] - y[a]) < 0) { const q = b; b = c; c = q; }
    tr[t] = a; tr[t + 1] = b; tr[t + 2] = c;
  }
  const be: number[] = [], bg: number[] = [];
  for (const s of segs) if (used[s[0]] >= 0 && used[s[1]] >= 0) { be.push(used[s[0]], used[s[1]]); bg.push(s[2]); }
  void nB;
  return { x, y, tri: tr, nNodes: m, nTri: tr.length / 3, bedge: Int32Array.from(be), bgrp: Int32Array.from(bg), nB: bg.length, stats: meshQuality(x, y, tr), groupNames: gm.groupNames };
}

// ---------------------------------------------------------------- elements and sparse matrices
/** Mesh with the degrees-of-freedom nodes (P2 adds a midpoint on every edge). `el` has 3 (P1) or 6 (P2: three corners, then midpoints of 0-1, 1-2, 2-0) entries per element. */
export interface Space { order: 1 | 2; x: Float64Array; y: Float64Array; el: Int32Array; npe: number; nel: number; n: number; bnd: Int32Array; bgrp: Int32Array; nbe: number; bpe: number; cornerCount: number }
export function makeSpace(m: Mesh, order: 1 | 2): Space {
  if (order === 1) return { order, x: m.x, y: m.y, el: m.tri, npe: 3, nel: m.nTri, n: m.nNodes, bnd: m.bedge, bgrp: m.bgrp, nbe: m.nB, bpe: 2, cornerCount: m.nNodes };
  const mid = new Map<number, number>(); const X = Array.from(m.x), Y = Array.from(m.y);
  const midOf = (a: number, b: number) => { const k = a < b ? a * 1048576 + b : b * 1048576 + a; let v = mid.get(k); if (v === undefined) { v = X.length; X.push((m.x[a] + m.x[b]) / 2); Y.push((m.y[a] + m.y[b]) / 2); mid.set(k, v); } return v; };
  const el = new Int32Array(6 * m.nTri);
  for (let t = 0; t < m.nTri; t++) {
    const a = m.tri[3 * t], b = m.tri[3 * t + 1], c = m.tri[3 * t + 2];
    el.set([a, b, c, midOf(a, b), midOf(b, c), midOf(c, a)], 6 * t);
  }
  const bnd = new Int32Array(3 * m.nB);
  for (let k = 0; k < m.nB; k++) { const a = m.bedge[2 * k], b = m.bedge[2 * k + 1]; bnd[3 * k] = a; bnd[3 * k + 1] = midOf(a, b); bnd[3 * k + 2] = b; }
  return { order, x: Float64Array.from(X), y: Float64Array.from(Y), el, npe: 6, nel: m.nTri, n: X.length, bnd, bgrp: m.bgrp, nbe: m.nB, bpe: 3, cornerCount: m.nNodes };
}

// quadrature on the reference triangle (degree 4, six points; weights sum to 1)
const QA = 0.091576213509771, QB = 0.445948490915965;
const QP: [number, number, number][] = [[QA, QA, 1 - 2 * QA], [QA, 1 - 2 * QA, QA], [1 - 2 * QA, QA, QA], [QB, QB, 1 - 2 * QB], [QB, 1 - 2 * QB, QB], [1 - 2 * QB, QB, QB]];
const QW = [0.109951743655322, 0.109951743655322, 0.109951743655322, 0.223381589678011, 0.223381589678011, 0.223381589678011];
/** Shape functions and their derivatives with respect to the barycentric coordinates, for P1 or P2, at a point (l0,l1,l2). */
function shape(order: 1 | 2, l0: number, l1: number, l2: number, N: Float64Array, dN: Float64Array) { // dN[2*i+j] = dN_i/dL_j for j=0,1 (L2 = 1-L0-L1 handled by caller via full 3-derivative)
  if (order === 1) { N[0] = l0; N[1] = l1; N[2] = l2; dN.fill(0); dN[0] = 1; dN[4] = 1; dN[8] = 1; return; }
  const L = [l0, l1, l2];
  for (let i = 0; i < 3; i++) N[i] = L[i] * (2 * L[i] - 1);
  N[3] = 4 * l0 * l1; N[4] = 4 * l1 * l2; N[5] = 4 * l2 * l0;
  dN.fill(0);
  for (let i = 0; i < 3; i++) dN[3 * i + i] = 4 * L[i] - 1;           // dN_i/dL_i
  dN[9 + 0] = 4 * l1; dN[9 + 1] = 4 * l0;                              // N3
  dN[12 + 1] = 4 * l2; dN[12 + 2] = 4 * l1;                            // N4
  dN[15 + 2] = 4 * l0; dN[15 + 0] = 4 * l2;                            // N5
}

export class Sparse {
  n: number; ptr: Int32Array; col: Int32Array; val: Float64Array;
  constructor(n: number, rows: Set<number>[] | number[][]) {
    this.n = n; this.ptr = new Int32Array(n + 1);
    const lists = rows.map((r) => Array.from(r).sort((a, b) => a - b));
    for (let i = 0; i < n; i++) this.ptr[i + 1] = this.ptr[i] + lists[i].length;
    this.col = new Int32Array(this.ptr[n]); this.val = new Float64Array(this.ptr[n]);
    for (let i = 0; i < n; i++) this.col.set(lists[i], this.ptr[i]);
  }
  add(i: number, j: number, v: number) {
    let lo = this.ptr[i], hi = this.ptr[i + 1] - 1;
    while (lo < hi) { const m = (lo + hi) >> 1; if (this.col[m] < j) lo = m + 1; else hi = m; }
    this.val[lo] += v;
  }
  mul(x: Float64Array, y: Float64Array) { for (let i = 0; i < this.n; i++) { let s = 0; for (let k = this.ptr[i]; k < this.ptr[i + 1]; k++) s += this.val[k] * x[this.col[k]]; y[i] = s; } }
  diag(): Float64Array { const d = new Float64Array(this.n); for (let i = 0; i < this.n; i++) for (let k = this.ptr[i]; k < this.ptr[i + 1]; k++) if (this.col[k] === i) d[i] = this.val[k]; return d; }
  axpy(a: number, B: Sparse) { for (let k = 0; k < this.val.length; k++) this.val[k] += a * B.val[k]; } // same pattern only
  clone(): Sparse { const c = Object.create(Sparse.prototype) as Sparse; c.n = this.n; c.ptr = this.ptr; c.col = this.col; c.val = Float64Array.from(this.val); return c; }
  /** nnz */ get nnz() { return this.val.length; }
}
function pattern(sp: Space, ndof: number): Set<number>[] {
  const rows: Set<number>[] = Array.from({ length: sp.n * ndof }, () => new Set<number>());
  for (let e = 0; e < sp.nel; e++) {
    for (let a = 0; a < sp.npe; a++) for (let ca = 0; ca < ndof; ca++) { const i = sp.el[e * sp.npe + a] * ndof + ca; for (let b = 0; b < sp.npe; b++) for (let cb = 0; cb < ndof; cb++) rows[i].add(sp.el[e * sp.npe + b] * ndof + cb); }
  }
  return rows;
}

export type XY = (x: number, y: number, t?: number) => number;
/** Compile a formula in x, y, t (and the usual functions and pi). Returns a friendly message on a typo. */
export function compileXY(src: string, what = 'formula'): XY | string {
  try {
    const f = compile(parse(src), ['x', 'y', 't']); const v = [0, 0, 0];
    const g: XY = (x, y, t = 0) => { v[0] = x; v[1] = y; v[2] = t; return f(v); };
    const probe = g(0.37, 0.41, 0.2); if (!Number.isFinite(probe) && !/log|ln|sqrt|\/|\^/.test(src)) return `The ${what} "${src}" does not give a number.`;
    return g;
  } catch (e) { return `The ${what} "${src}" is not a formula I can read (${(e as Error).message}). Use x, y, t, numbers, + - * / ^, sin, cos, exp, sqrt, pi.`; }
}

// ---------------------------------------------------------------- assembly
export interface ScalarCoef { k: XY; c: XY; f: XY; rho?: XY }
interface ElGeom { b: number[]; c: number[]; A: number; }
function elGeom(sp: Space, e: number): ElGeom {
  const a = sp.el[e * sp.npe], b = sp.el[e * sp.npe + 1], c = sp.el[e * sp.npe + 2];
  const x = [sp.x[a], sp.x[b], sp.x[c]], y = [sp.y[a], sp.y[b], sp.y[c]];
  const A = 0.5 * ((x[1] - x[0]) * (y[2] - y[0]) - (x[2] - x[0]) * (y[1] - y[0]));
  return { b: [y[1] - y[2], y[2] - y[0], y[0] - y[1]], c: [x[2] - x[1], x[0] - x[2], x[1] - x[0]], A };
}
/** Physical gradients of the shape functions at a barycentric point: gx[i], gy[i]. */
function physGrad(order: 1 | 2, g: ElGeom, l: [number, number, number], dN: Float64Array, N: Float64Array, gx: Float64Array, gy: Float64Array) {
  shape(order, l[0], l[1], l[2], N, dN); const npe = order === 1 ? 3 : 6, inv = 1 / (2 * g.A);
  for (let i = 0; i < npe; i++) { let sx = 0, sy = 0; for (let j = 0; j < 3; j++) { const d = dN[3 * i + j]; sx += d * g.b[j]; sy += d * g.c[j]; } gx[i] = sx * inv; gy[i] = sy * inv; }
}
const GP = [0.5 - 0.5 * Math.sqrt(0.6), 0.5, 0.5 + 0.5 * Math.sqrt(0.6)], GW = [5 / 18, 8 / 18, 5 / 18];
function edgeShape(bpe: number, s: number, N: Float64Array) { if (bpe === 2) { N[0] = 1 - s; N[1] = s; } else { N[0] = (1 - s) * (1 - 2 * s); N[1] = 4 * s * (1 - s); N[2] = s * (2 * s - 1); } }

/** Assemble stiffness K (k grad u . grad v + c u v) and mass M (u v) and load f (f v) for a scalar problem. */
export function assembleScalar(sp: Space, co: ScalarCoef, t = 0) {
  const K = new Sparse(sp.n, pattern(sp, 1)), M = new Sparse(sp.n, pattern(sp, 1)).clone(); // M shares nothing but the pattern
  const F = new Float64Array(sp.n);
  const N = new Float64Array(sp.npe), dN = new Float64Array(3 * sp.npe), gx = new Float64Array(sp.npe), gy = new Float64Array(sp.npe);
  for (let e = 0; e < sp.nel; e++) {
    const g = elGeom(sp, e), ids = sp.el.subarray(e * sp.npe, (e + 1) * sp.npe), A = Math.abs(g.A);
    const a = ids[0], b = ids[1], c = ids[2];
    for (let q = 0; q < 6; q++) {
      const l = QP[q], w = QW[q] * A;
      physGrad(sp.order, g, l, dN, N, gx, gy);
      const px = l[0] * sp.x[a] + l[1] * sp.x[b] + l[2] * sp.x[c], py = l[0] * sp.y[a] + l[1] * sp.y[b] + l[2] * sp.y[c];
      const kk = co.k(px, py, t), cc = co.c(px, py, t), ff = co.f(px, py, t), rr = co.rho ? co.rho(px, py, t) : 1;
      for (let i = 0; i < sp.npe; i++) {
        F[ids[i]] += w * ff * N[i];
        for (let j = 0; j < sp.npe; j++) {
          K.add(ids[i], ids[j], w * (kk * (gx[i] * gx[j] + gy[i] * gy[j]) + cc * N[i] * N[j]));
          M.add(ids[i], ids[j], w * rr * N[i] * N[j]);
        }
      }
    }
  }
  return { K, M, F };
}

export type ScalarBC = { kind: 'dirichlet'; g: XY } | { kind: 'neumann'; g: XY } | { kind: 'robin'; alpha: XY; g: XY };
/** Neumann and Robin boundary integrals: K += alpha u v, F += (flux or alpha*u_ext) v. Dirichlet values are returned per node. */
export function applyScalarBC(sp: Space, K: Sparse, F: Float64Array, bcs: ScalarBC[], t = 0) {
  const fixed = new Uint8Array(sp.n), val = new Float64Array(sp.n); const N = new Float64Array(sp.bpe);
  for (let k = 0; k < sp.nbe; k++) {
    const bc = bcs[sp.bgrp[k]]; if (!bc) continue;
    const ids = sp.bnd.subarray(k * sp.bpe, (k + 1) * sp.bpe);
    if (bc.kind === 'dirichlet') { for (const i of ids) { fixed[i] = 1; val[i] = bc.g(sp.x[i], sp.y[i], t); } continue; }
    const a = ids[0], b = ids[sp.bpe - 1], len = Math.hypot(sp.x[b] - sp.x[a], sp.y[b] - sp.y[a]);
    for (let q = 0; q < 3; q++) {
      const s = GP[q]; edgeShape(sp.bpe, s, N); const px = sp.x[a] + s * (sp.x[b] - sp.x[a]), py = sp.y[a] + s * (sp.y[b] - sp.y[a]);
      const w = GW[q] * len, al = bc.kind === 'robin' ? bc.alpha(px, py, t) : 0, gg = bc.g(px, py, t);
      for (let i = 0; i < sp.bpe; i++) { F[ids[i]] += w * gg * N[i]; if (al) for (let j = 0; j < sp.bpe; j++) K.add(ids[i], ids[j], w * al * N[i] * N[j]); }
    }
  }
  return { fixed, val };
}

// ---------------------------------------------------------------- conjugate gradients with fixed (Dirichlet) unknowns
export interface CGInfo { iters: number; resid: number; converged: boolean }
/** Solve A x = b for the free unknowns; entries with fixed[i] = 1 are set to val[i]. Jacobi preconditioner. x is used as the starting guess. */
export function solveFixed(A: Sparse, b: Float64Array, fixed: Uint8Array | null, val: Float64Array | null, x: Float64Array, tol = 1e-10, maxIt = 0): CGInfo {
  const n = A.n, free = new Uint8Array(n); for (let i = 0; i < n; i++) free[i] = fixed && fixed[i] ? 0 : 1;
  if (fixed && val) for (let i = 0; i < n; i++) if (fixed[i]) x[i] = val[i];
  const r = new Float64Array(n), z = new Float64Array(n), p = new Float64Array(n), Ap = new Float64Array(n), tmp = new Float64Array(n);
  A.mul(x, tmp); for (let i = 0; i < n; i++) r[i] = free[i] ? b[i] - tmp[i] : 0;
  const d = A.diag(), inv = new Float64Array(n); for (let i = 0; i < n; i++) inv[i] = free[i] && d[i] > 0 ? 1 / d[i] : 0;
  let bn = 0; for (let i = 0; i < n; i++) if (free[i]) bn += b[i] * b[i]; bn = Math.sqrt(bn) || 1;
  for (let i = 0; i < n; i++) { z[i] = inv[i] * r[i]; p[i] = z[i]; }
  let rz = 0; for (let i = 0; i < n; i++) rz += r[i] * z[i];
  const lim = maxIt || 10 * n + 100; let it = 0, rn = Math.sqrt(r.reduce((s, v) => s + v * v, 0));
  // For a free-only operator, zero fixed entries of p before the product: p is zero there by construction (r, z are zero on fixed unknowns).
  while (it < lim && rn > tol * bn) {
    A.mul(p, Ap); for (let i = 0; i < n; i++) if (!free[i]) Ap[i] = 0;
    let pAp = 0; for (let i = 0; i < n; i++) pAp += p[i] * Ap[i];
    if (!(pAp > 0)) break;
    const al = rz / pAp; let rr = 0;
    for (let i = 0; i < n; i++) { x[i] += al * p[i]; r[i] -= al * Ap[i]; rr += r[i] * r[i]; }
    rn = Math.sqrt(rr);
    for (let i = 0; i < n; i++) z[i] = inv[i] * r[i];
    let rz2 = 0; for (let i = 0; i < n; i++) rz2 += r[i] * z[i];
    const be = rz2 / rz; rz = rz2; for (let i = 0; i < n; i++) p[i] = z[i] + be * p[i];
    it++;
  }
  return { iters: it, resid: rn / bn, converged: rn <= tol * bn * 1.0001 };
}


// ---------------------------------------------------------------- banded Cholesky (reverse Cuthill-McKee order): factor once, solve many times
export class BandSolver {
  n: number; perm: Int32Array; inv: Int32Array; bw: number; L: Float64Array; free: Uint8Array; m: number;
  /** Returns null when the band would be too wide to store (then use conjugate gradients). */
  static make(A: Sparse, free: Uint8Array, maxEntries = 6e7): BandSolver | null {
    const n = A.n, idx = new Int32Array(n).fill(-1); let m = 0; for (let i = 0; i < n; i++) if (free[i]) idx[i] = m++;
    const adj: number[][] = Array.from({ length: m }, () => []);
    for (let i = 0; i < n; i++) if (free[i]) for (let k = A.ptr[i]; k < A.ptr[i + 1]; k++) { const j = A.col[k]; if (j !== i && free[j]) adj[idx[i]].push(idx[j]); }
    const deg = adj.map((a) => a.length), seen = new Uint8Array(m), order: number[] = [];
    const starts = Array.from({ length: m }, (_, i) => i).sort((a, b) => deg[a] - deg[b]);
    for (const s0 of starts) {
      if (seen[s0]) continue; seen[s0] = 1; const q = [s0];
      for (let h = 0; h < q.length; h++) { const v = q[h]; order.push(v); const nb = adj[v].filter((w) => !seen[w]).sort((a, b) => deg[a] - deg[b]); for (const w of nb) { seen[w] = 1; q.push(w); } }
    }
    order.reverse(); const pos = new Int32Array(m); order.forEach((v, i) => (pos[v] = i));
    let bw = 0; for (let v = 0; v < m; v++) for (const w of adj[v]) bw = Math.max(bw, Math.abs(pos[v] - pos[w]));
    if (m * (bw + 1) > maxEntries) return null;
    const bs = Object.create(BandSolver.prototype) as BandSolver; bs.n = n; bs.m = m; bs.bw = bw; bs.free = free;
    bs.perm = new Int32Array(m); bs.inv = new Int32Array(n).fill(-1);
    const full = new Int32Array(m); for (let i = 0; i < n; i++) if (free[i]) full[idx[i]] = i;
    for (let nw = 0; nw < m; nw++) { const f = full[order[nw]]; bs.perm[nw] = f; bs.inv[f] = nw; }
    const W = bw + 1, L = new Float64Array(m * W);
    for (let i = 0; i < n; i++) if (free[i]) for (let k = A.ptr[i]; k < A.ptr[i + 1]; k++) { const j = A.col[k]; if (!free[j]) continue; const a = bs.inv[i], b = bs.inv[j]; if (b <= a) L[a * W + (b - (a - bw))] += A.val[k]; }
    for (let i = 0; i < m; i++) {
      const j0 = Math.max(0, i - bw);
      for (let j = j0; j <= i; j++) {
        let s = L[i * W + (j - (i - bw))]; const k0 = Math.max(j0, j - bw);
        const bi = i * W - (i - bw), bj = j * W - (j - bw); for (let k = k0; k < j; k++) s -= L[bi + k] * L[bj + k];
        if (j === i) L[i * W + bw] = Math.sqrt(Math.max(s, 1e-300)); else L[i * W + (j - (i - bw))] = s / L[j * W + bw];
      }
    }
    bs.L = L; return bs;
  }
  /** x (free entries) = A_ff^-1 b (free entries); other entries of x are left alone. */
  solve(b: Float64Array, x: Float64Array) {
    const m = this.m, bw = this.bw, W = bw + 1, L = this.L, y = new Float64Array(m);
    for (let i = 0; i < m; i++) { let s = b[this.perm[i]]; const j0 = Math.max(0, i - bw), bi = i * W - (i - bw); for (let j = j0; j < i; j++) s -= L[bi + j] * y[j]; y[i] = s / L[i * W + bw]; }
    for (let i = m - 1; i >= 0; i--) { y[i] /= L[i * W + bw]; const j0 = Math.max(0, i - bw), bi = i * W - (i - bw); for (let j = j0; j < i; j++) y[j] -= L[bi + j] * y[i]; }
    for (let i = 0; i < m; i++) x[this.perm[i]] = y[i];
  }
}
/** Dirichlet-aware direct solve with a prepared BandSolver: fixed unknowns take val, the rest solve A_ff x_f = b_f - A_fd x_d. */
export function solveDirect(bs: BandSolver, A: Sparse, b: Float64Array, fixed: Uint8Array, val: Float64Array, x: Float64Array) {
  const n = A.n, xd = new Float64Array(n); for (let i = 0; i < n; i++) if (fixed[i]) xd[i] = val[i];
  const t = new Float64Array(n); A.mul(xd, t); const r = new Float64Array(n); for (let i = 0; i < n; i++) r[i] = fixed[i] ? 0 : b[i] - t[i];
  bs.solve(r, x); for (let i = 0; i < n; i++) if (fixed[i]) x[i] = val[i];
}
const freeMask = (fixed: Uint8Array | null, n: number) => { const f = new Uint8Array(n); for (let i = 0; i < n; i++) f[i] = fixed && fixed[i] ? 0 : 1; return f; };

// ---------------------------------------------------------------- solution containers and post-processing
export interface Field { name: string; label: string; unit?: string; values: Float64Array }
export interface Solution {
  kind: 'poisson' | 'heat' | 'transient' | 'eigen' | 'elastic'; space: Space; fields: Field[]; info: string[];
  frames?: { t: number; u: Float64Array }[]; modes?: { lambda: number; u: Float64Array }[]; u?: Float64Array; disp?: Float64Array;
  cg?: CGInfo; secs: number;
}

export function solvePoisson(sp: Space, co: ScalarCoef, bcs: ScalarBC[]): Solution {
  const t0 = Date.now(); const { K, F } = assembleScalar(sp, co); const bc = applyScalarBC(sp, K, F, bcs);
  const hasFixed = bc.fixed.some((v) => v === 1);
  const u = new Float64Array(sp.n);
  if (!hasFixed && !bcs.some((b) => b && b.kind === 'robin')) { // pure Neumann: pin the mean by fixing one node (solution defined up to a constant)
    bc.fixed[0] = 1; bc.val[0] = 0;
  }
  const cg = solveFixed(K, F, bc.fixed, bc.val, u);
  return { kind: 'poisson', space: sp, u, fields: [{ name: 'u', label: 'u', values: u }], cg, secs: (Date.now() - t0) / 1000, info: [`${sp.n} unknowns, ${K.nnz} non-zeros, ${cg.iters} CG iterations (relative residual ${cg.resid.toExponential(1)})`] };
}

export function solveTransient(sp: Space, co: ScalarCoef, bcs: ScalarBC[], u0: XY, tEnd: number, steps: number, theta: number, frames = 60): Solution {
  const t0 = Date.now(); const dt = tEnd / steps;
  const { K, M } = assembleScalar(sp, { ...co, f: () => 0 }, 0);
  const scratch = K.clone(), f0 = new Float64Array(sp.n);
  const fx0 = applyScalarBC(sp, K, f0, bcs, 0); // Robin terms go into K once (their coefficient is taken at t = 0)
  const A = K.clone(); for (let k = 0; k < A.val.length; k++) A.val[k] = M.val[k] / dt + theta * K.val[k];
  const B = K.clone(); for (let k = 0; k < B.val.length; k++) B.val[k] = M.val[k] / dt - (1 - theta) * K.val[k];
  let u = new Float64Array(sp.n); for (let i = 0; i < sp.n; i++) u[i] = u0(sp.x[i], sp.y[i], 0);
  const bs = BandSolver.make(A, freeMask(fx0.fixed, sp.n));
  const out: { t: number; u: Float64Array }[] = [{ t: 0, u: Float64Array.from(u) }]; const every = Math.max(1, Math.round(steps / frames));
  const rhs = new Float64Array(sp.n), tmp = new Float64Array(sp.n); let iters = 0, worst = 0, fOld = assembleLoad(sp, co.f, 0), bOld = new Float64Array(sp.n); applyScalarBC(sp, scratch, bOld, bcs, 0);
  for (let s = 1; s <= steps; s++) {
    const tn = s * dt, fNew = assembleLoad(sp, co.f, tn), bNew = new Float64Array(sp.n), bc = applyScalarBC(sp, scratch, bNew, bcs, tn);
    B.mul(u, tmp); for (let i = 0; i < sp.n; i++) rhs[i] = tmp[i] + theta * (fNew[i] + bNew[i]) + (1 - theta) * (fOld[i] + bOld[i]);
    const x = Float64Array.from(u);
    if (bs) solveDirect(bs, A, rhs, bc.fixed, bc.val, x); else { const cg = solveFixed(A, rhs, bc.fixed, bc.val, x, 1e-11); iters += cg.iters; worst = Math.max(worst, cg.resid); }
    u = x; fOld = fNew; bOld = bNew; if (s % every === 0 || s === steps) out.push({ t: tn, u: Float64Array.from(u) });
  }
  const last = out[out.length - 1].u;
  return { kind: 'transient', space: sp, u: last, frames: out, fields: [{ name: 'u', label: 'u', values: last }], secs: (Date.now() - t0) / 1000, info: [`${steps} time steps of ${+dt.toPrecision(4)} (theta = ${theta}); ${bs ? `matrix factored once (band ${bs.bw})` : `${iters} CG iterations in all, worst residual ${worst.toExponential(1)}`}`] };
}
function assembleLoad(sp: Space, f: XY, t: number): Float64Array {
  const F = new Float64Array(sp.n), N = new Float64Array(sp.npe), dN = new Float64Array(3 * sp.npe);
  for (let e = 0; e < sp.nel; e++) {
    const g = elGeom(sp, e), ids = sp.el.subarray(e * sp.npe, (e + 1) * sp.npe), A = Math.abs(g.A);
    for (let q = 0; q < 6; q++) {
      const l = QP[q]; shape(sp.order, l[0], l[1], l[2], N, dN);
      const ff = f(l[0] * sp.x[ids[0]] + l[1] * sp.x[ids[1]] + l[2] * sp.x[ids[2]], l[0] * sp.y[ids[0]] + l[1] * sp.y[ids[1]] + l[2] * sp.y[ids[2]], t);
      for (let i = 0; i < sp.npe; i++) F[ids[i]] += QW[q] * A * ff * N[i];
    }
  }
  return F;
}

// small dense helpers for the eigenproblem
function jacobiEig(A: number[][]): { w: number[]; V: number[][] } {
  const n = A.length, a = A.map((r) => r.slice()), V = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)));
  for (let sweep = 0; sweep < 60; sweep++) {
    let off = 0; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) off += a[i][j] ** 2;
    if (off < 1e-26) break;
    for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) {
      if (Math.abs(a[p][q]) < 1e-300) continue;
      const th = (a[q][q] - a[p][p]) / (2 * a[p][q]), t = Math.sign(th || 1) / (Math.abs(th) + Math.sqrt(th * th + 1)), c = 1 / Math.sqrt(t * t + 1), s = t * c;
      for (let k = 0; k < n; k++) { const kp = a[k][p], kq = a[k][q]; a[k][p] = c * kp - s * kq; a[k][q] = s * kp + c * kq; }
      for (let k = 0; k < n; k++) { const pk = a[p][k], qk = a[q][k]; a[p][k] = c * pk - s * qk; a[q][k] = s * pk + c * qk; }
      for (let k = 0; k < n; k++) { const kp = V[k][p], kq = V[k][q]; V[k][p] = c * kp - s * kq; V[k][q] = s * kp + c * kq; }
    }
  }
  return { w: a.map((r, i) => r[i]), V };
}
/** Generalized symmetric problem H z = w G z (G positive definite) through a Cholesky factor. */
function genEig(H: number[][], G: number[][]): { w: number[]; Z: number[][] } {
  const n = H.length, Lc = Array.from({ length: n }, () => new Array(n).fill(0));
  for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) { let s = G[i][j]; for (let k = 0; k < j; k++) s -= Lc[i][k] * Lc[j][k]; if (i === j) Lc[i][i] = Math.sqrt(Math.max(s, 1e-300)); else Lc[i][j] = s / Lc[j][j]; }
  // C = L^-1 H L^-T
  const Y = Array.from({ length: n }, () => new Array(n).fill(0));
  for (let c = 0; c < n; c++) for (let i = 0; i < n; i++) { let s = H[i][c]; for (let k = 0; k < i; k++) s -= Lc[i][k] * Y[k][c]; Y[i][c] = s / Lc[i][i]; }
  const C = Array.from({ length: n }, () => new Array(n).fill(0));
  for (let r = 0; r < n; r++) for (let i = 0; i < n; i++) { let s = Y[r][i]; for (let k = 0; k < i; k++) s -= Lc[i][k] * C[r][k]; C[r][i] = s / Lc[i][i]; }
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const m = 0.5 * (C[i][j] + C[j][i]); C[i][j] = m; C[j][i] = m; }
  const { w, V } = jacobiEig(C);
  const order = w.map((_, i) => i).sort((a, b) => w[a] - w[b]);
  const Z = Array.from({ length: n }, () => new Array(n).fill(0));
  order.forEach((o, col) => { for (let i = n - 1; i >= 0; i--) { let s = V[i][o]; for (let k = i + 1; k < n; k++) s -= Lc[k][i] * Z[k][col]; Z[i][col] = s / Lc[i][i]; } });
  return { w: order.map((o) => w[o]), Z };
}

/** Lowest eigenpairs of -div(k grad u) + c u = lambda rho u by shift-invert subspace iteration with Rayleigh-Ritz. */
export function solveEigen(sp: Space, co: ScalarCoef, bcs: ScalarBC[], nev: number, maxIter = 60): Solution {
  const t0 = Date.now(); const { K, M, F } = assembleScalar(sp, co); const bc = applyScalarBC(sp, K, F, bcs); bc.val.fill(0);
  const n = sp.n; let nfree = 0; for (let i = 0; i < n; i++) if (!bc.fixed[i]) nfree++;
  nev = Math.min(nev, Math.max(1, nfree - 1)); const m = Math.min(nfree, nev + Math.max(3, Math.ceil(nev / 2)));
  // shift below the spectrum so that K - shift M is positive definite, also for pure Neumann (constant mode)
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity; for (let i = 0; i < n; i++) { x0 = Math.min(x0, sp.x[i]); x1 = Math.max(x1, sp.x[i]); y0 = Math.min(y0, sp.y[i]); y1 = Math.max(y1, sp.y[i]); }
  const sigma = -0.05 * (Math.PI / Math.max(x1 - x0, y1 - y0)) ** 2;
  const S = K.clone(); S.axpy(-sigma, M); const bsE = BandSolver.make(S, freeMask(bc.fixed, n));
  const Mv = (x: Float64Array) => { const y = new Float64Array(n); M.mul(x, y); return y; }, Kv = (x: Float64Array) => { const y = new Float64Array(n); K.mul(x, y); return y; };
  const dot = (a: Float64Array, b: Float64Array) => { let s = 0; for (let i = 0; i < n; i++) s += a[i] * b[i]; return s; };
  let seed = 12345; const rnd = () => { seed = (1103515245 * seed + 12345) & 0x7fffffff; return seed / 0x7fffffff - 0.5; };
  let X: Float64Array[] = []; for (let j = 0; j < m; j++) { const v = new Float64Array(n); for (let i = 0; i < n; i++) v[i] = bc.fixed[i] ? 0 : rnd(); X.push(v); }
  let lam: number[] = new Array(m).fill(Infinity), iters = 0, cgTotal = 0;
  const zeroSet = new Float64Array(n);
  for (let it = 0; it < maxIter; it++) {
    const Y: Float64Array[] = X.map((v) => { const rhs = Mv(v), y = Float64Array.from(v); for (let i = 0; i < n; i++) if (bc.fixed[i]) { rhs[i] = 0; y[i] = 0; } if (bsE) bsE.solve(rhs, y); else { const info = solveFixed(S, rhs, bc.fixed, zeroSet, y, 1e-12); cgTotal += info.iters; } return y; });
    const KY = Y.map(Kv), MY = Y.map(Mv);
    const H = Y.map((_, i) => Y.map((__, j) => dot(Y[i], KY[j]))), G = Y.map((_, i) => Y.map((__, j) => dot(Y[i], MY[j])));
    for (let i = 0; i < m; i++) for (let j = i + 1; j < m; j++) { const a = 0.5 * (H[i][j] + H[j][i]), b = 0.5 * (G[i][j] + G[j][i]); H[i][j] = H[j][i] = a; G[i][j] = G[j][i] = b; }
    const { w, Z } = genEig(H, G);
    X = Y.map(() => new Float64Array(n)); for (let c = 0; c < m; c++) for (let j = 0; j < m; j++) { const z = Z[j][c], src = Y[j], dst = X[c]; for (let i = 0; i < n; i++) dst[i] += z * src[i]; }
    iters = it + 1; let done = true; for (let c = 0; c < nev; c++) if (Math.abs(w[c] - lam[c]) > 1e-11 * Math.max(1, Math.abs(w[c]))) done = false;
    lam = w; if (done) break;
  }
  const modes: { lambda: number; u: Float64Array }[] = [];
  for (let c = 0; c < nev; c++) { const u = X[c], mn = Math.sqrt(dot(u, Mv(u))) || 1; let big = 0, bi = 0; for (let i = 0; i < n; i++) if (Math.abs(u[i]) > big) { big = Math.abs(u[i]); bi = i; } const sg = u[bi] < 0 ? -1 : 1; modes.push({ lambda: lam[c], u: Float64Array.from(u, (v) => (sg * v) / mn) }); }
  return { kind: 'eigen', space: sp, modes, fields: [{ name: 'u', label: 'mode 1', values: modes[0].u }], u: modes[0].u, secs: (Date.now() - t0) / 1000, info: [`${nfree} free unknowns, ${iters} subspace iterations, ${bsE ? 'direct banded solves' : cgTotal + ' CG iterations'}`] };
}

// ---------------------------------------------------------------- plane elasticity
export interface Elastic { E: number; nu: number; t: number; planeStrain: boolean; bx: XY; by: XY }
export type ElasticBC = { kind: 'free' } | { kind: 'fixed' } | { kind: 'rollerx' } | { kind: 'rollery' } | { kind: 'disp'; ux: XY; uy: XY } | { kind: 'traction'; tx: XY; ty: XY } | { kind: 'pressure'; p: XY };
export function constitutive(E: number, nu: number, strain: boolean): number[] {
  if (strain) { const c = E / ((1 + nu) * (1 - 2 * nu)); return [c * (1 - nu), c * nu, 0, c * nu, c * (1 - nu), 0, 0, 0, c * (1 - 2 * nu) / 2]; }
  const c = E / (1 - nu * nu); return [c, c * nu, 0, c * nu, c, 0, 0, 0, c * (1 - nu) / 2];
}
export function solveElastic(sp: Space, mat: Elastic, bcs: ElasticBC[]): Solution {
  const t0 = Date.now(); const nd = 2 * sp.n; const K = new Sparse(nd, pattern(sp, 2)); const F = new Float64Array(nd);
  const D = constitutive(mat.E, mat.nu, mat.planeStrain), npe = sp.npe;
  const N = new Float64Array(npe), dN = new Float64Array(3 * npe), gx = new Float64Array(npe), gy = new Float64Array(npe);
  const Bm = new Float64Array(3 * 2 * npe), DB = new Float64Array(3 * 2 * npe);
  for (let e = 0; e < sp.nel; e++) {
    const g = elGeom(sp, e), ids = sp.el.subarray(e * npe, (e + 1) * npe), A = Math.abs(g.A);
    for (let q = 0; q < 6; q++) {
      const l = QP[q], w = QW[q] * A * mat.t; physGrad(sp.order, g, l, dN, N, gx, gy);
      Bm.fill(0); for (let i = 0; i < npe; i++) { Bm[2 * i] = gx[i]; Bm[2 * npe + 2 * i + 1] = gy[i]; Bm[4 * npe + 2 * i] = gy[i]; Bm[4 * npe + 2 * i + 1] = gx[i]; }
      for (let r = 0; r < 3; r++) for (let c = 0; c < 2 * npe; c++) DB[r * 2 * npe + c] = D[3 * r] * Bm[c] + D[3 * r + 1] * Bm[2 * npe + c] + D[3 * r + 2] * Bm[4 * npe + c];
      for (let i = 0; i < 2 * npe; i++) for (let j = 0; j < 2 * npe; j++) { const v = Bm[i] * DB[j] + Bm[2 * npe + i] * DB[2 * npe + j] + Bm[4 * npe + i] * DB[4 * npe + j]; K.add(2 * ids[i >> 1] + (i & 1), 2 * ids[j >> 1] + (j & 1), w * v); }
      const px = l[0] * sp.x[ids[0]] + l[1] * sp.x[ids[1]] + l[2] * sp.x[ids[2]], py = l[0] * sp.y[ids[0]] + l[1] * sp.y[ids[1]] + l[2] * sp.y[ids[2]];
      const bx = mat.bx(px, py), by = mat.by(px, py);
      for (let i = 0; i < npe; i++) { F[2 * ids[i]] += w * bx * N[i]; F[2 * ids[i] + 1] += w * by * N[i]; }
    }
  }
  const fixed = new Uint8Array(nd), val = new Float64Array(nd); const Ne = new Float64Array(sp.bpe);
  for (let k = 0; k < sp.nbe; k++) {
    const bc = bcs[sp.bgrp[k]]; if (!bc || bc.kind === 'free') continue; const ids = sp.bnd.subarray(k * sp.bpe, (k + 1) * sp.bpe);
    if (bc.kind === 'fixed') { for (const i of ids) { fixed[2 * i] = fixed[2 * i + 1] = 1; } continue; }
    if (bc.kind === 'rollerx') { for (const i of ids) fixed[2 * i] = 1; continue; }
    if (bc.kind === 'rollery') { for (const i of ids) fixed[2 * i + 1] = 1; continue; }
    if (bc.kind === 'disp') { for (const i of ids) { fixed[2 * i] = fixed[2 * i + 1] = 1; val[2 * i] = bc.ux(sp.x[i], sp.y[i]); val[2 * i + 1] = bc.uy(sp.x[i], sp.y[i]); } continue; }
    const a = ids[0], b = ids[sp.bpe - 1], dx = sp.x[b] - sp.x[a], dy = sp.y[b] - sp.y[a], len = Math.hypot(dx, dy);
    // outward normal: the domain is on the left of a->b, so the outward normal is to the right
    const nx = dy / len, ny = -dx / len;
    for (let q = 0; q < 3; q++) {
      const s = GP[q]; edgeShape(sp.bpe, s, Ne); const px = sp.x[a] + s * dx, py = sp.y[a] + s * dy, w = GW[q] * len * mat.t;
      const tx = bc.kind === 'traction' ? bc.tx(px, py) : -bc.p(px, py) * nx, ty = bc.kind === 'traction' ? bc.ty(px, py) : -bc.p(px, py) * ny;
      for (let i = 0; i < sp.bpe; i++) { F[2 * ids[i]] += w * tx * Ne[i]; F[2 * ids[i] + 1] += w * ty * Ne[i]; }
    }
  }
  const hasFix = fixed.some((v) => v === 1);
  if (!hasFix) return { kind: 'elastic', space: sp, fields: [], secs: 0, info: [], cg: { iters: 0, resid: 1, converged: false }, u: new Float64Array(0) };
  const u = new Float64Array(nd); const cg = solveFixed(K, F, fixed, val, u, 1e-11);
  const ux = new Float64Array(sp.n), uy = new Float64Array(sp.n), um = new Float64Array(sp.n);
  for (let i = 0; i < sp.n; i++) { ux[i] = u[2 * i]; uy[i] = u[2 * i + 1]; um[i] = Math.hypot(ux[i], uy[i]); }
  const st = recoverStress(sp, mat, D, u);
  return {
    kind: 'elastic', space: sp, disp: u, cg, secs: (Date.now() - t0) / 1000,
    fields: [
      { name: 'vm', label: 'von Mises stress', values: st.vm }, { name: 'ux', label: 'displacement x', values: ux }, { name: 'uy', label: 'displacement y', values: uy }, { name: 'um', label: 'displacement size', values: um },
      { name: 'sxx', label: 'stress xx', values: st.sxx }, { name: 'syy', label: 'stress yy', values: st.syy }, { name: 'sxy', label: 'shear stress xy', values: st.sxy },
      { name: 's1', label: 'largest principal stress', values: st.s1 }, { name: 's2', label: 'smallest principal stress', values: st.s2 },
    ],
    info: [`${nd} unknowns, ${K.nnz} non-zeros, ${cg.iters} CG iterations (relative residual ${cg.resid.toExponential(1)})`],
  };
}
/** Stresses at the element nodes from the strains, averaged over the elements around each node (area weighted). */
export function recoverStress(sp: Space, mat: Elastic, D: number[], u: Float64Array) {
  const n = sp.n, sxx = new Float64Array(n), syy = new Float64Array(n), sxy = new Float64Array(n), wt = new Float64Array(n);
  const npe = sp.npe, N = new Float64Array(npe), dN = new Float64Array(3 * npe), gx = new Float64Array(npe), gy = new Float64Array(npe);
  const pts: [number, number, number][] = npe === 3 ? [[1 / 3, 1 / 3, 1 / 3]] : [[1, 0, 0], [0, 1, 0], [0, 0, 1], [0.5, 0.5, 0], [0, 0.5, 0.5], [0.5, 0, 0.5]];
  for (let e = 0; e < sp.nel; e++) {
    const g = elGeom(sp, e), ids = sp.el.subarray(e * npe, (e + 1) * npe), A = Math.abs(g.A);
    pts.forEach((l, k) => {
      physGrad(sp.order, g, l, dN, N, gx, gy);
      let exx = 0, eyy = 0, gxy = 0; for (let i = 0; i < npe; i++) { const ux = u[2 * ids[i]], uy = u[2 * ids[i] + 1]; exx += gx[i] * ux; eyy += gy[i] * uy; gxy += gy[i] * ux + gx[i] * uy; }
      const a = D[0] * exx + D[1] * eyy, b = D[3] * exx + D[4] * eyy, c = D[8] * gxy;
      const targets = npe === 3 ? ids : [ids[k]];
      for (const id of targets) { sxx[id] += A * a; syy[id] += A * b; sxy[id] += A * c; wt[id] += A; }
    });
  }
  const vm = new Float64Array(n), s1 = new Float64Array(n), s2 = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    if (wt[i] > 0) { sxx[i] /= wt[i]; syy[i] /= wt[i]; sxy[i] /= wt[i]; }
    const a = sxx[i], b = syy[i], c = sxy[i], zz = mat.planeStrain ? mat.nu * (a + b) : 0;
    vm[i] = Math.sqrt(0.5 * ((a - b) ** 2 + (b - zz) ** 2 + (zz - a) ** 2) + 3 * c * c);
    const m = (a + b) / 2, r = Math.hypot((a - b) / 2, c); s1[i] = m + r; s2[i] = m - r;
  }
  // P2 midpoint values come out as averages of single evaluations; P1 values were spread from the element: both are smooth enough to plot
  return { sxx, syy, sxy, vm, s1, s2 };
}

// ---------------------------------------------------------------- probing, lines, contours, errors
export class Locator {
  sp: Space; g: number; x0: number; y0: number; w: number; h: number; cells: number[][];
  constructor(sp: Space) {
    this.sp = sp; let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (let i = 0; i < sp.n; i++) { x0 = Math.min(x0, sp.x[i]); x1 = Math.max(x1, sp.x[i]); y0 = Math.min(y0, sp.y[i]); y1 = Math.max(y1, sp.y[i]); }
    this.g = Math.max(1, Math.round(Math.sqrt(sp.nel / 4))); this.x0 = x0; this.y0 = y0; this.w = (x1 - x0) / this.g || 1; this.h = (y1 - y0) / this.g || 1; this.cells = Array.from({ length: this.g * this.g }, () => []);
    for (let e = 0; e < sp.nel; e++) {
      let ax = Infinity, bx = -Infinity, ay = Infinity, by = -Infinity;
      for (let k = 0; k < 3; k++) { const v = sp.el[e * sp.npe + k]; ax = Math.min(ax, sp.x[v]); bx = Math.max(bx, sp.x[v]); ay = Math.min(ay, sp.y[v]); by = Math.max(by, sp.y[v]); }
      const i0 = Math.floor((ax - x0) / this.w), i1 = Math.min(this.g - 1, Math.floor((bx - x0) / this.w)), j0 = Math.floor((ay - y0) / this.h), j1 = Math.min(this.g - 1, Math.floor((by - y0) / this.h));
      for (let j = Math.max(0, j0); j <= j1; j++) for (let i = Math.max(0, i0); i <= i1; i++) this.cells[j * this.g + i].push(e);
    }
  }
  /** Element and barycentric coordinates containing the point, or null when it is outside the domain. */
  find(px: number, py: number): { e: number; l: [number, number, number] } | null {
    const i = Math.floor((px - this.x0) / this.w), j = Math.floor((py - this.y0) / this.h); if (i < 0 || j < 0 || i >= this.g || j >= this.g) { if (!(i === this.g || j === this.g)) return null; }
    const sp = this.sp, cell = this.cells[Math.min(this.g - 1, Math.max(0, j)) * this.g + Math.min(this.g - 1, Math.max(0, i))] ?? [];
    for (const e of cell) {
      const a = sp.el[e * sp.npe], b = sp.el[e * sp.npe + 1], c = sp.el[e * sp.npe + 2];
      const d = (sp.x[b] - sp.x[a]) * (sp.y[c] - sp.y[a]) - (sp.x[c] - sp.x[a]) * (sp.y[b] - sp.y[a]);
      const l1 = ((px - sp.x[a]) * (sp.y[c] - sp.y[a]) - (sp.x[c] - sp.x[a]) * (py - sp.y[a])) / d, l2 = ((sp.x[b] - sp.x[a]) * (py - sp.y[a]) - (px - sp.x[a]) * (sp.y[b] - sp.y[a])) / d, l0 = 1 - l1 - l2;
      const tol = -1e-9; if (l0 >= tol && l1 >= tol && l2 >= tol) return { e, l: [l0, l1, l2] };
    }
    return null;
  }
  value(u: Float64Array, px: number, py: number): number {
    const f = this.find(px, py); if (!f) return NaN; const sp = this.sp, N = new Float64Array(sp.npe), dN = new Float64Array(3 * sp.npe); shape(sp.order, f.l[0], f.l[1], f.l[2], N, dN);
    let s = 0; for (let i = 0; i < sp.npe; i++) s += N[i] * u[sp.el[f.e * sp.npe + i]]; return s;
  }
}
export function sampleLine(loc: Locator, u: Float64Array, a: Pt, b: Pt, n = 200): { s: number[]; v: number[] } {
  const s: number[] = [], v: number[] = [], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  for (let i = 0; i <= n; i++) { const f = i / n, val = loc.value(u, a[0] + f * (b[0] - a[0]), a[1] + f * (b[1] - a[1])); if (Number.isFinite(val)) { s.push(f * len); v.push(val); } }
  return { s, v };
}
/** Linear sub-triangles for drawing: P1 elements as they are, P2 elements split in four. Returns node triples. */
export function drawTriangles(sp: Space): Int32Array {
  if (sp.order === 1) return sp.el;
  const out = new Int32Array(12 * sp.nel);
  for (let e = 0; e < sp.nel; e++) { const [a, b, c, ab, bc, ca] = Array.from(sp.el.subarray(6 * e, 6 * e + 6)); out.set([a, ab, ca, ab, b, bc, ca, bc, c, ab, bc, ca], 12 * e); }
  return out;
}
/** Contour segments (x1,y1,x2,y2 ...) of a nodal field at the given levels, on the linear drawing triangles. */
export function contours(sp: Space, u: Float64Array, levels: number[], X: Float64Array = sp.x, Y: Float64Array = sp.y): Map<number, number[]> {
  const tr = drawTriangles(sp), res = new Map<number, number[]>(); for (const l of levels) res.set(l, []);
  for (let t = 0; t < tr.length; t += 3) {
    const v = [tr[t], tr[t + 1], tr[t + 2]], z = v.map((i) => u[i]), lo = Math.min(...z), hi = Math.max(...z);
    for (const L of levels) {
      if (L < lo || L >= hi) continue; const pts: number[] = [];
      for (let e = 0; e < 3; e++) { const i = v[e], j = v[(e + 1) % 3], zi = u[i], zj = u[j]; if ((zi < L) !== (zj < L)) { const f = (L - zi) / (zj - zi); pts.push(X[i] + f * (X[j] - X[i]), Y[i] + f * (Y[j] - Y[i])); } }
      if (pts.length === 4) res.get(L)!.push(...pts);
    }
  }
  return res;
}
/** Error norms against a known solution: L2 of the error and H1 seminorm (energy-like). */
export function errorNorms(sp: Space, u: Float64Array, exact: XY, grad: (x: number, y: number) => [number, number]) {
  let e2 = 0, g2 = 0; const N = new Float64Array(sp.npe), dN = new Float64Array(3 * sp.npe), gx = new Float64Array(sp.npe), gy = new Float64Array(sp.npe);
  for (let e = 0; e < sp.nel; e++) {
    const g = elGeom(sp, e), ids = sp.el.subarray(e * sp.npe, (e + 1) * sp.npe), A = Math.abs(g.A);
    for (let q = 0; q < 6; q++) {
      const l = QP[q], px = l[0] * sp.x[ids[0]] + l[1] * sp.x[ids[1]] + l[2] * sp.x[ids[2]], py = l[0] * sp.y[ids[0]] + l[1] * sp.y[ids[1]] + l[2] * sp.y[ids[2]];
      physGrad(sp.order, g, l, dN, N, gx, gy); let uh = 0, dx = 0, dy = 0; for (let i = 0; i < sp.npe; i++) { uh += N[i] * u[ids[i]]; dx += gx[i] * u[ids[i]]; dy += gy[i] * u[ids[i]]; }
      const ge = grad(px, py); e2 += QW[q] * A * (uh - exact(px, py)) ** 2; g2 += QW[q] * A * ((dx - ge[0]) ** 2 + (dy - ge[1]) ** 2);
    }
  }
  return { l2: Math.sqrt(e2), h1: Math.sqrt(g2) };
}

export interface ConvPoint { n: number; h: number; dofs: number; l2: number; h1: number }
/** Convergence study on the unit square with u = sin(pi x) sin(pi y): the error against the mesh size for P1 and P2. */
export function convergenceStudy(order: 1 | 2, ns: number[]): ConvPoint[] {
  const pi = Math.PI, ex: XY = (x, y) => Math.sin(pi * x) * Math.sin(pi * y), gr = (x: number, y: number): [number, number] => [pi * Math.cos(pi * x) * Math.sin(pi * y), pi * Math.sin(pi * x) * Math.cos(pi * y)];
  const out: ConvPoint[] = [];
  for (const n of ns) {
    const m = buildMesh(SHAPES.square.make(), { n, grade: 0 }); if (typeof m === 'string') continue;
    const sp = makeSpace(m, order), co: ScalarCoef = { k: () => 1, c: () => 0, f: (x, y) => 2 * pi * pi * ex(x, y) };
    const s = solvePoisson(sp, co, [0, 1, 2, 3].map(() => ({ kind: 'dirichlet', g: () => 0 } as ScalarBC)));
    const e = errorNorms(sp, s.u!, ex, gr); out.push({ n, h: m.stats.hMax, dofs: sp.n, l2: e.l2, h1: e.h1 });
  }
  return out;
}
export const slope = (xs: number[], ys: number[]) => { const n = xs.length; if (n < 2) return NaN; const lx = xs.map(Math.log), ly = ys.map(Math.log), mx = lx.reduce((a, b) => a + b, 0) / n, my = ly.reduce((a, b) => a + b, 0) / n; let sxy = 0, sxx = 0; for (let i = 0; i < n; i++) { sxy += (lx[i] - mx) * (ly[i] - my); sxx += (lx[i] - mx) ** 2; } return sxy / sxx; };

// ---------------------------------------------------------------- export
export function toCsv(sp: Space, fields: Field[]): string {
  const rows = [['x', 'y', ...fields.map((f) => f.name)].join(',')];
  for (let i = 0; i < sp.n; i++) rows.push([sp.x[i], sp.y[i], ...fields.map((f) => f.values[i])].map((v) => (typeof v === 'number' ? +v.toPrecision(10) : v)).join(','));
  return rows.join('\n') + '\n';
}
/** Legacy ASCII VTK (ParaView, VisIt): points, triangles (type 5) or quadratic triangles (type 22), and point data. */
export function toVtk(sp: Space, fields: Field[], disp?: Float64Array): string {
  const L = ['# vtk DataFile Version 3.0', 'fibub FEM solver', 'ASCII', 'DATASET UNSTRUCTURED_GRID', `POINTS ${sp.n} double`];
  for (let i = 0; i < sp.n; i++) L.push(`${sp.x[i]} ${sp.y[i]} 0`);
  L.push(`CELLS ${sp.nel} ${sp.nel * (sp.npe + 1)}`);
  for (let e = 0; e < sp.nel; e++) L.push([sp.npe, ...Array.from(sp.el.subarray(e * sp.npe, (e + 1) * sp.npe))].join(' '));
  L.push(`CELL_TYPES ${sp.nel}`); for (let e = 0; e < sp.nel; e++) L.push(sp.order === 1 ? '5' : '22');
  L.push(`POINT_DATA ${sp.n}`);
  for (const f of fields) { L.push(`SCALARS ${f.name} double 1`, 'LOOKUP_TABLE default'); for (let i = 0; i < sp.n; i++) L.push(String(f.values[i])); }
  if (disp) { L.push('VECTORS displacement double'); for (let i = 0; i < sp.n; i++) L.push(`${disp[2 * i]} ${disp[2 * i + 1]} 0`); }
  return L.join('\n') + '\n';
}

// ---------------------------------------------------------------- one job from the page (runs in the worker or in Node)
export interface BcSpec { kind: string; a: string; b: string }
export interface Job {
  geometry: Geometry; n: number; grade: number; order: 1 | 2; problem: 'poisson' | 'transient' | 'eigen' | 'elastic';
  k: string; c: string; f: string; rho: string; u0: string; tEnd: number; steps: number; theta: number; nev: number;
  bc: BcSpec[]; E: number; nu: number; t: number; planeStrain: boolean; bx: string; by: string;
}
export interface JobResult { mesh: Mesh; sol: Solution }
export function runJob(job: Job): JobResult | string {
  const mesh = buildMesh(job.geometry, { n: job.n, grade: job.grade }); if (typeof mesh === 'string') return mesh;
  const sp = makeSpace(mesh, job.order);
  const cx = (s: string, what: string): XY | string => compileXY(s.trim() === '' ? '0' : s, what);
  const bad = (...xs: (XY | string)[]) => xs.find((x) => typeof x === 'string') as string | undefined;
  const nGroups = mesh.groupNames.length, spec = (g: number): BcSpec => job.bc[g] ?? { kind: job.problem === 'elastic' ? 'free' : 'neumann', a: '0', b: '0' };
  if (job.problem === 'elastic') {
    if (!(job.E > 0)) return 'Young\'s modulus E must be above 0.'; if (!(job.nu > -1 && job.nu < (job.planeStrain ? 0.5 : 0.5001))) return 'Poisson ratio must be between 0 and 0.5 (below 0.5 for plane strain).'; if (!(job.t > 0)) return 'Thickness must be above 0.';
    const bx = cx(job.bx, 'body force x'), by = cx(job.by, 'body force y'); let e = bad(bx, by); if (e) return e;
    const bcs: ElasticBC[] = [];
    for (let g = 0; g < nGroups; g++) {
      const s = spec(g), a = cx(s.a, 'edge value'), b = cx(s.b, 'edge value'); e = bad(a, b); if (e) return e; const A = a as XY, B = b as XY;
      bcs.push(s.kind === 'fixed' ? { kind: 'fixed' } : s.kind === 'rollerx' ? { kind: 'rollerx' } : s.kind === 'rollery' ? { kind: 'rollery' } : s.kind === 'disp' ? { kind: 'disp', ux: A, uy: B } : s.kind === 'traction' ? { kind: 'traction', tx: A, ty: B } : s.kind === 'pressure' ? { kind: 'pressure', p: A } : { kind: 'free' });
    }
    if (!bcs.some((b) => b.kind === 'fixed' || b.kind === 'disp') && !(bcs.some((b) => b.kind === 'rollerx') && bcs.some((b) => b.kind === 'rollery'))) return 'The part is not held: set at least one edge to "Fixed", or use a "Roller x" and a "Roller y" edge, otherwise it can float away.';
    const sol = solveElastic(sp, { E: job.E, nu: job.nu, t: job.t, planeStrain: job.planeStrain, bx: bx as XY, by: by as XY }, bcs);
    if (!sol.fields.length) return 'The part is not held: set at least one edge to "Fixed".';
    return { mesh, sol };
  }
  const k = cx(job.k || '1', 'conductivity k'), c = cx(job.c, 'reaction term c'), f = cx(job.f, 'source f'), rho = cx(job.rho || '1', 'density-heat-capacity'); let e = bad(k, c, f, rho); if (e) return e;
  const co: ScalarCoef = { k: k as XY, c: c as XY, f: f as XY, rho: rho as XY };
  const bcs: ScalarBC[] = [];
  for (let g = 0; g < nGroups; g++) {
    const s = spec(g), a = cx(s.a, 'edge value'), b = cx(s.b, 'edge value'); e = bad(a, b); if (e) return e; const A = a as XY, B = b as XY;
    bcs.push(s.kind === 'dirichlet' ? { kind: 'dirichlet', g: A } : s.kind === 'robin' ? { kind: 'robin', alpha: A, g: (x, y, t) => A(x, y, t) * B(x, y, t) } : { kind: 'neumann', g: A });
  }
  if (job.problem === 'poisson') return { mesh, sol: solvePoisson(sp, co, bcs) };
  if (job.problem === 'eigen') {
    if (!(job.nev >= 1)) return 'Ask for at least one mode.';
    const sol = solveEigen(sp, co, bcs, Math.min(12, Math.round(job.nev))); return { mesh, sol };
  }
  const u0 = cx(job.u0, 'starting temperature'); e = bad(u0); if (e) return e;
  if (!(job.tEnd > 0) || !(job.steps >= 1) || job.steps > 5000) return 'Choose an end time above 0 and between 1 and 5000 time steps.';
  if (!(job.theta >= 0 && job.theta <= 1)) return 'Theta must be between 0 and 1.';
  if (job.theta < 0.5) return 'Theta below 0.5 can blow up (explicit-type steps are only stable for tiny time steps). Use 0.5 (Crank-Nicolson) or 1 (implicit Euler).';
  return { mesh, sol: solveTransient(sp, co, bcs, u0 as XY, job.tEnd, Math.round(job.steps), job.theta) };
}
