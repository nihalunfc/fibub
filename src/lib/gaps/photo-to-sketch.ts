// Photo to sketch: pure pixel maths on RGBA arrays (Uint8ClampedArray + width/height). No DOM.
export type Effect = 'pencil' | 'line' | 'charcoal' | 'cartoon' | 'colour';
export const EFFECTS: { id: Effect; label: string; help: string }[] = [
  { id: 'pencil', label: 'Pencil sketch', help: 'Soft grey pencil shading on white paper.' },
  { id: 'line', label: 'Line art', help: 'Clean black outlines only.' },
  { id: 'charcoal', label: 'Charcoal', help: 'Darker, thicker, smudgy strokes.' },
  { id: 'cartoon', label: 'Cartoon', help: 'Flat colours with dark outlines.' },
  { id: 'colour', label: 'Colour pencil', help: 'Pencil shading tinted with the photo colours.' },
];
export type Opts = { strength: number; blur: number; threshold: number };
export const DEFAULT_OPTS: Opts = { strength: 50, blur: 8, threshold: 30 };

const clamp = (v: number, lo = 0, hi = 255) => (v < lo ? lo : v > hi ? hi : v);

/** Size that fits inside max x max, never enlarging. */
export function fitSize(w: number, h: number, max = 2000): { w: number; h: number } {
  const s = Math.min(1, max / Math.max(w, h));
  return { w: Math.max(1, Math.round(w * s)), h: Math.max(1, Math.round(h * s)) };
}

/** Greyscale (0..255) from RGBA; transparent pixels count as white. */
export function toGray(rgba: Uint8ClampedArray, w: number, h: number): Uint8ClampedArray {
  const g = new Uint8ClampedArray(w * h);
  for (let i = 0; i < w * h; i++) {
    const a = rgba[i * 4 + 3] / 255;
    const r = rgba[i * 4] * a + 255 * (1 - a), gg = rgba[i * 4 + 1] * a + 255 * (1 - a), b = rgba[i * 4 + 2] * a + 255 * (1 - a);
    g[i] = Math.round(0.299 * r + 0.587 * gg + 0.114 * b);
  }
  return g;
}

export function invertGray(g: Uint8ClampedArray): Uint8ClampedArray {
  const o = new Uint8ClampedArray(g.length);
  for (let i = 0; i < g.length; i++) o[i] = 255 - g[i];
  return o;
}

/** Separable Gaussian blur of a one-channel image; sigma in pixels (0 = copy). Edges are clamped. */
export function gaussianBlur(src: Uint8ClampedArray, w: number, h: number, sigma: number): Uint8ClampedArray {
  if (sigma <= 0) return new Uint8ClampedArray(src);
  const r = Math.max(1, Math.ceil(sigma * 3));
  const k: number[] = []; let sum = 0;
  for (let i = -r; i <= r; i++) { const v = Math.exp(-(i * i) / (2 * sigma * sigma)); k.push(v); sum += v; }
  for (let i = 0; i < k.length; i++) k[i] /= sum;
  const tmp = new Float32Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let a = 0;
    for (let i = -r; i <= r; i++) a += src[y * w + clamp(x + i, 0, w - 1)] * k[i + r];
    tmp[y * w + x] = a;
  }
  const out = new Uint8ClampedArray(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let a = 0;
    for (let i = -r; i <= r; i++) a += tmp[clamp(y + i, 0, h - 1) * w + x] * k[i + r];
    out[y * w + x] = Math.round(a);
  }
  return out;
}

/** Colour-dodge of base by blend: base * 255 / (255 - blend), white where blend is 255. */
export function colourDodge(base: Uint8ClampedArray, blend: Uint8ClampedArray): Uint8ClampedArray {
  const o = new Uint8ClampedArray(base.length);
  for (let i = 0; i < base.length; i++) o[i] = blend[i] >= 255 ? 255 : Math.min(255, Math.round((base[i] * 255) / (255 - blend[i])));
  return o;
}

/** Sobel edge strength scaled so a full black-to-white step reads 255. Border pixels use clamped neighbours. */
export function sobel(g: Uint8ClampedArray, w: number, h: number): Float32Array {
  const m = new Float32Array(w * h);
  const at = (x: number, y: number) => g[clamp(y, 0, h - 1) * w + clamp(x, 0, w - 1)];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const gx = -at(x - 1, y - 1) - 2 * at(x - 1, y) - at(x - 1, y + 1) + at(x + 1, y - 1) + 2 * at(x + 1, y) + at(x + 1, y + 1);
    const gy = -at(x - 1, y - 1) - 2 * at(x, y - 1) - at(x + 1, y - 1) + at(x - 1, y + 1) + 2 * at(x, y + 1) + at(x + 1, y + 1);
    m[y * w + x] = Math.min(255, Math.sqrt(gx * gx + gy * gy) / 4);
  }
  return m;
}

/** 1 where edge strength is above threshold, else 0. */
export function edgeMask(mag: Float32Array, threshold: number): Uint8Array {
  const o = new Uint8Array(mag.length);
  for (let i = 0; i < mag.length; i++) o[i] = mag[i] > threshold ? 1 : 0;
  return o;
}

/** Grow a 0/1 mask by one pixel in every direction (3x3). */
export function dilate(mask: Uint8Array, w: number, h: number): Uint8Array {
  const o = new Uint8Array(mask.length);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let v = 0;
    for (let j = -1; j <= 1 && !v; j++) for (let i = -1; i <= 1; i++) {
      const xx = x + i, yy = y + j;
      if (xx >= 0 && yy >= 0 && xx < w && yy < h && mask[yy * w + xx]) { v = 1; break; }
    }
    o[y * w + x] = v;
  }
  return o;
}

