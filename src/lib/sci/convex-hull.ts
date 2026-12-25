// Convex hull algorithms with orientation-test counters and step traces (no DOM).
// Points are [x, y]. All hulls are returned counter-clockwise from the lowest-leftmost point,
// without collinear points on the edges ("strict" hulls), unless a function says otherwise.
export type Pt = [number, number];
export type Frame = { edges: [Pt, Pt][]; polys?: Pt[][]; mark?: Pt | null; hi?: [Pt, Pt] | null; note: string };
export type HullResult = { hull: Pt[]; tests: number; frames: Frame[]; note?: string };
export const FRAME_LIMIT = 400; // frames are only recorded for inputs up to this many points

export function mulberry32(seed: number) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/** Sign of the turn a -> b -> c: > 0 left (counter-clockwise), < 0 right, 0 collinear. */
export function cross(a: Pt, b: Pt, c: Pt) { return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); }
class Counter { n = 0; o(a: Pt, b: Pt, c: Pt) { this.n++; return cross(a, b, c); } }

export function dedupe(P: Pt[]): Pt[] {
  const s = P.filter((p) => Number.isFinite(p[0]) && Number.isFinite(p[1])).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const o: Pt[] = [];
  for (const p of s) { const l = o[o.length - 1]; if (!l || l[0] !== p[0] || l[1] !== p[1]) o.push(p); }
  return o;
}
/** Rotate a ccw polygon to start at its lowest (then leftmost) vertex. */
function canon(h: Pt[]): Pt[] {
  if (h.length < 2) return h;
  let k = 0; for (let i = 1; i < h.length; i++) if (h[i][1] < h[k][1] || (h[i][1] === h[k][1] && h[i][0] < h[k][0])) k = i;
  return [...h.slice(k), ...h.slice(0, k)];
}
const edgesOf = (c: Pt[], close = false): [Pt, Pt][] => { const e: [Pt, Pt][] = []; for (let i = 0; i + 1 < c.length; i++) e.push([c[i], c[i + 1]]); if (close && c.length > 2) e.push([c[c.length - 1], c[0]]); return e; };

// ---------- monotone chain (Andrew) ----------
export function monotone(P: Pt[], trace = true): HullResult {
  const S = dedupe(P), C = new Counter(), frames: Frame[] = [], rec = trace && S.length <= FRAME_LIMIT;
  if (S.length < 3) return { hull: canon(S), tests: 0, frames };
  const lower: Pt[] = [], upper: Pt[] = [];
  const build = (pts: Pt[], st: Pt[], name: string) => {
    for (const p of pts) {
      while (st.length >= 2 && C.o(st[st.length - 2], st[st.length - 1], p) <= 0) { const q = st.pop()!; if (rec) frames.push({ edges: edgesOf(st), mark: q, hi: [st[st.length - 1], p], note: `Not a left turn at the last point: drop it (${name} chain).` }); }
      st.push(p); if (rec) frames.push({ edges: edgesOf(st), mark: p, note: `Add the next point from left to right (${name} chain).` });
    }
  };
  build(S, lower, 'lower'); build([...S].reverse(), upper, 'upper');
  const hull = [...lower.slice(0, -1), ...upper.slice(0, -1)];
  if (rec) frames.push({ edges: edgesOf(hull, true), note: 'Done: lower chain plus upper chain.' });
  return { hull: canon(hull), tests: C.n, frames };
}
/** Plain list of the hull's vertices, quietly (used for layers and group hulls). */
export const hullOf = (P: Pt[]) => monotone(P, false).hull;

