// #T1369 Calculus of variations: stationary curves of S[y] = integral of L(x, y, y') dx. Pure maths, no DOM.
// A typed L is solved two ways: by discretising the action and applying Newton's method to "slope of S = 0",
// and by shooting on the Euler-Lagrange equation d/dx(L_p) - L_y = 0 with RK4 (p stands for y').

export type Lag = (x: number, y: number, p: number) => number;
const G = 9.80665;

/** Partial derivatives of L at a point by central differences (steps chosen from the size of the arguments). */
export function partials(L: Lag, x: number, y: number, p: number) {
  const hx = 1e-4 * Math.max(1, Math.abs(x)), hy = 1e-4 * Math.max(1, Math.abs(y)), hp = 1e-4 * Math.max(1, Math.abs(p));
  const f0 = L(x, y, p);
  const Ly = (L(x, y + hy, p) - L(x, y - hy, p)) / (2 * hy), Lp = (L(x, y, p + hp) - L(x, y, p - hp)) / (2 * hp), Lx = (L(x + hx, y, p) - L(x - hx, y, p)) / (2 * hx);
  const Lyy = (L(x, y + hy, p) - 2 * f0 + L(x, y - hy, p)) / (hy * hy), Lpp = (L(x, y, p + hp) - 2 * f0 + L(x, y, p - hp)) / (hp * hp);
  const Lyp = (L(x, y + hy, p + hp) - L(x, y + hy, p - hp) - L(x, y - hy, p + hp) + L(x, y - hy, p - hp)) / (4 * hy * hp);
  const Lpx = (L(x + hx, y, p + hp) - L(x + hx, y, p - hp) - L(x - hx, y, p + hp) + L(x - hx, y, p - hp)) / (4 * hx * hp);
  return { Lx, Ly, Lp, Lyy, Lpp, Lyp, Lpx };
}

/** S[y] on nodes x_i, y_i with the midpoint rule: sum of h L(x_mid, y_mid, slope). */
export function action(L: Lag, x: ArrayLike<number>, y: ArrayLike<number>): number {
  let s = 0; for (let i = 0; i < x.length - 1; i++) { const h = x[i + 1] - x[i]; s += h * L((x[i] + x[i + 1]) / 2, (y[i] + y[i + 1]) / 2, (y[i + 1] - y[i]) / h); } return s;
}

