// Curves from their curvature (the "natural equation" of a plane curve), no DOM.
// Given kappa(s) along the arc length s, the tangent angle is theta' = kappa and the point moves by (cos theta, sin theta) ds.
// Also: Fresnel integrals (the clothoid), turning number and closure, curvature of a hand-drawn polyline.
// Checked in tests/eqviz2/intrinsic-curves.mjs.

export type Traced = {
  s: Float64Array; x: Float64Array; y: Float64Array; theta: Float64Array; kappa: Float64Array;
};

const BIG = 1e7; // curvature this large counts as a pole
/** Integrate theta' = kappa(s), x' = cos theta, y' = sin theta from s0 to s1 with n classical RK4 steps. Non-finite kappa stops the curve early (the arrays are shortened). */
export function traceCurve(kappa: (s: number) => number, s0: number, s1: number, n = 2000, x0 = 0, y0 = 0, theta0 = 0): Traced {
  const h = (s1 - s0) / n;
  const s = new Float64Array(n + 1), x = new Float64Array(n + 1), y = new Float64Array(n + 1), th = new Float64Array(n + 1), k = new Float64Array(n + 1);
  let cs = s0, cx = x0, cy = y0, ct = theta0, m = 0;
  for (let i = 0; i <= n; i++) {
    const kk = kappa(cs);
    if (!Number.isFinite(kk) || Math.abs(kk) > BIG) break;
    s[i] = cs; x[i] = cx; y[i] = cy; th[i] = ct; k[i] = kk; m = i + 1;
    if (i === n) break;
    const ka = kk, kb = kappa(cs + h / 2), kc = kappa(cs + h);
    if (!Number.isFinite(kb) || !Number.isFinite(kc) || Math.abs(kb) > BIG || Math.abs(kc) > BIG) { break; }
    // RK4 on (theta, x, y); kappa does not depend on the state so theta is a Simpson integral.
    const t1 = ct, x1 = Math.cos(t1), y1 = Math.sin(t1);
    const t2 = ct + (h / 2) * ka, x2 = Math.cos(t2), y2 = Math.sin(t2);
    const t3 = ct + (h / 2) * kb, x3 = Math.cos(t3), y3 = Math.sin(t3);
    const t4 = ct + h * kb, x4 = Math.cos(t4), y4 = Math.sin(t4);
    cx += (h / 6) * (x1 + 2 * x2 + 2 * x3 + x4); cy += (h / 6) * (y1 + 2 * y2 + 2 * y3 + y4);
    ct += (h / 6) * (ka + 4 * kb + kc);
    cs += h;
  }
  return { s: s.slice(0, m), x: x.slice(0, m), y: y.slice(0, m), theta: th.slice(0, m), kappa: k.slice(0, m) };
}

export type Summary = {
  length: number; turning: number; turns: number; gap: number; angleGap: number; closed: boolean; turnsWhole: boolean;
  inflections: number; maxAbsKappa: number; selfCrossings: number; bbox: [number, number, number, number];
};

