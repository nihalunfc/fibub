// Conformal maps: Moebius transformations, Joukowski airfoil with flow and lift (Kutta), Schwarz-Christoffel maps, angle checks.
// Plain TypeScript, no DOM.

export type C = [number, number];
export const cadd = (a: C, b: C): C => [a[0] + b[0], a[1] + b[1]];
export const csub = (a: C, b: C): C => [a[0] - b[0], a[1] - b[1]];
export const cmul = (a: C, b: C): C => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
export const cdiv = (a: C, b: C): C => { const d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; };
export const cabs = (a: C) => Math.hypot(a[0], a[1]);
export const carg = (a: C) => Math.atan2(a[1], a[0]);
export const cconj = (a: C): C => [a[0], -a[1]];
export const cexp = (a: C): C => { const e = Math.exp(a[0]); return [e * Math.cos(a[1]), e * Math.sin(a[1])]; };
export const clog = (a: C): C => [Math.log(cabs(a)), carg(a)];
export const csqrt = (a: C): C => { const r = Math.sqrt(cabs(a)), t = carg(a) / 2; return [r * Math.cos(t), r * Math.sin(t)]; };
export const cpow = (a: C, e: C): C => (a[0] === 0 && a[1] === 0 ? [0, 0] : cexp(cmul(e, clog(a))));
export const csin = (a: C): C => [Math.sin(a[0]) * Math.cosh(a[1]), Math.cos(a[0]) * Math.sinh(a[1])];
export const ccos = (a: C): C => [Math.cos(a[0]) * Math.cosh(a[1]), -Math.sin(a[0]) * Math.sinh(a[1])];

// ---------- Moebius ----------
export type Mob = { a: C; b: C; c: C; d: C };
export const mobDet = (m: Mob): C => csub(cmul(m.a, m.d), cmul(m.b, m.c));
/** Apply (az+b)/(cz+d). Returns null for infinity. */
export function mobApply(m: Mob, z: C): C | null {
  const den = cadd(cmul(m.c, z), m.d);
  if (cabs(den) < 1e-14) return null;
  return cdiv(cadd(cmul(m.a, z), m.b), den);
}
export const mobCompose = (f: Mob, g: Mob): Mob => ({ // f after g
  a: cadd(cmul(f.a, g.a), cmul(f.b, g.c)), b: cadd(cmul(f.a, g.b), cmul(f.b, g.d)),
  c: cadd(cmul(f.c, g.a), cmul(f.d, g.c)), d: cadd(cmul(f.c, g.b), cmul(f.d, g.d)),
});
export const mobInverse = (m: Mob): Mob => ({ a: m.d, b: [-m.b[0], -m.b[1]], c: [-m.c[0], -m.c[1]], d: m.a });
/** Fixed points (0, 1 or 2 finite ones; the identity returns []). */
export function mobFixed(m: Mob): C[] {
  // c z^2 + (d - a) z - b = 0
  const A = m.c, B = csub(m.d, m.a), Cc: C = [-m.b[0], -m.b[1]];
  if (cabs(A) < 1e-14) { if (cabs(B) < 1e-14) return []; return [cdiv([-Cc[0], -Cc[1]], B)]; }
  const disc = csub(cmul(B, B), cmul([4, 0], cmul(A, Cc)));
  if (cabs(disc) < 1e-12) return [cdiv([-B[0], -B[1]], cmul([2, 0], A))];
  const s = csqrt(disc), den = cmul([2, 0], A);
  return [cdiv(csub(s, B), den), cdiv(csub([-s[0], -s[1]], B), den)];
}
/** A point of the Riemann sphere: a finite complex number, or the point at infinity (null, as `mobApply` returns it, or any value with an infinite or NaN part). */
export type CInf = C | null;
const isInf = (z: CInf): z is null => z === null || !Number.isFinite(z[0]) || !Number.isFinite(z[1]);
/**
 * Cross-ratio (z1,z2;z3,z4) = (z1-z3)(z2-z4)/((z1-z4)(z2-z3)); preserved by every Moebius map.
 * One point may be the point at infinity (`null`, which is what `mobApply` returns at a pole): the cross ratio is well defined there as the limit,
 * found by dropping the two factors that contain it. For example z1 = infinity gives (z2-z4)/(z2-z3); z4 = infinity gives (z1-z3)/(z2-z3).
 * Two or more points at infinity are coincident points, where the cross ratio is not defined: that throws.
 * If two finite points coincide in a way that makes the denominator zero (z1 = z4 or z2 = z3) the result is a complex infinity (components Infinity/NaN), as before.
 */
