// Photo LUTs: parse .cube files (1D and 3D), apply with trilinear interpolation, and bake built-in looks.
// Pure maths, no DOM. Colours are 0..1 floats inside; pixel data is RGBA bytes.

export type Lut = { dim: 1 | 3; size: number; data: Float32Array; min: [number, number, number]; max: [number, number, number]; title: string };

/** Parse an Adobe/Resolve .cube file. Throws a plain-English Error when the file is not usable. */
export function parseCube(text: string): Lut {
  let dim: 1 | 3 | 0 = 0, size = 0, title = '';
  let min: [number, number, number] = [0, 0, 0], max: [number, number, number] = [1, 1, 1];
  const vals: number[] = [];
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.replace(/#.*/, '').trim();
    if (!line) continue;
    const p = line.split(/\s+/);
    const k = p[0].toUpperCase();
    if (k === 'TITLE') { title = line.slice(5).trim().replace(/^"|"$/g, ''); continue; }
    if (k === 'LUT_1D_SIZE') { dim = 1; size = parseInt(p[1], 10); continue; }
    if (k === 'LUT_3D_SIZE') { dim = 3; size = parseInt(p[1], 10); continue; }
    if (k === 'DOMAIN_MIN') { min = [+p[1], +p[2], +p[3]]; continue; }
    if (k === 'DOMAIN_MAX') { max = [+p[1], +p[2], +p[3]]; continue; }
    if (k === 'LUT_1D_INPUT_RANGE') { min = [+p[1], +p[1], +p[1]]; max = [+p[2], +p[2], +p[2]]; continue; }
    if (k === 'LUT_3D_INPUT_RANGE') { min = [+p[1], +p[1], +p[1]]; max = [+p[2], +p[2], +p[2]]; continue; }
    if (/^[-+.\d]/.test(line) && p.length >= 3) {
      const a = +p[0], b = +p[1], c = +p[2];
      if (Number.isNaN(a) || Number.isNaN(b) || Number.isNaN(c)) throw new Error('A line of numbers in this .cube file could not be read.');
      vals.push(a, b, c);
    }
    // anything else (LUT_IN_VIDEO_RANGE, unknown keys) is ignored
  }
  if (!dim) throw new Error('This does not look like a .cube LUT: no LUT_3D_SIZE or LUT_1D_SIZE line.');
  if (!Number.isFinite(size) || size < 2 || size > 256) throw new Error('The LUT size must be between 2 and 256.');
  const want = dim === 3 ? size * size * size * 3 : size * 3;
  if (vals.length !== want) throw new Error(`The file says size ${size} but has ${vals.length / 3} colour rows instead of ${want / 3}.`);
  for (let i = 0; i < 3; i++) if (!(max[i] > min[i])) throw new Error('The LUT input range is not valid.');
  return { dim, size, data: Float32Array.from(vals), min, max, title };
}

/** Write a 3D LUT as .cube text. */
export function toCube(l: Lut): string {
  const rows: string[] = [`TITLE "${l.title || 'fibub look'}"`, `LUT_${l.dim}D_SIZE ${l.size}`];
  for (let i = 0; i < l.data.length; i += 3) rows.push(`${l.data[i].toFixed(6)} ${l.data[i + 1].toFixed(6)} ${l.data[i + 2].toFixed(6)}`);
  return rows.join('\n') + '\n';
}

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

/** Look up one colour (each 0..1). Writes into `out`. 3D uses trilinear interpolation, 1D is linear per channel. */
export function sample(l: Lut, r: number, g: number, b: number, out: number[] | Float32Array): void {
  const n = l.size, d = l.data;
  const x = [clamp01((r - l.min[0]) / (l.max[0] - l.min[0])), clamp01((g - l.min[1]) / (l.max[1] - l.min[1])), clamp01((b - l.min[2]) / (l.max[2] - l.min[2]))];
  if (l.dim === 1) {
    for (let c = 0; c < 3; c++) {
      const f = x[c] * (n - 1), i = Math.min(n - 2, Math.floor(f)), t = f - i;
      out[c] = d[i * 3 + c] * (1 - t) + d[(i + 1) * 3 + c] * t;
    }
    return;
  }
  const fr = x[0] * (n - 1), fg = x[1] * (n - 1), fb = x[2] * (n - 1);
  const r0 = Math.min(n - 2, Math.floor(fr)), g0 = Math.min(n - 2, Math.floor(fg)), b0 = Math.min(n - 2, Math.floor(fb));
  const tr = fr - r0, tg = fg - g0, tb = fb - b0;
  // .cube order: red changes fastest, then green, then blue
  const at = (ri: number, gi: number, bi: number, c: number) => d[((bi * n + gi) * n + ri) * 3 + c];
  for (let c = 0; c < 3; c++) {
    const c00 = at(r0, g0, b0, c) * (1 - tr) + at(r0 + 1, g0, b0, c) * tr;
    const c10 = at(r0, g0 + 1, b0, c) * (1 - tr) + at(r0 + 1, g0 + 1, b0, c) * tr;
    const c01 = at(r0, g0, b0 + 1, c) * (1 - tr) + at(r0 + 1, g0, b0 + 1, c) * tr;
    const c11 = at(r0, g0 + 1, b0 + 1, c) * (1 - tr) + at(r0 + 1, g0 + 1, b0 + 1, c) * tr;
    out[c] = (c00 * (1 - tg) + c10 * tg) * (1 - tb) + (c01 * (1 - tg) + c11 * tg) * tb;
  }
}

