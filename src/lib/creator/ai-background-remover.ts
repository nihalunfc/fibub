// Pure maths shared by the on-device AI photo tools (AI background remover, sticker maker, text behind subject,
// portrait blur, thumbnail maker). No DOM, so Node checks can run it (tests/creator-b6.mjs). The AI itself
// (src/lib/ai/) only gives a rough mask; everything here works on masks and pixels.

export type Field = { data: Float32Array; width: number; height: number };

/** Keep big photos to a size the browser can hold: longest side 5000 px and 16.7 million pixels (4000 x 4000). */
export function photoSize(w: number, h: number, longest = 5000, pixels = 16.7e6): { w: number; h: number; scale: number } {
  const k = Math.min(1, longest / Math.max(w, h), Math.sqrt(pixels / (w * h)));
  return { w: Math.max(1, Math.round(w * k)), h: Math.max(1, Math.round(h * k)), scale: k };
}

export const smoothstep = (a: number, b: number, x: number) => {
  if (b <= a) return x >= b ? 1 : 0;
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

const INF = 1e20;
/** 1-D squared distance transform (Felzenszwalb and Huttenlocher, 2012). */
function dt1(f: Float64Array, n: number, d: Float64Array, v: Int32Array, z: Float64Array) {
  let k = 0; v[0] = 0; z[0] = -INF; z[1] = INF;
  for (let q = 1; q < n; q++) {
    let s: number;
    for (;;) {
      const p = v[k];
      s = ((f[q] + q * q) - (f[p] + p * p)) / (2 * q - 2 * p);
      if (s <= z[k] && k > 0) k--; else break;
    }
    if (s <= z[k]) { k = 0; v[0] = q; z[0] = -INF; z[1] = INF; continue; }
    k++; v[k] = q; z[k] = s; z[k + 1] = INF;
  }
  k = 0;
  for (let q = 0; q < n; q++) {
    while (z[k + 1] < q) k++;
    const p = v[k];
    d[q] = (q - p) * (q - p) + f[p];
  }
}

/** Distance (in pixels) from every pixel to the nearest pixel whose value is at least `t`. 0 inside. */
export function distanceTo(m: Field, t = 0.5): Float32Array {
  const { width: w, height: h } = m, n = Math.max(w, h);
  const g = new Float64Array(w * h);
  for (let i = 0; i < g.length; i++) g[i] = m.data[i] >= t ? 0 : INF;
  const f = new Float64Array(n), d = new Float64Array(n), v = new Int32Array(n), z = new Float64Array(n + 1);
  for (let x = 0; x < w; x++) {
    for (let y = 0; y < h; y++) f[y] = g[y * w + x];
    dt1(f, h, d, v, z);
    for (let y = 0; y < h; y++) g[y * w + x] = d[y];
  }
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) f[x] = g[y * w + x];
    dt1(f, w, d, v, z);
    for (let x = 0; x < w; x++) g[y * w + x] = d[x];
  }
  const out = new Float32Array(w * h);
  for (let i = 0; i < out.length; i++) out[i] = g[i] >= INF / 2 ? 1e6 : Math.sqrt(g[i]);
  return out;
}

/** The cut-out grown by `r` pixels all round (a round outline, like a sticker's white border), with a 1 px soft edge. */
export function outlineAlpha(m: Field, r: number): Float32Array {
  const out = new Float32Array(m.data.length);
  if (r <= 0) { out.set(m.data); return out; }
  const d = distanceTo(m, 0.5);
  for (let i = 0; i < out.length; i++) out[i] = Math.max(m.data[i], Math.min(1, Math.max(0, r + 0.5 - d[i])));
  return out;
}

/** Blur radius for each pixel: 0 on the subject, rising smoothly to `maxR` over `falloff` pixels away from it. */
export function blurRadii(m: Field, maxR: number, falloff: number): Float32Array {
  const d = distanceTo(m, 0.5), out = new Float32Array(d.length);
  for (let i = 0; i < out.length; i++) out[i] = d[i] === 0 ? 0 : maxR * (falloff <= 0 ? 1 : smoothstep(0, falloff, d[i]));
  return out;
}

