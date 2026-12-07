// Curves from control points: Bezier (de Casteljau and Bernstein), B-splines (Cox-de Boor), NURBS (exact circle),
// Catmull-Rom (uniform, centripetal), interpolating cubic splines, and polynomial interpolation (Runge phenomenon).
// Pure maths, no DOM.

export type P = [number, number];
const lerp = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

/** de Casteljau: repeated linear interpolation. levels[0] is the control polygon, the last level is the single point. */
export function deCasteljau(pts: P[], t: number): { pt: P; levels: P[][] } {
  const levels: P[][] = [pts.map((p) => [p[0], p[1]] as P)];
  while (levels[levels.length - 1].length > 1) { const L = levels[levels.length - 1]; levels.push(L.slice(1).map((p, i) => lerp(L[i], p, t))); }
  return { pt: levels[levels.length - 1][0], levels };
}
export const binom = (n: number, k: number) => { let r = 1; for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i; return Math.round(r); };
/** Bernstein form: sum of C(n,i) t^i (1-t)^(n-i) P_i. Same curve as de Casteljau. */
export function bernstein(pts: P[], t: number): P {
  const n = pts.length - 1; let x = 0, y = 0;
  for (let i = 0; i <= n; i++) { const b = binom(n, i) * Math.pow(t, i) * Math.pow(1 - t, n - i); x += b * pts[i][0]; y += b * pts[i][1]; }
  return [x, y];
}
/** Derivative of a Bezier curve (a Bezier curve of degree n-1 with points n (P_{i+1} - P_i)). */
export function bezierDerivative(pts: P[], t: number): P {
  const n = pts.length - 1; if (n < 1) return [0, 0];
  const d = pts.slice(1).map((p, i) => [n * (p[0] - pts[i][0]), n * (p[1] - pts[i][1])] as P);
  return deCasteljau(d, t).pt;
}
/** Curvature of a Bezier curve at t, (x'y'' - y'x'')/|v|^3; 0 where the speed is zero. */
export function bezierCurvature(pts: P[], t: number): number {
  const v = bezierDerivative(pts, t); const n = pts.length - 1; if (n < 2) return 0;
  const d1 = pts.slice(1).map((p, i) => [n * (p[0] - pts[i][0]), n * (p[1] - pts[i][1])] as P);
  const a = bezierDerivative(d1, t).map((c) => c * 1) as P; // derivative of the derivative curve
  const sp = Math.hypot(v[0], v[1]); return sp < 1e-12 ? 0 : (v[0] * a[1] - v[1] * a[0]) / (sp * sp * sp);
}