// ---------- Graham scan ----------
export function graham(P: Pt[], trace = true): HullResult {
  const S = dedupe(P), C = new Counter(), frames: Frame[] = [], rec = trace && S.length <= FRAME_LIMIT;
  if (S.length < 3) return { hull: canon(S), tests: 0, frames };
  let pv = S[0]; for (const p of S) if (p[1] < pv[1] || (p[1] === pv[1] && p[0] < pv[0])) pv = p;
  const d2 = (p: Pt) => (p[0] - pv[0]) ** 2 + (p[1] - pv[1]) ** 2;
  const rest = S.filter((p) => p !== pv).sort((a, b) => { const o = C.o(pv, a, b); return o > 0 ? -1 : o < 0 ? 1 : d2(a) - d2(b); });
  // on equal angles only the farthest point can be a vertex
  const ang: Pt[] = [];
  for (let i = 0; i < rest.length; i++) { const nx = rest[i + 1]; if (nx && cross(pv, rest[i], nx) === 0) continue; ang.push(rest[i]); }
  const st: Pt[] = [pv];
  if (rec) frames.push({ edges: [], mark: pv, note: 'Start at the lowest point and sort the others by angle around it.' });
  for (const p of ang) {
    while (st.length >= 2 && C.o(st[st.length - 2], st[st.length - 1], p) <= 0) { const q = st.pop()!; if (rec) frames.push({ edges: edgesOf(st), mark: q, hi: [st[st.length - 1], p], note: 'Not a left turn: drop the last point.' }); }
    st.push(p); if (rec) frames.push({ edges: edgesOf(st), mark: p, note: 'Add the next point in angle order.' });
  }
  if (rec) frames.push({ edges: edgesOf(st, true), note: 'Done.' });
  return { hull: canon(st), tests: C.n, frames };
}

/** The same scan done carelessly: pops only on right turns (keeps collinear points) and does not remove duplicates. */
export function naiveScan(P: Pt[]): { hull: Pt[]; tests: number } {
  const S = P.filter((p) => Number.isFinite(p[0]) && Number.isFinite(p[1])).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  if (S.length < 3) return { hull: S.slice(), tests: 0 };
  const C = new Counter();
  const chain = (pts: Pt[]) => { const st: Pt[] = []; for (const p of pts) { while (st.length >= 2 && C.o(st[st.length - 2], st[st.length - 1], p) < 0) st.pop(); st.push(p); } return st; };
  const lo = chain(S), up = chain([...S].reverse());
  return { hull: [...lo.slice(0, -1), ...up.slice(0, -1)], tests: C.n };
}

// ---------- Jarvis march (gift wrapping) ----------
export function jarvis(P: Pt[], trace = true): HullResult {
  const S = dedupe(P), C = new Counter(), frames: Frame[] = [], rec = trace && S.length <= FRAME_LIMIT;
  if (S.length < 3) return { hull: canon(S), tests: 0, frames };
  let start = S[0]; for (const p of S) if (p[1] < start[1] || (p[1] === start[1] && p[0] < start[0])) start = p;
  const hull: Pt[] = [start]; let cur = start;
  for (let guard = 0; guard <= S.length; guard++) {
    let nx = cur === S[0] ? S[1] : S[0];
    for (const r of S) {
      if (r === cur || r === nx) continue;
      const o = C.o(cur, nx, r);
      if (o < 0 || (o === 0 && (r[0] - cur[0]) ** 2 + (r[1] - cur[1]) ** 2 > (nx[0] - cur[0]) ** 2 + (nx[1] - cur[1]) ** 2)) nx = r;
    }
    if (nx === start) break;
    hull.push(nx); cur = nx;
    if (rec) frames.push({ edges: edgesOf(hull), mark: nx, note: `Wrapped to vertex ${hull.length}: from the last vertex, take the point with every other point on its left (${S.length - 1} tests).` });
  }
  if (rec) frames.push({ edges: edgesOf(hull, true), note: 'Back at the start: done.' });
  return { hull: canon(hull), tests: C.n, frames };
}

