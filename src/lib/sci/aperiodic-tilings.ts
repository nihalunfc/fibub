// Aperiodic tilings (no DOM): Penrose and Ammann-Beenker tilings by de Bruijn's grid method, Penrose inflation of
// Robinson triangles, Fibonacci chains (substitution, cut-and-project and periodic approximants), the 2023 "hat"
// monotile (outline, kites and patches found by an exact-cover search), and diffraction patterns of point sets.
// Checks: tests/eqviz2/aperiodic-tilings.mjs.
export const PHI = (1 + Math.sqrt(5)) / 2;
export type P2 = [number, number];

// ---------- de Bruijn grid method ----------
export type GridTile = { kind: number; pts: P2[]; pair: [number, number] };
/**
 * Tiles from n families of parallel lines (n = 5 gives Penrose rhombi, n = 4 gives Ammann-Beenker squares and rhombi).
 * Family j has unit direction e_j (angle 2 pi j / 5 for n = 5, pi j / 4 for n = 4) and its lines are x . e_j + gamma_j = integer.
 * Every crossing of two lines is a tile whose corners are the sums K_j e_j, where K_j = ceil(x . e_j + gamma_j) at the crossing
 * (for the two crossing families both neighbouring integers are used). `kind` 0 is the thick Penrose rhombus (72 degrees) or the Ammann-Beenker square,
 * 1 is the thin Penrose rhombus (36 degrees) or the 45 degree rhombus.
 */
export function gridTiling(n: 4 | 5, gamma: number[], R: number): { tiles: GridTile[]; singular: number } {
  const e: P2[] = Array.from({ length: n }, (_, j) => { const a = n === 5 ? (2 * Math.PI * j) / 5 : (Math.PI * j) / 4; return [Math.cos(a), Math.sin(a)] as P2; });
  const tiles: GridTile[] = []; let singular = 0;
  const reach = R + 3;
  for (let r = 0; r < n; r++) for (let s = r + 1; s < n; s++) {
    const det = e[r][0] * e[s][1] - e[r][1] * e[s][0];
    const kr0 = Math.floor(-reach - gamma[r]), kr1 = Math.ceil(reach - gamma[r]), ks0 = Math.floor(-reach - gamma[s]), ks1 = Math.ceil(reach - gamma[s]);
    const d = s - r;
    const kind = n === 5 ? (d === 1 || d === 4 ? 0 : 1) : (d === 2 ? 0 : 1);
    for (let kr = kr0; kr <= kr1; kr++) for (let ks = ks0; ks <= ks1; ks++) {
      const br = kr - gamma[r], bs = ks - gamma[s];
      const x = (br * e[s][1] - bs * e[r][1]) / det, y = (e[r][0] * bs - e[s][0] * br) / det;
      if (x * x + y * y > reach * reach) continue;
      const base: P2 = [0, 0]; let bad = false;
      for (let j = 0; j < n; j++) {
        if (j === r || j === s) continue;
        const t = x * e[j][0] + y * e[j][1] + gamma[j], K = Math.ceil(t);
        if (Math.abs(t - Math.round(t)) < 1e-9) bad = true;
        base[0] += K * e[j][0]; base[1] += K * e[j][1];
      }
      if (bad) { singular++; continue; }
      const pts: P2[] = [];
      for (const [a, b] of [[0, 0], [1, 0], [1, 1], [0, 1]]) pts.push([base[0] + (kr + a) * e[r][0] + (ks + b) * e[s][0], base[1] + (kr + a) * e[r][1] + (ks + b) * e[s][1]]);
      const cx = (pts[0][0] + pts[2][0]) / 2, cy = (pts[0][1] + pts[2][1]) / 2;
      if (cx * cx + cy * cy > R * R) continue;
      tiles.push({ kind, pts, pair: [r, s] });
    }
  }
  return { tiles, singular };
}
/** Offsets for a true Penrose tiling must add up to 0 (any whole number works); shifts them to do so. */
export function penroseOffsets(g: number[]): number[] { const m = g.reduce((a, b) => a + b, 0) / g.length; return g.map((v) => v - m); }
export const area = (p: P2[]) => { let a = 0; for (let i = 0; i < p.length; i++) { const q = p[i], r = p[(i + 1) % p.length]; a += q[0] * r[1] - r[0] * q[1]; } return a / 2; };
/** Interior angle sums at every vertex that is at least `margin` from the edge of the patch: all equal 2 pi when the tiles fit with no gap or overlap. */
export function vertexAngleCheck(tiles: { pts: P2[] }[], R: number, margin = 3): { vertices: number; maxError: number; degrees: number[] } {
  const acc = new Map<string, { sum: number; deg: number; x: number; y: number }>();
  const k = (p: P2) => Math.round(p[0] * 1e4) + ',' + Math.round(p[1] * 1e4);
  for (const t of tiles) for (let i = 0; i < t.pts.length; i++) {
    const a = t.pts[(i + t.pts.length - 1) % t.pts.length], b = t.pts[i], c = t.pts[(i + 1) % t.pts.length];
    const u = [a[0] - b[0], a[1] - b[1]], v = [c[0] - b[0], c[1] - b[1]];
    const ang = Math.acos(Math.max(-1, Math.min(1, (u[0] * v[0] + u[1] * v[1]) / (Math.hypot(...u) * Math.hypot(...v)))));
    const key = k(b), cur = acc.get(key) ?? { sum: 0, deg: 0, x: b[0], y: b[1] };
    cur.sum += ang; cur.deg++; acc.set(key, cur);
  }
  let vertices = 0, maxError = 0; const degrees = new Set<number>();
  for (const v of acc.values()) if (Math.hypot(v.x, v.y) < R - margin) { vertices++; maxError = Math.max(maxError, Math.abs(v.sum - 2 * Math.PI)); degrees.add(v.deg); }
  return { vertices, maxError, degrees: [...degrees].sort((a, b) => a - b) };
}
export const vertexSet = (tiles: { pts: P2[] }[]): P2[] => { const m = new Map<string, P2>(); for (const t of tiles) for (const p of t.pts) m.set(Math.round(p[0] * 1e4) + ',' + Math.round(p[1] * 1e4), p); return [...m.values()]; };

