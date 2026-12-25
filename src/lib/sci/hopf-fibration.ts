// #T1391 Hopf fibration: pure maths, no DOM.
// S3 sits in C^2 = R^4 as |z1|^2 + |z2|^2 = 1. The Hopf map sends (z1, z2) to the point
// (2 Re(z1 conj z2), 2 Im(z1 conj z2), |z1|^2 - |z2|^2) of the unit sphere S2.
// Every point of S2 has a circle of S3 above it (its fibre). We draw fibres in R3 by
// stereographic projection from the pole (0, 0, 0, 1).
export type V3 = [number, number, number];
export type V4 = [number, number, number, number];

/** Angles of a point of S2: alpha from the north pole (0 to pi), beta around (longitude). */
export function sphereAngles(n: V3): { alpha: number; beta: number } {
  const l = Math.hypot(n[0], n[1], n[2]) || 1;
  const z = Math.max(-1, Math.min(1, n[2] / l));
  return { alpha: Math.acos(z), beta: Math.atan2(n[1], n[0]) };
}
export function anglesToSphere(alpha: number, beta: number): V3 {
  return [Math.sin(alpha) * Math.cos(beta), Math.sin(alpha) * Math.sin(beta), Math.cos(alpha)];
}

/** The point of S3 above n at fibre angle psi: z1 = cos(a/2) e^{i(b+psi)}, z2 = sin(a/2) e^{i psi}. */
export function fibrePoint(alpha: number, beta: number, psi: number): V4 {
  const c = Math.cos(alpha / 2), s = Math.sin(alpha / 2);
  return [c * Math.cos(beta + psi), c * Math.sin(beta + psi), s * Math.cos(psi), s * Math.sin(psi)];
}
/** The whole fibre as `count` points (the circle is closed: the last point is not repeated). */
export function fibre(alpha: number, beta: number, count: number): V4[] {
  const out: V4[] = [];
  for (let i = 0; i < count; i++) out.push(fibrePoint(alpha, beta, (2 * Math.PI * i) / count));
  return out;
}
/** The Hopf map S3 -> S2. */
export function hopf(p: V4): V3 {
  return [2 * (p[0] * p[2] + p[1] * p[3]), 2 * (p[1] * p[2] - p[0] * p[3]), p[0] * p[0] + p[1] * p[1] - p[2] * p[2] - p[3] * p[3]];
}
/** Stereographic projection from (0,0,0,1). The pole itself has no image (returns infinities). */
export function project(p: V4): V3 {
  const d = 1 - p[3];
  return [p[0] / d, p[1] / d, p[2] / d];
}
/** Radii of the torus of revolution holding all fibres of the ring at alpha: R = 1/cos(a/2), r = tan(a/2). Needs 0 < alpha < pi. */
export function torusRadii(alpha: number): { R: number; r: number } {
  return { R: 1 / Math.cos(alpha / 2), r: Math.tan(alpha / 2) };
}

/** Rotation of R4 by angle a1 in the (x1,x4) plane then a2 in the (x2,x3) plane. It keeps S3 and circles on it, and it is a rotation (not a mirror). */
export function rotate4(p: V4, a1: number, a2: number): V4 {
  const c1 = Math.cos(a1), s1 = Math.sin(a1), c2 = Math.cos(a2), s2 = Math.sin(a2);
  return [c1 * p[0] - s1 * p[3], c2 * p[1] - s2 * p[2], s2 * p[1] + c2 * p[2], s1 * p[0] + c1 * p[3]];
}

/** Gauss linking integral of two closed polygons (midpoint rule). Gives a number near an integer when the curves are well apart. */
export function gaussLinking(a: V3[], b: V3[]): number {
  const na = a.length, nb = b.length;
  const ma: V3[] = [], da: V3[] = [], mb: V3[] = [], db: V3[] = [];
  for (let i = 0; i < na; i++) { const p = a[i], q = a[(i + 1) % na]; ma.push([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2]); da.push([q[0] - p[0], q[1] - p[1], q[2] - p[2]]); }
  for (let j = 0; j < nb; j++) { const p = b[j], q = b[(j + 1) % nb]; mb.push([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2]); db.push([q[0] - p[0], q[1] - p[1], q[2] - p[2]]); }
  let s = 0;
  for (let i = 0; i < na; i++) for (let j = 0; j < nb; j++) {
    const rx = ma[i][0] - mb[j][0], ry = ma[i][1] - mb[j][1], rz = ma[i][2] - mb[j][2];
    const d = Math.hypot(rx, ry, rz); if (d < 1e-12) continue;
    const cx = da[i][1] * db[j][2] - da[i][2] * db[j][1], cy = da[i][2] * db[j][0] - da[i][0] * db[j][2], cz = da[i][0] * db[j][1] - da[i][1] * db[j][0];
    s += (rx * cx + ry * cy + rz * cz) / (d * d * d);
  }
  return s / (4 * Math.PI);
}

const ROTS: [number, number][] = [[0.7, 0.3], [0.45, 1.1], [1.2, 0.55], [0.3, 2.0]];
/** Linking number of the fibres over two points of S2. The projection is taken after a turn of S3 so that no fibre runs through infinity; linking does not depend on the projection. Returns the rounded integer and the raw integral. */
export function fibreLinking(n1: V3, n2: V3, samples = 240): { lk: number; raw: number } {
  const A = sphereAngles(n1), B = sphereAngles(n2);
  for (const [r1, r2] of ROTS) {
    const f1 = fibre(A.alpha, A.beta, samples).map((p) => project(rotate4(p, r1, r2)));
    const f2 = fibre(B.alpha, B.beta, samples).map((p) => project(rotate4(p, r1, r2)));
    let big = 0; for (const p of f1.concat(f2)) big = Math.max(big, Math.abs(p[0]), Math.abs(p[1]), Math.abs(p[2]));
    if (big > 25 || !Number.isFinite(big)) continue;
    const raw = gaussLinking(f1, f2);
    return { lk: Math.round(raw), raw };
  }
  return { lk: NaN, raw: NaN };
}

/** Angle between two points of S2, in degrees. */
export function sphereGap(n1: V3, n2: V3): number {
  const d = n1[0] * n2[0] + n1[1] * n2[1] + n1[2] * n2[2];
  return (Math.acos(Math.max(-1, Math.min(1, d))) * 180) / Math.PI;
}

/** The fibre over alpha = pi (the south pole of S2) goes through the projection pole: it is the z axis. */
export const isPoleFibre = (alpha: number) => Math.abs(alpha - Math.PI) < 1e-9;
