// #T1334 Curved space: geodesics, distances, triangles and circles on the sphere, the hyperbolic plane and the flat torus,
// plus light rays and orbits round a Schwarzschild black hole. Pure maths, no DOM.

export type V3 = [number, number, number];
export type P2 = [number, number];
const dot3 = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross3 = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm3 = (a: V3) => Math.hypot(a[0], a[1], a[2]);
export const R_EARTH_KM = 6371.0088; // mean radius (IUGG)

// ---------- sphere ----------
/** Unit vector for latitude and longitude in radians. */
export const sphVec = (lat: number, lon: number): V3 => [Math.cos(lat) * Math.cos(lon), Math.cos(lat) * Math.sin(lon), Math.sin(lat)];
export const sphLatLon = (v: V3): P2 => [Math.asin(Math.max(-1, Math.min(1, v[2] / norm3(v)))), Math.atan2(v[1], v[0])];
/** Angle between two unit vectors, stable for tiny and for nearly opposite points. */
export const sphAngle = (a: V3, b: V3) => Math.atan2(norm3(cross3(a, b)), dot3(a, b));
/** Great-circle distance in radians between two points given by latitude and longitude. */
export const greatCircle = (lat1: number, lon1: number, lat2: number, lon2: number) => sphAngle(sphVec(lat1, lon1), sphVec(lat2, lon2));
/** Haversine distance on a sphere of radius R. */
export function haversine(lat1: number, lon1: number, lat2: number, lon2: number, R = R_EARTH_KM): number {
  const s1 = Math.sin((lat2 - lat1) / 2), s2 = Math.sin((lon2 - lon1) / 2);
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(s1 * s1 + Math.cos(lat1) * Math.cos(lat2) * s2 * s2)));
}
/** Point at fraction t along the shortest great circle from a to b (unit vectors). */
export function slerp(a: V3, b: V3, t: number): V3 {
  const w = sphAngle(a, b); if (w < 1e-12) return a;
  const s = Math.sin(w), k1 = Math.sin((1 - t) * w) / s, k2 = Math.sin(t * w) / s;
  return [k1 * a[0] + k2 * b[0], k1 * a[1] + k2 * b[1], k1 * a[2] + k2 * b[2]];
}
/** Initial compass bearing (degrees clockwise from north) from point 1 to point 2. */
export function bearing(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const dl = lon2 - lon1, y = Math.sin(dl) * Math.cos(lat2), x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(dl);
  return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
}
/** Angles of the spherical triangle with vertices a, b, c (unit vectors): returns the three angles and the area (angle excess). */
export function sphTriangle(a: V3, b: V3, c: V3): { angles: V3; sides: V3; sum: number; area: number } {
  const sa = sphAngle(b, c), sb = sphAngle(a, c), sc = sphAngle(a, b);
  const ang = (x: number, y: number, z: number) => Math.acos(Math.max(-1, Math.min(1, (Math.cos(x) - Math.cos(y) * Math.cos(z)) / (Math.sin(y) * Math.sin(z)))));
  const angles: V3 = [ang(sa, sb, sc), ang(sb, sa, sc), ang(sc, sa, sb)];
  const sum = angles[0] + angles[1] + angles[2];
  return { angles, sides: [sa, sb, sc], sum, area: sum - Math.PI };
}
/** Circle of angular radius r on the unit sphere: circumference and area. */
export const sphCircle = (r: number) => ({ circumference: 2 * Math.PI * Math.sin(r), area: 2 * Math.PI * (1 - Math.cos(r)) });

