// #T1331 4D viewer: regular polytopes in four dimensions, rotations in the six coordinate planes,
// perspective / orthographic shadows and hyperplane slices. Pure maths, no DOM.

export type V4 = [number, number, number, number];
export type Polytope = {
  id: string; name: string; schlafli: string;
  verts: V4[]; edges: [number, number][]; faces: number[][]; cells: number;
  edgeLength: number;
};

export const PHI = (1 + Math.sqrt(5)) / 2;
const dist2 = (a: V4, b: V4) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2 + (a[3] - b[3]) ** 2;

function uniq(vs: V4[]): V4[] {
  const out: V4[] = [];
  for (const v of vs) if (!out.some((o) => dist2(o, v) < 1e-9)) out.push(v);
  return out;
}
function signs(base: number[]): V4[] {
  const out: V4[] = [];
  for (let m = 0; m < 16; m++) out.push(base.map((x, i) => (m >> i) & 1 ? -x : x) as V4);
  return uniq(out);
}
function perms(base: number[]): V4[] {
  const out: V4[] = [];
  const rec = (a: number[], k: number) => {
    if (k === 4) { out.push(a.slice() as V4); return; }
    for (let i = k; i < 4; i++) { [a[k], a[i]] = [a[i], a[k]]; rec(a, k + 1); [a[k], a[i]] = [a[i], a[k]]; }
  };
  rec(base.slice(), 0);
  return uniq(out);
}
function parity(p: number[]): number { // parity of the permutation p of 0..3
  let s = 0; for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) if (p[i] > p[j]) s++;
  return s & 1;
}

/** Edges: all vertex pairs at the minimum distance. */
export function minEdges(verts: V4[]): { edges: [number, number][]; len: number } {
  let m = Infinity;
  for (let i = 0; i < verts.length; i++) for (let j = i + 1; j < verts.length; j++) m = Math.min(m, dist2(verts[i], verts[j]));
  const edges: [number, number][] = [];
  for (let i = 0; i < verts.length; i++) for (let j = i + 1; j < verts.length; j++) if (Math.abs(dist2(verts[i], verts[j]) - m) < 1e-6 * Math.max(1, m)) edges.push([i, j]);
  return { edges, len: Math.sqrt(m) };
}

/** Triangular faces: three mutually adjacent vertices. */
function triangles(n: number, edges: [number, number][]): number[][] {
  const adj: Set<number>[] = Array.from({ length: n }, () => new Set());
  for (const [a, b] of edges) { adj[a].add(b); adj[b].add(a); }
  const out: number[][] = [];
  for (const [a, b] of edges) for (const c of adj[a]) if (c > b && adj[b].has(c)) out.push([a, b, c]);
  return out;
}
/** Square faces (tesseract only): a, b, c, d with d = b + c - a and the edges at a at right angles. */
function squares(verts: V4[], edges: [number, number][]): number[][] {
  const n = verts.length, adj: number[][] = Array.from({ length: n }, () => []);
  for (const [a, b] of edges) { adj[a].push(b); adj[b].push(a); }
  const key = (v: V4) => v.map((x) => Math.round(x * 1e6)).join(',');
  const idx = new Map(verts.map((v, i) => [key(v), i]));
  const out: number[][] = [];
  for (let a = 0; a < n; a++) for (const b of adj[a]) for (const c of adj[a]) if (b < c) {
    const d = idx.get(key([0, 1, 2, 3].map((k) => verts[b][k] + verts[c][k] - verts[a][k]) as V4));
    if (d !== undefined && a < d && a < b && a < c) out.push([a, b, d, c]);
  }
  return out;
}

function build(id: string, name: string, schlafli: string, verts: V4[], cells: number, squareFaces = false): Polytope {
  const { edges, len } = minEdges(verts);
  const faces = squareFaces ? squares(verts, edges) : triangles(verts.length, edges);
  return { id, name, schlafli, verts, edges, faces, cells, edgeLength: len };
}

