// Raster graphics (no DOM): line drawing (DDA, Bresenham with its decision variable, Xiaolin Wu), midpoint circle and ellipse,
// scanline polygon fill (even-odd and nonzero), flood fill, supersampling and triangle rasterisation with edge functions.
// Pixel (i, j) has its centre at (i + 0.5, j + 0.5); j grows downwards, as on a screen.
export type Pt = [number, number];

// ---- lines ----
export type LineStep = { x: number; y: number; d?: number; up?: boolean; fy?: number };
export function ddaLine(x0: number, y0: number, x1: number, y1: number): LineStep[] {
  const dx = x1 - x0, dy = y1 - y0, n = Math.max(Math.abs(dx), Math.abs(dy)), out: LineStep[] = [];
  if (n === 0) return [{ x: x0, y: y0 }];
  const xi = dx / n, yi = dy / n; let x = x0, y = y0;
  for (let i = 0; i <= n; i++) { out.push({ x: Math.round(x), y: Math.round(y), fy: n === Math.abs(dx) ? y : x }); x += xi; y += yi; }
  return out;
}
/** Bresenham with integers only. `d` is the decision variable at each pixel (before choosing); `up` says whether the minor coordinate stepped after it. Works in every octant. */
export function bresenham(x0: number, y0: number, x1: number, y1: number): LineStep[] {
  const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0), steep = dy > dx, sx = x1 >= x0 ? 1 : -1, sy = y1 >= y0 ? 1 : -1;
  const a = steep ? dy : dx, b = steep ? dx : dy; // a = major run, b = minor run
  let d = 2 * b - a, m = 0, k = 0; const out: LineStep[] = [];
  for (let i = 0; i <= a; i++) {
    out.push({ x: steep ? x0 + sx * m : x0 + sx * k, y: steep ? y0 + sy * k : y0 + sy * m, d, up: d > 0 });
    if (d > 0) { m++; d += 2 * (b - a); } else d += 2 * b; k++;
  }
  return out;
}
/** Xiaolin Wu's antialiased line for integer end points: each pixel has an intensity from 0 to 1. */
export function wuLine(x0: number, y0: number, x1: number, y1: number): { x: number; y: number; a: number }[] {
  const steep = Math.abs(y1 - y0) > Math.abs(x1 - x0); if (steep) { [x0, y0] = [y0, x0]; [x1, y1] = [y1, x1]; } if (x0 > x1) { [x0, x1] = [x1, x0]; [y0, y1] = [y1, y0]; }
  const out: { x: number; y: number; a: number }[] = [], g = x1 === x0 ? 0 : (y1 - y0) / (x1 - x0), put = (x: number, y: number, a: number) => { if (a > 1e-9) out.push(steep ? { x: y, y: x, a } : { x, y, a }); };
  let y = y0;
  for (let x = x0; x <= x1; x++) { const fy = Math.floor(y + 1e-9), f = y - fy; put(x, fy, 1 - f); put(x, fy + 1, f); y += g; }
  return out;
}
export function lineDifference(a: LineStep[], b: LineStep[]): number { const s = new Set(a.map((p) => p.x + ',' + p.y)); let diff = 0; for (const p of b) if (!s.has(p.x + ',' + p.y)) diff++; return diff; }

