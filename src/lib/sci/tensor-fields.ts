// Tensor fields (#T1285): eigen-analysis of 2D symmetric tensors [[a, b], [b, c]], strain and Hessian from typed
// functions, degenerate points and their index, and the ready-made examples. No DOM.
import { findZeros, type Bounds, type VF } from './vector-field-plotter.ts';

export type Eig2 = { l1: number; l2: number; theta: number; v1: [number, number]; v2: [number, number]; iso: boolean };
/** Eigenvalues l1 >= l2 and the angle theta of the l1 (major) eigenvector of [[a, b], [b, c]]. */
export function eigSym(a: number, b: number, c: number): Eig2 {
  const m = (a + c) / 2, R = Math.hypot((a - c) / 2, b), theta = 0.5 * Math.atan2(2 * b, a - c);
  const sc = Math.max(Math.abs(a), Math.abs(b), Math.abs(c), 1e-300);
  return { l1: m + R, l2: m - R, theta, v1: [Math.cos(theta), Math.sin(theta)], v2: [-Math.sin(theta), Math.cos(theta)], iso: R <= 1e-9 * sc };
}
/** Von Mises equivalent stress for plane stress (no stress through the plate). */
export const vonMises = (a: number, b: number, c: number) => Math.sqrt(Math.max(0, a * a - a * c + c * c + 3 * b * b));
/** 0 for a round (isotropic) tensor, 1 for a flat line-like one. */
export const anisotropy = (e: Eig2) => { const s = Math.abs(e.l1) + Math.abs(e.l2); return s > 0 ? (e.l1 - e.l2) / s : 0; };

/** Small-strain tensor from displacement (u, v): [[ux, (uy+vx)/2], [(uy+vx)/2, vy]], by central differences. */
export function strainOf(uv: VF, h = 1e-5): VF {
  const p = new Float64Array(2), m = new Float64Array(2), p2 = new Float64Array(2), m2 = new Float64Array(2);
  return (x, y, o) => {
    const hx = h * Math.max(1, Math.abs(x)), hy = h * Math.max(1, Math.abs(y));
    uv(x + hx, y, p); uv(x - hx, y, m); uv(x, y + hy, p2); uv(x, y - hy, m2);
    const ux = (p[0] - m[0]) / (2 * hx), vx = (p[1] - m[1]) / (2 * hx), uy = (p2[0] - m2[0]) / (2 * hy), vy = (p2[1] - m2[1]) / (2 * hy);
    o[0] = ux; o[1] = (uy + vx) / 2; o[2] = vy;
  };
}
/** Hessian [[fxx, fxy], [fxy, fyy]] of f(x, y) by central differences. */
export function hessianOf(f: (x: number, y: number) => number, h = 1e-3): VF {
  return (x, y, o) => {
    const hx = h * Math.max(1, Math.abs(x)), hy = h * Math.max(1, Math.abs(y)), f0 = f(x, y);
    o[0] = (f(x + hx, y) - 2 * f0 + f(x - hx, y)) / (hx * hx);
    o[2] = (f(x, y + hy) - 2 * f0 + f(x, y - hy)) / (hy * hy);
    o[1] = (f(x + hx, y + hy) - f(x + hx, y - hy) - f(x - hx, y + hy) + f(x - hx, y - hy)) / (4 * hx * hy);
  };
}

