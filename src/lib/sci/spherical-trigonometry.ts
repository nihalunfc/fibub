// Spherical triangles: great-circle sides, angles, excess, laws of sines and cosines, polar triangle and navigation.
// Plain TypeScript, no DOM. All angles are in radians unless a name ends in Deg.
export type V3 = [number, number, number];
export const R_EARTH = 6371.0088; // km, IUGG mean radius
export const KM_PER_NM = 1.852;
export const D2R = Math.PI / 180;
export const R2D = 180 / Math.PI;

export const dot = (u: V3, v: V3) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
export const cross = (u: V3, v: V3): V3 => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
export const norm = (u: V3) => Math.hypot(u[0], u[1], u[2]);
export const scale = (u: V3, s: number): V3 => [u[0] * s, u[1] * s, u[2] * s];
export const add = (u: V3, v: V3): V3 => [u[0] + v[0], u[1] + v[1], u[2] + v[2]];
export const sub = (u: V3, v: V3): V3 => [u[0] - v[0], u[1] - v[1], u[2] - v[2]];
export const unit = (u: V3): V3 => { const n = norm(u); return n === 0 ? [0, 0, 0] : scale(u, 1 / n); };

/** Longitude and latitude in degrees to a unit vector (x toward 0E on the equator, z to the north pole). */
export function fromLonLat(lonDeg: number, latDeg: number): V3 {
  const lo = lonDeg * D2R, la = latDeg * D2R;
  return [Math.cos(la) * Math.cos(lo), Math.cos(la) * Math.sin(lo), Math.sin(la)];
}
export function toLonLat(v: V3): { lon: number; lat: number } {
  return { lon: Math.atan2(v[1], v[0]) * R2D, lat: Math.atan2(v[2], Math.hypot(v[0], v[1])) * R2D };
}
/** Angle between two unit vectors (the length of the great-circle arc), stable for tiny and near-pi angles. */
export const arc = (u: V3, v: V3) => Math.atan2(norm(cross(u, v)), dot(u, v));

/** Point at fraction t along the great circle from u to v (spherical linear interpolation). Undefined for antipodes. */
export function slerp(u: V3, v: V3, t: number): V3 {
  const d = arc(u, v);
  if (d < 1e-12) return u;
  const s = Math.sin(d);
  if (s < 1e-12) return u; // antipodal: ambiguous, stay put
  return add(scale(u, Math.sin((1 - t) * d) / s), scale(v, Math.sin(t * d) / s));
}

/** Angle at vertex A between the arcs to B and to C (0 to pi). */
export function vertexAngle(A: V3, B: V3, C: V3): number {
  const tb = sub(B, scale(A, dot(A, B))), tc = sub(C, scale(A, dot(A, C)));
  return Math.atan2(norm(cross(tb, tc)), dot(tb, tc));
}

export type Tri = {
  a: number; b: number; c: number; A: number; B: number; C: number;
  excess: number; // A + B + C - pi, equals the area on the unit sphere (Girard)
  lhuilier: number; // the same excess from the three sides only
  degenerate: boolean; // all three points on one great circle (or two coincide): the triangle has no area
  ambiguous: boolean; // some pair is (nearly) antipodal: the great circle between them is not unique
};

/** Sides a (opposite A) = arc BC, etc.; angles at the vertices; spherical excess. */
export function triangle(A: V3, B: V3, C: V3): Tri {
  const a = arc(B, C), b = arc(A, C), c = arc(A, B);
  const an = vertexAngle(A, B, C), bn = vertexAngle(B, A, C), cn = vertexAngle(C, A, B);
  const s = (a + b + c) / 2;
  const t = Math.tan(s / 2) * Math.tan((s - a) / 2) * Math.tan((s - b) / 2) * Math.tan((s - c) / 2);
  const lh = Number.isFinite(t) && t > 0 ? 4 * Math.atan(Math.sqrt(t)) : 0;
  const trip = Math.abs(dot(A, cross(B, C)));
  const ambiguous = [arc(A, B), arc(B, C), arc(A, C)].some((d) => Math.PI - d < 2e-3);
  return { a, b, c, A: an, B: bn, C: cn, excess: an + bn + cn - Math.PI, lhuilier: lh, degenerate: trip < 1e-9 || Math.min(a, b, c) < 1e-9, ambiguous };
}

