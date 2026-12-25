// 3D rotations: matrices, quaternions, axis-angle, all twelve Euler orders (intrinsic or extrinsic), gimbal lock, SLERP and the belt trick.
// Plain TypeScript, no DOM. Angles in radians. Quaternion = [w, x, y, z]. Matrix = row-major 9 numbers.
export type Q = [number, number, number, number];
export type M3 = [number, number, number, number, number, number, number, number, number];
export type V3 = [number, number, number];
export const D2R = Math.PI / 180, R2D = 180 / Math.PI;

export const qMul = (a: Q, b: Q): Q => [
  a[0] * b[0] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3],
  a[0] * b[1] + a[1] * b[0] + a[2] * b[3] - a[3] * b[2],
  a[0] * b[2] - a[1] * b[3] + a[2] * b[0] + a[3] * b[1],
  a[0] * b[3] + a[1] * b[2] - a[2] * b[1] + a[3] * b[0]];
export const qConj = (q: Q): Q => [q[0], -q[1], -q[2], -q[3]];
export const qNeg = (q: Q): Q => [-q[0], -q[1], -q[2], -q[3]];
export const qNorm = (q: Q) => Math.hypot(q[0], q[1], q[2], q[3]);
export function qUnit(q: Q): Q | null { const n = qNorm(q); return n < 1e-12 || !Number.isFinite(n) ? null : [q[0] / n, q[1] / n, q[2] / n, q[3] / n]; }
export const qDot = (a: Q, b: Q) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3];
export const QI: Q = [1, 0, 0, 0];
export const mI = (): M3 => [1, 0, 0, 0, 1, 0, 0, 0, 1];
export const mMul = (a: M3, b: M3): M3 => {
  const r = new Array(9).fill(0) as M3;
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) for (let k = 0; k < 3; k++) r[i * 3 + j] += a[i * 3 + k] * b[k * 3 + j];
  return r;
};
export const mT = (a: M3): M3 => [a[0], a[3], a[6], a[1], a[4], a[7], a[2], a[5], a[8]];
export const mApply = (m: M3, v: V3): V3 => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]];
export const mDet = (m: M3) => m[0] * (m[4] * m[8] - m[5] * m[7]) - m[1] * (m[3] * m[8] - m[5] * m[6]) + m[2] * (m[3] * m[7] - m[4] * m[6]);
export const mDiff = (a: M3, b: M3) => { let s = 0; for (let i = 0; i < 9; i++) s = Math.max(s, Math.abs(a[i] - b[i])); return s; };

/** Rotation about axis index 0, 1 or 2 (x, y, z) by angle t, right-handed. */
export function mAxis(ax: number, t: number): M3 {
  const c = Math.cos(t), s = Math.sin(t);
  if (ax === 0) return [1, 0, 0, 0, c, -s, 0, s, c];
  if (ax === 1) return [c, 0, s, 0, 1, 0, -s, 0, c];
  return [c, -s, 0, s, c, 0, 0, 0, 1];
}
export function qAxis(ax: number, t: number): Q { const q: Q = [Math.cos(t / 2), 0, 0, 0]; q[1 + ax] = Math.sin(t / 2); return q; }

