// Colocalisation of two fluorescence channels, defined as in Fiji's Coloc 2: Pearson's r, Spearman's rho, Manders' M1 and
// M2 (plain and above the Costes automatic thresholds), Li's ICQ and Costes' block-randomisation significance. No DOM.
// Pixels are those inside an optional mask. Channel arrays are plain intensities (any bit depth).
export type Pt = [number, number];

export function maskRect(w: number, h: number, x0: number, y0: number, x1: number, y1: number): Uint8Array {
  const m = new Uint8Array(w * h);
  for (let y = Math.max(0, Math.ceil(Math.min(y0, y1) - 0.5)); y < Math.min(h, Math.floor(Math.max(y0, y1) - 0.5) + 1); y++)
    for (let x = Math.max(0, Math.ceil(Math.min(x0, x1) - 0.5)); x < Math.min(w, Math.floor(Math.max(x0, x1) - 0.5) + 1); x++) m[y * w + x] = 1;
  return m;
}
export function maskEllipse(w: number, h: number, x0: number, y0: number, x1: number, y1: number): Uint8Array {
  const m = new Uint8Array(w * h), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, rx = Math.abs(x1 - x0) / 2, ry = Math.abs(y1 - y0) / 2;
  if (rx <= 0 || ry <= 0) return m;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 <= 1) m[y * w + x] = 1;
  return m;
}
/** Pixels whose centres are inside the polygon (even-odd rule). */
export function maskPolygon(w: number, h: number, pts: Pt[]): Uint8Array {
  const m = new Uint8Array(w * h); if (pts.length < 3) return m;
  for (let y = 0; y < h; y++) {
    const yc = y + 0.5, xs: number[] = [];
    for (let i = 0; i < pts.length; i++) {
      const [ax, ay] = pts[i], [bx, by] = pts[(i + 1) % pts.length];
      if ((ay <= yc && by > yc) || (by <= yc && ay > yc)) xs.push(ax + ((yc - ay) / (by - ay)) * (bx - ax));
    }
    xs.sort((a, b) => a - b);
    for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.max(0, Math.ceil(xs[k] - 0.5)); x < Math.min(w, Math.floor(xs[k + 1] - 0.5) + 1); x++) m[y * w + x] = 1;
  }
  return m;
}

/** Subtracts a constant from every pixel, floored at zero. */
export function subtractBg(v: ArrayLike<number>, bg: number): Float32Array {
  const o = new Float32Array(v.length); for (let i = 0; i < v.length; i++) o[i] = Math.max(0, v[i] - bg); return o;
}
/** The most common level in the mask (a quick estimate of the background). */
export function modeLevel(v: ArrayLike<number>, mask?: Uint8Array | null): number {
  const c = new Map<number, number>(); let best = 0, bn = 0;
  for (let i = 0; i < v.length; i++) { if (mask && !mask[i]) continue; const k = Math.round(v[i]), n = (c.get(k) ?? 0) + 1; c.set(k, n); if (n > bn || (n === bn && k < best)) { bn = n; best = k; } }
  return best;
}

export function pearson(a: ArrayLike<number>, b: ArrayLike<number>, sel?: (i: number) => boolean): number {
  let n = 0, sa = 0, sb = 0;
  for (let i = 0; i < a.length; i++) if (!sel || sel(i)) { n++; sa += a[i]; sb += b[i]; }
  if (n < 2) return NaN;
  const ma = sa / n, mb = sb / n; let sab = 0, saa = 0, sbb = 0;
  for (let i = 0; i < a.length; i++) if (!sel || sel(i)) { const x = a[i] - ma, y = b[i] - mb; sab += x * y; saa += x * x; sbb += y * y; }
  return saa > 0 && sbb > 0 ? sab / Math.sqrt(saa * sbb) : NaN;
}

/** Average ranks (ties share the mean rank), 1-based. */
export function ranks(v: ArrayLike<number>): Float64Array {
  const n = v.length, idx = Array.from({ length: n }, (_, i) => i).sort((p, q) => v[p] - v[q]), r = new Float64Array(n);
  for (let i = 0; i < n;) { let j = i; while (j + 1 < n && v[idx[j + 1]] === v[idx[i]]) j++; const rk = (i + j) / 2 + 1; for (let k = i; k <= j; k++) r[idx[k]] = rk; i = j + 1; }
  return r;
}
export function spearman(a: ArrayLike<number>, b: ArrayLike<number>): number { return pearson(ranks(a), ranks(b)); }

