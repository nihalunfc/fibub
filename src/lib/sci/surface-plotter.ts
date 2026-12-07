// Maths for the 3D surfaces tool: meshes for parametric surfaces, graphs z = f(x, y), implicit surfaces
// F(x, y, z) = 0 (marching tetrahedra) and space curves (tubes), plus area, volume, topology checks,
// Gaussian curvature, colour ramps and OBJ / STL writers. Plain TypeScript, no DOM.
import { parse, variables, compile, ExprError } from './expr.ts';
import { constant } from './grapher.ts';

export type Mesh = {
  pos: Float64Array;   // x, y, z per vertex
  tri: Uint32Array;    // three vertex indices per triangle
  hide: Uint8Array;    // bit k set: edge k (vertex k to k+1) is a grid diagonal, not drawn in the wireframe
  /** For grid meshes: the (u, v) of each vertex. */
  uv?: Float64Array;
};
export type Mode = 'param' | 'implicit' | 'curve' | 'graph';
export type Vec = [number, number, number];

const fin = Number.isFinite;

// ---------- reading typed formulas ----------
type Reader = { params: string[]; make: (p: Record<string, number>) => (a: number, b?: number, c?: number) => number };
/** Read one formula in the named variables; any other single letter becomes a slider parameter. */
export function readFormula(src: string, own: string[], forbidden: string[] = []): Reader {
  const n = parse(src);
  const names: string[] = [];
  for (const v of variables(n)) {
    if (own.includes(v) || v === 'e') continue;
    if (forbidden.includes(v)) throw new ExprError(`Use ${own.join(' and ')} in this formula, not ${v}`, 0);
    if (v.length > 1) throw new ExprError(`"${v}" is not a name this tool knows. Write functions with brackets, like sin(u), and put * or a space between letters`, 0);
    if (!names.includes(v)) names.push(v);
  }
  if (names.length > 5) throw new ExprError('Use at most 5 slider letters (such as a, b, c, k)', 0);
  const all = [...own, 'e', ...names], g = compile(n, all);
  return {
    params: names,
    make: (p) => {
      const v = new Float64Array(all.length); v[own.length] = Math.E;
      names.forEach((k, i) => (v[own.length + 1 + i] = p[k] ?? 1));
      const m = own.length;
      return (a, b, c) => { v[0] = a; if (m > 1) v[1] = b!; if (m > 2) v[2] = c!; return g(v); };
    },
  };
}
const readRange = (s: string, what: string): number => {
  const v = constant(s);
  if (!fin(v)) throw new ExprError(`${what} must be a number, like -2 or 2pi`, 0);
  return v;
};

// ---------- meshes ----------
export type Surf = (u: number, v: number, out: Float64Array) => void;

/** A (nu+1) by (nv+1) grid of a parametric surface. Triangles with a non-finite corner are dropped. */
export function paramMesh(S: Surf, u0: number, u1: number, v0: number, v1: number, nu: number, nv: number): { mesh: Mesh; bad: number } {
  const W = nu + 1, N = W * (nv + 1), pos = new Float64Array(N * 3), uv = new Float64Array(N * 2), o = new Float64Array(3), ok = new Uint8Array(N);
  let bad = 0;
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const k = j * W + i, u = u0 + ((u1 - u0) * i) / nu, v = v0 + ((v1 - v0) * j) / nv;
    S(u, v, o);
    uv[2 * k] = u; uv[2 * k + 1] = v;
    if (fin(o[0]) && fin(o[1]) && fin(o[2])) { pos[3 * k] = o[0]; pos[3 * k + 1] = o[1]; pos[3 * k + 2] = o[2]; ok[k] = 1; } else bad++;
  }
  const tri: number[] = [], hide: number[] = [];
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
    const a = j * W + i, b = a + 1, c = a + W + 1, d = a + W;
    if (ok[a] && ok[b] && ok[c]) { tri.push(a, b, c); hide.push(4); }
    if (ok[a] && ok[c] && ok[d]) { tri.push(a, c, d); hide.push(1); }
  }
  return { mesh: { pos, tri: Uint32Array.from(tri), hide: Uint8Array.from(hide), uv }, bad };
}