export function qToM(q0: Q): M3 {
  const q = qUnit(q0) ?? QI; const [w, x, y, z] = q;
  return [1 - 2 * (y * y + z * z), 2 * (x * y - w * z), 2 * (x * z + w * y), 2 * (x * y + w * z), 1 - 2 * (x * x + z * z), 2 * (y * z - w * x), 2 * (x * z - w * y), 2 * (y * z + w * x), 1 - 2 * (x * x + y * y)];
}
/** Quaternion from a rotation matrix (Shepperd's method, stable for every case); w is made non-negative. */
export function mToQ(m: M3): Q {
  const tr = m[0] + m[4] + m[8]; let q: Q;
  if (tr > 0) { const s = Math.sqrt(tr + 1) * 2; q = [s / 4, (m[7] - m[5]) / s, (m[2] - m[6]) / s, (m[3] - m[1]) / s]; }
  else if (m[0] > m[4] && m[0] > m[8]) { const s = Math.sqrt(1 + m[0] - m[4] - m[8]) * 2; q = [(m[7] - m[5]) / s, s / 4, (m[1] + m[3]) / s, (m[2] + m[6]) / s]; }
  else if (m[4] > m[8]) { const s = Math.sqrt(1 + m[4] - m[0] - m[8]) * 2; q = [(m[2] - m[6]) / s, (m[1] + m[3]) / s, s / 4, (m[5] + m[7]) / s]; }
  else { const s = Math.sqrt(1 + m[8] - m[0] - m[4]) * 2; q = [(m[3] - m[1]) / s, (m[2] + m[6]) / s, (m[5] + m[7]) / s, s / 4]; }
  const u = qUnit(q) ?? QI; return u[0] < 0 ? qNeg(u) : u;
}
/** Axis and angle (0 to pi) of a unit quaternion. For the identity the axis is arbitrary (we give z). */
export function qToAxisAngle(q0: Q): { axis: V3; angle: number } {
  let q = qUnit(q0) ?? QI; if (q[0] < 0) q = qNeg(q);
  const s = Math.hypot(q[1], q[2], q[3]), angle = 2 * Math.atan2(s, q[0]);
  return s < 1e-12 ? { axis: [0, 0, 1], angle: 0 } : { axis: [q[1] / s, q[2] / s, q[3] / s], angle };
}
export function axisAngleToQ(axis: V3, angle: number): Q | null {
  const n = Math.hypot(...axis); if (n < 1e-12 || !Number.isFinite(n)) return null;
  const s = Math.sin(angle / 2) / n; return [Math.cos(angle / 2), axis[0] * s, axis[1] * s, axis[2] * s];
}
export function qRotate(q: Q, v: V3): V3 { return mApply(qToM(q), v); }

// ----- Euler angles, all twelve orders -----
export const ORDERS = ['XYZ', 'XZY', 'YXZ', 'YZX', 'ZXY', 'ZYX', 'XYX', 'XZX', 'YXY', 'YZY', 'ZXZ', 'ZYZ'] as const;
export type Order = (typeof ORDERS)[number];
const axIdx = (c: string) => 'XYZ'.indexOf(c);
export const isProper = (o: Order) => o[0] === o[2];

/** Matrix for angles (a1, a2, a3) about the axes of `order`. Intrinsic: each turn is about the axis as already turned (R = R1 R2 R3). Extrinsic: every turn is about the fixed world axes (R = R3 R2 R1). */
export function eulerToM(order: Order, a: [number, number, number], extrinsic = false): M3 {
  const [i, j, k] = [axIdx(order[0]), axIdx(order[1]), axIdx(order[2])];
  const A = mAxis(i, a[0]), B = mAxis(j, a[1]), C = mAxis(k, a[2]);
  return extrinsic ? mMul(C, mMul(B, A)) : mMul(A, mMul(B, C));
}
export const eulerToQ = (order: Order, a: [number, number, number], extrinsic = false) => mToQ(eulerToM(order, a, extrinsic));

