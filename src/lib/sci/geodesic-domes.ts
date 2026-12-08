// Geodesic domes: subdivide an icosahedron or octahedron (class I, frequency v) and project to a sphere.
// Strut types, hubs, dome cuts, Goldberg duals. Plain TypeScript, no DOM.
export type V = [number, number, number];
export type Shape = 'icosa' | 'octa';
export type Orient = 'vertex' | 'edge' | 'face';
export type Sphere = { shape: Shape; v: number; orient: Orient; verts: V[]; edges: [number, number][]; faces: [number, number, number][]; valence: number[]; elen: number[] };
const PHI = (1 + Math.sqrt(5)) / 2;
const nrm = (p: V): V => { const n = Math.hypot(p[0], p[1], p[2]) || 1; return [p[0] / n, p[1] / n, p[2] / n]; };
const dist = (p: V, q: V) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
const cross = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const MAX_V = 8;
function baseSolid(shape: Shape): { verts: V[]; faces: [number, number, number][] } {
  if (shape === 'octa') {
    const verts: V[] = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
    const faces: [number, number, number][] = [];
    for (const x of [0, 1]) for (const y of [2, 3]) for (const z of [4, 5]) faces.push([x, y, z]);
    return { verts, faces };
  }
  const raw: V[] = [];
  for (const s1 of [1, -1]) for (const s2 of [1, -1]) { raw.push([0, s1, s2 * PHI]); raw.push([s1, s2 * PHI, 0]); raw.push([s2 * PHI, 0, s1]); }
  const verts = raw.map(nrm);
  const e = dist(verts[0], verts.slice(1).reduce((a, b) => (dist(verts[0], b) < dist(verts[0], a) ? b : a)));
  const faces: [number, number, number][] = [];
  const adj = (i: number, j: number) => Math.abs(dist(verts[i], verts[j]) - e) < 1e-9;
  for (let i = 0; i < 12; i++) for (let j = i + 1; j < 12; j++) if (adj(i, j)) for (let k = j + 1; k < 12; k++) if (adj(i, k) && adj(j, k)) faces.push([i, j, k]);
  return { verts, faces };
}
/** Rotate so that the chosen axis (vertex, edge middle or face centre of the base solid) points straight up (+z). */
function orientUp(shape: Shape, base: { verts: V[]; faces: [number, number, number][] }, orient: Orient): (p: V) => V {
  let up: V;
  const [i, j, k] = base.faces[0];
  if (orient === 'vertex') up = base.verts[i];
  else if (orient === 'edge') up = nrm([base.verts[i][0] + base.verts[j][0], base.verts[i][1] + base.verts[j][1], base.verts[i][2] + base.verts[j][2]]);
  else up = nrm([base.verts[i][0] + base.verts[j][0] + base.verts[k][0], base.verts[i][1] + base.verts[j][1] + base.verts[k][1], base.verts[i][2] + base.verts[j][2] + base.verts[k][2]]);
  const z: V = [0, 0, 1], ax = cross(up, z), s = Math.hypot(...ax), c = dot(up, z);
  if (s < 1e-12) return (p) => (c > 0 ? p : [p[0], -p[1], -p[2]]);
  const u: V = [ax[0] / s, ax[1] / s, ax[2] / s];
  return (p) => { const d = dot(u, p), cr = cross(u, p); return [p[0] * c + cr[0] * s + u[0] * d * (1 - c), p[1] * c + cr[1] * s + u[1] * d * (1 - c), p[2] * c + cr[2] * s + u[2] * d * (1 - c)]; };
}
export function build(shape: Shape, v: number, orient: Orient = 'vertex'): Sphere {
  v = Math.max(1, Math.min(MAX_V, Math.round(v)));
  const base = baseSolid(shape), turn = orientUp(shape, base, orient);
  const verts: V[] = [], map = new Map<string, number>();
  const key = (p: V) => p.map((x) => Math.round(x * 1e6)).join(',').replace(/-0(?=,|$)/g, '0');
  const idx = (p: V) => { const q = nrm(p), k = key(q); let n = map.get(k); if (n === undefined) { n = verts.length; verts.push(turn(q)); map.set(k, n); } return n; };
  const faces: [number, number, number][] = [];
  for (const [fi, fj, fk] of base.faces) {
    const P = (a: number, b: number): V => { const c = v - a - b, A = base.verts[fi], B = base.verts[fj], C = base.verts[fk]; return [(a * A[0] + b * B[0] + c * C[0]) / v, (a * A[1] + b * B[1] + c * C[1]) / v, (a * A[2] + b * B[2] + c * C[2]) / v]; };
    for (let a = 0; a < v; a++) for (let b = 0; a + b < v; b++) {
      faces.push([idx(P(a, b)), idx(P(a + 1, b)), idx(P(a, b + 1))]);
      if (a + b + 2 <= v) faces.push([idx(P(a + 1, b)), idx(P(a, b + 1)), idx(P(a + 1, b + 1))]);
    }
  }
  const eset = new Map<string, [number, number]>();
  for (const f of faces) for (let t = 0; t < 3; t++) { const a = f[t], b = f[(t + 1) % 3], lo = Math.min(a, b), hi = Math.max(a, b); eset.set(lo + '-' + hi, [lo, hi]); }
  const edges = [...eset.values()];
  const valence = new Array(verts.length).fill(0);
  for (const [a, b] of edges) { valence[a]++; valence[b]++; }
  return { shape, v, orient, verts, edges, faces, valence, elen: edges.map(([a, b]) => dist(verts[a], verts[b])) };
}
export const expected = (shape: Shape, v: number) => (shape === 'icosa' ? { V: 10 * v * v + 2, E: 30 * v * v, F: 20 * v * v } : { V: 4 * v * v + 2, E: 12 * v * v, F: 8 * v * v });
export type StrutType = { label: string; factor: number; count: number; ids: number[] };
const labelOf = (i: number) => (i < 26 ? String.fromCharCode(65 + i) : String.fromCharCode(65 + (i % 26)) + Math.floor(i / 26));
/** Group edges by length (shortest = A). `ids` lists edge indices. */
export function strutTypes(s: Sphere, edgeIds: number[]): StrutType[] {
  const sorted = [...edgeIds].sort((x, y) => s.elen[x] - s.elen[y]);
  const out: StrutType[] = [];
  for (const id of sorted) {
    const last = out[out.length - 1];
    if (last && Math.abs(s.elen[id] - last.factor) < 1e-7) { last.count++; last.ids.push(id); }
    else out.push({ label: labelOf(out.length), factor: s.elen[id], count: 1, ids: [id] });
  }
  return out;
}
const EPS = 1e-7;
/** Heights z (on the unit sphere) at which a horizontal plane cuts no strut (no edge crosses it), with the number of hubs lying on it. */
export function flatLevels(s: Sphere): { z: number; hubs: number }[] {
  const zs = [...new Set(s.verts.map((p) => Math.round(p[2] * 1e6) / 1e6))].sort((a, b) => a - b);
  const out: { z: number; hubs: number }[] = [];
  for (const z of zs) {
    let crosses = false;
    for (const [a, b] of s.edges) { const za = s.verts[a][2], zb = s.verts[b][2]; if (Math.min(za, zb) < z - EPS && Math.max(za, zb) > z + EPS) { crosses = true; break; } }
    const hubs = s.verts.filter((p) => Math.abs(p[2] - z) < EPS).length;
    if (!crosses && hubs >= 3) out.push({ z, hubs });
  }
  return out;
}
/** Height of the cut plane for a dome fraction of the sphere's height (1/2 = hemisphere): cap height f * 2R, so z = 1 - 2f on the unit sphere. */
export const cutZ = (f: number) => 1 - 2 * f;
export type Dome = { zc: number; vertIds: number[]; edgeIds: number[]; faceIds: number[]; flat: boolean; baseHubs: number; hubsByValence: Record<number, number>; types: StrutType[]; ratio: number; cutEdges: number; capFraction: number };
export function cut(s: Sphere, zc: number): Dome {
  const inn = s.verts.map((p) => p[2] >= zc - EPS);
  const vertIds = s.verts.map((_, i) => i).filter((i) => inn[i]);
  const edgeIds = s.edges.map((_, i) => i).filter((i) => inn[s.edges[i][0]] && inn[s.edges[i][1]]);
  const faceIds = s.faces.map((_, i) => i).filter((i) => s.faces[i].every((k) => inn[k]));
  const deg = new Map<number, number>();
  for (const i of edgeIds) for (const e of s.edges[i]) deg.set(e, (deg.get(e) ?? 0) + 1);
  const hubsByValence: Record<number, number> = {};
  for (const i of vertIds) { const d = deg.get(i) ?? 0; hubsByValence[d] = (hubsByValence[d] ?? 0) + 1; }
  // flat when no strut crosses the plane and every hub just above it lies on it
  let cutEdges = 0;
  for (const [a, b] of s.edges) { const za = s.verts[a][2], zb = s.verts[b][2]; if (Math.min(za, zb) < zc - EPS && Math.max(za, zb) > zc + EPS) cutEdges++; }
  // boundary hubs are those with fewer struts in the dome than on the whole sphere; the base is flat when they all sit at one height
  const boundary = vertIds.filter((i) => (deg.get(i) ?? 0) < s.valence[i]);
  const bz = boundary.map((i) => s.verts[i][2]);
  const baseHubs = boundary.length;
  const types = strutTypes(s, edgeIds);
  const ratio = types.length ? types[types.length - 1].factor / types[0].factor : NaN;
  return { zc, vertIds, edgeIds, faceIds, flat: baseHubs > 0 && Math.max(...bz) - Math.min(...bz) < EPS, baseHubs, hubsByValence, types, ratio, cutEdges, capFraction: (1 - zc) / 2 };
}
/** Flat area of the triangle with the given side lengths (Heron). */
export const heron = (a: number, b: number, c: number) => { const p = (a + b + c) / 2; return Math.sqrt(Math.max(0, p * (p - a) * (p - b) * (p - c))); };
export type PanelType = { key: string; count: number; area: number; sides: [number, number, number] };
/** Group triangular panels by their three strut lengths (unit sphere); area scales with radius squared. */
export function panelTypes(s: Sphere, faceIds: number[]): PanelType[] {
  const m = new Map<string, PanelType>();
  const L = (a: number, b: number) => dist(s.verts[a], s.verts[b]);
  for (const id of faceIds) {
    const [a, b, c] = s.faces[id], sd = [L(a, b), L(b, c), L(c, a)].sort((x, y) => x - y) as [number, number, number];
    const key = sd.map((x) => Math.round(x * 1e6)).join('/');
    const e = m.get(key); if (e) e.count++; else m.set(key, { key, count: 1, area: heron(...sd), sides: sd });
  }
  return [...m.values()].sort((x, y) => x.area - y.area);
}
/** Goldberg dual: one polygon per hub, its corners the normalised centres of the panels around it. */
export function dual(s: Sphere): { verts: V[]; polys: number[][] } {
  const verts = s.faces.map(([a, b, c]) => nrm([s.verts[a][0] + s.verts[b][0] + s.verts[c][0], s.verts[a][1] + s.verts[b][1] + s.verts[c][1], s.verts[a][2] + s.verts[b][2] + s.verts[c][2]]));
  const around: number[][] = s.verts.map(() => []);
  s.faces.forEach((f, i) => f.forEach((k) => around[k].push(i)));
  const polys = around.map((fl, vi) => {
    const n = s.verts[vi], ref: V = Math.abs(n[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], e1 = nrm(cross(n, ref)), e2 = cross(n, e1);
    return fl.map((fi) => ({ fi, ang: Math.atan2(dot(verts[fi], e2), dot(verts[fi], e1)) })).sort((x, y) => x.ang - y.ang).map((x) => x.fi);
  });
  return { verts, polys };
}
export const goldbergCounts = (s: Sphere) => { const sizes = s.valence.reduce((m: Record<number, number>, d) => { m[d] = (m[d] ?? 0) + 1; return m; }, {}); return { corners: s.faces.length, edges: s.edges.length, faces: s.verts.length, bySides: sizes }; };
/** Icosahedron cut at one third of each edge: the soccer ball / C60 (60 corners, 90 edges, 12 pentagons and 20 hexagons). */
export function truncatedIcosahedron(orient: Orient = 'vertex'): { verts: V[]; edges: [number, number][]; polys: number[][] } {
  const s = build('icosa', 1, orient);
  const verts: V[] = [], id = new Map<string, number>();
  const pt = (u: number, w: number) => { const k = u + '>' + w; let n = id.get(k); if (n === undefined) { n = verts.length; const a = s.verts[u], b = s.verts[w]; verts.push([a[0] + (b[0] - a[0]) / 3, a[1] + (b[1] - a[1]) / 3, a[2] + (b[2] - a[2]) / 3]); id.set(k, n); } return n; };
  const edges: [number, number][] = [], polys: number[][] = [];
  const nb: number[][] = s.verts.map(() => []);
  for (const [a, b] of s.edges) { nb[a].push(b); nb[b].push(a); }
  for (const [a, b] of s.edges) edges.push([pt(a, b), pt(b, a)]);
  s.verts.forEach((n, u) => {
    const ref: V = Math.abs(n[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], e1 = nrm(cross(n, ref)), e2 = cross(n, e1);
    const ord = nb[u].map((w) => ({ w, ang: Math.atan2(dot(s.verts[w], e2), dot(s.verts[w], e1)) })).sort((x, y) => x.ang - y.ang).map((x) => x.w);
    const ring = ord.map((w) => pt(u, w)); polys.push(ring);
    ring.forEach((p, i) => edges.push([p, ring[(i + 1) % ring.length]]));
  });
  // hexagons: one per icosahedron face
  for (const [a, b, c] of s.faces) polys.push([pt(a, b), pt(b, a), pt(b, c), pt(c, b), pt(c, a), pt(a, c)]);
  return { verts, edges, polys };
}