/** Marching tetrahedra on a regular grid: F < 0 is inside. Triangles face from inside to outside. */
export function marchTets(F: (x: number, y: number, z: number) => number, box: number[], n: number): { mesh: Mesh; bad: number; sign: boolean } {
  const [x0, x1, y0, y1, z0, z1] = box;
  const lx = x1 - x0, ly = y1 - y0, lz = z1 - z0, h = Math.max(lx, ly, lz) / n;
  const nx = Math.max(1, Math.round(lx / h)), ny = Math.max(1, Math.round(ly / h)), nz = Math.max(1, Math.round(lz / h));
  const X = nx + 1, Y = ny + 1, Z = nz + 1, f = new Float64Array(X * Y * Z);
  let bad = 0, neg = 0, pos0 = 0;
  const px = (i: number) => x0 + (lx * i) / nx, py = (j: number) => y0 + (ly * j) / ny, pz = (k: number) => z0 + (lz * k) / nz;
  for (let k = 0; k < Z; k++) for (let j = 0; j < Y; j++) for (let i = 0; i < X; i++) {
    const v = F(px(i), py(j), pz(k)), id = i + X * (j + Y * k);
    f[id] = v; if (!fin(v)) bad++; else if (v < 0) neg++; else pos0++;
  }
  const sign = neg > 0 && pos0 > 0;
  const P: number[] = [], T: number[] = [], cache = new Map<number, number>(), total = X * Y * Z;
  const coord = (id: number): Vec => { const i = id % X, r = (id - i) / X, j = r % Y, k = (r - j) / Y; return [px(i), py(j), pz(k)]; };
  const edge = (a: number, b: number) => {
    if (a > b) { const t = a; a = b; b = t; }
    const key = a * total + b, hit = cache.get(key);
    if (hit !== undefined) return hit;
    const A = coord(a), B = coord(b), t = f[a] / (f[a] - f[b]);
    const idx = P.length / 3;
    P.push(A[0] + t * (B[0] - A[0]), A[1] + t * (B[1] - A[1]), A[2] + t * (B[2] - A[2]));
    cache.set(key, idx); return idx;
  };
  const tets = [[0, 1, 3, 7], [0, 1, 5, 7], [0, 2, 3, 7], [0, 2, 6, 7], [0, 4, 5, 7], [0, 4, 6, 7]];
  const addTri = (a: number, b: number, c: number, ins: number[], outs: number[]) => {
    // face from inside towards outside
    const cen = (ids: number[]) => { const s: Vec = [0, 0, 0]; for (const id of ids) { const q = coord(id); s[0] += q[0]; s[1] += q[1]; s[2] += q[2]; } return s.map((v) => v / ids.length); };
    const ci = cen(ins), co = cen(outs), d = [co[0] - ci[0], co[1] - ci[1], co[2] - ci[2]];
    const ax = P[3 * b] - P[3 * a], ay = P[3 * b + 1] - P[3 * a + 1], az = P[3 * b + 2] - P[3 * a + 2];
    const bx = P[3 * c] - P[3 * a], by = P[3 * c + 1] - P[3 * a + 1], bz = P[3 * c + 2] - P[3 * a + 2];
    const nxv = ay * bz - az * by, nyv = az * bx - ax * bz, nzv = ax * by - ay * bx;
    if (nxv * d[0] + nyv * d[1] + nzv * d[2] >= 0) T.push(a, b, c); else T.push(a, c, b);
  };
  const c8 = [0, 0, 0, 0, 0, 0, 0, 0];
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const b0 = i + X * (j + Y * k);
    c8[0] = b0; c8[1] = b0 + 1; c8[2] = b0 + X; c8[3] = b0 + X + 1;
    c8[4] = b0 + X * Y; c8[5] = b0 + X * Y + 1; c8[6] = b0 + X * Y + X; c8[7] = b0 + X * Y + X + 1;
    let mn = Infinity, mx = -Infinity, ugly = false;
    for (let q = 0; q < 8; q++) { const v = f[c8[q]]; if (!fin(v)) { ugly = true; break; } if (v < mn) mn = v; if (v > mx) mx = v; }
    if (ugly || mn >= 0 || mx < 0) continue;
    for (const t of tets) {
      const ids = t.map((q) => c8[q]), ins = ids.filter((id) => f[id] < 0), outs = ids.filter((id) => f[id] >= 0);
      if (ins.length === 0 || outs.length === 0) continue;
      if (ins.length === 1) addTri(edge(ins[0], outs[0]), edge(ins[0], outs[1]), edge(ins[0], outs[2]), ins, outs);
      else if (outs.length === 1) addTri(edge(outs[0], ins[0]), edge(outs[0], ins[1]), edge(outs[0], ins[2]), ins, outs);
      else {
        const q0 = edge(ins[0], outs[0]), q1 = edge(ins[0], outs[1]), q2 = edge(ins[1], outs[1]), q3 = edge(ins[1], outs[0]);
        addTri(q0, q1, q2, ins, outs); addTri(q0, q2, q3, ins, outs);
      }
    }
  }
  return { mesh: { pos: Float64Array.from(P), tri: Uint32Array.from(T), hide: new Uint8Array(T.length / 3) }, bad, sign };
}

