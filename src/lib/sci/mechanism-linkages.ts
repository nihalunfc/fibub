// Mechanism linkages (#T1510): four-bar linkage, Grashof test, coupler curves, Peaucellier-Lipkin inversor, slider-crank.
// Plain TypeScript, no DOM. Angles in radians, crank angle theta measured from the +x axis.

export type Pt = [number, number];
const TAU = Math.PI * 2;
const sub = (p: Pt, q: Pt): Pt => [p[0] - q[0], p[1] - q[1]];
const len = (p: Pt) => Math.hypot(p[0], p[1]);

// ---------------- four-bar ----------------
export type FourBar = { a: number; b: number; c: number; d: number; px?: number; py?: number; elbow?: 1 | -1 };
export type FourBarPose = { A: Pt; B: Pt; P: Pt; O2: Pt; O4: Pt; e: number; mu: number; psi: number };

/** Grashof test (Norton, Design of Machinery): s + l <= p + q. a = crank, b = coupler, c = rocker, d = ground link. */
export function grashof(a: number, b: number, c: number, d: number): { kind: string; short: string; grashof: boolean; sl: number; pq: number; shortest: string; change: boolean } {
  const L: [number, string][] = [[a, 'crank'], [b, 'coupler'], [c, 'rocker'], [d, 'ground']];
  const sorted = L.slice().sort((x, y) => x[0] - y[0]);
  const s = sorted[0][0], l = sorted[3][0], pq = sorted[1][0] + sorted[2][0], sl = s + l, shortest = sorted[0][1];
  const eps = 1e-9 * Math.max(1, l);
  if (Math.abs(sl - pq) <= eps) return { kind: 'change point: the linkage can fold flat (parallelogram and kite shapes live here)', short: 'change point', grashof: false, sl, pq, shortest, change: true };
  if (sl > pq) return { kind: 'triple-rocker (not Grashof: no link can turn a full circle)', short: 'double-rocker, no full turn', grashof: false, sl, pq, shortest, change: false };
  if (shortest === 'ground') return { kind: 'double-crank (drag link): both pivoted links turn fully', short: 'double-crank', grashof: true, sl, pq, shortest, change: false };
  if (shortest === 'coupler') return { kind: 'double-rocker (Grashof): the coupler turns fully, both pivoted links only swing', short: 'double-rocker', grashof: true, sl, pq, shortest, change: false };
  return { kind: 'crank-rocker: the shortest link next to the ground turns fully, the other swings', short: 'crank-rocker', grashof: true, sl, pq, shortest, change: false };
}

export function fourBarPose(m: FourBar, th: number): FourBarPose | null {
  const { a, b, c, d } = m, el = m.elbow ?? 1;
  const O2: Pt = [0, 0], O4: Pt = [d, 0], A: Pt = [a * Math.cos(th), a * Math.sin(th)];
  const v = sub(A, O4), e = len(v);
  if (e > b + c + 1e-12 || e < Math.abs(b - c) - 1e-12 || e < 1e-12) return null;
  const p = (e * e + c * c - b * b) / (2 * e), hh = Math.sqrt(Math.max(0, c * c - p * p));
  const u: Pt = [v[0] / e, v[1] / e];
  const B: Pt = [O4[0] + p * u[0] - el * hh * u[1], O4[1] + p * u[1] + el * hh * u[0]];
  const ex: Pt = [(B[0] - A[0]) / b, (B[1] - A[1]) / b], ey: Pt = [-ex[1], ex[0]];
  const px = m.px ?? b / 2, py = m.py ?? 0;
  const P: Pt = [A[0] + px * ex[0] + py * ey[0], A[1] + px * ex[1] + py * ey[1]];
  const mu = Math.acos(Math.max(-1, Math.min(1, (b * b + c * c - e * e) / (2 * b * c))));
  return { A, B, P, O2, O4, e, mu, psi: Math.atan2(B[1], B[0] - d) };
}

