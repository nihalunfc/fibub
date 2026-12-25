// #T1371 Dynamical billiards: a point bounces off the wall of a table with the mirror law.
// Pure maths, no DOM. The Birkhoff map takes (s, p) = (distance round the wall, sin of the angle to the normal) at one bounce
// to the same pair at the next bounce. It preserves area in the (s, p) plane for every table.

export type Hit = { t: number; x: number; y: number; nx: number; ny: number; tx: number; ty: number; s: number; corner: boolean };
export type Frame = { x: number; y: number; tx: number; ty: number; nx: number; ny: number };
export interface Table {
  name: string;
  /** Total length of the wall. */
  P: number;
  /** Length of each closed piece of wall (a Sinai table has two: the box and the disc). */
  loops: number[];
  /** First wall point hit by the ray from (x,y) going (dx,dy); null if the ray never meets the wall. */
  hit(x: number, y: number, dx: number, dy: number): Hit | null;
  /** Point, tangent (counter-clockwise round the table) and inward normal at wall distance s. */
  at(s: number): Frame;
  bounds: [number, number, number, number];
  /** Polylines that draw the wall. */
  outline(n: number): [number, number][][];
  convex: boolean;
}

const EPS = 1e-9;
const TAU = 2 * Math.PI;
const wrapS = (s: number, P: number) => { const r = s % P; return r < 0 ? r + P : r; };

// ---------- tables made of straight pieces and circular arcs ----------
type Line = { k: 'line'; x0: number; y0: number; x1: number; y1: number; len: number; tx: number; ty: number; s0: number; loop: number };
type Arc = { k: 'arc'; cx: number; cy: number; R: number; a0: number; span: number; dir: 1 | -1; len: number; s0: number; loop: number };
type Piece = Line | Arc;