/** A tube of radius r around a polyline (flat array x, y, z, ...), using a twist-free frame. Non-finite points break the tube. */
export function tubeMesh(pts: ArrayLike<number>, r: number, sides = 10): Mesh {
  const n = pts.length / 3, pos: number[] = [], tri: number[] = [], hide: number[] = [];
  let prevN: Vec | null = null, ring0 = -1, prevRing = -1;
  const at = (i: number): Vec => [pts[3 * i], pts[3 * i + 1], pts[3 * i + 2]];
  const good = (i: number) => i >= 0 && i < n && fin(pts[3 * i]) && fin(pts[3 * i + 1]) && fin(pts[3 * i + 2]);
  const norm = (a: Vec): Vec => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const cross = (a: Vec, b: Vec): Vec => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  for (let i = 0; i < n; i++) {
    if (!good(i)) { prevN = null; prevRing = -1; continue; }
    const a = good(i - 1) ? at(i - 1) : at(i), b = good(i + 1) ? at(i + 1) : at(i), p = at(i);
    let T = norm([b[0] - a[0], b[1] - a[1], b[2] - a[2]]);
    if (!fin(T[0]) || (T[0] === 0 && T[1] === 0 && T[2] === 0)) { prevN = null; prevRing = -1; continue; }
    let N: Vec;
    if (prevN) { const d = prevN[0] * T[0] + prevN[1] * T[1] + prevN[2] * T[2]; N = norm([prevN[0] - d * T[0], prevN[1] - d * T[1], prevN[2] - d * T[2]]); }
    else { const h: Vec = Math.abs(T[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0]; N = norm(cross(T, h)); }
    const B = cross(T, N); prevN = N;
    const base = pos.length / 3;
    for (let s = 0; s < sides; s++) {
      const c = Math.cos((2 * Math.PI * s) / sides) * r, d = Math.sin((2 * Math.PI * s) / sides) * r;
      pos.push(p[0] + c * N[0] + d * B[0], p[1] + c * N[1] + d * B[1], p[2] + c * N[2] + d * B[2]);
    }
    if (prevRing >= 0) for (let s = 0; s < sides; s++) {
      const s2 = (s + 1) % sides, a0 = prevRing + s, a1 = prevRing + s2, b0 = base + s, b1 = base + s2;
      tri.push(a0, a1, b1); hide.push(4); tri.push(a0, b1, b0); hide.push(1);
    }
    if (ring0 < 0) ring0 = base;
    prevRing = base;
  }
  return { pos: Float64Array.from(pos), tri: Uint32Array.from(tri), hide: Uint8Array.from(hide) };
}

// ---------- measuring ----------
export function bounds(pos: ArrayLike<number>): { min: Vec; max: Vec } {
  const min: Vec = [Infinity, Infinity, Infinity], max: Vec = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < pos.length; i += 3) for (let c = 0; c < 3; c++) { const v = pos[i + c]; if (v < min[c]) min[c] = v; if (v > max[c]) max[c] = v; }
  return { min, max };
}
/** Surface area: the sum of the triangle areas. */
export function meshArea(m: Mesh): number {
  const p = m.pos, t = m.tri; let s = 0;
  for (let i = 0; i < t.length; i += 3) {
    const a = 3 * t[i], b = 3 * t[i + 1], c = 3 * t[i + 2];
    const ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2], vx = p[c] - p[a], vy = p[c + 1] - p[a + 1], vz = p[c + 2] - p[a + 2];
    s += 0.5 * Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx);
  }
  return s;
}
/** Signed volume by the divergence theorem (meaningful for a closed, consistently oriented mesh). */
export function meshVolume(m: Mesh): number {
  const p = m.pos, t = m.tri; let s = 0;
  for (let i = 0; i < t.length; i += 3) {
    const a = 3 * t[i], b = 3 * t[i + 1], c = 3 * t[i + 2];
    s += (p[a] * (p[b + 1] * p[c + 2] - p[b + 2] * p[c + 1]) - p[a + 1] * (p[b] * p[c + 2] - p[b + 2] * p[c]) + p[a + 2] * (p[b] * p[c + 1] - p[b + 1] * p[c])) / 6;
  }
  return s;
}
export type Topology = { vertices: number; edges: number; faces: number; boundaryEdges: number; badEdges: number; flipped: number; closed: boolean; orientable: boolean; euler: number };
/** Weld equal points, then count edges: open edges, edges shared by three or more triangles, and edges where the two neighbours disagree about which side is out. */
export function topology(m: Mesh): Topology {
  const p = m.pos, bb = bounds(p), diag = Math.hypot(bb.max[0] - bb.min[0], bb.max[1] - bb.min[1], bb.max[2] - bb.min[2]) || 1, q = diag * 1e-7;
  const ids = new Map<string, number>(), map = new Int32Array(p.length / 3);
  for (let i = 0; i < map.length; i++) {
    const key = Math.round(p[3 * i] / q) + ',' + Math.round(p[3 * i + 1] / q) + ',' + Math.round(p[3 * i + 2] / q);
    let id = ids.get(key); if (id === undefined) { id = ids.size; ids.set(key, id); } map[i] = id;
  }
  const N = ids.size, edges = new Map<number, [number, number]>();
  let faces = 0; const used = new Set<number>();
  for (let i = 0; i < m.tri.length; i += 3) {
    const a = map[m.tri[i]], b = map[m.tri[i + 1]], c = map[m.tri[i + 2]];
    if (a === b || b === c || a === c) continue;
    faces++; used.add(a); used.add(b); used.add(c);
    for (const [s, e] of [[a, b], [b, c], [c, a]]) {
      const lo = Math.min(s, e), hi = Math.max(s, e), key = lo * N + hi, d = s < e ? 1 : -1, cur = edges.get(key);
      if (cur) { cur[0]++; cur[1] += d; } else edges.set(key, [1, d]);
    }
  }
  let boundaryEdges = 0, badEdges = 0, flipped = 0;
  for (const [cnt, d] of edges.values()) { if (cnt === 1) boundaryEdges++; else if (cnt > 2) badEdges++; else if (d !== 0) flipped++; }
  const closed = boundaryEdges === 0 && badEdges === 0 && faces > 0;
  return { vertices: used.size, edges: edges.size, faces, boundaryEdges, badEdges, flipped, closed, orientable: flipped === 0 && badEdges === 0, euler: used.size - edges.size + faces };
}

