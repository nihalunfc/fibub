// #T1393 Ricci flow: pure maths, no DOM.
// 1. Curve-shortening flow of a closed polygon (X_t = curvature vector).
// 2. Ricci flow on a rotationally symmetric 2-sphere written as g = e^{2v}(round metric): v_t = e^{-2v}(Lap v - 1).
// 3. Ricci flow on a rotationally symmetric 3-sphere g = psi^2 dx^2 + phi^2 (round S2) (Angenent-Knopf): the neck pinch.
export type Pt = [number, number];

// ---------- curves ----------
export const signedArea = (P: Pt[]) => { let a = 0; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length]; a += p[0] * q[1] - q[0] * p[1]; } return a / 2; };
export const perimeter = (P: Pt[]) => { let L = 0; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length]; L += Math.hypot(q[0] - p[0], q[1] - p[1]); } return L; };
/** Total turning divided by 2 pi (the rotation index): 1 for a circle, 0 for a figure eight. */
export function rotationIndex(P: Pt[]): number {
  let tot = 0; const n = P.length;
  for (let i = 0; i < n; i++) { const a = P[(i + n - 1) % n], b = P[i], c = P[(i + 1) % n]; const u = [b[0] - a[0], b[1] - a[1]], v = [c[0] - b[0], c[1] - b[1]]; tot += Math.atan2(u[0] * v[1] - u[1] * v[0], u[0] * v[0] + u[1] * v[1]); }
  return Math.round(tot / (2 * Math.PI));
}
/** Discrete curvature at each vertex: turning angle over the mean of the two neighbouring edge lengths. */
export function curvatures(P: Pt[]): Float64Array {
  const n = P.length, k = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    const a = P[(i + n - 1) % n], b = P[i], c = P[(i + 1) % n]; const u = [b[0] - a[0], b[1] - a[1]], v = [c[0] - b[0], c[1] - b[1]];
    const ang = Math.atan2(u[0] * v[1] - u[1] * v[0], u[0] * v[0] + u[1] * v[1]); k[i] = ang / ((Math.hypot(u[0], u[1]) + Math.hypot(v[0], v[1])) / 2 || 1);
  }
  return k;
}
export const totalCurvature = (P: Pt[]) => { const k = curvatures(P); let s = 0; const n = P.length; for (let i = 0; i < n; i++) { const a = P[(i + n - 1) % n], b = P[i], c = P[(i + 1) % n]; s += k[i] * (Math.hypot(b[0] - a[0], b[1] - a[1]) + Math.hypot(c[0] - b[0], c[1] - b[1])) / 2; } return s; };
function segCross(p: Pt, q: Pt, r: Pt, s: Pt) {
  const d1x = q[0] - p[0], d1y = q[1] - p[1], d2x = s[0] - r[0], d2y = s[1] - r[1]; const den = d1x * d2y - d1y * d2x; if (Math.abs(den) < 1e-18) return false;
  const t = ((r[0] - p[0]) * d2y - (r[1] - p[1]) * d2x) / den, u = ((r[0] - p[0]) * d1y - (r[1] - p[1]) * d1x) / den; return t >= -1e-9 && t <= 1 + 1e-9 && u >= -1e-9 && u <= 1 + 1e-9;
}
/** True when two non-neighbouring edges cross. */
export function selfIntersects(P: Pt[]): boolean {
  const n = P.length;
  for (let i = 0; i < n; i++) for (let j = i + 2; j < n; j++) { if (i === 0 && j === n - 1) continue; if (segCross(P[i], P[(i + 1) % n], P[j], P[(j + 1) % n])) return true; }
  return false;
}
/** Resample a closed polygon at n points of equal arc length. */
export function resample(P: Pt[], n: number): Pt[] {
  const m = P.length, cum = new Float64Array(m + 1);
  for (let i = 0; i < m; i++) { const a = P[i], b = P[(i + 1) % m]; cum[i + 1] = cum[i] + Math.hypot(b[0] - a[0], b[1] - a[1]); }
  const L = cum[m], out: Pt[] = []; if (!(L > 0)) return P.slice();
  let j = 0;
  for (let i = 0; i < n; i++) { const s = (L * i) / n; while (j < m - 1 && cum[j + 1] < s) j++; const a = P[j], b = P[(j + 1) % m]; const len = cum[j + 1] - cum[j]; const f = len > 0 ? (s - cum[j]) / len : 0; out.push([a[0] + f * (b[0] - a[0]), a[1] + f * (b[1] - a[1])]); }
  return out;
}
/** One explicit step of X_t = X_ss on a polygon (non-uniform spacing allowed). Returns the new polygon. */
export function csfStep(P: Pt[], dt: number): Pt[] {
  const n = P.length, out: Pt[] = new Array(n);
  for (let i = 0; i < n; i++) {
    const a = P[(i + n - 1) % n], b = P[i], c = P[(i + 1) % n];
    const h1 = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-12, h2 = Math.hypot(c[0] - b[0], c[1] - b[1]) || 1e-12, hm = (h1 + h2) / 2;
    const fx = ((c[0] - b[0]) / h2 - (b[0] - a[0]) / h1) / hm, fy = ((c[1] - b[1]) / h2 - (b[1] - a[1]) / h1) / hm;
    out[i] = [b[0] + dt * fx, b[1] + dt * fy];
  }
  return out;
}
export function minEdge(P: Pt[]) { let m = Infinity; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; m = Math.min(m, Math.hypot(b[0] - a[0], b[1] - a[1])); } return m; }
/** A curve-shortening-flow state: the polygon, the time, and a way to advance by a given time. */
export class Curve {
  P: Pt[]; t = 0; n: number; steps = 0;
  constructor(P: Pt[], n = 200) { this.n = n; this.P = resample(P, n); }
  /** Advance by about `dtTotal` of flow time (at most `maxSteps` steps). Returns the time actually advanced. */
  advance(dtTotal: number, maxSteps = 4000): number {
    let done = 0, k = 0;
    while (done < dtTotal - 1e-15 && k < maxSteps) {
      const h = minEdge(this.P); const dt = Math.min(0.25 * h * h, dtTotal - done);
      this.P = csfStep(this.P, dt); done += dt; this.t += dt; k++; this.steps++;
      if (this.steps % 6 === 0) this.P = resample(this.P, this.n);
    }
    return done;
  }
}
/** Closed curve from x(t), y(t), t in [0, 2 pi). */
export function paramCurve(fx: (t: number) => number, fy: (t: number) => number, n = 400): Pt[] { return Array.from({ length: n }, (_, i) => { const t = (2 * Math.PI * i) / n; return [fx(t), fy(t)] as Pt; }); }
/** Smooth a freehand polyline into at most `max` points, closed. */
export function closeStroke(S: Pt[], n = 200): Pt[] { if (S.length < 3) return S; return resample(S, n); }

