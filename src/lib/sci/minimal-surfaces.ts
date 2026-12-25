// Minimal surfaces (no DOM): closed-form surfaces with mean curvature 0, the Weierstrass-Enneper representation,
// the catenoid-helicoid associate family, discrete mean curvature, and a soap-film relaxation (Pinkall-Polthier
// iteration with cotangent weights) over a wire. The checks are in tests/eqviz2/minimal-surfaces.mjs.
import type { CFn } from './complex-plotter.ts';

export type V3 = [number, number, number];
export type Param = (u: number, v: number) => V3;

// ---------- Closed-form surfaces ----------
/** Catenoid of waist radius a, with u the angle and v the height. */
export const catenoid = (a = 1): Param => (u, v) => [a * Math.cosh(v / a) * Math.cos(u), a * Math.cosh(v / a) * Math.sin(u), v];
/** Associate family of the helicoid (theta = 0) and catenoid (theta = pi/2). Every member has E = G = cosh^2 v, F = 0, so all are isometric. */
export const associate = (theta: number): Param => (u, v) => {
  const c = Math.cos(theta), s = Math.sin(theta), sh = Math.sinh(v), ch = Math.cosh(v);
  return [c * sh * Math.sin(u) + s * ch * Math.cos(u), -c * sh * Math.cos(u) + s * ch * Math.sin(u), c * u + s * v];
};
/** Enneper's surface in Cartesian parameters (u, v). */
export const enneper: Param = (u, v) => [u - (u * u * u) / 3 + u * v * v, v - (v * v * v) / 3 + v * u * u, u * u - v * v];
/** Scherk's doubly periodic surface z = ln(cos y / cos x), for |x|, |y| < pi/2. */
export const scherkDoubly: Param = (x, y) => [x, y, Math.log(Math.cos(y) / Math.cos(x))];
/** One sheet of Scherk's singly periodic surface (the tower) sin z = sinh x sinh y, valid where |sinh x sinh y| < 1. */
export const scherkTower: Param = (x, y) => [x, y, Math.asin(Math.sinh(x) * Math.sinh(y))];
/** Non-minimal contrasts: a sphere (mean curvature 1/R), a cylinder (1/(2R)) and a plane. */
export const sphere = (R = 1): Param => (u, v) => [R * Math.cos(v) * Math.cos(u), R * Math.cos(v) * Math.sin(u), R * Math.sin(v)];
export const cylinder = (R = 1): Param => (u, v) => [R * Math.cos(u), R * Math.sin(u), v];

/** Mean curvature H = (k1 + k2)/2 and Gaussian curvature K = k1 k2 of a parametrised surface, from central differences. */
export function curvature(P: Param, u: number, v: number, h = 1e-3): { H: number; K: number; E: number; F: number; G: number; n: V3 } {
  const p = (du: number, dv: number) => P(u + du * h, v + dv * h);
  const c = p(0, 0), pu = p(1, 0), mu = p(-1, 0), pv = p(0, 1), mv = p(0, -1);
  const Xu = [0, 1, 2].map((i) => (pu[i] - mu[i]) / (2 * h)), Xv = [0, 1, 2].map((i) => (pv[i] - mv[i]) / (2 * h));
  const Xuu = [0, 1, 2].map((i) => (pu[i] - 2 * c[i] + mu[i]) / (h * h)), Xvv = [0, 1, 2].map((i) => (pv[i] - 2 * c[i] + mv[i]) / (h * h));
  const a = p(1, 1), b = p(1, -1), d = p(-1, 1), e = p(-1, -1);
  const Xuv = [0, 1, 2].map((i) => (a[i] - b[i] - d[i] + e[i]) / (4 * h * h));
  const dot = (x: number[], y: number[]) => x[0] * y[0] + x[1] * y[1] + x[2] * y[2];
  const cr = [Xu[1] * Xv[2] - Xu[2] * Xv[1], Xu[2] * Xv[0] - Xu[0] * Xv[2], Xu[0] * Xv[1] - Xu[1] * Xv[0]];
  const len = Math.hypot(cr[0], cr[1], cr[2]);
  const n: V3 = [cr[0] / len, cr[1] / len, cr[2] / len];
  const E = dot(Xu, Xu), F = dot(Xu, Xv), G = dot(Xv, Xv), L = dot(Xuu, n), M = dot(Xuv, n), N = dot(Xvv, n);
  const den = E * G - F * F;
  return { H: (E * N - 2 * F * M + G * L) / (2 * den), K: (L * N - M * M) / den, E, F, G, n };
}