// ---------- hyperbolic plane (Poincare disk, hyperboloid and Klein models) ----------
/** Hyperbolic distance between two points of the open unit disk. */
export function hypDist(a: P2, b: P2): number {
  const na = a[0] * a[0] + a[1] * a[1], nb = b[0] * b[0] + b[1] * b[1], d2 = (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2;
  const x = 1 + (2 * d2) / ((1 - na) * (1 - nb)); return Math.acosh(Math.max(1, x));
}
/** Hyperboloid lift of a Poincare point: (t, x, y) with t^2 - x^2 - y^2 = 1. */
export function toHyperboloid(p: P2): V3 { const n = p[0] * p[0] + p[1] * p[1], k = 1 - n; return [(1 + n) / k, (2 * p[0]) / k, (2 * p[1]) / k]; }
export const fromHyperboloid = (h: V3): P2 => [h[1] / (1 + h[0]), h[2] / (1 + h[0])];
const mink = (a: V3, b: V3) => -a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
/** Points of the geodesic through two Poincare points, from parameter t0 to t1 (0 = a, 1 = b; beyond 0..1 extends the line). */
export function hypGeodesic(a: P2, b: P2, t0 = 0, t1 = 1, n = 80): P2[] {
  const A = toHyperboloid(a), B = toHyperboloid(b), d = Math.acosh(Math.max(1, -mink(A, B)));
  const out: P2[] = [];
  if (d < 1e-9) return [a];
  for (let i = 0; i <= n; i++) {
    const t = t0 + ((t1 - t0) * i) / n, s = Math.sinh(d);
    const k1 = Math.sinh((1 - t) * d) / s, k2 = Math.sinh(t * d) / s;
    out.push(fromHyperboloid([k1 * A[0] + k2 * B[0], k1 * A[1] + k2 * B[1], k1 * A[2] + k2 * B[2]]));
  }
  return out;
}
/** Triangle from its three vertices: sides, angles (hyperbolic law of cosines), angle sum and area = pi - sum. */
export function hypTriangle(a: P2, b: P2, c: P2): { sides: V3; angles: V3; sum: number; area: number } {
  const sa = hypDist(b, c), sb = hypDist(a, c), sc = hypDist(a, b);
  const ang = (x: number, y: number, z: number) => Math.acos(Math.max(-1, Math.min(1, (Math.cosh(y) * Math.cosh(z) - Math.cosh(x)) / (Math.sinh(y) * Math.sinh(z)))));
  const angles: V3 = [ang(sa, sb, sc), ang(sb, sa, sc), ang(sc, sa, sb)], sum = angles[0] + angles[1] + angles[2];
  return { sides: [sa, sb, sc], angles, sum, area: Math.PI - sum };
}
/** Side opposite angle A of a hyperbolic triangle with angles A, B, C (they must add to less than pi). */
export const hypSideFromAngles = (A: number, B: number, C: number) => Math.acosh((Math.cos(A) + Math.cos(B) * Math.cos(C)) / (Math.sin(B) * Math.sin(C)));
export const hypCircle = (r: number) => ({ circumference: 2 * Math.PI * Math.sinh(r), area: 2 * Math.PI * (Math.cosh(r) - 1) });
/** Euclidean disc in the Poincare model that is the hyperbolic circle of radius r about centre c. */
export function hypCircleDisc(c: P2, r: number): { centre: P2; radius: number } {
  const nc = c[0] * c[0] + c[1] * c[1], t = Math.tanh(r / 2), t2 = t * t;
  const k = (1 - t2 * nc);
  return { centre: [(c[0] * (1 - t2)) / k, (c[1] * (1 - t2)) / k], radius: (t * (1 - nc)) / k };
}
export const poincareToKlein = (p: P2): P2 => { const k = 2 / (1 + p[0] * p[0] + p[1] * p[1]); return [p[0] * k, p[1] * k]; };
export const kleinToPoincare = (k: P2): P2 => { const s = 1 + Math.sqrt(Math.max(0, 1 - k[0] * k[0] - k[1] * k[1])); return [k[0] / s, k[1] / s]; };
/** Ends (on the unit circle) of the Klein chord through point p in direction (cos th, sin th). */
export function kleinChord(p: P2, th: number): [P2, P2] {
  const dx = Math.cos(th), dy = Math.sin(th), b = p[0] * dx + p[1] * dy, c = p[0] * p[0] + p[1] * p[1] - 1, s = Math.sqrt(b * b - c);
  return [[p[0] + (-b - s) * dx, p[1] + (-b - s) * dy], [p[0] + (-b + s) * dx, p[1] + (-b + s) * dy]];
}
/** Do two Klein chords cross inside the open disc? */
export function chordsCross(c1: [P2, P2], c2: [P2, P2]): boolean {
  const [p1, p2] = c1, [p3, p4] = c2;
  const d1x = p2[0] - p1[0], d1y = p2[1] - p1[1], d2x = p4[0] - p3[0], d2y = p4[1] - p3[1], den = d1x * d2y - d1y * d2x;
  if (Math.abs(den) < 1e-12) return false;
  const t = ((p3[0] - p1[0]) * d2y - (p3[1] - p1[1]) * d2x) / den, s = ((p3[0] - p1[0]) * d1y - (p3[1] - p1[1]) * d1x) / den;
  return t > 1e-9 && t < 1 - 1e-9 && s > 1e-9 && s < 1 - 1e-9;
}
/** Lines through c (Poincare) at n equally spaced directions: which meet the line through a and b? Also the two limiting-parallel directions. */
export function parallelFan(a: P2, b: P2, c: P2, n = 72): { meets: boolean[]; angles: number[]; limits: [number, number] } {
  const ka = poincareToKlein(a), kb = poincareToKlein(b), kc = poincareToKlein(c);
  const L = kleinChord(ka, Math.atan2(kb[1] - ka[1], kb[0] - ka[0]));
  const meets: boolean[] = [], angles: number[] = [];
  for (let i = 0; i < n; i++) { const th = (Math.PI * i) / n; angles.push(th); meets.push(chordsCross(kleinChord(kc, th), L)); }
  const lim = (e: P2) => Math.atan2(e[1] - kc[1], e[0] - kc[0]);
  return { meets, angles, limits: [lim(L[0]), lim(L[1])] };
}

// ---------- flat torus (unit square with opposite sides glued) ----------
export const wrap01 = (x: number) => x - Math.floor(x);
/** Shortest distance on the flat torus of side (w, h) and which image of b is the nearest. */
export function torusDist(a: P2, b: P2, w = 1, h = 1): { d: number; image: P2 } {
  let best = Infinity, img: P2 = [b[0], b[1]];
  for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
    const x = b[0] + i * w, y = b[1] + j * h, d = Math.hypot(x - a[0], y - a[1]);
    if (d < best) { best = d; img = [x, y]; }
  }
  return { d: best, image: img };
}
/** Straight line from p with direction (dx, dy) and length L, cut into pieces inside the unit square. */
export function torusLine(p: P2, dx: number, dy: number, L: number): P2[][] {
  const n = Math.hypot(dx, dy); if (n === 0) return [[p]];
  const ux = dx / n, uy = dy / n, E = 1e-12, pieces: P2[][] = [];
  let x = wrap01(p[0]), y = wrap01(p[1]), left = L, guard = 0;
  if (x === 0 && ux < 0) x = 1; if (y === 0 && uy < 0) y = 1;
  let cur: P2[] = [[x, y]];
  while (left > E && guard++ < 20000) {
    const tx = ux > 0 ? (1 - x) / ux : ux < 0 ? -x / ux : Infinity, ty = uy > 0 ? (1 - y) / uy : uy < 0 ? -y / uy : Infinity, t = Math.min(tx, ty, left);
    let ex = x + ux * t, ey = y + uy * t; left -= t; cur.push([ex, ey]);
    if (left <= E) break;
    if (ux > 0 && ex >= 1 - E) ex = 0; else if (ux < 0 && ex <= E) ex = 1;
    if (uy > 0 && ey >= 1 - E) ey = 0; else if (uy < 0 && ey <= E) ey = 1;
    pieces.push(cur); x = ex; y = ey; cur = [[x, y]];
  }
  pieces.push(cur); return pieces;
}
/** Length of the closed geodesic of slope q/p (coprime integers) on the unit square torus. */
export const closedGeodesicLength = (p: number, q: number) => Math.hypot(p, q);