// ---------- Quickhull ----------
export function quickhull(P: Pt[], trace = true): HullResult {
  const S = dedupe(P), C = new Counter(), frames: Frame[] = [], rec = trace && S.length <= FRAME_LIMIT;
  if (S.length < 3) return { hull: canon(S), tests: 0, frames };
  const A = S[0], B = S[S.length - 1];
  const poly: Pt[] = [A, B];
  const right = (a: Pt, b: Pt, pts: Pt[]) => pts.filter((p) => C.o(a, b, p) < 0);
  const snap = (note: string, mark: Pt | null, hi: [Pt, Pt] | null) => { if (rec) frames.push({ edges: edgesOf(poly, true), mark, hi, note }); };
  snap('Take the leftmost and rightmost points as the first edge.', null, [A, B]);
  const rec2 = (a: Pt, b: Pt, pts: Pt[]) => {
    if (!pts.length) return;
    let c = pts[0], best = -cross(a, b, c); for (const p of pts) { const d = -C.o(a, b, p); if (d > best) { best = d; c = p; } }
    poly.splice(poly.indexOf(b), 0, c);
    snap(`Farthest point from the edge among ${pts.length}: it must be a vertex. Split the edge in two.`, c, [a, b]);
    rec2(a, c, right(a, c, pts)); rec2(c, b, right(c, b, pts));
  };
  const up = right(B, A, S), lo = right(A, B, S);
  // lower chain first (ccw: A -> B along the bottom), then upper chain (B -> A)
  const lowerPoly = poly; void lowerPoly;
  rec2(A, B, lo);
  // the upper chain inserts before A in the closed polygon: place it after B
  const upperInsert = (a: Pt, b: Pt, pts: Pt[]) => {
    if (!pts.length) return;
    let c = pts[0], best = -cross(a, b, c); for (const p of pts) { const d = -C.o(a, b, p); if (d > best) { best = d; c = p; } }
    const ia = poly.indexOf(a); poly.splice(ia + 1, 0, c);
    snap(`Farthest point from the edge among ${pts.length}: it must be a vertex.`, c, [a, b]);
    upperInsert(a, c, right(a, c, pts)); upperInsert(c, b, right(c, b, pts));
  };
  upperInsert(B, A, up);
  snap('No points left outside any edge: done.', null, null);
  return { hull: canon(poly), tests: C.n, frames };
}