/** The shape of a graph z = f(x, y) is minimal when (1 + fy^2) fxx - 2 fx fy fxy + (1 + fx^2) fyy = 0. Returns that left-hand side by finite differences. */
export function graphMinimalResidual(f: (x: number, y: number) => number, x: number, y: number, h = 1e-3): number {
  const fx = (f(x + h, y) - f(x - h, y)) / (2 * h), fy = (f(x, y + h) - f(x, y - h)) / (2 * h);
  const fxx = (f(x + h, y) - 2 * f(x, y) + f(x - h, y)) / (h * h), fyy = (f(x, y + h) - 2 * f(x, y) + f(x, y - h)) / (h * h);
  const fxy = (f(x + h, y + h) - f(x + h, y - h) - f(x - h, y + h) + f(x - h, y - h)) / (4 * h * h);
  return ((1 + fy * fy) * fxx - 2 * fx * fy * fxy + (1 + fx * fx) * fyy) / Math.pow(1 + fx * fx + fy * fy, 1.5);
}

/** Area of a parametrised patch by the midpoint rule. */
export function patchArea(P: Param, u0: number, u1: number, v0: number, v1: number, nu = 120, nv = 120, h = 1e-5): number {
  let s = 0;
  const du = (u1 - u0) / nu, dv = (v1 - v0) / nv;
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
    const c = curvature(P, u0 + (i + 0.5) * du, v0 + (j + 0.5) * dv, h);
    s += Math.sqrt(Math.max(0, c.E * c.G - c.F * c.F)) * du * dv;
  }
  return s;
}

/** Catenoid facts: a cosh(h/a) = R for rings of radius R at heights +-h. Returns the waist a (the wider of the two solutions, the stable one) and aThin (the narrow, unstable one), or null when the rings are too far apart. */
export function catenoidWaist(R: number, h: number): { a: number; aThin: number } | null {
  // a cosh(h/a) = R. With s = h/a: h = R s / cosh s, largest at s* = 1.19967864 (where s tanh s = 1).
  const sMax = 1.19967864025773;
  if (h > (R * sMax) / Math.cosh(sMax) + 1e-12) return null;
  const g = (s: number) => (R * s) / Math.cosh(s) - h;
  const bis = (lo: number, hi: number) => { for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (g(lo) * g(m) <= 0) hi = m; else lo = m; } return (lo + hi) / 2; };
  const sThin = bis(1e-12, sMax), sFat = bis(sMax, 40);
  return { a: h / sThin, aThin: h / sFat };
}
/** The critical ratio h/R above which no catenoid joins two coaxial rings: max over s of s / cosh s = 0.6627434. */
export const CATENOID_CRITICAL = 1.19967864025773 / Math.cosh(1.19967864025773);
/** Area of the catenoid a cosh(z/a) between z = -h and z = h. */
export const catenoidArea = (a: number, h: number) => 2 * Math.PI * a * h + Math.PI * a * a * Math.sinh((2 * h) / a);

// ---------- Weierstrass-Enneper ----------
export type Grid = { nr: number; np: number; pos: Float64Array; bad: Uint8Array; rho: Float64Array; phi: Float64Array };
type C3 = [number, number, number, number, number, number]; // re, im of three integrands
function integrand(f: CFn, g: CFn, re: number, im: number): C3 | null {
  const F = f(re, im), G = g(re, im);
  if (![F[0], F[1], G[0], G[1]].every(Number.isFinite)) return null;
  const g2r = G[0] * G[0] - G[1] * G[1], g2i = 2 * G[0] * G[1];
  // phi1 = F (1 - g^2) / 2, phi2 = i F (1 + g^2) / 2, phi3 = F g
  const a = [1 - g2r, -g2i], b = [1 + g2r, g2i];
  const p1: [number, number] = [(F[0] * a[0] - F[1] * a[1]) / 2, (F[0] * a[1] + F[1] * a[0]) / 2];
  const q: [number, number] = [(F[0] * b[0] - F[1] * b[1]) / 2, (F[0] * b[1] + F[1] * b[0]) / 2];
  const p2: [number, number] = [-q[1], q[0]];
  const p3: [number, number] = [F[0] * G[0] - F[1] * G[1], F[0] * G[1] + F[1] * G[0]];
  const out: C3 = [p1[0], p1[1], p2[0], p2[1], p3[0], p3[1]];
  return out.every(Number.isFinite) ? out : null;
}
/**
 * Surface X(z) = Re( e^{i theta} * integral of (f (1-g^2)/2, i f (1+g^2)/2, f g) dz ) over the polar patch rho0 <= |z| <= rho1, phi0 <= arg z <= phi1.
 * The integral is taken from the corner (rho0, phi0) first along the ray, then round the circle (Simpson's rule on every cell). Where f or g is not finite the point is marked bad. The surface is then moved sideways so the mean of x and y is 0 (it is only defined up to a shift).
 */