export function crossRatio(z1: CInf, z2: CInf, z3: CInf, z4: CInf): C {
  const inf = [z1, z2, z3, z4].filter(isInf).length;
  if (inf > 1) throw new Error('crossRatio: two points at infinity coincide, so the cross ratio is not defined; use distinct points (at most one at infinity)');
  if (inf === 0) { const a = z1 as C, b = z2 as C, c = z3 as C, d = z4 as C; return cdiv(cmul(csub(a, c), csub(b, d)), cmul(csub(a, d), csub(b, c))); }
  // limit as the point at infinity goes to infinity: the two factors holding it cancel (same sign each side)
  if (isInf(z1)) return cdiv(csub(z2 as C, z4 as C), csub(z2 as C, z3 as C));
  if (isInf(z2)) return cdiv(csub(z1 as C, z3 as C), csub(z1 as C, z4 as C));
  if (isInf(z3)) return cdiv(csub(z2 as C, z4 as C), csub(z1 as C, z4 as C));
  return cdiv(csub(z1 as C, z3 as C), csub(z2 as C, z3 as C));
}
/** The unique Moebius map sending z1,z2,z3 to w1,w2,w3 (finite, distinct points). */
export function mobFromThree(z: [C, C, C], w: [C, C, C]): Mob {
  const toStd = (p: [C, C, C]): Mob => { // p0 -> 0, p1 -> 1, p2 -> infinity
    const [p0, p1, p2] = p;
    return { a: csub(p1, p2), b: cmul([-1, 0], cmul(p0, csub(p1, p2))), c: csub(p1, p0), d: cmul([-1, 0], cmul(p2, csub(p1, p0))) };
  };
  return mobCompose(mobInverse(toStd(w)), toStd(z));
}
/** Image of the circle |z - c| = r under m: a circle (centre, radius) or a line (through point, direction). */
export function mobCircle(m: Mob, c: C, r: number): { kind: 'circle'; centre: C; r: number } | { kind: 'line'; point: C; dir: C } {
  const pts = [0, 1, 2].map((k) => mobApply(m, cadd(c, [r * Math.cos((2 * Math.PI * k) / 3), r * Math.sin((2 * Math.PI * k) / 3)]))).filter((p): p is C => p !== null);
  // a circle through the pole maps to a line
  const poleDist = mobPole(m) ? Math.abs(cabs(csub(mobPole(m)!, c)) - r) : Infinity;
  if (poleDist < 1e-9 * (1 + r) || pts.length < 3) {
    const q = [0.3, 1.9].map((t) => mobApply(m, cadd(c, [r * Math.cos(t), r * Math.sin(t)]))).filter((p): p is C => p !== null);
    return { kind: 'line', point: q[0], dir: csub(q[1], q[0]) };
  }
  // circumcentre of three points
  const [p1, p2, p3] = pts;
  const d = 2 * (p1[0] * (p2[1] - p3[1]) + p2[0] * (p3[1] - p1[1]) + p3[0] * (p1[1] - p2[1]));
  if (Math.abs(d) < 1e-14) return { kind: 'line', point: p1, dir: csub(p2, p1) };
  const s = (p: C) => p[0] * p[0] + p[1] * p[1];
  const ux = (s(p1) * (p2[1] - p3[1]) + s(p2) * (p3[1] - p1[1]) + s(p3) * (p1[1] - p2[1])) / d;
  const uy = (s(p1) * (p3[0] - p2[0]) + s(p2) * (p1[0] - p3[0]) + s(p3) * (p2[0] - p1[0])) / d;
  return { kind: 'circle', centre: [ux, uy], r: Math.hypot(p1[0] - ux, p1[1] - uy) };
}
export const mobPole = (m: Mob): C | null => (cabs(m.c) < 1e-14 ? null : cdiv([-m.d[0], -m.d[1]], m.c));

// ---------- derivatives and angles ----------
export type CF = (z: C) => C;
/** f'(z) by a central difference in a complex direction (accurate to about 1e-8). */
export function derivative(f: CF, z: C, h = 1e-6): C {
  const s = Math.max(1, cabs(z)) * h;
  return cdiv(csub(f([z[0] + s, z[1]]), f([z[0] - s, z[1]])), [2 * s, 0]);
}
/**
 * Angle between the images of two directions u, v at z, plus the local scale factor |f'|.
 * UNITS: `angle` and `before` are in DEGREES (0 to 180), kept from the first version. Every other angle in this module is in radians,
 * so use `angleRad` and `beforeRad` (the same numbers in radians, 0 to pi) when mixing with the rest. `angle` is NaN when `ok` is false; so is `angleRad`.
 */