// ---------- Penrose inflation of Robinson triangles ----------
/** colour 0 = acute triangle (36-72-72, half of a thin rhombus), colour 1 = obtuse triangle (108-36-36, half of a thick rhombus). */
export type Tri = { c: 0 | 1; a: P2; b: P2; d: P2 };
const lerp = (p: P2, q: P2, t: number): P2 => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
export function penroseWheel(): Tri[] {
  const out: Tri[] = [];
  for (let i = 0; i < 10; i++) {
    let b: P2 = [Math.cos(((2 * i - 1) * Math.PI) / 10), Math.sin(((2 * i - 1) * Math.PI) / 10)], d: P2 = [Math.cos(((2 * i + 1) * Math.PI) / 10), Math.sin(((2 * i + 1) * Math.PI) / 10)];
    if (i % 2 === 0) [b, d] = [d, b];
    out.push({ c: 0, a: [0, 0], b, d });
  }
  return out;
}
/** One inflation step: every triangle is cut into smaller ones (the edge is cut in the golden ratio). The total area stays the same. */
export function inflate(ts: Tri[]): Tri[] {
  const out: Tri[] = [];
  for (const t of ts) {
    if (t.c === 0) {
      const p = lerp(t.a, t.b, 1 / PHI);
      out.push({ c: 0, a: t.d, b: p, d: t.b }, { c: 1, a: p, b: t.d, d: t.a });
    } else {
      const q = lerp(t.b, t.a, 1 / PHI), r = lerp(t.b, t.d, 1 / PHI);
      out.push({ c: 1, a: r, b: t.d, d: t.a }, { c: 1, a: q, b: r, d: t.b }, { c: 0, a: r, b: q, d: t.a });
    }
  }
  return out;
}
export const triArea = (t: Tri) => Math.abs(area([t.a, t.b, t.d]));
/** Returns [p, apex, q]: the two equal sides run from the apex to p and to q (they are the sides of the rhombus); the third side p-q is the diagonal shared with the mirror triangle. */
export function triLegs(t: Tri): [P2, P2, P2] {
  const d = (u: P2, v: P2) => Math.hypot(u[0] - v[0], u[1] - v[1]);
  const ab = d(t.a, t.b), bd = d(t.b, t.d), ad = d(t.a, t.d);
  // the apex is opposite the side that differs from the other two (which are equal)
  const m = Math.max(ab, bd, ad) * 1e-6;
  if (Math.abs(bd - ad) < m) return [t.b, t.d, t.a]; // apex d
  if (Math.abs(ab - ad) < m) return [t.b, t.a, t.d]; // apex a
  return [t.a, t.b, t.d]; // apex b
}