export function pathTable(name: string, spec: ({ line: [number, number, number, number] } | { arc: [number, number, number, number, number, 1 | -1] })[], loopEnds: number[], convex = true): Table {
  const pieces: Piece[] = []; let s = 0; let loop = 0;
  spec.forEach((p, i) => {
    if ('line' in p) {
      const [x0, y0, x1, y1] = p.line; const len = Math.hypot(x1 - x0, y1 - y0);
      pieces.push({ k: 'line', x0, y0, x1, y1, len, tx: (x1 - x0) / len, ty: (y1 - y0) / len, s0: s, loop }); s += len;
    } else {
      const [cx, cy, R, a0, span, dir] = p.arc; const len = R * span;
      pieces.push({ k: 'arc', cx, cy, R, a0, span, dir, len, s0: s, loop }); s += len;
    }
    if (loopEnds.includes(i)) loop++;
  });
  const P = s;
  const loopStart: number[] = [], loopLen: number[] = [];
  for (const pc of pieces) { if (loopStart[pc.loop] === undefined) { loopStart[pc.loop] = pc.s0; loopLen[pc.loop] = 0; } loopLen[pc.loop] += pc.len; }
  const frameIn = (pc: Piece, sigma: number): Frame => {
    if (pc.k === 'line') { const x = pc.x0 + pc.tx * sigma, y = pc.y0 + pc.ty * sigma; return { x, y, tx: pc.tx, ty: pc.ty, nx: -pc.ty, ny: pc.tx }; }
    const a = pc.a0 + pc.dir * sigma / pc.R; const tx = -pc.dir * Math.sin(a), ty = pc.dir * Math.cos(a);
    return { x: pc.cx + pc.R * Math.cos(a), y: pc.cy + pc.R * Math.sin(a), tx, ty, nx: -ty, ny: tx };
  };
  // Does the wall bend sharply where one piece meets the next? (a corner: the mirror law is undefined there)
  const corners: number[] = [];
  pieces.forEach((pc, i) => {
    const prev = pieces[i === 0 || pieces[i - 1].loop !== pc.loop ? lastOfLoop(pc.loop) : i - 1];
    const a = frameIn(prev, prev.len), b = frameIn(pc, 0);
    if (Math.abs(a.tx * b.ty - a.ty * b.tx) > 1e-6 || a.tx * b.tx + a.ty * b.ty < 0) corners.push(pc.s0);
  });
  function lastOfLoop(l: number) { let j = 0; pieces.forEach((q, i) => { if (q.loop === l) j = i; }); return j; }
  const isCorner = (sg: number) => {
    const pc = pieces.find((q) => sg >= q.s0 && sg <= q.s0 + q.len)!; const dl = loopLen[pc.loop], st = loopStart[pc.loop];
    return corners.some((c) => { const q = pieces.find((z) => z.s0 === c)!; if (q.loop !== pc.loop) return false; const d = Math.abs(sg - c); return Math.min(d, dl - d) < 1e-8 * Math.max(1, dl) && sg >= st - 1e-9; });
  };

  const xs: number[] = [], ys: number[] = [];
  const outline = (n: number) => {
    const out: [number, number][][] = [];
    for (let l = 0; l < loopLen.length; l++) {
      const pts: [number, number][] = [];
      for (const pc of pieces) if (pc.loop === l) {
        const m = pc.k === 'line' ? 1 : Math.max(8, Math.ceil(n * pc.len / P));
        for (let i = 0; i <= m; i++) { const f = frameIn(pc, pc.len * i / m); pts.push([f.x, f.y]); }
      }
      out.push(pts);
    }
    return out;
  };
  for (const l of outline(200)) for (const [x, y] of l) { xs.push(x); ys.push(y); }
  const bounds: [number, number, number, number] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];

  const T: Table = {
    name, P, loops: loopLen, bounds, convex, outline,
    at(sg) {
      const s2 = wrapS(sg, P); let lo = 0;
      for (let i = pieces.length - 1; i >= 0; i--) if (pieces[i].s0 <= s2) { lo = i; break; }
      return frameIn(pieces[lo], Math.min(pieces[lo].len, s2 - pieces[lo].s0));
    },
    hit(x, y, dx, dy) {
      let bt = Infinity, bi = -1, bs = 0;
      for (let i = 0; i < pieces.length; i++) {
        const pc = pieces[i];
        if (pc.k === 'line') {
          const det = dx * pc.ty - dy * pc.tx; if (Math.abs(det) < 1e-14) continue;
          const qx = pc.x0 - x, qy = pc.y0 - y;
          const t = (qx * pc.ty - qy * pc.tx) / det, u = (qx * dy - qy * dx) / det;
          if (t > EPS && t < bt && u >= -1e-12 && u <= pc.len + 1e-12) { bt = t; bi = i; bs = pc.s0 + Math.min(pc.len, Math.max(0, u)); }
        } else {
          const px = x - pc.cx, py = y - pc.cy; const b = dx * px + dy * py, c = px * px + py * py - pc.R * pc.R;
          const disc = b * b - c; if (disc < 0) continue; const r = Math.sqrt(disc);
          for (const t of [-b - r, -b + r]) {
            if (!(t > EPS && t < bt)) continue;
            const ang = Math.atan2(py + t * dy, px + t * dx);
            let rel = pc.dir * (ang - pc.a0); rel = ((rel % TAU) + TAU) % TAU;
            if (rel <= pc.span + 1e-12 || (pc.span >= TAU - 1e-12)) { bt = t; bi = i; bs = pc.s0 + Math.min(pc.len, rel * pc.R); }
          }
        }
      }
      if (bi < 0) return null;
      const pc = pieces[bi]; const f = frameIn(pc, bs - pc.s0);
      return { t: bt, x: f.x, y: f.y, nx: f.nx, ny: f.ny, tx: f.tx, ty: f.ty, s: bs, corner: isCorner(bs) };
    },
  };
  return T;
}