// ---------- Chan's algorithm ----------
/** Binary search for the vertex q of the ccw convex polygon Q with all of Q on the left of p -> q. */
function tangent(p: Pt, Q: Pt[], C: Counter): Pt {
  const k = Q.length;
  const lin = () => { let b = Q[0]; for (const r of Q) if (r !== b) { const o = C.o(p, b, r); if (o < 0 || (o === 0 && (r[0] - p[0]) ** 2 + (r[1] - p[1]) ** 2 > (b[0] - p[0]) ** 2 + (b[1] - p[1]) ** 2)) b = r; } return b; };
  if (k <= 3) return lin();
  const up = (i: number) => C.o(p, Q[i % k], Q[(i + 1) % k]) > 0;
  const aboveStart = (i: number) => C.o(p, Q[0], Q[i]) > 0;
  const up0 = up(0);
  const good = (i: number) => (up0 ? (up(i) && aboveStart(i)) || !up(i) : !up(i) && !aboveStart(i));
  let lo = 0, hi = k; // good(lo) holds; find the first index in (lo, hi] where good fails, hi = k means none
  while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (good(mid)) lo = mid; else hi = mid; }
  const m = hi === k ? 0 : hi;
  // verify (also covers p lying on an edge of Q)
  const a = Q[m], bn = Q[(m + 1) % k], bp = Q[(m + k - 1) % k];
  if (C.o(p, a, bn) >= 0 && C.o(p, a, bp) >= 0) {
    const ob = C.o(p, a, bn), op = C.o(p, a, bp);
    if (ob === 0 && (bn[0] - p[0]) ** 2 + (bn[1] - p[1]) ** 2 > (a[0] - p[0]) ** 2 + (a[1] - p[1]) ** 2) return bn;
    if (op === 0 && (bp[0] - p[0]) ** 2 + (bp[1] - p[1]) ** 2 > (a[0] - p[0]) ** 2 + (a[1] - p[1]) ** 2) return bp;
    return a;
  }
  return lin();
}
export function chan(P: Pt[], trace = true): HullResult & { rounds: { m: number; ok: boolean; groups: number }[] } {
  const S = dedupe(P), C = new Counter(), frames: Frame[] = [], rec = trace && S.length <= FRAME_LIMIT, rounds: { m: number; ok: boolean; groups: number }[] = [];
  if (S.length < 3) return { hull: canon(S), tests: 0, frames, rounds };
  const n = S.length;
  let start = S[0]; for (const p of S) if (p[1] < start[1] || (p[1] === start[1] && p[0] < start[0])) start = p;
  for (let t = 1; ; t++) {
    const m = Math.min(n, 2 ** (2 ** t)), groups: Pt[][] = [];
    for (let i = 0; i < n; i += m) {
      const g = S.slice(i, i + m), sub = g.length < 3 ? g : (() => { const r = monotone(g, false); C.n += r.tests; return r.hull; })();
      groups.push(sub.length === 2 && cross(sub[0], sub[1], sub[1]) === 0 && sub[0] === sub[1] ? [sub[0]] : sub);
    }
    if (rec) frames.push({ edges: [], polys: groups.map((g) => g.slice()), note: `Round ${t}: guess the hull has at most m = ${m} corners. Split the points into ${groups.length} groups of up to ${m} and hull each group.` });
    const hull: Pt[] = [start]; let cur = start, ok = false;
    for (let step = 0; step < m; step++) {
      let best: Pt | null = null;
      for (let gi = 0; gi < groups.length; gi++) {
        const Q = groups[gi]; let cand: Pt;
        if (Q.includes(cur)) { cand = Q[0] === cur ? (Q[1] ?? cur) : Q[0]; for (const r of Q) if (r !== cur && r !== cand) { const o = C.o(cur, cand, r); if (o < 0 || (o === 0 && (r[0] - cur[0]) ** 2 + (r[1] - cur[1]) ** 2 > (cand[0] - cur[0]) ** 2 + (cand[1] - cur[1]) ** 2)) cand = r; } }
        else cand = tangent(cur, Q, C);
        if (cand === cur) continue;
        if (!best) best = cand; else { const o = C.o(cur, best, cand); if (o < 0 || (o === 0 && (cand[0] - cur[0]) ** 2 + (cand[1] - cur[1]) ** 2 > (best[0] - cur[0]) ** 2 + (best[1] - cur[1]) ** 2)) best = cand; }
      }
      if (!best) break;
      if (best === start) { ok = true; break; }
      hull.push(best); cur = best;
      if (rec) frames.push({ edges: edgesOf(hull), polys: groups.map((g) => g.slice()), mark: best, note: `Wrap: one tangent per group (about log m tests each), best of them is the next vertex (${hull.length}).` });
    }
    rounds.push({ m, ok, groups: groups.length });
    if (ok) { if (rec) frames.push({ edges: edgesOf(hull, true), polys: groups.map((g) => g.slice()), note: `Round ${t} closed the loop within m = ${m} steps: done.` }); return { hull: canon(hull), tests: C.n, frames, rounds }; }
    if (rec) frames.push({ edges: edgesOf(hull), polys: groups.map((g) => g.slice()), note: `m = ${m} steps were not enough, so the guess was too small. Square it and start again.` });
    if (m >= n) { return { hull: canon(hull), tests: C.n, frames, rounds }; }
  }
}

