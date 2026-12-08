// #T1631 Euler elastica: the shape of a thin elastic rod bent by end forces.
// Rod of unit bending stiffness, arc length s, tangent angle theta(s). With a constant force p = (px, py) pushing on the ends,
// the moment balance is   theta'' = -px sin(theta) + py cos(theta).   For a push along x alone this is the pendulum equation
// theta'' + lambda sin(theta) = 0 (Kirchhoff's analogy: arc length plays the part of time).

/** Complete elliptic integrals K(k) and E(k), modulus k (parameter m = k^2), by the arithmetic-geometric mean. k must be below 1. */
export function ellipKE(k: number): { K: number; E: number } {
  const m = k * k;
  if (!(m < 1)) return { K: Infinity, E: 1 };
  let a = 1, b = Math.sqrt(1 - m), c = k, sum = 0.5 * c * c, pow = 0.5;
  for (let i = 0; i < 40 && Math.abs(c) > 1e-17; i++) {
    const an = (a + b) / 2, cn = (a - b) / 2; b = Math.sqrt(a * b); a = an; c = cn; pow *= 2; sum += pow * c * c;
  }
  const K = Math.PI / (2 * a);
  return { K, E: K * (1 - sum) };
}
export const ellipK = (k: number) => ellipKE(k).K;
export const ellipE = (k: number) => ellipKE(k).E;

/** Jacobi sn, cn, dn (descending Landen / AGM), modulus 0 <= k < 1. */
export function jacobi(u: number, k: number): { sn: number; cn: number; dn: number } {
  if (k < 1e-9) return { sn: Math.sin(u), cn: Math.cos(u), dn: 1 };
  if (k > 1 - 1e-12) { const t = Math.tanh(u), s = 1 / Math.cosh(u); return { sn: t, cn: s, dn: s }; }
  const a: number[] = [1], c: number[] = [k]; let b = Math.sqrt(1 - k * k), n = 0;
  while (Math.abs(c[n]) > 1e-16 && n < 30) { const an = (a[n] + b) / 2; c.push((a[n] - b) / 2); b = Math.sqrt(a[n] * b); a.push(an); n++; }
  let phi = Math.pow(2, n) * a[n] * u;
  for (let i = n; i > 0; i--) phi = (Math.asin((c[i] * Math.sin(phi)) / a[i]) + phi) / 2;
  const sn = Math.sin(phi), cn = Math.cos(phi);
  return { sn, cn, dn: Math.sqrt(1 - k * k * sn * sn) };
}

export type Curve = { x: Float64Array; y: Float64Array; th: Float64Array; s: Float64Array; om: Float64Array };

/** Integrate the elastica by RK4 from the start: theta(0) = th0, theta'(0) = om0, over arc length L in N steps. */
export function integrate(px: number, py: number, th0: number, om0: number, L: number, N = 400, x0 = 0, y0 = 0): Curve {
  const x = new Float64Array(N + 1), y = new Float64Array(N + 1), th = new Float64Array(N + 1), s = new Float64Array(N + 1), om = new Float64Array(N + 1);
  x[0] = x0; y[0] = y0; th[0] = th0; om[0] = om0;
  const h = L / N;
  const f = (t: number, o: number, X: number, Y: number): [number, number, number, number] => [o, -px * Math.sin(t) + py * Math.cos(t), Math.cos(t), Math.sin(t)];
  for (let i = 0; i < N; i++) {
    const t = th[i], o = om[i], X = x[i], Y = y[i];
    const k1 = f(t, o, X, Y), k2 = f(t + h / 2 * k1[0], o + h / 2 * k1[1], X, Y), k3 = f(t + h / 2 * k2[0], o + h / 2 * k2[1], X, Y), k4 = f(t + h * k3[0], o + h * k3[1], X, Y);
    th[i + 1] = t + h / 6 * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]);
    om[i + 1] = o + h / 6 * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]);
    x[i + 1] = X + h / 6 * (k1[2] + 2 * k2[2] + 2 * k3[2] + k4[2]);
    y[i + 1] = Y + h / 6 * (k1[3] + 2 * k2[3] + 2 * k3[3] + k4[3]);
    s[i + 1] = (i + 1) * h;
  }
  return { x, y, th, s, om };
}

/** Pendulum family with lambda = 1: theta(0) = 0, theta'(0) = 2k. k < 1 swings (inflectional), k = 1 is the separatrix, k > 1 goes round (no inflection). */
export function familyCurve(k: number, L: number, N = 600): Curve { return integrate(1, 0, 0, 2 * k, L, N); }

