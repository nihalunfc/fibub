// Cell tracker maths (plain TypeScript, no DOM): spot detection (LoG, DoG, threshold), frame-to-frame linking and gap
// closing by linear assignment (Jaqaman et al. 2008, Nature Methods 5:695), track statistics and mean squared displacement.
export type Spot = { id: number; frame: number; x: number; y: number; q: number; r: number };
export type Method = 'log' | 'dog' | 'threshold';
export type DetectOpts = { method: Method; diameter: number; threshold: number; bright: boolean; minArea?: number };

// ---------- images ----------
/** Gaussian blur, separable, edges reflected. */
export function gaussBlur(src: Float32Array, w: number, h: number, sigma: number): Float32Array {
  if (!(sigma > 0)) return Float32Array.from(src);
  const R = Math.max(1, Math.round(3 * sigma)), k = new Float32Array(2 * R + 1); let s = 0;
  for (let i = -R; i <= R; i++) { k[i + R] = Math.exp(-(i * i) / (2 * sigma * sigma)); s += k[i + R]; }
  for (let i = 0; i < k.length; i++) k[i] /= s;
  const refl = (i: number, n: number) => { if (n === 1) return 0; const p = 2 * n - 2; i = ((i % p) + p) % p; return i < n ? i : p - i; };
  const tmp = new Float32Array(w * h), out = new Float32Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let a = 0; for (let i = -R; i <= R; i++) a += k[i + R] * src[y * w + refl(x + i, w)]; tmp[y * w + x] = a; }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let a = 0; for (let i = -R; i <= R; i++) a += k[i + R] * tmp[refl(y + i, h) * w + x]; out[y * w + x] = a; }
  return out;
}
export function median(v: ArrayLike<number>): number {
  const a = Array.from(v).filter(Number.isFinite).sort((p, q) => p - q), n = a.length;
  return n ? (n % 2 ? a[(n - 1) / 2] : (a[n / 2 - 1] + a[n / 2]) / 2) : NaN;
}
/** Robust noise of a response image: 1.4826 x the median absolute deviation. */
export function robustSigma(v: ArrayLike<number>): number { const m = median(v); return 1.4826 * median(Array.from(v, (x) => Math.abs(x - m))); }

/** Scale-normalised Laplacian of Gaussian (bright blobs positive): -sigma^2 * laplacian(G_sigma * I). */
export function logResponse(img: Float32Array, w: number, h: number, sigma: number): Float32Array {
  const b = gaussBlur(img, w, h, sigma), o = new Float32Array(w * h), s2 = sigma * sigma;
  const at = (x: number, y: number) => b[Math.min(h - 1, Math.max(0, y)) * w + Math.min(w - 1, Math.max(0, x))];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) o[y * w + x] = -s2 * (at(x - 1, y) + at(x + 1, y) + at(x, y - 1) + at(x, y + 1) - 4 * at(x, y));
  return o;
}
/** Difference of Gaussians: G_sigma - G_(1.6 sigma). Bright blobs positive. */
export function dogResponse(img: Float32Array, w: number, h: number, sigma: number): Float32Array {
  const a = gaussBlur(img, w, h, sigma), b = gaussBlur(img, w, h, 1.6 * sigma), o = new Float32Array(w * h);
  for (let i = 0; i < o.length; i++) o[i] = a[i] - b[i];
  return o;
}
/** Otsu threshold of a grey image (256 bins between its extremes). */
export function otsu(v: ArrayLike<number>): number {
  let lo = Infinity, hi = -Infinity; for (let i = 0; i < v.length; i++) { if (v[i] < lo) lo = v[i]; if (v[i] > hi) hi = v[i]; }
  if (!(hi > lo)) return lo;
  const hist = new Float64Array(256); for (let i = 0; i < v.length; i++) hist[Math.min(255, Math.floor(((v[i] - lo) / (hi - lo)) * 256))]++;
  let tot = 0, sum = 0; for (let i = 0; i < 256; i++) { tot += hist[i]; sum += i * hist[i]; }
  let wB = 0, sB = 0, best = -1, bt = 0;
  for (let t = 0; t < 256; t++) { wB += hist[t]; if (!wB) continue; const wF = tot - wB; if (!wF) break; sB += t * hist[t]; const d = sB / wB - (sum - sB) / wF, bv = wB * wF * d * d; if (bv > best) { best = bv; bt = t; } }
  return lo + ((bt + 1) / 256) * (hi - lo);
}