// ---------- Ricci flow on a rotationally symmetric 2-sphere ----------
/** g = e^{2v(phi)} (dphi^2 + sin^2 phi dtheta^2), phi in (0, pi), v at cell centres. */
export class Sphere2 {
  N: number; h: number; v: Float64Array; t = 0; sinF: Float64Array; W: Float64Array; sinC: Float64Array;
  constructor(N: number, v0: (u: number) => number) {
    this.N = N; this.h = Math.PI / N; this.v = new Float64Array(N); this.sinF = new Float64Array(N + 1); this.W = new Float64Array(N); this.sinC = new Float64Array(N);
    for (let j = 0; j <= N; j++) this.sinF[j] = Math.sin(j * this.h);
    for (let i = 0; i < N; i++) { this.W[i] = Math.cos(i * this.h) - Math.cos((i + 1) * this.h); this.sinC[i] = Math.sin((i + 0.5) * this.h); this.v[i] = v0(Math.cos((i + 0.5) * this.h)); }
  }
  /** Laplacian of v on the round sphere times W_i (so the sum telescopes to zero). */
  private lapW(v: Float64Array, out: Float64Array) {
    const N = this.N, h = this.h; let prev = 0;
    for (let i = 0; i < N; i++) { const next = i === N - 1 ? 0 : (this.sinF[i + 1] * (v[i + 1] - v[i])) / h; out[i] = next - prev; prev = next; }
  }
  private rhs(v: Float64Array, out: Float64Array) { this.lapW(v, out); for (let i = 0; i < this.N; i++) out[i] = Math.exp(-2 * v[i]) * (out[i] / this.W[i] - 1); }
  /** Gaussian curvature at each cell centre: K = e^{-2v}(1 - Lap v). */
  curvature(): Float64Array { const o = new Float64Array(this.N); this.lapW(this.v, o); for (let i = 0; i < this.N; i++) o[i] = Math.exp(-2 * this.v[i]) * (1 - o[i] / this.W[i]); return o; }
  area(): number { let a = 0; for (let i = 0; i < this.N; i++) a += this.W[i] * Math.exp(2 * this.v[i]); return 2 * Math.PI * a; }
  /** Integral of K dA; Gauss-Bonnet says 4 pi exactly for the semi-discrete scheme. */
  gaussBonnet(): number { const o = new Float64Array(this.N); this.lapW(this.v, o); let s = 0; for (let i = 0; i < this.N; i++) s += this.W[i] - o[i]; return 2 * Math.PI * s; }
  stableDt(): number { let m = Infinity; for (let i = 0; i < this.N; i++) m = Math.min(m, Math.exp(2 * this.v[i])); return 0.2 * this.h * this.h * m; }
  /** Midpoint (second order) step. */
  step(dt: number) {
    const N = this.N, k1 = new Float64Array(N), k2 = new Float64Array(N), mid = new Float64Array(N);
    this.rhs(this.v, k1); for (let i = 0; i < N; i++) mid[i] = this.v[i] + 0.5 * dt * k1[i];
    this.rhs(mid, k2); for (let i = 0; i < N; i++) this.v[i] += dt * k2[i]; this.t += dt;
  }
  advance(dtTotal: number, maxSteps = 3000): number { let done = 0, k = 0; while (done < dtTotal - 1e-15 && k < maxSteps) { const dt = Math.min(this.stableDt(), dtTotal - done); this.step(dt); done += dt; k++; } return done; }
  /** Extinction time A0/(8 pi): the area falls by 8 pi per unit time. */
  extinctionTime(): number { return this.t + this.area() / (8 * Math.PI); }
  /** Profile of the surface of revolution: radius r = e^v sin(phi) and arc length s, with z where it can be embedded in R3. */
  profile(): { s: Float64Array; r: Float64Array; z: Float64Array; K: Float64Array; clipped: boolean } {
    const N = this.N, s = new Float64Array(N + 1), r = new Float64Array(N + 1), z = new Float64Array(N + 1), K = this.curvature(); let clipped = false;
    const ev = (j: number) => Math.exp(j === 0 ? this.v[0] : j === N ? this.v[N - 1] : (this.v[j - 1] + this.v[j]) / 2);
    for (let j = 1; j <= N; j++) { s[j] = s[j - 1] + this.h * (ev(j - 1) + ev(j)) / 2; }
    for (let j = 0; j <= N; j++) r[j] = ev(j) * this.sinF[j];
    for (let j = 1; j <= N; j++) { const ds = s[j] - s[j - 1], dr = r[j] - r[j - 1]; let q = ds * ds - dr * dr; if (q < 0) { clipped = true; q = 0; } z[j] = z[j - 1] + Math.sqrt(q); }
    return { s, r, z, K, clipped };
  }
}

