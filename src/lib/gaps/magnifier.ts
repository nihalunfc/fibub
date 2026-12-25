// Magnifier helpers: zoom limits, the digital-zoom crop, and the high-contrast / invert / grayscale filters.
export type ZoomCaps = { min: number; max: number; step: number; hardware: boolean };
// Use the camera's own zoom when it reports one; otherwise zoom digitally from 1x to 8x.
export function zoomCaps(c?: { zoom?: { min?: number; max?: number; step?: number } } | null): ZoomCaps {
  const z = c?.zoom;
  if (z && typeof z.min === 'number' && typeof z.max === 'number' && z.max > z.min) return { min: z.min, max: z.max, step: z.step || 0.1, hardware: true };
  return { min: 1, max: 8, step: 0.1, hardware: false };
}
export const clampZoom = (v: number, c: ZoomCaps) => Math.min(c.max, Math.max(c.min, Number.isFinite(v) ? v : c.min));
// The centred part of a video frame that a digital zoom shows.
export function cropRect(vw: number, vh: number, zoom: number) {
  const z = Math.max(1, zoom), sw = vw / z, sh = vh / z;
  return { sx: (vw - sw) / 2, sy: (vh - sh) / 2, sw, sh };
}
export type Look = { contrast: boolean; invert: boolean; gray: boolean };
export const CONTRAST = 1.8;
// CSS filter string for the live view (same order as the pixel version).
export function cssFilter(l: Look): string {
  const f: string[] = [];
  if (l.gray) f.push('grayscale(1)');
  if (l.contrast) f.push(`contrast(${CONTRAST})`);
  if (l.invert) f.push('invert(1)');
  return f.length ? f.join(' ') : 'none';
}
// The same look applied to RGBA pixels (used for the saved picture, because canvas filters are missing in some browsers).
export function applyLook(d: Uint8ClampedArray | number[], l: Look): void {
  for (let i = 0; i < d.length; i += 4) {
    let r = d[i], g = d[i + 1], b = d[i + 2];
    if (l.gray) r = g = b = 0.299 * r + 0.587 * g + 0.114 * b;
    if (l.contrast) { r = (r - 128) * CONTRAST + 128; g = (g - 128) * CONTRAST + 128; b = (b - 128) * CONTRAST + 128; }
    if (l.invert) { r = 255 - r; g = 255 - g; b = 255 - b; }
    d[i] = Math.max(0, Math.min(255, Math.round(r))); d[i + 1] = Math.max(0, Math.min(255, Math.round(g))); d[i + 2] = Math.max(0, Math.min(255, Math.round(b)));
  }
}