export const circleTable = (R = 1) => pathTable('Circle', [{ arc: [0, 0, R, 0, TAU, 1] }], [0]);
export const rectangleTable = (a = 1.5, b = 1) => pathTable('Rectangle', [{ line: [-a, -b, a, -b] }, { line: [a, -b, a, b] }, { line: [a, b, -a, b] }, { line: [-a, b, -a, -b] }], [3], true);
/** Two half-discs of radius R joined by straight walls of length 2l. l = 0 is a circle. Chaotic for every l > 0 (Bunimovich 1974). */
export function stadiumTable(l = 1, R = 1): Table {
  if (l <= 1e-12) return circleTable(R);
  return pathTable('Stadium', [{ line: [-l, -R, l, -R] }, { arc: [l, 0, R, -Math.PI / 2, Math.PI, 1] }, { line: [l, R, -l, R] }, { arc: [-l, 0, R, Math.PI / 2, Math.PI, 1] }], [3]);
}
/** A square box [-1,1]^2 with a round post of radius r in the middle (Sinai 1970): a dispersing, chaotic table. */
export function sinaiTable(r = 0.35, half = 1): Table {
  return pathTable('Sinai', [{ line: [-half, -half, half, -half] }, { line: [half, -half, half, half] }, { line: [half, half, -half, half] }, { line: [-half, half, -half, -half] }, { arc: [0, 0, r, 0, TAU, -1] }], [3, 4], false);
}

// ---------- closed curves given by a parameter (ellipse, polar shape) ----------
type Curve = { pt(th: number): [number, number]; d(th: number): [number, number] };
function curveTable(name: string, c: Curve, hitFn: (T: any, x: number, y: number, dx: number, dy: number) => { t: number; th: number } | null, convex: boolean, M = 4096): Table {
  const S = new Float64Array(M + 1);
  const speed = (th: number) => { const d = c.d(th); return Math.hypot(d[0], d[1]); };
  for (let k = 0; k < M; k++) S[k + 1] = S[k] + 0.5 * (speed(TAU * k / M) + speed(TAU * (k + 1) / M)) * TAU / M;
  const P = S[M];
  const sOf = (th: number) => { const u = ((th % TAU) + TAU) % TAU / TAU * M; const k = Math.min(M - 1, Math.floor(u)); return S[k] + (S[k + 1] - S[k]) * (u - k); };
  const thOf = (s: number) => {
    const s2 = wrapS(s, P); let lo = 0, hi = M; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (S[m] <= s2) lo = m; else hi = m; }
    let th = TAU * (lo + (s2 - S[lo]) / (S[lo + 1] - S[lo])) / M;
    for (let i = 0; i < 2; i++) { const e = sOf(th) - s2; th -= e / speed(th); } // polish; sOf is piecewise linear so this only nudges
    return th;
  };
  const frame = (th: number): Frame => { const [x, y] = c.pt(th); const [dx, dy] = c.d(th); const L = Math.hypot(dx, dy); const tx = dx / L, ty = dy / L; return { x, y, tx, ty, nx: -ty, ny: tx }; };
  let xmin = Infinity, xmax = -Infinity, ymin = Infinity, ymax = -Infinity;
  for (let k = 0; k < 720; k++) { const [x, y] = c.pt(TAU * k / 720); xmin = Math.min(xmin, x); xmax = Math.max(xmax, x); ymin = Math.min(ymin, y); ymax = Math.max(ymax, y); }
  const T: any = {
    name, P, loops: [P], convex, bounds: [xmin, xmax, ymin, ymax],
    outline: (n: number) => { const pts: [number, number][] = []; for (let k = 0; k <= n; k++) pts.push(c.pt(TAU * k / n)); return [pts]; },
    at: (s: number) => frame(thOf(s)),
    hit(x: number, y: number, dx: number, dy: number) {
      const h = hitFn(T, x, y, dx, dy); if (!h) return null;
      const f = frame(h.th); return { t: h.t, x: f.x, y: f.y, nx: f.nx, ny: f.ny, tx: f.tx, ty: f.ty, s: sOf(h.th), corner: false };
    },
  };
  return T as Table;
}