export function tesseract(): Polytope { return build('tesseract', 'Tesseract (8-cell)', '{4,3,3}', signs([1, 1, 1, 1]), 8, true); }
export function cell16(): Polytope { return build('cell16', '16-cell', '{3,3,4}', [...perms([1, 0, 0, 0]), ...perms([-1, 0, 0, 0])], 16); }
export function cell24(): Polytope { return build('cell24', '24-cell', '{3,4,3}', uniq(perms([1, 1, 0, 0]).flatMap((v) => signs(v))), 24); }
export function cell600(): Polytope {
  const vs: V4[] = [];
  for (const v of perms([2, 0, 0, 0])) vs.push(v); for (const v of perms([-2, 0, 0, 0])) vs.push(v);
  vs.push(...signs([1, 1, 1, 1]));
  // even permutations of (phi, 1, 1/phi, 0) with all signs
  const base = [PHI, 1, 1 / PHI, 0];
  const ps: number[][] = [];
  const rec = (a: number[], k: number) => { if (k === 4) { ps.push(a.slice()); return; } for (let i = k; i < 4; i++) { [a[k], a[i]] = [a[i], a[k]]; rec(a, k + 1); [a[k], a[i]] = [a[i], a[k]]; } };
  rec([0, 1, 2, 3], 0);
  for (const p of ps) if (parity(p) === 0) vs.push(...signs(p.map((i) => base[i])));
  return build('cell600', '600-cell', '{3,3,5}', uniq(vs), 600);
}
export function cell5(): Polytope {
  const s = Math.sqrt(5);
  const vs: V4[] = [[1, 1, 1, -1 / s], [1, -1, -1, -1 / s], [-1, 1, -1, -1 / s], [-1, -1, 1, -1 / s], [0, 0, 0, 4 / s]];
  return build('cell5', '5-cell (simplex)', '{3,3,3}', vs, 5);
}

export type Counts = { v: number; e: number; f: number; c: number; euler: number };
export const counts = (p: Polytope): Counts => ({ v: p.verts.length, e: p.edges.length, f: p.faces.length, c: p.cells, euler: p.verts.length - p.edges.length + p.faces.length - p.cells });

/** Normalise a polytope so the farthest vertex is at distance 1 from the centre. */
export function normalise(p: Polytope): Polytope {
  const m = Math.sqrt(Math.max(...p.verts.map((v) => dist2(v, [0, 0, 0, 0]))));
  return { ...p, verts: p.verts.map((v) => v.map((x) => x / m) as V4), edgeLength: p.edgeLength / m };
}

// ---------- rotation ----------
export const PLANES = ['XY', 'XZ', 'XW', 'YZ', 'YW', 'ZW'] as const;
const AXES: [number, number][] = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]];

/** Rotate v by angle a (radians) in the coordinate plane k (index into PLANES). */
export function rotatePlane(v: V4, k: number, a: number): V4 {
  const [i, j] = AXES[k], c = Math.cos(a), s = Math.sin(a), o = v.slice() as V4;
  o[i] = c * v[i] - s * v[j]; o[j] = s * v[i] + c * v[j];
  return o;
}
/** Apply the six rotations in the fixed order XY, XZ, XW, YZ, YW, ZW (4D rotations do not commute). */
export function rotate(v: V4, ang: number[]): V4 {
  let o = v; for (let k = 0; k < 6; k++) if (ang[k]) o = rotatePlane(o, k, ang[k]); return o;
}

// ---------- projection ----------
/** Perspective projection from the point (0,0,0,d) onto w = 0; returns null if the point is at or beyond the eye. */
export function project4(v: V4, d: number): [number, number, number] | null {
  const k = d - v[3]; if (k <= 1e-6) return null; const s = d / k; return [v[0] * s, v[1] * s, v[2] * s];
}
/** Perspective of a 3D point from distance d along z (to the screen). Returns x, y, scale or null behind the eye. */
export function project3(p: [number, number, number], d: number): [number, number, number] | null {
  const k = d - p[2]; if (k <= 1e-6) return null; const s = d / k; return [p[0] * s, p[1] * s, s];
}
/** 3D view rotation: yaw about y then pitch about x. */
export function view3(p: [number, number, number], yaw: number, pitch: number): [number, number, number] {
  const cy = Math.cos(yaw), sy = Math.sin(yaw), cx = Math.cos(pitch), sx = Math.sin(pitch);
  const x1 = cy * p[0] + sy * p[2], z1 = -sy * p[0] + cy * p[2];
  return [x1, cx * p[1] - sx * z1, sx * p[1] + cx * z1];
}

