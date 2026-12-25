// Cell tracker, 3-D and multi-channel part (plain TypeScript, no DOM): spot detection in a z-stack (3-D LoG, DoG or threshold),
// linking in 3-D with the same linear assignment and gap closing, division (split) and merge events, intensity measured in other
// channels along each track, 3-D statistics (MSD = 6 D tau) and the co-movement of tracks found in two channels.
// The 2-D path in cell-tracker.ts is untouched; the page uses this file only when a movie has z-slices or division is switched on.
import { median, robustSigma, assignSparse, msdFit, fitLags, otsu, type Spot, type Method } from './cell-tracker.ts';

export type Spot3 = Spot & { z: number; ints?: number[]; bg?: number[] };
export type Detect3Opts = { method: Method; diameter: number; threshold: number; bright: boolean; minArea?: number; zRatio: number };
export type Track3 = { id: number; spots: Spot3[]; parents: number[]; children: number[] };
export type DivEvent = { kind: 'split' | 'merge'; frame: number; parents: number[]; children: number[] };

const refl = (i: number, n: number) => { if (n === 1) return 0; const p = 2 * n - 2; i = ((i % p) + p) % p; return i < n ? i : p - i; };

/** One separable Gaussian pass along an axis (0 = x, 1 = y, 2 = z) of a w x h x d volume, edges mirrored (scipy mode 'mirror'). */
function blurAxis(src: Float32Array, w: number, h: number, d: number, axis: number, sigma: number): Float32Array {
  if (!(sigma > 0)) return src;
  const n = [w, h, d][axis], stride = [1, w, w * h][axis], R = Math.max(1, Math.round(3 * sigma)), K = 2 * R + 1, k = new Float64Array(K); let s = 0;
  for (let i = -R; i <= R; i++) { k[i + R] = Math.exp(-(i * i) / (2 * sigma * sigma)); s += k[i + R]; }
  for (let i = 0; i < K; i++) k[i] /= s;
  const off = new Int32Array(n * K); for (let c = 0; c < n; c++) for (let j = 0; j < K; j++) off[c * K + j] = (refl(c + j - R, n) - c) * stride;
  const out = new Float32Array(src.length);
  for (let z = 0; z < d; z++) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (z * h + y) * w + x, c = axis === 0 ? x : axis === 1 ? y : z; let a = 0;
    for (let j = 0; j < K; j++) a += k[j] * src[i + off[c * K + j]];
    out[i] = a;
  }
  return out;
}
/** Gaussian blur of a volume (x fastest, then y, then z) with its own sigma, in voxels, along each axis. */
export function gaussBlur3(src: Float32Array, w: number, h: number, d: number, sx: number, sy: number, sz: number): Float32Array {
  return blurAxis(blurAxis(blurAxis(src, w, h, d, 0, sx), w, h, d, 1, sy), w, h, d, 2, sz);
}
/**
 * Scale-normalised 3-D Laplacian of Gaussian (bright blobs positive). `sigma` is in x/y pixels; `zRatio` is the z step divided by the pixel size,
 * so the blur is sigma / zRatio slices along z and the z second difference counts 1 / zRatio^2: the blob is round in real space.
 */
export function logResponse3(vol: Float32Array, w: number, h: number, d: number, sigma: number, zRatio = 1): Float32Array {
  const sz = d > 1 ? sigma / zRatio : 0, b = gaussBlur3(vol, w, h, d, sigma, sigma, sz), o = new Float32Array(vol.length), s2 = sigma * sigma, iz = 1 / (zRatio * zRatio);
  const at = (x: number, y: number, z: number) => b[(Math.min(d - 1, Math.max(0, z)) * h + Math.min(h - 1, Math.max(0, y))) * w + Math.min(w - 1, Math.max(0, x))];
  for (let z = 0; z < d; z++) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const c = at(x, y, z), lap = at(x - 1, y, z) + at(x + 1, y, z) + at(x, y - 1, z) + at(x, y + 1, z) - 4 * c + (d > 1 ? (at(x, y, z - 1) + at(x, y, z + 1) - 2 * c) * iz : 0);
    o[(z * h + y) * w + x] = -s2 * lap;
  }
  return o;
}
/** Difference of Gaussians G(sigma) - G(1.6 sigma), anisotropic in the same way. */
export function dogResponse3(vol: Float32Array, w: number, h: number, d: number, sigma: number, zRatio = 1): Float32Array {
  const f = (s: number) => gaussBlur3(vol, w, h, d, s, s, d > 1 ? s / zRatio : 0), a = f(sigma), b = f(1.6 * sigma), o = new Float32Array(a.length);
  for (let i = 0; i < o.length; i++) o[i] = a[i] - b[i];
  return o;
}
/** Robust noise and middle of a long response by looking at an even sample of it (at most about 200,000 values). */
function noiseOf(v: Float32Array): { med: number; sd: number } {
  const step = Math.max(1, Math.floor(v.length / 200000)), s: number[] = []; for (let i = 0; i < v.length; i += step) s.push(v[i]);
  return { med: median(s), sd: robustSigma(s) };
}