// ---- B-splines and NURBS ----
/** Clamped uniform knot vector for n control points and degree p (needs n >= p + 1). */
export function clampedKnots(n: number, p: number): number[] {
  const m = n + p + 1, U: number[] = []; const inner = n - p;
  for (let i = 0; i < m; i++) U.push(i <= p ? 0 : i >= n ? 1 : (i - p) / inner);
  return U;
}
export function uniformKnots(n: number, p: number): number[] { return Array.from({ length: n + p + 1 }, (_, i) => i / (n + p)); }
export function findSpan(n: number, p: number, u: number, U: number[]): number {
  if (u >= U[n]) return n - 1; if (u <= U[p]) return p;
  let lo = p, hi = n, mid = (lo + hi) >> 1; while (u < U[mid] || u >= U[mid + 1]) { if (u < U[mid]) hi = mid; else lo = mid; mid = (lo + hi) >> 1; }
  return mid;
}
/** The p+1 nonzero basis functions N_{span-p..span,p}(u) (Cox-de Boor, NURBS Book A2.2). */
export function basisFuns(span: number, u: number, p: number, U: number[]): number[] {
  const N = new Array(p + 1).fill(0), left = new Array(p + 1).fill(0), right = new Array(p + 1).fill(0); N[0] = 1;
  for (let j = 1; j <= p; j++) {
    left[j] = u - U[span + 1 - j]; right[j] = U[span + j] - u; let saved = 0;
    for (let r = 0; r < j; r++) { const d = right[r + 1] + left[j - r]; const tmp = d === 0 ? 0 : N[r] / d; N[r] = saved + right[r + 1] * tmp; saved = left[j - r] * tmp; }
    N[j] = saved;
  }
  return N;
}
/** Point on a B-spline of degree p with knots U. */
export function bsplinePoint(P: P[], p: number, U: number[], u: number): P {
  const n = P.length, s = findSpan(n, p, u, U), N = basisFuns(s, u, p, U); let x = 0, y = 0;
  for (let i = 0; i <= p; i++) { x += N[i] * P[s - p + i][0]; y += N[i] * P[s - p + i][1]; } return [x, y];
}
/** Point on a NURBS curve: the weighted B-spline divided by the weight curve. */
export function nurbsPoint(P: P[], w: number[], p: number, U: number[], u: number): P {
  const n = P.length, s = findSpan(n, p, u, U), N = basisFuns(s, u, p, U); let x = 0, y = 0, d = 0;
  for (let i = 0; i <= p; i++) { const k = s - p + i, b = N[i] * w[k]; x += b * P[k][0]; y += b * P[k][1]; d += b; }
  return d === 0 ? [NaN, NaN] : [x / d, y / d];
}
export const domain = (U: number[], p: number): [number, number] => [U[p], U[U.length - 1 - p]];
/** The exact circle of radius r as a degree-2 NURBS: a square of 9 control points with weights 1 and sqrt(2)/2. */
export function circleNurbs(r = 1): { P: P[]; w: number[]; p: number; U: number[] } {
  const s = Math.SQRT1_2;
  const P: P[] = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1], [1, 0]].map(([a, b]) => [a * r, b * r] as P);
  return { P, w: [1, s, 1, s, 1, s, 1, s, 1], p: 2, U: [0, 0, 0, 0.25, 0.25, 0.5, 0.5, 0.75, 0.75, 1, 1, 1] };
}
/** Number of knot repeats (multiplicity) at each distinct knot, to explain lost smoothness: a curve is C^(p - mult) there. */
export function multiplicities(U: number[]): { u: number; mult: number }[] {
  const out: { u: number; mult: number }[] = []; for (const u of U) { const l = out[out.length - 1]; if (l && Math.abs(l.u - u) < 1e-12) l.mult++; else out.push({ u, mult: 1 }); } return out;
}

// ---- Catmull-Rom ----
/** One Catmull-Rom segment between P1 and P2 (Barry-Goldman form), alpha 0 = uniform, 0.5 = centripetal, 1 = chordal. t in [0,1]. */
export function catmullRomSegment(P0: P, P1: P, P2: P, P3: P, alpha: number, t: number): P {
  const d = (a: P, b: P) => { const v = Math.hypot(b[0] - a[0], b[1] - a[1]); return Math.max(Math.pow(v, alpha), 1e-9); };
  const t0 = 0, t1 = t0 + d(P0, P1), t2 = t1 + d(P1, P2), t3 = t2 + d(P2, P3), u = t1 + t * (t2 - t1);
  const m = (A: P, B: P, ta: number, tb: number): P => lerp(A, B, (u - ta) / (tb - ta));
  const A1 = m(P0, P1, t0, t1), A2 = m(P1, P2, t1, t2), A3 = m(P2, P3, t2, t3);
  const B1 = m(A1, A2, t0, t2), B2 = m(A2, A3, t1, t3); return m(B1, B2, t1, t2);
}
/** Cubic Bezier control points (4) for the Catmull-Rom segment P1..P2, exactly equal to catmullRomSegment. */
export function catmullRomBezier(P0: P, P1: P, P2: P, P3: P, alpha: number): P[] {
  const d = (a: P, b: P) => Math.max(Math.pow(Math.hypot(b[0] - a[0], b[1] - a[1]), alpha), 1e-9);
  const d1 = d(P0, P1), d2 = d(P1, P2), d3 = d(P2, P3);
  const m1: P = [0, 1].map((k) => (P1[k] - P0[k]) / d1 - (P2[k] - P0[k]) / (d1 + d2) + (P2[k] - P1[k]) / d2) as P;
  const m2: P = [0, 1].map((k) => (P2[k] - P1[k]) / d2 - (P3[k] - P1[k]) / (d2 + d3) + (P3[k] - P2[k]) / d3) as P;
  return [P1, [P1[0] + (m1[0] * d2) / 3, P1[1] + (m1[1] * d2) / 3], [P2[0] - (m2[0] * d2) / 3, P2[1] - (m2[1] * d2) / 3], P2];
}
/** Bezier segments of a Catmull-Rom spline through the points (ends are mirrored; closed wraps round). */
export function catmullRomSegments(pts: P[], alpha: number, closed: boolean): P[][] {
  const n = pts.length, segs: P[][] = []; if (n < 2) return segs;
  const get = (i: number): P => { if (closed) return pts[((i % n) + n) % n]; if (i < 0) return [2 * pts[0][0] - pts[1][0], 2 * pts[0][1] - pts[1][1]]; if (i >= n) return [2 * pts[n - 1][0] - pts[n - 2][0], 2 * pts[n - 1][1] - pts[n - 2][1]]; return pts[i]; };
  const cnt = closed ? n : n - 1; for (let i = 0; i < cnt; i++) segs.push(catmullRomBezier(get(i - 1), get(i), get(i + 1), get(i + 2), alpha));
  return segs;
}

