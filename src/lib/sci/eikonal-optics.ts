// Ray optics in a medium with refractive index n(x, y): rays from the ray equation d/ds(n dr/ds) = grad n,
// wavefronts from the eikonal equation |grad S| = n (fast marching), optical path length and Fermat's principle.
// Plain maths, no DOM.

export type NFn = (x: number, y: number) => number;
export type Win = { xa: number; xb: number; ya: number; yb: number };
export type Outcome = 'left' | 'absorbed' | 'maxlen';
export type Ray = { pts: [number, number][]; outcome: Outcome; opl: number; length: number; invErr: number; angle: number };

const fin = (v: number) => Number.isFinite(v);
const sizeOf = (w: Win) => Math.max(w.xb - w.xa, w.yb - w.ya);
const inside = (w: Win, x: number, y: number) => x >= w.xa && x <= w.xb && y >= w.ya && y <= w.yb;

/** Trace one ray from (x0, y0) heading at `angle` (radians from +x). State is position r and optical momentum p = n dr/ds, so |p| = n all along (a check on the solver). */
export function trace(n: NFn, win: Win, x0: number, y0: number, angle: number, maxLen = 8 * sizeOf(win)): Ray {
  const size = sizeOf(win), hg = 1e-5 * size, dsMax = size / 500, dsMin = 1e-7 * size;
  const n0 = n(x0, y0);
  const pts: [number, number][] = [[x0, y0]];
  if (!fin(n0) || n0 <= 0) return { pts, outcome: 'absorbed', opl: 0, length: 0, invErr: 0, angle };
  let x = x0, y = y0, px = n0 * Math.cos(angle), py = n0 * Math.sin(angle), len = 0, opl = 0, invErr = 0, outcome: Outcome = 'maxlen';
  // central differences; near a pole or an edge of the allowed region the step shrinks so the sample points stay on the same side
  const grad = (X: number, Y: number): [number, number] => {
    const c = n(X, Y); let h = hg;
    for (let k = 0; k < 40; k++) {
      const a = n(X + h, Y), b = n(X - h, Y), d = n(X, Y + h), e = n(X, Y - h);
      if ([a, b, d, e].every((v) => fin(v) && v > 0.5 * c && v < 2 * c) || !(c > 0)) return [(a - b) / (2 * h), (d - e) / (2 * h)];
      h /= 2;
    }
    return [NaN, NaN];
  };
  const rhs = (s: number[]): number[] | null => { const nn = n(s[0], s[1]); if (!fin(nn) || nn <= 0) return null; const g = grad(s[0], s[1]); if (!fin(g[0]) || !fin(g[1])) return null; return [s[2] / nn, s[3] / nn, g[0], g[1]]; };
  for (let it = 0; it < 40000 && len < maxLen; it++) {
    const nn = n(x, y); if (!fin(nn) || nn <= 0 || nn > 1e5 * n0) { outcome = 'absorbed'; break; }
    const g = grad(x, y); const gm = Math.hypot(g[0], g[1]);
    let ds = Math.min(dsMax, gm > 0 ? 0.03 * nn / gm : dsMax); ds = Math.max(ds, dsMin);
    const s0 = [x, y, px, py]; const add = (a: number[], b: number[], k: number) => a.map((v, i) => v + k * b[i]);
    const k1 = rhs(s0); if (!k1) { outcome = 'absorbed'; break; }
    const k2 = rhs(add(s0, k1, ds / 2)), k3 = k2 && rhs(add(s0, k2, ds / 2)), k4 = k3 && rhs(add(s0, k3, ds));
    if (!k2 || !k3 || !k4) { outcome = 'absorbed'; break; }
    const nx = x + (ds / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]), ny = y + (ds / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]);
    px += (ds / 6) * (k1[2] + 2 * k2[2] + 2 * k3[2] + k4[2]); py += (ds / 6) * (k1[3] + 2 * k2[3] + 2 * k3[3] + k4[3]);
    const nn2 = n(nx, ny); if (!fin(nn2) || nn2 <= 0) { outcome = 'absorbed'; break; }
    const seg = Math.hypot(nx - x, ny - y); opl += 0.5 * (nn + nn2) * seg; len += seg;
    invErr = Math.max(invErr, Math.abs(Math.hypot(px, py) - nn2) / nn2);
    if (!inside(win, nx, ny)) {
      // clip to the window edge
      const t = Math.min(...[(win.xa - x) / (nx - x), (win.xb - x) / (nx - x), (win.ya - y) / (ny - y), (win.yb - y) / (ny - y)].filter((v) => v > 0 && v <= 1), 1);
      pts.push([x + t * (nx - x), y + t * (ny - y)]); opl -= (1 - t) * nn2 * seg; len -= (1 - t) * seg; outcome = 'left'; x = nx; y = ny; break;
    }
    x = nx; y = ny; pts.push([x, y]);
  }
  return { pts, outcome, opl, length: len, invErr, angle };
}

