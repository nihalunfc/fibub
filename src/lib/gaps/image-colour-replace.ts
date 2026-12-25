// Colour swap on a pixel array (RGBA). Plain TypeScript, no DOM.
export type Rgb = [number, number, number];
export const MAX_DIST = Math.sqrt(3 * 255 * 255);
export function parseHex(h: string): Rgb | null {
  let s = String(h).trim().replace(/^#/, '');
  if (/^[0-9a-f]{3}$/i.test(s)) s = s.split('').map((c) => c + c).join('');
  if (!/^[0-9a-f]{6}$/i.test(s)) return null;
  return [parseInt(s.slice(0, 2), 16), parseInt(s.slice(2, 4), 16), parseInt(s.slice(4, 6), 16)];
}
export const toHex = (c: Rgb) => '#' + c.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
/** Distance between two colours as a percent (0 = identical, 100 = black against white). */
export function distancePct(a: Rgb, b: Rgb): number {
  return (Math.sqrt((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2) / MAX_DIST) * 100;
}
export interface Options {
  target: Rgb;
  tolerance: number;                 // percent, 0 to 100
  replacement: Rgb | 'transparent';
  opacity?: number;                  // whole-image opacity, 0 to 100 (default 100)
  soft?: number;                     // edge softness: percent of tolerance over which the change fades out (default 0)
  keepShade?: boolean;               // keep each pixel's lightness difference from the target when recolouring
}
/** Returns a new RGBA array and the number of pixels changed. Pixels that are already transparent are left alone. */
export function replaceColour(src: Uint8ClampedArray, o: Options): { data: Uint8ClampedArray; changed: number } {
  const out = new Uint8ClampedArray(src.length), tol = Math.max(0, Math.min(100, o.tolerance)), op = Math.max(0, Math.min(100, o.opacity ?? 100)) / 100;
  const soft = Math.max(0, Math.min(100, o.soft ?? 0)) / 100;
  let changed = 0;
  for (let i = 0; i < src.length; i += 4) {
    let r = src[i], g = src[i + 1], b = src[i + 2], a = src[i + 3];
    if (a > 0) {
      const d = distancePct([r, g, b], o.target);
      if (d <= tol) {
        // weight 1 inside the core, fading to 0 across the soft band
        const core = tol * (1 - soft), w = soft > 0 && d > core ? 1 - (d - core) / (tol - core || 1) : 1;
        if (w > 0) {
          changed++;
          if (o.replacement === 'transparent') a = Math.round(a * (1 - w));
          else {
            const rep = o.replacement; let nr = rep[0], ng = rep[1], nb = rep[2];
            if (o.keepShade) { nr += r - o.target[0]; ng += g - o.target[1]; nb += b - o.target[2]; }
            r = Math.round(r + (nr - r) * w); g = Math.round(g + (ng - g) * w); b = Math.round(b + (nb - b) * w);
          }
        }
      }
    }
    out[i] = r; out[i + 1] = g; out[i + 2] = b; out[i + 3] = Math.round(a * op);
  }
  return { data: out, changed };
}
export function pixelAt(data: Uint8ClampedArray, width: number, x: number, y: number): Rgb {
  const i = (Math.floor(y) * width + Math.floor(x)) * 4; return [data[i], data[i + 1], data[i + 2]];
}