/** Snap a 0..255 value to one of `levels` evenly spaced values (2 gives 0 or 255). */
export function posterizeValue(v: number, levels: number): number {
  const L = Math.max(2, Math.round(levels));
  return Math.round((Math.round((v / 255) * (L - 1)) * 255) / (L - 1));
}

export function posterize(rgba: Uint8ClampedArray, levels: number): Uint8ClampedArray {
  const o = new Uint8ClampedArray(rgba);
  for (let i = 0; i < o.length; i += 4) for (let c = 0; c < 3; c++) o[i + c] = posterizeValue(rgba[i + c], levels);
  return o;
}

function grayToRgba(g: ArrayLike<number>): Uint8ClampedArray {
  const o = new Uint8ClampedArray(g.length * 4);
  for (let i = 0; i < g.length; i++) { o[i * 4] = o[i * 4 + 1] = o[i * 4 + 2] = g[i]; o[i * 4 + 3] = 255; }
  return o;
}

/** Pencil: gray, inverted, blurred, then dodged. Strength 50 is normal; higher is darker, lower is fainter. */
export function pencilGray(rgba: Uint8ClampedArray, w: number, h: number, o: Opts): Uint8ClampedArray {
  const g = toGray(rgba, w, h);
  const dodged = colourDodge(g, gaussianBlur(invertGray(g), w, h, o.blur));
  const f = o.strength / 50;
  const out = new Uint8ClampedArray(dodged.length);
  for (let i = 0; i < out.length; i++) out[i] = clamp(Math.round(255 - (255 - dodged[i]) * f));
  return out;
}

/** Line art: black lines (Sobel above threshold) on white. A little blur first removes noise. */
export function lineArt(rgba: Uint8ClampedArray, w: number, h: number, o: Opts): Uint8ClampedArray {
  const g = gaussianBlur(toGray(rgba, w, h), w, h, Math.min(o.blur, 3) / 3);
  const mask = edgeMask(sobel(g, w, h), o.threshold);
  const out = new Uint8ClampedArray(w * h);
  for (let i = 0; i < out.length; i++) out[i] = mask[i] ? 0 : 255;
  return out;
}

/** Charcoal: pencil tones pushed darker (gamma) with thick edges drawn over. */
export function charcoalGray(rgba: Uint8ClampedArray, w: number, h: number, o: Opts): Uint8ClampedArray {
  const p = pencilGray(rgba, w, h, { ...o, strength: Math.min(100, o.strength * 1.5) });
  const mask = dilate(edgeMask(sobel(gaussianBlur(toGray(rgba, w, h), w, h, 1), w, h), o.threshold + 10), w, h);
  const out = new Uint8ClampedArray(p.length);
  for (let i = 0; i < out.length; i++) {
    const v = Math.pow(p[i] / 255, 2.2) * 255;
    out[i] = mask[i] ? Math.min(v, 30) : Math.round(v);
  }
  return out;
}

function blurRgba(rgba: Uint8ClampedArray, w: number, h: number, sigma: number): Uint8ClampedArray {
  const o = new Uint8ClampedArray(rgba.length);
  for (let c = 0; c < 4; c++) {
    const ch = new Uint8ClampedArray(w * h);
    for (let i = 0; i < w * h; i++) ch[i] = rgba[i * 4 + c];
    const b = gaussianBlur(ch, w, h, sigma);
    for (let i = 0; i < w * h; i++) o[i * 4 + c] = b[i];
  }
  return o;
}

/** Cartoon: smooth, posterise colours (strength sets 3..10 levels), dark outlines. */
export function cartoon(rgba: Uint8ClampedArray, w: number, h: number, o: Opts): Uint8ClampedArray {
  const levels = Math.round(3 + (clamp(o.strength, 0, 100) / 100) * 7);
  const out = posterize(blurRgba(rgba, w, h, Math.min(o.blur, 6) / 3), levels);
  const mask = edgeMask(sobel(gaussianBlur(toGray(rgba, w, h), w, h, 1), w, h), o.threshold);
  for (let i = 0; i < w * h; i++) { out[i * 4 + 3] = 255; if (mask[i]) out[i * 4] = out[i * 4 + 1] = out[i * 4 + 2] = 20; }
  return out;
}

/** Colour pencil: pencil shading multiplied with a pale version of the photo colours. */
export function colourPencil(rgba: Uint8ClampedArray, w: number, h: number, o: Opts): Uint8ClampedArray {
  const p = pencilGray(rgba, w, h, o);
  const soft = blurRgba(rgba, w, h, Math.max(1, o.blur / 2));
  const out = new Uint8ClampedArray(rgba.length);
  for (let i = 0; i < w * h; i++) {
    for (let c = 0; c < 3; c++) {
      const tint = 255 - (255 - soft[i * 4 + c]) * 0.7;
      out[i * 4 + c] = Math.round((tint * p[i]) / 255);
    }
    out[i * 4 + 3] = 255;
  }
  return out;
}

/** Apply an effect; returns new RGBA (opaque). */
export function applyEffect(effect: Effect, rgba: Uint8ClampedArray, w: number, h: number, o: Opts = DEFAULT_OPTS): Uint8ClampedArray {
  if (effect === 'line') return grayToRgba(lineArt(rgba, w, h, o));
  if (effect === 'charcoal') return grayToRgba(charcoalGray(rgba, w, h, o));
  if (effect === 'cartoon') return cartoon(rgba, w, h, o);
  if (effect === 'colour') return colourPencil(rgba, w, h, o);
  return grayToRgba(pencilGray(rgba, w, h, o));
}
