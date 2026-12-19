// Classic image maths for "Sky replacement" (#T2347). No AI model: the sky is found by colour, smoothness and position
// (a region connected to the top edge), its edge is lined up with the picture by a guided filter, and new skies are drawn
// by code. Plain TypeScript with no DOM (checked in tests/creator-b7.mjs). Pictures are RGBA bytes, masks 0 to 1 floats.
import { boxBlur, guidedFilter, luma } from '../ai/mask.ts';

export type Img = { data: Uint8ClampedArray; width: number; height: number };
const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const smoothstep = (a: number, b: number, x: number) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };

/** How sky-like each pixel is (0 to 1): blue, white, grey, warm or dark colour, smooth (no texture), and higher up in the picture. */
export function skyScore(img: Img): Float32Array {
  const { width: w, height: h, data } = img, n = w * h, L = luma(data, n), out = new Float32Array(n);
  // Texture: brightness change per pixel, spread over a small neighbourhood.
  const sm = boxBlur(L, w, h, 1), g = new Float32Array(n);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, dx = sm[y * w + Math.min(w - 1, x + 1)] - sm[y * w + Math.max(0, x - 1)], dy = sm[Math.min(h - 1, y + 1) * w + x] - sm[Math.max(0, y - 1) * w + x];
    g[i] = Math.abs(dx) + Math.abs(dy);
  }
  const tex = boxBlur(g, w, h, 2);
  for (let y = 0; y < h; y++) {
    const prior = 1 - 0.5 * smoothstep(0.5, 1, y / h), warmOk = y / h < 0.65;
    for (let x = 0; x < w; x++) {
      const i = y * w + x, r = data[i * 4] / 255, gg = data[i * 4 + 1] / 255, b = data[i * 4 + 2] / 255, l = L[i];
      const mx = Math.max(r, gg, b), mn = Math.min(r, gg, b), sat = mx ? (mx - mn) / mx : 0;
      const blue = smoothstep(0.03, 0.12, b - r) * (b >= gg - 0.03 ? 1 : 0.3) * smoothstep(0.2, 0.35, l);
      const white = (1 - smoothstep(0.1, 0.25, sat)) * smoothstep(0.5, 0.7, l);
      const grey = (1 - smoothstep(0.08, 0.16, sat)) * smoothstep(0.35, 0.5, l) * 0.75;
      const warm = warmOk && r > gg && gg >= b * 0.8 ? 0.7 * smoothstep(0.5, 0.7, l) * smoothstep(0.1, 0.3, sat) : 0;
      const night = l < 0.22 && b >= r - 0.02 ? 0.7 : 0;
      const col = Math.max(blue, white, grey, warm, night);
      out[i] = col * (1 - smoothstep(0.012, 0.05, tex[i])) * prior;
    }
  }
  return out;
}

/** Keep only the candidate pixels connected to the top edge (4-way). `thr` is the score a pixel needs. */
export function topConnected(score: Float32Array, w: number, h: number, thr: number): Uint8Array {
  const reg = new Uint8Array(w * h), stack: number[] = [];
  for (let y = 0; y < Math.min(2, h); y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (score[i] > thr && !reg[i]) { reg[i] = 1; stack.push(i); } }
  while (stack.length) {
    const j = stack.pop()!, x = j % w, y = (j - x) / w;
    if (x > 0 && !reg[j - 1] && score[j - 1] > thr) { reg[j - 1] = 1; stack.push(j - 1); }
    if (x < w - 1 && !reg[j + 1] && score[j + 1] > thr) { reg[j + 1] = 1; stack.push(j + 1); }
    if (y > 0 && !reg[j - w] && score[j - w] > thr) { reg[j - w] = 1; stack.push(j - w); }
    if (y < h - 1 && !reg[j + w] && score[j + w] > thr) { reg[j + w] = 1; stack.push(j + w); }
  }
  return reg;
}

/** The sky mask for a picture. `sensitivity` 0 (strict) to 100 (takes more). Edge lined up with the picture. */
export function detectSky(img: Img, sensitivity = 50, scoreOnce?: Float32Array): Float32Array {
  const { width: w, height: h } = img, score = scoreOnce ?? skyScore(img);
  const thr = 0.8 - 0.5 * (sensitivity / 100);
  const reg = topConnected(score, w, h, thr), m = new Float32Array(w * h);
  for (let i = 0; i < m.length; i++) m[i] = reg[i];
  const soft = boxBlur(m, w, h, 2), L = luma(img.data, w * h);
  return guidedFilter({ data: soft, width: w, height: h }, L, Math.max(3, Math.round(Math.max(w, h) / 90)), 1.5e-3).data;
}

