// Projective geometry helpers: homogeneous points and lines, Pascal, Brianchon, Desargues, Pappus,
// cross ratio, homographies from four point pairs, poles and polars. Plain TypeScript, no DOM.
export type V3 = [number, number, number];
export type P = [number, number];
export const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const dot3 = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const hp = (p: P): V3 => [p[0], p[1], 1];
const norm = (v: V3) => Math.hypot(v[0], v[1], v[2]);
export const unit = (v: V3): V3 => { const n = norm(v) || 1; return [v[0] / n, v[1] / n, v[2] / n]; };
/** Line through two points, or point where two lines meet (the same formula, which is the point of duality). */
export const join = (a: V3, b: V3): V3 => cross(a, b);
/** Back to the plane, or null when the point is at infinity (w is zero compared with x and y). */
export function toPlane(v: V3, eps = 1e-9): P | null { const n = Math.hypot(v[0], v[1]); if (Math.abs(v[2]) <= eps * (n + 1e-300) || !Number.isFinite(v[2])) return null; return [v[0] / v[2], v[1] / v[2]]; }
/** How far three points are from lying on one line: |det| / (the product of the lengths), 0 means collinear. */
export function collinearity(a: V3, b: V3, c: V3): number { const A = unit(a), B = unit(b), C = unit(c); return Math.abs(dot3(cross(A, B), C)); }
const det3 = (m: number[][]) => m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);

