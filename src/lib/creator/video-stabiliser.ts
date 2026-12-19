// Motion maths for the Video stabiliser (#T2328). Frame to frame: pick textured blocks, find where each one moved
// (sum of absolute differences over a search window, refined to a fraction of a pixel), then fit one translation +
// rotation + scale (a similarity) to all the moves, throwing out outliers. The camera path is the running sum of
// those moves; it is smoothed with a moving average, and each frame is warped by the difference. The zoom needed to
// hide the empty edges is worked out per frame. Pure functions with no DOM (checked in Node, tests/creator-b9.mjs);
// the page runs them in a Web Worker (video-stabiliser.worker.ts).

export type Grey = { data: Uint8Array | Uint8ClampedArray; width: number; height: number };
/** Motion of the picture content from the previous frame to this one, in pixels of the analysed frame (about the centre). */
export type Motion = { tx: number; ty: number; rot: number; logScale: number; used: number };
export const NO_MOTION: Motion = { tx: 0, ty: 0, rot: 0, logScale: 0, used: 0 };

/** RGBA pixels to grey (Rec. 601). */
export function toGrey(rgba: Uint8ClampedArray | Uint8Array, width: number, height: number): Grey {
  const g = new Uint8Array(width * height);
  for (let i = 0, j = 0; i < g.length; i++, j += 4) g[i] = (rgba[j] * 77 + rgba[j + 1] * 150 + rgba[j + 2] * 29) >> 8;
  return { data: g, width, height };
}

type Pt = { x: number; y: number; dx: number; dy: number };

/** Block centres with the most texture (sum of |gradient| inside), on a grid, best `count` of them, kept `margin` away from the edge. */
export function pickBlocks(g: Grey, block = 16, step = 20, margin = 12, count = 80): { x: number; y: number }[] {
  const { data, width: w, height: h } = g, out: { x: number; y: number; e: number }[] = [], half = block >> 1;
  for (let cy = margin + half; cy < h - margin - half; cy += step) for (let cx = margin + half; cx < w - margin - half; cx += step) {
    let e = 0;
    for (let y = cy - half; y < cy + half; y += 2) for (let x = cx - half; x < cx + half; x += 2) { const i = y * w + x; e += Math.abs(data[i + 1] - data[i]) + Math.abs(data[i + w] - data[i]); }
    out.push({ x: cx, y: cy, e });
  }
  out.sort((a, b) => b.e - a.e);
  const best = out.slice(0, count);
  const floor = (best[0]?.e ?? 0) * 0.08;
  return best.filter((b) => b.e > floor && b.e > 40).map(({ x, y }) => ({ x, y }));
}

/** Where the block of `prev` centred at (cx, cy) went in `cur`, searching ±radius pixels. Returns null when the match is not clear. */
export function matchBlock(prev: Grey, cur: Grey, cx: number, cy: number, block = 16, radius = 10): { dx: number; dy: number } | null {
  const w = prev.width, h = prev.height, half = block >> 1, P = prev.data, C = cur.data, n = 2 * radius + 1;
  const sad = new Float64Array(n * n).fill(Infinity);
  let best = Infinity, bi = 0, sum = 0, cnt = 0;
  for (let oy = -radius; oy <= radius; oy++) for (let ox = -radius; ox <= radius; ox++) {
    if (cx - half + ox < 0 || cy - half + oy < 0 || cx + half + ox > w || cy + half + oy > h) continue;
    let s = 0;
    for (let y = cy - half; y < cy + half; y += 2) { const a = y * w, b = (y + oy) * w + ox; for (let x = cx - half; x < cx + half; x += 2) s += Math.abs(P[a + x] - C[b + x]); }
    const k = (oy + radius) * n + ox + radius; sad[k] = s; sum += s; cnt++;
    if (s < best) { best = s; bi = k; }
  }
  if (!cnt) return null;
  const mean = sum / cnt;
  if (!(best < mean * 0.6)) return null; // a flat or repeating area: no clear winner
  const bx = (bi % n), by = Math.floor(bi / n);
  // Sub-pixel: a parabola through the minimum and its two neighbours along each axis.
  const sub = (m: number, a: number, b: number) => { const d = a - 2 * m + b; return d > 1e-9 && isFinite(a) && isFinite(b) ? Math.max(-0.5, Math.min(0.5, (a - b) / (2 * d))) : 0; };
  const fx = bx > 0 && bx < n - 1 ? sub(best, sad[by * n + bx - 1], sad[by * n + bx + 1]) : 0;
  const fy = by > 0 && by < n - 1 ? sub(best, sad[(by - 1) * n + bx], sad[(by + 1) * n + bx]) : 0;
  return { dx: bx - radius + fx, dy: by - radius + fy };
}

