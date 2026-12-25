// Picture effects for the creator tools: colour grade, .cube LUTs, black and white, vignette, film grain, RGB split,
// VHS, glitch and chroma key (green screen). Plain maths on RGBA pixels (an ImageData-like {data, width, height}), so
// the same code runs on a live preview, on every frame of a video render, and in Node tests. Nothing is uploaded.

export type Pixels = { data: Uint8ClampedArray; width: number; height: number };
const clamp = (x: number) => (x < 0 ? 0 : x > 255 ? 255 : x);

/** A small repeatable random number generator (mulberry32), so grain and glitches look the same in preview and render. */
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// ---------- Colour grade ----------
export type Grade = {
  /** Stops of light, -2..2. */ exposure?: number;
  /** -1..1 */ contrast?: number;
  /** -1..1 (-1 = black and white) */ saturation?: number;
  /** -1 (cool/blue) .. 1 (warm/orange) */ temperature?: number;
  /** -1 (green) .. 1 (magenta) */ tint?: number;
  /** -1..1 lift or lower the darkest parts */ shadows?: number;
  /** -1..1 lift or lower the brightest parts */ highlights?: number;
  /** -1..1 */ vibrance?: number;
};

/** Per-channel 256-entry tables for the parts of a grade that act on each channel alone. */
export function gradeTables(g: Grade): [Uint8ClampedArray, Uint8ClampedArray, Uint8ClampedArray] {
  const ex = Math.pow(2, g.exposure ?? 0), c = 1 + (g.contrast ?? 0), sh = g.shadows ?? 0, hi = g.highlights ?? 0;
  const temp = g.temperature ?? 0, tint = g.tint ?? 0;
  const gain = [1 + 0.12 * temp + 0.04 * tint, 1 - 0.08 * tint, 1 - 0.12 * temp + 0.04 * tint];
  return [0, 1, 2].map((ch) => {
    const t = new Uint8ClampedArray(256);
    for (let i = 0; i < 256; i++) {
      let x = (i / 255) * ex * gain[ch];
      x = x + sh * 0.25 * Math.pow(1 - Math.min(1, x), 3) * (x > 0 ? 1 : 0) + hi * 0.25 * Math.pow(Math.min(1, x), 3);
      x = (x - 0.5) * c + 0.5;
      t[i] = clamp(Math.round(x * 255));
    }
    return t;
  }) as [Uint8ClampedArray, Uint8ClampedArray, Uint8ClampedArray];
}

/** Apply a colour grade to the pixels in place. */
export function applyGrade(p: Pixels, g: Grade, tables = gradeTables(g)) {
  const d = p.data, [tr, tg, tb] = tables, sat = 1 + (g.saturation ?? 0), vib = g.vibrance ?? 0;
  const doSat = sat !== 1 || vib !== 0;
  for (let i = 0; i < d.length; i += 4) {
    let r = tr[d[i]], gg = tg[d[i + 1]], b = tb[d[i + 2]];
    if (doSat) {
      const l = 0.2126 * r + 0.7152 * gg + 0.0722 * b;
      const mx = Math.max(r, gg, b), mn = Math.min(r, gg, b), s0 = mx ? (mx - mn) / mx : 0;
      const k = sat * (1 + vib * (1 - s0));
      r = l + (r - l) * k; gg = l + (gg - l) * k; b = l + (b - l) * k;
    }
    d[i] = r; d[i + 1] = gg; d[i + 2] = b;
  }
}

/** Ready-made looks people ask for. */
export const LOOKS: Record<string, { label: string; grade: Grade }> = {
  none: { label: 'No look', grade: {} },
  warm: { label: 'Warm and bright', grade: { exposure: 0.15, temperature: 0.5, saturation: 0.1, contrast: 0.08 } },
  cool: { label: 'Cool and clean', grade: { temperature: -0.45, contrast: 0.1, saturation: -0.05 } },
  punchy: { label: 'Punchy', grade: { contrast: 0.25, vibrance: 0.4, shadows: -0.2 } },
  film: { label: 'Soft film', grade: { contrast: -0.15, shadows: 0.35, saturation: -0.2, temperature: 0.15 } },
  moody: { label: 'Moody', grade: { exposure: -0.25, contrast: 0.2, saturation: -0.35, temperature: -0.15, highlights: -0.3 } },
  teal: { label: 'Teal and orange', grade: { contrast: 0.15, temperature: 0.25, tint: -0.1, vibrance: 0.3 } },
  bw: { label: 'Black and white', grade: { saturation: -1, contrast: 0.2 } },
};

