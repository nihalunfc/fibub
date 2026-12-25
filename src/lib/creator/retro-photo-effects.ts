// Retro effects: duotone, halftone, risograph, film grain, VHS, glitch / RGB split, pixelate, vignette.
// Pure maths on RGBA bytes, no DOM. Every effect is deterministic for a given seed, so the preview equals the download.

export type Img = { data: Uint8ClampedArray; width: number; height: number };
export type Effect = 'duotone' | 'halftone' | 'riso' | 'grain' | 'vhs' | 'glitch' | 'pixelate' | 'vignette';
export type Fx = { id: Effect; label: string; note: string; amount: number; colourA?: string; colourB?: string };

export const EFFECTS: { id: Effect; label: string; note: string; defaultAmount: number; min: number; max: number; amountLabel: string; colours?: [string, string] }[] = [
  { id: 'duotone', label: 'Duotone', note: 'Two colours only: shadows and highlights', defaultAmount: 100, min: 0, max: 100, amountLabel: 'Strength', colours: ['#1b1464', '#ff7bb0'] },
  { id: 'halftone', label: 'Halftone', note: 'Newspaper dots', defaultAmount: 8, min: 3, max: 24, amountLabel: 'Dot size (px)', colours: ['#111111', '#fffaf0'] },
  { id: 'riso', label: 'Risograph', note: 'Two ink layers, a little off-register', defaultAmount: 60, min: 0, max: 100, amountLabel: 'Ink wobble', colours: ['#ff4f8b', '#2a6cff'] },
  { id: 'grain', label: 'Film grain', note: 'Fine noise like fast film', defaultAmount: 35, min: 0, max: 100, amountLabel: 'Amount' },
  { id: 'vhs', label: 'VHS tape', note: 'Scan lines, colour bleed, noise', defaultAmount: 60, min: 0, max: 100, amountLabel: 'Wear' },
  { id: 'glitch', label: 'Glitch', note: 'RGB split and slipped rows', defaultAmount: 50, min: 0, max: 100, amountLabel: 'Amount' },
  { id: 'pixelate', label: 'Pixelate', note: 'Big square pixels', defaultAmount: 12, min: 2, max: 64, amountLabel: 'Block size (px)' },
  { id: 'vignette', label: 'Vignette', note: 'Dark corners', defaultAmount: 50, min: 0, max: 100, amountLabel: 'Strength' },
];

// small fast seeded random (mulberry32)
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export const hex = (s: string): [number, number, number] => { const m = /^#?([0-9a-f]{6})$/i.exec(s.trim()); const n = m ? parseInt(m[1], 16) : 0; return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const lum = (r: number, g: number, b: number) => (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
const clamp = (v: number) => (v < 0 ? 0 : v > 255 ? 255 : v);
const copy = (im: Img): Img => ({ data: new Uint8ClampedArray(im.data), width: im.width, height: im.height });

export function duotone(im: Img, dark: string, light: string, strength: number): void {
  const a = hex(dark), b = hex(light), k = strength / 100, d = im.data;
  for (let i = 0; i < d.length; i += 4) {
    const y = lum(d[i], d[i + 1], d[i + 2]);
    for (let c = 0; c < 3; c++) d[i + c] = d[i + c] * (1 - k) + (a[c] + (b[c] - a[c]) * y) * k;
  }
}

export function halftone(im: Img, dot: number, ink: string, paper: string): void {
  const src = copy(im), d = im.data, w = im.width, h = im.height, cell = Math.max(2, Math.round(dot));
  const ik = hex(ink), pa = hex(paper);
  for (let i = 0; i < d.length; i += 4) { d[i] = pa[0]; d[i + 1] = pa[1]; d[i + 2] = pa[2]; d[i + 3] = 255; }
  // grid rotated 45 degrees, as in print
  const ca = Math.SQRT1_2, sa = Math.SQRT1_2;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const u = x * ca + y * sa, v = -x * sa + y * ca;
    const cu = (Math.floor(u / cell) + 0.5) * cell, cv = (Math.floor(v / cell) + 0.5) * cell;
    const sx = Math.max(0, Math.min(w - 1, Math.round(cu * ca - cv * sa))), sy = Math.max(0, Math.min(h - 1, Math.round(cu * sa + cv * ca)));
    const j = (sy * w + sx) * 4, dark = 1 - lum(src.data[j], src.data[j + 1], src.data[j + 2]);
    const radius = cell * 0.72 * Math.sqrt(dark), dd = Math.hypot(u - cu, v - cv);
    const cover = Math.max(0, Math.min(1, radius - dd + 0.5));
    const i = (y * w + x) * 4;
    for (let c = 0; c < 3; c++) d[i + c] = pa[c] + (ik[c] - pa[c]) * cover;
  }
}