/** Crank angles at which the linkage can be put together, as intervals [from, to] (to - from = 2 pi means the crank turns fully). */
export function assemblable(valid: (th: number) => boolean, N = 1440): { intervals: [number, number][]; full: boolean; none: boolean } {
  const ok: boolean[] = []; for (let i = 0; i < N; i++) ok.push(valid((i * TAU) / N));
  if (ok.every(Boolean)) return { intervals: [[0, TAU]], full: true, none: false };
  if (!ok.some(Boolean)) return { intervals: [], full: false, none: true };
  const refine = (inside: number, outside: number) => { let lo = inside, hi = outside; for (let k = 0; k < 60; k++) { const mid = (lo + hi) / 2; if (valid(mid)) lo = mid; else hi = mid; } return lo; };
  const out: [number, number][] = [];
  const start = ok.findIndex((v, i) => v && !ok[(i + N - 1) % N]);
  let i = start;
  for (let guard = 0; guard < N + 2; guard++) {
    if (ok[i % N] && !ok[(i + N - 1) % N]) {
      let j = i; while (ok[(j + 1) % N]) j++;
      const t0 = refine((i * TAU) / N, ((i - 1) * TAU) / N), t1 = refine((j * TAU) / N, ((j + 1) * TAU) / N);
      out.push([t0, t1 < t0 ? t1 + TAU : t1]); i = j + 1;
    } else i++;
    if (i - start >= N) break;
  }
  return { intervals: out, full: false, none: false };
}

export function fourBarRange(m: FourBar) { return assemblable((th) => fourBarPose(m, th) !== null); }

export type Sweep = { th: number[]; P: Pt[]; psi: number[]; mu: number[] };
/** Samples of a pose function over [t0, t1]. */
export function sweepPoses<T extends { P: Pt }>(pose: (th: number) => T | null, t0: number, t1: number, n: number): { th: number[]; poses: T[] } {
  const th: number[] = [], poses: T[] = [];
  for (let i = 0; i <= n; i++) { const t = t0 + ((t1 - t0) * i) / n, p = pose(t); if (p) { th.push(t); poses.push(p); } }
  return { th, poses };
}

/** Smallest and largest transmission angle (the angle between coupler and rocker, folded into 0..90 degrees), over a set of poses. */
export function transmission(poses: { mu: number }[]): { min: number; max: number } {
  let mn = Infinity, mx = -Infinity;
  for (const p of poses) { const f = Math.min(p.mu, Math.PI - p.mu); mn = Math.min(mn, f); mx = Math.max(mx, f); }
  return { min: mn, max: mx };
}

/** Closed-form rocker swing of a crank-rocker: the extremes happen when crank and coupler lie in a line (reach b + a and b - a from the crank pivot). */
export function rockerSwing(a: number, b: number, c: number, d: number): number {
  const ang = (r: number) => Math.acos(Math.max(-1, Math.min(1, (c * c + d * d - r * r) / (2 * c * d))));
  return Math.abs(ang(b + a) - ang(Math.abs(b - a)));
}
/** Closed-form minimum transmission angle of a crank-rocker (Norton): at crank angle 0 or pi. */
export function minTransmissionCrankRocker(a: number, b: number, c: number, d: number): number {
  const mu = (e: number) => { const t = Math.acos(Math.max(-1, Math.min(1, (b * b + c * c - e * e) / (2 * b * c)))); return Math.min(t, Math.PI - t); };
  return Math.min(mu(Math.abs(d - a)), mu(d + a));
}

/** Longest stretch of the path that stays within `tol` (a fraction of the stretch's own length) of a straight line. Returns its length and worst deviation. */
export function straightStretch(pts: Pt[], tol = 0.002): { length: number; dev: number; from: number; to: number } {
  const n = pts.length; let best = { length: 0, dev: 0, from: 0, to: 0 };
  const stride = Math.max(1, Math.floor(n / 240));
  for (let i = 0; i < n; i += stride) {
    for (let j = i + stride * 2; j < n; j += stride) {
      const c = sub(pts[j], pts[i]), L = len(c); if (L < best.length || L === 0) continue;
      let dev = 0;
      for (let k = i + 1; k < j; k++) { const q = sub(pts[k], pts[i]); dev = Math.max(dev, Math.abs(q[0] * c[1] - q[1] * c[0]) / L); if (dev > tol * L) break; }
      if (dev <= tol * L) best = { length: L, dev, from: i, to: j };
    }
  }
  return best;
}