// ---------- curvature ----------
/** Gaussian curvature K = (LN - M^2) / (EG - F^2) at (u, v), from central differences of the parametrisation. */
export function gaussParam(S: Surf, u: number, v: number, hu: number, hv: number): number {
  const g = (du: number, dv: number) => { const o = new Float64Array(3); S(u + du, v + dv, o); return o; };
  const c = g(0, 0), pu = g(hu, 0), mu = g(-hu, 0), pv = g(0, hv), mv = g(0, -hv), pp = g(hu, hv), pm = g(hu, -hv), mp = g(-hu, hv), mm = g(-hu, -hv);
  const ru = [0, 0, 0], rv = [0, 0, 0], ruu = [0, 0, 0], rvv = [0, 0, 0], ruv = [0, 0, 0];
  for (let k = 0; k < 3; k++) {
    ru[k] = (pu[k] - mu[k]) / (2 * hu); rv[k] = (pv[k] - mv[k]) / (2 * hv);
    ruu[k] = (pu[k] - 2 * c[k] + mu[k]) / (hu * hu); rvv[k] = (pv[k] - 2 * c[k] + mv[k]) / (hv * hv);
    ruv[k] = (pp[k] - pm[k] - mp[k] + mm[k]) / (4 * hu * hv);
  }
  const dot = (a: number[], b: number[]) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const nn = [ru[1] * rv[2] - ru[2] * rv[1], ru[2] * rv[0] - ru[0] * rv[2], ru[0] * rv[1] - ru[1] * rv[0]];
  const nl = Math.hypot(nn[0], nn[1], nn[2]); if (!(nl > 1e-12)) return NaN;
  const n = [nn[0] / nl, nn[1] / nl, nn[2] / nl];
  const E = dot(ru, ru), Fq = dot(ru, rv), G = dot(rv, rv), L = dot(ruu, n), M = dot(ruv, n), Nn = dot(rvv, n);
  return (L * Nn - M * M) / (E * G - Fq * Fq);
}
/** Gaussian curvature of the implicit surface F = 0 at a point: K = grad(F) . adj(H) . grad(F) / |grad F|^4. */
export function gaussImplicit(F: (x: number, y: number, z: number) => number, x: number, y: number, z: number, h: number): number {
  const f0 = F(x, y, z), e: Vec[] = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  const at = (a: number, b: number, c: number) => F(x + a * h, y + b * h, z + c * h);
  const g = [0, 0, 0], H = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
  for (let i = 0; i < 3; i++) {
    const p = at(e[i][0], e[i][1], e[i][2]), m = at(-e[i][0], -e[i][1], -e[i][2]);
    g[i] = (p - m) / (2 * h); H[i][i] = (p - 2 * f0 + m) / (h * h);
    for (let j = i + 1; j < 3; j++) {
      const pp = at(e[i][0] + e[j][0], e[i][1] + e[j][1], e[i][2] + e[j][2]), pm = at(e[i][0] - e[j][0], e[i][1] - e[j][1], e[i][2] - e[j][2]);
      const mp = at(-e[i][0] + e[j][0], -e[i][1] + e[j][1], -e[i][2] + e[j][2]), mm = at(-e[i][0] - e[j][0], -e[i][1] - e[j][1], -e[i][2] - e[j][2]);
      H[i][j] = H[j][i] = (pp - pm - mp + mm) / (4 * h * h);
    }
  }
  const A = [
    [H[1][1] * H[2][2] - H[1][2] * H[2][1], H[1][2] * H[2][0] - H[1][0] * H[2][2], H[1][0] * H[2][1] - H[1][1] * H[2][0]],
    [H[2][1] * H[0][2] - H[0][1] * H[2][2], H[0][0] * H[2][2] - H[0][2] * H[2][0], H[0][1] * H[2][0] - H[0][0] * H[2][1]],
    [H[0][1] * H[1][2] - H[0][2] * H[1][1], H[0][2] * H[1][0] - H[0][0] * H[1][2], H[0][0] * H[1][1] - H[0][1] * H[1][0]],
  ];
  let s = 0; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) s += g[i] * A[i][j] * g[j];
  const gl = g[0] * g[0] + g[1] * g[1] + g[2] * g[2];
  return s / (gl * gl);
}

// ---------- colour ----------
const stops = (hex: string[]): Uint8Array => {
  const rgb = hex.map((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))), out = new Uint8Array(256 * 3);
  for (let i = 0; i < 256; i++) {
    const t = (i / 255) * (rgb.length - 1), k = Math.min(rgb.length - 2, Math.floor(t)), f = t - k;
    for (let c = 0; c < 3; c++) out[3 * i + c] = Math.round(rgb[k][c] * (1 - f) + rgb[k + 1][c] * f);
  }
  return out;
};
/** Viridis-like ramp for heights (readable in grey and for colour-blind people). */
export const RAMP_HEIGHT = stops(['#440154', '#472d7b', '#3b528b', '#2c728e', '#21918c', '#28ae80', '#5ec962', '#addc30', '#fde725']);
/** Blue - light grey - orange ramp for curvature: negative (saddle) blue, zero grey, positive (dome) orange. */
export const RAMP_CURV = stops(['#2166ac', '#67a9cf', '#d1e5f0', '#f0f0f0', '#fddbc7', '#ef8a62', '#b2182b']);
export const FLAT_RGB: Vec = [70, 130, 190];
/** The size that curvature colours are scaled to: the 90th percentile of |K| (so a few spikes do not wash the rest out). */
export function curvScale(K: ArrayLike<number>): number {
  const a: number[] = []; for (let i = 0; i < K.length; i++) if (fin(K[i])) a.push(Math.abs(K[i]));
  if (!a.length) return 1; a.sort((x, y) => x - y);
  return a[Math.floor(0.9 * (a.length - 1))] || a[a.length - 1] || 1;
}