/** Ordinary least squares of b on a: slope, intercept. */
export function regression(a: ArrayLike<number>, b: ArrayLike<number>): { m: number; c: number } | null {
  const n = a.length; if (n < 2) return null;
  let sa = 0, sb = 0; for (let i = 0; i < n; i++) { sa += a[i]; sb += b[i]; }
  const ma = sa / n, mb = sb / n; let sab = 0, saa = 0;
  for (let i = 0; i < n; i++) { sab += (a[i] - ma) * (b[i] - mb); saa += (a[i] - ma) ** 2; }
  if (!(saa > 0)) return null;
  const m = sab / saa; return { m, c: mb - m * ma };
}

/**
 * Costes' automatic thresholds. Fit b = m a + c (least squares); lower the threshold on a from the top (T2 = m T1 + c)
 * until Pearson's r of the pixels below BOTH thresholds is no longer above 0. Those T1 and T2 separate signal from
 * background. Needs a positive slope. Exact for every candidate threshold (prefix sums over the pixels sorted by the
 * threshold at which they enter the "below" set).
 */
export function costesThresholds(a: ArrayLike<number>, b: ArrayLike<number>, mask?: Uint8Array | null): { t1: number; t2: number; m: number; c: number } | null {
  const A: number[] = [], B: number[] = [];
  for (let i = 0; i < a.length; i++) if (!mask || mask[i]) { A.push(a[i]); B.push(b[i]); }
  const fit = regression(A, B); if (!fit || !(fit.m > 0)) return null;
  const { m, c } = fit, n = A.length;
  // a pixel is below both thresholds when a < T1 and b < m T1 + c, i.e. T1 > e = max(a, (b - c) / m)
  const e = new Float64Array(n); for (let i = 0; i < n; i++) e[i] = Math.max(A[i], (B[i] - c) / m);
  const order = Array.from({ length: n }, (_, i) => i).sort((p, q) => e[p] - e[q]);
  const pre = { n: 0, sa: 0, sb: 0, sab: 0, saa: 0, sbb: 0 }, rAt = new Float64Array(n), ok = new Uint8Array(n);
  for (let k = 0; k < n; k++) {
    const i = order[k]; pre.n++; pre.sa += A[i]; pre.sb += B[i]; pre.sab += A[i] * B[i]; pre.saa += A[i] * A[i]; pre.sbb += B[i] * B[i];
    // Threshold slightly above e[k] includes the first k+1 pixels (and any tied ones: take the last of a tie group).
    if (k + 1 < n && e[order[k + 1]] === e[i]) continue;
    const va = pre.saa - (pre.sa * pre.sa) / pre.n, vb = pre.sbb - (pre.sb * pre.sb) / pre.n, cv = pre.sab - (pre.sa * pre.sb) / pre.n;
    if (pre.n >= 3 && va > 1e-12 && vb > 1e-12) { rAt[k] = cv / Math.sqrt(va * vb); ok[k] = 1; }
  }
  // From the largest set down: the first (largest) set whose r is not above 0 gives the threshold just above its last pixel.
  for (let k = n - 1; k >= 0; k--) {
    if (!ok[k]) continue;
    if (!(rAt[k] > 0)) { const t1 = k + 1 < n ? e[order[k + 1]] : e[order[k]]; return { t1, t2: m * t1 + c, m, c }; }
  }
  // r stays positive everywhere: thresholds at the bottom of the data
  const t1 = Math.min(...A.slice(0, 1e6)); return { t1, t2: m * t1 + c, m, c };
}

/** Li's intensity correlation quotient: fraction of pixels where both channels are on the same side of their mean, minus 0.5 (range -0.5 to +0.5). Pixels exactly at a mean count as not matching. */
export function icq(a: ArrayLike<number>, b: ArrayLike<number>, sel?: (i: number) => boolean): number {
  let n = 0, sa = 0, sb = 0;
  for (let i = 0; i < a.length; i++) if (!sel || sel(i)) { n++; sa += a[i]; sb += b[i]; }
  if (!n) return NaN;
  const ma = sa / n, mb = sb / n; let pos = 0;
  for (let i = 0; i < a.length; i++) if (!sel || sel(i)) if ((a[i] - ma) * (b[i] - mb) > 0) pos++;
  return pos / n - 0.5;
}

/** Manders' coefficients. M1 = sum of A where B is above tB / sum of A; M2 the other way round. A pixel counts when the other channel is at or above its threshold; without thresholds, when it is above 0. */
export function manders(a: ArrayLike<number>, b: ArrayLike<number>, tA = Number.MIN_VALUE, tB = Number.MIN_VALUE, sel?: (i: number) => boolean) {
  let sA = 0, sB = 0, cA = 0, cB = 0;
  for (let i = 0; i < a.length; i++) {
    if (sel && !sel(i)) continue;
    sA += a[i]; sB += b[i];
    if (b[i] >= tB) cA += a[i];
    if (a[i] >= tA) cB += b[i];
  }
  return { m1: sA > 0 ? cA / sA : NaN, m2: sB > 0 ? cB / sB : NaN };
}

