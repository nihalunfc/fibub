// Pure pixel maths for the Photo editor. Works on RGBA arrays (like canvas ImageData.data), no DOM.
export type Params = {
  exposure: number; brightness: number; contrast: number; saturation: number; vibrance: number;
  warmth: number; tint: number; sharpen: number; blur: number; vignette: number; grayscale: number; sepia: number;
};
export const DEFAULTS: Params = { exposure: 0, brightness: 0, contrast: 0, saturation: 0, vibrance: 0, warmth: 0, tint: 0, sharpen: 0, blur: 0, vignette: 0, grayscale: 0, sepia: 0 };
export const RANGES: Record<keyof Params, [number, number]> = {
  exposure: [-100, 100], brightness: [-100, 100], contrast: [-100, 100], saturation: [-100, 100], vibrance: [-100, 100],
  warmth: [-100, 100], tint: [-100, 100], sharpen: [0, 100], blur: [0, 100], vignette: [0, 100], grayscale: [0, 100], sepia: [0, 100],
};
export type Preset = { id: string; label: string; p: Partial<Params> };
export const PRESETS: Preset[] = [
  { id: 'original', label: 'Original', p: {} },
  { id: 'warm', label: 'Warm', p: { warmth: 30, saturation: 10, contrast: 5 } },
  { id: 'cool', label: 'Cool', p: { warmth: -30, contrast: 5, saturation: 5 } },
  { id: 'fade', label: 'Fade', p: { contrast: -20, brightness: 8, saturation: -20 } },
  { id: 'mono', label: 'Mono', p: { grayscale: 100, contrast: 15 } },
  { id: 'vivid', label: 'Vivid', p: { saturation: 30, vibrance: 30, contrast: 15 } },
  { id: 'sepia', label: 'Sepia', p: { sepia: 80, contrast: 5 } },
  { id: 'dramatic', label: 'Dramatic', p: { contrast: 35, saturation: -15, vignette: 35, sharpen: 30 } },
  { id: 'soft', label: 'Soft', p: { brightness: 5, contrast: -10, blur: 6 } },
];
export const withPreset = (id: string): Params => ({ ...DEFAULTS, ...(PRESETS.find((p) => p.id === id)?.p ?? {}) });

const clamp = (v: number) => (v < 0 ? 0 : v > 255 ? 255 : v);

/** Per-pixel colour changes, in place: exposure, brightness, contrast, warmth, tint, saturation, vibrance, grayscale, sepia. */
export function adjustColors(d: Uint8ClampedArray | number[], p: Params): void {
  const ex = Math.pow(2, p.exposure / 50);
  const add = p.brightness * 1.28;
  const c = p.contrast * 2.55;
  const cf = (259 * (c + 255)) / (255 * (259 - c));
  const wm = p.warmth * 0.4, tn = p.tint * 0.4;
  const sat = 1 + p.saturation / 100, vib = p.vibrance / 100, gs = p.grayscale / 100, sp = p.sepia / 100;
  const doExp = p.exposure !== 0, doC = p.contrast !== 0;
  for (let i = 0; i < d.length; i += 4) {
    let r = d[i], g = d[i + 1], b = d[i + 2];
    if (doExp) { r *= ex; g *= ex; b *= ex; }
    r += add; g += add; b += add;
    if (doC) { r = cf * (r - 128) + 128; g = cf * (g - 128) + 128; b = cf * (b - 128) + 128; }
    r += wm; b -= wm; g -= tn;
    r = clamp(r); g = clamp(g); b = clamp(b);
    if (p.saturation !== 0 || vib !== 0) {
      const l = 0.299 * r + 0.587 * g + 0.114 * b;
      let k = sat;
      if (vib !== 0) { const mx = Math.max(r, g, b), mn = Math.min(r, g, b); k *= 1 + vib * (1 - (mx - mn) / 255); }
      r = clamp(l + (r - l) * k); g = clamp(l + (g - l) * k); b = clamp(l + (b - l) * k);
    }
    if (gs > 0) { const l = 0.299 * r + 0.587 * g + 0.114 * b; r += (l - r) * gs; g += (l - g) * gs; b += (l - b) * gs; }
    if (sp > 0) {
      const sr = 0.393 * r + 0.769 * g + 0.189 * b, sg = 0.349 * r + 0.686 * g + 0.168 * b, sb = 0.272 * r + 0.534 * g + 0.131 * b;
      r += (sr - r) * sp; g += (sg - g) * sp; b += (sb - b) * sp;
    }
    d[i] = clamp(r); d[i + 1] = clamp(g); d[i + 2] = clamp(b);
  }
}