export function weierstrass(f: CFn, g: CFn, rho0: number, rho1: number, nr: number, phi0: number, phi1: number, np: number, theta = 0): Grid {
  const rho = new Float64Array(nr + 1), phi = new Float64Array(np + 1);
  for (let i = 0; i <= nr; i++) rho[i] = rho0 + ((rho1 - rho0) * i) / nr;
  for (let j = 0; j <= np; j++) phi[j] = phi0 + ((phi1 - phi0) * j) / np;
  const I = new Float64Array((nr + 1) * (np + 1) * 6), bad = new Uint8Array((nr + 1) * (np + 1));
  const idx = (i: number, j: number) => i * (np + 1) + j;
  // Simpson over a path piece: z(t) from za to zb with dz = zdot dt over t in [0,1]
  const seg = (z: (t: number) => [number, number], zd: (t: number) => [number, number]): C3 | null => {
    const acc: C3 = [0, 0, 0, 0, 0, 0];
    const wts = [1, 4, 1];
    for (let k = 0; k < 3; k++) {
      const t = k / 2, zz = z(t), d = zd(t), v = integrand(f, g, zz[0], zz[1]);
      if (!v) return null;
      for (let c = 0; c < 3; c++) { const re = v[2 * c], im = v[2 * c + 1]; acc[2 * c] += (wts[k] / 6) * (re * d[0] - im * d[1]); acc[2 * c + 1] += (wts[k] / 6) * (re * d[1] + im * d[0]); }
    }
    return acc;
  };
  const c0 = Math.cos(phi0), s0 = Math.sin(phi0);
  let failed = false;
  // ray at phi0
  const ray = new Float64Array((nr + 1) * 6);
  for (let i = 1; i <= nr; i++) {
    const ra = rho[i - 1], rb = rho[i];
    const s = failed ? null : seg((t) => [(ra + (rb - ra) * t) * c0, (ra + (rb - ra) * t) * s0], () => [(rb - ra) * c0, (rb - ra) * s0]);
    if (!s) { failed = true; for (let c = 0; c < 6; c++) ray[i * 6 + c] = NaN; continue; }
    for (let c = 0; c < 6; c++) ray[i * 6 + c] = ray[(i - 1) * 6 + c] + s[c];
  }
  // check the corner itself is usable
  if (!integrand(f, g, rho0 * c0, rho0 * s0)) for (let c = 0; c < ray.length; c++) ray[c] = NaN;
  for (let i = 0; i <= nr; i++) {
    for (let c = 0; c < 6; c++) I[idx(i, 0) * 6 + c] = ray[i * 6 + c];
    let dead = Number.isNaN(ray[i * 6]);
    const R = rho[i];
    for (let j = 1; j <= np; j++) {
      const pa = phi[j - 1], pb = phi[j];
      let s: C3 | null = null;
      if (!dead) s = seg((t) => { const p = pa + (pb - pa) * t; return [R * Math.cos(p), R * Math.sin(p)]; }, (t) => { const p = pa + (pb - pa) * t; return [-R * Math.sin(p) * (pb - pa), R * Math.cos(p) * (pb - pa)]; });
      if (!s) { dead = true; }
      for (let c = 0; c < 6; c++) I[idx(i, j) * 6 + c] = dead ? NaN : I[idx(i, j - 1) * 6 + c] + (s as C3)[c];
    }
  }
  const pos = new Float64Array((nr + 1) * (np + 1) * 3), ct = Math.cos(theta), st = Math.sin(theta);
  for (let k = 0; k < (nr + 1) * (np + 1); k++) {
    for (let c = 0; c < 3; c++) {
      const re = I[k * 6 + 2 * c], im = I[k * 6 + 2 * c + 1];
      pos[k * 3 + c] = ct * re - st * im; // Re(e^{i theta} (re + i im))
    }
    if (!pos.slice(k * 3, k * 3 + 3).every(Number.isFinite)) bad[k] = 1;
  }
  // The integral starts at the corner, so the surface sits off its axis by a constant. Move x and y so their mean over the usable points is 0 (the last column repeats the first when the patch goes right round the circle).
  let sx = 0, sy = 0, cnt = 0;
  for (let i = 0; i <= nr; i++) for (let j = 0; j < np || (np === 0 && j === 0); j++) { const k = idx(i, j); if (!bad[k]) { sx += pos[k * 3]; sy += pos[k * 3 + 1]; cnt++; } }
  if (cnt) for (let k = 0; k < (nr + 1) * (np + 1); k++) { pos[k * 3] -= sx / cnt; pos[k * 3 + 1] -= sy / cnt; }
  return { nr, np, pos, bad, rho, phi };
}

