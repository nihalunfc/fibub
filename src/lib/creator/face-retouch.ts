// Pixel maths for "Face retouch" (#T2346): edge-preserving skin smoothing that keeps some texture, blemish healing,
// teeth whitening and eye brightening. Plain TypeScript, no DOM: pictures are RGBA bytes, masks are 0 to 1 floats.
import { boxBlur, guidedFilter, luma } from '../ai/mask.ts';

// Face Landmarker (478 points) groups, indices into the points list.
export const OVAL = [10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365, 379, 378, 400, 377, 152, 148, 176, 149, 150, 136, 172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109];
export const LEFT_EYE = [263, 249, 390, 373, 374, 380, 381, 382, 362, 398, 384, 385, 386, 387, 388, 466];
export const RIGHT_EYE = [33, 7, 163, 144, 145, 153, 154, 155, 133, 173, 157, 158, 159, 160, 161, 246];
export const LIPS_OUTER = [61, 146, 91, 181, 84, 17, 314, 405, 321, 375, 291, 409, 270, 269, 267, 0, 37, 39, 40, 185];
export const LIPS_INNER = [78, 95, 88, 178, 87, 14, 317, 402, 318, 324, 308, 415, 310, 311, 312, 13, 82, 81, 80, 191];
export const BROW_LEFT = [336, 296, 334, 293, 300, 276, 283, 282, 295, 285];
export const BROW_RIGHT = [70, 63, 105, 66, 107, 55, 65, 52, 53, 46];
/** Iris centres and rim points (the 10 extra points the model adds). */
export const IRIS_RIGHT = [468, 469, 470, 471, 472];
export const IRIS_LEFT = [473, 474, 475, 476, 477];

export type Img = { data: Uint8ClampedArray; width: number; height: number };
const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const smoothstep = (a: number, b: number, x: number) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };

export type SmoothOptions = {
  /** 0 to 1: how much of the smoothed skin replaces the original. */
  amount: number;
  /** 0 to 1: how much fine skin texture (pores, stubble) to put back. */
  texture: number;
  /** Smoothing radius in pixels (about face width / 70). */
  radius: number;
};

/**
 * Skin smoothing in the style of frequency separation: a guided filter (it blurs flat skin but not edges) gives the
 * smooth layer, the fine detail is added back by `texture`, and the result is mixed in only where `mask` is.
 */
export function smoothSkin(img: Img, mask: Float32Array, o: SmoothOptions): void {
  const { width: w, height: h, data } = img, n = w * h;
  if (o.amount <= 0) return;
  const guide = luma(data, n), r = Math.max(2, Math.round(o.radius));
  // Smoothness grows with the amount: eps (how big a change still counts as skin, not an edge).
  const eps = 0.0008 + 0.012 * o.amount * o.amount;
  for (let c = 0; c < 3; c++) {
    const ch = new Float32Array(n);
    for (let i = 0; i < n; i++) ch[i] = data[i * 4 + c] / 255;
    const sm = guidedFilter({ data: ch, width: w, height: h }, guide, r, eps).data;
    const fine = boxBlur(ch, w, h, 1);
    for (let i = 0; i < n; i++) {
      const m = mask[i] * o.amount;
      if (m <= 0.002) continue;
      const detail = (ch[i] - fine[i]) * o.texture;
      const v = ch[i] * (1 - m) + (sm[i] + detail) * m;
      data[i * 4 + c] = Math.round(clamp01(v) * 255);
    }
  }
}

/** Standard deviation of brightness in a square (used to pick a clean patch to copy from). */
function patchVar(img: Img, cx: number, cy: number, r: number): number {
  const { width: w, height: h, data } = img;
  let s = 0, s2 = 0, n = 0;
  for (let y = Math.max(0, Math.round(cy - r)); y <= Math.min(h - 1, Math.round(cy + r)); y++) for (let x = Math.max(0, Math.round(cx - r)); x <= Math.min(w - 1, Math.round(cx + r)); x++) {
    const i = (y * w + x) * 4, l = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
    s += l; s2 += l * l; n++;
  }
  return n ? s2 / n - (s / n) * (s / n) : 1e9;
}

/** Mean colour of the ring between r and 1.5 r around a point. */
function ringMean(img: Img, cx: number, cy: number, r: number): [number, number, number] {
  const { width: w, height: h, data } = img;
  let a = 0, b = 0, c = 0, n = 0;
  const R = Math.ceil(r * 1.5);
  for (let y = Math.max(0, Math.floor(cy - R)); y <= Math.min(h - 1, Math.ceil(cy + R)); y++) for (let x = Math.max(0, Math.floor(cx - R)); x <= Math.min(w - 1, Math.ceil(cx + R)); x++) {
    const d = Math.hypot(x - cx, y - cy);
    if (d < r || d > r * 1.5) continue;
    const i = (y * w + x) * 4; a += data[i]; b += data[i + 1]; c += data[i + 2]; n++;
  }
  return n ? [a / n, b / n, c / n] : [128, 128, 128];
}

/**
 * Heal a spot: copy skin from the cleanest nearby patch, shift it to the colour around the spot, and blend with a soft edge.
 * (cx, cy) and r are in pixels. Returns false when the spot is outside the picture.
 */