export function riso(im: Img, inkA: string, inkB: string, wobble: number, seed = 1): void {
  const src = copy(im), d = im.data, w = im.width, h = im.height, r = rng(seed);
  const a = hex(inkA), b = hex(inkB), off = Math.round((wobble / 100) * Math.max(2, w / 150));
  const paper: [number, number, number] = [250, 246, 236];
  const grain = new Float32Array(w * h); for (let i = 0; i < grain.length; i++) grain[i] = r();
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const ia = (y * w + x) * 4;
    const xb = Math.max(0, Math.min(w - 1, x + off)), yb = Math.max(0, Math.min(h - 1, y - off));
    const ib = (yb * w + xb) * 4;
    // layer A takes the darkness of red, layer B the darkness of blue; speckled like a stencil
    const da = (1 - src.data[ia] / 255) * (0.82 + 0.18 * grain[y * w + x]), db = (1 - src.data[ib + 2] / 255) * (0.82 + 0.18 * grain[(yb * w + xb)]);
    for (let c = 0; c < 3; c++) {
      let v = paper[c];
      v = v * (1 - da) + (v * a[c] / 255) * da;   // multiply-style ink over paper
      v = v * (1 - db) + (v * b[c] / 255) * db;
      d[ia + c] = v;
    }
    d[ia + 3] = 255;
  }
}

export function grain(im: Img, amount: number, seed = 1): void {
  const d = im.data, r = rng(seed), k = amount * 1.2;
  for (let i = 0; i < d.length; i += 4) {
    const y = lum(d[i], d[i + 1], d[i + 2]);
    // grain is strongest in the mid tones
    const n = (r() + r() + r() - 1.5) * 2 * k * (0.4 + 1.2 * y * (1 - y) * 2);
    d[i] = clamp(d[i] + n); d[i + 1] = clamp(d[i + 1] + n); d[i + 2] = clamp(d[i + 2] + n);
  }
}

export function pixelate(im: Img, block: number): void {
  const d = im.data, w = im.width, h = im.height, b = Math.max(1, Math.round(block));
  for (let by = 0; by < h; by += b) for (let bx = 0; bx < w; bx += b) {
    let r = 0, g = 0, bl = 0, a = 0, n = 0;
    const ye = Math.min(h, by + b), xe = Math.min(w, bx + b);
    for (let y = by; y < ye; y++) for (let x = bx; x < xe; x++) { const i = (y * w + x) * 4; r += d[i]; g += d[i + 1]; bl += d[i + 2]; a += d[i + 3]; n++; }
    r /= n; g /= n; bl /= n; a /= n;
    for (let y = by; y < ye; y++) for (let x = bx; x < xe; x++) { const i = (y * w + x) * 4; d[i] = r; d[i + 1] = g; d[i + 2] = bl; d[i + 3] = a; }
  }
}

export function vignette(im: Img, strength: number): void {
  const d = im.data, w = im.width, h = im.height, k = strength / 100, cx = w / 2, cy = h / 2, md = Math.hypot(cx, cy);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const t = Math.hypot(x - cx, y - cy) / md, f = 1 - k * Math.pow(Math.max(0, (t - 0.35) / 0.65), 2) * 1.1;
    const i = (y * w + x) * 4; d[i] *= f; d[i + 1] *= f; d[i + 2] *= f;
  }
}