const cyc = (i: number, j: number, k: number) => ((j - i + 3) % 3 === 1 && (k - j + 3) % 3 === 1 ? 1 : -1);
function mToEulerInt(m: M3, i: number, j: number, k: number): { a: [number, number, number]; locked: boolean } {
  const g = (r: number, c: number) => m[r * 3 + c];
  const TOL = 1e-9; let a1: number, a2: number, a3: number, locked = false;
  if (i !== k) { // Tait-Bryan: three different axes
    const s = cyc(i, j, k);
    a2 = Math.asin(Math.max(-1, Math.min(1, s * g(i, k))));
    if (Math.cos(a2) > TOL) { a3 = Math.atan2(-s * g(i, j), g(i, i)); a1 = Math.atan2(-s * g(j, k), g(k, k)); }
    else locked = true, a3 = 0, a1 = 0;
  } else { // proper Euler: first and last axes equal
    const l = 3 - i - j, s = cyc(i, j, l);
    a2 = Math.atan2(Math.hypot(g(i, j), g(i, l)), g(i, i));
    if (Math.sin(a2) > TOL) { a3 = Math.atan2(g(i, j), s * g(i, l)); a1 = Math.atan2(g(j, i), -s * g(l, i)); }
    else locked = true, a3 = 0, a1 = 0;
  }
  if (locked) { // with the third angle set to 0, the first angle is whatever is left over
    const Mrest = mMul(m, mT(mAxis(j, a2))), p = (i + 1) % 3, r = (i + 2) % 3;
    a1 = Math.atan2(Mrest[r * 3 + p], Mrest[p * 3 + p]);
  }
  return { a: [a1, a2, a3], locked };
}
/** Euler angles of a rotation matrix for an order; `locked` is true at gimbal lock (the first and third axes line up, so only a1 + a3 or a1 - a3 is determined and a3 is set to 0). */
export function mToEuler(m: M3, order: Order, extrinsic = false): { a: [number, number, number]; locked: boolean } {
  const i = axIdx(order[0]), j = axIdx(order[1]), k = axIdx(order[2]);
  if (!extrinsic) return mToEulerInt(m, i, j, k);
  const r = mToEulerInt(m, k, j, i); return { a: [r.a[2], r.a[1], r.a[0]], locked: r.locked };
}
export const qToEuler = (q: Q, order: Order, extrinsic = false) => mToEuler(qToM(q), order, extrinsic);
/** The angle of the middle turn that causes gimbal lock: 90 degrees for three different axes, 0 (or 180) for a repeated axis. */
export const lockAngleDeg = (order: Order) => (isProper(order) ? 0 : 90);

/** Gimbal lock: at the lock angle, adding d to the first angle and removing (or adding) d from the third changes nothing. Returns the largest matrix difference. */
export function lockDemo(order: Order, a1: number, a3: number, d = 0.7, extrinsic = false): number {
  const mid = lockAngleDeg(order) * D2R;
  const base = eulerToM(order, [a1, mid, a3], extrinsic);
  const x = eulerToM(order, [a1 + d, mid, a3 + d], extrinsic), y = eulerToM(order, [a1 + d, mid, a3 - d], extrinsic);
  return Math.min(mDiff(base, x), mDiff(base, y));
}
/** Smallest singular value of the map (a1,a2,a3) -> matrix, found numerically. Near 0 means one direction of turning has been lost (gimbal lock). */
export function lockMeasure(order: Order, a: [number, number, number], extrinsic = false): number {
  const h = 1e-6, cols: number[][] = [];
  for (let c = 0; c < 3; c++) {
    const p = [...a] as [number, number, number], m = [...a] as [number, number, number]; p[c] += h; m[c] -= h;
    const P = eulerToM(order, p, extrinsic), Mm = eulerToM(order, m, extrinsic); cols.push(P.map((v, t) => (v - Mm[t]) / (2 * h)));
  }
  const G = [[0, 0, 0], [0, 0, 0], [0, 0, 0]]; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) for (let t = 0; t < 9; t++) G[i][j] += cols[i][t] * cols[j][t];
  return Math.sqrt(Math.max(0, minEig3(G)));
}
function minEig3(A: number[][]): number { // smallest eigenvalue of a symmetric 3x3 (closed form)
  const p1 = A[0][1] ** 2 + A[0][2] ** 2 + A[1][2] ** 2, q = (A[0][0] + A[1][1] + A[2][2]) / 3;
  if (p1 < 1e-30) return Math.min(A[0][0], A[1][1], A[2][2]);
  const p2 = (A[0][0] - q) ** 2 + (A[1][1] - q) ** 2 + (A[2][2] - q) ** 2 + 2 * p1, p = Math.sqrt(p2 / 6);
  const B = A.map((r, i) => r.map((v, j) => (v - (i === j ? q : 0)) / p));
  const det = B[0][0] * (B[1][1] * B[2][2] - B[1][2] * B[2][1]) - B[0][1] * (B[1][0] * B[2][2] - B[1][2] * B[2][0]) + B[0][2] * (B[1][0] * B[2][1] - B[1][1] * B[2][0]);
  const phi = Math.acos(Math.max(-1, Math.min(1, det / 2))) / 3;
  return q + 2 * p * Math.cos(phi + (2 * Math.PI) / 3);
}