export type Degenerate = { x: number; y: number; index: number; kind: 'wedge' | 'trisector' | 'higher order' };
/** Turning number of the major-eigenvector direction around a small circle, divided by 2π: +1/2 wedge, −1/2 trisector. */
export function windingIndex(T: VF, x: number, y: number, r: number, n = 96): number {
  const o = new Float64Array(3); let prev = NaN, sum = 0, first = NaN;
  for (let i = 0; i <= n; i++) {
    const t = (2 * Math.PI * (i % n)) / n; T(x + r * Math.cos(t), y + r * Math.sin(t), o);
    const th = eigSym(o[0], o[1], o[2]).theta;
    if (!Number.isFinite(th)) return NaN;
    if (i === 0) first = th;
    if (!Number.isNaN(prev)) { let d = th - prev; while (d > Math.PI / 2) d -= Math.PI; while (d <= -Math.PI / 2) d += Math.PI; sum += d; }
    prev = th;
  }
  void first;
  return sum / (2 * Math.PI);
}
/** Isolated points where both eigenvalues are equal (the deviator (a−c)/2, b is zero), with their index. */
export function degeneratePoints(T: VF, bd: Bounds): Degenerate[] {
  const o = new Float64Array(3);
  const G: VF = (x, y, g) => { T(x, y, o); g[0] = (o[0] - o[2]) / 2; g[1] = o[1]; };
  const r = 0.02 * Math.max(bd.xb - bd.xa, bd.yb - bd.ya);
  return findZeros(G, bd, 14, 1e-9).map((p) => {
    const index = windingIndex(T, p.x, p.y, r), k = Math.round(index * 2) / 2;
    return { x: p.x, y: p.y, index: k, kind: (k === 0.5 ? 'wedge' : k === -0.5 ? 'trisector' : 'higher order') as Degenerate['kind'] };
  }).filter((d) => Number.isFinite(d.index) && d.index !== 0);
}