// ---------- 3D LUTs (.cube) ----------
export type Lut = { size: number; data: Float32Array; min: [number, number, number]; max: [number, number, number]; title: string };

/** Read an Adobe/Resolve .cube file (3D LUT). Throws a plain-English error when it is not one. */
export function parseCube(text: string): Lut {
  let size = 0, title = '';
  const min: [number, number, number] = [0, 0, 0], max: [number, number, number] = [1, 1, 1], vals: number[] = [];
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const up = line.toUpperCase();
    if (up.startsWith('TITLE')) { title = line.replace(/^TITLE\s*/i, '').replace(/^"|"$/g, ''); continue; }
    if (up.startsWith('LUT_3D_SIZE')) { size = parseInt(line.split(/\s+/)[1], 10); continue; }
    if (up.startsWith('LUT_1D_SIZE')) throw new Error('This is a 1D LUT. Only 3D LUTs (LUT_3D_SIZE) are supported.');
    if (up.startsWith('DOMAIN_MIN')) { line.split(/\s+/).slice(1, 4).forEach((v, i) => (min[i] = +v)); continue; }
    if (up.startsWith('DOMAIN_MAX')) { line.split(/\s+/).slice(1, 4).forEach((v, i) => (max[i] = +v)); continue; }
    if (/^[A-Z_]+/.test(up)) continue;
    const p = line.split(/\s+/).map(Number);
    if (p.length >= 3 && p.slice(0, 3).every(Number.isFinite)) vals.push(p[0], p[1], p[2]);
  }
  if (!size || size < 2 || size > 256) throw new Error('No LUT_3D_SIZE line: this does not look like a 3D .cube file.');
  if (vals.length !== size * size * size * 3) throw new Error(`The file should have ${size ** 3} colour rows but has ${vals.length / 3}.`);
  return { size, data: Float32Array.from(vals), min, max, title };
}

/** Look up one colour (0..1 each) in a LUT with trilinear blending. Red changes fastest in .cube files. */
export function lutLookup(l: Lut, r: number, g: number, b: number, out: number[] = [0, 0, 0]) {
  const n = l.size - 1, d = l.data;
  const fx = Math.min(n, Math.max(0, ((r - l.min[0]) / (l.max[0] - l.min[0])) * n));
  const fy = Math.min(n, Math.max(0, ((g - l.min[1]) / (l.max[1] - l.min[1])) * n));
  const fz = Math.min(n, Math.max(0, ((b - l.min[2]) / (l.max[2] - l.min[2])) * n));
  const x0 = Math.floor(fx), y0 = Math.floor(fy), z0 = Math.floor(fz);
  const x1 = Math.min(n, x0 + 1), y1 = Math.min(n, y0 + 1), z1 = Math.min(n, z0 + 1);
  const dx = fx - x0, dy = fy - y0, dz = fz - z0, S = l.size;
  const at = (x: number, y: number, z: number, c: number) => d[(x + y * S + z * S * S) * 3 + c];
  for (let c = 0; c < 3; c++) {
    const c00 = at(x0, y0, z0, c) * (1 - dx) + at(x1, y0, z0, c) * dx;
    const c10 = at(x0, y1, z0, c) * (1 - dx) + at(x1, y1, z0, c) * dx;
    const c01 = at(x0, y0, z1, c) * (1 - dx) + at(x1, y0, z1, c) * dx;
    const c11 = at(x0, y1, z1, c) * (1 - dx) + at(x1, y1, z1, c) * dx;
    out[c] = (c00 * (1 - dy) + c10 * dy) * (1 - dz) + (c01 * (1 - dy) + c11 * dy) * dz;
  }
  return out;
}

/** Bake a LUT into a 33³ byte table once, so applying it to millions of pixels is fast. */
export function bakeLut(l: Lut, n = 33): { n: number; t: Uint8ClampedArray } {
  const t = new Uint8ClampedArray(n * n * n * 3), o = [0, 0, 0];
  for (let b = 0; b < n; b++) for (let g = 0; g < n; g++) for (let r = 0; r < n; r++) {
    lutLookup(l, r / (n - 1), g / (n - 1), b / (n - 1), o);
    const i = (r + g * n + b * n * n) * 3; t[i] = o[0] * 255; t[i + 1] = o[1] * 255; t[i + 2] = o[2] * 255;
  }
  return { n, t };
}

