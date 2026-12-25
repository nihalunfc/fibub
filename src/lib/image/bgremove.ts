// Plain-background remover: colour distance flood fill from the edges, feathering and hand marks. No DOM, no ML model.
export type RGB = [number, number, number];

/** The usual background colour: the middle value of every pixel along the four edges. */
export function edgeColour(d: Uint8ClampedArray, w: number, h: number): RGB {
  const r: number[] = [], g: number[] = [], b: number[] = [];
  const add = (x: number, y: number) => { const i = (y * w + x) * 4; r.push(d[i]); g.push(d[i + 1]); b.push(d[i + 2]); };
  for (let x = 0; x < w; x++) { add(x, 0); add(x, h - 1); }
  for (let y = 1; y < h - 1; y++) { add(0, y); add(w - 1, y); }
  const med = (a: number[]) => { a.sort((p, q) => p - q); return a[a.length >> 1] ?? 255; };
  return [med(r), med(g), med(b)];
}

/** tolerance 0 to 100 (percent of the largest possible RGB distance, 441). Returns 1 for background pixels reached from the edges. */
export function floodBackground(d: Uint8ClampedArray, w: number, h: number, bg: RGB, tolerance: number): Uint8Array {
  const thr2 = (Math.max(0, tolerance) * 4.41) ** 2;
  const out = new Uint8Array(w * h);
  const stack = new Int32Array(w * h + 4);
  let sp = 0;
  const near = (p: number) => {
    const i = p * 4, dr = d[i] - bg[0], dg = d[i + 1] - bg[1], db = d[i + 2] - bg[2];
    return dr * dr + dg * dg + db * db <= thr2 || d[i + 3] === 0;
  };
  const push = (p: number) => { if (!out[p] && near(p)) { out[p] = 1; stack[sp++] = p; } };
  for (let x = 0; x < w; x++) { push(x); push((h - 1) * w + x); }
  for (let y = 0; y < h; y++) { push(y * w); push(y * w + w - 1); }
  while (sp) {
    const p = stack[--sp], x = p % w;
    if (x > 0) push(p - 1);
    if (x < w - 1) push(p + 1);
    if (p >= w) push(p - w);
    if (p < w * (h - 1)) push(p + w);
  }
  return out;
}

/** Box blur of a 0..255 plane, `r` pixels, twice (soft edge). */
function blur(a: Float32Array, w: number, h: number, r: number) {
  const tmp = new Float32Array(a.length);
  const pass = (src: Float32Array, dst: Float32Array, horizontal: boolean) => {
    const len = horizontal ? w : h, lines = horizontal ? h : w, step = horizontal ? 1 : w;
    for (let l = 0; l < lines; l++) {
      const base = horizontal ? l * w : l;
      let sum = 0;
      for (let i = -r; i <= r; i++) sum += src[base + Math.min(len - 1, Math.max(0, i)) * step];
      for (let i = 0; i < len; i++) {
        dst[base + i * step] = sum / (2 * r + 1);
        sum += src[base + Math.min(len - 1, i + r + 1) * step] - src[base + Math.max(0, i - r) * step];
      }
    }
  };
  pass(a, tmp, true); pass(tmp, a, false);
}

/** manual: 0 = leave, 1 = keep, 2 = erase. Returns an alpha plane 0..255 (255 = keep the pixel). */
export function makeAlpha(bgMask: Uint8Array, manual: Uint8Array | null, w: number, h: number, feather: number): Uint8ClampedArray {
  const f = new Float32Array(w * h);
  for (let i = 0; i < f.length; i++) {
    const m = manual ? manual[i] : 0;
    f[i] = m === 1 ? 255 : m === 2 ? 0 : bgMask[i] ? 0 : 255;
  }
  const r = Math.round(feather);
  if (r > 0) { blur(f, w, h, r); blur(f, w, h, Math.max(1, Math.round(r / 2))); }
  const out = new Uint8ClampedArray(f.length);
  for (let i = 0; i < f.length; i++) out[i] = f[i] + 0.5;
  return out;
}

/** Writes the picture with the alpha plane into `out` (RGBA). `fill` is a colour to put behind it, or null for see-through. */
export function composite(src: Uint8ClampedArray, alpha: Uint8ClampedArray, out: Uint8ClampedArray, fill: RGB | null) {
  for (let p = 0, i = 0; p < alpha.length; p++, i += 4) {
    const a = alpha[p] / 255;
    if (fill) {
      out[i] = src[i] * a + fill[0] * (1 - a); out[i + 1] = src[i + 1] * a + fill[1] * (1 - a); out[i + 2] = src[i + 2] * a + fill[2] * (1 - a); out[i + 3] = 255;
    } else { out[i] = src[i]; out[i + 1] = src[i + 1]; out[i + 2] = src[i + 2]; out[i + 3] = Math.round(src[i + 3] * a); }
  }
}

/** Paint a round dab into the manual plane. */
export function dab(manual: Uint8Array, w: number, h: number, cx: number, cy: number, radius: number, value: 1 | 2) {
  const r2 = radius * radius;
  for (let y = Math.max(0, Math.floor(cy - radius)); y <= Math.min(h - 1, Math.ceil(cy + radius)); y++)
    for (let x = Math.max(0, Math.floor(cx - radius)); x <= Math.min(w - 1, Math.ceil(cx + radius)); x++)
      if ((x - cx) ** 2 + (y - cy) ** 2 <= r2) manual[y * w + x] = value;
}