/** Spots of one frame. `threshold` is in noise units for LoG and DoG (robust sigma of the response) and in grey levels for the plain threshold (NaN = Otsu). */
export function detect(img: Float32Array, w: number, h: number, o: DetectOpts, frame = 0, startId = 0): Spot[] {
  const src = o.bright ? img : img.map((x) => -x) as Float32Array, spots: Spot[] = [], rad = Math.max(1, o.diameter / 2);
  if (o.method === 'threshold') {
    const thr = Number.isFinite(o.threshold) ? o.threshold : otsu(src), lab = new Int32Array(w * h), minA = o.minArea ?? 4; let n = 0;
    const stack: number[] = [];
    for (let i = 0; i < w * h; i++) {
      if (lab[i] || !(src[i] > thr)) continue;
      n++; let sx = 0, sy = 0, sw = 0, cnt = 0, peak = -Infinity; stack.push(i); lab[i] = n;
      while (stack.length) {
        const p = stack.pop()!, x = p % w, y = (p - x) / w, v = src[p] - thr; sx += x * v; sy += y * v; sw += v; cnt++; if (src[p] > peak) peak = src[p];
        if (x > 0 && !lab[p - 1] && src[p - 1] > thr) { lab[p - 1] = n; stack.push(p - 1); }
        if (x < w - 1 && !lab[p + 1] && src[p + 1] > thr) { lab[p + 1] = n; stack.push(p + 1); }
        if (y > 0 && !lab[p - w] && src[p - w] > thr) { lab[p - w] = n; stack.push(p - w); }
        if (y < h - 1 && !lab[p + w] && src[p + w] > thr) { lab[p + w] = n; stack.push(p + w); }
      }
      if (cnt >= minA && sw > 0) spots.push({ id: 0, frame, x: sx / sw, y: sy / sw, q: peak, r: Math.sqrt(cnt / Math.PI) });
    }
  } else {
    const sigma = rad / Math.SQRT2, resp = o.method === 'log' ? logResponse(src, w, h, sigma) : dogResponse(src, w, h, sigma);
    const noise = robustSigma(resp), med = median(resp), cut = med + Math.max(0, o.threshold) * (noise || 1e-12);
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x, v = resp[i]; if (!(v > cut)) continue;
      let ok = true;
      for (let dy = -1; dy <= 1 && ok; dy++) for (let dx = -1; dx <= 1; dx++) { if ((dx || dy) && (resp[i + dy * w + dx] > v || (resp[i + dy * w + dx] === v && (dy < 0 || (dy === 0 && dx < 0))))) { ok = false; break; } }
      if (!ok) continue;
      const a = resp[i - 1], b = resp[i + 1], c = resp[i - w], d = resp[i + w];
      const dx = a - 2 * v + b < 0 ? Math.max(-0.5, Math.min(0.5, (a - b) / (2 * (a - 2 * v + b)))) : 0, dy = c - 2 * v + d < 0 ? Math.max(-0.5, Math.min(0.5, (c - d) / (2 * (c - 2 * v + d)))) : 0;
      spots.push({ id: 0, frame, x: x + dx, y: y + dy, q: v, r: rad });
    }
  }
  spots.sort((p, q) => q.q - p.q).forEach((s, i) => (s.id = startId + i));
  return spots;
}