// ---------------- Peaucellier-Lipkin ----------------
export type Peaucellier = { L: number; s: number; r: number };
export type PeaucellierPose = { O: Pt; C: Pt; Q: Pt; P: Pt; A: Pt; B: Pt; k2: number };
/** O fixed at the origin; the crank pivot C = (r, 0) with crank length r (so Q runs on a circle through O). Rhombus side s, long links L; P = k^2 Q / |Q|^2 with k^2 = L^2 - s^2. */
export function peaucellierPose(m: Peaucellier, th: number): PeaucellierPose | null {
  const { L, s, r } = m, k2 = L * L - s * s;
  if (!(L > s) || !(s > 0) || !(r > 0)) return null;
  const C: Pt = [r, 0], Q: Pt = [r + r * Math.cos(th), r * Math.sin(th)], q = len(Q);
  if (q < 1e-9) return null;
  const P: Pt = [(k2 / (q * q)) * Q[0], (k2 / (q * q)) * Q[1]], hh = len(sub(P, Q)) / 2;
  if (hh > s + 1e-12) return null;
  const M: Pt = [(P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2], d: Pt = [(P[0] - Q[0]) / (2 * hh || 1), (P[1] - Q[1]) / (2 * hh || 1)], w = Math.sqrt(Math.max(0, s * s - hh * hh));
  return { O: [0, 0], C, Q, P, A: [M[0] - d[1] * w, M[1] + d[0] * w], B: [M[0] + d[1] * w, M[1] - d[0] * w], k2 };
}
/** The x of the exact straight line P runs along: k^2 / (2 r). */
export const peaucellierLine = (m: Peaucellier) => (m.L * m.L - m.s * m.s) / (2 * m.r);

// ---------------- slider-crank ----------------
export type SliderCrank = { r: number; l: number; e: number };
export type SliderPose = { O: Pt; A: Pt; S: Pt; x: number };
export function sliderPose(m: SliderCrank, th: number): SliderPose | null {
  const { r, l, e } = m, A: Pt = [r * Math.cos(th), r * Math.sin(th)], w = l * l - (A[1] - e) ** 2;
  if (w < 0) return null;
  const x = A[0] + Math.sqrt(w);
  return { O: [0, 0], A, S: [x, e], x };
}
/** Slider extremes (dead centres) when crank and rod are in line, and the stroke. */
export function sliderStroke(m: SliderCrank): { far: number; near: number; stroke: number } | null {
  const f = (R: number) => R * R - m.e * m.e;
  const far = f(m.l + m.r), near = f(Math.abs(m.l - m.r));
  if (far < 0 || near < 0) return null;
  return { far: Math.sqrt(far), near: Math.sqrt(near), stroke: Math.sqrt(far) - Math.sqrt(near) };
}
/** Quick-return ratio (time of the slow stroke / time of the fast stroke) of an offset slider-crank: (pi + alpha) / (pi - alpha), alpha = asin(e / (l - r)) - asin(e / (l + r)). */
export function quickReturn(m: SliderCrank): number {
  const e = Math.abs(m.e); if (m.l <= m.r + e) return NaN;
  const al = Math.asin(e / (m.l - m.r)) - Math.asin(e / (m.l + m.r));
  return (Math.PI + al) / (Math.PI - al);
}

/** Velocity of a point per unit crank angular speed (numeric derivative with respect to theta). Multiply by the crank speed in rad/s. */
export function velocity(pt: (th: number) => Pt | null, th: number): Pt | null {
  const h = 1e-6, p = pt(th + h), q = pt(th - h); if (!p || !q) return null;
  return [(p[0] - q[0]) / (2 * h), (p[1] - q[1]) / (2 * h)];
}
