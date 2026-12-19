// Perspective warp: 4-corner homography. Straighten a quad out of a photo, or place a picture onto a quad.
// Pure maths, no DOM. Points are [x, y]. Corner order everywhere: top-left, top-right, bottom-right, bottom-left.

export type Pt = [number, number];
export type Quad = [Pt, Pt, Pt, Pt];
export type H = number[]; // 9 numbers, row-major, h[8] = 1

/** Solve the 3x3 homography that maps src[i] to dst[i] (8 equations, Gaussian elimination). Returns null when the corners are degenerate. */
export function solveHomography(src: Quad, dst: Quad): H | null {
  const A: number[][] = [];
  for (let i = 0; i < 4; i++) {
    const [x, y] = src[i], [u, v] = dst[i];
    A.push([x, y, 1, 0, 0, 0, -u * x, -u * y, u]);
    A.push([0, 0, 0, x, y, 1, -v * x, -v * y, v]);
  }
  for (let c = 0; c < 8; c++) {
    let p = c; for (let r = c + 1; r < 8; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
    if (Math.abs(A[p][c]) < 1e-10) return null;
    [A[c], A[p]] = [A[p], A[c]];
    for (let r = 0; r < 8; r++) {
      if (r === c) continue;
      const f = A[r][c] / A[c][c];
      for (let k = c; k < 9; k++) A[r][k] -= f * A[c][k];
    }
  }
  return [...Array.from({ length: 8 }, (_, i) => A[i][8] / A[i][i]), 1];
}
export function applyH(h: H, x: number, y: number): Pt {
  const w = h[6] * x + h[7] * y + h[8];
  return [(h[0] * x + h[1] * y + h[2]) / w, (h[3] * x + h[4] * y + h[5]) / w];
}

/** Is the quad convex and not twisted? (A twisted quad cannot be straightened.) */
export function isConvex(q: Quad): boolean {
  let sign = 0;
  for (let i = 0; i < 4; i++) {
    const a = q[i], b = q[(i + 1) % 4], c = q[(i + 2) % 4];
    const z = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]);
    if (Math.abs(z) < 1e-9) return false;
    if (!sign) sign = Math.sign(z); else if (Math.sign(z) !== sign) return false;
  }
  return true;
}

const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1]);
/** A good output size for straightening: average of opposite side lengths, capped to `max` on the long side. */
export function naturalSize(q: Quad, max = 4000): { w: number; h: number } {
  let w = (dist(q[0], q[1]) + dist(q[3], q[2])) / 2, h = (dist(q[0], q[3]) + dist(q[1], q[2])) / 2;
  const k = Math.min(1, max / Math.max(w, h, 1)); w = Math.max(1, Math.round(w * k)); h = Math.max(1, Math.round(h * k));
  return { w, h };
}

/** Read a bilinear sample from RGBA bytes. */
function bilinear(s: { data: ArrayLike<number>; width: number; height: number }, x: number, y: number, out: number[]): void {
  const w = s.width, h = s.height;
  x = Math.max(0, Math.min(w - 1, x - 0.5)); y = Math.max(0, Math.min(h - 1, y - 0.5));
  const x0 = Math.floor(x), y0 = Math.floor(y), x1 = Math.min(w - 1, x0 + 1), y1 = Math.min(h - 1, y0 + 1), tx = x - x0, ty = y - y0, d = s.data;
  for (let c = 0; c < 4; c++) {
    const a = d[(y0 * w + x0) * 4 + c] * (1 - tx) + d[(y0 * w + x1) * 4 + c] * tx;
    const b = d[(y1 * w + x0) * 4 + c] * (1 - tx) + d[(y1 * w + x1) * 4 + c] * tx;
    out[c] = a * (1 - ty) + b * ty;
  }
}

/** Straighten: cut the quad out of `src` into a w x h rectangle. Returns RGBA bytes, or null if the corners are bad. */
export function straighten(src: { data: ArrayLike<number>; width: number; height: number }, quad: Quad, w: number, h: number): Uint8ClampedArray | null {
  const inv = solveHomography([[0, 0], [w, 0], [w, h], [0, h]], quad); // output -> source
  if (!inv) return null;
  const out = new Uint8ClampedArray(w * h * 4), px = [0, 0, 0, 0];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const [sx, sy] = applyH(inv, x + 0.5, y + 0.5);
    bilinear(src, sx, sy, px);
    const i = (y * w + x) * 4; out[i] = px[0]; out[i + 1] = px[1]; out[i + 2] = px[2]; out[i + 3] = px[3];
  }
  return out;
}

/** Place `over` onto `base` so its corners land on `quad` (in base pixels). Edits `base.data` in place. `opacity` 0..1. */
export function placeOnto(base: { data: Uint8ClampedArray; width: number; height: number }, over: { data: ArrayLike<number>; width: number; height: number }, quad: Quad, opacity = 1): boolean {
  const fwd = solveHomography([[0, 0], [over.width, 0], [over.width, over.height], [0, over.height]], quad);
  const inv = solveHomography(quad, [[0, 0], [over.width, 0], [over.width, over.height], [0, over.height]]);
  if (!fwd || !inv || !isConvex(quad)) return false;
  const xs = quad.map((p) => p[0]), ys = quad.map((p) => p[1]);
  const x0 = Math.max(0, Math.floor(Math.min(...xs))), x1 = Math.min(base.width - 1, Math.ceil(Math.max(...xs)));
  const y0 = Math.max(0, Math.floor(Math.min(...ys))), y1 = Math.min(base.height - 1, Math.ceil(Math.max(...ys)));
  const px = [0, 0, 0, 0], op = Math.max(0, Math.min(1, opacity));
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const [u, v] = applyH(inv, x + 0.5, y + 0.5);
    // soft 1-pixel edge so the border is not jagged
    const e = Math.min(u, over.width - u, v, over.height - v);
    const scale = Math.max(1e-6, Math.sqrt(Math.abs(fwd[0] * fwd[4] - fwd[1] * fwd[3])));
    const cover = Math.max(0, Math.min(1, (e * scale) + 0.5));
    if (cover <= 0) continue;
    bilinear(over, u, v, px);
    const a = (px[3] / 255) * cover * op, i = (y * base.width + x) * 4;
    base.data[i] = base.data[i] * (1 - a) + px[0] * a; base.data[i + 1] = base.data[i + 1] * (1 - a) + px[1] * a; base.data[i + 2] = base.data[i + 2] * (1 - a) + px[2] * a;
    base.data[i + 3] = Math.max(base.data[i + 3], a * 255);
  }
  return true;
}

/** Default quad: the image inset by `pad` (0..0.5 of each side). */
export const defaultQuad = (w: number, h: number, pad = 0.1): Quad => [[w * pad, h * pad], [w * (1 - pad), h * pad], [w * (1 - pad), h * (1 - pad)], [w * pad, h * (1 - pad)]];