// ---------- Fibonacci chain ----------
/** Substitution L -> LS, S -> L, starting from L. */
export function fibonacciWord(steps: number): string { let w = 'L'; for (let i = 0; i < steps; i++) w = w.replace(/[LS]/g, (c) => (c === 'L' ? 'LS' : 'L')); return w; }
/** The same sequence by cut and project: letter i is L when floor((i+2)/phi) - floor((i+1)/phi) = 1... see the test; this form is the Sturmian word of slope 1/phi. */
export function sturmianWord(len: number, slope: number, phase = 0): string {
  let w = ''; for (let i = 0; i < len; i++) w += Math.floor((i + 1) * slope + phase) - Math.floor(i * slope + phase) === 1 ? 'L' : 'S'; return w;
}
/** Positions of the points of a chain with long step `lenL` and short step `lenS`. */
export function chainPoints(word: string, lenL = PHI, lenS = 1): number[] { const out = [0]; let x = 0; for (const c of word) { x += c === 'L' ? lenL : lenS; out.push(x); } return out; }
/** Rational approximant p/q of the golden ratio gives a word that repeats every p + q letters (a periodic crystal). */
export function approximantWord(p: number, q: number, reps: number): string { let u = ''; for (let i = 0; i < p + q; i++) u += Math.floor(((i + 1) * p) / (p + q)) - Math.floor((i * p) / (p + q)) === 1 ? 'L' : 'S'; return u.repeat(reps); }
/** Diffraction intensity |sum exp(i k x)|^2 / N of 1D points with a Gaussian window of width sigma, on k in [k0, k1]. */
export function diffraction1D(xs: number[], k0: number, k1: number, n: number, sigma?: number): Float64Array {
  const mid = (xs[0] + xs[xs.length - 1]) / 2, half = (xs[xs.length - 1] - xs[0]) / 2, sg = sigma ?? half / 2.2;
  const out = new Float64Array(n);
  const w = xs.map((x) => Math.exp(-((x - mid) * (x - mid)) / (2 * sg * sg)));
  const wsum = w.reduce((a, b) => a + b * b, 0);
  for (let i = 0; i < n; i++) { const k = k0 + ((k1 - k0) * i) / (n - 1); let re = 0, im = 0; for (let j = 0; j < xs.length; j++) { re += w[j] * Math.cos(k * xs[j]); im += w[j] * Math.sin(k * xs[j]); } out[i] = (re * re + im * im) / wsum; }
  return out;
}

// ---------- 2D diffraction ----------
/** Diffraction |sum w exp(i k . x)|^2 on a G x G grid of wave vectors in [-kmax, kmax]^2, using separable trig tables. Gaussian window of width sigma around the centre. */
export function diffraction2D(pts: P2[], kmax: number, G: number, sigma: number): Float64Array {
  const N = pts.length, ks = Array.from({ length: G }, (_, i) => -kmax + (2 * kmax * i) / (G - 1));
  const cx = new Float64Array(N * G), sx = new Float64Array(N * G), cy = new Float64Array(N * G), sy = new Float64Array(N * G), w = new Float64Array(N);
  let ws = 0;
  for (let j = 0; j < N; j++) {
    w[j] = Math.exp(-(pts[j][0] * pts[j][0] + pts[j][1] * pts[j][1]) / (2 * sigma * sigma)); ws += w[j] * w[j];
    for (let i = 0; i < G; i++) { cx[j * G + i] = Math.cos(ks[i] * pts[j][0]); sx[j * G + i] = Math.sin(ks[i] * pts[j][0]); cy[j * G + i] = Math.cos(ks[i] * pts[j][1]); sy[j * G + i] = Math.sin(ks[i] * pts[j][1]); }
  }
  const out = new Float64Array(G * G);
  for (let a = 0; a < G; a++) for (let b = 0; b < G; b++) {
    let re = 0, im = 0;
    for (let j = 0; j < N; j++) { const ca = cx[j * G + a], sa = sx[j * G + a], cb = cy[j * G + b], sb = sy[j * G + b]; re += w[j] * (ca * cb - sa * sb); im += w[j] * (sa * cb + ca * sb); }
    out[b * G + a] = (re * re + im * im) / ws;
  }
  return out;
}