// ----- laws -----
/** Law of cosines for sides: cos a = cos b cos c + sin b sin c cos A. */
export const cosRuleSide = (b: number, c: number, A: number) => Math.acos(clamp(Math.cos(b) * Math.cos(c) + Math.sin(b) * Math.sin(c) * Math.cos(A)));
/** Law of cosines for angles: cos A = -cos B cos C + sin B sin C cos a. */
export const cosRuleAngle = (B: number, C: number, a: number) => Math.acos(clamp(-Math.cos(B) * Math.cos(C) + Math.sin(B) * Math.sin(C) * Math.cos(a)));
export const clamp = (x: number, lo = -1, hi = 1) => Math.min(hi, Math.max(lo, x));
/** sin A / sin a for the three vertices: equal in a true spherical triangle. */
export function sineRatios(t: Tri): [number, number, number] {
  return [Math.sin(t.A) / Math.sin(t.a), Math.sin(t.B) / Math.sin(t.b), Math.sin(t.C) / Math.sin(t.c)];
}

export type Solved = { ok: true; a: number; b: number; c: number; A: number; B: number; C: number; excess: number } | { ok: false; why: string };
const EPS = 1e-9;
/** Solve a triangle from its three sides (radians): the angles from the law of cosines. */
export function solveSSS(a: number, b: number, c: number): Solved {
  if (![a, b, c].every((x) => Number.isFinite(x))) return { ok: false, why: 'Enter all three sides.' };
  if (a <= 0 || b <= 0 || c <= 0) return { ok: false, why: 'Every side must be longer than 0.' };
  if (a >= Math.PI || b >= Math.PI || c >= Math.PI) return { ok: false, why: 'A side of a spherical triangle must be shorter than 180 degrees (half a great circle).' };
  if (a + b + c >= 2 * Math.PI - EPS) return { ok: false, why: 'The three sides add up to 360 degrees or more, so they cannot close into a triangle on a sphere (the total must be below 360).' };
  const m = Math.max(a, b, c), rest = a + b + c - m;
  if (m >= rest - EPS) return { ok: false, why: 'The longest side is as long as the other two together or longer, so the triangle cannot close (the same rule as on a flat page).' };
  const ang = (x: number, y: number, z: number) => Math.acos(clamp((Math.cos(x) - Math.cos(y) * Math.cos(z)) / (Math.sin(y) * Math.sin(z))));
  const A = ang(a, b, c), B = ang(b, a, c), C = ang(c, a, b);
  return { ok: true, a, b, c, A, B, C, excess: A + B + C - Math.PI };
}
/** Solve a triangle from its three angles (radians): the sides from the polar form of the law of cosines. */
export function solveAAA(A: number, B: number, C: number): Solved {
  if (![A, B, C].every((x) => Number.isFinite(x))) return { ok: false, why: 'Enter all three angles.' };
  if (A <= 0 || B <= 0 || C <= 0 || A >= Math.PI || B >= Math.PI || C >= Math.PI) return { ok: false, why: 'Every angle must be between 0 and 180 degrees.' };
  if (A + B + C <= Math.PI + EPS) return { ok: false, why: 'The angles add up to 180 degrees or less. On a sphere they must add up to MORE than 180 degrees (that is where the spherical excess comes from).' };
  if (A + B + C >= 3 * Math.PI - EPS) return { ok: false, why: 'The angles add up to 540 degrees or more, which is too much for a triangle.' };
  if (A + B - C >= Math.PI - EPS || A + C - B >= Math.PI - EPS || B + C - A >= Math.PI - EPS) return { ok: false, why: 'These angles break the rule that the sum of any two, minus the third, is less than 180 degrees, so no triangle has them.' };
  const sd = (X: number, Y: number, Z: number) => Math.acos(clamp((Math.cos(X) + Math.cos(Y) * Math.cos(Z)) / (Math.sin(Y) * Math.sin(Z))));
  return { ok: true, a: sd(A, B, C), b: sd(B, A, C), c: sd(C, A, B), A, B, C, excess: A + B + C - Math.PI };
}