export type Solved = { x: Float64Array; y: Float64Array; ok: boolean; iters: number; why: string; S: number };
/** Stationary polygon with y(a) = A and y(b) = B and n pieces: damped Newton on the tridiagonal system "gradient of S = 0". */
export function solveDirect(L: Lag, a: number, b: number, A: number, B: number, n = 200, guess?: (x: number) => number): Solved {
  const x = new Float64Array(n + 1), y = new Float64Array(n + 1), h = (b - a) / n;
  for (let i = 0; i <= n; i++) { x[i] = a + i * h; y[i] = guess ? guess(x[i]) : A + (B - A) * i / n; }
  y[0] = A; y[n] = B;
  const grad = (yy: Float64Array) => {
    const g = new Float64Array(n + 1);
    const lp: number[] = [], ly: number[] = [];
    for (let i = 0; i < n; i++) { const q = partials1(L, (x[i] + x[i + 1]) / 2, (yy[i] + yy[i + 1]) / 2, (yy[i + 1] - yy[i]) / h); lp.push(q.Lp); ly.push(q.Ly); }
    for (let i = 1; i < n; i++) g[i] = (h / 2 * ly[i - 1] + lp[i - 1]) + (h / 2 * ly[i] - lp[i]); // d/dy_i of the two pieces that touch node i
    return g;
  };
  const norm = (g: Float64Array) => { let m = 0; for (let i = 1; i < n; i++) m = Math.max(m, Math.abs(g[i])); return m; };
  let g = grad(y), ng = norm(g), iters = 0; if (!Number.isFinite(ng)) return { x, y, ok: false, iters, why: 'L is not a number somewhere along the straight line between the ends (try other end values, or a different start curve).', S: NaN };
  const scale = Math.max(1, ...Array.from(g, Math.abs));
  for (; iters < 60 && ng > 1e-11 * scale; iters++) {
    // Hessian (tridiagonal): from the second partials of L on each piece
    const dg = new Float64Array(n + 1), up = new Float64Array(n + 1);
    for (let i = 0; i < n; i++) {
      const q = partials(L, (x[i] + x[i + 1]) / 2, (y[i] + y[i + 1]) / 2, (y[i + 1] - y[i]) / h);
      const sjj = h / 4 * q.Lyy - q.Lyp + q.Lpp / h, sj1 = h / 4 * q.Lyy - q.Lpp / h, s11 = h / 4 * q.Lyy + q.Lyp + q.Lpp / h;
      dg[i] += sjj; dg[i + 1] += s11; up[i] = sj1;
    }
    // Thomas algorithm for the interior nodes 1..n-1: dg[i] d_i + up[i-1] d_{i-1} + up[i] d_{i+1} = -g[i]
    const m = n - 1, cp = new Float64Array(m), dp = new Float64Array(m); let bad = false;
    for (let k = 0; k < m; k++) {
      const i = k + 1; const lo = k > 0 ? up[i - 1] : 0; const den = dg[i] - (k > 0 ? lo * cp[k - 1] : 0); if (Math.abs(den) < 1e-14 || !Number.isFinite(den)) { bad = true; break; }
      cp[k] = k < m - 1 ? up[i] / den : 0; dp[k] = (-g[i] - (k > 0 ? lo * dp[k - 1] : 0)) / den;
    }
    if (bad) return { x, y, ok: false, iters, why: 'The second derivative of L with respect to y\' is zero (or the system is singular): the Euler-Lagrange equation does not determine the curve, or the ends sit at a conjugate point.', S: action(L, x, y) };
    const d = new Float64Array(m); d[m - 1] = dp[m - 1]; for (let k = m - 2; k >= 0; k--) d[k] = dp[k] - cp[k] * d[k + 1];
    let t = 1, done = false;
    for (let tries = 0; tries < 30 && !done; tries++) {
      const y2 = Float64Array.from(y); for (let k = 0; k < m; k++) y2[k + 1] += t * d[k];
      const g2 = grad(y2), n2 = norm(g2);
      if (Number.isFinite(n2) && n2 < ng * (1 - 1e-4 * t)) { y.set(y2); g = g2; ng = n2; done = true; } else t /= 2;
    }
    if (!done) break;
  }
  const ok = ng <= 1e-8 * scale + 1e-10 && Number.isFinite(ng);
  return { x, y, ok, iters, why: ok ? '' : 'Newton\'s method stalled: there may be no stationary curve between these ends (or the start curve is too far from it).', S: action(L, x, y) };
}
function partials1(L: Lag, x: number, y: number, p: number) {
  const hy = 1e-6 * Math.max(1, Math.abs(y)), hp = 1e-6 * Math.max(1, Math.abs(p));
  return { Ly: (L(x, y + hy, p) - L(x, y - hy, p)) / (2 * hy), Lp: (L(x, y, p + hp) - L(x, y, p - hp)) / (2 * hp) };
}