export const ALGOS = {
  jarvis: { name: 'Gift wrapping (Jarvis march)', run: jarvis, cost: 'n·h' },
  graham: { name: 'Graham scan', run: graham, cost: 'n log n' },
  monotone: { name: 'Monotone chain (Andrew)', run: monotone, cost: 'n log n' },
  quickhull: { name: 'Quickhull', run: quickhull, cost: 'n log n typical, n² worst' },
  chan: { name: "Chan's algorithm", run: chan, cost: 'n log h' },
} as const;
export type AlgoId = keyof typeof ALGOS;

// ---------- measures ----------
export function area(h: Pt[]) { let s = 0; for (let i = 0; i < h.length; i++) { const a = h[i], b = h[(i + 1) % h.length]; s += a[0] * b[1] - a[1] * b[0]; } return Math.abs(s) / 2; }
export function perimeter(h: Pt[]) { let s = 0; for (let i = 0; i < h.length; i++) { const a = h[i], b = h[(i + 1) % h.length]; s += Math.hypot(a[0] - b[0], a[1] - b[1]); } return h.length < 2 ? 0 : s; }
/** Farthest pair of points by rotating calipers on a ccw hull. */
export function diameter(h: Pt[]): { d: number; a: Pt; b: Pt } | null {
  const k = h.length; if (k < 2) return null;
  if (k === 2) return { d: Math.hypot(h[0][0] - h[1][0], h[0][1] - h[1][1]), a: h[0], b: h[1] };
  let best = { d: 0, a: h[0], b: h[0] }, j = 1;
  for (let i = 0; i < k; i++) {
    const p = h[i], q = h[(i + 1) % k];
    while (Math.abs(cross(p, q, h[(j + 1) % k])) > Math.abs(cross(p, q, h[j])) + 1e-15) j = (j + 1) % k;
    for (const r of [h[j], h[(j + 1) % k]]) for (const s of [p, q]) { const d = Math.hypot(r[0] - s[0], r[1] - s[1]); if (d > best.d) best = { d, a: s, b: r }; }
  }
  return best;
}
/** Smallest-area enclosing rectangle: one side lies along a hull edge (Freeman and Shapira, 1975). */
export function minRect(h: Pt[]): { area: number; corners: Pt[]; w: number; h: number } | null {
  const k = h.length; if (k < 3) return null;
  let best: { area: number; corners: Pt[]; w: number; h: number } | null = null;
  for (let i = 0; i < k; i++) {
    const p = h[i], q = h[(i + 1) % k], L = Math.hypot(q[0] - p[0], q[1] - p[1]); if (L === 0) continue;
    const ux = (q[0] - p[0]) / L, uy = (q[1] - p[1]) / L, vx = -uy, vy = ux;
    let a0 = Infinity, a1 = -Infinity, b0 = Infinity, b1 = -Infinity;
    for (const r of h) { const a = r[0] * ux + r[1] * uy, b = r[0] * vx + r[1] * vy; if (a < a0) a0 = a; if (a > a1) a1 = a; if (b < b0) b0 = b; if (b > b1) b1 = b; }
    const ar = (a1 - a0) * (b1 - b0);
    if (!best || ar < best.area - 1e-15) { const c = (a: number, b: number): Pt => [a * ux + b * vx, a * uy + b * vy]; best = { area: ar, corners: [c(a0, b0), c(a1, b0), c(a1, b1), c(a0, b1)], w: a1 - a0, h: b1 - b0 }; }
  }
  return best;
}
/** Convex layers ("onion peeling"): hull, remove its vertices, repeat. */
export function layers(P: Pt[]): Pt[][] {
  let S = dedupe(P); const out: Pt[][] = [];
  while (S.length) { const h = hullOf(S); out.push(h); const set = new Set(h); S = S.filter((p) => !set.has(p)); if (out.length > 5000) break; }
  return out;
}