// ---------- Examples ----------
export type TensorExample = {
  name: string; kind: 'stress' | 'metric' | 'strain' | 'other'; mode: 'comp' | 'strain' | 'hess';
  f: string[]; helpers?: string[]; params?: Record<string, number>; sx: number; cx?: number; cy?: number; broken?: boolean; note: string;
};
const KIRSCH = ['srr = s/2*(1-a^2/r^2) + s/2*(1-4*a^2/r^2+3*a^4/r^4)*cos(2*th)', 'stt = s/2*(1+a^2/r^2) - s/2*(1+3*a^4/r^4)*cos(2*th)', 'srt = -s/2*(1+2*a^2/r^2-3*a^4/r^4)*sin(2*th)', 'co = cos(th)', 'si = sin(th)', 'ok = sqrt(r^2-a^2)/sqrt(r^2-a^2)'];
export const TENSOR_EXAMPLES: Record<string, TensorExample> = {
  kirsch: { name: 'Stress round a hole (Kirsch)', kind: 'stress', mode: 'comp', helpers: KIRSCH, params: { s: 1, a: 1 }, sx: 4, f: ['ok*(srr*co^2 + stt*si^2 - 2*srt*co*si)', 'ok*((srr-stt)*co*si + srt*(co^2-si^2))', 'ok*(srr*si^2 + stt*co^2 + 2*srt*co*si)'],
    note: 'A big plate pulled by stress s along x, with a round hole of radius a (Kirsch, 1898). Blue crosses are tension, orange compression. At the top and bottom of the hole the stress along x is 3s: the famous stress concentration factor of 3, which is why cracks start at holes. The hole itself is left blank.' },
  flamant: { name: 'Point load on a half-plane (Flamant)', kind: 'stress', mode: 'comp', helpers: ['ok = sqrt(-y)/sqrt(-y)', 'srr = 2*p*y/(pi*r^2)'], params: { p: 1 }, sx: 3, cy: -1.2, broken: true, f: ['ok*srr*x^2/r^2', 'ok*srr*x*y/r^2', 'ok*srr*y^2/r^2'],
    note: 'BROKEN at the load point. A force p pushes down at the origin on the straight edge of a huge body below it (Flamant, 1892). Stress is purely radial, compressive, and grows as 1/r, so it is infinite right under the load: the real material would crush or yield there. Only the half below the edge is physical.' },
  shear: { name: 'Pure shear', kind: 'stress', mode: 'comp', params: { s: 1 }, sx: 3, f: ['0', 's', '0'], note: 'The same everywhere: tension of s along one diagonal and compression of s along the other, at 45 degrees. The crosses show the principal directions; the ellipses are all alike.' },
  mercator: { name: 'Mercator map: Tissot ellipses', kind: 'metric', mode: 'comp', sx: 4, cy: 0, f: ['cosh(y)^2', '0', 'cosh(y)^2'], note: 'Each ellipse shows how a tiny circle on the globe is drawn on the map (Tissot indicatrix); here x is longitude and y is the Mercator height. Mercator keeps angles, so every ellipse is a circle, but its size grows towards the poles: at y = 1 (latitude 50°) the tensor is cosh²(1) = 2.38 times bigger, so lengths are stretched 1.54 times.' },
  equirect: { name: 'Plate carrée (equirectangular)', kind: 'metric', mode: 'comp', sx: 1.7, cy: 0, f: ['1/cos(y)^2', '0', '1'], note: 'x is longitude and y is latitude in radians. East-west lengths are stretched by 1/cos(latitude) and north-south not at all, so the circles become wide ellipses towards the poles. BROKEN at y = ±π/2, where the stretch is infinite (the pole is a whole line on this map).' , broken: true },
  lambert: { name: 'Lambert cylindrical equal-area', kind: 'metric', mode: 'comp', sx: 1.6, f: ['ok/(1-y^2)', '0', 'ok*(1-y^2)'], helpers: ['ok = sqrt(1-y^2)/sqrt(1-y^2)'], note: 'Here y = sin(latitude), from −1 to 1. Areas are kept (the ellipse area is the same everywhere), so ellipses get wide and thin towards the poles: the product of the two stretches stays 1. Outside |y| = 1 there is no map, so the picture is blank.' },
  mollweide: { name: 'Mollweide map', kind: 'metric', mode: 'comp', sx: 3.2, broken: true,
    helpers: ['sth = y/sqrt(2)', 'cth = sqrt(1-sth^2)', 'u = asin(sth)', 'sp = (2*u+sin(2*u))/pi', 'cp = sqrt(1-sp^2)', 'lam = x*pi/(2*sqrt(2)*cth)', 'ok = sqrt(pi^2-lam^2)/sqrt(pi^2-lam^2)', 'tp = pi*cp/(4*cth^2)', 'A = 2*sqrt(2)/pi*cth', 'B = -2*sqrt(2)/pi*lam*sth*tp', 'D = sqrt(2)*cth*tp'],
    f: ['ok*(A^2/cp^2 + B^2)', 'ok*B*D', 'ok*D^2'],
    note: 'An equal-area map drawn inside an ellipse (x runs ±2.83, y ±1.41). The tensor is built from the map\'s Jacobian, helper line by helper line. Ellipses are round at only two latitudes on the centre line (about 40.7° north and south, the diamonds) and lean towards the edge. BROKEN at the poles (the top and bottom points), where the stretch is infinite, and outside the oval there is no map.' },
  strain: { name: 'Strain from a displacement field', kind: 'strain', mode: 'strain', sx: 2.5, f: ['-y*exp(-r^2)', 'x*exp(-r^2)'],
    note: 'You type how each point moves, u(x, y) and v(x, y); the page works out the strain tensor ε = ½(∇u + ∇uᵀ). This is a twist that fades out with distance: pure rotation gives no strain, so the strain comes only from the fade. The origin is a higher-order degenerate point.' },
  hesswild: { name: 'Hessian of a monkey saddle x³ − 3xy²', kind: 'other', mode: 'hess', sx: 2, broken: true, f: ['x^3 - 3*x*y^2'],
    note: 'The Hessian (matrix of second derivatives) tells how a surface curves. Here it is [[6x, −6y], [−6y, −6x]], with trace 0 everywhere and both eigenvalues zero at the origin: a degenerate point of index −½, a trisector, where three directions meet. The surface there has a saddle with three dips.' },
  hessbump: { name: 'Hessian of a bump e^−(x²+y²)', kind: 'other', mode: 'hess', sx: 2.5, f: ['exp(-(x^2+y^2))'], note: 'Positive (blue) curvature in the hollow rim directions and negative (orange) near the top. The ring where the curvature along the radius is zero is where the bump turns from cap to bowl.' },
  wedge: { name: 'Degenerate point: wedge', kind: 'other', mode: 'comp', sx: 2, broken: true, f: ['x', 'y', '-x'], note: 'BROKEN at the origin: the tensor [[x, y], [y, −x]] has two equal eigenvalues (both 0) only there. The eigenvector directions fan out and turn half a turn going once round: index +½, a wedge (like the core of a fingerprint loop).' },
  trisector: { name: 'Degenerate point: trisector', kind: 'other', mode: 'comp', sx: 2, broken: true, f: ['x', '-y', '-x'], note: 'BROKEN at the origin: [[x, −y], [−y, −x]]. Going once round, the eigenvector direction turns half a turn the opposite way: index −½, a trisector (like the delta in a fingerprint). Wedges and trisectors are the only stable degenerate points of a tensor field.' },
};
