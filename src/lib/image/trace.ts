// Image to SVG: turn pixels into filled vector shapes. Plain TypeScript, no DOM.
// Steps: (1) sort pixels into 2 tones (threshold) or N colours (median cut), (2) follow the exact pixel edges of each colour
// into closed loops, (3) drop specks, optionally round the staircase edges and simplify (Douglas-Peucker), (4) write SVG paths.

export interface TraceOpts {
  mode: 'threshold' | 'colours';
  /** 0 to 255: pixels darker than this become ink (threshold mode). */
  threshold: number;
  /** 2 to 16 (colours mode). */
  colours: number;
  /** 0 = exact pixel corners, 1 to 3 = rounder, smoother curves with fewer points. */
  smooth: number;
  /** Loops smaller than this many pixels are dropped. */
  speckle: number;
  /** Swap ink and paper (threshold mode). */
  invert: boolean;
  /** Ink colour in threshold mode. */
  ink: string;
  /** Threshold mode: paint a white background instead of leaving it transparent. */
  whiteBg: boolean;
}
export const DEFAULTS: TraceOpts = { mode: 'threshold', threshold: 128, colours: 6, smooth: 1, speckle: 4, invert: false, ink: '#000000', whiteBg: false };
export interface TraceResult { svg: string; shapes: number; points: number; palette: string[]; w: number; h: number }