// ---------- building from typed formulas ----------
export type Spec = {
  mode: Mode;
  f: string[];       // param: x, y, z of (u, v); curve: x, y, z of t; implicit: [F or "F = G"]; graph: [f(x, y)]
  r: string[];       // param: u0 u1 v0 v1; curve: t0 t1; implicit: x0 x1 y0 y1 z0 z1; graph: x0 x1 y0 y1 zlo zhi
  res: number;       // grid cells per side (param, graph, implicit) or points on a curve
  tube?: number;     // curve: tube radius as a fraction of the curve's size (0 = thin line only)
};
export type Built = {
  mode: Mode; mesh: Mesh; bad: number; params: string[];
  /** A thin curve drawn as a line (curve mode only): flat x, y, z. */
  line?: Float64Array;
  /** Per-vertex Gaussian curvature, worked out on demand (null for curves). */
  curvature: (() => Float64Array) | null;
  note: string;
};
export type Reading = { params: string[]; build: (p: Record<string, number>) => Built };

export function readSpec(s: Spec): Reading {
  const empty = (what: string) => { throw new ExprError(what, 0); };
  if (s.mode === 'param') {
    const names = ['u', 'v'], rd = s.f.slice(0, 3).map((t, i) => { if (!t.trim()) empty(`Type a formula for ${'xyz'[i]}(u, v)`); return readFormula(t, names, ['x', 'y', 'z', 't']); });
    const [u0, u1, v0, v1] = ['u from', 'u to', 'v from', 'v to'].map((w, i) => readRange(s.r[i], w));
    if (!(u1 > u0) || !(v1 > v0)) empty('Each "to" must be larger than its "from"');
    const params = [...new Set(rd.flatMap((r) => r.params))]; if (params.length > 5) empty('Use at most 5 slider letters');
    return { params, build: (p) => {
      const fs = rd.map((r) => r.make(p)), S: Surf = (u, v, o) => { o[0] = fs[0](u, v); o[1] = fs[1](u, v); o[2] = fs[2](u, v); };
      const nu = s.res, nv = s.res, { mesh, bad } = paramMesh(S, u0, u1, v0, v1, nu, nv);
      return { mode: 'param', mesh, bad, params, curvature: () => paramCurv(S, mesh, (u1 - u0) / nu, (v1 - v0) / nv), note: '' };
    } };
  }
  if (s.mode === 'graph') {
    const t = s.f[0].replace(/^\s*z\s*=/, ''); if (!t.trim()) empty('Type a formula in x and y');
    const rd = readFormula(t, ['x', 'y'], ['z']);
    const [x0, x1, y0, y1, zlo, zhi] = ['x from', 'x to', 'y from', 'y to', 'z from', 'z to'].map((w, i) => readRange(s.r[i], w));
    if (!(x1 > x0) || !(y1 > y0) || !(zhi > zlo)) empty('Each "to" must be larger than its "from"');
    return { params: rd.params, build: (p) => {
      const f = rd.make(p), S: Surf = (u, v, o) => { const z = f(u, v); o[0] = u; o[1] = v; o[2] = z >= zlo && z <= zhi ? z : NaN; };
      const { mesh, bad } = paramMesh(S, x0, x1, y0, y1, s.res, s.res);
      return { mode: 'graph', mesh, bad, params: rd.params, curvature: () => paramCurv(S, mesh, (x1 - x0) / s.res, (y1 - y0) / s.res), note: bad ? 'Points outside the z window or where the formula has no value are left out.' : '' };
    } };
  }
  if (s.mode === 'implicit') {
    let src = s.f[0].trim(); if (!src) empty('Type an equation in x, y and z, like x^2 + y^2 + z^2 = 1');
    const eq = src.split('='); if (eq.length > 2) empty('Use one "=" sign');
    const fs = eq.length === 2 ? `(${eq[0]}) - (${eq[1]})` : src;
    if (eq.length === 2 && (!eq[0].trim() || !eq[1].trim())) empty('Write something on both sides of the "=" sign');
    const rd = readFormula(fs, ['x', 'y', 'z'], ['u', 'v', 't']);
    const r = ['x from', 'x to', 'y from', 'y to', 'z from', 'z to'].map((w, i) => readRange(s.r[i], w));
    if (!(r[1] > r[0]) || !(r[3] > r[2]) || !(r[5] > r[4])) empty('Each "to" must be larger than its "from"');
    return { params: rd.params, build: (p) => {
      const F = rd.make(p) as (x: number, y: number, z: number) => number, { mesh, bad, sign } = marchTets(F, r, s.res);
      const h = Math.max(r[1] - r[0], r[3] - r[2], r[5] - r[4]) * 1e-3;
      return { mode: 'implicit', mesh, bad, params: rd.params, note: !sign ? 'F does not change sign inside this box, so there is no surface here. Try a bigger box or other values.' : mesh.tri.length === 0 ? 'The surface is thinner than the grid. Try a finer grid.' : '', curvature: () => {
        const K = new Float64Array(mesh.pos.length / 3);
        for (let i = 0; i < K.length; i++) K[i] = gaussImplicit(F, mesh.pos[3 * i], mesh.pos[3 * i + 1], mesh.pos[3 * i + 2], h);
        return K;
      } };
    } };
  }
  // curve
  const rd = s.f.slice(0, 3).map((t, i) => { if (!t.trim()) empty(`Type a formula for ${'xyz'[i]}(t)`); return readFormula(t, ['t'], ['x', 'y', 'z', 'u', 'v']); });
  const [t0, t1] = ['t from', 't to'].map((w, i) => readRange(s.r[i], w));
  if (!(t1 > t0)) empty('"t to" must be larger than "t from"');
  const params = [...new Set(rd.flatMap((r) => r.params))];
  return { params, build: (p) => {
    const fs = rd.map((r) => r.make(p)), n = Math.max(20, s.res * 4), pts = new Float64Array((n + 1) * 3); let bad = 0;
    for (let i = 0; i <= n; i++) {
      const t = t0 + ((t1 - t0) * i) / n, x = fs[0](t), y = fs[1](t), z = fs[2](t);
      if (fin(x) && fin(y) && fin(z)) { pts[3 * i] = x; pts[3 * i + 1] = y; pts[3 * i + 2] = z; } else { pts[3 * i] = pts[3 * i + 1] = pts[3 * i + 2] = NaN; bad++; }
    }
    const bb = bounds(pts.filter((v) => fin(v))), size = Math.max(bb.max[0] - bb.min[0], bb.max[1] - bb.min[1], bb.max[2] - bb.min[2]) || 1;
    const rad = (s.tube ?? 0.02) * size, mesh = rad > 0 ? tubeMesh(pts, rad, 10) : { pos: new Float64Array(0), tri: new Uint32Array(0), hide: new Uint8Array(0) };
    return { mode: 'curve', mesh, bad, params, line: pts, curvature: null, note: '' };
  } };
}
function paramCurv(S: Surf, mesh: Mesh, hu: number, hv: number): Float64Array {
  const n = mesh.pos.length / 3, K = new Float64Array(n), uv = mesh.uv!;
  for (let i = 0; i < n; i++) K[i] = gaussParam(S, uv[2 * i], uv[2 * i + 1], hu * 0.05, hv * 0.05);
  return K;
}

