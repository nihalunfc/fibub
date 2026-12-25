// #T1459 Whiteboard cleaner: pure maths. A homography straightens a photo taken at an angle; a background divide
// whitens the board and boosts the marker. No DOM; pictures are RGBA byte arrays.
export interface Pt { x: number; y: number }
export type Quad = [Pt, Pt, Pt, Pt]; // top-left, top-right, bottom-right, bottom-left
export type Mat3 = number[]; // 9 numbers, row by row

/** Solve A x = b by Gaussian elimination with partial pivoting (A is n x n, row arrays). */
function solve(A: number[][], b: number[]): number[] | null {
  const n = b.length, M = A.map((r, i) => [...r, b[i]]);
  for (let c = 0; c < n; c++) {
    let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
    if (Math.abs(M[p][c]) < 1e-12) return null;
    [M[c], M[p]] = [M[p], M[c]];
    for (let r = 0; r < n; r++) if (r !== c) { const f = M[r][c] / M[c][c]; for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k]; }
  }
  return M.map((r, i) => r[n] / r[i]);
}

/** The 3x3 matrix that sends each of 4 points `from` to the matching point `to` (null if the points are degenerate). */
export function homography(from: Pt[], to: Pt[]): Mat3 | null {
  const A: number[][] = [], b: number[] = [];
  for (let i = 0; i < 4; i++) {
    const { x, y } = from[i], { x: u, y: v } = to[i];
    A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]); b.push(u);
    A.push([0, 0, 0, x, y, 1, -v * x, -v * y]); b.push(v);
  }
  const h = solve(A, b);
  return h ? [...h, 1] : null;
}

export function applyH(H: Mat3, x: number, y: number): Pt {
  const w = H[6] * x + H[7] * y + H[8];
  return { x: (H[0] * x + H[1] * y + H[2]) / w, y: (H[3] * x + H[4] * y + H[5]) / w };
}

export function invert3(m: Mat3): Mat3 | null {
  const [a, b, c, d, e, f, g, h, i] = m;
  const A = e * i - f * h, B = -(d * i - f * g), C = d * h - e * g, det = a * A + b * B + c * C;
  if (Math.abs(det) < 1e-12) return null;
  return [A, -(b * i - c * h), b * f - c * e, B, a * i - c * g, -(a * f - c * d), C, -(a * h - b * g), a * e - b * d].map((x) => x / det);
}

const dist = (p: Pt, q: Pt) => Math.hypot(p.x - q.x, p.y - q.y);
/** Size of the straightened picture: the longer of each pair of opposite edges, scaled down so the longest side is at most `maxSide`. */
export function outputSize(q: Quad, maxSide = 3000): { w: number; h: number } {
  let w = Math.max(dist(q[0], q[1]), dist(q[3], q[2])), h = Math.max(dist(q[0], q[3]), dist(q[1], q[2]));
  const s = Math.min(1, maxSide / Math.max(w, h, 1));
  return { w: Math.max(1, Math.round(w * s)), h: Math.max(1, Math.round(h * s)) };
}

/** True if the four corners make a proper four-sided shape that does not cross itself. */
export function isConvex(q: Quad): boolean {
  let sign = 0;
  for (let i = 0; i < 4; i++) {
    const a = q[i], b = q[(i + 1) % 4], c = q[(i + 2) % 4];
    const cr = (b.x - a.x) * (c.y - b.y) - (b.y - a.y) * (c.x - b.x);
    if (Math.abs(cr) < 1e-9) return false;
    if (sign === 0) sign = Math.sign(cr); else if (Math.sign(cr) !== sign) return false;
  }
  return true;
}