/** Discrete mean-curvature magnitude at the interior grid points of a Weierstrass patch, from the fundamental forms of the grid (central differences in rho and phi). */
export function gridCurvature(G: Grid, i: number, j: number): { H: number; K: number } | null {
  if (i < 1 || i >= G.nr || j < 1 || j >= G.np) return null;
  const get = (a: number, b: number) => [G.pos[(a * (G.np + 1) + b) * 3], G.pos[(a * (G.np + 1) + b) * 3 + 1], G.pos[(a * (G.np + 1) + b) * 3 + 2]];
  const hu = G.rho[1] - G.rho[0], hv = G.phi[1] - G.phi[0];
  const c = get(i, j), pu = get(i + 1, j), mu = get(i - 1, j), pv = get(i, j + 1), mv = get(i, j - 1), a = get(i + 1, j + 1), b = get(i + 1, j - 1), d = get(i - 1, j + 1), e = get(i - 1, j - 1);
  const all = [c, pu, mu, pv, mv, a, b, d, e];
  if (!all.every((p) => p.every(Number.isFinite))) return null;
  const Xu = c.map((_, k) => (pu[k] - mu[k]) / (2 * hu)), Xv = c.map((_, k) => (pv[k] - mv[k]) / (2 * hv));
  const Xuu = c.map((_, k) => (pu[k] - 2 * c[k] + mu[k]) / (hu * hu)), Xvv = c.map((_, k) => (pv[k] - 2 * c[k] + mv[k]) / (hv * hv));
  const Xuv = c.map((_, k) => (a[k] - b[k] - d[k] + e[k]) / (4 * hu * hv));
  const dot = (x: number[], y: number[]) => x[0] * y[0] + x[1] * y[1] + x[2] * y[2];
  const cr = [Xu[1] * Xv[2] - Xu[2] * Xv[1], Xu[2] * Xv[0] - Xu[0] * Xv[2], Xu[0] * Xv[1] - Xu[1] * Xv[0]], len = Math.hypot(cr[0], cr[1], cr[2]);
  if (!(len > 1e-12)) return null;
  const n = cr.map((x) => x / len);
  const E = dot(Xu, Xu), F = dot(Xu, Xv), Gg = dot(Xv, Xv), L = dot(Xuu, n), M = dot(Xuv, n), N = dot(Xvv, n), den = E * Gg - F * F;
  return { H: (E * N - 2 * F * M + Gg * L) / (2 * den), K: (L * N - M * M) / den };
}

// ---------- Soap film by relaxation ----------
export type Mesh = { n: number; pos: Float64Array; tri: Int32Array; fixed: Uint8Array; nb: number[][]; kind: 'disk' | 'annulus'; rings: number; seg: number };
export type Wire = (t: number) => V3; // t in [0, 2 pi)