// ---------- files ----------
/** Wavefront OBJ text. Coordinates are centred and scaled so the longest side is `size`. */
export function toOBJ(m: Mesh, size = 1, name = 'fibub-surface'): string {
  const bb = bounds(m.pos), s = fitScale(bb, size), c = centre(bb), out = [`# ${name} made at fibub.com`, `o ${name}`];
  for (let i = 0; i < m.pos.length; i += 3) out.push(`v ${[0, 1, 2].map((k) => ((m.pos[i + k] - c[k]) * s).toFixed(5)).join(' ')}`);
  for (let i = 0; i < m.tri.length; i += 3) out.push(`f ${m.tri[i] + 1} ${m.tri[i + 1] + 1} ${m.tri[i + 2] + 1}`);
  return out.join('\n') + '\n';
}
/** Binary STL: 80-byte header, triangle count, then normal and 3 corners per triangle (50 bytes each). */
export function toSTL(m: Mesh, size = 1): Uint8Array {
  const nt = m.tri.length / 3, buf = new ArrayBuffer(84 + 50 * nt), dv = new DataView(buf), bb = bounds(m.pos), s = fitScale(bb, size), c = centre(bb);
  new TextEncoder().encodeInto('fibub.com binary STL', new Uint8Array(buf, 0, 80));
  dv.setUint32(80, nt, true);
  for (let t = 0; t < nt; t++) {
    const P = [0, 1, 2].map((k) => [0, 1, 2].map((d) => (m.pos[3 * m.tri[3 * t + k] + d] - c[d]) * s));
    const u = [P[1][0] - P[0][0], P[1][1] - P[0][1], P[1][2] - P[0][2]], v = [P[2][0] - P[0][0], P[2][1] - P[0][1], P[2][2] - P[0][2]];
    const nx = u[1] * v[2] - u[2] * v[1], ny = u[2] * v[0] - u[0] * v[2], nz = u[0] * v[1] - u[1] * v[0], l = Math.hypot(nx, ny, nz) || 1;
    const o = 84 + 50 * t;
    dv.setFloat32(o, nx / l, true); dv.setFloat32(o + 4, ny / l, true); dv.setFloat32(o + 8, nz / l, true);
    for (let k = 0; k < 3; k++) for (let d = 0; d < 3; d++) dv.setFloat32(o + 12 + 12 * k + 4 * d, P[k][d], true);
  }
  return new Uint8Array(buf);
}
const fitScale = (bb: { min: Vec; max: Vec }, size: number) => size / (Math.max(bb.max[0] - bb.min[0], bb.max[1] - bb.min[1], bb.max[2] - bb.min[2]) || 1);
const centre = (bb: { min: Vec; max: Vec }): Vec => [(bb.min[0] + bb.max[0]) / 2, (bb.min[1] + bb.max[1]) / 2, (bb.min[2] + bb.max[2]) / 2];