/** Spots of one z-stack. Same meaning of the options as the 2-D detect(); the diameter is in x/y pixels, the same size is used along z in real space. */
export function detect3(vol: Float32Array, w: number, h: number, d: number, o: Detect3Opts, frame = 0, startId = 0): Spot3[] {
  const src = o.bright ? vol : (vol.map((x) => -x) as Float32Array), spots: Spot3[] = [], rad = Math.max(1, o.diameter / 2), N = w * h * d;
  if (o.method === 'threshold') {
    const thr = Number.isFinite(o.threshold) ? o.threshold : otsu(src), lab = new Int32Array(N), minA = o.minArea ?? 4; let n = 0; const stack: number[] = [];
    for (let i = 0; i < N; i++) {
      if (lab[i] || !(src[i] > thr)) continue;
      n++; let sx = 0, sy = 0, sz = 0, sw = 0, cnt = 0, peak = -Infinity; stack.push(i); lab[i] = n;
      while (stack.length) {
        const p = stack.pop()!, x = p % w, y = Math.floor(p / w) % h, z = Math.floor(p / (w * h)), v = src[p] - thr; sx += x * v; sy += y * v; sz += z * v; sw += v; cnt++; if (src[p] > peak) peak = src[p];
        const tryP = (q: number) => { if (!lab[q] && src[q] > thr) { lab[q] = n; stack.push(q); } };
        if (x > 0) tryP(p - 1); if (x < w - 1) tryP(p + 1); if (y > 0) tryP(p - w); if (y < h - 1) tryP(p + w); if (z > 0) tryP(p - w * h); if (z < d - 1) tryP(p + w * h);
      }
      if (cnt >= minA && sw > 0) spots.push({ id: 0, frame, x: sx / sw, y: sy / sw, z: sz / sw, q: peak, r: Math.cbrt((3 * cnt) / (4 * Math.PI * Math.max(1, o.zRatio))) });
    }
  } else {
    const sigma = rad / Math.SQRT2, resp = o.method === 'log' ? logResponse3(src, w, h, d, sigma, o.zRatio) : dogResponse3(src, w, h, d, sigma, o.zRatio);
    const nz = noiseOf(resp), cut = nz.med + Math.max(0, o.threshold) * (nz.sd || 1e-12), wh = w * h;
    for (let z = 0; z < d; z++) for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = z * wh + y * w + x, v = resp[i]; if (!(v > cut)) continue;
      let ok = true;
      for (let dz = -1; dz <= 1 && ok; dz++) { if (z + dz < 0 || z + dz >= d) continue;
        for (let dy = -1; dy <= 1 && ok; dy++) for (let dx = -1; dx <= 1; dx++) {
          if (!(dx || dy || dz)) continue; const u = resp[i + dz * wh + dy * w + dx];
          if (u > v || (u === v && (dz < 0 || (dz === 0 && (dy < 0 || (dy === 0 && dx < 0)))))) { ok = false; break; }
        } }
      if (!ok) continue;
      const par = (a: number, b: number) => (a - 2 * v + b < 0 ? Math.max(-0.5, Math.min(0.5, (a - b) / (2 * (a - 2 * v + b)))) : 0);
      const ox = par(resp[i - 1], resp[i + 1]), oy = par(resp[i - w], resp[i + w]), oz = z > 0 && z < d - 1 ? par(resp[i - wh], resp[i + wh]) : 0;
      spots.push({ id: 0, frame, x: x + ox, y: y + oy, z: z + oz, q: v, r: rad });
    }
  }
  spots.sort((p, q) => q.q - p.q).forEach((s, i) => (s.id = startId + i));
  return spots;
}