// ---- interpolating cubic splines in one variable ----
export type Spline1 = { x: number[]; y: number[]; M: number[]; at: (x: number) => number; d1: (x: number) => number; d2: (x: number) => number };
/** Cubic spline through (x_i, y_i). bc = 'natural' (second derivative 0 at the ends), 'clamped' (given end slopes) or 'notaknot'. */
export function cubicSpline(x: number[], y: number[], bc: 'natural' | 'clamped' | 'notaknot' = 'natural', s0 = 0, s1 = 0): Spline1 {
  const n = x.length, h = x.slice(1).map((v, i) => v - x[i]);
  // unknowns: second derivatives M_i; tridiagonal-ish, solved densely with Gaussian elimination for n up to a few hundred
  const A = Array.from({ length: n }, () => new Array(n).fill(0)), r = new Array(n).fill(0);
  for (let i = 1; i < n - 1; i++) { A[i][i - 1] = h[i - 1]; A[i][i] = 2 * (h[i - 1] + h[i]); A[i][i + 1] = h[i]; r[i] = 6 * ((y[i + 1] - y[i]) / h[i] - (y[i] - y[i - 1]) / h[i - 1]); }
  if (n === 2) { A[0][0] = 1; A[1][1] = 1; }
  else if (bc === 'natural') { A[0][0] = 1; A[n - 1][n - 1] = 1; }
  else if (bc === 'clamped') { A[0][0] = 2 * h[0]; A[0][1] = h[0]; r[0] = 6 * ((y[1] - y[0]) / h[0] - s0); A[n - 1][n - 1] = 2 * h[n - 2]; A[n - 1][n - 2] = h[n - 2]; r[n - 1] = 6 * (s1 - (y[n - 1] - y[n - 2]) / h[n - 2]); }
  else if (n >= 4) { // third derivative continuous across x_1 and x_{n-2}
    A[0][0] = h[1]; A[0][1] = -(h[0] + h[1]); A[0][2] = h[0]; A[n - 1][n - 1] = h[n - 3]; A[n - 1][n - 2] = -(h[n - 3] + h[n - 2]); A[n - 1][n - 3] = h[n - 2];
  } else { A[0][0] = 1; A[n - 1][n - 1] = 1; }
  const M = solveDense(A, r);
  const seg = (v: number) => { let lo = 0, hi = n - 2; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (x[m] <= v) lo = m; else hi = m - 1; } return lo; };
  const at = (v: number) => { const i = seg(v), hi = h[i], a = (x[i + 1] - v) / hi, b = (v - x[i]) / hi; return a * y[i] + b * y[i + 1] + ((a * a * a - a) * M[i] + (b * b * b - b) * M[i + 1]) * hi * hi / 6; };
  const d1 = (v: number) => { const i = seg(v), hi = h[i], a = (x[i + 1] - v) / hi, b = (v - x[i]) / hi; return (y[i + 1] - y[i]) / hi - ((3 * a * a - 1) * M[i] - (3 * b * b - 1) * M[i + 1]) * hi / 6; };
  const d2 = (v: number) => { const i = seg(v), hi = h[i]; return M[i] * (x[i + 1] - v) / hi + M[i + 1] * (v - x[i]) / hi; };
  return { x, y, M, at, d1, d2 };
}
function solveDense(A: number[][], b: number[]): number[] {
  const n = b.length, M = A.map((r, i) => [...r, b[i]]);
  for (let c = 0; c < n; c++) { let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r; [M[c], M[p]] = [M[p], M[c]]; const d = M[c][c] || 1e-300; for (let r = c + 1; r < n; r++) { const k = M[r][c] / d; if (k) for (let j = c; j <= n; j++) M[r][j] -= k * M[c][j]; } }
  const x = new Array(n).fill(0); for (let r = n - 1; r >= 0; r--) { let s = M[r][n]; for (let j = r + 1; j < n; j++) s -= M[r][j] * x[j]; x[r] = s / (M[r][r] || 1e-300); } return x;
}
/** A closed or open interpolating spline through 2D points: x(s) and y(s) are cubic splines in the chord-length (alpha 1), centripetal (0.5) or uniform (0) parameter. */
export function interpolatingCurve(pts: P[], alpha = 0.5, bc: 'natural' | 'notaknot' = 'natural'): { at: (s: number) => P; s0: number; s1: number } {
  const s = [0]; for (let i = 1; i < pts.length; i++) s.push(s[i - 1] + Math.max(Math.pow(Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]), alpha), 1e-9));
  const X = cubicSpline(s, pts.map((p) => p[0]), bc), Y = cubicSpline(s, pts.map((p) => p[1]), bc);
  return { at: (v) => [X.at(v), Y.at(v)], s0: 0, s1: s[s.length - 1] };
}

