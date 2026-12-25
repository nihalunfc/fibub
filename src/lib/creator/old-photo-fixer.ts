// Old photo fixer: classic clean-up steps on RGBA pixels, no AI. Plain TypeScript, no DOM, so Node can check it.
export type Px = { data: Uint8ClampedArray; w: number; h: number };
const luma = (d: Uint8ClampedArray, i: number) => 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];

/** Median of up to 25 numbers (small sorted insert, fast enough for photos). */
function medianOf(v: number[], n: number) { for (let i = 1; i < n; i++) { const x = v[i]; let j = i - 1; while (j >= 0 && v[j] > x) { v[j + 1] = v[j]; j--; } v[j + 1] = x; } return v[n >> 1]; }

/**
 * Dust and scratches: a pixel counts as a speck when it is much lighter or darker than the median of the
 * pixels round it. `strength` 0..1 sets how big a jump counts (1 = even faint specks). Returns the speck mask
 * (grown by one pixel so the speck's soft edge goes too) and fills it with the local median colour.
 */
export function despeckle(src: Px, strength: number, radius = 2): { out: Px; mask: Uint8Array; count: number } {
  const { w, h } = src, d = src.data, out = new Uint8ClampedArray(d), mask = new Uint8Array(w * h);
  const thr = 60 - 45 * Math.max(0, Math.min(1, strength)); // 15..60 levels of brightness
  const l = new Float32Array(w * h); for (let i = 0; i < w * h; i++) l[i] = luma(d, i * 4);
  const med = new Float32Array(w * h), buf: number[] = new Array((2 * radius + 1) ** 2);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let n = 0;
    for (let dy = -radius; dy <= radius; dy++) { const yy = Math.min(h - 1, Math.max(0, y + dy)); for (let dx = -radius; dx <= radius; dx++) buf[n++] = l[yy * w + Math.min(w - 1, Math.max(0, x + dx))]; }
    med[y * w + x] = medianOf(buf, n);
  }
  const raw = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) if (Math.abs(l[i] - med[i]) > thr) raw[i] = 1;
  for (let i = 0; i < w * h; i++) mask[i] = raw[i];
  // grow by one so the speck's blurry edge is covered, but never grow over a real edge region: only if the pixel is also off the median
  const grown = new Uint8Array(mask);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (mask[y * w + x]) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const xx = x + dx, yy = y + dy; if (xx >= 0 && yy >= 0 && xx < w && yy < h && Math.abs(l[yy * w + xx] - med[yy * w + xx]) > thr * 0.4) grown[yy * w + xx] = 1; }
  let count = 0;
  const ch = new Array((2 * radius + 1) ** 2);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x; if (!grown[i]) continue; count++;
    for (let c = 0; c < 3; c++) {
      let n = 0;
      for (let dy = -radius - 1; dy <= radius + 1; dy++) { const yy = y + dy; if (yy < 0 || yy >= h) continue; for (let dx = -radius - 1; dx <= radius + 1; dx++) { const xx = x + dx; if (xx < 0 || xx >= w || grown[yy * w + xx]) continue; ch[n++] = d[(yy * w + xx) * 4 + c]; } }
      if (n) out[i * 4 + c] = medianOf(ch, Math.min(n, ch.length));
    }
  }
  return { out: { data: out, w, h }, mask: grown, count };
}

/** Bilateral filter: smooths grain and noise but keeps edges (Tomasi and Manduchi 1998). `amount` 0..1. */
export function denoise(src: Px, amount: number): Px {
  const { w, h } = src, d = src.data, out = new Uint8ClampedArray(d);
  const a = Math.max(0, Math.min(1, amount)); if (a === 0) return { data: out, w, h };
  const r = a > 0.6 ? 3 : 2, sigS = 1 + 2 * a, sigR = 12 + 50 * a, inv = -1 / (2 * sigR * sigR), invS = -1 / (2 * sigS * sigS);
  const sp: number[] = []; for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) sp.push(Math.exp((dx * dx + dy * dy) * invS));
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4; let sr = 0, sg = 0, sb = 0, sw = 0, k = 0;
    for (let dy = -r; dy <= r; dy++) { const yy = Math.min(h - 1, Math.max(0, y + dy)); for (let dx = -r; dx <= r; dx++, k++) {
      const j = (yy * w + Math.min(w - 1, Math.max(0, x + dx))) * 4;
      const e0 = d[j] - d[i], e1 = d[j + 1] - d[i + 1], e2 = d[j + 2] - d[i + 2];
      const wt = sp[k] * Math.exp((e0 * e0 + e1 * e1 + e2 * e2) * inv / 3);
      sr += d[j] * wt; sg += d[j + 1] * wt; sb += d[j + 2] * wt; sw += wt;
    } }
    out[i] = sr / sw; out[i + 1] = sg / sw; out[i + 2] = sb / sw;
  }
  return { data: out, w, h };
}