/** Ellipse x^2/a^2 + y^2/b^2 = 1: integrable. Every orbit has a caustic (a confocal ellipse or hyperbola). */
export function ellipseTable(a = 1.6, b = 1): Table {
  const c: Curve = { pt: (t) => [a * Math.cos(t), b * Math.sin(t)], d: (t) => [-a * Math.sin(t), b * Math.cos(t)] };
  return curveTable('Ellipse', c, (_T, x, y, dx, dy) => {
    const px = x / a, py = y / b, ex = dx / a, ey = dy / b;
    const A = ex * ex + ey * ey, B = px * ex + py * ey, C = px * px + py * py - 1;
    const disc = B * B - A * C; if (disc < 0) return null; const r = Math.sqrt(disc);
    for (const t of [(-B - r) / A, (-B + r) / A]) if (t > EPS) return { t, th: Math.atan2(py + t * ey, px + t * ex) };
    return null;
  }, true);
}

/** A table whose wall is r = f(theta), seen from the origin (star-shaped). Checked for positive r; reflection by marching the ray. */
export function polarTable(f: (th: number) => number): Table {
  const c: Curve = {
    pt: (t) => { const r = f(t); return [r * Math.cos(t), r * Math.sin(t)]; },
    d: (t) => { const h = 1e-5; const r = f(t), dr = (f(t + h) - f(t - h)) / (2 * h); return [dr * Math.cos(t) - r * Math.sin(t), dr * Math.sin(t) + r * Math.cos(t)]; },
  };
  let rmax = 0, rmin = Infinity;
  for (let k = 0; k < 2000; k++) { const r = f(TAU * k / 2000); if (!(r > 0) || !Number.isFinite(r)) throw new Error('r must stay positive and finite for every angle'); rmax = Math.max(rmax, r); rmin = Math.min(rmin, r); }
  // convex if the wall always turns left
  let convex = true; for (let k = 0; k < 720; k++) { const t = TAU * k / 720, h = 1e-4; const d1 = c.d(t - h), d2 = c.d(t + h); if (d1[0] * d2[1] - d1[1] * d2[0] < -1e-9) { convex = false; break; } }
  return curveTable('Typed shape', c, (_T, x, y, dx, dy) => {
    const g = (l: number) => { const px = x + l * dx, py = y + l * dy; return Math.hypot(px, py) - f(Math.atan2(py, px)); };
    const step = 2 * rmax / 400; let l0 = EPS, g0 = g(l0);
    for (let l = step; l < 6 * rmax; l += step) {
      const g1 = g(l);
      if (g0 < 0 && g1 >= 0) { let a = l - step < EPS ? EPS : l - step, b = l; for (let i = 0; i < 60; i++) { const m = 0.5 * (a + b); if (g(m) < 0) a = m; else b = m; } const t = 0.5 * (a + b); return { t, th: Math.atan2(y + t * dy, x + t * dx) }; }
      l0 = l; g0 = g1;
    }
    return null;
  }, convex);
}

// ---------- the Birkhoff map ----------
export type Step = { s: number; p: number; x: number; y: number; len: number; corner: boolean };
/** One bounce: from (s, p) on the wall to the next wall point. null if the ball never hits the wall again. */
export function birkhoff(T: Table, s: number, p: number): Step | null {
  const f = T.at(s); const q = Math.max(-1, Math.min(1, p)); const co = Math.sqrt(1 - q * q);
  const dx = co * f.nx + q * f.tx, dy = co * f.ny + q * f.ty;
  const h = T.hit(f.x, f.y, dx, dy); if (!h) return null;
  const dn = dx * h.nx + dy * h.ny; const ox = dx - 2 * dn * h.nx, oy = dy - 2 * dn * h.ny;
  return { s: h.s, p: ox * h.tx + oy * h.ty, x: h.x, y: h.y, len: h.t, corner: h.corner };
}
export type Orbit = { s: Float64Array; p: Float64Array; x: Float64Array; y: Float64Array; n: number; ended: '' | 'escaped' | 'corner' };
export function runOrbit(T: Table, s0: number, p0: number, n: number): Orbit {
  const s = new Float64Array(n + 1), p = new Float64Array(n + 1), x = new Float64Array(n + 1), y = new Float64Array(n + 1);
  const f0 = T.at(s0); s[0] = wrapS(s0, T.P); p[0] = p0; x[0] = f0.x; y[0] = f0.y;
  let k = 0, ended: Orbit['ended'] = '';
  for (; k < n; k++) {
    const st = birkhoff(T, s[k], p[k]);
    if (!st) { ended = 'escaped'; break; }
    if (st.corner) { ended = 'corner'; s[k + 1] = st.s; p[k + 1] = st.p; x[k + 1] = st.x; y[k + 1] = st.y; k++; break; }
    s[k + 1] = st.s; p[k + 1] = st.p; x[k + 1] = st.x; y[k + 1] = st.y;
  }
  return { s: s.subarray(0, k + 1), p: p.subarray(0, k + 1), x: x.subarray(0, k + 1), y: y.subarray(0, k + 1), n: k, ended };
}