/** Points spread evenly over a disc of radius 1 (sunflower pattern). */
export function discSamples(n: number): Float32Array {
  const o = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) { const r = Math.sqrt((i + 0.5) / n), a = i * 2.399963229728653; o[i * 2] = r * Math.cos(a); o[i * 2 + 1] = r * Math.sin(a); }
  return o;
}

/** Running-sum box blur of an interleaved Float32 image with `c` channels (edges clamp). */
export function boxBlurN(src: Float32Array, w: number, h: number, c: number, r: number): Float32Array {
  if (r < 1) return src;
  const tmp = new Float32Array(src.length), out = new Float32Array(src.length), k = 2 * r + 1;
  for (let y = 0; y < h; y++) for (let ch = 0; ch < c; ch++) {
    let s = 0; const row = y * w;
    for (let x = -r; x <= r; x++) s += src[(row + Math.min(w - 1, Math.max(0, x))) * c + ch];
    for (let x = 0; x < w; x++) {
      tmp[(row + x) * c + ch] = s / k;
      s += src[(row + Math.min(w - 1, x + r + 1)) * c + ch] - src[(row + Math.max(0, x - r)) * c + ch];
    }
  }
  for (let x = 0; x < w; x++) for (let ch = 0; ch < c; ch++) {
    let s = 0;
    for (let y = -r; y <= r; y++) s += tmp[(Math.min(h - 1, Math.max(0, y)) * w + x) * c + ch];
    for (let y = 0; y < h; y++) {
      out[(y * w + x) * c + ch] = s / k;
      s += tmp[(Math.min(h - 1, y + r + 1) * w + x) * c + ch] - tmp[(Math.max(0, y - r) * w + x) * c + ch];
    }
  }
  return out;
}

export type DiscBlurInput = {
  rgba: Uint8ClampedArray; width: number; height: number;
  /** Blur radius of each pixel in pixels. */
  radii: Float32Array;
  /** 1 on the subject: its colours are never smeared into the background. */
  subject: Float32Array;
  samples?: number;
  /** 0 to 1: how much bright spots bloom into bright discs, like real out-of-focus lights. */
  highlights?: number;
};

/** Pre-blurred copies (colour weighted by "is background") so a sparse sample set still looks smooth. */
export function blurLevels(inp: DiscBlurInput) {
  const { rgba, width: w, height: h, subject } = inp, n = w * h;
  const base = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) { const b = 1 - Math.min(1, subject[i] * 1.5); base[i * 4] = rgba[i * 4] * b; base[i * 4 + 1] = rgba[i * 4 + 1] * b; base[i * 4 + 2] = rgba[i * 4 + 2] * b; base[i * 4 + 3] = b; }
  const radii = [0, 1, 2, 4, 8];
  return radii.map((r) => ({ r, data: r ? boxBlurN(base, w, h, 4, r) : base }));
}

/** Blur rows y0..y1 (exclusive) into `out` (RGBA, same size). Per-pixel round "lens" blur: every pixel averages samples from a disc of its own radius. */
export function discBlurRows(inp: DiscBlurInput, levels: ReturnType<typeof blurLevels>, y0: number, y1: number, out: Uint8ClampedArray) {
  const { rgba, width: w, height: h, radii } = inp, N = inp.samples ?? 64, boost = inp.highlights ?? 0.5;
  const pts = discSamples(N), spread = Math.sqrt(Math.PI / N);
  for (let y = y0; y < y1; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, R = radii[i], o = i * 4;
    if (R < 0.6) { out[o] = rgba[o]; out[o + 1] = rgba[o + 1]; out[o + 2] = rgba[o + 2]; out[o + 3] = 255; continue; }
    // Choose the pre-blurred copy whose blur is about half the gap between samples.
    let lv = levels[0]; const want = R * spread * 0.5;
    for (const l of levels) if (l.r <= want) lv = l;
    const D = lv.data; let sr = 0, sg = 0, sb = 0, sw = 0;
    for (let s = 0; s < N; s++) {
      const sx = Math.min(w - 1, Math.max(0, Math.round(x + pts[s * 2] * R))), sy = Math.min(h - 1, Math.max(0, Math.round(y + pts[s * 2 + 1] * R)));
      const j = (sy * w + sx) * 4, bw = D[j + 3];
      if (bw < 0.02) continue;
      const l = (0.299 * D[j] + 0.587 * D[j + 1] + 0.114 * D[j + 2]) / (bw * 255), wt = bw * (1 + boost * 10 * l * l * l * l);
      sr += D[j] / bw * wt; sg += D[j + 1] / bw * wt; sb += D[j + 2] / bw * wt; sw += wt;
    }
    if (sw < 1e-6) { out[o] = rgba[o]; out[o + 1] = rgba[o + 1]; out[o + 2] = rgba[o + 2]; }
    else { out[o] = sr / sw; out[o + 1] = sg / sw; out[o + 2] = sb / sw; }
    out[o + 3] = 255;
  }
}