/** Maximum-intensity projection of a z-stack given as a list of planes. */
export function mip(planes: Float32Array[]): Float32Array {
  const o = Float32Array.from(planes[0]); for (let k = 1; k < planes.length; k++) { const p = planes[k]; for (let i = 0; i < o.length; i++) if (p[i] > o[i]) o[i] = p[i]; } return o;
}

// ---------- intensity ----------
/**
 * Mean intensity of one channel inside a ball around a spot (radius `r` pixels in x/y, the same real size along z) and, if asked, the median of the
 * shell between 1.5 r and 2.5 r around it as the local background. Voxels are included when their centre lies inside.
 */
export function measureSpot(planes: Float32Array[], w: number, h: number, x: number, y: number, z: number, r: number, zRatio = 1, shell = false): { mean: number; bg: number; n: number } {
  const d = planes.length, ro = shell ? 2.5 * r : r, zr = Math.ceil(ro / zRatio);
  const inner: number[] = [], outer: number[] = [];
  for (let k = Math.max(0, Math.floor(z - zr)); k <= Math.min(d - 1, Math.ceil(z + zr)); k++) {
    const dz = (k - z) * zRatio, p = planes[k];
    for (let j = Math.max(0, Math.floor(y - ro)); j <= Math.min(h - 1, Math.ceil(y + ro)); j++) for (let i = Math.max(0, Math.floor(x - ro)); i <= Math.min(w - 1, Math.ceil(x + ro)); i++) {
      const rr = Math.hypot(i - x, j - y, d > 1 ? dz : 0);
      if (rr <= r) inner.push(p[j * w + i]); else if (shell && rr > 1.5 * r && rr <= ro) outer.push(p[j * w + i]);
    }
  }
  if (!inner.length) { const k = Math.min(d - 1, Math.max(0, Math.round(z))); inner.push(planes[k][Math.min(h - 1, Math.max(0, Math.round(y))) * w + Math.min(w - 1, Math.max(0, Math.round(x)))]); }
  return { mean: inner.reduce((a, b) => a + b, 0) / inner.length, bg: outer.length ? median(outer) : 0, n: inner.length };
}

// ---------- linking ----------
export type LinkOpts3 = { maxDist: number; maxGap: number; gapDist?: number; minLength: number; zRatio: number; divisions?: boolean; divDist?: number };
const d2s = (a: Spot3, b: Spot3, zr: number) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2 + ((a.z - b.z) * zr) ** 2;

/** Links two lists of points (x, y, z in pixels, z scaled by zRatio) one to one or to nothing, never farther apart than maxDist. */
export function linkSets3(A: Spot3[], B: Spot3[], maxDist: number, zRatio: number): number[] {
  const cand: [number, number, number][] = [], m2 = maxDist * maxDist;
  for (let i = 0; i < A.length; i++) for (let j = 0; j < B.length; j++) { const dd = d2s(A[i], B[j], zRatio); if (dd <= m2) cand.push([i, j, dd]); }
  return assignSparse(A.length, B.length, cand, 1.05 * m2);
}

/** Frame-to-frame linking in 3-D, gap closing, and (if asked) division and merge events. */
export function link3(frames: Spot3[][], o: LinkOpts3): { tracks: Track3[]; events: DivEvent[] } {
  const segs: Spot3[][] = [], at: (number | undefined)[][] = frames.map((f) => new Array(f.length));
  for (let t = 0; t < frames.length; t++) {
    const f = frames[t];
    if (t > 0 && frames[t - 1].length) {
      const m = linkSets3(frames[t - 1], f, o.maxDist, o.zRatio);
      m.forEach((j, i) => { if (j >= 0) { const sid = at[t - 1][i]!; segs[sid].push(f[j]); at[t][j] = sid; } });
    }
    f.forEach((s, j) => { if (at[t][j] === undefined) { segs.push([s]); at[t][j] = segs.length - 1; } });
  }
  if (o.maxGap > 0 && segs.length > 1) {
    const gd = o.gapDist ?? o.maxDist, n = segs.length, cand: [number, number, number][] = [];
    for (let i = 0; i < n; i++) { const e = segs[i][segs[i].length - 1];
      for (let j = 0; j < n; j++) { const s = segs[j][0], dt = s.frame - e.frame; if (i === j || dt < 2 || dt > o.maxGap + 1) continue; const dd = d2s(e, s, o.zRatio); if (dd <= gd * gd) cand.push([i, j, dd]); } }
    const next = assignSparse(n, n, cand, 1.05 * gd * gd), hasPrev = new Array(n).fill(false);
    next.forEach((j) => { if (j >= 0) hasPrev[j] = true; });
    const out: Spot3[][] = [];
    for (let i = 0; i < n; i++) if (!hasPrev[i]) { let k = i; const chain: Spot3[] = []; while (k >= 0) { chain.push(...segs[k]); k = next[k]; } out.push(chain); }
    segs.length = 0; segs.push(...out);
  }
  const kept = segs.filter((s) => s.length >= Math.max(1, o.minLength)).sort((a, b) => a[0].frame - b[0].frame || a[0].id - b[0].id);
  return o.divisions ? divide(kept, o) : { tracks: kept.map((spots, i) => ({ id: i + 1, spots, parents: [], children: [] })), events: [] };
}