/** Optical path length of a polyline: integral of n ds, by Simpson's rule on each piece. */
export function pathOPL(n: NFn, pts: [number, number][]): number {
  let s = 0;
  for (let i = 1; i < pts.length; i++) {
    const [ax, ay] = pts[i - 1], [bx, by] = pts[i]; const L = Math.hypot(bx - ax, by - ay); if (L === 0) continue;
    const m = 4; let acc = 0; for (let k = 0; k <= m; k++) { const t = k / m; const v = n(ax + t * (bx - ax), ay + t * (by - ay)); if (!fin(v)) return NaN; acc += (k === 0 || k === m ? 1 : k % 2 ? 4 : 2) * v; }
    s += (L * acc) / (3 * m);
  }
  return s;
}

/** Uniform Catmull-Rom curve through the points (the first and last are kept), sampled per piece. */
export function smoothPath(p: [number, number][], per = 40): [number, number][] {
  const q = [p[0], ...p, p[p.length - 1]]; const out: [number, number][] = [];
  for (let i = 1; i < q.length - 2; i++) for (let k = 0; k < per; k++) {
    const t = k / per, t2 = t * t, t3 = t2 * t; const a = q[i - 1], b = q[i], c = q[i + 1], d = q[i + 2];
    const f = (j: 0 | 1) => 0.5 * (2 * b[j] + (-a[j] + c[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (-a[j] + 3 * b[j] - 3 * c[j] + d[j]) * t3);
    out.push([f(0), f(1)]);
  }
  out.push(p[p.length - 1]); return out;
}

/** Distance from point B to the polyline, with the arc position of the closest point (index of the segment and the point). */
export function closestApproach(pts: [number, number][], bx: number, by: number): { d: number; i: number; x: number; y: number } {
  let best = { d: Infinity, i: 0, x: pts[0][0], y: pts[0][1] };
  for (let i = 1; i < pts.length; i++) {
    const [ax, ay] = pts[i - 1], [cx, cy] = pts[i]; const dx = cx - ax, dy = cy - ay; const L2 = dx * dx + dy * dy; let t = L2 > 0 ? ((bx - ax) * dx + (by - ay) * dy) / L2 : 0; t = Math.max(0, Math.min(1, t));
    const x = ax + t * dx, y = ay + t * dy, d = Math.hypot(bx - x, by - y); if (d < best.d) best = { d, i, x, y };
  }
  return best;
}

export type Found = { angle: number; pts: [number, number][]; opl: number; miss: number };
/** Rays from A that pass through B (Fermat paths), by scanning launch angles and refining each local minimum of the miss distance. */
export function findRays(n: NFn, win: Win, A: [number, number], B: [number, number], scan = 120): Found[] {
  const size = sizeOf(win); const lim = 6 * size;
  const miss = (th: number) => { const r = trace(n, win, A[0], A[1], th, lim); const c = closestApproach(r.pts, B[0], B[1]); return { d: c.d, r, c }; };
  const ths = Array.from({ length: scan }, (_, k) => (2 * Math.PI * k) / scan); const ds = ths.map((t) => miss(t).d);
  const out: Found[] = [];
  for (let k = 0; k < scan; k++) {
    const dp = ds[(k + scan - 1) % scan], dn = ds[(k + 1) % scan]; if (!(ds[k] <= dp && ds[k] <= dn)) continue;
    let lo = ths[k] - (2 * Math.PI) / scan, hi = ths[k] + (2 * Math.PI) / scan; const gr = (Math.sqrt(5) - 1) / 2;
    let c = hi - gr * (hi - lo), d = lo + gr * (hi - lo), fc = miss(c).d, fd = miss(d).d;
    for (let it = 0; it < 60 && hi - lo > 1e-12; it++) { if (fc < fd) { hi = d; d = c; fd = fc; c = hi - gr * (hi - lo); fc = miss(c).d; } else { lo = c; c = d; fc = fd; d = lo + gr * (hi - lo); fd = miss(d).d; } }
    const th = (lo + hi) / 2; const m = miss(th); if (m.d > 2e-3 * size) continue;
    const pts = m.r.pts.slice(0, m.c.i); pts.push([m.c.x, m.c.y]); const opl = pathOPL(n, pts);
    if (out.some((o) => Math.abs(((o.angle - th + Math.PI * 3) % (2 * Math.PI)) - Math.PI) < 1e-6 || Math.abs(o.opl - opl) < 1e-9 && Math.abs(o.angle - th) < 1e-4)) continue;
    out.push({ angle: th, pts, opl, miss: m.d });
  }
  return out.sort((a, b) => a.opl - b.opl);
}

// ---------- caustics: where neighbouring rays cross ----------
export function crossings(rays: Ray[]): [number, number][] {
  const out: [number, number][] = [];
  const thin = (r: Ray) => { const k = Math.max(1, Math.floor(r.pts.length / 300)); return r.pts.filter((_, i) => i % k === 0 || i === r.pts.length - 1); };
  const L = rays.map(thin);
  for (let r = 0; r + 1 < L.length; r++) {
    const a = L[r], b = L[r + 1]; let found = 0;
    for (let i = 1; i < a.length && found < 2; i++) for (let j = 1; j < b.length; j++) {
      const p = segX(a[i - 1], a[i], b[j - 1], b[j]); if (p) { out.push(p); found++; break; }
    }
  }
  return out;
}
function segX(p: [number, number], q: [number, number], r: [number, number], s: [number, number]): [number, number] | null {
  const d1x = q[0] - p[0], d1y = q[1] - p[1], d2x = s[0] - r[0], d2y = s[1] - r[1]; const den = d1x * d2y - d1y * d2x; if (Math.abs(den) < 1e-18) return null;
  const t = ((r[0] - p[0]) * d2y - (r[1] - p[1]) * d2x) / den, u = ((r[0] - p[0]) * d1y - (r[1] - p[1]) * d1x) / den;
  if (t > 1e-6 && t < 1 && u > 1e-6 && u < 1) return [p[0] + t * d1x, p[1] + t * d1y]; return null;
}

// ---------- the eikonal equation: fast marching ----------
export type Eik = { N: number; M: number; h: number; hy: number; T: Float64Array; blocked: Uint8Array; win: Win };
/** First-order fast marching for |grad T| = n from point (or line) sources. T is the optical path length from the nearest source. Blocked nodes (n undefined or not positive) stay at Infinity. */
export function fastMarch(n: NFn, win: Win, N: number, sources: [number, number][]): Eik {
  const M = N; const h = (win.xb - win.xa) / (N - 1), hy = (win.yb - win.ya) / (M - 1);
  const T = new Float64Array(N * M).fill(Infinity), nn = new Float64Array(N * M), blocked = new Uint8Array(N * M), state = new Uint8Array(N * M); // 0 far, 1 trial, 2 known
  for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const v = n(win.xa + i * h, win.ya + j * hy); nn[j * N + i] = v; if (!fin(v) || v <= 0 || v > 1e6) { blocked[j * N + i] = 1; state[j * N + i] = 2; } }
  // binary heap of [T, index]
  const hp: [number, number][] = [];
  const push = (t: number, k: number) => { hp.push([t, k]); let c = hp.length - 1; while (c > 0) { const p = (c - 1) >> 1; if (hp[p][0] <= hp[c][0]) break; [hp[p], hp[c]] = [hp[c], hp[p]]; c = p; } };
  const pop = () => { const top = hp[0]; const last = hp.pop()!; if (hp.length) { hp[0] = last; let c = 0; for (;;) { const l = 2 * c + 1, r = l + 1; let m = c; if (l < hp.length && hp[l][0] < hp[m][0]) m = l; if (r < hp.length && hp[r][0] < hp[m][0]) m = r; if (m === c) break; [hp[m], hp[c]] = [hp[c], hp[m]]; c = m; } } return top; };
  for (const [sx, sy] of sources) {
    const ci = Math.round((sx - win.xa) / h), cj = Math.round((sy - win.ya) / hy);
    for (let dj = -2; dj <= 2; dj++) for (let di = -2; di <= 2; di++) {
      const i = ci + di, j = cj + dj; if (i < 0 || j < 0 || i >= N || j >= M || blocked[j * N + i]) continue;
      const d = Math.hypot(win.xa + i * h - sx, win.ya + j * hy - sy); const v = 0.5 * (nn[j * N + i] + (fin(n(sx, sy)) ? n(sx, sy) : nn[j * N + i])) * d;
      const k = j * N + i; if (v < T[k]) { T[k] = v; if (state[k] !== 1) state[k] = 1; push(v, k); }
    }
  }
  const upd = (i: number, j: number) => {
    const k = j * N + i; if (state[k] === 2) return; const sp = nn[k];
    const tx = Math.min(i > 0 && state[k - 1] === 2 && !blocked[k - 1] ? T[k - 1] : Infinity, i < N - 1 && state[k + 1] === 2 && !blocked[k + 1] ? T[k + 1] : Infinity);
    const ty = Math.min(j > 0 && state[k - N] === 2 && !blocked[k - N] ? T[k - N] : Infinity, j < M - 1 && state[k + N] === 2 && !blocked[k + N] ? T[k + N] : Infinity);
    let t = Infinity; const ax = sp * h, ay = sp * hy;
    if (tx < Infinity && ty < Infinity) {
      // (T-tx)^2/h^2 + (T-ty)^2/hy^2 = n^2
      const A = 1 / (h * h) + 1 / (hy * hy), B = -2 * (tx / (h * h) + ty / (hy * hy)), C = (tx * tx) / (h * h) + (ty * ty) / (hy * hy) - sp * sp; const disc = B * B - 4 * A * C;
      if (disc >= 0) { const r = (-B + Math.sqrt(disc)) / (2 * A); if (r > Math.max(tx, ty)) t = r; }
      if (!(t < Infinity)) t = Math.min(tx + ax, ty + ay);
    } else if (tx < Infinity) t = tx + ax; else if (ty < Infinity) t = ty + ay;
    if (t < T[k]) { T[k] = t; if (state[k] !== 1) state[k] = 1; push(t, k); }
  };
  while (hp.length) {
    const [t, k] = pop(); if (state[k] === 2 || t > T[k]) continue; state[k] = 2;
    const i = k % N, j = (k - i) / N;
    if (i > 0) upd(i - 1, j); if (i < N - 1) upd(i + 1, j); if (j > 0) upd(i, j - 1); if (j < M - 1) upd(i, j + 1);
  }
  for (let k = 0; k < N * M; k++) if (blocked[k]) T[k] = Infinity;
  return { N, M, h, hy, T, blocked, win };
}
/** Value of T at a point (bilinear). */
export function sampleT(e: Eik, x: number, y: number): number {
  const fx = (x - e.win.xa) / e.h, fy = (y - e.win.ya) / e.hy; const i = Math.max(0, Math.min(e.N - 2, Math.floor(fx))), j = Math.max(0, Math.min(e.M - 2, Math.floor(fy))); const u = fx - i, v = fy - j; const k = j * e.N + i;
  return (1 - u) * (1 - v) * e.T[k] + u * (1 - v) * e.T[k + 1] + (1 - u) * v * e.T[k + e.N] + u * v * e.T[k + e.N + 1];
}
/** Mean of | |grad T| / n - 1 | over the nodes at least `skip` cells from every source: how well the marching solution satisfies the eikonal equation. */
export function eikonalResidual(e: Eik, n: NFn, src: [number, number][], skip = 6): number {
  let s = 0, c = 0;
  for (let j = 1; j < e.M - 1; j++) for (let i = 1; i < e.N - 1; i++) {
    const k = j * e.N + i; const x = e.win.xa + i * e.h, y = e.win.ya + j * e.hy; if (src.some(([a, b]) => Math.hypot(x - a, y - b) < skip * e.h)) continue;
    const t = [e.T[k - 1], e.T[k + 1], e.T[k - e.N], e.T[k + e.N], e.T[k]]; if (!t.every(fin)) continue; const nv = n(x, y); if (!fin(nv)) continue;
    const gx = (t[1] - t[0]) / (2 * e.h), gy = (t[3] - t[2]) / (2 * e.hy); s += Math.abs(Math.hypot(gx, gy) / nv - 1); c++;
  }
  return c ? s / c : NaN;
}