/** Euler-Lagrange residual d/dx(L_p) - L_y along a curve (max over interior points); a stationary curve gives about 0. */
export function elResidual(L: Lag, x: ArrayLike<number>, y: ArrayLike<number>): number {
  const n = x.length - 1; const lp: number[] = [], ly: number[] = [], xm: number[] = [];
  for (let i = 0; i < n; i++) { const h = x[i + 1] - x[i]; const q = partials1(L, (x[i] + x[i + 1]) / 2, (y[i] + y[i + 1]) / 2, (y[i + 1] - y[i]) / h); lp.push(q.Lp); ly.push(q.Ly); xm.push((x[i] + x[i + 1]) / 2); }
  let m = 0; for (let i = 1; i < n; i++) { const dl = (lp[i] - lp[i - 1]) / (xm[i] - xm[i - 1]); const lyv = (ly[i] + ly[i - 1]) / 2; m = Math.max(m, Math.abs(dl - lyv)); } return m;
}
/** Range of L_pp (the Legendre condition: positive all along a curve means a local minimum candidate, negative a maximum candidate). */
export function legendre(L: Lag, x: ArrayLike<number>, y: ArrayLike<number>): { min: number; max: number; kind: 'minimum' | 'maximum' | 'mixed' | 'zero' } {
  let mn = Infinity, mx = -Infinity;
  for (let i = 0; i < x.length - 1; i++) { const h = x[i + 1] - x[i]; const q = partials(L, (x[i] + x[i + 1]) / 2, (y[i] + y[i + 1]) / 2, (y[i + 1] - y[i]) / h); mn = Math.min(mn, q.Lpp); mx = Math.max(mx, q.Lpp); }
  const tol = 1e-5 * Math.max(1, Math.abs(mn), Math.abs(mx));
  return { min: mn, max: mx, kind: Math.abs(mn) < tol && Math.abs(mx) < tol ? 'zero' : mn > tol ? 'minimum' : mx < -tol ? 'maximum' : 'mixed' };
}

/** Shooting: solve y'' = (L_y - L_px - L_py y') / L_pp from y(a) = A with slope s, and find s so that y(b) = B (secant method). */
export function shoot(L: Lag, a: number, b: number, A: number, B: number, n = 400): { x: Float64Array; y: Float64Array; slope: number; ok: boolean } {
  const x = new Float64Array(n + 1), h = (b - a) / n; for (let i = 0; i <= n; i++) x[i] = a + i * h;
  const f = (xx: number, y: number, p: number) => { const q = partials(L, xx, y, p); return (q.Ly - q.Lpx - q.Lyp * p) / q.Lpp; };
  const run = (s: number) => {
    const y = new Float64Array(n + 1); y[0] = A; let yy = A, p = s;
    for (let i = 0; i < n; i++) {
      const xx = x[i], k1y = p, k1p = f(xx, yy, p), k2y = p + h / 2 * k1p, k2p = f(xx + h / 2, yy + h / 2 * k1y, k2y), k3y = p + h / 2 * k2p, k3p = f(xx + h / 2, yy + h / 2 * k2y, k3y), k4y = p + h * k3p, k4p = f(xx + h, yy + h * k3y, k4y);
      yy += h / 6 * (k1y + 2 * k2y + 2 * k3y + k4y); p += h / 6 * (k1p + 2 * k2p + 2 * k3p + k4p); y[i + 1] = yy;
    }
    return y;
  };
  let s0 = (B - A) / (b - a), s1 = s0 + 0.5, f0 = run(s0)[n] - B, f1 = run(s1)[n] - B;
  for (let it = 0; it < 60 && Math.abs(f1) > 1e-11 * Math.max(1, Math.abs(B)); it++) { if (f1 === f0) break; const s2 = s1 - f1 * (s1 - s0) / (f1 - f0); s0 = s1; f0 = f1; s1 = s2; f1 = run(s1)[n] - B; if (!Number.isFinite(f1)) break; }
  const y = run(s1); return { x, y, slope: s1, ok: Number.isFinite(f1) && Math.abs(f1) < 1e-8 * Math.max(1, Math.abs(B)) };
}

/** Action along a trial curve y* + eps eta, with eta = sin(k pi (x-a)/(b-a)): zero at both ends. */
export function trialAction(L: Lag, x: ArrayLike<number>, y: ArrayLike<number>, eps: number, mode: number): number {
  const a = x[0], b = x[x.length - 1]; const z = new Float64Array(x.length); for (let i = 0; i < x.length; i++) z[i] = y[i] + eps * Math.sin(mode * Math.PI * (x[i] - a) / (b - a)); return action(L, x, z);
}

