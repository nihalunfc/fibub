// Colour palette generator maths: OKLCH <-> sRGB, WCAG contrast, palette rules, exports and the share hash.
// OKLab matrices from Bjorn Ottosson (2020); contrast from WCAG 2.2 (relative luminance).
export type RGB = [number, number, number];
export type LCH = [number, number, number];
export const RULES = ['random', 'analogous', 'complementary', 'triadic', 'monochrome', 'pastel', 'earthy'] as const;
export type Rule = (typeof RULES)[number];

const lin = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const gam = (c: number) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);

// Linear sRGB (may be outside 0..1) from OKLCH.
function oklchLinear(L: number, C: number, h: number): RGB {
  const a = C * Math.cos((h * Math.PI) / 180), b = C * Math.sin((h * Math.PI) / 180);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
}
const inGamut = (v: RGB) => v.every((x) => x >= -0.0001 && x <= 1.0001);

// OKLCH to sRGB 0..255. If the colour is outside sRGB, the chroma is lowered until it fits.
export function oklchToRgb(L: number, C: number, h: number): RGB {
  L = Math.min(1, Math.max(0, L));
  let c = Math.max(0, C), v = oklchLinear(L, c, h);
  if (!inGamut(v)) {
    let lo = 0, hi = c;
    for (let i = 0; i < 24; i++) { const mid = (lo + hi) / 2; if (inGamut(oklchLinear(L, mid, h))) lo = mid; else hi = mid; }
    v = oklchLinear(L, lo, h);
  }
  return v.map((x) => Math.round(Math.min(1, Math.max(0, gam(Math.min(1, Math.max(0, x))))) * 255)) as RGB;
}
export function rgbToOklch([r, g, b]: RGB): LCH {
  const R = lin(r / 255), G = lin(g / 255), B = lin(b / 255);
  const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B);
  const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B);
  const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const bb = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  const C = Math.hypot(a, bb); let h = (Math.atan2(bb, a) * 180) / Math.PI; if (h < 0) h += 360;
  return [L, C, C < 1e-4 ? 0 : h];
}
export const toHex = ([r, g, b]: RGB) => '#' + [r, g, b].map((x) => x.toString(16).padStart(2, '0')).join('');
export function parseHex(t: string): RGB | null {
  let s = t.trim().replace(/^#/, '').toLowerCase();
  if (/^[0-9a-f]{3}$/.test(s)) s = s.replace(/./g, (c) => c + c);
  if (!/^[0-9a-f]{6}$/.test(s)) return null;
  return [parseInt(s.slice(0, 2), 16), parseInt(s.slice(2, 4), 16), parseInt(s.slice(4, 6), 16)];
}
export const luminance = ([r, g, b]: RGB) => 0.2126 * lin(r / 255) + 0.7152 * lin(g / 255) + 0.0722 * lin(b / 255);
export function contrast(a: RGB, b: RGB): number {
  const x = luminance(a), y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}
// WCAG 2.2 level for normal-size text (AA 4.5, AAA 7) and large text (AA 3).
export const grade = (ratio: number) => (ratio >= 7 ? 'AAA' : ratio >= 4.5 ? 'AA' : ratio >= 3 ? 'AA large only' : 'Fail');
export const textOn = (bg: RGB) => {
  const w = contrast(bg, [255, 255, 255]), k = contrast(bg, [0, 0, 0]);
  return { white: w, black: k, best: (w >= k ? 'white' : 'black') as 'white' | 'black' };
};

// A random-number function returning 0..1. Tests pass a seeded one.
export type Rng = () => number;
export const seeded = (seed: number): Rng => () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const between = (r: Rng, a: number, b: number) => a + (b - a) * r();
const wrap = (h: number) => ((h % 360) + 360) % 360;

// Five OKLCH colours for a rule around a base hue.
export function makeLch(rule: Rule, base: number, rng: Rng, n = 5): LCH[] {
  const out: LCH[] = [];
  for (let i = 0; i < n; i++) {
    const t = n > 1 ? i / (n - 1) : 0.5;
    if (rule === 'random') out.push([between(rng, 0.45, 0.88), between(rng, 0.05, 0.17), wrap(base + i * 137.5 + between(rng, -12, 12))]);
    else if (rule === 'analogous') out.push([between(rng, 0.5, 0.88), between(rng, 0.07, 0.15), wrap(base + (i - (n - 1) / 2) * 28 + between(rng, -4, 4))]);
    else if (rule === 'complementary') out.push([between(rng, 0.45, 0.9), between(rng, 0.06, 0.16), wrap(base + (i % 2 ? 180 : 0) + (i >> 1) * 14 + between(rng, -4, 4))]);
    else if (rule === 'triadic') out.push([between(rng, 0.5, 0.88), between(rng, 0.07, 0.16), wrap(base + (i % 3) * 120 + (i >= 3 ? 12 : 0) + between(rng, -4, 4))]);
    else if (rule === 'monochrome') out.push([0.3 + 0.6 * t, 0.03 + 0.1 * Math.sin(Math.PI * t) + between(rng, 0, 0.02), wrap(base + between(rng, -3, 3))]);
    else if (rule === 'pastel') out.push([between(rng, 0.84, 0.93), between(rng, 0.035, 0.085), wrap(base + i * 55 + between(rng, -10, 10))]);
    else out.push([between(rng, 0.35, 0.8), between(rng, 0.04, 0.1), between(rng, 40, 135)]);
  }
  return out;
}
// A new palette: locked swatches keep their colour; the base hue follows the first locked one if there is one.
export function generate(rule: Rule, current: string[], locked: boolean[], rng: Rng): string[] {
  const n = current.length;
  const li = locked.findIndex((x, i) => x && i < n && parseHex(current[i]));
  const base = li >= 0 ? rgbToOklch(parseHex(current[li])!)[2] : rng() * 360;
  const fresh = makeLch(rule, base, rng, n).map(([L, C, h]) => toHex(oklchToRgb(L, C, h)));
  return fresh.map((c, i) => (locked[i] ? current[i] : c));
}

export const cssVars = (cols: string[]) => ':root {\n' + cols.map((c, i) => `  --color-${i + 1}: ${c};`).join('\n') + '\n}';
// Tailwind-style scale: lightest first, keys 100, 300, 500, 700, 900 for five colours.
export function tailwindJson(cols: string[], name = 'palette'): string {
  const sorted = cols.map((c) => ({ c, L: rgbToOklch(parseHex(c) || [0, 0, 0])[0] })).sort((a, b) => b.L - a.L);
  const keys = cols.length === 5 ? [100, 300, 500, 700, 900] : sorted.map((_, i) => (i + 1) * 100);
  const scale: Record<string, string> = {}; sorted.forEach((s, i) => (scale[String(keys[i])] = s.c));
  return JSON.stringify({ theme: { extend: { colors: { [name]: scale } } } }, null, 2);
}
export const hexList = (cols: string[]) => cols.join('\n');
// Share link: colours only, like #264653-2a9d8f-e9c46a.
export const toHash = (cols: string[]) => '#' + cols.map((c) => c.replace('#', '')).join('-');
export function fromHash(h: string): string[] | null {
  const parts = h.replace(/^#/, '').split('-');
  if (parts.length < 2 || parts.length > 10) return null;
  const out: string[] = [];
  for (const p of parts) { if (!/^[0-9a-fA-F]{6}$/.test(p)) return null; out.push('#' + p.toLowerCase()); }
  return out;
}