/** Apply a LUT to RGBA bytes in place. `intensity` 0..1 mixes the look with the original. */
export function applyLut(px: Uint8ClampedArray | number[], l: Lut, intensity = 1): void {
  const k = Math.max(0, Math.min(1, intensity));
  if (k === 0) return;
  const o = new Float32Array(3);
  for (let i = 0; i < px.length; i += 4) {
    const r = px[i] / 255, g = px[i + 1] / 255, b = px[i + 2] / 255;
    sample(l, r, g, b, o);
    px[i] = (r + (o[0] - r) * k) * 255; px[i + 1] = (g + (o[1] - g) * k) * 255; px[i + 2] = (b + (o[2] - b) * k) * 255;
  }
}

// ---------- built-in looks, made from code (nothing copied from anyone's presets) ----------
type RGB = [number, number, number];
const luma = (r: number, g: number, b: number) => 0.2126 * r + 0.7152 * g + 0.0722 * b;
const smooth = (a: number, b: number, x: number) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const sCurve = (v: number, k: number) => clamp01(v + k * (smooth(0, 1, v) - v));
const mixRGB = (a: RGB, b: RGB, t: number): RGB => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const sat = (c: RGB, s: number): RGB => { const y = luma(...c); return [y + (c[0] - y) * s, y + (c[1] - y) * s, y + (c[2] - y) * s]; };
const tint = (c: RGB, shadow: RGB, high: RGB, amt: number): RGB => {
  const y = luma(...c);
  const t = mixRGB(shadow, high, smooth(0.15, 0.85, y));
  return [c[0] + (t[0] - 0.5) * amt, c[1] + (t[1] - 0.5) * amt, c[2] + (t[2] - 0.5) * amt];
};

export type Look = { id: string; label: string; note: string; fn: (c: RGB) => RGB };
export const LOOKS: Look[] = [
  { id: 'warm', label: 'Warm glow', note: 'Golden skin and sunsets', fn: (c) => sat([sCurve(c[0] * 1.06 + 0.015, 0.2), sCurve(c[1] * 1.01, 0.2), sCurve(c[2] * 0.9, 0.2)], 1.08) },
  { id: 'cool', label: 'Cool blue', note: 'Clean, calm, a little icy', fn: (c) => sat([sCurve(c[0] * 0.93, 0.2), sCurve(c[1] * 1.0, 0.2), sCurve(c[2] * 1.08 + 0.015, 0.2)], 1.02) },
  { id: 'teal-orange', label: 'Teal and orange', note: 'Movie look: warm skin, teal shadows', fn: (c) => sat(tint(c, [0.2, 0.55, 0.62], [0.9, 0.55, 0.28], 0.5).map((v) => sCurve(clamp01(v), 0.25)) as RGB, 1.1) },
  { id: 'faded-film', label: 'Faded film', note: 'Lifted blacks, soft colour', fn: (c) => { const o = sat(c, 0.82); return [0.07 + o[0] * 0.86 + 0.01, 0.07 + o[1] * 0.86, 0.09 + o[2] * 0.84]; } },
  { id: 'mono', label: 'Black and white', note: 'Clean mono with a gentle curve', fn: (c) => { const y = sCurve(luma(...c), 0.3); return [y, y, y]; } },
  { id: 'noir', label: 'Noir', note: 'Hard contrast, deep blacks', fn: (c) => { const y = sCurve(sCurve(luma(...c), 0.6), 0.4); return [y, y, y]; } },
  { id: 'vivid', label: 'Vivid pop', note: 'Punchy colour for feeds', fn: (c) => sat([sCurve(c[0], 0.3), sCurve(c[1], 0.3), sCurve(c[2], 0.3)], 1.4) },
  { id: 'matte', label: 'Matte', note: 'Flat, modern, soft blacks', fn: (c) => { const o = sat(c, 0.92); return [0.05 + o[0] * 0.9, 0.05 + o[1] * 0.9, 0.06 + o[2] * 0.9]; } },
  { id: 'sunset', label: 'Sunset pink', note: 'Pink-orange highlights, purple shadows', fn: (c) => sat(tint(c, [0.42, 0.3, 0.6], [0.95, 0.6, 0.5], 0.45) as RGB, 1.12) },
  { id: 'forest', label: 'Forest green', note: 'Rich greens, cooler shadows', fn: (c) => sat(tint(c, [0.35, 0.5, 0.45], [0.7, 0.62, 0.38], 0.4) as RGB, 1.1) },
];

/** Bake any colour function into a 3D LUT (so looks can be exported as .cube files). */
export function bake(fn: (c: RGB) => RGB, size = 33, title = ''): Lut {
  const data = new Float32Array(size * size * size * 3);
  let i = 0;
  for (let b = 0; b < size; b++) for (let g = 0; g < size; g++) for (let r = 0; r < size; r++) {
    const o = fn([r / (size - 1), g / (size - 1), b / (size - 1)]);
    data[i++] = clamp01(o[0]); data[i++] = clamp01(o[1]); data[i++] = clamp01(o[2]);
  }
  return { dim: 3, size, data, min: [0, 0, 0], max: [1, 1, 1], title };
}
export const lookLut = (id: string, size = 33): Lut => { const l = LOOKS.find((x) => x.id === id)!; return bake(l.fn, size, l.label); };