// ---- circle and ellipse (midpoint) ----
export type CircStep = { x: number; y: number; d: number };
/** First octant of the midpoint circle: (x, y) from (0, r), with the decision variable d before each step (d starts at 1 - r). */
export function midpointCircleSteps(r: number): CircStep[] {
  const out: CircStep[] = []; let x = 0, y = r, d = 1 - r;
  while (x <= y) { out.push({ x, y, d }); if (d < 0) d += 2 * x + 3; else { d += 2 * (x - y) + 5; y--; } x++; }
  return out;
}
export function midpointCircle(cx: number, cy: number, r: number): Pt[] {
  const seen = new Set<string>(), out: Pt[] = [];
  for (const s of midpointCircleSteps(r)) for (const [a, b] of [[s.x, s.y], [s.y, s.x]]) for (const [u, v] of [[a, b], [-a, b], [a, -b], [-a, -b]]) { const k = (cx + u) + ',' + (cy + v); if (!seen.has(k)) { seen.add(k); out.push([cx + u, cy + v]); } }
  return out;
}
export function midpointEllipse(cx: number, cy: number, rx: number, ry: number): Pt[] {
  const seen = new Set<string>(), out: Pt[] = [], add = (x: number, y: number) => { for (const [u, v] of [[x, y], [-x, y], [x, -y], [-x, -y]]) { const k = (cx + u) + ',' + (cy + v); if (!seen.has(k)) { seen.add(k); out.push([cx + u, cy + v]); } } };
  const rx2 = rx * rx, ry2 = ry * ry; let x = 0, y = ry, p = ry2 - rx2 * ry + rx2 / 4;
  while (2 * ry2 * x < 2 * rx2 * y) { add(x, y); x++; if (p < 0) p += 2 * ry2 * x + ry2; else { y--; p += 2 * ry2 * x - 2 * rx2 * y + ry2; } }
  p = ry2 * (x + 0.5) ** 2 + rx2 * (y - 1) ** 2 - rx2 * ry2;
  while (y >= 0) { add(x, y); y--; if (p > 0) p += rx2 - 2 * rx2 * y; else { x++; p += 2 * ry2 * x - 2 * rx2 * y + rx2; } }
  return out;
}

// ---- polygon fill ----
export type Rule = 'evenodd' | 'nonzero';
/** Winding number of a closed polygon around (x, y) (counter-clockwise on a y-down screen counts as negative; only the size matters for the fill rule). */
export function winding(poly: Pt[], x: number, y: number): number {
  let w = 0; for (let i = 0, n = poly.length; i < n; i++) { const [ax, ay] = poly[i], [bx, by] = poly[(i + 1) % n]; if (ay <= y ? by > y : by <= y) { const t = (x - ax) * (by - ay) - (bx - ax) * (y - ay); if (ay <= y ? t > 0 : t < 0) w += by > ay ? 1 : -1; } }
  return w;
}
/** Scanline fill sampled at pixel centres. Several polygons (contours) may be given; returns a W by H mask (1 = filled). */
export function scanlineFill(contours: Pt[][], W: number, H: number, rule: Rule): Uint8Array {
  const m = new Uint8Array(W * H);
  for (let j = 0; j < H; j++) {
    const yc = j + 0.5, xs: [number, number][] = [];
    for (const poly of contours) for (let i = 0, n = poly.length; i < n; i++) { const [ax, ay] = poly[i], [bx, by] = poly[(i + 1) % n]; if (ay === by) continue; if ((ay <= yc && by > yc) || (by <= yc && ay > yc)) xs.push([ax + ((yc - ay) * (bx - ax)) / (by - ay), by > ay ? 1 : -1]); }
    xs.sort((a, b) => a[0] - b[0]); let w = 0;
    for (let k = 0; k < xs.length - 1; k++) {
      w += xs[k][1]; const on = rule === 'evenodd' ? (k % 2 === 0) : w !== 0; if (!on) continue;
      const a = Math.max(0, Math.ceil(xs[k][0] - 0.5)), b = Math.min(W, Math.ceil(xs[k + 1][0] - 0.5)); for (let i = a; i < b; i++) m[j * W + i] = 1;
    }
  }
  return m;
}
export function regularStar(cx: number, cy: number, R: number, n = 5, skip = 2): Pt[] { return Array.from({ length: n }, (_, i) => { const a = -Math.PI / 2 + (2 * Math.PI * ((i * skip) % n)) / n; return [cx + R * Math.cos(a), cy + R * Math.sin(a)] as Pt; }); }