// ---------- brachistochrone ----------
export type Cycloid = { a: number; theta: number; time: number };
/** Cycloid x = a (th - sin th), y = a (1 - cos th) (y measured downwards) from the origin through (X, Y), X, Y > 0. Time = th sqrt(a/g). */
export function cycloidThrough(X: number, Y: number, g = G): Cycloid {
  const target = X / Y; const f = (t: number) => (t - Math.sin(t)) / (1 - Math.cos(t)); let lo = 1e-6, hi = 2 * Math.PI - 1e-9;
  for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (f(m) < target) lo = m; else hi = m; }
  const th = (lo + hi) / 2, a = Y / (1 - Math.cos(th)); return { a, theta: th, time: th * Math.sqrt(a / g) };
}
export const cycloidPoint = (c: Cycloid, th: number): [number, number] => [c.a * (th - Math.sin(th)), c.a * (1 - Math.cos(th))];
/** Time of a straight chute from the origin to (X, Y): sqrt(2 (X^2 + Y^2) / (g Y)). */
export const straightTime = (X: number, Y: number, g = G) => Math.sqrt(2 * (X * X + Y * Y) / (g * Y));
/** Time of a bead down a polyline (y downwards, start at rest at the first point, no friction): exact for straight pieces, sum of 2 l / (v1 + v2). */
export function pathTime(px: ArrayLike<number>, py: ArrayLike<number>, g = G): number {
  let t = 0; const y0 = py[0]; for (let i = 0; i < px.length - 1; i++) { const l = Math.hypot(px[i + 1] - px[i], py[i + 1] - py[i]); const v1 = Math.sqrt(2 * g * Math.max(0, py[i] - y0)), v2 = Math.sqrt(2 * g * Math.max(0, py[i + 1] - y0)); if (v1 + v2 > 0) t += 2 * l / (v1 + v2); } return t;
}
/** Cumulative times along a polyline, so a bead can be drawn at any moment. */
export function pathClock(px: ArrayLike<number>, py: ArrayLike<number>, g = G): Float64Array {
  const t = new Float64Array(px.length); const y0 = py[0]; for (let i = 0; i < px.length - 1; i++) { const l = Math.hypot(px[i + 1] - px[i], py[i + 1] - py[i]); const v1 = Math.sqrt(2 * g * Math.max(0, py[i] - y0)), v2 = Math.sqrt(2 * g * Math.max(0, py[i + 1] - y0)); t[i + 1] = t[i] + (v1 + v2 > 0 ? 2 * l / (v1 + v2) : 0); } return t;
}
export function pointAtTime(px: ArrayLike<number>, py: ArrayLike<number>, clock: Float64Array, t: number): [number, number] {
  const n = px.length - 1; if (t >= clock[n]) return [px[n], py[n]]; let lo = 0, hi = n; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (clock[m] <= t) lo = m; else hi = m; }
  const f = (t - clock[lo]) / Math.max(1e-300, clock[hi] - clock[lo]); return [px[lo] + f * (px[hi] - px[lo]), py[lo] + f * (py[hi] - py[lo])];
}

// ---------- hanging chain ----------
/**
 * Chain of length len hanging between (0, 0) and (d, h): y = a cosh((x - x0)/a) + c. Needs len > sqrt(d^2 + h^2).
 * `sag` is the greatest vertical distance from the straight chord down to the curve, the engineer's sag. It is largest
 * where the curve is parallel to the chord, at x = x0 + a asinh(h/d), whatever the height difference h.
 */