// ---------- Schwarzschild (units: r_s = 2GM/c^2 = 1, c = 1) ----------
export const R_HORIZON = 1, R_PHOTON = 1.5, R_ISCO = 3;
export const B_CRIT = (3 * Math.sqrt(3)) / 2; // critical impact parameter, about 2.598 r_s
/** u = 1/r. Light: u'' + u = 3/2 u^2; massive particle with angular momentum h (per unit mass, in r_s c): u'' + u = 1/(2 h^2) + 3/2 u^2. */
const accel = (u: number, k: number) => -u + k + 1.5 * u * u;
function rk4(u: number, v: number, k: number, h: number): [number, number] {
  const f = (uu: number) => accel(uu, k);
  const k1u = v, k1v = f(u), k2u = v + 0.5 * h * k1v, k2v = f(u + 0.5 * h * k1u), k3u = v + 0.5 * h * k2v, k3v = f(u + 0.5 * h * k2u), k4u = v + h * k3v, k4v = f(u + h * k3u);
  return [u + (h / 6) * (k1u + 2 * k2u + 2 * k3u + k4u), v + (h / 6) * (k1v + 2 * k2v + 2 * k3v + k4v)];
}
export type Track = { r: number[]; phi: number[]; captured: boolean; swept: number };
/** A light ray coming in from distance R0 with impact parameter b. phi is the swept angle (0 at the start). */
export function lightRay(b: number, R0 = 60, dphi = 0.005, maxSweep = 8 * Math.PI): Track {
  const u0 = 1 / R0; let u = u0, v = Math.sqrt(Math.max(0, 1 / (b * b) - u0 * u0 * (1 - u0))), phi = 0;
  const r = [R0], ph = [0];
  let captured = false;
  let swept = 0;
  while (phi < maxSweep) {
    const up = u, vp = v;
    [u, v] = rk4(u, v, 0, dphi); phi += dphi;
    if (u >= 1) { captured = true; r.push(1); ph.push(phi); swept = phi; break; }
    if (u <= u0 && v < 0) { const f = (up - u0) / (up - u); swept = phi - dphi + f * dphi; r.push(R0); ph.push(swept); break; }
    r.push(1 / u); ph.push(phi); swept = phi; void vp;
  }
  return { r, phi: ph, captured, swept };
}
/** Total bending of the ray in radians (the straight line would sweep pi - 2 asin(b / R0)). NaN if captured. */
export function deflection(b: number, R0 = 400): number {
  const t = lightRay(b, R0, 0.002, 10 * Math.PI); if (t.captured) return NaN;
  return t.swept - (Math.PI - 2 * Math.asin(b / R0));
}
/** Angular momentum for an orbit with turning points ra (far) and rp (near): h^2 = 1 / (ua up + (1 - ua - up)(ua + up)). */
export function hFromTurning(ra: number, rp: number): number { const ua = 1 / ra, up = 1 / rp, u3 = 1 - ua - up; return Math.sqrt(1 / (ua * up + u3 * (ua + up))); }
/** Circular orbits for angular momentum h: u = (1 +- sqrt(1 - 3/h^2))/3. Stable one is the larger r. null when h^2 < 3 (no circular orbit). */
export function circularOrbits(h: number): { stable: number; unstable: number } | null {
  const D = 1 - 3 / (h * h); if (D < -1e-12) return null; const s = Math.sqrt(Math.max(0, D));
  return { stable: 3 / (1 - s), unstable: 3 / (1 + s) };
}
/** An orbit that starts at apoapsis ra with angular momentum h and swept angle phi from 0 outwards. */
export function particleOrbit(h: number, ra: number, dphi = 0.004, maxSweep = 20 * Math.PI): Track {
  const k = 1 / (2 * h * h); let u = 1 / ra, v = 0, phi = 0; const r = [ra], ph = [0]; let captured = false;
  while (phi < maxSweep) {
    [u, v] = rk4(u, v, k, dphi); phi += dphi;
    if (u >= 1 || u < 0) { captured = u >= 1; r.push(captured ? 1 : 1e6); ph.push(phi); break; }
    r.push(1 / u); ph.push(phi);
  }
  return { r, phi: ph, captured, swept: phi };
}
/** Advance of the near point per orbit (radians) for an orbit with turning points ra, rp. Returns NaN if it plunges. */
export function precession(ra: number, rp: number): number {
  const h = hFromTurning(ra, rp), k = 1 / (2 * h * h); let u = 1 / ra, v = 0, phi = 0, hits = 0, last = 0;
  const dphi = 0.002;
  while (phi < 30 * Math.PI) {
    const [u2, v2] = rk4(u, v, k, dphi);
    if (u2 >= 1) return NaN;
    if (v <= 0 && v2 > 0) { // apoapsis (u minimum): refine by linear interpolation of v
      const f = -v / (v2 - v), at = phi + f * dphi; hits++; if (hits === 1) last = at; else return at - last - 2 * Math.PI;
    }
    u = u2; v = v2; phi += dphi;
  }
  return NaN;
}
/** Near turning point (periapsis) of the orbit that starts at apoapsis ra with angular momentum h. null if there is none (the particle plunges) or h is too small. */
export function periapsis(h: number, ra: number): number | null {
  const ua = 1 / ra, b = 1 - ua, disc = b * b + 4 * ua * b - 4 / (h * h) - 0 * ua;
  // s^2 - (1 - ua) s - ua (1 - ua) + 1/h^2 = 0  =>  s = ((1 - ua) +- sqrt((1 - ua)^2 + 4 ua (1 - ua) - 4/h^2)) / 2
  if (disc < 0) return null;
  const s = (b + Math.sqrt(disc)) / 2, s2 = (b - Math.sqrt(disc)) / 2;
  const cand = [s, s2].filter((x) => x > ua + 1e-12 && x < 1);
  if (!cand.length) return null;
  // the first turning point reached from ua going up in u is the smaller root above ua
  return 1 / Math.min(...cand);
}