// ---- flood fill ----
/** Fill from (sx, sy) through free cells; returns the cells in the order they were filled. walls: 1 = wall. */
export function floodFill(walls: Uint8Array, W: number, H: number, sx: number, sy: number, conn: 4 | 8): number[] {
  if (sx < 0 || sy < 0 || sx >= W || sy >= H || walls[sy * W + sx]) return [];
  const seen = new Uint8Array(W * H), order: number[] = [], q = [sy * W + sx]; seen[q[0]] = 1;
  const nb = conn === 4 ? [[1, 0], [-1, 0], [0, 1], [0, -1]] : [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
  for (let h = 0; h < q.length; h++) { const c = q[h]; order.push(c); const x = c % W, y = (c - x) / W; for (const [dx, dy] of nb) { const u = x + dx, v = y + dy; if (u < 0 || v < 0 || u >= W || v >= H) continue; const k = v * W + u; if (!seen[k] && !walls[k]) { seen[k] = 1; q.push(k); } } }
  return order;
}

// ---- supersampling ----
/** Fraction of each pixel covered by a shape, from an n by n grid of samples per pixel. */
export function coverage(inside: (x: number, y: number) => boolean, W: number, H: number, n: number): Float32Array {
  const c = new Float32Array(W * H);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { let k = 0; for (let b = 0; b < n; b++) for (let a = 0; a < n; a++) if (inside(i + (a + 0.5) / n, j + (b + 0.5) / n)) k++; c[j * W + i] = k / (n * n); }
  return c;
}
export function meanAbsError(a: Float32Array, ref: Float32Array): number { let s = 0; for (let i = 0; i < a.length; i++) s += Math.abs(a[i] - ref[i]); return s / a.length; }
export const countJaggedEdgePixels = (c: Float32Array) => { let k = 0; for (const v of c) if (v > 0 && v < 1) k++; return k; };

// ---- triangles ----
export const edgeFn = (ax: number, ay: number, bx: number, by: number, px: number, py: number) => (bx - ax) * (py - ay) - (by - ay) * (px - ax);
/** On a y-down screen, with the triangle turned so that inside means a positive edge function: top edge is horizontal going right, left edge goes up. */
export const isTopLeft = (ax: number, ay: number, bx: number, by: number) => { const dx = bx - ax, dy = by - ay; return (dy === 0 && dx > 0) || dy < 0; };
export type TriRule = 'topleft' | 'inclusive' | 'strict';
export type TriPixel = { i: number; j: number; l: [number, number, number]; edge: boolean };
export function rasterTriangle(v: [Pt, Pt, Pt], W: number, H: number, rule: TriRule = 'topleft'): TriPixel[] {
  let [a, b, c] = v; let area = edgeFn(a[0], a[1], b[0], b[1], c[0], c[1]); let swapped = false;
  if (area < 0) { [b, c] = [c, b]; area = -area; swapped = true; } if (area === 0) return [];
  const tl = [isTopLeft(b[0], b[1], c[0], c[1]), isTopLeft(c[0], c[1], a[0], a[1]), isTopLeft(a[0], a[1], b[0], b[1])], out: TriPixel[] = [];
  const x0 = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0]))), x1 = Math.min(W - 1, Math.ceil(Math.max(a[0], b[0], c[0]))), y0 = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1]))), y1 = Math.min(H - 1, Math.ceil(Math.max(a[1], b[1], c[1])));
  for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
    const px = i + 0.5, py = j + 0.5, w0 = edgeFn(b[0], b[1], c[0], c[1], px, py), w1 = edgeFn(c[0], c[1], a[0], a[1], px, py), w2 = edgeFn(a[0], a[1], b[0], b[1], px, py), w = [w0, w1, w2];
    if (w0 < 0 || w1 < 0 || w2 < 0) continue; let ok = true, edge = false;
    for (let k = 0; k < 3; k++) if (w[k] === 0) { edge = true; if (rule === 'strict' || (rule === 'topleft' && !tl[k])) ok = false; }
    if (!ok) continue;
    const l: [number, number, number] = [w0 / area, w1 / area, w2 / area];
    out.push({ i, j, l: swapped ? [l[0], l[2], l[1]] : l, edge });
  }
  return out;
}
/** How many times each pixel is drawn when several triangles are rasterised: 0 = gap, 2 or more = drawn twice. */
export function drawCounts(tris: [Pt, Pt, Pt][], W: number, H: number, rule: TriRule): Uint8Array {
  const c = new Uint8Array(W * H); for (const t of tris) for (const p of rasterTriangle(t, W, H, rule)) c[p.j * W + p.i]++; return c;
}