/**
 * Division: a track that starts next to a spot in the middle of another track (which goes on in the same frame) is a second child of that spot,
 * so the mother is cut there and the two pieces that follow become its children. The mirror image, a track that ends next to the middle of another,
 * is a merge of two parents into one child. One mother spot takes at most one extra child, chosen by the best overall matching.
 */
function divide(tracks: Spot3[][], o: LinkOpts3): { tracks: Track3[]; events: DivEvent[] } {
  const dist = o.divDist ?? o.maxDist, zr = o.zRatio, minL = Math.max(1, o.minLength);
  const where = new Map<Spot3, [number, number]>(); tracks.forEach((t, ti) => t.forEach((s, p) => where.set(s, [ti, p])));
  const byFrame = new Map<number, Spot3[]>(); for (const t of tracks) for (const s of t) (byFrame.get(s.frame) ?? byFrame.set(s.frame, []).get(s.frame)!).push(s);
  const cuts = tracks.map(() => new Set<number>()); // cut after position p
  type Raw = { kind: 'split' | 'merge'; frame: number; from: [number, number][]; to: [number, number][] };
  const raw: Raw[] = [];
  const okCut = (ti: number, p: number) => p + 1 >= minL && tracks[ti].length - p - 1 >= minL;
  // splits: starts at frame f against middle spots of frame f-1
  for (const [f, list] of Array.from(byFrame.entries()).sort((a, b) => a[0] - b[0])) {
    const starts = list.filter((s) => where.get(s)![1] === 0), prev = (byFrame.get(f - 1) ?? []).filter((p) => { const [ti, k] = where.get(p)!; const nx = tracks[ti][k + 1]; return nx && nx.frame === f && okCut(ti, k); });
    if (starts.length && prev.length) {
      const cand: [number, number, number][] = [];
      starts.forEach((s, i) => prev.forEach((p, j) => { const [ti, k] = where.get(p)!, sib = tracks[ti][k + 1], dd = d2s(s, p, zr); if (where.get(s)![0] !== ti && dd <= dist * dist && d2s(s, sib, zr) <= 4 * dist * dist) cand.push([i, j, dd]); }));
      assignSparse(starts.length, prev.length, cand, 1.05 * dist * dist).forEach((j, i) => {
        if (j < 0) return; const [ti, k] = where.get(prev[j])!; if (cuts[ti].has(k)) return;
        cuts[ti].add(k); raw.push({ kind: 'split', frame: f, from: [[ti, k]], to: [[ti, k + 1], [where.get(starts[i])![0], 0]] });
      });
    }
  }
  // merges: ends at frame f against middle spots of frame f+1 that have a predecessor in frame f
  for (const [f, list] of Array.from(byFrame.entries()).sort((a, b) => a[0] - b[0])) {
    const ends = list.filter((s) => { const [ti, k] = where.get(s)!; return k === tracks[ti].length - 1; }), nxt = (byFrame.get(f + 1) ?? []).filter((q) => { const [ti, k] = where.get(q)!; const pr = tracks[ti][k - 1]; return k > 0 && pr.frame === f && okCut(ti, k - 1); });
    if (ends.length && nxt.length) {
      const cand: [number, number, number][] = [];
      ends.forEach((e, i) => nxt.forEach((q, j) => { const [ti, k] = where.get(q)!, sib = tracks[ti][k - 1], dd = d2s(e, q, zr); if (where.get(e)![0] !== ti && dd <= dist * dist && d2s(e, sib, zr) <= 4 * dist * dist) cand.push([i, j, dd]); }));
      assignSparse(ends.length, nxt.length, cand, 1.05 * dist * dist).forEach((j, i) => {
        if (j < 0) return; const [ti, k] = where.get(nxt[j])!; if (cuts[ti].has(k - 1)) return;
        cuts[ti].add(k - 1); raw.push({ kind: 'merge', frame: f + 1, from: [[ti, k - 1], [where.get(ends[i])![0], tracks[where.get(ends[i])![0]].length - 1]], to: [[ti, k]] });
      });
    }
  }
  // cut the tracks into pieces
  const pieceOf = (ti: number, p: number) => { let n = 0; for (const c of cuts[ti]) if (c < p) n++; return n; };
  const pieces: { spots: Spot3[]; parents: Set<number>; children: Set<number>; ti: number; n: number }[] = [], base: number[] = [];
  tracks.forEach((t, ti) => { base[ti] = pieces.length; const cs = Array.from(cuts[ti]).sort((a, b) => a - b); let s = 0; for (let n = 0; n <= cs.length; n++) { const e = n < cs.length ? cs[n] + 1 : t.length; pieces.push({ spots: t.slice(s, e), parents: new Set(), children: new Set(), ti, n }); s = e; } });
  const pid = (ti: number, p: number) => base[ti] + pieceOf(ti, p);
  const evs: { kind: 'split' | 'merge'; frame: number; parents: number[]; children: number[] }[] = [];
  for (const r of raw) {
    const par = r.from.map(([ti, p]) => pid(ti, p)), chi = r.to.map(([ti, p]) => pid(ti, p));
    for (const a of par) for (const b of chi) { pieces[a].children.add(b); pieces[b].parents.add(a); }
    evs.push({ kind: r.kind, frame: r.frame, parents: par, children: chi });
  }
  const order = pieces.map((_, i) => i).sort((a, b) => pieces[a].spots[0].frame - pieces[b].spots[0].frame || pieces[a].spots[0].id - pieces[b].spots[0].id), idOf = new Map<number, number>();
  order.forEach((p, i) => idOf.set(p, i + 1));
  const out: Track3[] = order.map((p) => ({ id: idOf.get(p)!, spots: pieces[p].spots, parents: Array.from(pieces[p].parents, (q) => idOf.get(q)!).sort((a, b) => a - b), children: Array.from(pieces[p].children, (q) => idOf.get(q)!).sort((a, b) => a - b) }));
  const events: DivEvent[] = evs.map((e) => ({ kind: e.kind, frame: e.frame, parents: e.parents.map((p) => idOf.get(p)!).sort((a, b) => a - b), children: e.children.map((p) => idOf.get(p)!).sort((a, b) => a - b) })).sort((a, b) => a.frame - b.frame || a.parents[0] - b.parents[0]);
  return { tracks: out, events };
}