export function healSpot(img: Img, cx: number, cy: number, r: number): boolean {
  const { width: w, height: h, data } = img;
  if (cx < 0 || cy < 0 || cx >= w || cy >= h || r < 1) return false;
  const dist = r * 2.6, dirs = 8;
  let best = { x: cx + dist, y: cy, v: Infinity };
  for (let k = 0; k < dirs; k++) {
    const a = (k / dirs) * Math.PI * 2, sx = cx + Math.cos(a) * dist, sy = cy + Math.sin(a) * dist;
    if (sx - r < 0 || sy - r < 0 || sx + r >= w || sy + r >= h) continue;
    const v = patchVar(img, sx, sy, r);
    if (v < best.v) best = { x: sx, y: sy, v };
  }
  if (!isFinite(best.v)) return false;
  const want = ringMean(img, cx, cy, r), have = ringMean(img, best.x, best.y, r);
  const out: [number, number][] = [];
  const R = Math.ceil(r * 1.25);
  const copy = new Float32Array((2 * R + 1) * (2 * R + 1) * 3), at = (dx: number, dy: number) => ((dy + R) * (2 * R + 1) + dx + R) * 3;
  for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) {
    const sx = Math.round(best.x + dx), sy = Math.round(best.y + dy);
    if (sx < 0 || sy < 0 || sx >= w || sy >= h) continue;
    const i = (sy * w + sx) * 4, j = at(dx, dy);
    for (let c = 0; c < 3; c++) copy[j + c] = data[i + c] - have[c] + want[c];
    out.push([dx, dy]);
  }
  for (const [dx, dy] of out) {
    const x = Math.round(cx) + dx, y = Math.round(cy) + dy;
    if (x < 0 || y < 0 || x >= w || y >= h) continue;
    const d = Math.hypot(dx, dy), m = 1 - smoothstep(r * 0.7, r * 1.2, d);
    if (m <= 0) continue;
    const i = (y * w + x) * 4, j = at(dx, dy);
    for (let c = 0; c < 3; c++) data[i + c] = Math.round(Math.min(255, Math.max(0, data[i + c] * (1 - m) + copy[j + c] * m)));
  }
  return true;
}

/** Whiten teeth inside `mouth` (the inner lip area): only bright, not very red pixels change, so lips and tongue are safe. */
export function whitenTeeth(img: Img, mouth: Float32Array, amount: number): void {
  if (amount <= 0) return;
  const { data } = img, n = img.width * img.height;
  for (let i = 0; i < n; i++) {
    if (mouth[i] <= 0.01) continue;
    const r = data[i * 4], g = data[i * 4 + 1], b = data[i * 4 + 2], l = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), sat = mx ? (mx - mn) / mx : 0;
    const tooth = smoothstep(0.32, 0.55, l) * (1 - smoothstep(0.38, 0.62, sat));
    const w = mouth[i] * tooth * amount;
    if (w <= 0) continue;
    const y = l * 255, grey = 0.5; // pull half of the colour towards grey (removes yellow), then lift the light
    const nr = (r + (y - r) * grey) * 1.1, ng = (g + (y - g) * grey) * 1.1, nb = (b + (y - b) * grey) * 1.12;
    data[i * 4] = Math.round(Math.min(255, r + (nr - r) * w)); data[i * 4 + 1] = Math.round(Math.min(255, g + (ng - g) * w)); data[i * 4 + 2] = Math.round(Math.min(255, b + (nb - b) * w));
  }
}

/** Brighten the eyes: `iris` lifts light and colour of the coloured part, `white` slightly clears the whites (both masks, 0 to 1). */
export function brightenEyes(img: Img, iris: Float32Array, white: Float32Array, amount: number): void {
  if (amount <= 0) return;
  const { data } = img, n = img.width * img.height;
  for (let i = 0; i < n; i++) {
    const mi = iris[i], mw = white[i];
    if (mi <= 0.01 && mw <= 0.01) continue;
    const r = data[i * 4], g = data[i * 4 + 1], b = data[i * 4 + 2], y = 0.299 * r + 0.587 * g + 0.114 * b;
    if (mi > 0.01) {
      const k = mi * amount, gain = 1 + 0.45 * k, sat = 1 + 0.35 * k;
      for (let c = 0; c < 3; c++) { const v = data[i * 4 + c]; data[i * 4 + c] = Math.round(Math.min(255, (y + (v - y) * sat) * gain)); }
    } else {
      const k = mw * amount * smoothstep(110, 190, y);
      for (let c = 0; c < 3; c++) { const v = data[i * 4 + c]; data[i * 4 + c] = Math.round(Math.min(255, v + (255 - v) * 0.22 * k)); }
    }
  }
}

/** Fill a polygon (points as 0 to 1 pairs) into a float mask of w × h. Scanline even-odd. */
export function polygonMask(pts: { x: number; y: number }[], w: number, h: number): Float32Array {
  const out = new Float32Array(w * h);
  if (pts.length < 3) return out;
  const P = pts.map((p) => ({ x: p.x * w, y: p.y * h }));
  for (let y = 0; y < h; y++) {
    const xs: number[] = [], yy = y + 0.5;
    for (let i = 0; i < P.length; i++) {
      const a = P[i], b = P[(i + 1) % P.length];
      if ((a.y <= yy && b.y > yy) || (b.y <= yy && a.y > yy)) xs.push(a.x + ((yy - a.y) / (b.y - a.y)) * (b.x - a.x));
    }
    xs.sort((p, q) => p - q);
    for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.max(0, Math.ceil(xs[k] - 0.5)); x <= Math.min(w - 1, Math.floor(xs[k + 1] - 0.5)); x++) out[y * w + x] = 1;
  }
  return out;
}