export type Stroke = { x: number; y: number; r: number; add: boolean };
/** Apply the brush: strokes in 0 to 1 of the width and height, radius as a share of the width. Add paints sky, remove clears it. */
export function applyStrokes(mask: Float32Array, w: number, h: number, strokes: Stroke[]): Float32Array {
  const out = mask.slice();
  for (const s of strokes) {
    const cx = s.x * w, cy = s.y * h, r = Math.max(1, s.r * w);
    for (let y = Math.max(0, Math.floor(cy - r - 1)); y <= Math.min(h - 1, Math.ceil(cy + r + 1)); y++) for (let x = Math.max(0, Math.floor(cx - r - 1)); x <= Math.min(w - 1, Math.ceil(cx + r + 1)); x++) {
      const k = clamp01((r - Math.hypot(x + 0.5 - cx, y + 0.5 - cy)) / Math.max(1, r * 0.35)), i = y * w + x;
      out[i] = s.add ? Math.max(out[i], k) : Math.min(out[i], 1 - k);
    }
  }
  return out;
}

export const coverage = (m: Float32Array) => { let s = 0; for (const v of m) s += v; return m.length ? s / m.length : 0; };

// ---- skies drawn by code
export type SkyKind = 'clear' | 'sunset' | 'golden' | 'overcast' | 'night';
export const SKY_NAMES: Record<SkyKind, string> = { clear: 'Clear blue', sunset: 'Sunset', golden: 'Golden hour', overcast: 'Overcast', night: 'Night with stars' };
type RGB = [number, number, number];
const STOPS: Record<SkyKind, { at: number; c: RGB }[]> = {
  clear: [{ at: 0, c: [26, 104, 198] }, { at: 1, c: [172, 214, 247] }],
  sunset: [{ at: 0, c: [38, 48, 108] }, { at: 0.55, c: [196, 84, 112] }, { at: 1, c: [255, 172, 82] }],
  golden: [{ at: 0, c: [88, 148, 214] }, { at: 0.6, c: [214, 206, 190] }, { at: 1, c: [252, 208, 142] }],
  overcast: [{ at: 0, c: [132, 138, 148] }, { at: 1, c: [206, 209, 214] }],
  night: [{ at: 0, c: [4, 7, 22] }, { at: 1, c: [28, 38, 76] }],
};
const CLOUD: Record<SkyKind, { cover: number; c: RGB; shade: RGB } | null> = {
  clear: { cover: 0.42, c: [255, 255, 255], shade: [205, 220, 238] },
  sunset: { cover: 0.5, c: [255, 190, 150], shade: [130, 70, 110] },
  golden: { cover: 0.45, c: [255, 240, 215], shade: [206, 176, 150] },
  overcast: { cover: 0.9, c: [226, 228, 232], shade: [120, 126, 136] },
  night: null,
};
function hash(x: number, y: number, s: number) { let h = (x * 374761393 + y * 668265263 + s * 2147483647) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
function vnoise(x: number, y: number, s: number) {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  return (hash(xi, yi, s) * (1 - u) + hash(xi + 1, yi, s) * u) * (1 - v) + (hash(xi, yi + 1, s) * (1 - u) + hash(xi + 1, yi + 1, s) * u) * v;
}
const fbm = (x: number, y: number, s: number) => { let a = 0.5, f = 1, t = 0; for (let o = 0; o < 5; o++) { t += a * vnoise(x * f, y * f, s + o); a *= 0.5; f *= 2; } return t / 0.96875; };

/** Draw a built-in sky (gradient, clouds, stars) of w × h pixels. `seed` changes the clouds; `scale` makes them bigger or smaller. */
export function drawSky(kind: SkyKind, w: number, h: number, seed = 1, scale = 1): Img {
  const data = new Uint8ClampedArray(w * h * 4), st = STOPS[kind], cl = CLOUD[kind];
  const grad = (t: number): RGB => {
    for (let i = 1; i < st.length; i++) if (t <= st[i].at) { const a = st[i - 1], b = st[i], k = (t - a.at) / (b.at - a.at); return [a.c[0] + (b.c[0] - a.c[0]) * k, a.c[1] + (b.c[1] - a.c[1]) * k, a.c[2] + (b.c[2] - a.c[2]) * k]; }
    return st[st.length - 1].c;
  };
  const f = 5 / (Math.max(w, 1) * Math.max(0.2, scale));
  for (let y = 0; y < h; y++) {
    const base = grad(y / Math.max(1, h - 1));
    for (let x = 0; x < w; x++) {
      let r = base[0], g = base[1], b = base[2];
      if (cl) {
        const n = fbm(x * f, y * f * 2.2, seed), d = smoothstep(1 - cl.cover - 0.12, 1 - cl.cover + 0.14, n) * (kind === 'overcast' ? 1 : 1 - 0.55 * (y / h));
        // Darker underside: compare with the noise a little lower.
        const lit = clamp01(0.5 + (fbm(x * f, (y + 6) * f * 2.2, seed) - n) * 4);
        const cr = cl.shade[0] + (cl.c[0] - cl.shade[0]) * lit, cg = cl.shade[1] + (cl.c[1] - cl.shade[1]) * lit, cb = cl.shade[2] + (cl.c[2] - cl.shade[2]) * lit;
        r += (cr - r) * d; g += (cg - g) * d; b += (cb - b) * d;
      }
      const i = (y * w + x) * 4; data[i] = r; data[i + 1] = g; data[i + 2] = b; data[i + 3] = 255;
    }
  }
  if (kind === 'night') {
    const stars = Math.round((w * h) / 2600);
    for (let k = 0; k < stars; k++) {
      const x = Math.floor(hash(k, 1, seed) * w), y = Math.floor(Math.pow(hash(k, 2, seed), 1.4) * h), br = 120 + hash(k, 3, seed) * 135, big = hash(k, 4, seed) > 0.93 ? 1 : 0;
      for (let dy = -big; dy <= big; dy++) for (let dx = -big; dx <= big; dx++) {
        const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue;
        const i = (yy * w + xx) * 4, a = big && (dx || dy) ? 0.45 : 1;
        for (let c = 0; c < 3; c++) data[i + c] = Math.min(255, data[i + c] + (br - data[i + c]) * a);
      }
    }
    const mx = w * 0.78, my = h * 0.2, mr = Math.max(4, w * 0.035);
    for (let y = Math.max(0, Math.floor(my - mr - 1)); y < Math.min(h, my + mr + 1); y++) for (let x = Math.max(0, Math.floor(mx - mr - 1)); x < Math.min(w, mx + mr + 1); x++) {
      const k = clamp01(mr - Math.hypot(x - mx, y - my) + 0.5), i = (y * w + x) * 4;
      for (let c = 0; c < 3; c++) data[i + c] += ([240, 238, 220][c] - data[i + c]) * k;
    }
  }
  return { data, width: w, height: h };
}

export type Compose = { match: number };
/**
 * Put `sky` (same size) where `mask` is 1. `match` (0 to 1) also tints and lights the ground to suit the new sky:
 * its colour is pulled towards the new sky's colour and its brightness follows the change in sky brightness.
 * Returns the new picture and the numbers used.
 */
export function composeSky(img: Img, sky: Img, mask: Float32Array, o: Compose): { out: Img; tint: RGB; gain: number } {
  const { width: w, height: h, data } = img, n = w * h, out = new Uint8ClampedArray(data.length);
  let so = [0, 0, 0], sn = [0, 0, 0], wsum = 0;
  for (let i = 0; i < n; i++) { const m = mask[i]; if (m <= 0.01) continue; wsum += m; for (let c = 0; c < 3; c++) { so[c] += data[i * 4 + c] * m; sn[c] += sky.data[i * 4 + c] * m; } }
  let tint: RGB = [1, 1, 1], gain = 1;
  if (wsum > 1) {
    const lo = (0.299 * so[0] + 0.587 * so[1] + 0.114 * so[2]) / wsum, ln = (0.299 * sn[0] + 0.587 * sn[1] + 0.114 * sn[2]) / wsum;
    const avg = (sn[0] + sn[1] + sn[2]) / 3 / wsum || 1;
    tint = [sn[0] / wsum / avg, sn[1] / wsum / avg, sn[2] / wsum / avg];
    gain = Math.min(1.25, Math.max(0.45, (ln + 20) / (lo + 20)));
  }
  const k = clamp01(o.match);
  for (let i = 0; i < n; i++) {
    const m = clamp01(mask[i]);
    for (let c = 0; c < 3; c++) {
      const fg = data[i * 4 + c] * (1 + (tint[c] - 1) * 0.55 * k) * (1 + (gain - 1) * k);
      out[i * 4 + c] = Math.round(Math.min(255, Math.max(0, fg * (1 - m) + sky.data[i * 4 + c] * m)));
    }
    out[i * 4 + 3] = 255;
  }
  return { out: { data: out, width: w, height: h }, tint, gain };
}
