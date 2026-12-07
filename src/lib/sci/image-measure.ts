// ImageJ-style measuring on a pixel grid: lengths, angles, ROI areas, grey-level statistics and line profiles.
// Coordinates are image pixels, x to the right and y down, pixel (i, j) covering [i, i+1] x [j, j+1] (its centre is (i+0.5, j+0.5)).
export type Pt = [number, number];
export type Chan = 'lum' | 'r' | 'g' | 'b' | 'mean';

/** Grey values (0 to 255) from RGBA: Rec. 601 luminance, one channel, or the plain mean of R, G and B. */
export function greyOf(rgba: Uint8ClampedArray | Uint8Array, chan: Chan): Float32Array {
  const n = rgba.length >> 2, g = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const r = rgba[4 * i], gg = rgba[4 * i + 1], b = rgba[4 * i + 2];
    g[i] = chan === 'r' ? r : chan === 'g' ? gg : chan === 'b' ? b : chan === 'mean' ? (r + gg + b) / 3 : 0.299 * r + 0.587 * gg + 0.114 * b;
  }
  return g;
}
export const dist = (a: Pt, b: Pt) => Math.hypot(b[0] - a[0], b[1] - a[1]);
/** Angle of a line in degrees, counter-clockwise from the +x direction as seen on screen (ImageJ's convention), -180 to 180. */
export function lineAngle(a: Pt, b: Pt): number { const v = (Math.atan2(-(b[1] - a[1]), b[0] - a[0]) * 180) / Math.PI; return v === 0 ? 0 : v; }
/** The angle at vertex b between the rays to a and c, 0 to 180 degrees. */
export function angleAt(a: Pt, b: Pt, c: Pt): number {
  const u: Pt = [a[0] - b[0], a[1] - b[1]], v: Pt = [c[0] - b[0], c[1] - b[1]], lu = Math.hypot(...u), lv = Math.hypot(...v);
  if (!lu || !lv) return NaN;
  return (Math.acos(Math.max(-1, Math.min(1, (u[0] * v[0] + u[1] * v[1]) / (lu * lv)))) * 180) / Math.PI;
}
export const polyArea = (p: Pt[]) => { let s = 0; for (let i = 0; i < p.length; i++) { const q = p[(i + 1) % p.length]; s += p[i][0] * q[1] - q[0] * p[i][1]; } return Math.abs(s) / 2; };
export const polyPerimeter = (p: Pt[]) => { let s = 0; for (let i = 0; i < p.length; i++) s += dist(p[i], p[(i + 1) % p.length]); return s; };
/** Ramanujan's second approximation to an ellipse's perimeter (semi-axes a and b). */
export const ellipsePerimeter = (a: number, b: number) => { const h = ((a - b) * (a - b)) / ((a + b) * (a + b)); return a + b === 0 ? 0 : Math.PI * (a + b) * (1 + (3 * h) / (10 + Math.sqrt(4 - 3 * h))); };

export type Roi = { kind: 'rect'; x0: number; y0: number; x1: number; y1: number } | { kind: 'ellipse'; x0: number; y0: number; x1: number; y1: number } | { kind: 'poly'; pts: Pt[] };
export function roiGeometry(r: Roi): { area: number; perimeter: number } {
  if (r.kind === 'poly') return { area: polyArea(r.pts), perimeter: polyPerimeter(r.pts) };
  const w = Math.abs(r.x1 - r.x0), h = Math.abs(r.y1 - r.y0);
  return r.kind === 'rect' ? { area: w * h, perimeter: 2 * (w + h) } : { area: (Math.PI * w * h) / 4, perimeter: ellipsePerimeter(w / 2, h / 2) };
}
/** Is the point inside the ROI? Polygons use the even-odd rule. */
export function inside(r: Roi, x: number, y: number): boolean {
  if (r.kind === 'rect') return x >= Math.min(r.x0, r.x1) && x < Math.max(r.x0, r.x1) && y >= Math.min(r.y0, r.y1) && y < Math.max(r.y0, r.y1);
  if (r.kind === 'ellipse') { const cx = (r.x0 + r.x1) / 2, cy = (r.y0 + r.y1) / 2, a = Math.abs(r.x1 - r.x0) / 2, b = Math.abs(r.y1 - r.y0) / 2; return a > 0 && b > 0 && ((x - cx) / a) ** 2 + ((y - cy) / b) ** 2 <= 1; }
  let c = false; const p = r.pts;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < ((p[j][0] - p[i][0]) * (y - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]) c = !c;
  return c;
}
export type Stats = { n: number; mean: number; min: number; max: number; sum: number; sd: number };
/** Grey-level statistics over the pixels whose centres lie inside the ROI (the same rule ImageJ uses). */
export function roiStats(grey: Float32Array, w: number, h: number, r: Roi): Stats {
  let x0 = 0, y0 = 0, x1 = w, y1 = h;
  if (r.kind === 'poly') { const xs = r.pts.map((p) => p[0]), ys = r.pts.map((p) => p[1]); x0 = Math.max(0, Math.floor(Math.min(...xs))); x1 = Math.min(w, Math.ceil(Math.max(...xs))); y0 = Math.max(0, Math.floor(Math.min(...ys))); y1 = Math.min(h, Math.ceil(Math.max(...ys))); }
  else { x0 = Math.max(0, Math.floor(Math.min(r.x0, r.x1))); x1 = Math.min(w, Math.ceil(Math.max(r.x0, r.x1))); y0 = Math.max(0, Math.floor(Math.min(r.y0, r.y1))); y1 = Math.min(h, Math.ceil(Math.max(r.y0, r.y1))); }
  let n = 0, sum = 0, sq = 0, mn = Infinity, mx = -Infinity;
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) if (inside(r, x + 0.5, y + 0.5)) { const v = grey[y * w + x]; n++; sum += v; sq += v * v; if (v < mn) mn = v; if (v > mx) mx = v; }
  if (!n) return { n: 0, mean: NaN, min: NaN, max: NaN, sum: 0, sd: NaN };
  const mean = sum / n;
  return { n, mean, min: mn, max: mx, sum, sd: n > 1 ? Math.sqrt(Math.max(0, (sq - n * mean * mean) / (n - 1))) : 0 };
}
/** Bilinear grey value at (x, y) in pixel coordinates (pixel centres at +0.5), clamped at the edges. */
export function sample(grey: Float32Array, w: number, h: number, x: number, y: number): number {
  const fx = Math.min(w - 1, Math.max(0, x - 0.5)), fy = Math.min(h - 1, Math.max(0, y - 0.5));
  const i = Math.floor(fx), j = Math.floor(fy), i2 = Math.min(w - 1, i + 1), j2 = Math.min(h - 1, j + 1), tx = fx - i, ty = fy - j;
  const a = grey[j * w + i] * (1 - tx) + grey[j * w + i2] * tx, b = grey[j2 * w + i] * (1 - tx) + grey[j2 * w + i2] * tx;
  return a * (1 - ty) + b * ty;
}
/** Grey values along a line: one sample per pixel of length (at least 2), with the distance from the start in pixels. */
export function lineProfile(grey: Float32Array, w: number, h: number, a: Pt, b: Pt): { d: number[]; v: number[] } {
  const L = dist(a, b), n = Math.max(2, Math.round(L) + 1), d: number[] = [], v: number[] = [];
  for (let i = 0; i < n; i++) { const t = i / (n - 1); d.push(t * L); v.push(sample(grey, w, h, a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1]))); }
  return { d, v };
}