// ---------- statistics ----------
export type Cal3 = { px: number; dt: number; zs: number };
export type MsdPoint3 = { lag: number; tau: number; msd: number; n: number; sem: number };
export type TrackStat3 = {
  id: number; n: number; start: number; end: number; duration: number; path: number; net: number; straight: number; speed: number; maxSpeed: number;
  x0: number; y0: number; z0: number; x1: number; y1: number; z1: number; alpha: number; D: number; msdFit: number; parents: number[]; children: number[];
};
/** Time-averaged MSD of one track over any number of coordinate arrays (physical units). Pairs are taken at exactly that frame difference. */
export function trackMsdN(coords: number[][], frames: number[], maxLag: number): { lag: number; msd: number; n: number; sq: number[] }[] {
  const byFrame = new Map<number, number>(); frames.forEach((f, i) => byFrame.set(f, i));
  const out: { lag: number; msd: number; n: number; sq: number[] }[] = [];
  for (let L = 1; L <= maxLag; L++) {
    const sq: number[] = [];
    for (let i = 0; i < frames.length; i++) { const j = byFrame.get(frames[i] + L); if (j !== undefined) sq.push(coords.reduce((a, c) => a + (c[j] - c[i]) ** 2, 0)); }
    if (sq.length) out.push({ lag: L, msd: sq.reduce((a, b) => a + b, 0) / sq.length, n: sq.length, sq });
  }
  return out;
}
/** Subtracts the average step of all tracks in every frame (x, y and z), as removeDrift does in 2-D. */
export function removeDrift3(tracks: Track3[]): Map<Spot3, [number, number, number]> {
  const sum = new Map<number, [number, number, number, number]>();
  for (const t of tracks) for (let i = 1; i < t.spots.length; i++) { const a = t.spots[i - 1], b = t.spots[i]; if (b.frame - a.frame !== 1) continue; const s = sum.get(b.frame) ?? [0, 0, 0, 0]; s[0] += b.x - a.x; s[1] += b.y - a.y; s[2] += b.z - a.z; s[3]++; sum.set(b.frame, s); }
  const cum = new Map<number, [number, number, number]>(), first = Math.min(...tracks.flatMap((t) => t.spots.map((s) => s.frame))), last = Math.max(...tracks.flatMap((t) => t.spots.map((s) => s.frame)));
  let cx = 0, cy = 0, cz = 0; cum.set(first, [0, 0, 0]);
  for (let f = first + 1; f <= last; f++) { const s = sum.get(f); if (s) { cx += s[0] / s[3]; cy += s[1] / s[3]; cz += s[2] / s[3]; } cum.set(f, [cx, cy, cz]); }
  const out = new Map<Spot3, [number, number, number]>();
  for (const t of tracks) for (const s of t.spots) { const c = cum.get(s.frame) ?? [0, 0, 0]; out.set(s, [s.x - c[0], s.y - c[1], s.z - c[2]]); }
  return out;
}
/** Speed, straightness and MSD of 3-D tracks. dims = 3 gives MSD = 6 D tau^alpha, dims = 2 uses x and y only (4 D tau). */
export function analyse3(tracks: Track3[], cal: Cal3, drift = false, dims: 2 | 3 = 3): { stats: TrackStat3[]; ensemble: MsdPoint3[]; ensFit: { alpha: number; Dalpha: number; D: number } } {
  const pos = drift && tracks.length ? removeDrift3(tracks) : null, stats: TrackStat3[] = [], pool = new Map<number, number[]>(), kD = 4 / (2 * dims);
  for (const t of tracks) {
    const P = t.spots.map((s) => (pos ? pos.get(s)! : [s.x, s.y, s.z])), xs = P.map((p) => p[0] * cal.px), ys = P.map((p) => p[1] * cal.px), zs = P.map((p) => (dims === 3 ? p[2] * cal.zs : 0));
    const fr = t.spots.map((s) => s.frame), n = t.spots.length; let path = 0, maxSp = 0;
    for (let i = 1; i < n; i++) { const dd = Math.hypot(xs[i] - xs[i - 1], ys[i] - ys[i - 1], zs[i] - zs[i - 1]); path += dd; maxSp = Math.max(maxSp, dd / ((fr[i] - fr[i - 1]) * cal.dt)); }
    const net = Math.hypot(xs[n - 1] - xs[0], ys[n - 1] - ys[0], zs[n - 1] - zs[0]), dur = (fr[n - 1] - fr[0]) * cal.dt, co = dims === 3 ? [xs, ys, zs] : [xs, ys];
    let alpha = NaN, D = NaN, k = 0;
    if (n >= 5) {
      const m = trackMsdN(co, fr, fitLags(n)), f = msdFit(m.map((a) => a.lag * cal.dt), m.map((a) => a.msd)); alpha = f.alpha; D = f.D * kD; k = m.length;
      for (const a of trackMsdN(co, fr, n - 1)) { const e = pool.get(a.lag) ?? []; e.push(...a.sq); pool.set(a.lag, e); }
    }
    stats.push({ id: t.id, n, start: fr[0], end: fr[n - 1], duration: dur, path, net, straight: path > 0 ? net / path : NaN, speed: dur > 0 ? path / dur : NaN, maxSpeed: maxSp, x0: xs[0], y0: ys[0], z0: zs[0], x1: xs[n - 1], y1: ys[n - 1], z1: zs[n - 1], alpha, D, msdFit: k, parents: t.parents, children: t.children });
  }
  const ensemble: MsdPoint3[] = [];
  for (const lag of Array.from(pool.keys()).sort((a, b) => a - b)) {
    const sq = pool.get(lag)!, n = sq.length, mean = sq.reduce((a, b) => a + b, 0) / n, sd = n > 1 ? Math.sqrt(sq.reduce((a, b) => a + (b - mean) ** 2, 0) / (n - 1)) : NaN;
    if (n >= 5) ensemble.push({ lag, tau: lag * cal.dt, msd: mean, n, sem: sd / Math.sqrt(n) });
  }
  const m = ensemble.slice(0, Math.max(3, Math.ceil(ensemble.length / 3))), f = msdFit(m.map((a) => a.tau), m.map((a) => a.msd));
  return { stats, ensemble, ensFit: { alpha: f.alpha, Dalpha: f.Dalpha * kD, D: f.D * kD } };
}

