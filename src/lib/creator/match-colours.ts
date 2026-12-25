// Match colours: Reinhard-style colour transfer in CIE Lab (Reinhard et al. 2001, adapted to Lab).
// Pure maths, no DOM. Pixel data is RGBA bytes.

const lin = (v: number) => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
const gam = (v: number) => { const c = v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055; return Math.max(0, Math.min(255, c * 255)); };
const F = (t: number) => (t > 216 / 24389 ? Math.cbrt(t) : (24389 / 27 * t + 16) / 116);
const Fi = (t: number) => (t * t * t > 216 / 24389 ? t * t * t : (116 * t - 16) / (24389 / 27));
const WX = 0.95047, WZ = 1.08883;

export function rgbToLab(r: number, g: number, b: number): [number, number, number] {
  const R = lin(r), G = lin(g), B = lin(b);
  const x = F((0.4124564 * R + 0.3575761 * G + 0.1804375 * B) / WX), y = F(0.2126729 * R + 0.7151522 * G + 0.072175 * B), z = F((0.0193339 * R + 0.119192 * G + 0.9503041 * B) / WZ);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}
export function labToRgb(L: number, a: number, b: number): [number, number, number] {
  const fy = (L + 16) / 116, fx = fy + a / 500, fz = fy - b / 200;
  const X = Fi(fx) * WX, Y = Fi(fy), Z = Fi(fz) * WZ;
  return [gam(3.2404542 * X - 1.5371385 * Y - 0.4985314 * Z), gam(-0.969266 * X + 1.8760108 * Y + 0.041556 * Z), gam(0.0556434 * X - 0.2040259 * Y + 1.0572252 * Z)];
}

export type Stats = { mean: [number, number, number]; sd: [number, number, number] };
/** Mean and standard deviation of L, a, b. Looks at up to `maxSamples` pixels; skips transparent ones. */
export function labStats(px: ArrayLike<number>, maxSamples = 60000): Stats {
  const n = px.length / 4, step = Math.max(1, Math.floor(n / maxSamples));
  let c = 0; const s = [0, 0, 0], q = [0, 0, 0];
  for (let p = 0; p < n; p += step) {
    const i = p * 4; if (px[i + 3] < 8) continue;
    const l = rgbToLab(px[i], px[i + 1], px[i + 2]);
    for (let k = 0; k < 3; k++) { s[k] += l[k]; q[k] += l[k] * l[k]; }
    c++;
  }
  if (!c) return { mean: [0, 0, 0], sd: [1, 1, 1] };
  const mean = s.map((v) => v / c) as [number, number, number];
  const sd = q.map((v, k) => Math.sqrt(Math.max(0, v / c - mean[k] * mean[k]))) as [number, number, number];
  return { mean, sd };
}

export type Options = { strength: number; keepLight?: boolean; maxScale?: number };
/** Move the colours of `px` toward the reference stats. strength 0..1 (0 = untouched, 1 = full match). */
export function transfer(px: Uint8ClampedArray | number[], from: Stats, to: Stats, o: Options): void {
  const k = Math.max(0, Math.min(1, o.strength)), cap = o.maxScale ?? 3;
  if (k === 0) return;
  const scale = [0, 1, 2].map((i) => Math.min(cap, Math.max(1 / cap, to.sd[i] / Math.max(0.5, from.sd[i]))));
  for (let i = 0; i < px.length; i += 4) {
    const l = rgbToLab(px[i], px[i + 1], px[i + 2]);
    const t = [0, 1, 2].map((c) => (l[c] - from.mean[c]) * scale[c] + to.mean[c]);
    if (o.keepLight) t[0] = l[0];
    const L = l[0] + (t[0] - l[0]) * k, A = l[1] + (t[1] - l[1]) * k, B = l[2] + (t[2] - l[2]) * k;
    const rgb = labToRgb(Math.max(0, Math.min(100, L)), A, B);
    px[i] = rgb[0]; px[i + 1] = rgb[1]; px[i + 2] = rgb[2];
  }
}
