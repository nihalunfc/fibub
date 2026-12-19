// Mask maths for the AI cut-out tools, plain TypeScript with no DOM (checked in tests/ai-mask.mjs).
// A mask is one number per pixel from 0 (keep out) to 1 (keep).
export type Mask = { data: Float32Array; width: number; height: number };

export const newMask = (width: number, height: number, fill = 0): Mask => ({ data: new Float32Array(width * height).fill(fill), width, height });

/** Resize a mask with bilinear sampling (the models work at 256 px; pictures are bigger). */
export function resizeMask(m: Mask, width: number, height: number): Mask {
  if (m.width === width && m.height === height) return { data: m.data.slice(), width, height };
  const out = new Float32Array(width * height), sx = m.width / width, sy = m.height / height;
  for (let y = 0; y < height; y++) {
    const fy = Math.min(m.height - 1, Math.max(0, (y + 0.5) * sy - 0.5)), y0 = Math.floor(fy), y1 = Math.min(m.height - 1, y0 + 1), dy = fy - y0;
    for (let x = 0; x < width; x++) {
      const fx = Math.min(m.width - 1, Math.max(0, (x + 0.5) * sx - 0.5)), x0 = Math.floor(fx), x1 = Math.min(m.width - 1, x0 + 1), dx = fx - x0;
      const a = m.data[y0 * m.width + x0], b = m.data[y0 * m.width + x1], c = m.data[y1 * m.width + x0], d = m.data[y1 * m.width + x1];
      out[y * width + x] = (a * (1 - dx) + b * dx) * (1 - dy) + (c * (1 - dx) + d * dx) * dy;
    }
  }
  return { data: out, width, height };
}

/** Box blur of radius r (two passes with running sums, so any radius costs the same). */
export function boxBlur(src: Float32Array, w: number, h: number, r: number): Float32Array {
  if (r < 1) return src.slice();
  const tmp = new Float32Array(w * h), out = new Float32Array(w * h);
  for (let y = 0; y < h; y++) {
    let s = 0; const row = y * w;
    for (let x = -r; x <= r; x++) s += src[row + Math.min(w - 1, Math.max(0, x))];
    for (let x = 0; x < w; x++) {
      tmp[row + x] = s / (2 * r + 1);
      s += src[row + Math.min(w - 1, x + r + 1)] - src[row + Math.max(0, x - r)];
    }
  }
  for (let x = 0; x < w; x++) {
    let s = 0;
    for (let y = -r; y <= r; y++) s += tmp[Math.min(h - 1, Math.max(0, y)) * w + x];
    for (let y = 0; y < h; y++) {
      out[y * w + x] = s / (2 * r + 1);
      s += tmp[Math.min(h - 1, y + r + 1) * w + x] - tmp[Math.max(0, y - r) * w + x];
    }
  }
  return out;
}

/** Soften the edge by r pixels. */
export const feather = (m: Mask, r: number): Mask => ({ ...m, data: boxBlur(m.data, m.width, m.height, Math.round(r)) });

/** Make the edge harder (contrast around 0.5) and optionally grow (+) or shrink (-) the kept area a little. */
export function sharpenEdge(m: Mask, hardness = 4, shift = 0): Mask {
  const out = new Float32Array(m.data.length);
  for (let i = 0; i < out.length; i++) out[i] = Math.min(1, Math.max(0, (m.data[i] - 0.5 + shift) * hardness + 0.5));
  return { ...m, data: out };
}

/**
 * Guided filter (He, Sun and Tang 2013): lines the mask's edge up with the picture's own edges, so hair and outlines
 * follow the photo instead of the model's coarse grid. `guide` is the picture's brightness (0 to 1), same size as the mask.
 */
export function guidedFilter(m: Mask, guide: Float32Array, r = 8, eps = 1e-3): Mask {
  const { width: w, height: h } = m, n = w * h, p = m.data;
  const I = guide, Ip = new Float32Array(n), II = new Float32Array(n);
  for (let i = 0; i < n; i++) { Ip[i] = I[i] * p[i]; II[i] = I[i] * I[i]; }
  const mI = boxBlur(I, w, h, r), mp = boxBlur(p, w, h, r), mIp = boxBlur(Ip, w, h, r), mII = boxBlur(II, w, h, r);
  const a = new Float32Array(n), b = new Float32Array(n);
  for (let i = 0; i < n; i++) { const cov = mIp[i] - mI[i] * mp[i], v = mII[i] - mI[i] * mI[i]; a[i] = cov / (v + eps); b[i] = mp[i] - a[i] * mI[i]; }
  const ma = boxBlur(a, w, h, r), mb = boxBlur(b, w, h, r), out = new Float32Array(n);
  for (let i = 0; i < n; i++) out[i] = Math.min(1, Math.max(0, ma[i] * I[i] + mb[i]));
  return { ...m, data: out };
}