/** Apply a (baked) LUT in place. strength 0..1 blends with the original. */
export function applyLut(p: Pixels, baked: { n: number; t: Uint8ClampedArray }, strength = 1) {
  const d = p.data, { n, t } = baked, k = (n - 1) / 255, s = Math.max(0, Math.min(1, strength));
  for (let i = 0; i < d.length; i += 4) {
    const fr = d[i] * k, fg = d[i + 1] * k, fb = d[i + 2] * k;
    const r0 = fr | 0, g0 = fg | 0, b0 = fb | 0, r1 = Math.min(n - 1, r0 + 1), g1 = Math.min(n - 1, g0 + 1), b1 = Math.min(n - 1, b0 + 1);
    const dr = fr - r0, dg = fg - g0, db = fb - b0;
    for (let c = 0; c < 3; c++) {
      const A = (r: number, g: number, b: number) => t[(r + g * n + b * n * n) * 3 + c];
      const v = ((A(r0, g0, b0) * (1 - dr) + A(r1, g0, b0) * dr) * (1 - dg) + (A(r0, g1, b0) * (1 - dr) + A(r1, g1, b0) * dr) * dg) * (1 - db)
        + ((A(r0, g0, b1) * (1 - dr) + A(r1, g0, b1) * dr) * (1 - dg) + (A(r0, g1, b1) * (1 - dr) + A(r1, g1, b1) * dr) * dg) * db;
      d[i + c] = d[i + c] + (v - d[i + c]) * s;
    }
  }
}

// ---------- Stylised effects ----------
export function blackWhite(p: Pixels, amount = 1) {
  const d = p.data;
  for (let i = 0; i < d.length; i += 4) { const l = 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]; for (let c = 0; c < 3; c++) d[i + c] += (l - d[i + c]) * amount; }
}

export function vignette(p: Pixels, amount = 0.5) {
  const { data: d, width: w, height: h } = p, cx = w / 2, cy = h / 2, R = Math.hypot(cx, cy);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const r = Math.hypot(x - cx, y - cy) / R, k = 1 - amount * Math.pow(Math.max(0, r - 0.35) / 0.65, 2);
    const i = (y * w + x) * 4; d[i] *= k; d[i + 1] *= k; d[i + 2] *= k;
  }
}

/** Film grain: the same seed gives the same grain; pass a new seed each frame for moving grain. */
export function grain(p: Pixels, amount = 0.15, seed = 1) {
  const d = p.data, r = rng(seed), a = amount * 120;
  for (let i = 0; i < d.length; i += 4) { const n = (r() + r() - 1) * a; d[i] = clamp(d[i] + n); d[i + 1] = clamp(d[i + 1] + n); d[i + 2] = clamp(d[i + 2] + n); }
}

/** Move the red channel one way and the blue the other by `px` pixels. */
export function rgbSplit(p: Pixels, px = 6, dy = 0) {
  const { data: d, width: w, height: h } = p, src = new Uint8ClampedArray(d);
  const ox = Math.round(px), oy = Math.round(dy);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4;
    const xr = Math.min(w - 1, Math.max(0, x - ox)), yr = Math.min(h - 1, Math.max(0, y - oy));
    const xb = Math.min(w - 1, Math.max(0, x + ox)), yb = Math.min(h - 1, Math.max(0, y + oy));
    d[i] = src[(yr * w + xr) * 4]; d[i + 2] = src[(yb * w + xb) * 4 + 2];
  }
}

/** VHS tape look: colour bleed, soft picture, scan lines, wobbling rows, noise and a tracking band that moves with time t. */
export function vhs(p: Pixels, t = 0, amount = 1) {
  const { data: d, width: w, height: h } = p, r = rng(Math.floor(t * 30) + 7), s = Math.max(1, w / 640);
  rgbSplit(p, 3 * s * amount, 0);
  const src = new Uint8ClampedArray(d), band = ((t * 0.15) % 1) * h * 1.3 - h * 0.15;
  for (let y = 0; y < h; y++) {
    const inBand = Math.abs(y - band) < h * 0.03;
    const shift = Math.round((Math.sin(y * 0.05 + t * 9) * 1.5 + (inBand ? (r() - 0.5) * 24 : 0)) * s * amount);
    const line = y % Math.max(2, Math.round(3 * s)) === 0 ? 1 - 0.18 * amount : 1;
    for (let x = 0; x < w; x++) {
      const sx = Math.min(w - 1, Math.max(0, x - shift)), i = (y * w + x) * 4, j = (y * w + sx) * 4;
      const n = (r() - 0.5) * 30 * amount + (inBand ? 25 * amount : 0);
      d[i] = clamp(src[j] * line + n); d[i + 1] = clamp(src[j + 1] * line * 0.97 + n); d[i + 2] = clamp(src[j + 2] * line + n);
    }
  }
  const tb = gradeTables({ contrast: -0.12 * amount, saturation: 0, temperature: 0.1 * amount });
  applyGrade(p, { saturation: -0.2 * amount }, tb);
}