export function mulberry32(seed: number) { let s = seed >>> 0; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/**
 * Costes' randomisation: channel B is cut into square blocks (about the size of the point-spread function), the blocks
 * are shuffled and Pearson's r is measured again, `n` times. P = share of shuffled r that are below the real r
 * (Costes et al. 2004: P above 0.95 means the colocalisation is unlikely to be chance). Blocks that do not fit the image edge stay put.
 */
export function costesRandomisation(a: Float32Array, b: Float32Array, w: number, h: number, block: number, n: number, mask?: Uint8Array | null, seed = 1) {
  const rand = mulberry32(seed), bs = Math.max(1, Math.round(block)), nx = Math.floor(w / bs), ny = Math.floor(h / bs), nb = nx * ny;
  const sel = mask ? (i: number) => mask[i] === 1 : undefined, real = pearson(a, b, sel);
  const rs: number[] = [], idx = Array.from({ length: nb }, (_, i) => i), out = new Float32Array(b.length);
  for (let it = 0; it < n; it++) {
    for (let i = nb - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
    out.set(b);
    for (let k = 0; k < nb; k++) {
      const dx = (k % nx) * bs, dy = Math.floor(k / nx) * bs, s = idx[k], sx = (s % nx) * bs, sy = Math.floor(s / nx) * bs;
      for (let y = 0; y < bs; y++) for (let x = 0; x < bs; x++) out[(dy + y) * w + dx + x] = b[(sy + y) * w + sx + x];
    }
    rs.push(pearson(a, out, sel));
  }
  const ok = rs.filter((x) => isFinite(x)), mean = ok.reduce((s, x) => s + x, 0) / (ok.length || 1);
  const sd = Math.sqrt(ok.reduce((s, x) => s + (x - mean) ** 2, 0) / Math.max(1, ok.length - 1));
  return { real, mean, sd, p: ok.length ? ok.filter((x) => x < real).length / ok.length : NaN, n: ok.length, rs };
}

export type ColocResult = {
  n: number; pearson: number; pearsonAbove: number; pearsonBelow: number; spearman: number; icq: number; m1: number; m2: number; tm1: number; tm2: number;
  t1: number; t2: number; slope: number; intercept: number; costes: boolean;
};
/** Every statistic at once for the pixels in the mask. */
export function analyse(a: Float32Array, b: Float32Array, mask?: Uint8Array | null): ColocResult {
  const sel = mask ? (i: number) => mask[i] === 1 : undefined, sub = (arr: Float32Array) => { const o: number[] = []; for (let i = 0; i < arr.length; i++) if (!mask || mask[i]) o.push(arr[i]); return o; };
  const A = sub(a), B = sub(b), th = costesThresholds(a, b, mask);
  const t1 = th?.t1 ?? 0, t2 = th?.t2 ?? 0, mn = manders(a, b, 0, 0, sel), tm = th ? manders(a, b, t1, t2, sel) : { m1: NaN, m2: NaN };
  const below = (i: number) => (!mask || mask[i] === 1) && a[i] < t1 && b[i] < t2;
  return {
    n: A.length, pearson: pearson(a, b, sel), pearsonAbove: th ? pearson(a, b, (i) => (!mask || mask[i] === 1) && a[i] >= t1 && b[i] >= t2) : NaN, pearsonBelow: th ? pearson(a, b, below) : NaN,
    spearman: spearman(A, B), icq: icq(a, b, sel), m1: mn.m1, m2: mn.m2, tm1: tm.m1, tm2: tm.m2, t1, t2, slope: th?.m ?? NaN, intercept: th?.c ?? NaN, costes: !!th,
  };
}

/** A made-up two-channel picture with a known overlap: two Gaussian blob groups (bright both channels in the middle, channel-only blobs at the sides) plus noise and a flat background of about 20. */
export function exampleChannels(w = 128, h = 128) {
  let s = 99; const rnd = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
  const A = new Float32Array(w * h), B = new Float32Array(w * h);
  const blobs: [number, number, number, number, number][] = [[64, 64, 16, 180, 140], [30, 34, 9, 160, 0], [98, 36, 8, 0, 150], [34, 98, 9, 150, 0], [96, 96, 10, 0, 170]];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let a = 20 + Math.floor(rnd() * 12), b = 20 + Math.floor(rnd() * 12);
    for (const [cx, cy, r, pa, pb] of blobs) { const g = Math.exp(-((x - cx) ** 2 + (y - cy) ** 2) / (2 * r * r)); a += pa * g; b += pb * g; }
    A[y * w + x] = Math.round(a); B[y * w + x] = Math.round(b);
  }
  return { w, h, A, B };
}