const hex = (r: number, g: number, b: number) => '#' + [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
const lum = (r: number, g: number, b: number) => 0.299 * r + 0.587 * g + 0.114 * b;

/** Median-cut palette from opaque pixels, working on the distinct colours weighted by how often they occur. Returns RGB triples. */
export function medianCut(px: Uint8ClampedArray | Uint8Array, k: number): number[][] {
  const m = new Map<number, number[]>(), step = Math.max(1, Math.floor(px.length / 4 / 40000));
  for (let i = 0; i < px.length; i += 4 * step) if (px[i + 3] >= 128) { const key = (px[i] << 16) | (px[i + 1] << 8) | px[i + 2], e = m.get(key); if (e) e[3]++; else m.set(key, [px[i], px[i + 1], px[i + 2], 1]); }
  if (!m.size) return [];
  const boxes: number[][][] = [[...m.values()]], total = (b: number[][]) => b.reduce((s, p) => s + p[3], 0);
  while (boxes.length < k) {
    let bi = -1, best = 0, ch = 0;
    boxes.forEach((b, i) => { if (b.length < 2) return; for (let c = 0; c < 3; c++) { let lo = 255, hi = 0; for (const p of b) { if (p[c] < lo) lo = p[c]; if (p[c] > hi) hi = p[c]; } const score = (hi - lo) * Math.sqrt(total(b)); if (score > best) { best = score; bi = i; ch = c; } } });
    if (bi < 0) break;
    const b = boxes[bi].sort((p, q) => p[ch] - q[ch]), half = total(b) / 2; let acc = 0, cut = 1;
    for (let i = 0; i < b.length - 1; i++) { acc += b[i][3]; cut = i + 1; if (acc >= half) break; }
    boxes.splice(bi, 1, b.slice(0, cut), b.slice(cut));
  }
  return boxes.map((b) => { const t = total(b); return [0, 1, 2].map((c) => Math.round(b.reduce((s, p) => s + p[c] * p[3], 0) / t)); });
}

/** Label every pixel: palette index, or -1 for transparent / paper. */
export function label(px: Uint8ClampedArray | Uint8Array, w: number, h: number, o: TraceOpts): { lab: Int16Array; palette: number[][]; hasAlpha: boolean } {
  const lab = new Int16Array(w * h).fill(-1); let hasAlpha = false;
  if (o.mode === 'threshold') {
    const ink = o.ink.replace('#', ''), c = [0, 2, 4].map((i) => parseInt(ink.slice(i, i + 2), 16) || 0);
    for (let i = 0; i < w * h; i++) { const a = px[i * 4 + 3]; if (a < 128) { hasAlpha = true; continue; } const dark = lum(px[i * 4], px[i * 4 + 1], px[i * 4 + 2]) < o.threshold; if (dark !== o.invert) lab[i] = 0; }
    return { lab, palette: [c], hasAlpha };
  }
  const palette = medianCut(px, Math.max(2, Math.min(16, Math.round(o.colours))));
  for (let i = 0; i < w * h; i++) {
    if (px[i * 4 + 3] < 128) { hasAlpha = true; continue; }
    let bi = 0, bd = 1e9; for (let p = 0; p < palette.length; p++) { const dr = px[i * 4] - palette[p][0], dg = px[i * 4 + 1] - palette[p][1], db = px[i * 4 + 2] - palette[p][2], d = dr * dr + dg * dg + db * db; if (d < bd) { bd = d; bi = p; } }
    lab[i] = bi;
  }
  return { lab, palette, hasAlpha };
}

type Pt = [number, number];
/** Closed loops (corner points only) around the pixels labelled `c`. Outer loops and holes both come back. */
export function loops(lab: Int16Array, w: number, h: number, c: number): Pt[][] {
  const W = w + 1, out1 = new Int32Array(W * (h + 1)).fill(-1), out2 = new Int32Array(W * (h + 1)).fill(-1);
  const add = (a: number, b: number) => { if (out1[a] < 0) out1[a] = b; else out2[a] = b; };
  const on = (x: number, y: number) => x >= 0 && y >= 0 && x < w && y < h && lab[y * w + x] === c;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (lab[y * w + x] !== c) continue;
    if (!on(x, y - 1)) add(y * W + x, y * W + x + 1);
    if (!on(x + 1, y)) add(y * W + x + 1, (y + 1) * W + x + 1);
    if (!on(x, y + 1)) add((y + 1) * W + x + 1, (y + 1) * W + x);
    if (!on(x - 1, y)) add((y + 1) * W + x, y * W + x);
  }
  const res: Pt[][] = [];
  for (let s = 0; s < out1.length; s++) {
    while (out1[s] >= 0 || out2[s] >= 0) {
      const pts: number[] = [s]; let cur = s, prev = -1;
      for (;;) {
        let nx: number;
        if (out1[cur] >= 0 && out2[cur] >= 0) {
          // At a pinch point take the right-hand turn so loops stay simple
          const dx = prev >= 0 ? (cur % W) - (prev % W) : 1, dy = prev >= 0 ? Math.floor(cur / W) - Math.floor(prev / W) : 0;
          const cross = (n: number) => dx * (Math.floor(n / W) - Math.floor(cur / W)) - dy * ((n % W) - (cur % W));
          nx = cross(out1[cur]) >= cross(out2[cur]) ? out1[cur] : out2[cur];
          if (nx === out1[cur]) out1[cur] = out2[cur]; out2[cur] = -1;
        } else { nx = out1[cur] >= 0 ? out1[cur] : out2[cur]; out1[cur] = -1; out2[cur] = -1; }
        prev = cur; cur = nx; if (cur === s) break; pts.push(cur);
      }
      // keep corners only
      const P = pts.map((k): Pt => [k % W, Math.floor(k / W)]), keep: Pt[] = [];
      for (let i = 0; i < P.length; i++) { const a = P[(i + P.length - 1) % P.length], b = P[i], n = P[(i + 1) % P.length]; if ((b[0] - a[0]) * (n[1] - b[1]) - (b[1] - a[1]) * (n[0] - b[0]) !== 0) keep.push(b); }
      if (keep.length >= 3) res.push(keep);
    }
  }
  return res;
}
export const area = (p: Pt[]) => { let s = 0; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; s += a[0] * b[1] - b[0] * a[1]; } return s / 2; };