/** Length (in arc length, lambda = 1) of one full wave: the pendulum period 4K(k) for k < 1, the time of one turn 2K(1/k)/k for k > 1. Infinite at k = 1. */
export function wavelength(k: number): number {
  if (k < 1 - 1e-12) return 4 * ellipK(k);
  if (k > 1 + 1e-12) return 2 * ellipK(1 / k) / k;
  return Infinity;
}
/** Horizontal advance over one full wave (lambda = 1). Zero at the figure-eight modulus. k < 1: 4(2E - K). k > 1: integral of cos(theta) over one turn. */
export function advancePerWave(k: number): number {
  if (k < 1 - 1e-12) { const { K, E } = ellipKE(k); return 4 * (2 * E - K); }
  if (k > 1 + 1e-12) { const T = wavelength(k); const c = familyCurve(k, T, 2000); return c.x[2000]; }
  return NaN;
}
/** The modulus k at which 2E(k) = K(k): one wave closes into a figure-eight (about 0.9089, end slope 130.7 degrees). */
export function figureEightModulus(): number {
  let lo = 0.5, hi = 0.999999;
  for (let i = 0; i < 80; i++) { const mid = (lo + hi) / 2; const { K, E } = ellipKE(mid); if (2 * E - K > 0) lo = mid; else hi = mid; }
  return (lo + hi) / 2;
}

/** First crossing of the polyline with itself, or null. Skips neighbouring segments. */
export function selfCrossing(x: ArrayLike<number>, y: ArrayLike<number>): { i: number; j: number; x: number; y: number } | null {
  const n = x.length - 1;
  // bucket the segments by a coarse grid would be faster; n is a few hundred, so a plain pass is fine
  for (let i = 0; i < n; i++) {
    for (let j = i + 2; j < n; j++) {
      const d1x = x[i + 1] - x[i], d1y = y[i + 1] - y[i], d2x = x[j + 1] - x[j], d2y = y[j + 1] - y[j];
      const den = d1x * d2y - d1y * d2x; if (Math.abs(den) < 1e-18) continue;
      const t = ((x[j] - x[i]) * d2y - (y[j] - y[i]) * d2x) / den, u = ((x[j] - x[i]) * d1y - (y[j] - y[i]) * d1x) / den;
      if (t > 0 && t < 1 && u > 0 && u < 1) return { i, j, x: x[i] + t * d1x, y: y[i] + t * d1y };
    }
  }
  return null;
}

/** Bending energy (EI = 1): half the integral of theta'^2 ds, by the trapezoid rule on the stored curvature. */
export function bendingEnergy(c: Curve): number {
  let e = 0; for (let i = 0; i < c.s.length - 1; i++) e += 0.5 * (0.5 * (c.om[i] ** 2 + c.om[i + 1] ** 2)) * (c.s[i + 1] - c.s[i]); return e;
}

// ---------- the buckled column (pinned at both ends, load along the line of the ends) ----------
export type Column = {
  k: number; ratio: number; mode: number; alpha: number; /** end slope, radians */
  delta: number; /** largest sideways deflection / L */ shortening: number; /** (L - distance between the ends) / L, can pass 1 */
  endGap: number; /** distance between the ends / L (negative: the ends have crossed) */
  x: Float64Array; y: Float64Array; th: Float64Array; om: Float64Array; crossing: { i: number; j: number; x: number; y: number } | null;
};
/** Load ratio P / Pcr for modulus k and mode n (n half-waves): (2 n K(k) / pi)^2. */
export const loadRatio = (k: number, mode = 1) => (2 * mode * ellipK(k) / Math.PI) ** 2;
/** Largest deflection / L for modulus k and mode n: k / (n K(k)). */
export const deflection = (k: number, mode = 1) => k / (mode * ellipK(k));
/** Invert loadRatio by bisection: the modulus k for a load ratio >= mode^2 (below that the column stays straight). */
export function modulusForLoad(ratio: number, mode = 1): number {
  if (ratio <= mode * mode) return 0;
  let lo = 0, hi = 1 - 1e-15;
  for (let i = 0; i < 200; i++) { const mid = (lo + hi) / 2; if (loadRatio(mid, mode) < ratio) lo = mid; else hi = mid; }
  return (lo + hi) / 2;
}
/** The shape of the column for a given modulus k (exact: theta = 2 asin(k sn u), y = (2k/sqrt(lambda)) cn u, x by integration), length 1. */
export function column(k: number, mode = 1, N = 300): Column {
  const K = ellipK(k), ratio = loadRatio(k, mode);
  const sl = 2 * mode * K; // sqrt(lambda) L
  const x = new Float64Array(N + 1), y = new Float64Array(N + 1), tha = new Float64Array(N + 1), oma = new Float64Array(N + 1); let X = 0;
  const th = (u: number) => 2 * Math.asin(Math.min(1, Math.max(-1, k * jacobi(u, k).sn)));
  const u0 = -K, du = sl / N;
  x[0] = 0; y[0] = 0;
  // Simpson-free: integrate cos(theta) with the trapezoid rule on a fine grid inside each step
  for (let i = 0; i < N; i++) {
    const ua = u0 + i * du, sub = 8; let acc = 0;
    for (let q = 0; q < sub; q++) { const a = th(ua + q * du / sub), b = th(ua + (q + 1) * du / sub); acc += 0.5 * (Math.cos(a) + Math.cos(b)); }
    X += acc * du / sub / sl; x[i + 1] = X; // L = 1: ds = du / sl
    y[i + 1] = (2 * k / sl) * jacobi(u0 + (i + 1) * du, k).cn;
  }
  y[0] = (2 * k / sl) * jacobi(u0, k).cn;
  for (let i = 0; i <= N; i++) { const u = u0 + i * du; tha[i] = th(u); oma[i] = 2 * k * jacobi(u, k).cn * sl; }
  let dmax = 0; for (let i = 0; i <= N; i++) dmax = Math.max(dmax, Math.abs(y[i]));
  const endGap = x[N] - x[0];
  return { k, ratio, mode, alpha: 2 * Math.asin(k), delta: dmax, shortening: 1 - endGap, endGap, x, y, th: tha, om: oma, crossing: selfCrossing(x, y) };
}