// ---------- co-movement of two channels ----------
export type CoRow = { id: number; partner: number; overlap: number; closeFrac: number; meanDist: number; cosine: number };
/**
 * For every track of channel A, the track of channel B that stays closest to it over the frames they share: the share of those frames in which the two spots are
 * within `dist` pixels, the mean distance, and the cosine of the angle between their step vectors (1 = they move together, 0 = unrelated, -1 = opposite).
 * A track pair needs at least `minOverlap` shared frames. partner = 0 means no track of B qualified.
 */
export function coMovement(A: Track3[], B: Track3[], o: { dist: number; zRatio: number; minOverlap: number }): CoRow[] {
  const mapB = B.map((b) => ({ id: b.id, m: new Map(b.spots.map((s) => [s.frame, s] as const)) }));
  return A.map((a) => {
    let best: CoRow = { id: a.id, partner: 0, overlap: 0, closeFrac: NaN, meanDist: NaN, cosine: NaN };
    for (const b of mapB) {
      const sh = a.spots.filter((s) => b.m.has(s.frame)); if (sh.length < o.minOverlap) continue;
      const dd = sh.map((s) => Math.sqrt(d2s(s, b.m.get(s.frame)!, o.zRatio))), close = dd.filter((v) => v <= o.dist).length / dd.length, md = dd.reduce((p, q) => p + q, 0) / dd.length;
      let dot = 0, na = 0, nb = 0;
      for (let i = 1; i < sh.length; i++) { if (sh[i].frame - sh[i - 1].frame !== 1) continue; const p = sh[i - 1], q = sh[i], p2 = b.m.get(p.frame)!, q2 = b.m.get(q.frame)!, u = [q.x - p.x, q.y - p.y, (q.z - p.z) * o.zRatio], v = [q2.x - p2.x, q2.y - p2.y, (q2.z - p2.z) * o.zRatio];
        dot += u[0] * v[0] + u[1] * v[1] + u[2] * v[2]; na += u[0] ** 2 + u[1] ** 2 + u[2] ** 2; nb += v[0] ** 2 + v[1] ** 2 + v[2] ** 2; }
      const row: CoRow = { id: a.id, partner: b.id, overlap: sh.length, closeFrac: close, meanDist: md, cosine: na > 0 && nb > 0 ? dot / Math.sqrt(na * nb) : NaN };
      if (!best.partner || row.closeFrac > best.closeFrac || (row.closeFrac === best.closeFrac && row.meanDist < best.meanDist)) best = row;
    }
    return best;
  });
}