/** Cut the quad out of the picture and stretch it to a rectangle (bilinear sampling). */
export function warp(src: ArrayLike<number>, sw: number, sh: number, q: Quad, ow: number, oh: number): Uint8ClampedArray {
  const out = new Uint8ClampedArray(ow * oh * 4);
  const H = homography([{ x: 0, y: 0 }, { x: ow, y: 0 }, { x: ow, y: oh }, { x: 0, y: oh }], q);
  if (!H) return out;
  for (let y = 0; y < oh; y++) for (let x = 0; x < ow; x++) {
    const p = applyH(H, x + 0.5, y + 0.5), fx = p.x - 0.5, fy = p.y - 0.5;
    const x0 = Math.max(0, Math.min(sw - 1, Math.floor(fx))), y0 = Math.max(0, Math.min(sh - 1, Math.floor(fy)));
    const x1 = Math.min(sw - 1, x0 + 1), y1 = Math.min(sh - 1, y0 + 1);
    const tx = Math.max(0, Math.min(1, fx - x0)), ty = Math.max(0, Math.min(1, fy - y0)), o = (y * ow + x) * 4;
    for (let c = 0; c < 4; c++) {
      const top = src[(y0 * sw + x0) * 4 + c] * (1 - tx) + src[(y0 * sw + x1) * 4 + c] * tx;
      const bot = src[(y1 * sw + x0) * 4 + c] * (1 - tx) + src[(y1 * sw + x1) * 4 + c] * tx;
      out[o + c] = top * (1 - ty) + bot * ty;
    }
  }
  return out;
}

export interface CleanOpts { blackboard?: boolean; contrast?: number; block?: number }

/**
 * Whiten the board: estimate the board colour (a bright value from each block, smoothed), divide it out,
 * then stretch contrast. Marker colours stay because each colour channel is divided on its own.
 * `blackboard` flips the picture first so chalk becomes dark ink on a light board. `contrast` 0..1 (default 0.5).
 */
export function clean(rgba: ArrayLike<number>, w: number, h: number, opts: CleanOpts = {}): Uint8ClampedArray {
  const inv = !!opts.blackboard, contrast = opts.contrast ?? 0.5;
  const B = Math.max(2, opts.block ?? Math.round(Math.max(w, h) / 40));
  const gw = Math.max(1, Math.ceil(w / B)), gh = Math.max(1, Math.ceil(h / B));
  const px = (i: number, c: number) => (inv ? 255 - rgba[i * 4 + c] : rgba[i * 4 + c]);
  // 1. a bright (85th percentile) value of each colour in each block
  const grid = new Float32Array(gw * gh * 3);
  const hist = new Uint32Array(256);
  for (let gy = 0; gy < gh; gy++) for (let gx = 0; gx < gw; gx++) for (let c = 0; c < 3; c++) {
    hist.fill(0); let n = 0;
    for (let y = gy * B; y < Math.min(h, (gy + 1) * B); y++) for (let x = gx * B; x < Math.min(w, (gx + 1) * B); x++) { hist[Math.round(px(y * w + x, c))]++; n++; }
    let acc = 0, v = 255; const target = n * 0.15;
    for (let k = 255; k >= 0; k--) { acc += hist[k]; if (acc >= target) { v = k; break; } }
    grid[(gy * gw + gx) * 3 + c] = v;
  }
  // 2. smooth with a 3x3 average so one odd block does not show
  const sm = new Float32Array(grid.length);
  for (let gy = 0; gy < gh; gy++) for (let gx = 0; gx < gw; gx++) for (let c = 0; c < 3; c++) {
    let s = 0, n = 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const x = gx + dx, y = gy + dy; if (x >= 0 && y >= 0 && x < gw && y < gh) { s += grid[(y * gw + x) * 3 + c]; n++; } }
    sm[(gy * gw + gx) * 3 + c] = s / n;
  }
  const at = (gx: number, gy: number, c: number) => sm[(Math.max(0, Math.min(gh - 1, gy)) * gw + Math.max(0, Math.min(gw - 1, gx))) * 3 + c];
  // 3. divide, then stretch: values above `white` become pure white, below `black` pure ink
  const white = 0.97 - 0.12 * contrast, black = 0.45 * contrast, gamma = 1 + contrast * 0.8;
  const out = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const fx = (x + 0.5) / B - 0.5, fy = (y + 0.5) / B - 0.5, gx = Math.floor(fx), gy = Math.floor(fy), tx = fx - gx, ty = fy - gy, i = y * w + x;
    for (let c = 0; c < 3; c++) {
      const bg = (at(gx, gy, c) * (1 - tx) + at(gx + 1, gy, c) * tx) * (1 - ty) + (at(gx, gy + 1, c) * (1 - tx) + at(gx + 1, gy + 1, c) * tx) * ty;
      const r = px(i, c) / Math.max(bg, 1);
      const t = Math.max(0, Math.min(1, (r - black) / (white - black)));
      out[i * 4 + c] = 255 * Math.pow(t, gamma);
    }
    out[i * 4 + 3] = 255;
  }
  return out;
}