/** Fit q = [a -b; b a] p + t to point moves (p centred on the frame), dropping outliers by residual. */
export function fitSimilarity(pts: Pt[], w: number, h: number): Motion {
  let use = pts.map((p) => ({ px: p.x - w / 2, py: p.y - h / 2, qx: p.x + p.dx - w / 2, qy: p.y + p.dy - h / 2 }));
  let a = 1, b = 0, tx = 0, ty = 0;
  // First drop the moves far from the typical one (median shift), so a few wild blocks cannot pull the fit.
  if (use.length >= 6) {
    const med = (v: number[]) => v.slice().sort((x, y) => x - y)[v.length >> 1];
    const mx = med(pts.map((p) => p.dx)), my = med(pts.map((p) => p.dy));
    const r0 = pts.map((p) => Math.hypot(p.dx - mx, p.dy - my)), cut0 = Math.max(1.5, 3 * med(r0));
    const kept = use.filter((_, i) => r0[i] <= cut0);
    if (kept.length >= 4) use = kept;
  }
  for (let it = 0; it < 4 && use.length >= 4; it++) {
    const n = use.length;
    let mpx = 0, mpy = 0, mqx = 0, mqy = 0;
    for (const u of use) { mpx += u.px; mpy += u.py; mqx += u.qx; mqy += u.qy; }
    mpx /= n; mpy /= n; mqx /= n; mqy /= n;
    let dot = 0, cross = 0, nn = 0;
    for (const u of use) { const x = u.px - mpx, y = u.py - mpy, X = u.qx - mqx, Y = u.qy - mqy; dot += x * X + y * Y; cross += x * Y - y * X; nn += x * x + y * y; }
    if (nn < 1e-6) break;
    a = dot / nn; b = cross / nn; tx = mqx - (a * mpx - b * mpy); ty = mqy - (b * mpx + a * mpy);
    const res = use.map((u) => Math.hypot(a * u.px - b * u.py + tx - u.qx, b * u.px + a * u.py + ty - u.qy));
    const sorted = res.slice().sort((x, y) => x - y), med = sorted[sorted.length >> 1], cut = Math.max(0.6, 2.5 * med);
    const keep = use.filter((_, i) => res[i] <= cut);
    if (keep.length === use.length || keep.length < 4) break;
    use = keep;
  }
  return { tx, ty, rot: Math.atan2(b, a), logScale: Math.log(Math.max(1e-6, Math.hypot(a, b))), used: use.length };
}

/** Motion from `prev` to `cur`. Returns NO_MOTION when too few blocks could be followed. */
export function estimateMotion(prev: Grey, cur: Grey, radius = 10): Motion {
  const blocks = pickBlocks(prev, 16, 16, radius + 2, 80), pts: Pt[] = [];
  for (const b of blocks) { const m = matchBlock(prev, cur, b.x, b.y, 16, radius); if (m) pts.push({ x: b.x, y: b.y, dx: m.dx, dy: m.dy }); }
  if (pts.length < 6) return { ...NO_MOTION };
  return fitSimilarity(pts, prev.width, prev.height);
}

export type Path = { x: number[]; y: number[]; a: number[]; s: number[] };
/** Running sum of the frame-to-frame motions: where the content has drifted to, frame by frame (frame 0 at zero). */
export function cumulative(ms: Motion[]): Path {
  const p: Path = { x: [0], y: [0], a: [0], s: [0] };
  for (let k = 1; k < ms.length; k++) { p.x.push(p.x[k - 1] + ms[k].tx); p.y.push(p.y[k - 1] + ms[k].ty); p.a.push(p.a[k - 1] + ms[k].rot); p.s.push(p.s[k - 1] + ms[k].logScale); }
  return p;
}