// ---------- linear assignment ----------
/** Minimum-cost assignment of an n x n matrix (Hungarian algorithm, O(n^3)). Returns col for each row and the total cost. */
export function hungarian(cost: number[][]): { assign: number[]; total: number } {
  const n = cost.length; if (!n) return { assign: [], total: 0 };
  const u = new Float64Array(n + 1), v = new Float64Array(n + 1), p = new Int32Array(n + 1), way = new Int32Array(n + 1);
  for (let i = 1; i <= n; i++) {
    p[0] = i; let j0 = 0; const minv = new Float64Array(n + 1).fill(Infinity), used = new Uint8Array(n + 1);
    do {
      used[j0] = 1; const i0 = p[j0]; let delta = Infinity, j1 = 0;
      for (let j = 1; j <= n; j++) if (!used[j]) { const cur = cost[i0 - 1][j - 1] - u[i0] - v[j]; if (cur < minv[j]) { minv[j] = cur; way[j] = j0; } if (minv[j] < delta) { delta = minv[j]; j1 = j; } }
      for (let j = 0; j <= n; j++) { if (used[j]) { u[p[j]] += delta; v[j] -= delta; } else minv[j] -= delta; }
      j0 = j1;
    } while (p[j0] !== 0);
    do { const j1 = way[j0]; p[j0] = p[j1]; j0 = j1; } while (j0);
  }
  const assign = new Array(n).fill(-1); let total = 0;
  for (let j = 1; j <= n; j++) { assign[p[j] - 1] = j - 1; total += cost[p[j] - 1][j - 1]; }
  return { assign, total };
}

const BIG = 1e12;
/** One-to-one matching of A to B from candidate pairs [i, j, cost], with the option of leaving a point unmatched at cost `alt` (Jaqaman's augmented matrix). The candidate graph is cut into connected pieces and each is solved on its own, so thousands of spots stay fast. Returns for each A the index in B or -1. */
export function assignSparse(nA: number, nB: number, cand: [number, number, number][], alt: number): number[] {
  const out = new Array(nA).fill(-1), par = Array.from({ length: nA + nB }, (_, i) => i);
  const find = (x: number): number => { while (par[x] !== x) { par[x] = par[par[x]]; x = par[x]; } return x; };
  for (const [i, j] of cand) { const a = find(i), b = find(nA + j); if (a !== b) par[a] = b; }
  const groups = new Map<number, [number, number, number][]>();
  for (const c of cand) { const g = find(c[0]); (groups.get(g) ?? groups.set(g, []).get(g)!).push(c); }
  for (const list of groups.values()) {
    const ri = new Map<number, number>(), cj = new Map<number, number>(), rows: number[] = [], cols: number[] = [];
    for (const [i, j] of list) { if (!ri.has(i)) { ri.set(i, rows.length); rows.push(i); } if (!cj.has(j)) { cj.set(j, cols.length); cols.push(j); } }
    const n = rows.length, m = cols.length, N = n + m, C: number[][] = [];
    for (let i = 0; i < N; i++) C.push(new Array(N).fill(BIG));
    for (const [i, j, c] of list) { C[ri.get(i)!][cj.get(j)!] = c; C[n + cj.get(j)!][m + ri.get(i)!] = Math.max(c, 1e-12); }
    for (let i = 0; i < n; i++) C[i][m + i] = alt;
    for (let j = 0; j < m; j++) C[n + j][j] = alt;
    const { assign } = hungarian(C);
    for (let i = 0; i < n; i++) if (assign[i] < m && C[i][assign[i]] < BIG) out[rows[i]] = cols[assign[i]];
  }
  return out;
}
/** Links two lists of points one to one (or to nothing) at a squared-distance cost, never farther apart than maxDist. Returns for each of A the index in B or -1. */
export function linkSets(A: [number, number][], B: [number, number][], maxDist: number): number[] {
  const cand: [number, number, number][] = [], m2 = maxDist * maxDist;
  for (let i = 0; i < A.length; i++) for (let j = 0; j < B.length; j++) { const d2 = (A[i][0] - B[j][0]) ** 2 + (A[i][1] - B[j][1]) ** 2; if (d2 <= m2) cand.push([i, j, d2]); }
  return assignSparse(A.length, B.length, cand, 1.05 * m2);
}