// ----- interpolation -----
/** Spherical linear interpolation, taking the short way round (flips the sign of b when needed). */
export function slerp(a: Q, b: Q, t: number, shortWay = true): Q {
  let d = qDot(a, b), bb = b; if (shortWay && d < 0) { d = -d; bb = qNeg(b); }
  if (d > 0.999999) { const r: Q = [a[0] + (bb[0] - a[0]) * t, a[1] + (bb[1] - a[1]) * t, a[2] + (bb[2] - a[2]) * t, a[3] + (bb[3] - a[3]) * t]; return qUnit(r) ?? a; }
  const th = Math.acos(Math.max(-1, Math.min(1, d))), s = Math.sin(th), w1 = Math.sin((1 - t) * th) / s, w2 = Math.sin(t * th) / s;
  return [w1 * a[0] + w2 * bb[0], w1 * a[1] + w2 * bb[1], w1 * a[2] + w2 * bb[2], w1 * a[3] + w2 * bb[3]];
}
/** Naive interpolation: move each Euler angle in a straight line. */
export function eulerLerp(order: Order, ea: [number, number, number], eb: [number, number, number], t: number, extrinsic = false): Q {
  return eulerToQ(order, [ea[0] + (eb[0] - ea[0]) * t, ea[1] + (eb[1] - ea[1]) * t, ea[2] + (eb[2] - ea[2]) * t], extrinsic);
}
/** Angle (radians, 0 to pi) of the rotation that takes a to b. */
export const qAngleBetween = (a: Q, b: Q) => 2 * Math.acos(Math.min(1, Math.abs(qDot(a, b))));
/** Turn-per-step statistics along n steps of a path: smallest, largest and total. */
export function pathSpeed(f: (t: number) => Q, n = 40): { min: number; max: number; total: number } {
  let mn = Infinity, mx = 0, tot = 0, prev = f(0);
  for (let i = 1; i <= n; i++) { const q = f(i / n), d = qAngleBetween(prev, q); mn = Math.min(mn, d); mx = Math.max(mx, d); tot += d; prev = q; }
  return { min: mn, max: mx, total: tot };
}

// ----- the belt (plate) trick -----
/**
 * The belt is a path of rotations from the wall (identity) to the plate, which has turned by theta about the x axis.
 * theta from 0 to 4 pi (two full turns); then `relax` from 0 to 1 pulls the belt flat without turning the plate again.
 * Returns the unit quaternion of the belt at position s (0 = wall, 1 = plate). The plate is q(1) = turn of theta about x
 * (as a rotation; the quaternion itself is -1 at one full turn and +1 after two).
 */
export function beltQ(theta: number, s: number, relax = 0): Q {
  const h = theta / 2;                                  // half angle; one full turn is h = pi
  const u = Math.min(1, Math.max(0, (h - Math.PI) / Math.PI)); // 0 during the first turn, 1 after the second
  const t = s * h;
  let q: Q;
  if (t <= Math.PI) q = [Math.cos(t), Math.sin(t) * Math.cos(Math.PI * u), Math.sin(t) * Math.sin(Math.PI * u), 0]; // first half of the path leans over as u grows
  else q = [Math.cos(t), Math.sin(t), 0, 0];
  if (relax > 0) { // flatten: shrink the out-and-back path to nothing; at relax = 1 every belt slice has the identity orientation
    const tri = 1 - Math.abs(2 * s - 1), T = Math.PI * (1 - relax) * tri;
    q = [Math.cos(T), -Math.sin(T) * Math.cos(Math.PI * u), -Math.sin(T) * Math.sin(Math.PI * u), 0];
  }
  return q;
}