/** Distance between two wall positions in the same loop of wall (going round the short way); a different loop counts as far apart. */
function sdiff(T: Table, a: number, b: number): number {
  let acc = 0, la = -1, lb = -1; const A = wrapS(a, T.P), B = wrapS(b, T.P);
  for (let i = 0; i < T.loops.length; i++) { if (A >= acc && A < acc + T.loops[i]) la = i; if (B >= acc && B < acc + T.loops[i]) lb = i; acc += T.loops[i]; }
  if (la !== lb) return T.P;
  const L = T.loops[la]; let d = (B - A) % L; if (d > L / 2) d -= L; if (d < -L / 2) d += L; return d;
}

/** Largest Lyapunov exponent per bounce (Benettin): follow two orbits d0 apart, measure how far they are apart after each bounce, put the second one back at distance d0. */
export function lyapunov(T: Table, s0: number, p0: number, n: number, d0 = 1e-9): number {
  let sa = s0, pa = p0, sb = s0 + d0 * T.P * 0.5, pb = p0 + d0 * 0.5 ** 0.5; let sum = 0, used = 0; const D = Math.hypot(sdiff(T, sa, sb) / T.P, pb - pa);
  for (let i = 0; i < n; i++) {
    const A = birkhoff(T, sa, pa), B = birkhoff(T, sb, pb); if (!A || !B || A.corner || B.corner) break;
    sa = A.s; pa = A.p; sb = B.s; pb = B.p;
    const ds = sdiff(T, sa, sb) / T.P, dp = pb - pa, d = Math.hypot(ds, dp);
    if (!(d > 0) || !Number.isFinite(d)) break;
    sum += Math.log(d / D); used++;
    const k = D / d; sb = sa + ds * T.P * k; pb = pa + dp * k;
  }
  return used ? sum / used : NaN;
}

/** How far two orbits that start d0 apart are after each bounce, without putting them back (for the "twin orbits" picture). */
export function separation(T: Table, s0: number, p0: number, n: number, d0 = 1e-10): Float64Array {
  const out = new Float64Array(n + 1); let sa = s0, pa = p0, sb = s0 + d0 * T.P, pb = p0; out[0] = d0;
  for (let i = 1; i <= n; i++) {
    const A = birkhoff(T, sa, pa), B = birkhoff(T, sb, pb); if (!A || !B) return out.subarray(0, i);
    sa = A.s; pa = A.p; sb = B.s; pb = B.p; out[i] = Math.hypot(sdiff(T, sa, sb) / T.P, pb - pa);
  }
  return out;
}