// ---------- examples ----------
export type Example = { id: string; label: string; group: string; spec: Spec; params?: Record<string, number>; note: string; broken?: boolean };
const P = (f: string[], r: string[], res = 60): Spec => ({ mode: 'param', f, r, res });
const I = (f: string, r: string[], res = 40): Spec => ({ mode: 'implicit', f: [f], r, res });
const C = (f: string[], r: string[], res = 200, tube = 0.025): Spec => ({ mode: 'curve', f, r, res, tube });
const G = (f: string, r: string[] = ['-3', '3', '-3', '3', '-4', '4'], res = 60): Spec => ({ mode: 'graph', f: [f], r, res });
const TP = ['0', '2pi', '0', '2pi'];
export const EXAMPLES: Example[] = [
  { id: 'sphere', label: 'Sphere', group: 'Parametric surfaces', spec: P(['r sin(v) cos(u)', 'r sin(v) sin(u)', 'r cos(v)'], ['0', '2pi', '0', 'pi']), params: { r: 1 }, note: 'u goes round the equator, v from the north pole to the south pole. Area 4πr², volume 4πr³/3, curvature 1/r² everywhere.' },
  { id: 'torus', label: 'Torus', group: 'Parametric surfaces', spec: P(['(R + r cos(v)) cos(u)', '(R + r cos(v)) sin(u)', 'r sin(v)'], TP), params: { R: 2, r: 0.7 }, note: 'A doughnut: curvature is positive on the outer rim, zero on the top and bottom circles and negative inside the hole. Area 4π²Rr, volume 2π²Rr².' },
  { id: 'mobius', label: 'Möbius strip', group: 'Parametric surfaces', spec: P(['(1 + v/2 cos(u/2)) cos(u)', '(1 + v/2 cos(u/2)) sin(u)', 'v/2 sin(u/2)'], ['0', '2pi', '-1', '1']), note: 'Broken orientation: it has only one side. Go once round and you arrive on the "other" face. The mesh check reports that it cannot be given a consistent inside and outside.', broken: true },
  { id: 'klein', label: 'Klein bottle (figure-8 immersion)', group: 'Parametric surfaces', spec: P(['(a + cos(u/2) sin(v) - sin(u/2) sin(2v)) cos(u)', '(a + cos(u/2) sin(v) - sin(u/2) sin(2v)) sin(u)', 'sin(u/2) sin(v) + cos(u/2) sin(2v)'], TP, 90), params: { a: 2 }, note: 'Broken: a Klein bottle has no inside and needs four dimensions to exist without crossing itself. In 3D it must pass through itself, and the mesh shows that crossing. It is one-sided like the Möbius strip.', broken: true },
  { id: 'boy', label: "Boy's surface", group: 'Parametric surfaces', spec: P(['(sqrt(2) cos(v)^2 cos(2u) + cos(u) sin(2v)) / (2 - a sqrt(2) sin(3u) sin(2v))', '(sqrt(2) cos(v)^2 sin(2u) - sin(u) sin(2v)) / (2 - a sqrt(2) sin(3u) sin(2v))', '3 cos(v)^2 / (2 - a sqrt(2) sin(3u) sin(2v))'], ['0', 'pi', '0', 'pi'], 90), params: { a: 1 }, note: "Apéry's parametrisation of Boy's surface: the projective plane drawn in 3D with one triple point and no pinch points. One-sided and self-crossing. Slide a away from 1 to see it fall apart.", broken: true },
  { id: 'helicoid', label: 'Helicoid', group: 'Parametric surfaces', spec: P(['v cos(u)', 'v sin(u)', 'c u'], ['-2pi', '2pi', '-2', '2'], 70), params: { c: 0.5 }, note: 'A ramp that screws upwards. A minimal surface (mean curvature zero), so its Gaussian curvature is never positive: K = −c²/(c² + v²)².' },
  { id: 'catenoid', label: 'Catenoid', group: 'Parametric surfaces', spec: P(['c cosh(v/c) cos(u)', 'c cosh(v/c) sin(u)', 'v'], ['0', '2pi', '-2', '2']), params: { c: 1 }, note: 'The shape of a soap film between two rings. The helicoid bends into it without stretching.' },
  { id: 'enneper', label: "Enneper's surface", group: 'Parametric surfaces', spec: P(['u - u^3/3 + u v^2', 'v - v^3/3 + v u^2', 'u^2 - v^2'], ['-2', '2', '-2', '2'], 70), note: 'A minimal surface that crosses itself when the range gets larger. Try u and v from −3 to 3.' },
  { id: 'dupin', label: 'Dupin cyclide', group: 'Parametric surfaces', spec: P(['(d (sqrt(a^2 - b^2) - a cos(u) cos(v)) + b^2 cos(u)) / (a - sqrt(a^2 - b^2) cos(u) cos(v))', 'b sin(u) (a - d cos(v)) / (a - sqrt(a^2 - b^2) cos(u) cos(v))', 'b sin(v) (sqrt(a^2 - b^2) cos(u) - d) / (a - sqrt(a^2 - b^2) cos(u) cos(v))'], TP, 80), params: { a: 2, b: 1.5, d: 0.6 }, note: 'A torus bent by inversion: every curvature line is a circle. Slide d and b to fatten it or pinch it towards a horn.' },
  { id: 'whitney', label: 'Whitney umbrella', group: 'Parametric surfaces', spec: P(['u v', 'v', 'u^2'], ['-1.5', '1.5', '-1.5', '1.5'], 60), note: 'Broken: at the origin the surface pinches to a point (the singularity). The handle below it, the negative z axis, is a line where the surface crosses itself.', broken: true },
  { id: 'heart', label: 'Heart surface', group: 'Implicit surfaces', spec: I('(x^2 + 9/4 y^2 + z^2 - 1)^3 - x^2 z^3 - 9/80 y^2 z^3 = 0', ['-1.5', '1.5', '-1.5', '1.5', '-1.5', '1.5'], 50), note: 'One equation, one heart. Marching tetrahedra finds every point where the left side crosses zero.' },
  { id: 'gyroid', label: 'Gyroid', group: 'Implicit surfaces', spec: I('sin(x) cos(y) + sin(y) cos(z) + sin(z) cos(x) = 0', ['-3.14159', '3.14159', '-3.14159', '3.14159', '-3.14159', '3.14159'], 48), note: 'A surface with no straight lines and no mirror planes that splits space into two identical tangled tunnels. It repeats forever in all three directions; one cell is drawn.' },
  { id: 'clebsch', label: 'Clebsch cubic', group: 'Implicit surfaces', spec: I('81(x^3 + y^3 + z^3) - 189(x^2 y + x^2 z + y^2 x + y^2 z + z^2 x + z^2 y) + 54 x y z + 126(x y + x z + y z) - 9(x^2 + y^2 + z^2) - 9(x + y + z) + 1 = 0', ['-1', '1.5', '-1', '1.5', '-1', '1.5'], 56), note: 'The Clebsch diagonal cubic carries exactly 27 straight lines, the most any smooth cubic surface can have.' },
  { id: 'cone', label: 'Double cone', group: 'Implicit surfaces', spec: I('x^2 + y^2 = z^2', ['-1.5', '1.5', '-1.5', '1.5', '-1.5', '1.5'], 40), note: 'Broken at one point: at the apex the surface has no tangent plane, so curvature is not defined there.', broken: true },
  { id: 'point', label: 'x² + y² + z² = 0', group: 'Implicit surfaces', spec: I('x^2 + y^2 + z^2 = 0', ['-1', '1', '-1', '1', '-1', '1'], 30), note: 'Broken: the left side is never negative, so the "surface" is the single point at the origin. The tool says so rather than drawing nothing.', broken: true },
  { id: 'trefoil', label: 'Trefoil knot', group: 'Space curves', spec: C(['sin(t) + 2 sin(2t)', 'cos(t) - 2 cos(2t)', '-sin(3t)'], ['0', '2pi'], 300, 0.05), note: 'The simplest knot: three crossings and no way to untie it without cutting.' },
  { id: 'viviani', label: "Viviani's curve", group: 'Space curves', spec: C(['a (1 + cos(t))', 'a sin(t)', '2 a sin(t/2)'], ['0', '4pi'], 200, 0.03), params: { a: 1 }, note: 'Where a sphere of radius 2a meets a cylinder of radius a that passes through its centre. It crosses itself in a figure 8.' },
  { id: 'helix', label: 'Helix', group: 'Space curves', spec: C(['cos(t)', 'sin(t)', 'c t'], ['0', '8pi'], 300, 0.03), params: { c: 0.2 }, note: 'Constant curvature and constant torsion: the only curves with both. DNA and springs.' },
  { id: 'liss', label: 'Lissajous knot', group: 'Space curves', spec: C(['cos(3t + 0.7)', 'cos(2t + 0.2)', 'cos(7t + 1)'], ['0', '2pi'], 400, 0.04), note: 'Three waves with whole-number frequencies, one per axis, join up into a closed knot.' },
  { id: 'wave', label: 'Wave: sin x cos y', group: 'Graphs z = f(x, y)', spec: G('sin(x) cos(y)', ['-3.1416', '3.1416', '-3.1416', '3.1416', '-2', '2']), note: 'The egg box. The Function grapher draws these too, with more ways to read the values.' },
  { id: 'saddle', label: 'Monkey saddle', group: 'Graphs z = f(x, y)', spec: G('x^3 - 3 x y^2', ['-1.5', '1.5', '-1.5', '1.5', '-4', '4']), note: 'A saddle with room for a tail: three ups and three downs round the origin.' },
  { id: 'pole', label: '1 / (x² + y²)', group: 'Graphs z = f(x, y)', spec: G('1/(x^2 + y^2)', ['-2', '2', '-2', '2', '0', '6'], 80), note: 'Broken: it has no value at the origin and shoots up to infinity near it. Heights above 6 are cut off, which leaves a hole.', broken: true },
  { id: 'limit', label: 'x y / (x² + y²)', group: 'Graphs z = f(x, y)', spec: G('x y/(x^2 + y^2)', ['-2', '2', '-2', '2', '-1', '1'], 80), note: 'Broken: approach the origin along y = x and you get 1/2, along y = −x you get −1/2, along an axis 0. So there is no limit there and no value to give. The surface is a spiral staircase of rays.', broken: true },
];