// ---------- slice ----------
export type Slice = { pts: [number, number, number][]; segs: [number, number][] };
/** Cross-section of a polytope (already rotated) by the hyperplane w = c: points where edges cross it, joined along the 2-faces. */
export function sliceW(p: Polytope, rv: V4[], c: number): Slice {
  const pts: [number, number, number][] = [], at = new Map<number, number>();
  p.edges.forEach(([a, b], ei) => {
    const wa = rv[a][3] - c, wb = rv[b][3] - c;
    if ((wa > 0 && wb > 0) || (wa < 0 && wb < 0)) return;
    if (wa === 0 && wb === 0) return;
    const t = wa === wb ? 0 : wa / (wa - wb);
    at.set(ei, pts.length);
    pts.push([0, 1, 2].map((k) => rv[a][k] + t * (rv[b][k] - rv[a][k])) as [number, number, number]);
  });
  const edgeOf = new Map<string, number>();
  p.edges.forEach(([a, b], ei) => edgeOf.set(a < b ? `${a},${b}` : `${b},${a}`, ei));
  const segs: [number, number][] = [];
  for (const f of p.faces) {
    const hit: number[] = [];
    for (let i = 0; i < f.length; i++) {
      const a = f[i], b = f[(i + 1) % f.length];
      const ei = edgeOf.get(a < b ? `${a},${b}` : `${b},${a}`);
      if (ei !== undefined && at.has(ei)) hit.push(at.get(ei)!);
    }
    if (hit.length === 2) segs.push([hit[0], hit[1]]);
  }
  return { pts, segs };
}

// ---------- surfaces in 4D ----------
/** Clifford torus: (cos u, sin u, cos v, sin v)/sqrt2 lies on the unit 3-sphere; flat, area 2 pi^2. */
export function clifford(u: number, v: number): V4 { const s = Math.SQRT1_2; return [s * Math.cos(u), s * Math.sin(u), s * Math.cos(v), s * Math.sin(v)]; }
/** Klein bottle in R^4 (no self-intersection): the circle of radius r twists half a turn in the zw-plane as u goes round. */
export function klein4(u: number, v: number, R = 1, r = 0.4): V4 {
  return [(R + r * Math.cos(v)) * Math.cos(u), (R + r * Math.cos(v)) * Math.sin(u), r * Math.sin(v) * Math.cos(u / 2), r * Math.sin(v) * Math.sin(u / 2)];
}
/** Mesh of a parametric surface as grids of points: nu lines by nv points, plus nv lines by nu points. */
export function surfaceLines(f: (u: number, v: number) => V4, nu: number, nv: number, closedU = true, closedV = true, su = 2 * Math.PI, sv = 2 * Math.PI): V4[][] {
  const out: V4[][] = [];
  for (let i = 0; i < nu; i++) { const u = (i / nu) * su, l: V4[] = []; for (let j = 0; j <= 96; j++) l.push(f(u, (j / 96) * sv)); out.push(l); }
  for (let j = 0; j < nv; j++) { const v = (j / nv) * sv, l: V4[] = []; for (let i = 0; i <= 160; i++) l.push(f((i / 160) * su, v)); out.push(l); }
  void closedU; void closedV; return out;
}
/** Does the surface sample set stay away from itself? Smallest distance between points far apart in parameter space (self-intersection test). */
export function minSelfDistance(f: (u: number, v: number) => V4, n = 40): number {
  const pts: { p: V4; u: number; v: number }[] = [];
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) pts.push({ p: f((i / n) * 2 * Math.PI, (j / n) * 2 * Math.PI), u: (i / n) * 2 * Math.PI, v: (j / n) * 2 * Math.PI });
  let m = Infinity;
  const far = (a: number, b: number, per: number) => { const d = Math.abs(a - b); return Math.min(d, per - d) > 1.4; };
  for (let a = 0; a < pts.length; a++) for (let b = a + 1; b < pts.length; b++) {
    const A = pts[a], B = pts[b];
    // the Klein bottle identifies (u, v) with (u + 2 pi, -v); compare only points far apart in the plain square
    if (far(A.u, B.u, 2 * Math.PI) || far(A.v, B.v, 2 * Math.PI)) m = Math.min(m, Math.sqrt(dist2(A.p, B.p)));
  }
  return m;
}