export type Track = { id: number; spots: Spot[] };
export type LinkOpts = { maxDist: number; maxGap: number; gapDist?: number; minLength: number };

/** Frame-to-frame linking, then gap closing between track ends and starts (up to maxGap missing frames). */
export function link(frames: Spot[][], o: LinkOpts): Track[] {
  const segs: Spot[][] = [], at: (number | undefined)[][] = frames.map((f) => new Array(f.length));
  for (let t = 0; t < frames.length; t++) {
    const f = frames[t];
    if (t === 0 || !frames[t - 1].length) { /* new segments below */ }
    else {
      const m = linkSets(frames[t - 1].map((s) => [s.x, s.y]), f.map((s) => [s.x, s.y]), o.maxDist);
      m.forEach((j, i) => { if (j >= 0) { const sid = at[t - 1][i]!; segs[sid].push(f[j]); at[t][j] = sid; } });
    }
    f.forEach((s, j) => { if (at[t][j] === undefined) { segs.push([s]); at[t][j] = segs.length - 1; } });
  }
  // gap closing
  if (o.maxGap > 0 && segs.length > 1) {
    const gd = o.gapDist ?? o.maxDist, n = segs.length, cand: [number, number, number][] = [];
    for (let i = 0; i < n; i++) { const e = segs[i][segs[i].length - 1];
      for (let j = 0; j < n; j++) { const s = segs[j][0], dt = s.frame - e.frame; if (i === j || dt < 2 || dt > o.maxGap + 1) continue; const d2 = (e.x - s.x) ** 2 + (e.y - s.y) ** 2; if (d2 <= gd * gd) cand.push([i, j, d2]); } }
    const next = assignSparse(n, n, cand, 1.05 * gd * gd), hasPrev = new Array(n).fill(false);
    next.forEach((j) => { if (j >= 0) hasPrev[j] = true; });
    const out: Spot[][] = [];
    for (let i = 0; i < n; i++) if (!hasPrev[i]) { let k = i; const chain: Spot[] = []; while (k >= 0) { chain.push(...segs[k]); k = next[k]; } out.push(chain); }
    segs.length = 0; segs.push(...out);
  }
  return segs.filter((s) => s.length >= Math.max(1, o.minLength)).sort((a, b) => a[0].frame - b[0].frame || a[0].id - b[0].id).map((spots, i) => ({ id: i + 1, spots }));
}

// ---------- statistics ----------
export type Cal = { px: number; dt: number };
export type MsdPoint = { lag: number; tau: number; msd: number; n: number; sem: number };
export type TrackStat = {
  id: number; n: number; start: number; end: number; duration: number; path: number; net: number; straight: number; speed: number; maxSpeed: number;
  x0: number; y0: number; x1: number; y1: number; alpha: number; D: number; msdFit: number;
};
/** Time-averaged MSD of one track (positions already in physical units), lags in frames. Pairs are taken at exactly that frame difference. */
export function trackMsd(xs: number[], ys: number[], frames: number[], maxLag: number): { lag: number; msd: number; n: number; sq: number[] }[] {
  const byFrame = new Map<number, number>(); frames.forEach((f, i) => byFrame.set(f, i));
  const out: { lag: number; msd: number; n: number; sq: number[] }[] = [];
  for (let L = 1; L <= maxLag; L++) {
    const sq: number[] = [];
    for (let i = 0; i < frames.length; i++) { const j = byFrame.get(frames[i] + L); if (j !== undefined) sq.push((xs[j] - xs[i]) ** 2 + (ys[j] - ys[i]) ** 2); }
    if (sq.length) out.push({ lag: L, msd: sq.reduce((a, b) => a + b, 0) / sq.length, n: sq.length, sq });
  }
  return out;
}
/** Least squares of y on x. */
export function linFit(x: number[], y: number[]): { a: number; b: number } {
  const n = x.length, mx = x.reduce((s, v) => s + v, 0) / n, my = y.reduce((s, v) => s + v, 0) / n; let sxx = 0, sxy = 0;
  for (let i = 0; i < n; i++) { sxx += (x[i] - mx) ** 2; sxy += (x[i] - mx) * (y[i] - my); }
  const b = sxx ? sxy / sxx : NaN; return { a: my - b * mx, b };
}
/** MSD = 4 D tau^alpha by a straight line through the log-log points; also D from MSD = 4 D tau through the origin. */
export function msdFit(tau: number[], msd: number[]): { alpha: number; Dalpha: number; D: number } {
  const k = tau.length; if (k < 2) return { alpha: NaN, Dalpha: NaN, D: NaN };
  const f = linFit(tau.map(Math.log), msd.map(Math.log)); let num = 0, den = 0;
  for (let i = 0; i < k; i++) { num += tau[i] * msd[i]; den += tau[i] * tau[i]; }
  return { alpha: f.b, Dalpha: Math.exp(f.a) / 4, D: num / den / 4 };
}
/** Number of lags used to fit a track of n spots: a quarter of the track, at least 3. */
export const fitLags = (n: number) => Math.min(n - 2, Math.max(3, Math.floor(n / 4)));