export function imageAngle(f: CF, z: C, u: C, v: C, h = 1e-5): { angle: number; before: number; angleRad: number; beforeRad: number; scale: number; ok: boolean } {
  const s = h * Math.max(1, cabs(z));
  const unit = (w: C): C => { const n = cabs(w); return [w[0] / n, w[1] / n]; };
  const uu = unit(u), vv = unit(v);
  const fz = f(z), fu = f(cadd(z, [s * uu[0], s * uu[1]])), fv = f(cadd(z, [s * vv[0], s * vv[1]]));
  const du = csub(fu, fz), dv = csub(fv, fz);
  const nu = cabs(du), nv = cabs(dv);
  const ok = [nu, nv, fz[0], fz[1]].every(Number.isFinite) && nu > 1e-300 && nv > 1e-300;
  const angR = (a: C, b: C) => Math.abs(carg(cdiv(b, a))), ang = (a: C, b: C) => (angR(a, b) * 180) / Math.PI;
  return { angle: ok ? ang(du, dv) : NaN, before: ang(uu, vv), angleRad: ok ? angR(du, dv) : NaN, beforeRad: angR(uu, vv), scale: ok ? (nu + nv) / (2 * s) : NaN, ok };
}

// ---------- Joukowski airfoil and flow ----------
export const joukowski = (z: C, a = 1): C => cadd(z, cdiv([a * a, 0], z));
export type Foil = { xc: number; yc: number; R: number; beta: number; encloses0: boolean };
/** Circle through zeta = 1 with centre (xc, yc): the trailing edge is at w = 2. */
export function foil(xc: number, yc: number): Foil {
  const R = Math.hypot(1 - xc, yc);
  return { xc, yc, R, beta: Math.asin(Math.max(-1, Math.min(1, yc / R))), encloses0: Math.hypot(xc, yc) < R };
}
/** Kutta condition: Gamma = 4 pi U R sin(alpha + beta), clockwise positive. */
export const circulation = (f: Foil, U: number, alpha: number) => 4 * Math.PI * U * f.R * Math.sin(alpha + f.beta);
/** Kutta-Joukowski lift per unit span: rho U Gamma. */
export const liftPerSpan = (f: Foil, rho: number, U: number, alpha: number) => rho * U * circulation(f, U, alpha);
/** Outline of the airfoil (w plane), counterclockwise, n points. */
export function outline(f: Foil, n = 400): C[] {
  const out: C[] = [];
  for (let i = 0; i < n; i++) { const t = (2 * Math.PI * i) / n; out.push(joukowski([f.xc + f.R * Math.cos(t), f.yc + f.R * Math.sin(t)])); }
  return out;
}
export function chordOf(f: Foil): number {
  const o = outline(f, 2000); let lo = Infinity, hi = -Infinity;
  for (const p of o) { lo = Math.min(lo, p[0]); hi = Math.max(hi, p[0]); }
  return hi - lo;
}
export function thicknessOf(f: Foil): number {
  const o = outline(f, 2000); let lo = Infinity, hi = -Infinity;
  for (const p of o) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); }
  return hi - lo;
}
/** dW/dzeta for the flow past the circle (freestream speed U at angle alpha, circulation gamma). */
export function dW(f: Foil, U: number, alpha: number, gamma: number, zeta: C): C {
  const zp = csub(zeta, [f.xc, f.yc]);
  const e1: C = [Math.cos(alpha), -Math.sin(alpha)], e2: C = [Math.cos(alpha), Math.sin(alpha)];
  const t = csub(e1, cdiv(cmul([f.R * f.R, 0], e2), cmul(zp, zp)));
  return cadd([U * t[0], U * t[1]], cdiv([0, gamma / (2 * Math.PI)], zp));
}
/** Velocity (u, v) at a point zeta of the circle plane. */
export const velocityZeta = (f: Foil, U: number, alpha: number, gamma: number, zeta: C): C => cconj(dW(f, U, alpha, gamma, zeta));
/** Speed in the w plane at the point w(zeta): |dW/dzeta| / |dw/dzeta|. */
export function speedW(f: Foil, U: number, alpha: number, gamma: number, zeta: C): number {
  const dwdz = csub([1, 0], cdiv([1, 0], cmul(zeta, zeta)));
  return cabs(dW(f, U, alpha, gamma, zeta)) / cabs(dwdz);
}
export const pressureCoefficient = (speed: number, U: number) => 1 - (speed * speed) / (U * U);
/** Lift coefficient CL = L / (1/2 rho U^2 chord). */
export const liftCoefficient = (f: Foil, alpha: number) => (liftPerSpan(f, 1, 1, alpha)) / (0.5 * chordOf(f));
/** Lift from integrating the pressure around the outline (an independent check of rho U Gamma). */
export function liftByPressure(f: Foil, rho: number, U: number, alpha: number, n = 20000): number {
  const gamma = circulation(f, U, alpha);
  let Fx = 0, Fy = 0;
  let prev = joukowski([f.xc + f.R, f.yc]);
  for (let i = 1; i <= n; i++) {
    const t = (2 * Math.PI * i) / n, z: C = [f.xc + f.R * Math.cos(t), f.yc + f.R * Math.sin(t)], w = joukowski(z);
    const mid: C = [f.xc + f.R * Math.cos(t - Math.PI / n), f.yc + f.R * Math.sin(t - Math.PI / n)];
    const p = -0.5 * rho * Math.pow(speedW(f, U, alpha, gamma, mid), 2); // p - p_inf = -1/2 rho q^2 + 1/2 rho U^2 (constant drops out of a closed integral)
    Fx += -p * (w[1] - prev[1]); Fy += p * (w[0] - prev[0]);
    prev = w;
  }
  return -Fx * Math.sin(alpha) + Fy * Math.cos(alpha);
}
/** Surface speeds on the airfoil as an array of {theta, speed}; the trailing edge is at theta = 0. */
export function surfaceSpeeds(f: Foil, U: number, alpha: number, n = 360) {
  const g = circulation(f, U, alpha), out: { theta: number; w: C; speed: number }[] = [];
  for (let i = 0; i < n; i++) { const t = (2 * Math.PI * (i + 0.5)) / n, z: C = [f.xc + f.R * Math.cos(t), f.yc + f.R * Math.sin(t)]; out.push({ theta: t, w: joukowski(z), speed: speedW(f, U, alpha, g, z) }); }
  return out;
}
/** Trace one streamline in the circle plane (RK4, constant arc length), from a start point downstream until it leaves the box or hits the circle. */
export function streamline(f: Foil, U: number, alpha: number, start: C, box: number, step = 0.05, max = 1500): C[] {
  const g = circulation(f, U, alpha), pts: C[] = [start];
  const dir = (z: C): C | null => { const v = velocityZeta(f, U, alpha, g, z), n = cabs(v); return n < 1e-9 ? null : [v[0] / n, v[1] / n]; };
  let z = start;
  for (let i = 0; i < max; i++) {
    const k1 = dir(z); if (!k1) break;
    const k2 = dir([z[0] + (step / 2) * k1[0], z[1] + (step / 2) * k1[1]]); if (!k2) break;
    const k3 = dir([z[0] + (step / 2) * k2[0], z[1] + (step / 2) * k2[1]]); if (!k3) break;
    const k4 = dir([z[0] + step * k3[0], z[1] + step * k3[1]]); if (!k4) break;
    z = [z[0] + (step / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]), z[1] + (step / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1])];
    if (Math.hypot(z[0] - f.xc, z[1] - f.yc) < f.R * 1.002) break;
    pts.push(z);
    if (Math.abs(z[0]) > box || Math.abs(z[1]) > box) break;
  }
  return pts;
}