/** Orientation-free count of proper crossings between non-adjacent segments (brute force, thinned to at most 400 segments). */
export function selfCrossings(x: ArrayLike<number>, y: ArrayLike<number>): number {
  const n = x.length; if (n < 4) return 0;
  const step = Math.max(1, Math.ceil(n / 400)), px: number[] = [], py: number[] = [];
  for (let i = 0; i < n; i += step) { px.push(x[i]); py.push(y[i]); }
  if ((n - 1) % step) { px.push(x[n - 1]); py.push(y[n - 1]); }
  const m = px.length; let c = 0;
  const cr = (ax: number, ay: number, bx: number, by: number, cx: number, cy: number) => (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
  for (let i = 0; i + 1 < m; i++) for (let j = i + 2; j + 1 < m; j++) {
    const d1 = cr(px[i], py[i], px[i + 1], py[i + 1], px[j], py[j]), d2 = cr(px[i], py[i], px[i + 1], py[i + 1], px[j + 1], py[j + 1]);
    const d3 = cr(px[j], py[j], px[j + 1], py[j + 1], px[i], py[i]), d4 = cr(px[j], py[j], px[j + 1], py[j + 1], px[i + 1], py[i + 1]);
    if (d1 * d2 < 0 && d3 * d4 < 0) c++;
  }
  return c;
}

/** Totals for a traced curve. "closed" means the end meets the start (within tol of the length) with the same tangent direction. */
export function summarise(t: Traced, tol = 1e-3): Summary {
  const n = t.s.length;
  if (n < 2) return { length: 0, turning: 0, turns: 0, gap: 0, angleGap: 0, closed: false, turnsWhole: false, inflections: 0, maxAbsKappa: 0, selfCrossings: 0, bbox: [0, 0, 0, 0] };
  const length = t.s[n - 1] - t.s[0], turning = t.theta[n - 1] - t.theta[0], turns = turning / (2 * Math.PI);
  const gap = Math.hypot(t.x[n - 1] - t.x[0], t.y[n - 1] - t.y[0]);
  const frac = turns - Math.round(turns), angleGap = Math.abs(frac) * 2 * Math.PI;
  let inf = 0, mk = 0, x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (let i = 0; i < n; i++) {
    mk = Math.max(mk, Math.abs(t.kappa[i]));
    if (i && t.kappa[i - 1] * t.kappa[i] < 0) inf++;
    x0 = Math.min(x0, t.x[i]); x1 = Math.max(x1, t.x[i]); y0 = Math.min(y0, t.y[i]); y1 = Math.max(y1, t.y[i]);
  }
  const turnsWhole = angleGap < 1e-6 * Math.max(1, Math.abs(turning)) + 1e-9;
  const closed = gap <= tol * length && angleGap <= 1e-2 && n > 2;
  return { length, turning, turns, gap, angleGap, closed, turnsWhole, inflections: inf, maxAbsKappa: mk, selfCrossings: selfCrossings(t.x, t.y), bbox: [x0, y0, x1, y1] };
}

/** Fresnel integrals in the "curvature s" scaling: X(s) = integral of cos(t^2/2) dt, Y(s) = integral of sin(t^2/2) dt from 0 (the clothoid or Euler spiral).
 *  Power series up to |s| = 5, then Simpson steps fine enough for the fast oscillation. */
export function clothoidXY(s: number): [number, number] {
  const a = Math.abs(s), sg = s < 0 ? -1 : 1, lim = Math.min(a, 5), u = (lim * lim) / 2;
  let X = 0, Y = 0, px = lim, py = lim * u; // s u^(2n) / (2n)!  and  s u^(2n+1) / (2n+1)!
  for (let n = 0; n < 80; n++) {
    X += (n % 2 ? -1 : 1) * px / (4 * n + 1); Y += (n % 2 ? -1 : 1) * py / (4 * n + 3);
    px *= (u * u) / ((2 * n + 1) * (2 * n + 2)); py *= (u * u) / ((2 * n + 2) * (2 * n + 3));
  }
  if (a > 5) {
    const m = 2 * Math.ceil(((a - 5) * a * 60) / 2), h = (a - 5) / m;
    let sx = 0, sy = 0;
    for (let i = 0; i <= m; i++) {
      const t = 5 + i * h, w = i === 0 || i === m ? 1 : i % 2 ? 4 : 2, ph = (t * t) / 2;
      sx += w * Math.cos(ph); sy += w * Math.sin(ph);
    }
    X += (sx * h) / 3; Y += (sy * h) / 3;
  }
  return [sg * X, sg * Y];
}

/** The standard Fresnel integrals C(x), S(x) (argument scaled so the integrand is cos(pi t^2/2)). */
export function fresnelCS(x: number): [number, number] {
  const k = Math.sqrt(Math.PI), [X, Y] = clothoidXY(x * k);
  return [X / k, Y / k];
}

/** Limit point of the clothoid kappa = a s as s goes to infinity: (sqrt(pi/a)/2, sqrt(pi/a)/2): the spiral winds ever tighter round this point. */
export const clothoidLimit = (a: number) => Math.sqrt(Math.PI / a) / 2;

/** Exact point of the log-spiral kappa = 1/(b s), starting at s0 with tangent angle theta0 at (x0, y0): closed form with complex powers. */
export function logSpiralPoint(b: number, s0: number, s: number, x0 = 0, y0 = 0, theta0 = 0): [number, number] {
  // z(s) = z0 + e^{i theta0} * s0^(-i/b) * (s^(1+i/b) - s0^(1+i/b)) / (1 + i/b)
  const w = 1 / b, lr = Math.log(s / s0);
  // (s/s0)^(i w) = e^{i w ln(s/s0)}; s^(1+iw) s0^(-iw) = s * e^{i w ln(s/s0)}; s0^(1+iw) s0^(-iw) = s0
  const re = s * Math.cos(w * lr) - s0, im = s * Math.sin(w * lr);
  const den = 1 + w * w, qr = (re * 1 + im * w) / den, qi = (im * 1 - re * w) / den;
  const c = Math.cos(theta0), sn = Math.sin(theta0);
  return [x0 + c * qr - sn * qi, y0 + sn * qr + c * qi];
}

/** Curvature comb: for sampled points, the base point and the tip kappa*scale along the left normal. */
export function comb(t: Traced, scale: number, every = 1): { bx: number; by: number; tx: number; ty: number }[] {
  const out = [];
  for (let i = 0; i < t.s.length; i += every) {
    const nx = -Math.sin(t.theta[i]), ny = Math.cos(t.theta[i]);
    out.push({ bx: t.x[i], by: t.y[i], tx: t.x[i] + nx * t.kappa[i] * scale, ty: t.y[i] + ny * t.kappa[i] * scale });
  }
  return out;
}

/** Re-sample a polyline at equal arc length (m points), after a few passes of 3-point smoothing. */
export function resample(px: number[], py: number[], m: number, smooth = 3): { x: Float64Array; y: Float64Array } {
  let x = px.slice(), y = py.slice();
  for (let p = 0; p < smooth && x.length > 3; p++) {
    const nx = x.slice(), ny = y.slice();
    for (let i = 1; i + 1 < x.length; i++) { nx[i] = (x[i - 1] + 2 * x[i] + x[i + 1]) / 4; ny[i] = (y[i - 1] + 2 * y[i] + y[i + 1]) / 4; }
    x = nx; y = ny;
  }
  const cum = [0];
  for (let i = 1; i < x.length; i++) cum.push(cum[i - 1] + Math.hypot(x[i] - x[i - 1], y[i] - y[i - 1]));
  const L = cum[cum.length - 1], ox = new Float64Array(m), oy = new Float64Array(m);
  let j = 0;
  for (let i = 0; i < m; i++) {
    const d = (L * i) / (m - 1);
    while (j + 2 < cum.length && cum[j + 1] < d) j++;
    const seg = cum[j + 1] - cum[j], u = seg > 0 ? (d - cum[j]) / seg : 0;
    ox[i] = x[j] + u * (x[j + 1] - x[j]); oy[i] = y[j] + u * (y[j + 1] - y[j]);
  }
  return { x: ox, y: oy };
}

/** Signed curvature of an equally spaced polyline from the turning of the chords (kappa_i = dtheta / ds). Returns a Traced with theta unwrapped. */
export function curvatureOfPoints(x: ArrayLike<number>, y: ArrayLike<number>): Traced {
  const n = x.length, s = new Float64Array(n), th = new Float64Array(n), k = new Float64Array(n);
  const ang: number[] = [];
  for (let i = 0; i + 1 < n; i++) { ang.push(Math.atan2(y[i + 1] - y[i], x[i + 1] - x[i])); }
  for (let i = 1; i < ang.length; i++) { let d = ang[i] - ang[i - 1]; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; ang[i] = ang[i - 1] + d; }
  ang.push(ang[ang.length - 1]);
  for (let i = 1; i < n; i++) s[i] = s[i - 1] + Math.hypot(x[i] - x[i - 1], y[i] - y[i - 1]);
  for (let i = 0; i < n; i++) th[i] = ang[Math.min(i, ang.length - 1)];
  for (let i = 1; i + 1 < n; i++) k[i] = (th[i + 1] - th[i - 1]) / (s[i + 1] - s[i - 1] || 1);
  if (n > 2) { k[0] = k[1]; k[n - 1] = k[n - 2]; }
  return { s, x: Float64Array.from(x as ArrayLike<number>), y: Float64Array.from(y as ArrayLike<number>), theta: th, kappa: k };
}