// ---------- Ricci flow of a neck: a necklace S2 x S1 (3D) ----------
/** g = psi^2 dx^2 + phi^2 g(round S2), x on a circle of length 2 pi (nodes x_j = j 2 pi / M, psi on the M cells between nodes).
 *  Ricci flow of this warped 3-manifold is phi_t = phi_ss - (1 - phi_s^2)/phi and psi_t = 2 (phi_ss/phi) psi (derivatives in arc length, d/ds = (1/psi) d/dx),
 *  the equations Angenent and Knopf use for the neck pinch on the 3-sphere. With u = phi^2 the first is u_t = u_ss - 2, which has no 1/phi, so that is the one we step.
 *  A necklace has no poles, so the neck is the only place anything happens. A cylinder phi = c shrinks exactly as phi^2 = c^2 - 2t. */
export class Necklace {
  M: number; dx: number; u: Float64Array; phi: Float64Array; psi: Float64Array; t = 0;
  constructor(M: number, phi0: (x: number) => number) {
    this.M = M; this.dx = (2 * Math.PI) / M; this.u = new Float64Array(M); this.phi = new Float64Array(M); this.psi = new Float64Array(M).fill(1);
    for (let j = 0; j < M; j++) { const f = Math.max(1e-6, phi0(j * this.dx)); this.phi[j] = f; this.u[j] = f * f; }
  }
  private sync() { for (let j = 0; j < this.M; j++) this.phi[j] = Math.sqrt(Math.max(0, this.u[j])); }
  /** phi_s at the cells, phi_ss at the nodes and the cell lengths. */
  derivs() {
    const M = this.M, hs = new Float64Array(M), ps = new Float64Array(M), pss = new Float64Array(M);
    for (let j = 0; j < M; j++) { hs[j] = this.psi[j] * this.dx; ps[j] = (this.phi[(j + 1) % M] - this.phi[j]) / hs[j]; }
    for (let j = 0; j < M; j++) { const i = (j + M - 1) % M; pss[j] = (ps[j] - ps[i]) / ((hs[i] + hs[j]) / 2); }
    return { ps, pss, hs };
  }
  private rhs(u: Float64Array, psi: Float64Array, du: Float64Array, dpsi: Float64Array) {
    const M = this.M, dx = this.dx, phi = new Float64Array(M), hs = new Float64Array(M), hu = new Float64Array(M), hp = new Float64Array(M), g = new Float64Array(M);
    for (let j = 0; j < M; j++) { phi[j] = Math.sqrt(Math.max(0, u[j])); hs[j] = psi[j] * dx; }
    for (let j = 0; j < M; j++) { const k = (j + 1) % M; hu[j] = (u[k] - u[j]) / hs[j]; hp[j] = (phi[k] - phi[j]) / hs[j]; }
    for (let j = 0; j < M; j++) { const i = (j + M - 1) % M, a = (hs[i] + hs[j]) / 2; du[j] = (hu[j] - hu[i]) / a - 2; g[j] = (hp[j] - hp[i]) / a / Math.max(phi[j], 1e-9); }
    for (let j = 0; j < M; j++) dpsi[j] = psi[j] * (g[j] + g[(j + 1) % M]);
  }
  stableDt(): number { let m = Infinity, pm = Infinity; for (let j = 0; j < this.M; j++) { m = Math.min(m, this.psi[j] * this.dx); pm = Math.min(pm, this.u[j]); } return Math.min(0.2 * m * m, 0.05 * Math.max(pm, 1e-6)); }
  /** Smallest radius (the neck) and its node. */
  neck(): number { let m = Infinity; for (let j = 0; j < this.M; j++) if (this.phi[j] < m) m = this.phi[j]; return m; }
  neckIndex(): number { let m = Infinity, k = 0; for (let j = 0; j < this.M; j++) if (this.phi[j] < m) { m = this.phi[j]; k = j; } return k; }
  widest(): number { let m = 0; for (let j = 0; j < this.M; j++) if (this.phi[j] > m) m = this.phi[j]; return m; }
  step(dt: number) {
    const M = this.M, du1 = new Float64Array(M), dp1 = new Float64Array(M), du2 = new Float64Array(M), dp2 = new Float64Array(M), a = new Float64Array(M), b = new Float64Array(M);
    this.rhs(this.u, this.psi, du1, dp1);
    for (let j = 0; j < M; j++) { a[j] = this.u[j] + 0.5 * dt * du1[j]; b[j] = this.psi[j] + 0.5 * dt * dp1[j]; }
    this.rhs(a, b, du2, dp2);
    for (let j = 0; j < M; j++) { this.u[j] += dt * du2[j]; this.psi[j] += dt * dp2[j]; }
    this.t += dt; this.sync();
  }
  /** Run until dtTotal has passed, the neck is below `stopAt` or maxSteps are used. Returns the time advanced. */
  advance(dtTotal: number, stopAt = 0.03, maxSteps = 3000): number {
    let done = 0, k = 0;
    while (done < dtTotal - 1e-15 && k < maxSteps && this.neck() > stopAt) { const dt = Math.min(this.stableDt(), dtTotal - done); this.step(dt); done += dt; k++; }
    return done;
  }
  /** Scalar curvature R = -4 phi_ss/phi + 2 (1 - phi_s^2)/phi^2 at the nodes (2/c^2 on a cylinder of radius c). */
  scalar(): Float64Array {
    const M = this.M, { ps, pss } = this.derivs(), o = new Float64Array(M);
    for (let j = 0; j < M; j++) { const f = Math.max(this.phi[j], 1e-9), q = (ps[j] + ps[(j + M - 1) % M]) / 2; o[j] = -4 * pss[j] / f + 2 * (1 - q * q) / (f * f); }
    return o;
  }
  /** Arc length position of each node (the last entry is the total length of the circle). */
  arc(): Float64Array { const s = new Float64Array(this.M + 1); for (let j = 0; j < this.M; j++) s[j + 1] = s[j] + this.psi[j] * this.dx; return s; }
}