/** Box blur (edges repeat), separable with running sums. Alpha is left alone. */
export function boxBlur(d: Uint8ClampedArray | number[], w: number, h: number, radius: number): void {
  const r = Math.round(radius);
  if (r < 1) return;
  const tmp = new Float32Array(w * h * 3);
  const win = 2 * r + 1;
  for (let y = 0; y < h; y++) for (let ch = 0; ch < 3; ch++) {
    let s = 0;
    for (let k = -r; k <= r; k++) s += d[(y * w + Math.min(w - 1, Math.max(0, k))) * 4 + ch];
    for (let x = 0; x < w; x++) {
      tmp[(y * w + x) * 3 + ch] = s / win;
      s += d[(y * w + Math.min(w - 1, x + r + 1)) * 4 + ch] - d[(y * w + Math.max(0, x - r)) * 4 + ch];
    }
  }
  for (let x = 0; x < w; x++) for (let ch = 0; ch < 3; ch++) {
    let s = 0;
    for (let k = -r; k <= r; k++) s += tmp[(Math.min(h - 1, Math.max(0, k)) * w + x) * 3 + ch];
    for (let y = 0; y < h; y++) {
      d[(y * w + x) * 4 + ch] = clamp(Math.round(s / win));
      s += tmp[(Math.min(h - 1, y + r + 1) * w + x) * 3 + ch] - tmp[(Math.max(0, y - r) * w + x) * 3 + ch];
    }
  }
}

/** Sharpen by adding `amount` (0 to 100) times the difference from a small blur (unsharp mask). */
export function sharpen(d: Uint8ClampedArray | number[], w: number, h: number, amount: number): void {
  if (amount <= 0) return;
  const copy = Array.from(d);
  boxBlur(copy, w, h, 1);
  const k = amount / 100 * 1.5;
  for (let i = 0; i < d.length; i += 4) for (let c = 0; c < 3; c++) d[i + c] = clamp(Math.round(d[i + c] + (d[i + c] - copy[i + c]) * k));
}

/** Darken towards the corners. Strength 0 to 100; the centre is untouched. */
export function vignette(d: Uint8ClampedArray | number[], w: number, h: number, strength: number): void {
  if (strength <= 0) return;
  const s = strength / 100, cx = (w - 1) / 2, cy = (h - 1) / 2, maxd = Math.hypot(cx, cy) || 1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const t = Math.hypot(x - cx, y - cy) / maxd; // 0 centre, 1 corner
    const f = 1 - s * Math.max(0, (t - 0.35) / 0.65) ** 2;
    const i = (y * w + x) * 4; d[i] = clamp(d[i] * f); d[i + 1] = clamp(d[i + 1] * f); d[i + 2] = clamp(d[i + 2] * f);
  }
}

/** The whole edit in a fixed order. Blur size is a share of the picture's short side, so preview and export match. */
export function applyAll(d: Uint8ClampedArray | number[], w: number, h: number, p: Params): void {
  adjustColors(d, p);
  if (p.blur > 0) boxBlur(d, w, h, p.blur / 100 * Math.min(w, h) * 0.05);
  if (p.sharpen > 0) sharpen(d, w, h, p.sharpen);
  if (p.vignette > 0) vignette(d, w, h, p.vignette);
}

export type Rect = { x: number; y: number; w: number; h: number };
export const ASPECTS: { id: string; label: string; r: number | null }[] = [
  { id: 'free', label: 'Free', r: null }, { id: '1:1', label: 'Square 1:1', r: 1 }, { id: '4:3', label: '4:3', r: 4 / 3 }, { id: '3:2', label: '3:2', r: 3 / 2 },
  { id: '16:9', label: '16:9', r: 16 / 9 }, { id: '4:5', label: '4:5 (Instagram)', r: 4 / 5 }, { id: '9:16', label: '9:16 (story)', r: 9 / 16 },
];
/**
 * A crop rectangle. With an aspect ratio, `size` (0.1 to 1) is how much of the largest fitting box to keep.
 * Without one, `size` is the width share and `sizeH` the height share. posX/posY (0 to 1) slide it around the picture.
 */
export function cropRect(w: number, h: number, aspect: number | null, size: number, sizeH: number, posX: number, posY: number): Rect {
  let cw: number, ch: number;
  if (aspect) {
    const bw = Math.min(w, h * aspect), bh = bw / aspect;
    cw = bw * size; ch = bh * size;
  } else { cw = w * size; ch = h * sizeH; }
  cw = Math.max(1, Math.min(w, Math.round(cw))); ch = Math.max(1, Math.min(h, Math.round(ch)));
  const x = Math.round((w - cw) * Math.min(1, Math.max(0, posX))), y = Math.round((h - ch) * Math.min(1, Math.max(0, posY)));
  return { x, y, w: cw, h: ch };
}
/** Size after turning by a multiple of 90 degrees. */
export const turnedSize = (w: number, h: number, rot: number) => (((rot % 180) + 180) % 180 === 90 ? { w: h, h: w } : { w, h });
/** Size that fits inside max x max, never bigger than the original. */
export function fitSize(w: number, h: number, max: number) { const k = Math.min(1, max / Math.max(w, h)); return { w: Math.max(1, Math.round(w * k)), h: Math.max(1, Math.round(h * k)) }; }