/** Whole-picture lens blur, in slices so the page can breathe between them. `step` is called after each slice (return false to cancel). */
export async function discBlur(inp: DiscBlurInput, step?: (done: number) => boolean | void | Promise<boolean | void>): Promise<Uint8ClampedArray | null> {
  const out = new Uint8ClampedArray(inp.rgba.length), levels = blurLevels(inp), slice = 16;
  for (let y = 0; y < inp.height; y += slice) {
    discBlurRows(inp, levels, y, Math.min(inp.height, y + slice), out);
    if (step && (await step(Math.min(1, (y + slice) / inp.height))) === false) return null;
  }
  return out;
}

/** Union of "add" masks minus "remove" masks (all the same size). */
export function mergeTaps(adds: Field[], removes: Field[]): Field | null {
  if (!adds.length) return null;
  const { width, height } = adds[0], d = new Float32Array(width * height);
  for (const a of adds) for (let i = 0; i < d.length; i++) if (a.data[i] > d[i]) d[i] = a.data[i];
  for (const r of removes) for (let i = 0; i < d.length; i++) d[i] *= 1 - Math.min(1, r.data[i] * 1.2);
  return { data: d, width, height };
}

/** Where the subject sits: box of pixels at or above `t`, or null if empty. */
export function alphaBox(m: Field, t = 0.1) {
  let x0 = m.width, y0 = m.height, x1 = -1, y1 = -1;
  for (let y = 0; y < m.height; y++) for (let x = 0; x < m.width; x++) if (m.data[y * m.width + x] >= t) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  return x1 < 0 ? null : { x: x0, y: y0, width: x1 - x0 + 1, height: y1 - y0 + 1 };
}

/** Scale and offset that fit a box into a square of `size` with `pad` pixels spare on every side. */
export function fitSquare(box: { width: number; height: number }, size: number, pad: number) {
  const k = Math.max(1, size - 2 * pad) / Math.max(box.width, box.height);
  return { k, dx: (size - box.width * k) / 2, dy: (size - box.height * k) / 2 };
}

/** Largest value from `qualities` (high to low) whose result `bytesAt` is within `limit`; returns the last one if none fits. */
export async function fitQuality(bytesAt: (q: number) => Promise<number>, limit: number, from = 0.95, to = 0.05): Promise<{ q: number; bytes: number; fits: boolean }> {
  // Binary search on quality: the file only gets smaller as quality falls.
  let lo = to, hi = from, best: { q: number; bytes: number } | null = null;
  const top = await bytesAt(hi);
  if (top <= limit) return { q: hi, bytes: top, fits: true };
  let bytes = await bytesAt(lo);
  if (bytes > limit) return { q: lo, bytes, fits: false };
  best = { q: lo, bytes };
  for (let i = 0; i < 7; i++) {
    const mid = (lo + hi) / 2; bytes = await bytesAt(mid);
    if (bytes <= limit) { best = { q: mid, bytes }; lo = mid; } else hi = mid;
  }
  return { ...best, fits: true };
}

/** Pixel-accurate point-in-rotated-box test for dragging items on a canvas. */
export function hitBox(px: number, py: number, cx: number, cy: number, w: number, h: number, rotDeg: number, pad = 0) {
  const a = (-rotDeg * Math.PI) / 180, dx = px - cx, dy = py - cy;
  const lx = dx * Math.cos(a) - dy * Math.sin(a), ly = dx * Math.sin(a) + dy * Math.cos(a);
  return Math.abs(lx) <= w / 2 + pad && Math.abs(ly) <= h / 2 + pad;
}