/** A disk-shaped film: a centre point, `rings` rings of `seg` points, the outer ring on the wire. Starts as a cone to the wire's centroid. */
export function diskMesh(rings: number, seg: number, wire: Wire): Mesh {
  const n = 1 + rings * seg, pos = new Float64Array(n * 3), fixed = new Uint8Array(n);
  const w: V3[] = []; for (let i = 0; i < seg; i++) w.push(wire((2 * Math.PI * i) / seg));
  const cen: V3 = [0, 0, 0]; for (const p of w) for (let c = 0; c < 3; c++) cen[c] += p[c] / seg;
  for (let c = 0; c < 3; c++) pos[c] = cen[c];
  const id = (k: number, i: number) => 1 + (k - 1) * seg + (((i % seg) + seg) % seg);
  for (let k = 1; k <= rings; k++) for (let i = 0; i < seg; i++) for (let c = 0; c < 3; c++) pos[id(k, i) * 3 + c] = cen[c] + (k / rings) * (w[i][c] - cen[c]);
  for (let i = 0; i < seg; i++) fixed[id(rings, i)] = 1;
  const tri: number[] = [];
  for (let i = 0; i < seg; i++) tri.push(0, id(1, i), id(1, i + 1));
  for (let k = 1; k < rings; k++) for (let i = 0; i < seg; i++) { const a = id(k, i), b = id(k, i + 1), c = id(k + 1, i), d = id(k + 1, i + 1); tri.push(a, c, d, a, d, b); }
  return finishMesh(n, pos, tri, fixed, 'disk', rings, seg);
}
/** An annulus-shaped film between two wires (ring 0 on wire0, ring `rings` on wire1). */
export function annulusMesh(rings: number, seg: number, wire0: Wire, wire1: Wire): Mesh {
  const n = (rings + 1) * seg, pos = new Float64Array(n * 3), fixed = new Uint8Array(n);
  const id = (k: number, i: number) => k * seg + (((i % seg) + seg) % seg);
  for (let i = 0; i < seg; i++) {
    const a = wire0((2 * Math.PI * i) / seg), b = wire1((2 * Math.PI * i) / seg);
    for (let k = 0; k <= rings; k++) for (let c = 0; c < 3; c++) pos[id(k, i) * 3 + c] = a[c] + (k / rings) * (b[c] - a[c]);
    fixed[id(0, i)] = 1; fixed[id(rings, i)] = 1;
  }
  const tri: number[] = [];
  for (let k = 0; k < rings; k++) for (let i = 0; i < seg; i++) { const a = id(k, i), b = id(k, i + 1), c = id(k + 1, i), d = id(k + 1, i + 1); tri.push(a, c, d, a, d, b); }
  return finishMesh(n, pos, tri, fixed, 'annulus', rings, seg);
}
function finishMesh(n: number, pos: Float64Array, tri: number[], fixed: Uint8Array, kind: 'disk' | 'annulus', rings: number, seg: number): Mesh {
  const sets: Set<number>[] = Array.from({ length: n }, () => new Set<number>());
  for (let t = 0; t < tri.length; t += 3) for (let k = 0; k < 3; k++) { const a = tri[t + k], b = tri[t + ((k + 1) % 3)]; sets[a].add(b); sets[b].add(a); }
  return { n, pos, tri: Int32Array.from(tri), fixed, nb: sets.map((s) => [...s]), kind, rings, seg };
}