/** Slope of the map at a point: the 2x2 matrix of derivatives of (s/P, p) after q bounces, by central differences. Its determinant is 1 (area is kept). */
export function monodromy(T: Table, s: number, p: number, q = 1, h = 1e-6): [[number, number], [number, number]] | null {
  const F = (ss: number, pp: number): [number, number] | null => { let a = ss, b = pp; for (let i = 0; i < q; i++) { const r = birkhoff(T, a, b); if (!r) return null; a = r.s; b = r.p; } return [a, b]; };
  const w = (a: number, base: number) => { let d = a - base; const P = T.P; d = ((d % P) + P) % P; return d > P / 2 ? d - P : d; };
  const sp = F(s + h * T.P, p), sm = F(s - h * T.P, p), pp = F(s, p + h), pm = F(s, p - h); if (!sp || !sm || !pp || !pm) return null;
  return [[w(sp[0], sm[0]) / (2 * h * T.P), w(pp[0], pm[0]) / (2 * h)], [(sp[1] - sm[1]) / (2 * h * T.P), (pp[1] - pm[1]) / (2 * h)]];
}

// ---------- circle and ellipse facts ----------
/** Circle of radius R: p stays constant and the wall position moves on by (pi - 2 phi) R each bounce, where p = sin(phi). */
export const circleStep = (p: number, R = 1) => (Math.PI - 2 * Math.asin(p)) * R;
/** Rotation number of a circle orbit: the fraction of a turn per bounce. Rational p/q means the orbit closes after q bounces. */
export const rotationNumber = (p: number) => (Math.PI - 2 * Math.asin(p)) / TAU;
/** Distance from the circle's centre to every chord of the orbit: R p. This is the circle caustic. */
export const circleCaustic = (p: number, R = 1) => Math.abs(p) * R;

/** For an ellipse: the product of the signed distances from the two foci to the line of the path. It is the same on every segment of an orbit.
 * Positive: an elliptical caustic with semi-minor axis sqrt(K). Negative: a hyperbolic caustic with imaginary semi-axis sqrt(-K). */
export function ellipseInvariant(a: number, b: number, x: number, y: number, dx: number, dy: number): number {
  const c = Math.sqrt(Math.max(0, a * a - b * b)), L = Math.hypot(dx, dy); dx /= L; dy /= L;
  const d1 = (-c - x) * dy - (0 - y) * dx, d2 = (c - x) * dy - (0 - y) * dx;
  return d1 * d2;
}
export function ellipseCaustic(a: number, b: number, K: number): { kind: 'ellipse' | 'hyperbola' | 'focus' | 'none'; A: number; B: number } {
  const c2 = a * a - b * b;
  if (Math.abs(K) < 1e-9) return { kind: 'focus', A: 0, B: 0 };
  if (K > 0) return { kind: 'ellipse', A: Math.sqrt(K + c2), B: Math.sqrt(K) };
  if (-K < c2) return { kind: 'hyperbola', A: Math.sqrt(c2 + K), B: Math.sqrt(-K) };
  return { kind: 'none', A: 0, B: 0 };
}