// ---------- Schwarz-Christoffel ----------
/** w(z) = w0 + integral from z0 to z of prod (t - x_k)^e_k dt, along a straight path with adaptive Gauss-Legendre. z0 and z in the open upper half plane (or z0 = a regular point). */
export type SC = { pre: number[]; exps: number[]; z0: C; w0: C; scale: C };
const GL_X = [-0.9602898564975363, -0.7966664774136267, -0.5255324099163290, -0.1834346424956498, 0.1834346424956498, 0.5255324099163290, 0.7966664774136267, 0.9602898564975363];
const GL_W = [0.1012285362903763, 0.2223810344533745, 0.3137066458778873, 0.3626837833783620, 0.3626837833783620, 0.3137066458778873, 0.2223810344533745, 0.1012285362903763];
function integrand(sc: SC, t: C): C {
  let r: C = [1, 0];
  for (let k = 0; k < sc.pre.length; k++) r = cmul(r, cpow(csub(t, [sc.pre[k], 0]), [sc.exps[k], 0]));
  return cmul(sc.scale, r);
}
function gl(sc: SC, a: C, b: C): C {
  const m: C = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], h: C = [(b[0] - a[0]) / 2, (b[1] - a[1]) / 2];
  let s: C = [0, 0];
  for (let i = 0; i < 8; i++) s = cadd(s, cmul([GL_W[i], 0], integrand(sc, cadd(m, cmul([GL_X[i], 0], h)))));
  return cmul(s, h);
}
function adapt(sc: SC, a: C, b: C, whole: C, tol: number, depth: number): C {
  const m: C = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const l = gl(sc, a, m), r = gl(sc, m, b), sum = cadd(l, r);
  if (depth <= 0 || cabs(csub(sum, whole)) < tol) return sum;
  return cadd(adapt(sc, a, m, l, tol / 2, depth - 1), adapt(sc, m, b, r, tol / 2, depth - 1));
}
export function scMap(sc: SC, z: C): C {
  // Near a prevertex the integrand is singular (a power law): stop a short way before it and add that last stretch in closed form.
  let k = -1, dmin = 1e-3;
  for (let j = 0; j < sc.pre.length; j++) { const d = cabs(csub(z, [sc.pre[j], 0])); if (d < dmin) { dmin = d; k = j; } }
  let end = z, tail: C = [0, 0];
  if (k >= 0 && dmin > 0) {
    const x: C = [sc.pre[k], 0], delta = 1e-3, dir = cdiv(csub(sc.z0, z), [cabs(csub(sc.z0, z)) || 1, 0]);
    // point at distance delta from z towards z0 (enough to keep the other singularities away)
    end = cadd(z, cmul([Math.max(delta - 0, 0), 0], dir));
    const e = sc.exps[k];
    const rest = (t: C): C => { let r: C = sc.scale; for (let j = 0; j < sc.pre.length; j++) if (j !== k) r = cmul(r, cpow(csub(t, [sc.pre[j], 0]), [sc.exps[j], 0])); return r; };
    const A = rest(z);
    const fz = cpow(csub(z, x), [e + 1, 0]), fe = cpow(csub(end, x), [e + 1, 0]);
    tail = cdiv(cmul(A, csub(fz, fe)), [e + 1, 0]);
  } else if (k >= 0) { return cadd(sc.w0, [NaN, NaN]); }
  const whole = gl(sc, sc.z0, end);
  const I = adapt(sc, sc.z0, end, whole, 1e-11, 40);
  return cadd(cadd(sc.w0, I), tail);
}
/** Upper half plane to the rectangle with corners +-K, +-K + iK': w = integral dt / sqrt((1-t^2)(1-k^2 t^2)); prevertices +-1, +-1/k. */
export function rectangleSC(k: number): SC {
  return { pre: [-1 / k, -1, 1, 1 / k], exps: [-0.5, -0.5, -0.5, -0.5], z0: [0, 0], w0: [0, 0], scale: [-1 / k, 0] }; // (1-t^2)(1-k^2t^2) = k^2 (t^2-1)(t^2-1/k^2)
}
/** Complete elliptic integral K(m) (parameter m = k^2) by the arithmetic-geometric mean. */
export function ellipticK(m: number): number {
  if (m >= 1) return Infinity;
  let a = 1, b = Math.sqrt(1 - m);
  for (let i = 0; i < 40 && Math.abs(a - b) > 1e-16 * a; i++) [a, b] = [(a + b) / 2, Math.sqrt(a * b)];
  return Math.PI / (2 * a);
}
/** Upper half plane to an equilateral triangle: prevertices 0 and 1 (exponent -2/3 each), the third vertex at infinity. */
export function triangleSC(): SC { return { pre: [0, 1], exps: [-2 / 3, -2 / 3], z0: [0.5, 0], w0: [0, 0], scale: [1, 0] }; }
/** Map a polyline of points in the upper half plane: integrates segment by segment (cheap), starting from the exact map of the first point. */
export function scPolyline(sc: SC, pts: C[]): C[] {
  if (!pts.length) return [];
  const out: C[] = [scMap(sc, pts[0])];
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i];
    const whole = gl(sc, a, b);
    out.push(cadd(out[i - 1], adapt(sc, a, b, whole, 1e-10, 30)));
  }
  return out;
}