/** Digital glitch: random slices of rows jump sideways with a colour split. Changes every `every` seconds. */
export function glitch(p: Pixels, t = 0, amount = 0.6, every = 0.12) {
  const { data: d, width: w, height: h } = p, r = rng(Math.floor(t / every) * 31 + 3);
  if (r() > 0.25 + amount * 0.7) return; // quiet moments between glitches
  const src = new Uint8ClampedArray(d), slices = 2 + Math.floor(r() * 6 * amount);
  for (let s = 0; s < slices; s++) {
    const y0 = Math.floor(r() * h), hh = Math.max(2, Math.floor(r() * h * 0.08)), shift = Math.round((r() - 0.5) * w * 0.15 * amount), ch = Math.floor(r() * 3);
    for (let y = y0; y < Math.min(h, y0 + hh); y++) for (let x = 0; x < w; x++) {
      const sx = (x - shift + w) % w, i = (y * w + x) * 4, j = (y * w + sx) * 4;
      d[i] = src[j]; d[i + 1] = src[j + 1]; d[i + 2] = src[j + 2];
      d[i + ch] = src[((y * w + ((sx + Math.round(8 * amount)) % w)) * 4) + ch];
    }
  }
}

// ---------- Chroma key ----------
export type Key = { r: number; g: number; b: number; /** 0..1 how far from the key colour still counts as background */ similarity?: number; /** 0..1 soft edge */ smoothness?: number; /** 0..1 remove green fringes */ spill?: number };

/** YCbCr chroma of a colour, used to compare colours without brightness (so shadows on the screen still key out). */
const chroma = (r: number, g: number, b: number): [number, number] => [(-0.168736 * r - 0.331264 * g + 0.5 * b) / 255, (0.5 * r - 0.418688 * g - 0.081312 * b) / 255];

/** How see-through a pixel should be (0 = keep, 1 = remove) for a key colour. */
export function keyAlpha(r: number, g: number, b: number, k: Key): number {
  const [kb, kr] = chroma(k.r, k.g, k.b), [pb, pr] = chroma(r, g, b);
  const dist = Math.hypot(pb - kb, pr - kr);
  const sim = 0.04 + (k.similarity ?? 0.4) * 0.3, smooth = 0.005 + (k.smoothness ?? 0.2) * 0.2;
  if (dist <= sim) return 1;
  if (dist >= sim + smooth) return 0;
  return 1 - (dist - sim) / smooth;
}

/** Make the key colour see-through (sets alpha) and take the green (or blue) cast off what is left. */
export function chromaKey(p: Pixels, k: Key) {
  const d = p.data, spill = k.spill ?? 0.5;
  const kc = k.g >= k.b && k.g >= k.r ? 1 : k.b >= k.r ? 2 : 0; // which channel the screen is
  for (let i = 0; i < d.length; i += 4) {
    const a = keyAlpha(d[i], d[i + 1], d[i + 2], k);
    d[i + 3] = Math.round(d[i + 3] * (1 - a));
    if (spill > 0) {
      const o1 = d[i + (kc + 1) % 3], o2 = d[i + (kc + 2) % 3], lim = Math.max(o1, o2) * 0.5 + Math.min(o1, o2) * 0.5;
      if (d[i + kc] > lim) d[i + kc] = d[i + kc] - (d[i + kc] - lim) * spill;
    }
  }
}