const key = (a: number, b: number, n: number) => (a < b ? a * n + b : b * n + a);
/** One Pinkall-Polthier step: cotangent weights from the current shape, then a few Gauss-Seidel sweeps of "every free point is the weighted mean of its neighbours". */
export function relaxStep(m: Mesh, sweeps = 4): void {
  const { n, pos, tri, nb, fixed } = m;
  const w = new Map<number, number>();
  for (let t = 0; t < tri.length; t += 3) {
    for (let k = 0; k < 3; k++) {
      const c = tri[t + k], a = tri[t + ((k + 1) % 3)], b = tri[t + ((k + 2) % 3)];
      const ux = pos[a * 3] - pos[c * 3], uy = pos[a * 3 + 1] - pos[c * 3 + 1], uz = pos[a * 3 + 2] - pos[c * 3 + 2];
      const vx = pos[b * 3] - pos[c * 3], vy = pos[b * 3 + 1] - pos[c * 3 + 1], vz = pos[b * 3 + 2] - pos[c * 3 + 2];
      const dot = ux * vx + uy * vy + uz * vz, cx = uy * vz - uz * vy, cy = uz * vx - ux * vz, cz = ux * vy - uy * vx;
      const cr = Math.hypot(cx, cy, cz);
      const cot = cr > 1e-14 ? dot / cr : 0;
      const kk = key(a, b, n);
      w.set(kk, (w.get(kk) ?? 0) + 0.5 * cot);
    }
  }
  for (let s = 0; s < sweeps; s++) {
    for (let v = 0; v < n; v++) {
      if (fixed[v]) continue;
      let sw = 0, sx = 0, sy = 0, sz = 0;
      for (const u of nb[v]) {
        const wt = Math.max(w.get(key(v, u, n)) ?? 0, 1e-3);
        sw += wt; sx += wt * pos[u * 3]; sy += wt * pos[u * 3 + 1]; sz += wt * pos[u * 3 + 2];
      }
      if (sw > 0) { pos[v * 3] = sx / sw; pos[v * 3 + 1] = sy / sw; pos[v * 3 + 2] = sz / sw; }
    }
  }
}
export function meshArea(m: Mesh): number {
  const { pos, tri } = m;
  let s = 0;
  for (let t = 0; t < tri.length; t += 3) {
    const a = tri[t], b = tri[t + 1], c = tri[t + 2];
    const ux = pos[b * 3] - pos[a * 3], uy = pos[b * 3 + 1] - pos[a * 3 + 1], uz = pos[b * 3 + 2] - pos[a * 3 + 2];
    const vx = pos[c * 3] - pos[a * 3], vy = pos[c * 3 + 1] - pos[a * 3 + 1], vz = pos[c * 3 + 2] - pos[a * 3 + 2];
    s += 0.5 * Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx);
  }
  return s;
}
/** Discrete mean curvature at each free vertex: |sum of cot weights times edge vectors| / (2 * mixed area), using one third of the triangle areas around the vertex as the area. Fixed vertices get 0. */
export function meshCurvature(m: Mesh): Float64Array {
  const { n, pos, tri, fixed } = m;
  const lap = new Float64Array(n * 3), area = new Float64Array(n);
  for (let t = 0; t < tri.length; t += 3) {
    const v = [tri[t], tri[t + 1], tri[t + 2]];
    const P = v.map((i) => [pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]]);
    const e = (a: number, b: number) => [P[b][0] - P[a][0], P[b][1] - P[a][1], P[b][2] - P[a][2]];
    const cross = (x: number[], y: number[]) => [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]];
    const A = 0.5 * Math.hypot(...cross(e(0, 1), e(0, 2)));
    for (let k = 0; k < 3; k++) {
      const a = (k + 1) % 3, b = (k + 2) % 3, ea = e(k, a), eb = e(k, b);
      const cr = Math.hypot(...cross(ea, eb)), cot = cr > 1e-14 ? (ea[0] * eb[0] + ea[1] * eb[1] + ea[2] * eb[2]) / cr : 0;
      // the edge a-b is opposite vertex k: add 0.5 cot (x_b - x_a) to a and 0.5 cot (x_a - x_b) to b
      for (let c = 0; c < 3; c++) { const d = P[b][c] - P[a][c]; lap[v[a] * 3 + c] += 0.5 * cot * d; lap[v[b] * 3 + c] -= 0.5 * cot * d; }
      area[v[k]] += A / 3;
    }
  }
  const H = new Float64Array(n);
  for (let i = 0; i < n; i++) if (!fixed[i] && area[i] > 0) H[i] = Math.hypot(lap[i * 3], lap[i * 3 + 1], lap[i * 3 + 2]) / (2 * area[i]);
  return H;
}
/** Triangles that are inverted or squashed are a sign the film has pinched or crossed itself. Returns the smallest triangle area as a fraction of the mean. */
export function meshQuality(m: Mesh): number {
  const { pos, tri } = m; let mn = Infinity, sum = 0, cnt = 0;
  for (let t = 0; t < tri.length; t += 3) {
    const a = tri[t], b = tri[t + 1], c = tri[t + 2];
    const ux = pos[b * 3] - pos[a * 3], uy = pos[b * 3 + 1] - pos[a * 3 + 1], uz = pos[b * 3 + 2] - pos[a * 3 + 2];
    const vx = pos[c * 3] - pos[a * 3], vy = pos[c * 3 + 1] - pos[a * 3 + 1], vz = pos[c * 3 + 2] - pos[a * 3 + 2];
    const A = 0.5 * Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx);
    mn = Math.min(mn, A); sum += A; cnt++;
  }
  return mn / (sum / cnt);
}