export function removeDrift(tracks: Track[]): Map<Spot, [number, number]> {
  const sum = new Map<number, [number, number, number]>();
  for (const t of tracks) for (let i = 1; i < t.spots.length; i++) { const a = t.spots[i - 1], b = t.spots[i]; if (b.frame - a.frame !== 1) continue; const s = sum.get(b.frame) ?? [0, 0, 0]; s[0] += b.x - a.x; s[1] += b.y - a.y; s[2]++; sum.set(b.frame, s); }
  const frames = Array.from(sum.keys()).sort((a, b) => a - b), cum = new Map<number, [number, number]>(); let cx = 0, cy = 0;
  const first = Math.min(...tracks.flatMap((t) => t.spots.map((s) => s.frame))); cum.set(first, [0, 0]);
  for (let f = first + 1; f <= Math.max(...frames, first); f++) { const s = sum.get(f); if (s) { cx += s[0] / s[2]; cy += s[1] / s[2]; } cum.set(f, [cx, cy]); }
  const out = new Map<Spot, [number, number]>();
  for (const t of tracks) for (const s of t.spots) { const c = cum.get(s.frame) ?? [0, 0]; out.set(s, [s.x - c[0], s.y - c[1]]); }
  return out;
}

export function analyse(tracks: Track[], cal: Cal, drift = false): { stats: TrackStat[]; ensemble: MsdPoint[]; ensFit: { alpha: number; Dalpha: number; D: number } } {
  const pos = drift && tracks.length ? removeDrift(tracks) : null, stats: TrackStat[] = [], pool = new Map<number, number[]>(), perTrack = new Map<number, number[]>();
  for (const t of tracks) {
    const P = t.spots.map((s) => (pos ? pos.get(s)! : [s.x, s.y])), xs = P.map((p) => p[0] * cal.px), ys = P.map((p) => p[1] * cal.px), fr = t.spots.map((s) => s.frame), n = t.spots.length;
    let path = 0, maxSp = 0; for (let i = 1; i < n; i++) { const d = Math.hypot(xs[i] - xs[i - 1], ys[i] - ys[i - 1]); path += d; maxSp = Math.max(maxSp, d / ((fr[i] - fr[i - 1]) * cal.dt)); }
    const net = Math.hypot(xs[n - 1] - xs[0], ys[n - 1] - ys[0]), dur = (fr[n - 1] - fr[0]) * cal.dt;
    let alpha = NaN, D = NaN, k = 0;
    if (n >= 5) {
      const m = trackMsd(xs, ys, fr, fitLags(n)), f = msdFit(m.map((a) => a.lag * cal.dt), m.map((a) => a.msd)); alpha = f.alpha; D = f.D; k = m.length;
      for (const a of trackMsd(xs, ys, fr, n - 1)) { const e = pool.get(a.lag) ?? []; e.push(...a.sq); pool.set(a.lag, e); const q = perTrack.get(a.lag) ?? []; q.push(a.msd); perTrack.set(a.lag, q); }
    }
    stats.push({ id: t.id, n, start: fr[0], end: fr[n - 1], duration: dur, path, net, straight: path > 0 ? net / path : NaN, speed: dur > 0 ? path / dur : NaN, maxSpeed: maxSp, x0: xs[0], y0: ys[0], x1: xs[n - 1], y1: ys[n - 1], alpha, D, msdFit: k });
  }
  const ensemble: MsdPoint[] = [];
  for (const lag of Array.from(pool.keys()).sort((a, b) => a - b)) {
    const sq = pool.get(lag)!, n = sq.length, mean = sq.reduce((a, b) => a + b, 0) / n, sd = n > 1 ? Math.sqrt(sq.reduce((a, b) => a + (b - mean) ** 2, 0) / (n - 1)) : NaN;
    if (n >= 5) ensemble.push({ lag, tau: lag * cal.dt, msd: mean, n, sem: sd / Math.sqrt(n) });
  }
  const m = ensemble.slice(0, Math.max(3, Math.ceil(ensemble.length / 3)));
  return { stats, ensemble, ensFit: msdFit(m.map((a) => a.tau), m.map((a) => a.msd)) };
}