// ---------- periodic orbits ----------
export type Periodic = { s: number[]; length: number; trace: number; det: number; kind: string; residual: number };
function solveDense(A: number[][], b: number[]): number[] | null {
  const n = b.length; const M = A.map((r, i) => [...r, b[i]]);
  for (let i = 0; i < n; i++) {
    let m = i; for (let r = i + 1; r < n; r++) if (Math.abs(M[r][i]) > Math.abs(M[m][i])) m = r;
    if (Math.abs(M[m][i]) < 1e-14) return null; [M[i], M[m]] = [M[m], M[i]];
    for (let r = i + 1; r < n; r++) { const f = M[r][i] / M[i][i]; for (let c = i; c <= n; c++) M[r][c] -= f * M[i][c]; }
  }
  const x = new Array(n).fill(0); for (let i = n - 1; i >= 0; i--) { let s = M[i][n]; for (let c = i + 1; c < n; c++) s -= M[i][c] * x[c]; x[i] = s / M[i][i]; }
  return x;
}
/** Periodic orbit with q bounces that goes k times round the table. Uses the fact that such orbits make the total length stationary; Levenberg-Marquardt on the mirror-law error. Single-piece walls only. */
export function periodicOrbit(T: Table, q: number, k: number, offset = 0): Periodic | null {
  if (T.loops.length !== 1 || q < 2 || q > 24) return null;
  let s = Array.from({ length: q }, (_, i) => wrapS(offset + (i * k / q) * T.P, T.P));
  const g = (v: number[]) => {
    const F = v.map((x) => T.at(x)); const out: number[] = [];
    for (let i = 0; i < q; i++) {
      const a = F[(i + q - 1) % q], b = F[i], c = F[(i + 1) % q];
      const e1 = [b.x - a.x, b.y - a.y], e2 = [c.x - b.x, c.y - b.y]; const l1 = Math.hypot(e1[0], e1[1]) || 1, l2 = Math.hypot(e2[0], e2[1]) || 1;
      out.push(b.tx * (e1[0] / l1 - e2[0] / l2) + b.ty * (e1[1] / l1 - e2[1] / l2));
    }
    return out;
  };
  let mu = 1e-3, r = g(s), nr = Math.hypot(...r);
  for (let it = 0; it < 200 && nr > 1e-13; it++) {
    const h = 1e-6 * T.P; const J: number[][] = Array.from({ length: q }, () => new Array(q).fill(0));
    for (let j = 0; j < q; j++) { const sp = s.slice(); sp[j] += h; const sm = s.slice(); sm[j] -= h; const a = g(sp), b = g(sm); for (let i = 0; i < q; i++) J[i][j] = (a[i] - b[i]) / (2 * h); }
    let moved = false;
    for (let tries = 0; tries < 20 && !moved; tries++) {
      const A = Array.from({ length: q }, (_, i) => Array.from({ length: q }, (_, j) => { let v = 0; for (let m = 0; m < q; m++) v += J[m][i] * J[m][j]; return v + (i === j ? mu : 0); }));
      const rhs = Array.from({ length: q }, (_, i) => { let v = 0; for (let m = 0; m < q; m++) v -= J[m][i] * r[m]; return v; });
      const d = solveDense(A, rhs); if (!d) { mu *= 10; continue; }
      const s2 = s.map((v, i) => v + d[i]); const r2 = g(s2); const n2 = Math.hypot(...r2);
      if (n2 < nr) { s = s2; r = r2; nr = n2; mu = Math.max(1e-12, mu / 3); moved = true; } else mu *= 4;
    }
    if (!moved) break;
  }
  if (nr > 1e-8) return null;
  s = s.map((v) => wrapS(v, T.P));
  const F = s.map((v) => T.at(v)); let len = 0; for (let i = 0; i < q; i++) len += Math.hypot(F[(i + 1) % q].x - F[i].x, F[(i + 1) % q].y - F[i].y);
  const f0 = F[0], f1 = F[1 % q]; const L0 = Math.hypot(f1.x - f0.x, f1.y - f0.y); const p0 = f0.tx * (f1.x - f0.x) / L0 + f0.ty * (f1.y - f0.y) / L0;
  const m = monodromy(T, s[0], p0, q); let trace = NaN, det = NaN, kind = 'unknown';
  if (m) { trace = m[0][0] + m[1][1]; det = m[0][0] * m[1][1] - m[0][1] * m[1][0]; kind = Math.abs(trace) < 2 - 1e-5 ? 'stable (elliptic)' : Math.abs(trace) > 2 + 1e-5 ? 'unstable (hyperbolic)' : 'neutral (parabolic)'; }
  return { s, length: len, trace, det, kind, residual: nr };
}

/** Reverse a run: apply the map n times to (s, -p). Exact arithmetic would bring you back to the start; rounding in a chaotic table does not. */
export function reverseError(T: Table, s0: number, p0: number, n: number): { err: number; done: number } {
  const o = runOrbit(T, s0, p0, n); const m = o.n; let s = o.s[m], p = -o.p[m];
  for (let i = 0; i < m; i++) { const r = birkhoff(T, s, p); if (!r) return { err: NaN, done: i }; s = r.s; p = r.p; }
  return { err: Math.hypot(sdiff(T, s, o.s[0]) / T.P, p + o.p[0]), done: m };
}