// ---------- The hat monotile ----------
const S3 = Math.sqrt(3), HS3 = S3 / 2;
const hexPt = (x: number, y: number): P2 => [x + 0.5 * y, HS3 * y];
/** The hat: 13 corners of a polygon made of 8 kites of the deltoidal trihexagonal tiling (kite sides 1 and sqrt 3, angles 60, 90, 120, 90). The edge from corner 2 to 3 has length 2 (two kite sides in a line). */
export const HAT: P2[] = [[0, 0], [-1, -1], [0, -2], [2, -2], [2, -1], [4, -2], [5, -1], [4, 0], [3, 0], [2, 2], [0, 3], [0, 2], [-1, 2]].map(([x, y]) => hexPt(x, y));
const A1: P2 = [3, S3], A2: P2 = [0, 2 * S3];
const inPoly = (p: P2, poly: P2[]) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const a = poly[i], b = poly[j]; if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < ((b[0] - a[0]) * (p[1] - a[1])) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
/** The kisrhombille cells (30-60-90 triangles with legs 1 and sqrt 3, hypotenuse 2) around lattice point (i, j). Two cells that share a hypotenuse make one kite. */
export type Cell = { c: P2; v: [P2, P2, P2]; kite: string };
function cellsAround(i: number, j: number): Cell[] {
  const L: P2 = [i * A1[0] + j * A2[0], i * A1[1] + j * A2[1]], M: P2[] = [], T: P2[] = [];
  for (let k = 0; k < 6; k++) { const am = ((30 + 60 * k) * Math.PI) / 180, at = (60 * k * Math.PI) / 180; M.push([L[0] + S3 * Math.cos(am), L[1] + S3 * Math.sin(am)]); T.push([L[0] + 2 * Math.cos(at), L[1] + 2 * Math.sin(at)]); }
  const out: Cell[] = [];
  for (let k = 0; k < 6; k++) for (const [m, t] of [[k, k], [k, (k + 1) % 6]]) {
    const v: [P2, P2, P2] = [L, M[m], T[t]];
    out.push({ c: [(v[0][0] + v[1][0] + v[2][0]) / 3, (v[0][1] + v[1][1] + v[2][1]) / 3], v, kite: `${i},${j},${t}` });
  }
  return out;
}
const ckey = (p: P2) => Math.round(p[0] * 100) + ',' + Math.round(p[1] * 100);
const HAT_CELLS: Cell[] = (() => { const o: Cell[] = []; for (let i = -6; i <= 6; i++) for (let j = -6; j <= 6; j++) for (const c of cellsAround(i, j)) if (inPoly(c.c, HAT)) o.push(c); return o; })();
/** The 16 right-triangle cells of the hat, and its 8 kites (pairs of cells that share a hypotenuse). */
export function hatCells(): { cells: Cell[]; kites: P2[][] } {
  const byKite = new Map<string, Cell[]>(); for (const c of HAT_CELLS) { const a = byKite.get(c.kite) ?? []; a.push(c); byKite.set(c.kite, a); }
  const kites: P2[][] = [];
  for (const g of byKite.values()) if (g.length === 2) { const [a, b] = g; const L = a.v[0], T = a.v[2]; const ma = a.v[1], mb = b.v[1]; kites.push([L, ma, T, mb]); }
  return { cells: HAT_CELLS, kites };
}
export type HatPlacement = { mirrored: boolean; k: number; t: P2; ids: number[]; outline: P2[] };
const xf = (p: P2, k: number, mir: boolean): P2 => { let [x, y] = p; if (mir) y = -y; const a = (k * Math.PI) / 3, c = Math.cos(a), s = Math.sin(a); return [x * c - y * s, x * s + y * c]; };
const IMGS = (() => { const o: { m: boolean; k: number; cells: P2[]; outline: P2[] }[] = []; for (const m of [false, true]) for (let k = 0; k < 6; k++) o.push({ m, k, cells: HAT_CELLS.map((c) => xf(c.c, k, m)), outline: HAT.map((p) => xf(p, k, m)) }); return o; })();
const DET = A1[0] * A2[1] - A1[1] * A2[0];
const latt = (t: P2): [number, number] | null => { const i = (t[0] * A2[1] - t[1] * A2[0]) / DET, j = (A1[0] * t[1] - A1[1] * t[0]) / DET, ri = Math.round(i), rj = Math.round(j); return Math.abs(i - ri) < 1e-6 && Math.abs(j - rj) < 1e-6 ? [ri, rj] : null; };
/**
 * Cover every cell within distance R of the origin by non-overlapping hats (the hat and its mirror image, if allowed), found by a depth-first
 * exact-cover search with forward checking. `seed` changes the order the choices are tried in, so a different patch comes out.
 * Returns ok = false when the search finished with no cover (so no such patch exists for this disc), or ran out of budget (`exhausted` false).
 */