export type Levels = { lo: number[]; hi: number[]; gain: number[] };
/** Per-channel levels for a faded print: stretch each channel between its 0.5% and 99.5% points. */
export function channelLevels(src: Px, clip = 0.005): Levels {
  const hist = [new Uint32Array(256), new Uint32Array(256), new Uint32Array(256)], n = src.w * src.h;
  for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) hist[c][src.data[i * 4 + c]]++;
  const lo: number[] = [], hi: number[] = [];
  for (let c = 0; c < 3; c++) {
    let acc = 0, a = 0, b = 255; const t = n * clip;
    for (let v = 0; v < 256; v++) { acc += hist[c][v]; if (acc > t) { a = v; break; } }
    acc = 0; for (let v = 255; v >= 0; v--) { acc += hist[c][v]; if (acc > t) { b = v; break; } }
    if (b - a < 16) { a = 0; b = 255; }
    lo.push(a); hi.push(b);
  }
  return { lo, hi, gain: [0, 0, 0] };
}

/** Colour fix for faded or yellowed prints: stretch each channel, then "grey world" (average colour made neutral). `amount` 0..1. */
export function autoColour(src: Px, amount: number, grey = true): Px {
  const { w, h } = src, d = src.data, out = new Uint8ClampedArray(d), a = Math.max(0, Math.min(1, amount)), n = w * h;
  if (a === 0) return { data: out, w, h };
  const lv = channelLevels(src), mean = [0, 0, 0];
  const lut = [0, 1, 2].map((c) => { const t = new Float32Array(256); for (let v = 0; v < 256; v++) t[v] = Math.max(0, Math.min(255, ((v - lv.lo[c]) / (lv.hi[c] - lv.lo[c])) * 255)); return t; });
  for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) mean[c] += lut[c][d[i * 4 + c]];
  for (let c = 0; c < 3; c++) mean[c] /= n;
  const avg = (mean[0] + mean[1] + mean[2]) / 3, gain = grey ? mean.map((m) => (m > 1 ? Math.max(0.6, Math.min(1.6, avg / m)) : 1)) : [1, 1, 1];
  for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) {
    const fixed = Math.min(255, lut[c][d[i * 4 + c]] * gain[c]);
    out[i * 4 + c] = d[i * 4 + c] + (fixed - d[i * 4 + c]) * a;
  }
  return { data: out, w, h };
}

/** Sharpen with an unsharp mask (blur, then add back the difference). `amount` 0..1. */
export function sharpen(src: Px, amount: number): Px {
  const { w, h } = src, d = src.data, out = new Uint8ClampedArray(d), a = 1.6 * Math.max(0, Math.min(1, amount));
  if (a === 0) return { data: out, w, h };
  const blur = (arr: Float32Array) => { const t = new Float32Array(arr.length), o = new Float32Array(arr.length), k = [1, 4, 6, 4, 1];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let s = 0; for (let j = -2; j <= 2; j++) s += arr[y * w + Math.min(w - 1, Math.max(0, x + j))] * k[j + 2]; t[y * w + x] = s / 16; }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let s = 0; for (let j = -2; j <= 2; j++) s += t[Math.min(h - 1, Math.max(0, y + j)) * w + x] * k[j + 2]; o[y * w + x] = s / 16; }
    return o; };
  for (let c = 0; c < 3; c++) {
    const ch = new Float32Array(w * h); for (let i = 0; i < w * h; i++) ch[i] = d[i * 4 + c];
    const b = blur(ch);
    for (let i = 0; i < w * h; i++) { const diff = ch[i] - b[i]; out[i * 4 + c] = Math.abs(diff) < 2 ? ch[i] : ch[i] + a * diff; }
  }
  return { data: out, w, h };
}

export type Settings = { dust: number; noise: number; colour: number; sharp: number; neutral: boolean };
export const DEFAULTS: Settings = { dust: 0.5, noise: 0.3, colour: 0.8, sharp: 0.3, neutral: true };

/** All steps in a sensible order: specks first (they would otherwise be smeared), then noise, colour, sharpening. */
export function fixPhoto(src: Px, s: Settings): { out: Px; specks: number } {
  let cur = src, specks = 0;
  if (s.dust > 0) { const r = despeckle(cur, s.dust); cur = r.out; specks = r.count; }
  if (s.noise > 0) cur = denoise(cur, s.noise);
  if (s.colour > 0) cur = autoColour(cur, s.colour, s.neutral);
  if (s.sharp > 0) cur = sharpen(cur, s.sharp);
  return { out: cur, specks };
}