/** Polar triangle: vertex A' is the pole of side a (on the same side as A), and so on. Its sides are pi minus the angles. */
export function polarTriangle(A: V3, B: V3, C: V3): [V3, V3, V3] {
  const pole = (X: V3, Y: V3, Z: V3): V3 => { const p = unit(cross(Y, Z)); return dot(p, X) >= 0 ? p : scale(p, -1); };
  return [pole(A, B, C), pole(B, C, A), pole(C, A, B)];
}

// ----- navigation (points as lon/lat in degrees) -----
const norm360 = (x: number) => ((x % 360) + 360) % 360;
/** Initial bearing in degrees clockwise from north when leaving p1 along the great circle to p2. */
export function initialBearing(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const f1 = lat1 * D2R, f2 = lat2 * D2R, dl = (lon2 - lon1) * D2R;
  const y = Math.sin(dl) * Math.cos(f2), x = Math.cos(f1) * Math.sin(f2) - Math.sin(f1) * Math.cos(f2) * Math.cos(dl);
  return norm360(Math.atan2(y, x) * R2D);
}
/** Bearing you are on when you arrive at p2 (the compass heading at the end). */
export const finalBearing = (lat1: number, lon1: number, lat2: number, lon2: number) => norm360(initialBearing(lat2, lon2, lat1, lon1) + 180);
/** Great-circle distance in km. */
export const gcDistance = (lat1: number, lon1: number, lat2: number, lon2: number, R = R_EARTH) => arc(fromLonLat(lon1, lat1), fromLonLat(lon2, lat2)) * R;
/** The point a fraction t of the way along the great circle. */
export function waypoint(lat1: number, lon1: number, lat2: number, lon2: number, t: number): { lat: number; lon: number } {
  const p = slerp(fromLonLat(lon1, lat1), fromLonLat(lon2, lat2), t); const r = toLonLat(p); return { lat: r.lat, lon: r.lon };
}
/** Rhumb line (constant compass bearing) distance in km and bearing, by the Mercator method. */
export function rhumb(lat1: number, lon1: number, lat2: number, lon2: number, R = R_EARTH): { dist: number; bearing: number } {
  const f1 = lat1 * D2R, f2 = lat2 * D2R, df = f2 - f1;
  let dl = (lon2 - lon1) * D2R; if (dl > Math.PI) dl -= 2 * Math.PI; if (dl < -Math.PI) dl += 2 * Math.PI;
  const dpsi = Math.log(Math.tan(Math.PI / 4 + f2 / 2) / Math.tan(Math.PI / 4 + f1 / 2));
  const q = Math.abs(dpsi) > 1e-12 ? df / dpsi : Math.cos(f1);
  return { dist: Math.sqrt(df * df + q * q * dl * dl) * R, bearing: norm360(Math.atan2(dl, dpsi) * R2D) };
}
/** Points along the rhumb line from p1 to p2 (n+1 points), for drawing. */
export function rhumbPoints(lat1: number, lon1: number, lat2: number, lon2: number, n = 64): { lat: number; lon: number }[] {
  const f1 = lat1 * D2R, f2 = lat2 * D2R;
  let dl = (lon2 - lon1); if (dl > 180) dl -= 360; if (dl < -180) dl += 360;
  const psi = (f: number) => Math.log(Math.tan(Math.PI / 4 + f / 2));
  const out = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, ps = psi(f1) + (psi(f2) - psi(f1)) * t;
    out.push({ lat: (2 * Math.atan(Math.exp(ps)) - Math.PI / 2) * R2D, lon: lon1 + dl * t });
  }
  return out;
}
/** Great-circle points p1 to p2 (n+1), for drawing. */
export function gcPoints(u: V3, v: V3, n = 64): V3[] { const out: V3[] = []; for (let i = 0; i <= n; i++) out.push(slerp(u, v, i / n)); return out; }