export function chain(d: number, h: number, len: number): { a: number; x0: number; c: number; sag: number } | null {
  const chord = Math.hypot(d, h); if (!(len > chord * (1 + 1e-12)) || !(d > 0)) return null;
  const r = Math.sqrt(len * len - h * h); // = 2 a sinh(d / (2a))
  const f = (a: number) => 2 * a * Math.sinh(d / (2 * a)) - r; let lo = 1e-6 * d, hi = 1e6 * d;
  // f decreases from huge (small a) towards d (large a); r > d here because len > chord
  if (!(r > d)) return null; for (let i = 0; i < 300; i++) { const m = Math.sqrt(lo * hi); if (f(m) > 0) lo = m; else hi = m; }
  const a = Math.sqrt(lo * hi); const x0 = d / 2 - a * Math.atanh(h / len); const c = -a * Math.cosh(x0 / a); // y(0) = 0
  const xs = x0 + a * Math.asinh(h / d); // where the curve is parallel to the chord
  const sag = (h * xs) / d - (a * Math.cosh((xs - x0) / a) + c);
  return { a, x0, c, sag };
}
export const chainY = (k: { a: number; x0: number; c: number }, x: number) => k.a * Math.cosh((x - k.x0) / k.a) + k.c;

// ---------- minimal surface of revolution (soap film between two rings) ----------
/** Rings of radius r at x = -h and x = +h. Solutions y = c cosh(x/c) with c cosh(h/c) = r. Returns both roots (wide-waisted/stable and narrow/unstable) or null when h/r is above the limit. */
export function catenoids(h: number, r: number): { stable: number; unstable: number } | null {
  const f = (u: number) => Math.cosh(u) / u; const target = r / h; const umin = 1.19967864025773; // minimum of cosh(u)/u: u tanh u = 1
  if (target < f(umin) * (1 - 1e-13)) return null;
  const bis = (lo: number, hi: number, inc: boolean) => { for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if ((f(m) < target) === inc) lo = m; else hi = m; } return (lo + hi) / 2; };
  const u1 = bis(1e-9, umin, false), u2 = bis(umin, 60, true); // u = h/c; small u means large c (stable)
  return { stable: h / u1, unstable: h / u2 };
}
/** Area of the catenoid y = c cosh(x/c) between x = -h and x = h: 2 pi c^2 (h/c + sinh(2h/c) / 2). */
export const catenoidArea = (c: number, h: number) => 2 * Math.PI * c * c * (h / c + Math.sinh(2 * h / c) / 2);
/** Critical h/r above which no catenoid exists, and the h/r where the catenoid area equals the two flat discs (Goldschmidt). */
export function goldschmidt(): { exists: number; equalArea: number } {
  const umin = 1.19967864025773, exists = umin / Math.cosh(umin); // h/r at the limit = u / cosh u
  const diff = (q: number) => { const k = catenoids(q, 1)!; return catenoidArea(k.stable, q) - 2 * Math.PI; }; let lo = 0.05, hi = exists - 1e-9;
  for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (diff(m) < 0) lo = m; else hi = m; }
  return { exists, equalArea: (lo + hi) / 2 };
}

// ---------- isoperimetric: longest area under a curve of fixed length ----------
/** Circular arc over a chord of length d with arc length len (d < len <= pi d / 2 for a minor arc; up to a full circle): half-angle phi solves sin(phi)/phi = d/len. */
export function arcOver(d: number, len: number): { phi: number; R: number; area: number } | null {
  if (!(len > d * (1 + 1e-12)) || len > Math.PI * d * 1.0000001 * 1e6) return null; const target = d / len; let lo = 1e-9, hi = Math.PI - 1e-9;
  for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (Math.sin(m) / m > target) lo = m; else hi = m; }
  const phi = (lo + hi) / 2, R = len / (2 * phi); return { phi, R, area: R * R * (phi - Math.sin(phi) * Math.cos(phi)) };
}
/** Triangle with base d and two equal slanted sides of total length len: area = d/2 sqrt((len/2)^2 - (d/2)^2). */
export const triangleArea = (d: number, len: number) => (d / 2) * Math.sqrt(Math.max(0, (len / 2) ** 2 - (d / 2) ** 2));