/** Moving average with a triangular weight over ±r frames (window shrinks at the ends). r = 0 returns the path itself. */
export function smooth(v: number[], r: number): number[] {
  r = Math.max(0, Math.round(r));
  if (r === 0) return v.slice();
  return v.map((_, i) => {
    let s = 0, ws = 0;
    for (let j = Math.max(0, i - r); j <= Math.min(v.length - 1, i + r); j++) { const wgt = r + 1 - Math.abs(j - i); s += v[j] * wgt; ws += wgt; }
    return s / ws;
  });
}

/** Smoothing radius in frames for a strength 0..1: up to about one second each side. */
export const radiusFor = (strength: number, fps: number) => Math.round(Math.max(0, Math.min(1, strength)) * fps * 1.0);

/** What to do to each frame: shift (fractions of width/height), rotate (radians) and scale so the content follows the smooth path. */
export type Fix = { tx: number; ty: number; rot: number; scale: number };
export function corrections(path: Path, strength: number, fps: number, w: number, h: number, fixRotation = true): Fix[] {
  const r = radiusFor(strength, fps), sx = smooth(path.x, r), sy = smooth(path.y, r), sa = smooth(path.a, r), ss = smooth(path.s, r);
  return path.x.map((_, k) => ({ tx: (sx[k] - path.x[k]) / w, ty: (sy[k] - path.y[k]) / h, rot: fixRotation ? sa[k] - path.a[k] : 0, scale: fixRotation ? Math.exp(ss[k] - path.s[k]) : 1 }));
}

/** The smallest zoom z ≥ 1 for which a frame shifted/rotated/scaled by `f` still covers the whole picture (aspect w:h). Capped at `max`. */
export function requiredZoom(f: Fix, aspect: number, max = 2.5): number {
  // Work in a picture of half-width aspect and half-height 1: tx is a share of the width, so tx * 2 * aspect in these units.
  const hw = aspect, hh = 1, tx = f.tx * 2 * hw, ty = f.ty * 2 * hh, c = Math.cos(-f.rot), s = Math.sin(-f.rot);
  const bx = (c * tx - s * ty) / f.scale, by = (s * tx + c * ty) / f.scale;
  let z = 1;
  for (const [cx, cy] of [[hw, hh], [-hw, hh], [hw, -hh], [-hw, -hh]]) {
    const ax = (c * cx - s * cy) / f.scale, ay = (s * cx + c * cy) / f.scale;
    for (const [a, B, half] of [[ax, bx, hw], [ay, by, hh]] as const) {
      const lim = a > 0 ? half + B : -half + B; // the corner's source coordinate is a/z - B and must stay within ±half
      if (Math.abs(a) < 1e-9) continue;
      if (lim * a <= 0) return max;
      z = Math.max(z, a / lim);
    }
  }
  return Math.min(max, z);
}

/** Zoom per frame: the largest need within ±r frames, then smoothed, so the crop changes gently instead of jumping. */
export function zoomPlan(fixes: Fix[], aspect: number, r: number, max = 2.5): number[] {
  const need = fixes.map((f) => requiredZoom(f, aspect, max)), w = Math.max(2, Math.round(r / 2));
  const held = need.map((_, i) => { let m = 1; for (let j = Math.max(0, i - w); j <= Math.min(need.length - 1, i + w); j++) m = Math.max(m, need[j]); return m; });
  return smooth(held, w).map((z, i) => Math.max(z, need[i] > z ? need[i] : z)).map((z) => Math.min(max, z));
}

/** Average frame-to-frame movement of the camera path in fractions of the picture width (shake size), before and after correcting. */
export function shakeSize(path: Path, fixes: Fix[], w: number): { before: number; after: number } {
  const n = path.x.length;
  if (n < 2) return { before: 0, after: 0 };
  let b = 0, a = 0;
  for (let k = 1; k < n; k++) {
    b += Math.hypot(path.x[k] - path.x[k - 1], path.y[k] - path.y[k - 1]);
    a += Math.hypot(path.x[k] + fixes[k].tx * w - path.x[k - 1] - fixes[k - 1].tx * w, path.y[k] + fixes[k].ty * w - path.y[k - 1] - fixes[k - 1].ty * w);
  }
  return { before: b / (n - 1) / w, after: a / (n - 1) / w };
}