// ---------- the clamped strip: one end clamped flat at the origin, the other end held at a chosen point, free to turn ----------
export type Strip = { ok: boolean; px: number; py: number; om0: number; curve: Curve; energy: number; residual: number; force: number; iterations: number; message: string };
/** Shoot for the force (px, py) and start curvature om0 that put the free end (theta' = 0 there) at (X, Y). Rod length 1. Newton with finite differences. */
export function solveStrip(X: number, Y: number, guess?: { px: number; py: number; om0: number }, N = 240): Strip {
  const dist = Math.hypot(X, Y);
  const mk = (ok: boolean, p: number[], it: number, res: number, message: string): Strip => { const c = integrate(p[0], p[1], 0, p[2], 1, N); return { ok, px: p[0], py: p[1], om0: p[2], curve: c, energy: bendingEnergy(c), residual: res, force: Math.hypot(p[0], p[1]), iterations: it, message }; };
  if (dist >= 1) return mk(false, [0, 0, 0], 0, dist - 1, 'The rod is 1 long and cannot stretch, so it cannot reach a point that far away.');
  if (Math.abs(Y) < 1e-14 && Math.abs(X - 1) < 1e-14) return mk(true, [0, 0, 0], 0, 0, 'Straight, no force needed.');
  const res = (p: number[]) => { const c = integrate(p[0], p[1], 0, p[2], 1, N); return [c.x[N] - X, c.y[N] - Y, c.om[N]]; };
  let p = guess ? [guess.px, guess.py, guess.om0] : [0, 0, 0];
  if (!guess) { // a decent start: a nearly straight rod that must shorten by (1 - dist) bends like a clamped-pinned column
    const sh = 1 - X, amp = Math.sqrt(Math.max(0, sh)) * 2.0; p = [20.19 * (1 + 0.5 * sh), 0, 0]; p[1] = Y === 0 ? 0.02 : 20 * Math.sign(Y) * Math.min(1, Math.abs(Y) * 3); p[2] = -Math.sign(Y || 1) * amp * 0.5;
  }
  let r = res(p), it = 0;
  const norm = (v: number[]) => Math.hypot(v[0], v[1], v[2]);
  for (; it < 60 && norm(r) > 1e-11; it++) {
    const J: number[][] = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
    for (let j = 0; j < 3; j++) { const h = 1e-6 * Math.max(1, Math.abs(p[j])); const q = p.slice(); q[j] += h; const rq = res(q); for (let i = 0; i < 3; i++) J[i][j] = (rq[i] - r[i]) / h; }
    const d = solve3(J, r.map((v) => -v)); if (!d) break;
    let t = 1, nr = r, np = p;
    for (let tries = 0; tries < 12; tries++) { np = p.map((v, i) => v + t * d[i]); nr = res(np); if (norm(nr) < norm(r) * (1 - 1e-4 * t) || norm(nr) < 1e-11) break; t /= 2; }
    if (!(norm(nr) < norm(r))) break; p = np; r = nr;
  }
  const ok = norm(r) < 1e-8 && p.every(Number.isFinite);
  return mk(ok, p, it, norm(r), ok ? '' : 'No shape was found near the last one. Move the point more slowly, or it may be a spot where the rod can take two shapes.');
}
function solve3(A: number[][], b: number[]): number[] | null {
  const M = A.map((r, i) => [...r, b[i]]);
  for (let c = 0; c < 3; c++) {
    let piv = c; for (let r = c + 1; r < 3; r++) if (Math.abs(M[r][c]) > Math.abs(M[piv][c])) piv = r;
    if (Math.abs(M[piv][c]) < 1e-14) return null; [M[c], M[piv]] = [M[piv], M[c]];
    for (let r = 0; r < 3; r++) if (r !== c) { const f = M[r][c] / M[c][c]; for (let k = c; k < 4; k++) M[r][k] -= f * M[c][k]; }
  }
  return [M[0][3] / M[0][0], M[1][3] / M[1][1], M[2][3] / M[2][2]];
}