export function hatPatch(R: number, allowMirror = true, seed = 1, budget = 400000): { ok: boolean; exhausted: boolean; nodes: number; hats: HatPlacement[]; cellsInDisc: number } {
  const RM = R + 7, all: P2[] = [];
  const span = Math.ceil(RM / 3) + 2;
  for (let i = -span; i <= span; i++) for (let j = -span; j <= span; j++) for (const c of cellsAround(i, j)) if (Math.hypot(c.c[0], c.c[1]) <= RM) all.push(c.c);
  all.sort((a, b) => Math.hypot(a[0], a[1]) - Math.hypot(b[0], b[1]));
  const idx = new Map(all.map((c, i) => [ckey(c), i] as [string, number]));
  const nreg = all.filter((c) => Math.hypot(c[0], c[1]) <= R).length;
  const cache: (HatPlacement[] | undefined)[] = new Array(all.length);
  const pls = (ci: number): HatPlacement[] => {
    if (cache[ci]) return cache[ci] as HatPlacement[];
    const c = all[ci], seen = new Set<string>(), out: HatPlacement[] = [];
    for (const im of IMGS) {
      if (im.m && !allowMirror) continue;
      for (const p of im.cells) {
        const l = latt([c[0] - p[0], c[1] - p[1]]); if (!l) continue;
        const tt: P2 = [l[0] * A1[0] + l[1] * A2[0], l[0] * A1[1] + l[1] * A2[1]], ids: number[] = []; let okk = true;
        for (const q of im.cells) { const id = idx.get(ckey([q[0] + tt[0], q[1] + tt[1]])); if (id === undefined) { okk = false; break; } ids.push(id); }
        if (!okk) continue;
        const sk = ids.slice().sort((a, b) => a - b).join(','); if (seen.has(sk)) continue; seen.add(sk);
        out.push({ mirrored: im.m, k: im.k, t: tt, ids, outline: im.outline.map((q) => [q[0] + tt[0], q[1] + tt[1]] as P2) });
      }
    }
    cache[ci] = out; return out;
  };
  let rng = seed >>> 0 || 1; const rand = () => (rng = (Math.imul(rng, 1664525) + 1013904223) >>> 0) / 4294967296;
  const cov = new Uint8Array(all.length), placed: HatPlacement[] = []; let nodes = 0, out = false;
  const feasible = (ci: number) => { for (const p of pls(ci)) { let ok = true; for (const id of p.ids) if (cov[id]) { ok = false; break; } if (ok) return true; } return false; };
  const rec = (start: number): boolean => {
    let ci = start; while (ci < nreg && cov[ci]) ci++;
    if (ci >= nreg) return true;
    if (++nodes > budget) { out = true; return false; }
    const list = pls(ci).filter((p) => p.ids.every((id) => !cov[id]));
    for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; }
    for (const p of list) {
      p.ids.forEach((id) => (cov[id] = 1)); placed.push(p);
      let ok = true, seen = 0;
      for (let q = ci + 1; q < all.length && seen < 40; q++) { if (cov[q]) continue; seen++; if (!feasible(q)) { ok = false; break; } }
      if (ok && rec(ci + 1)) return true;
      if (out) return false;
      placed.pop(); p.ids.forEach((id) => (cov[id] = 0));
    }
    return false;
  };
  const ok = rec(0);
  let hats = ok ? placed.slice() : [];
  // 'Reflected' only means opposite to the rest, so call the minority the reflected ones (turn the whole patch over if needed).
  if (hats.filter((h) => h.mirrored).length * 2 > hats.length) hats = hats.map((h) => ({ ...h, mirrored: !h.mirrored, outline: h.outline.map(([x, y]) => [x, -y] as P2) }));
  return { ok, exhausted: !out, nodes, hats, cellsInDisc: nreg };
}