/** The most common strongly green or blue colour along the edges: a good first guess for the screen colour. */
export function guessKey(p: Pixels): { r: number; g: number; b: number } {
  const { data: d, width: w, height: h } = p;
  let sr = 0, sg = 0, sb = 0, n = 0, br = 0, bg = 0, bb = 0, bn = 0;
  const take = (x: number, y: number) => {
    const i = (y * w + x) * 4, r = d[i], g = d[i + 1], b = d[i + 2];
    if (g > r * 1.25 && g > b * 1.1) { sr += r; sg += g; sb += b; n++; }
    else if (b > r * 1.25 && b > g * 1.1) { br += r; bg += g; bb += b; bn++; }
  };
  const step = Math.max(1, Math.round(Math.min(w, h) / 60));
  for (let x = 0; x < w; x += step) { take(x, 0); take(x, h - 1); take(x, Math.floor(h / 4)); }
  for (let y = 0; y < h; y += step) { take(0, y); take(w - 1, y); }
  if (n >= bn && n) return { r: Math.round(sr / n), g: Math.round(sg / n), b: Math.round(sb / n) };
  if (bn) return { r: Math.round(br / bn), g: Math.round(bg / bn), b: Math.round(bb / bn) };
  return { r: 0, g: 177, b: 64 };
}

// ---------- Canvas helpers ----------
type Ctx = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;
let tmp: OffscreenCanvas | null = null;

/** A soft blurred copy of a picture filling the whole box (the "blurred background" behind a fitted video). Works in
 *  every browser: the picture is shrunk a lot and stretched back with smoothing, which blurs it. */
export function drawBlurFill(ctx: Ctx, f: CanvasImageSource, sw: number, sh: number, w: number, h: number, blur = 24, dim = 0.15) {
  if (!sw || !sh) return;
  const k = Math.max(w / sw, h / sh), cw = sw * k, ch = sh * k;
  const small = Math.max(4, Math.round(Math.max(w, h) / Math.max(2, blur)));
  const sc = small / Math.max(cw, ch), tw = Math.max(2, Math.round(cw * sc)), th = Math.max(2, Math.round(ch * sc));
  if (!tmp) tmp = new OffscreenCanvas(tw, th);
  if (tmp.width !== tw || tmp.height !== th) { tmp.width = tw; tmp.height = th; }
  const t = tmp.getContext('2d')!;
  t.imageSmoothingQuality = 'high'; t.drawImage(f, 0, 0, tw, th);
  ctx.save(); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(tmp, (w - cw) / 2, (h - ch) / 2, cw, ch);
  if (dim > 0) { ctx.fillStyle = `rgba(0,0,0,${dim})`; ctx.fillRect(0, 0, w, h); }
  ctx.restore();
}

/** Run a pixel effect on a part of a canvas (or all of it). */
export function withPixels(ctx: Ctx, fn: (p: Pixels) => void, x = 0, y = 0, w = ctx.canvas.width, h = ctx.canvas.height) {
  if (w < 1 || h < 1) return;
  const img = ctx.getImageData(x, y, w, h);
  fn(img as unknown as Pixels);
  ctx.putImageData(img, x, y);
}

/** Named effects for the Video effects tool: each takes pixels, time and a 0..1 strength. */
export const EFFECTS: Record<string, { label: string; run: (p: Pixels, t: number, a: number, scale: number) => void }> = {
  none: { label: 'None', run: () => {} },
  vhs: { label: 'VHS tape', run: (p, t, a) => vhs(p, t, a) },
  glitch: { label: 'Glitch', run: (p, t, a) => glitch(p, t, a) },
  rgb: { label: 'RGB split', run: (p, t, a, s) => rgbSplit(p, 10 * a * s, 0) },
  grain: { label: 'Film grain', run: (p, t, a) => grain(p, 0.25 * a, Math.floor(t * 30) + 1) },
  bw: { label: 'Black and white', run: (p, t, a) => blackWhite(p, a) },
  noir: { label: 'Noir (B&W, grain, vignette)', run: (p, t, a) => { applyGrade(p, { saturation: -1, contrast: 0.35 * a }); grain(p, 0.12 * a, Math.floor(t * 30) + 1); vignette(p, 0.6 * a); } },
  vignette: { label: 'Vignette', run: (p, t, a) => vignette(p, 0.8 * a) },
  retro: { label: 'Retro film', run: (p, t, a) => { applyGrade(p, { contrast: -0.15 * a, shadows: 0.3 * a, temperature: 0.3 * a, saturation: -0.25 * a }); grain(p, 0.15 * a, Math.floor(t * 24) + 1); vignette(p, 0.45 * a); } },
};