// ---------- synthetic example ----------
function rng(seed: number) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
/** Particles doing a random walk plus drift on a noisy background: truth positions are returned so that the checks can compare. */
export function exampleMovie(o: { w?: number; h?: number; frames?: number; n?: number; seed?: number; step?: number; drift?: [number, number]; sigma?: number; noise?: number; peak?: number; movers?: boolean } = {}) {
  const w = o.w ?? 160, h = o.h ?? 120, T = o.frames ?? 30, n = o.n ?? 14, step = o.step ?? 1.2, sg = o.sigma ?? 2, noise = o.noise ?? 4, peak = o.peak ?? 120, R = rng(o.seed ?? 7);
  const gauss = () => Math.sqrt(-2 * Math.log(1 - R())) * Math.cos(2 * Math.PI * R());
  const dr = o.drift ?? [0.6, 0.15], truth: { x: number; y: number }[][] = [];
  const P: { x: number; y: number; vx: number; vy: number }[] = [], movers = o.movers ?? true;
  for (let i = 0, tries = 0; i < n && tries < 5000; tries++) { const x = 15 + R() * (w - 30), y = 15 + R() * (h - 30); if (P.every((p) => Math.hypot(p.x - x, p.y - y) > 28)) { P.push({ x, y, vx: movers && i % 3 === 0 ? 1.0 : 0, vy: movers && i % 3 === 0 ? R() - 0.5 : 0 }); i++; } }
  const frames: Float32Array[] = [];
  for (let t = 0; t < T; t++) {
    const img = new Float32Array(w * h); for (let i = 0; i < img.length; i++) img[i] = 20 + noise * gauss();
    const fr: { x: number; y: number }[] = [];
    for (const p of P) {
      if (t > 0) { p.x += step * gauss() + dr[0] + p.vx; p.y += step * gauss() + dr[1] + p.vy; }
      p.x = Math.min(w - 8, Math.max(8, p.x)); p.y = Math.min(h - 8, Math.max(8, p.y)); fr.push({ x: p.x, y: p.y });
      const x0 = Math.floor(p.x - 4 * sg), x1 = Math.ceil(p.x + 4 * sg), y0 = Math.floor(p.y - 4 * sg), y1 = Math.ceil(p.y + 4 * sg);
      for (let y = Math.max(0, y0); y <= Math.min(h - 1, y1); y++) for (let x = Math.max(0, x0); x <= Math.min(w - 1, x1); x++) img[y * w + x] += peak * Math.exp(-((x - p.x) ** 2 + (y - p.y) ** 2) / (2 * sg * sg));
    }
    truth.push(fr); frames.push(img);
  }
  return { w, h, frames, truth };
}