/** Shift the red channel one way and blue the other (the classic RGB split). Returns nothing, edits in place. */
export function rgbSplit(im: Img, dx: number, dy = 0): void {
  const src = copy(im).data, d = im.data, w = im.width, h = im.height;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4;
    const rx = Math.max(0, Math.min(w - 1, x - dx)), ry = Math.max(0, Math.min(h - 1, y - dy));
    const bx = Math.max(0, Math.min(w - 1, x + dx)), by = Math.max(0, Math.min(h - 1, y + dy));
    d[i] = src[(ry * w + rx) * 4]; d[i + 2] = src[(by * w + bx) * 4 + 2];
  }
}

export function glitch(im: Img, amount: number, seed = 1): void {
  const r = rng(seed), w = im.width, h = im.height, d = im.data;
  const split = Math.round((amount / 100) * Math.max(2, w / 40));
  // slipped bands: whole rows slide sideways
  const bands = Math.round((amount / 100) * 9);
  for (let n = 0; n < bands; n++) {
    const y0 = Math.floor(r() * h), bh = 1 + Math.floor(r() * Math.max(2, h / 14)), shift = Math.round((r() - 0.5) * w * 0.25 * (amount / 100));
    for (let y = y0; y < Math.min(h, y0 + bh); y++) {
      const row = d.slice(y * w * 4, (y + 1) * w * 4);
      for (let x = 0; x < w; x++) { const sx = ((x - shift) % w + w) % w; for (let c = 0; c < 4; c++) d[(y * w + x) * 4 + c] = row[sx * 4 + c]; }
    }
  }
  rgbSplit(im, split, 0);
}

export function vhs(im: Img, wear: number, seed = 1): void {
  const r = rng(seed), w = im.width, h = im.height, k = wear / 100;
  // 1. colour bleed: smear red and blue sideways
  rgbSplit(im, Math.round(k * Math.max(1, w / 120)), 0);
  const d = im.data;
  // 2. wobbling rows
  const wob = new Int16Array(h); let ph = r() * 6;
  for (let y = 0; y < h; y++) { ph += 0.05 + r() * 0.04; wob[y] = Math.round(Math.sin(ph) * k * Math.max(1, w / 200) + (r() < 0.004 ? (r() - 0.5) * k * w / 10 : 0)); }
  for (let y = 0; y < h; y++) {
    if (!wob[y]) continue;
    const row = d.slice(y * w * 4, (y + 1) * w * 4);
    for (let x = 0; x < w; x++) { const sx = Math.max(0, Math.min(w - 1, x - wob[y])); for (let c = 0; c < 3; c++) d[(y * w + x) * 4 + c] = row[sx * 4 + c]; }
  }
  // 3. scan lines, soft contrast, noise
  for (let y = 0; y < h; y++) {
    const line = y % 3 === 0 ? 1 - 0.28 * k : 1;
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4, n = (r() - 0.5) * 60 * k;
      d[i] = clamp((d[i] - 128) * (1 - 0.15 * k) * line + 128 + 8 * k + n);
      d[i + 1] = clamp((d[i + 1] - 128) * (1 - 0.15 * k) * line + 128 + n);
      d[i + 2] = clamp((d[i + 2] - 128) * (1 - 0.15 * k) * line + 128 + 6 * k + n);
    }
  }
}

/** Run one effect on a copy-in-place image. `seed` makes the random parts repeatable. */
export function applyEffect(im: Img, fx: { id: Effect; amount: number; colourA?: string; colourB?: string }, seed = 1): void {
  const def = EFFECTS.find((e) => e.id === fx.id)!, ca = fx.colourA ?? def.colours?.[0] ?? '#000000', cb = fx.colourB ?? def.colours?.[1] ?? '#ffffff';
  switch (fx.id) {
    case 'duotone': duotone(im, ca, cb, fx.amount); break;
    case 'halftone': halftone(im, fx.amount, ca, cb); break;
    case 'riso': riso(im, ca, cb, fx.amount, seed); break;
    case 'grain': grain(im, fx.amount, seed); break;
    case 'vhs': vhs(im, fx.amount, seed); break;
    case 'glitch': glitch(im, fx.amount, seed); break;
    case 'pixelate': pixelate(im, fx.amount); break;
    case 'vignette': vignette(im, fx.amount); break;
  }
}