// ---------- random point sets ----------
export type Dist = 'square' | 'disc' | 'gauss' | 'circle' | 'line' | 'dupes';
export function randomPoints(kind: Dist, n: number, seed = 1): Pt[] {
  const r = mulberry32(seed), o: Pt[] = [];
  const gauss = () => { const u = Math.max(r(), 1e-12), v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
  const spots: Pt[] = [[-0.6, -0.4], [0.5, -0.5], [0.0, 0.7], [-0.3, 0.2], [0.6, 0.3], [0.1, -0.1]];
  for (let i = 0; i < n; i++) {
    if (kind === 'square') o.push([r() * 2 - 1, r() * 2 - 1]);
    else if (kind === 'disc') { const a = r() * 2 * Math.PI, d = Math.sqrt(r()); o.push([d * Math.cos(a), d * Math.sin(a)]); }
    else if (kind === 'gauss') o.push([gauss() * 0.35, gauss() * 0.35]);
    else if (kind === 'circle') { const a = r() * 2 * Math.PI; o.push([Math.cos(a), Math.sin(a)]); }
    else if (kind === 'line') { const t = (Math.floor(r() * 129) - 64) / 64; o.push([t, 0.5 * t + 0.125]); } // dyadic numbers: exactly collinear in floating point
    else o.push([...spots[Math.floor(r() * spots.length)]] as Pt);
  }
  return o;
}
/** Hull size for random points, averaged over several seeds. */
export function meanHullSize(kind: Dist, n: number, trials: number, seed = 1) {
  let s = 0; for (let t = 0; t < trials; t++) s += hullOf(randomPoints(kind, n, seed + t * 7919)).length; return s / trials;
}
/** Asymptotic expected hull sizes (Renyi and Sulanke 1963; Raynaud 1970), leading terms only. */
export function expectedHull(kind: Dist, n: number): number | null {
  if (kind === 'square') return (8 / 3) * Math.log(n);
  if (kind === 'disc') return (2 * Math.PI) ** (2 / 3) * Math.cbrt(n);
  if (kind === 'gauss') return 2 * Math.sqrt(2 * Math.PI * Math.log(n));
  if (kind === 'circle') return n;
  return null;
}

// ---------- exact orientation (BigInt) versus floating point ----------
function parts(x: number): [bigint, number] {
  if (x === 0) return [0n, 0];
  const dv = new DataView(new ArrayBuffer(8)); dv.setFloat64(0, x);
  const hi = dv.getUint32(0), lo = dv.getUint32(4), e = (hi >>> 20) & 0x7ff;
  let m = (BigInt(hi & 0xfffff) << 32n) | BigInt(lo), ex = e - 1075;
  if (e === 0) ex = -1074; else m |= 1n << 52n;
  return [(hi >>> 31) ? -m : m, ex];
}
/** Exactly right sign of the turn a -> b -> c for finite doubles. */
export function orientExact(a: Pt, b: Pt, c: Pt): number {
  const v = [a[0], a[1], b[0], b[1], c[0], c[1]].map(parts), E = Math.min(...v.map((p) => (p[0] === 0n ? 1e9 : p[1])));
  const [ax, ay, bx, by, cx, cy] = v.map(([m, e]) => (m === 0n ? 0n : m << BigInt(e - E)));
  const d = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
  return d > 0n ? 1 : d < 0n ? -1 : 0;
}
/** Kettner et al.'s classroom example: p moves over a size x size grid of neighbouring doubles near (0.5, 0.5), q = (12, 12), r = (24, 24). */
export function kettnerGrid(size: number) {
  const u = 2 ** -53, q: Pt = [12, 12], r: Pt = [24, 24], flt = new Int8Array(size * size), ex = new Int8Array(size * size);
  let wrong = 0;
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const p: Pt = [0.5 + x * u, 0.5 + y * u], f = Math.sign(cross(p, q, r)), e = orientExact(p, q, r);
    flt[y * size + x] = f; ex[y * size + x] = e; if (f !== e) wrong++;
  }
  return { flt, ex, wrong, size };
}