// ---- polynomial interpolation and the Runge phenomenon ----
export const equispaced = (n: number, a = -1, b = 1) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
export const chebyshevNodes = (n: number, a = -1, b = 1) => Array.from({ length: n + 1 }, (_, i) => (a + b) / 2 + ((b - a) / 2) * Math.cos((Math.PI * (n - i)) / n));
/** Barycentric interpolation through (nodes, values), stable even for 100 nodes when the nodes are Chebyshev. */
export function barycentric(xs: number[], ys: number[]): (x: number) => number {
  const n = xs.length; const w = new Array(n).fill(1);
  for (let j = 0; j < n; j++) for (let k = 0; k < n; k++) if (k !== j) w[j] /= xs[j] - xs[k];
  return (x) => { let num = 0, den = 0; for (let j = 0; j < n; j++) { const d = x - xs[j]; if (d === 0) return ys[j]; const t = w[j] / d; num += t * ys[j]; den += t; } return num / den; };
}
export const runge = (x: number) => 1 / (1 + 25 * x * x);
/** Largest |f - g| over a fine grid (default 4001 points). */
export function maxError(f: (x: number) => number, g: (x: number) => number, a: number, b: number, N = 4001): number {
  let m = 0; for (let i = 0; i < N; i++) { const x = a + ((b - a) * i) / (N - 1); const e = Math.abs(f(x) - g(x)); if (e > m || isNaN(e)) m = e; } return m;
}
/** Lebesgue constant: how much the worst interpolation can amplify the data error. */
export function lebesgue(xs: number[], N = 4001): number {
  const n = xs.length; const w = new Array(n).fill(1); for (let j = 0; j < n; j++) for (let k = 0; k < n; k++) if (k !== j) w[j] /= xs[j] - xs[k];
  const a = xs[0], b = xs[n - 1]; let L = 0;
  for (let i = 0; i < N; i++) { const x = a + ((b - a) * i) / (N - 1); let den = 0, num = 0, hit = false; for (let j = 0; j < n; j++) { const d = x - xs[j]; if (d === 0) { hit = true; break; } const t = w[j] / d; den += t; num += Math.abs(t); } if (!hit) L = Math.max(L, num / Math.abs(den)); }
  return L;
}
/** The exact Bezier-vs-SVG path string for a list of cubic Bezier segments (each [P0,P1,P2,P3]), or a polyline for anything else. */
export function svgPath(segs: P[][], digits = 2): string {
  const f = (v: number) => (+v.toFixed(digits)).toString(); let d = '';
  segs.forEach((s, i) => { if (i === 0 || Math.hypot(s[0][0] - segs[i - 1][segs[i - 1].length - 1][0], s[0][1] - segs[i - 1][segs[i - 1].length - 1][1]) > 1e-9) d += `M${f(s[0][0])} ${f(s[0][1])}`; if (s.length === 4) d += `C${f(s[1][0])} ${f(s[1][1])} ${f(s[2][0])} ${f(s[2][1])} ${f(s[3][0])} ${f(s[3][1])}`; else if (s.length === 3) d += `Q${f(s[1][0])} ${f(s[1][1])} ${f(s[2][0])} ${f(s[2][1])}`; else for (let k = 1; k < s.length; k++) d += `L${f(s[k][0])} ${f(s[k][1])}`; });
  return d;
}