/** Brightness (0 to 1) of RGBA pixels, Rec. 601 weights. */
export function luma(rgba: Uint8ClampedArray | Uint8Array, n = rgba.length / 4): Float32Array {
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) out[i] = (0.299 * rgba[i * 4] + 0.587 * rgba[i * 4 + 1] + 0.114 * rgba[i * 4 + 2]) / 255;
  return out;
}

/** Blend a new mask with the last one (0 = only new, 0.9 = very steady) so cut-outs don't flicker in video. */
export function steady(prev: Mask | null, next: Mask, keep = 0.5): Mask {
  if (!prev || prev.width !== next.width || prev.height !== next.height || keep <= 0) return next;
  const out = new Float32Array(next.data.length);
  for (let i = 0; i < out.length; i++) out[i] = prev.data[i] * keep + next.data[i] * (1 - keep);
  return { ...next, data: out };
}

/** Keep only the biggest connected area above 0.5 (drops specks the model found in the background). */
export function largestArea(m: Mask): Mask {
  const { width: w, height: h, data } = m, lab = new Int32Array(w * h);
  let best = 0, bestSize = 0, next = 0;
  const stack: number[] = [];
  for (let i = 0; i < w * h; i++) {
    if (data[i] < 0.5 || lab[i]) continue;
    next++; let size = 0; stack.push(i); lab[i] = next;
    while (stack.length) {
      const j = stack.pop()!; size++;
      const x = j % w, y = (j - x) / w;
      const nb = [x > 0 ? j - 1 : -1, x < w - 1 ? j + 1 : -1, y > 0 ? j - w : -1, y < h - 1 ? j + w : -1];
      for (const k of nb) if (k >= 0 && !lab[k] && data[k] >= 0.5) { lab[k] = next; stack.push(k); }
    }
    if (size > bestSize) { bestSize = size; best = next; }
  }
  const out = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) out[i] = data[i] >= 0.5 ? (lab[i] === best ? data[i] : 0) : (data[i] * (bestSize ? 1 : 0));
  return { ...m, data: out };
}

/** Set the alpha of RGBA pixels from the mask (a see-through cut-out). */
export function applyAlpha(rgba: Uint8ClampedArray, m: Mask): void {
  for (let i = 0; i < m.data.length; i++) rgba[i * 4 + 3] = Math.round(rgba[i * 4 + 3] * Math.min(1, Math.max(0, m.data[i])));
}

/** Mix two RGBA pictures: front where the mask is 1, back where it is 0. Writes into `out`. */
export function mixByMask(front: Uint8ClampedArray, back: Uint8ClampedArray, m: Mask, out: Uint8ClampedArray): void {
  for (let i = 0; i < m.data.length; i++) {
    const a = Math.min(1, Math.max(0, m.data[i])), j = i * 4;
    out[j] = front[j] * a + back[j] * (1 - a); out[j + 1] = front[j + 1] * a + back[j + 1] * (1 - a);
    out[j + 2] = front[j + 2] * a + back[j + 2] * (1 - a); out[j + 3] = 255;
  }
}

/** Box around the kept area (mask above `t`), or null when nothing is kept. */
export function maskBox(m: Mask, t = 0.5): { x: number; y: number; width: number; height: number } | null {
  let x0 = m.width, y0 = m.height, x1 = -1, y1 = -1;
  for (let y = 0; y < m.height; y++) for (let x = 0; x < m.width; x++) if (m.data[y * m.width + x] > t) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  return x1 < 0 ? null : { x: x0, y: y0, width: x1 - x0 + 1, height: y1 - y0 + 1 };
}

/** Share of the picture that is kept (0 to 1). */
export const coverage = (m: Mask) => { let s = 0; for (const v of m.data) s += v; return s / m.data.length; };

/**
 * A smooth camera path for auto reframing: given the subject's centre per frame (null when not seen),
 * fill gaps, then smooth with a critically damped follow so the crop glides instead of jumping.
 * `stiffness` 0.02 (slow, film-like) to 0.3 (follows quickly). Returns one centre per frame.
 */
export function smoothPath(points: (number | null)[], stiffness = 0.08, deadZone = 0): number[] {
  const n = points.length;
  if (!n) return [];
  const filled: number[] = new Array(n);
  let last = points.find((p) => p != null) ?? 0.5;
  for (let i = 0; i < n; i++) { if (points[i] != null) last = points[i]!; filled[i] = last; }
  const out: number[] = new Array(n);
  let pos = filled[0], vel = 0;
  const k = stiffness, c = 2 * Math.sqrt(k);
  for (let i = 0; i < n; i++) {
    const err = filled[i] - pos;
    const target = Math.abs(err) <= deadZone ? 0 : err - Math.sign(err) * deadZone;
    vel += k * target - c * vel; pos += vel; out[i] = pos;
  }
  return out;
}

/** Keep a crop window of `win` (0 to 1 of the width) centred on `c` inside the picture. Returns its left edge (0 to 1). */
export const clampWindow = (c: number, win: number) => Math.min(1 - win, Math.max(0, c - win / 2));
