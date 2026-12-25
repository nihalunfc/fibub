// Kymographs: the intensity along a line (straight or with bends) for every frame of a time series, stacked into one
// picture with distance across and time down, plus speeds from lines drawn on it. No DOM.
// Image coordinates: pixel (i, j) covers [i, i+1] x [j, j+1], its centre is (i+0.5, j+0.5), y points down.
export type Pt = [number, number];
export type Frames = { w: number; h: number; frames: Float32Array[] };

/** Bilinear value at image point (x, y) (pixel centres at +0.5); points outside the image give NaN. */
export function bilinear(v: ArrayLike<number>, w: number, h: number, x: number, y: number): number {
  const fx = x - 0.5, fy = y - 0.5;
  if (fx < 0 || fy < 0 || fx > w - 1 || fy > h - 1) return NaN;
  const x0 = Math.min(Math.floor(fx), w - 2 < 0 ? 0 : w - 2), y0 = Math.min(Math.floor(fy), h - 2 < 0 ? 0 : h - 2), tx = fx - x0, ty = fy - y0;
  const x1 = Math.min(x0 + 1, w - 1), y1 = Math.min(y0 + 1, h - 1);
  return (1 - ty) * ((1 - tx) * v[y0 * w + x0] + tx * v[y0 * w + x1]) + ty * ((1 - tx) * v[y1 * w + x0] + tx * v[y1 * w + x1]);
}

/** Length of a polyline. */
export function pathLength(pts: Pt[]): number { let s = 0; for (let i = 1; i < pts.length; i++) s += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return s; }

/**
 * Sample positions along the path, one per pixel of length (the last one is the end point), each with the unit normal
 * (the segment's direction turned a quarter turn; where a bend joins two segments the normals are averaged).
 */
export function samplePath(pts: Pt[]): { x: number; y: number; nx: number; ny: number; s: number }[] {
  const out: { x: number; y: number; nx: number; ny: number; s: number }[] = [];
  const total = pathLength(pts); if (!(total > 0)) return out;
  const n = Math.max(2, Math.ceil(total - 1e-9) + 1), seg: { a: Pt; b: Pt; l: number; c: number }[] = []; let c = 0;
  for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); if (l > 0) { seg.push({ a: pts[i - 1], b: pts[i], l, c }); c += l; } }
  const normal = (k: number): Pt => [-(seg[k].b[1] - seg[k].a[1]) / seg[k].l, (seg[k].b[0] - seg[k].a[0]) / seg[k].l];
  for (let i = 0; i < n; i++) {
    const ss = i === n - 1 ? total : Math.min(total, i);
    let k = seg.findIndex((q) => ss <= q.c + q.l + 1e-9); if (k < 0) k = seg.length - 1;
    const q = seg[k], u = (ss - q.c) / q.l;
    let [nx, ny] = normal(k);
    const near = 0.5;
    if (k > 0 && ss - q.c < near) { const p = normal(k - 1); nx += p[0]; ny += p[1]; }
    else if (k + 1 < seg.length && q.c + q.l - ss < near) { const p = normal(k + 1); nx += p[0]; ny += p[1]; }
    const nl = Math.hypot(nx, ny) || 1;
    out.push({ x: q.a[0] + u * (q.b[0] - q.a[0]), y: q.a[1] + u * (q.b[1] - q.a[1]), nx: nx / nl, ny: ny / nl, s: ss });
  }
  return out;
}

/** One row of the kymograph: the mean over `width` pixels across the line (offsets -(w-1)/2 to +(w-1)/2 in steps of 1) at each sample. Samples outside the image count as 0 only when they are all outside. */
export function lineRow(v: ArrayLike<number>, w: number, h: number, samples: ReturnType<typeof samplePath>, width: number): Float32Array {
  const wd = Math.max(1, Math.round(width)), row = new Float32Array(samples.length);
  for (let i = 0; i < samples.length; i++) {
    const p = samples[i]; let sum = 0, cnt = 0;
    for (let k = 0; k < wd; k++) { const o = k - (wd - 1) / 2, val = bilinear(v, w, h, p.x + p.nx * o, p.y + p.ny * o); if (!isNaN(val)) { sum += val; cnt++; } }
    row[i] = cnt ? sum / cnt : 0;
  }
  return row;
}

export type Kymo = { cols: number; rows: number; data: Float32Array };
/** The kymograph: one row per frame, one column per pixel of path length. */
export function kymograph(src: Frames, path: Pt[], width = 1): Kymo {
  const samples = samplePath(path), cols = samples.length, rows = src.frames.length, data = new Float32Array(cols * rows);
  for (let t = 0; t < rows; t++) data.set(lineRow(src.frames[t], src.w, src.h, samples, width), t * cols);
  return { cols, rows, data };
}

/** Speed of a line drawn on the kymograph from (x0 px along, t0 frames) to (x1, t1): distance units per time unit. Infinity when the line is horizontal in time (t1 = t0). */
export function velocity(x0: number, t0: number, x1: number, t1: number, pixelSize: number, frameInterval: number) {
  const dx = (x1 - x0) * pixelSize, dt = (t1 - t0) * frameInterval;
  return { dx, dt, v: dt === 0 ? (dx === 0 ? NaN : Infinity * Math.sign(dx)) : dx / dt };
}

/** Kymograph as 8-bit grey values between the display limits. */
export function toGrey8(k: Kymo, lo: number, hi: number): Uint8ClampedArray {
  const o = new Uint8ClampedArray(k.data.length), s = hi > lo ? 255 / (hi - lo) : 0;
  for (let i = 0; i < o.length; i++) o[i] = (k.data[i] - lo) * s;
  return o;
}

/** A made-up movie (width x 60 pixels, 80 frames) of two bright spots on a line: one moves right at 1.5 px per frame, one left at 1 px per frame. */
export function exampleMovie(w = 140, h = 60, n = 80): Frames {
  let s = 5; const rnd = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
  const frames: Float32Array[] = [];
  for (let t = 0; t < n; t++) {
    const f = new Float32Array(w * h), x1 = 10 + 1.5 * t, x2 = w - 10 - 1 * t;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const ly = (y - h / 2) ** 2;
      let v = 10 + rnd() * 8 + 25 * Math.exp(-ly / 18) * 0.3;
      v += 200 * Math.exp(-((x - x1) ** 2 + ly) / 8) + 150 * Math.exp(-((x - x2) ** 2 + ly) / 8);
      f[y * w + x] = Math.round(v);
    }
    frames.push(f);
  }
  return { w, h, frames };
}