// ---------- synthetic 3-D, two-channel example with one division ----------
function rng(seed: number) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export type Example3 = { w: number; h: number; d: number; frames: number; channels: number; planes: Float32Array[]; truth: { id: number; parent: number; t0: number; pts: { x: number; y: number; z: number }[] }[]; zRatio: number };
/**
 * Blobs doing a random walk in a z-stack (channel 1), one of which divides at frame `divide` into two that move apart; channel 2 shows the same cells with an
 * intensity that rises and falls in time (so a ratio over time can be drawn) plus `extra` blobs that move on their own. Planes come in ImageJ order: channel fastest, then slice, then time.
 */
export function exampleMovie3d(o: { w?: number; h?: number; d?: number; frames?: number; n?: number; seed?: number; step?: number; zRatio?: number; divide?: number; extra?: number; noise?: number; peak?: number; sigma?: number } = {}): Example3 {
  const w = o.w ?? 80, h = o.h ?? 72, d = o.d ?? 10, T = o.frames ?? 12, n = o.n ?? 5, step = o.step ?? 0.8, zr = o.zRatio ?? 2, sg = o.sigma ?? 2, noise = o.noise ?? 3, peak = o.peak ?? 100, R = rng(o.seed ?? 5), tdiv = o.divide ?? 6, extra = o.extra ?? 2;
  const gauss = () => Math.sqrt(-2 * Math.log(1 - R())) * Math.cos(2 * Math.PI * R());
  type P = { id: number; parent: number; x: number; y: number; z: number; t0: number; alive: boolean; phase: number; ch1: boolean; vx: number; vy: number; pts: { x: number; y: number; z: number }[] };
  const ps: P[] = []; let nextId = 1;
  const place = (count: number, ch1: boolean) => { for (let i = 0, tries = 0; i < count && tries < 5000; tries++) { const x = 12 + R() * (w - 24), y = 12 + R() * (h - 24), z = 2.5 + R() * (d - 5); if (ps.every((p) => Math.hypot(p.x - x, p.y - y, (p.z - z) * zr) > 18)) { ps.push({ id: nextId++, parent: 0, x, y, z, t0: 0, alive: true, phase: R() * 6.28, ch1, vx: 0, vy: 0, pts: [] }); i++; } } };
  place(n, true); place(extra, false);
  const planes: Float32Array[] = [];
  const addBlob = (img: Float32Array, p: { x: number; y: number; z: number }, amp: number) => {
    const sz = sg / zr, x0 = Math.floor(p.x - 4 * sg), x1 = Math.ceil(p.x + 4 * sg), y0 = Math.floor(p.y - 4 * sg), y1 = Math.ceil(p.y + 4 * sg), z0 = Math.floor(p.z - 4 * sz), z1 = Math.ceil(p.z + 4 * sz);
    for (let z = Math.max(0, z0); z <= Math.min(d - 1, z1); z++) for (let y = Math.max(0, y0); y <= Math.min(h - 1, y1); y++) for (let x = Math.max(0, x0); x <= Math.min(w - 1, x1); x++)
      img[(z * h + y) * w + x] += amp * Math.exp(-((x - p.x) ** 2 + (y - p.y) ** 2) / (2 * sg * sg) - (z - p.z) ** 2 / (2 * sz * sz));
  };

  for (let t = 0; t < T; t++) {
    if (t === tdiv && ps.some((p) => p.ch1)) {
      const m = ps.find((p) => p.ch1 && p.alive)!; m.alive = false;
      const ang = 2 * Math.PI * R();
      for (const sgn of [1, -1]) { const c: P = { id: nextId++, parent: m.id, x: m.x + sgn * 4 * Math.cos(ang), y: m.y + sgn * 4 * Math.sin(ang), z: m.z, t0: t, alive: true, phase: m.phase, ch1: true, vx: sgn * Math.cos(ang), vy: sgn * Math.sin(ang), pts: [] }; ps.push(c); }
    }
    for (const p of ps) if (p.alive && t > 0 && p.t0 < t) { p.x = Math.min(w - 8, Math.max(8, p.x + step * gauss() + p.vx)); p.y = Math.min(h - 8, Math.max(8, p.y + step * gauss() + p.vy)); p.z = Math.min(d - 2, Math.max(1, p.z + (step / zr) * gauss())); }
    const c1 = new Float32Array(w * h * d), c2 = new Float32Array(w * h * d);
    for (let i = 0; i < c1.length; i++) { c1[i] = 20 + noise * gauss(); c2[i] = 10 + noise * gauss(); }
    for (const p of ps) if (p.alive) {
      p.pts.push({ x: p.x, y: p.y, z: p.z });
      if (p.ch1) addBlob(c1, p, peak);
      addBlob(c2, p, p.ch1 ? 0.6 * peak * (1 + 0.5 * Math.sin(p.phase + t * 0.6)) : peak * 0.9);
    }
    for (let z = 0; z < d; z++) { planes.push(c1.subarray(z * w * h, (z + 1) * w * h).slice()); planes.push(c2.subarray(z * w * h, (z + 1) * w * h).slice()); }
  }
  const truth = ps.map((p) => ({ id: p.id, parent: p.parent, t0: p.t0, pts: p.pts }));
  return { w, h, d, frames: T, channels: 2, planes, truth, zRatio: zr };
}
