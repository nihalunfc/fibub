// Helpers for the GIF maker: layout of each picture inside the frame, delays, reordering and Floyd-Steinberg dithering.
// The GIF writer itself (median cut, LZW, GIF89a) is shared with Video to GIF (copied to gif-encode.ts so it can be tested in Node; it also takes a repeat count).
import { medianCut, fixedPalette, mapPixels, GifWriter } from './gif-encode.ts';
import type { Palette } from './gif-encode.ts';
export { medianCut, fixedPalette, mapPixels, GifWriter };
export type { Palette };

export type Fit = 'fit' | 'fill' | 'stretch';
/** Where to draw a picture of sw x sh inside a W x H frame. fit = whole picture with bars, fill = crop to cover, stretch = squash. */
export function placeImage(sw: number, sh: number, W: number, H: number, mode: Fit) {
  if (mode === 'stretch') return { dx: 0, dy: 0, dw: W, dh: H };
  const k = mode === 'fit' ? Math.min(W / sw, H / sh) : Math.max(W / sw, H / sh);
  const dw = Math.max(1, Math.round(sw * k)), dh = Math.max(1, Math.round(sh * k));
  return { dx: Math.round((W - dw) / 2), dy: Math.round((H - dh) / 2), dw, dh };
}
/** Frame size: the chosen width (kept within 16..1200) and the first picture's shape. */
export function frameSize(w: number, firstW: number, firstH: number) {
  const W = Math.max(16, Math.min(1200, Math.round(w) || 400));
  return { W, H: Math.max(16, Math.round((W * firstH) / firstW)) };
}
/** GIF delays are whole hundredths of a second; most viewers treat under 2 as 10, so 2 is the floor. */
export const delayCs = (ms: number) => Math.max(2, Math.round(ms / 10));
/** Loop count for the file: 0 = forever, n = play n times (GIF stores the number of repeats after the first play). */
export const loopRepeats = (plays: number) => (plays <= 0 ? 0 : Math.max(1, Math.round(plays) - 1));
export function move<T>(a: T[], from: number, to: number): T[] {
  if (from === to || from < 0 || from >= a.length) return a.slice();
  const b = a.slice(), [x] = b.splice(from, 1); b.splice(Math.max(0, Math.min(b.length, to)), 0, x); return b;
}
export const kb = (b: number) => (b >= 1e6 ? (b / 1e6).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1e3)) + ' KB');

/** Floyd-Steinberg dithering: spreads each pixel's colour error onto its neighbours so gradients look smoother with few colours. */
export function ditherMap(px: Uint8ClampedArray, w: number, h: number, pal: Palette): Uint8Array {
  const out = new Uint8Array(w * h), P = pal.rgb, buf = new Float32Array(w * h * 3);
  for (let i = 0; i < w * h; i++) { buf[i * 3] = px[i * 4]; buf[i * 3 + 1] = px[i * 4 + 1]; buf[i * 3 + 2] = px[i * 4 + 2]; }
  const cache = new Int16Array(32768).fill(-1);
  const near = (r: number, g: number, b: number) => {
    const key = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3); let c = cache[key];
    if (c < 0) { let best = 1e9; c = 0; for (let k = 0; k < pal.n; k++) { const dr = P[k * 3] - r, dg = P[k * 3 + 1] - g, db = P[k * 3 + 2] - b, d = 2 * dr * dr + 4 * dg * dg + 3 * db * db; if (d < best) { best = d; c = k; } } cache[key] = c; }
    return c;
  };
  const clamp = (v: number) => (v < 0 ? 0 : v > 255 ? 255 : v);
  const spread = (x: number, y: number, er: number, eg: number, eb: number, f: number) => {
    if (x < 0 || x >= w || y >= h) return; const o = (y * w + x) * 3; buf[o] += er * f; buf[o + 1] += eg * f; buf[o + 2] += eb * f;
  };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const o = (y * w + x) * 3, r = clamp(Math.round(buf[o])), g = clamp(Math.round(buf[o + 1])), b = clamp(Math.round(buf[o + 2]));
    const c = near(r, g, b); out[y * w + x] = c;
    const er = r - P[c * 3], eg = g - P[c * 3 + 1], eb = b - P[c * 3 + 2];
    spread(x + 1, y, er, eg, eb, 7 / 16); spread(x - 1, y + 1, er, eg, eb, 3 / 16); spread(x, y + 1, er, eg, eb, 5 / 16); spread(x + 1, y + 1, er, eg, eb, 1 / 16);
  }
  return out;
}