// ---------- conics: Pascal and Brianchon ----------
/** Point on an ellipse x^2/a^2 + y^2/b^2 = 1 at parameter t. */
export const onEllipse = (a: number, b: number, t: number): P => [a * Math.cos(t), b * Math.sin(t)];
/** Pascal: for hexagon P0..P5 the meets of opposite sides P0P1 & P3P4, P1P2 & P4P5, P2P3 & P5P0 are collinear. */
export function pascal(p: V3[]): { pts: V3[]; line: V3; off: number } {
  const L = (i: number, j: number) => join(p[i % 6], p[j % 6]);
  const pts = [cross(L(0, 1), L(3, 4)), cross(L(1, 2), L(4, 5)), cross(L(2, 3), L(5, 0))];
  return { pts, line: join(pts[0], pts[1]), off: collinearity(pts[0], pts[1], pts[2]) };
}
/** Tangent line to the ellipse at parameter t, as [a,b,c] with aX+bY+c=0. */
export const tangentEllipse = (a: number, b: number, t: number): V3 => [Math.cos(t) / a, Math.sin(t) / b, -1];
/** Brianchon: tangent lines T0..T5; the three diagonals joining opposite vertices of the hexagon they form are concurrent. */
export function brianchon(T: V3[]): { vertices: V3[]; diagonals: V3[]; common: V3; off: number } {
  const vertices = [0, 1, 2, 3, 4, 5].map((i) => cross(T[i], T[(i + 1) % 6]));
  const diagonals = [0, 1, 2].map((i) => join(vertices[i], vertices[i + 3]));
  return { vertices, diagonals, common: cross(diagonals[0], diagonals[1]), off: collinearity(diagonals[0], diagonals[1], diagonals[2]) };
}
// ---------- Desargues, Pappus ----------
/** Triangles ABC and A'B'C' perspective from O: sides BC & B'C', CA & C'A', AB & A'B' meet on one line. */
export function desargues(O: P, A: P, B: P, C: P, ta: number, tb: number, tc: number) {
  const mix = (X: P, t: number): P => [O[0] + t * (X[0] - O[0]), O[1] + t * (X[1] - O[1])];
  const A2 = mix(A, ta), B2 = mix(B, tb), C2 = mix(C, tc);
  const h = hp;
  const pts = [cross(join(h(B), h(C)), join(h(B2), h(C2))), cross(join(h(C), h(A)), join(h(C2), h(A2))), cross(join(h(A), h(B)), join(h(A2), h(B2)))];
  return { A2, B2, C2, pts, off: collinearity(pts[0], pts[1], pts[2]) };
}
/** Pappus: A1,A2,A3 on one line, B1,B2,B3 on another: the meets of AiBj and AjBi are collinear. */
export function pappus(A: P[], B: P[]) {
  const m = (i: number, j: number) => cross(join(hp(A[i]), hp(B[j])), join(hp(A[j]), hp(B[i])));
  const pts = [m(0, 1), m(0, 2), m(1, 2)];
  return { pts, off: collinearity(pts[0], pts[1], pts[2]) };
}
// ---------- cross ratio ----------
/** (A,B;C,D) = (AC * BD) / (BC * AD) for four numbers on a line. NaN when A = D or B = C, or the points coincide so it has no value. */
export function crossRatio(a: number, b: number, c: number, d: number): number {
  const den = (b - c) * (a - d);
  if (den === 0 || !Number.isFinite(den)) return NaN;
  return ((a - c) * (b - d)) / den;
}
/** Cross ratio of four lines through one centre, from the angles they make: (sin AC * sin BD) / (sin BC * sin AD). */
export function crossRatioAngles(a: number, b: number, c: number, d: number): number {
  const den = Math.sin(b - c) * Math.sin(a - d);
  if (Math.abs(den) < 1e-14) return NaN;
  return (Math.sin(a - c) * Math.sin(b - d)) / den;
}
/** Project the point (x, y0) of a horizontal line (the x axis by default) from centre O onto the line through Q with unit direction u; returns the position along that line from Q, or null if the ray is parallel to it (the image is then at infinity). */
export function perspectiveOnto(O: P, x: number, Q: P, u: P, y0 = 0): number | null {
  const d: P = [x - O[0], y0 - O[1]], cr = (a: P, b: P) => a[0] * b[1] - a[1] * b[0];
  const den = cr(d, u);
  if (Math.abs(den) < 1e-9 * (Math.hypot(...d) + 1e-300)) return null;
  return cr([Q[0] - O[0], Q[1] - O[1]], d) / den;
}
// ---------- homography ----------
export type Mat3 = number[][];
/** The 3x3 matrix H (up to scale) taking each src[i] to dst[i]. Returns null if three source or three target points are collinear (singular). */
export function homography(src: P[], dst: P[]): { H: Mat3; det: number } | null {
  for (const set of [src, dst]) for (let i = 0; i < 4; i++) { const t = [0, 1, 2, 3].filter((k) => k !== i).map((k) => hp(set[k])); const sc = Math.max(1e-12, ...set.map((p) => Math.hypot(p[0], p[1]))); if (collinearity(t[0], t[1], t[2]) * 1 < 1e-9 || Math.abs(dot3(cross(t[0], t[1]), t[2])) < 1e-9 * sc * sc) return null; }
  const A: number[][] = [];
  for (let i = 0; i < 4; i++) {
    const [x, y] = src[i], [u, v] = dst[i];
    A.push([x, y, 1, 0, 0, 0, -u * x, -u * y, u]);
    A.push([0, 0, 0, x, y, 1, -v * x, -v * y, v]);
  }
  for (let c = 0; c < 8; c++) {
    let p = c; for (let r = c + 1; r < 8; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
    if (Math.abs(A[p][c]) < 1e-12) return null;
    [A[c], A[p]] = [A[p], A[c]];
    for (let r = 0; r < 8; r++) if (r !== c) { const f = A[r][c] / A[c][c]; for (let k = c; k < 9; k++) A[r][k] -= f * A[c][k]; }
  }
  const h = A.map((r, i) => r[8] / r[i]);
  const H: Mat3 = [[h[0], h[1], h[2]], [h[3], h[4], h[5]], [h[6], h[7], 1]];
  return { H, det: det3(H) };
}
export function applyH(H: Mat3, p: P): P | null {
  const x = H[0][0] * p[0] + H[0][1] * p[1] + H[0][2], y = H[1][0] * p[0] + H[1][1] * p[1] + H[1][2], w = H[2][0] * p[0] + H[2][1] * p[1] + H[2][2];
  if (Math.abs(w) < 1e-12) return null;
  return [x / w, y / w];
}
export function invert3(m: Mat3): Mat3 | null {
  const d = det3(m); if (Math.abs(d) < 1e-14) return null;
  const c = (i: number, j: number) => { const r = [0, 1, 2].filter((k) => k !== i), s = [0, 1, 2].filter((k) => k !== j); return ((i + j) % 2 ? -1 : 1) * (m[r[0]][s[0]] * m[r[1]][s[1]] - m[r[0]][s[1]] * m[r[1]][s[0]]); };
  return [0, 1, 2].map((i) => [0, 1, 2].map((j) => c(j, i) / d));
}
/** Where the line at infinity of the source plane lands under H: H maps the line (0,0,1) via the inverse transpose. */
export const horizonLine = (H: Mat3): V3 | null => { const Hi = invert3(H); return Hi ? [Hi[0][2], Hi[1][2], Hi[2][2]] : null; };
// ---------- poles and polars (unit circle) ----------
/** Polar line of the point (x, y) about the unit circle: xX + yY = 1, as [x, y, -1]. At the centre it is the line at infinity [0, 0, -1]. */
export const polarOf = (p: P): V3 => [p[0], p[1], -1];
/** Pole of the line aX + bY + c = 0 (c = 0 means a line through the centre: the pole is at infinity). */
export const poleOf = (l: V3): V3 => [l[0], l[1], -l[2]];
// ---------- perspective: parallel rails meet at the horizon ----------
/** Pinhole camera at height h, looking down by pitch (radians), focal length f. Ground point (X, Z), Z forward, to image (x, y with y up); null if it is behind the camera. */
export function groundToImage(X: number, Z: number, h: number, pitch: number, f: number): P | null {
  const cp = Math.cos(pitch), sp = Math.sin(pitch);
  const yc = -h * cp + Z * sp, zc = h * sp + Z * cp;
  if (zc <= 1e-9) return null;
  return [(f * X) / zc, (f * yc) / zc];
}
/** Vanishing point of ground lines with direction (dx, dz): the image of the point at infinity (dx : 0 : dz : 0). Null when the direction is parallel to the image plane's horizon (it goes off to infinity in the picture). */
export function vanishing(dx: number, dz: number, pitch: number, f: number): P | null {
  const cp = Math.cos(pitch), sp = Math.sin(pitch);
  const yc = dz * sp, zc = dz * cp;
  if (Math.abs(zc) < 1e-9) return null;
  return [(f * dx) / zc, (f * yc) / zc];
}
/** Cross ratio of four points on a line given in homogeneous form [t, w] (w = 0 is the point at infinity), so infinity needs no special case. NaN when it has no value. */
export function crossRatioH(a: [number, number], b: [number, number], c: [number, number], d: [number, number]): number {
  const D = (p: [number, number], q: [number, number]) => p[0] * q[1] - p[1] * q[0];
  const den = D(b, c) * D(a, d);
  if (den === 0 || !Number.isFinite(den)) return NaN;
  return (D(a, c) * D(b, d)) / den;
}