/** Spread points along the loop about 1 px apart, then average each with its neighbours: the staircase turns into a smooth line. */
function round(p: Pt[], radius: number): Pt[] {
  const d: Pt[] = [];
  for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]))); for (let k = 0; k < n; k++) d.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); }
  const r = Math.max(1, Math.round(radius)), N = d.length; if (N < 2 * r + 2) return p;
  return d.map((_, i) => { let x = 0, y = 0; for (let j = -r; j <= r; j++) { const q = d[(i + j + N) % N]; x += q[0]; y += q[1]; } return [x / (2 * r + 1), y / (2 * r + 1)] as Pt; });
}
/** Douglas-Peucker on a closed loop (split at its two farthest points). */
export function simplify(p: Pt[], tol: number): Pt[] {
  if (p.length < 4 || tol <= 0) return p;
  const dist = (q: Pt, a: Pt, b: Pt) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy; if (!l) return Math.hypot(q[0] - a[0], q[1] - a[1]); return Math.abs(dy * q[0] - dx * q[1] + b[0] * a[1] - b[1] * a[0]) / Math.sqrt(l); };
  const rec = (a: number, b: number, keep: boolean[]) => { let mi = -1, md = tol; for (let i = a + 1; i < b; i++) { const d = dist(p[i], p[a], p[b]); if (d > md) { md = d; mi = i; } } if (mi >= 0) { keep[mi] = true; rec(a, mi, keep); rec(mi, b, keep); } };
  let far = 0, fd = 0; for (let i = 1; i < p.length; i++) { const d = Math.hypot(p[i][0] - p[0][0], p[i][1] - p[0][1]); if (d > fd) { fd = d; far = i; } }
  const keep = new Array(p.length).fill(false); keep[0] = keep[far] = true; rec(0, far, keep);
  const second = p.slice(far).concat([p[0]]), k2 = new Array(second.length).fill(false); k2[0] = k2[second.length - 1] = true;
  const q = second;
  const recB = (a: number, b: number) => { let mi = -1, md = tol; for (let i = a + 1; i < b; i++) { const d = dist(q[i], q[a], q[b]); if (d > md) { md = d; mi = i; } } if (mi >= 0) { k2[mi] = true; recB(a, mi); recB(mi, b); } };
  recB(0, q.length - 1);
  const out: Pt[] = []; p.forEach((pt, i) => { if (i < far && keep[i]) out.push(pt); else if (i === far) out.push(pt); });
  for (let i = 1; i < q.length - 1; i++) if (k2[i]) out.push(q[i]);
  return out.length >= 3 ? out : p;
}
const f = (n: number) => String(Math.round(n * 10) / 10);
/** SVG path data for one loop: straight lines, or smooth Catmull-Rom curves. */
export function pathData(p: Pt[], curves: boolean): string {
  if (!curves || p.length < 4) return 'M' + p.map((q) => f(q[0]) + ' ' + f(q[1])).join('L') + 'Z';
  const N = p.length; let d = `M${f(p[0][0])} ${f(p[0][1])}`;
  for (let i = 0; i < N; i++) {
    const p0 = p[(i + N - 1) % N], p1 = p[i], p2 = p[(i + 1) % N], p3 = p[(i + 2) % N];
    d += `C${f(p1[0] + (p2[0] - p0[0]) / 6)} ${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)} ${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])} ${f(p2[1])}`;
  }
  return d + 'Z';
}

export function trace(px: Uint8ClampedArray | Uint8Array, w: number, h: number, o: TraceOpts = DEFAULTS): TraceResult {
  const { lab, palette, hasAlpha } = label(px, w, h, o);
  const counts = new Array(palette.length).fill(0); for (let i = 0; i < lab.length; i++) if (lab[i] >= 0) counts[lab[i]]++;
  // In colours mode with no transparency the commonest colour becomes the background rectangle and is not traced.
  const bg = o.mode === 'colours' && !hasAlpha && palette.length ? counts.indexOf(Math.max(...counts)) : -1;
  const order = palette.map((_, i) => i).filter((i) => i !== bg && counts[i] > 0).sort((a, b) => counts[b] - counts[a]);
  let body = '', shapes = 0, points = 0;
  if (o.mode === 'threshold' && o.whiteBg) body += `<rect width="${w}" height="${h}" fill="#ffffff"/>`;
  if (bg >= 0) body += `<rect width="${w}" height="${h}" fill="${hex(palette[bg][0], palette[bg][1], palette[bg][2])}"/>`;
  const cols: string[] = bg >= 0 ? [hex(palette[bg][0], palette[bg][1], palette[bg][2])] : [];
  for (const c of order) {
    let d = '';
    for (const L of loops(lab, w, h, c)) {
      if (Math.abs(area(L)) < Math.max(0, o.speckle)) continue;
      let q = L; if (o.smooth > 0) q = simplify(round(L, o.smooth * 1.5), 0.35 * o.smooth + 0.2);
      d += pathData(q, o.smooth > 0); shapes++; points += q.length;
    }
    if (!d) continue; const col = hex(palette[c][0], palette[c][1], palette[c][2]); cols.push(col);
    body += `<path fill="${col}" fill-rule="evenodd" d="${d}"/>`;
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${body}</svg>`;
  return { svg, shapes, points, palette: cols, w, h };
}
