// Gravitational lensing basics: lens models, the lens equation, images, critical curves, time delays, microlensing.
// Plain TypeScript, no DOM. Angles are in arcseconds on the sky unless a function says "in units of theta_E".
// Conventions follow the lensing literature (Schneider, Ehlers, Falco 1992; Narayan and Bartelmann 1996; Keeton 2001).
import { logGamma } from './stats.ts';
import { rng, levenbergMarquardt } from './optimisation-solver.ts';
import { jacobian, inverse, matT, matMul } from './fisher-forecast.ts';

export const C_LIGHT = 299792458, GM_SUN = 1.32712440018e20, MPC = 3.0856775814913673e22, ARCSEC = Math.PI / 648000, C_KMS = 299792.458;

// ---------- distances: flat LCDM ----------
export type Cosmo = { H0: number; Om: number };
/** Comoving distance in Mpc: (c / H0) times the integral of dz / E(z), by Simpson's rule. */
export function comoving(z: number, cos: Cosmo): number {
  if (!(z > 0)) return 0;
  const n = 2000, h = z / n, E = (a: number) => 1 / Math.sqrt(cos.Om * (1 + a) ** 3 + 1 - cos.Om);
  let s = E(0) + E(z); for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * E(i * h);
  return (C_KMS / cos.H0) * (s * h) / 3;
}
export const angularDiameter = (z: number, cos: Cosmo) => comoving(z, cos) / (1 + z);
/** Angular-diameter distance between redshifts z1 < z2 in a flat universe, Mpc. */
export const angularDiameter12 = (z1: number, z2: number, cos: Cosmo) => (comoving(z2, cos) - comoving(z1, cos)) / (1 + z2);
export type Dist = { Dl: number; Ds: number; Dls: number };
export function distances(zl: number, zs: number, cos: Cosmo): Dist { return { Dl: angularDiameter(zl, cos), Ds: angularDiameter(zs, cos), Dls: angularDiameter12(zl, zs, cos) }; }
/** Einstein radius of a point mass M (solar masses), arcseconds. */
export function einsteinPoint(Msun: number, d: Dist): number { return Math.sqrt((4 * GM_SUN * Msun / C_LIGHT ** 2) * d.Dls / (d.Dl * d.Ds * MPC)) / ARCSEC; }
/** Einstein radius of a singular isothermal sphere with velocity dispersion sigma (km/s), arcseconds. */
export function einsteinSIS(sigmaKms: number, d: Dist): number { return 4 * Math.PI * (sigmaKms / C_KMS) ** 2 * (d.Dls / d.Ds) / ARCSEC; }
/** Critical surface density in solar masses per square kiloparsec: c^2 / (4 pi G) * Ds / (Dl Dls). */
export function sigmaCrit(d: Dist): number {
  const G = 6.6743e-11, Msun = GM_SUN / G, kpc = MPC / 1000;
  return (((C_LIGHT ** 2) / (4 * Math.PI * G)) * d.Ds / (d.Dl * d.Dls * MPC) * kpc * kpc) / Msun;
}
/** Mass inside the Einstein radius (solar masses) for a given theta_E in arcsec. */
export function massInEinstein(thetaE: number, d: Dist): number { const r = thetaE * ARCSEC; return (C_LIGHT ** 2 / (4 * GM_SUN)) * r * r * (d.Dl * d.Ds / d.Dls) * MPC; }
/** Time-delay scale: seconds for a Fermat-potential difference of 1 arcsec squared. */
export function delayScale(zl: number, d: Dist): number { return ((1 + zl) / C_LIGHT) * (d.Dl * d.Ds / d.Dls) * MPC * ARCSEC * ARCSEC; }

// ---------- lens models ----------
export type LensType = 'point' | 'sis' | 'sie' | 'epl' | 'nfw' | 'shear' | 'sheet';
/** theta: Einstein radius (point, sis, sie) or deflection at the scale radius (nfw); rs: nfw scale radius; q, phi (deg): axis ratio and position angle of the major axis;
 *  epl: elliptical power law (Tessore and Metcalf 2015): theta is the Einstein radius (the circle of the same area holding a mean convergence of 1), q and phi as for the SIE,
 *  slope the 3D density slope gamma' (rho ~ r^-gamma'; 2 is isothermal, and then it equals the SIE). gamma, phi: external shear strength and direction; kappa: constant convergence (mass sheet). */
export type Lens = { type: LensType; x: number; y: number; theta?: number; q?: number; phi?: number; rs?: number; gamma?: number; kappa?: number; slope?: number };


const h1 = (x: number) => (Math.abs(x - 1) < 1e-9 ? Math.log(0.5) + 1 : x < 1 ? Math.log(x / 2) + Math.acosh(1 / x) / Math.sqrt(1 - x * x) : Math.log(x / 2) + Math.acos(1 / x) / Math.sqrt(x * x - 1));
const g1 = (x: number) => (Math.abs(x - 1) < 1e-9 ? 0.5 * Math.log(0.5) ** 2 : x < 1 ? 0.5 * Math.log(x / 2) ** 2 - 0.5 * Math.acosh(1 / x) ** 2 : 0.5 * Math.log(x / 2) ** 2 + 0.5 * Math.acos(1 / x) ** 2);
export const nfwH = h1;

/** Gauss hypergeometric 2F1(1, t/2; 2 - t/2; z) for a complex z with |z| < 1, by its power series (complex arithmetic on pairs). */
function hyp2f1c(t: number, zr: number, zi: number): [number, number] {
  const a = 1, b = t / 2, c = 2 - t / 2;
  let tr = 1, ti = 0, sr = 1, si = 0;
  for (let n = 0; n < 4000; n++) {
    const f = ((a + n) * (b + n)) / ((c + n) * (n + 1));
    const nr = f * (tr * zr - ti * zi), ni = f * (tr * zi + ti * zr);
    tr = nr; ti = ni; sr += tr; si += ti;
    if (Math.abs(tr) + Math.abs(ti) < 1e-16 * (Math.abs(sr) + Math.abs(si))) break;
  }
  return [sr, si];
}
/** Deflection of an elliptical power-law lens (Tessore and Metcalf 2015, eq. 13) at (dx, dy) from its centre, in the frame of the major axis.
 * kappa = (2 - t)/2 (b/R)^t with R = sqrt(q^2 x^2 + y^2) and t = gamma' - 1; here b = theta sqrt(q). */
export function eplDeflection(dx: number, dy: number, theta: number, q: number, slope: number): [number, number] {
  const t = slope - 1, b = theta * Math.sqrt(q), R = Math.hypot(q * dx, dy);
  if (R === 0) return [0, 0];
  const phi = Math.atan2(dy, q * dx), fac = (1 - q) / (1 + q);
  const [fr, fi] = hyp2f1c(t, -fac * Math.cos(2 * phi), -fac * Math.sin(2 * phi));
  const k = ((2 * b) / (1 + q)) * (b / R) ** (t - 1), c = Math.cos(phi), s = Math.sin(phi);
  return [k * (c * fr - s * fi), k * (s * fr + c * fi)];
}
/** Deflection (arcsec) of one component at sky position (x, y). */
export function alphaOne(l: Lens, x: number, y: number): [number, number] {
  const dx = x - l.x, dy = y - l.y;
  switch (l.type) {
    case 'point': { const r2 = dx * dx + dy * dy; if (r2 === 0) return [0, 0]; const t = l.theta! ** 2 / r2; return [t * dx, t * dy]; }
    case 'sis': { const r = Math.hypot(dx, dy); if (r === 0) return [0, 0]; return [(l.theta! * dx) / r, (l.theta! * dy) / r]; }
    case 'sie': {
      const q = Math.min(Math.max(l.q ?? 1, 0.02), 1), ph = ((l.phi ?? 0) * Math.PI) / 180, c = Math.cos(ph), s = Math.sin(ph);
      const u = c * dx + s * dy, v = -s * dx + c * dy; // major-axis frame
      const p = Math.sqrt(q * q * u * u + v * v); if (p === 0) return [0, 0];
      let au: number, av: number;
      if (q > 0.99999) { const r = Math.hypot(u, v); au = (l.theta! * u) / r; av = (l.theta! * v) / r; }
      else { const f = Math.sqrt(1 - q * q), k = (l.theta! * Math.sqrt(q)) / f; au = k * Math.atan((f * u) / p); av = k * Math.atanh((f * v) / p); }
      return [c * au - s * av, s * au + c * av];
    }
    case 'epl': {
      const q = Math.min(Math.max(l.q ?? 1, 0.05), 1), ph = ((l.phi ?? 0) * Math.PI) / 180, c = Math.cos(ph), s = Math.sin(ph);
      const [au, av] = eplDeflection(c * dx + s * dy, -s * dx + c * dy, l.theta!, q, l.slope ?? 2);
      return [c * au - s * av, s * au + c * av];
    }
    case 'nfw': { const r = Math.hypot(dx, dy); if (r === 0) return [0, 0]; const x1 = r / l.rs!, a = (l.theta! * h1(x1)) / (x1 * h1(1)); return [(a * dx) / r, (a * dy) / r]; }
    case 'shear': { const ph = ((l.phi ?? 0) * Math.PI) / 90, g1_ = l.gamma! * Math.cos(ph), g2 = l.gamma! * Math.sin(ph); return [g1_ * dx + g2 * dy, g2 * dx - g1_ * dy]; }
    case 'sheet': return [l.kappa! * dx, l.kappa! * dy];
  }
}
/** Lensing potential psi (arcsec squared) of one component, with grad psi = alpha. */
export function psiOne(l: Lens, x: number, y: number): number {
  const dx = x - l.x, dy = y - l.y;
  switch (l.type) {
    case 'point': return l.theta! ** 2 * Math.log(Math.hypot(dx, dy) || 1e-300);
    case 'sis': return l.theta! * Math.hypot(dx, dy);
    case 'sie': { const a = alphaOne(l, x, y); return dx * a[0] + dy * a[1]; } // homogeneous of degree 1
    case 'epl': { const a = alphaOne(l, x, y); return (dx * a[0] + dy * a[1]) / (3 - (l.slope ?? 2)); } // homogeneous of degree 3 - gamma'
    case 'nfw': { const r = Math.hypot(dx, dy); return (l.theta! * l.rs! * g1(r / l.rs!)) / h1(1); }
    case 'shear': { const ph = ((l.phi ?? 0) * Math.PI) / 90, g1_ = l.gamma! * Math.cos(ph), g2 = l.gamma! * Math.sin(ph); return 0.5 * g1_ * (dx * dx - dy * dy) + g2 * dx * dy; }
    case 'sheet': return 0.5 * l.kappa! * (dx * dx + dy * dy);
  }
}
export function alpha(ls: Lens[], x: number, y: number): [number, number] { let ax = 0, ay = 0; for (const l of ls) { const a = alphaOne(l, x, y); ax += a[0]; ay += a[1]; } return [ax, ay]; }
export function psi(ls: Lens[], x: number, y: number): number { let s = 0; for (const l of ls) s += psiOne(l, x, y); return s; }
export const beta = (ls: Lens[], x: number, y: number): [number, number] => { const a = alpha(ls, x, y); return [x - a[0], y - a[1]]; };
/** Jacobian A = d beta / d theta by central differences: [[axx, axy], [ayx, ayy]]. */
export function jac(ls: Lens[], x: number, y: number, h = 1e-5): [[number, number], [number, number]] {
  const xp = alpha(ls, x + h, y), xm = alpha(ls, x - h, y), yp = alpha(ls, x, y + h), ym = alpha(ls, x, y - h);
  return [[1 - (xp[0] - xm[0]) / (2 * h), -(yp[0] - ym[0]) / (2 * h)], [-(xp[1] - xm[1]) / (2 * h), 1 - (yp[1] - ym[1]) / (2 * h)]];
}
/** Convergence, shear and magnification at a point. */
export function local(ls: Lens[], x: number, y: number): { kappa: number; gamma: number; det: number; mu: number; trace: number } {
  const A = jac(ls, x, y), det = A[0][0] * A[1][1] - A[0][1] * A[1][0], tr = A[0][0] + A[1][1];
  const kappa = 1 - tr / 2, g1_ = (A[1][1] - A[0][0]) / 2, g2 = -(A[0][1] + A[1][0]) / 2;
  return { kappa, gamma: Math.hypot(g1_, g2), det, mu: 1 / det, trace: tr };
}
/** Numerical check for the NFW deflection: alpha(r) = (2 / r) * integral of kappa(R) R dR (arcsec), with kappa the NFW convergence. */
export function nfwAlphaNumeric(r: number, rs: number, alphaRs: number): number {
  const kS = alphaRs / (4 * rs * h1(1)), kap = (R: number) => { const x = R / rs; if (Math.abs(x - 1) < 1e-7) return (2 * kS) / 3; const F = x < 1 ? Math.acosh(1 / x) / Math.sqrt(1 - x * x) : Math.acos(1 / x) / Math.sqrt(x * x - 1); return (2 * kS * (1 - F)) / (x * x - 1); };
  const n = 4000; let s = 0; // R = r t^2 removes the logarithmic spike at the centre
  for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, R = r * t * t; s += kap(R) * R * 2 * r * t; }
  return (2 / r) * (s / n);
}

// ---------- sources ----------
export type Source = { kind: 'sersic' | 'gaussian' | 'point'; x: number; y: number; size: number; n?: number; q?: number; phi?: number; amp: number };
const bn = (n: number) => 2 * n - 1 / 3 + 0.009876 / n;
/** Surface brightness of the source at (x, y). Sersic: amp is the value at the half-light radius `size`; Gaussian: peak value, sigma = size. */
export function sourceSB(s: Source, x: number, y: number): number {
  if (s.kind === 'point') return 0;
  const dx = x - s.x, dy = y - s.y, ph = ((s.phi ?? 0) * Math.PI) / 180, c = Math.cos(ph), sn = Math.sin(ph), q = s.q ?? 1;
  const u = c * dx + sn * dy, v = (-sn * dx + c * dy) / q, r = Math.hypot(u, v);
  if (s.kind === 'gaussian') return s.amp * Math.exp(-0.5 * (r / s.size) ** 2);
  const n = s.n ?? 1, b = bn(n); return s.amp * Math.exp(-b * ((r / s.size) ** (1 / n) - 1));
}
/** Total flux of the source (surface brightness times area). */
export function sourceFlux(s: Source): number {
  if (s.kind === 'point') return s.amp;
  const q = s.q ?? 1;
  if (s.kind === 'gaussian') return 2 * Math.PI * s.amp * s.size * s.size * q;
  const n = s.n ?? 1, b = bn(n); return 2 * Math.PI * n * s.size * s.size * s.amp * Math.exp(b) * b ** (-2 * n) * Math.exp(logGamma(2 * n)) * q;
}

// ---------- image plane ----------
/** Image-plane surface brightness on an n x n grid covering [-half, half] (row 0 is the top, y = +half). Supersampling ss x ss per pixel. */
export function render(ls: Lens[], src: Source, half: number, n: number, ss = 2): Float32Array {
  const out = new Float32Array(n * n), d = (2 * half) / n;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    let t = 0;
    for (let a = 0; a < ss; a++) for (let b = 0; b < ss; b++) { const x = -half + (i + (a + 0.5) / ss) * d, y = half - (j + (b + 0.5) / ss) * d, bt = beta(ls, x, y); t += sourceSB(src, bt[0], bt[1]); }
    out[j * n + i] = t / (ss * ss);
  }
  return out;
}
/** Zero contour of a scalar grid by marching squares; returns line segments in coordinates x = x0 + i dx, y = y0 + j dy. */
export function zeroContour(g: Float32Array | number[], nx: number, ny: number, x0: number, y0: number, dx: number, dy: number): [number, number, number, number][] {
  const segs: [number, number, number, number][] = [];
  const P = (i: number, j: number, i2: number, j2: number): [number, number] => { const a = g[j * nx + i], b = g[j2 * nx + i2], t = a / (a - b); return [x0 + (i + t * (i2 - i)) * dx, y0 + (j + t * (j2 - j)) * dy]; };
  for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const v = [g[j * nx + i], g[j * nx + i + 1], g[(j + 1) * nx + i + 1], g[(j + 1) * nx + i]];
    if (v.some((a) => !Number.isFinite(a))) continue;
    const s = v.map((a) => a > 0); if (s[0] === s[1] && s[1] === s[2] && s[2] === s[3]) continue;
    const e: [number, number][] = []; // crossings on edges 0-1, 1-2, 2-3, 3-0
    if (s[0] !== s[1]) e.push(P(i, j, i + 1, j)); if (s[1] !== s[2]) e.push(P(i + 1, j, i + 1, j + 1)); if (s[2] !== s[3]) e.push(P(i + 1, j + 1, i, j + 1)); if (s[3] !== s[0]) e.push(P(i, j + 1, i, j));
    if (e.length === 2) segs.push([e[0][0], e[0][1], e[1][0], e[1][1]]); else if (e.length === 4) { segs.push([e[0][0], e[0][1], e[1][0], e[1][1]], [e[2][0], e[2][1], e[3][0], e[3][1]]); }
  }
  return segs;
}
/** Critical curves (det A = 0) and caustics (their image under the lens equation), as line segments. */
export function criticalAndCaustics(ls: Lens[], half: number, n = 240): { crit: [number, number, number, number][]; caus: [number, number, number, number][] } {
  const d = (2 * half) / (n - 1), g = new Float32Array(n * n);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = -half + i * d, y = -half + j * d, A = jac(ls, x, y, d * 0.01); g[j * n + i] = A[0][0] * A[1][1] - A[0][1] * A[1][0]; }
  const crit = zeroContour(g, n, n, -half, -half, d, d), caus = crit.map(([a, b, c, e]) => { const p = beta(ls, a, b), q = beta(ls, c, e); return [p[0], p[1], q[0], q[1]] as [number, number, number, number]; });
  return { crit, caus };
}

export type ImagePos = { x: number; y: number; mu: number; parity: 'minimum' | 'saddle' | 'maximum'; fermat: number };
/** All images of a point source at (bx, by): triangle mapping on a grid, then Newton refinement. */
export function findImages(ls: Lens[], bx: number, by: number, half: number, n = 220): ImagePos[] {
  const d = (2 * half) / (n - 1), bX = new Float64Array(n * n), bY = new Float64Array(n * n);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const b = beta(ls, -half + i * d, -half + j * d); bX[j * n + i] = b[0]; bY[j * n + i] = b[1]; }
  const found: ImagePos[] = [];
  const inTri = (ax: number, ay: number, bx_: number, by_: number, cx: number, cy: number) => {
    const d1 = (bx - cx) * (ay - cy) - (ax - cx) * (by - cy), d2 = (bx - ax) * (by_ - ay) - (bx_ - ax) * (by - ay), d3 = (bx - bx_) * (cy - by_) - (cx - bx_) * (by - by_);
    return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0));
  };
  const refine = (x: number, y: number): [number, number] | null => {
    for (let it = 0; it < 60; it++) {
      const b = beta(ls, x, y), rx = b[0] - bx, ry = b[1] - by;
      if (Math.hypot(rx, ry) < 1e-12) return [x, y];
      const A = jac(ls, x, y, 1e-6), det = A[0][0] * A[1][1] - A[0][1] * A[1][0]; if (!Number.isFinite(det) || Math.abs(det) < 1e-14) return null;
      let sx = (A[1][1] * rx - A[0][1] * ry) / det, sy = (-A[1][0] * rx + A[0][0] * ry) / det;
      const m = Math.hypot(sx, sy); if (m > d * 2) { sx *= (d * 2) / m; sy *= (d * 2) / m; }
      x -= sx; y -= sy;
    }
    const b = beta(ls, x, y); return Math.hypot(b[0] - bx, b[1] - by) < 1e-7 ? [x, y] : null;
  };
  for (let j = 0; j < n - 1; j++) for (let i = 0; i < n - 1; i++) {
    const k = j * n + i, tris = [[k, k + 1, k + n], [k + 1, k + n + 1, k + n]];
    for (const t of tris) {
      if (!inTri(bX[t[0]], bY[t[0]], bX[t[1]], bY[t[1]], bX[t[2]], bY[t[2]])) continue;
      const x = -half + (i + 0.5) * d, y = -half + (j + 0.5) * d, r = refine(x, y); if (!r) continue;
      if (Math.abs(r[0]) > half * 1.05 || Math.abs(r[1]) > half * 1.05) continue;
      if (found.some((f) => Math.hypot(f.x - r[0], f.y - r[1]) < 2e-5 * Math.max(1, half))) continue;
      if (ls.some((l) => Math.hypot(r[0] - l.x, r[1] - l.y) < 1e-7 && (l.type === 'sis' || l.type === 'sie' || l.type === 'epl' || l.type === 'point' || l.type === 'nfw'))) continue;
      const A = jac(ls, r[0], r[1], 1e-6), det = A[0][0] * A[1][1] - A[0][1] * A[1][0], tr = A[0][0] + A[1][1];
      found.push({ x: r[0], y: r[1], mu: 1 / det, parity: det < 0 ? 'saddle' : tr > 0 ? 'minimum' : 'maximum', fermat: 0.5 * ((r[0] - bx) ** 2 + (r[1] - by) ** 2) - psi(ls, r[0], r[1]) });
    }
  }
  return found.sort((a, b) => a.fermat - b.fermat);
}

// ---------- images: PSF and noise ----------
export function gaussianBlur(img: Float32Array, n: number, sigmaPx: number): Float32Array {
  if (!(sigmaPx > 0.05)) return img.slice();
  const R = Math.ceil(sigmaPx * 4), k = Array.from({ length: 2 * R + 1 }, (_, i) => Math.exp(-0.5 * ((i - R) / sigmaPx) ** 2)); const ks = k.reduce((a, b) => a + b, 0); for (let i = 0; i < k.length; i++) k[i] /= ks;
  const tmp = new Float32Array(n * n), out = new Float32Array(n * n);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { let s = 0; for (let t = -R; t <= R; t++) { const ii = i + t; if (ii >= 0 && ii < n) s += k[t + R] * img[j * n + ii]; } tmp[j * n + i] = s; }
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { let s = 0; for (let t = -R; t <= R; t++) { const jj = j + t; if (jj >= 0 && jj < n) s += k[t + R] * tmp[jj * n + i]; } out[j * n + i] = s; }
  return out;
}
/** Mock observation: scale the image so the brightest pixel has `peakCounts`, add sky and read noise (Poisson + Gaussian), seeded. */
export function mockImage(img: Float32Array, peakCounts: number, sky: number, readNoise: number, seed: number): Float32Array {
  let mx = 0; for (const v of img) if (v > mx) mx = v; const sc = mx > 0 ? peakCounts / mx : 0, R = rng(seed), out = new Float32Array(img.length);
  for (let i = 0; i < img.length; i++) {
    const lam = img[i] * sc + sky; let k: number;
    if (lam < 40) { const L = Math.exp(-lam); let p = 1; k = -1; do { k++; p *= R.u(); } while (p > L); } else k = Math.max(0, Math.round(lam + Math.sqrt(lam) * R.n()));
    out[i] = k - sky + readNoise * R.n();
  }
  return out;
}

// ---------- microlensing ----------
/** Paczynski magnification of a point source by a point lens at separation u (in Einstein radii). */
export const paczynski = (u: number) => (u * u + 2) / (u * Math.sqrt(u * u + 4));
export const uOfT = (t: number, t0: number, u0: number, tE: number) => Math.hypot(u0, (t - t0) / tE);
/** Flux model F = Fs A(u(t)) + Fb. params: [t0, u0, tE, Fs, Fb]. */
export const microFlux = (t: number, p: number[]) => p[3] * paczynski(uOfT(t, p[0], p[1], p[2])) + p[4];
export type MicroFit = { p: number[]; err: number[]; chi2: number; dof: number; converged: boolean };
/** Fit [t0, u0, tE, Fs, Fb] to (t, flux, sigma) by Levenberg-Marquardt; errors from the covariance (J^T W J)^-1. fixBlend sets Fb = 0. */
export function fitMicrolensing(t: number[], f: number[], s: number[], start: number[], fixBlend = false): MicroFit {
  const free = fixBlend ? [0, 1, 2, 3] : [0, 1, 2, 3, 4];
  const full = (x: number[]) => { const p = start.slice(); free.forEach((k, i) => (p[k] = x[i])); if (fixBlend) p[4] = 0; return p; };
  const res = (x: number[]) => { const p = full(x); return t.map((tt, i) => (microFlux(tt, p) - f[i]) / s[i]); };
  const jc = (x: number[]) => jacobian((xx) => res(xx), x, 1e-6, 'central', 1e-6);
  const r = levenbergMarquardt(res, jc, free.map((k) => start[k]), { maxIter: 400 });
  const J = jc(r.x), cov = inverse(matMul(matT(J), J)), chi2 = res(r.x).reduce((a, b) => a + b * b, 0);
  const p = full(r.x), err = start.map(() => NaN); if (cov) free.forEach((k, i) => (err[k] = Math.sqrt(cov[i][i])));
  return { p, err, chi2, dof: t.length - free.length, converged: r.converged };
}

// ---------- ray shooting ----------
export type Star = { x: number; y: number; m: number };
export type ShootOpts = { stars: Star[]; kappaSmooth: number; gamma: number; rays: number; fieldHalf: number; mapHalf: number; mapPx: number; seed?: number };
/** Poisson-scatter `count` stars of mass 1 (in units where the Einstein radius of a unit mass is 1) in a square of half-width `half`. */
export function randomStars(count: number, half: number, seed: number): Star[] { const R = rng(seed); return Array.from({ length: count }, () => ({ x: (2 * R.u() - 1) * half, y: (2 * R.u() - 1) * half, m: 1 })); }
export type ShootState = { map: Float32Array; row: number; o: ShootOpts };
export const startShoot = (o: ShootOpts): ShootState => ({ map: new Float32Array(o.mapPx * o.mapPx), row: 0, o });
/** Shoot `count` image-plane rows of rays (rays x rays in total). Source-plane map pixels count the rays that land in them. Returns true when done. */
export function shootRows(st: ShootState, count: number): boolean {
  const o = st.o, n = o.rays, d = (2 * o.fieldHalf) / n, S = o.stars, ns = S.length, mp = o.mapPx, md = (2 * o.mapHalf) / mp;
  const sx = new Float64Array(ns), sy = new Float64Array(ns), sm = new Float64Array(ns); S.forEach((s, i) => { sx[i] = s.x; sy[i] = s.y; sm[i] = s.m; });
  const end = Math.min(n, st.row + count);
  for (let j = st.row; j < end; j++) {
    const y = -o.fieldHalf + (j + 0.5) * d;
    for (let i = 0; i < n; i++) {
      const x = -o.fieldHalf + (i + 0.5) * d; let ax = o.kappaSmooth * x + o.gamma * x, ay = o.kappaSmooth * y - o.gamma * y;
      for (let k = 0; k < ns; k++) { const dx = x - sx[k], dy = y - sy[k], r2 = dx * dx + dy * dy + 1e-18; const t = sm[k] / r2; ax += t * dx; ay += t * dy; }
      const bx = x - ax, by = y - ay, pi = Math.floor((bx + o.mapHalf) / md), pj = Math.floor((o.mapHalf - by) / md);
      if (pi >= 0 && pi < mp && pj >= 0 && pj < mp) st.map[pj * mp + pi]++;
    }
  }
  st.row = end; return end >= n;
}
/** Normalise ray counts to magnification: 1 means the density of rays an unlensed source plane would have. */
export function magnificationMap(st: ShootState): Float32Array {
  const o = st.o, n = o.rays, d = (2 * o.fieldHalf) / n, md = (2 * o.mapHalf) / o.mapPx, perPixel = (md * md) / (d * d), out = new Float32Array(st.map.length);
  for (let i = 0; i < out.length; i++) out[i] = st.map[i] / perPixel; return out;
}
/** Magnification along a straight track through the map (source-plane coordinates in units of theta_E), bilinear sampling. */
export function trackThrough(map: Float32Array, px: number, half: number, x0: number, y0: number, x1: number, y1: number, n = 200): { s: number[]; mag: number[] } {
  const md = (2 * half) / px, s: number[] = [], mag: number[] = [];
  for (let k = 0; k < n; k++) {
    const t = k / (n - 1), x = x0 + t * (x1 - x0), y = y0 + t * (y1 - y0), fi = (x + half) / md - 0.5, fj = (half - y) / md - 0.5, i = Math.floor(fi), j = Math.floor(fj);
    if (i < 0 || j < 0 || i + 1 >= px || j + 1 >= px) { s.push(t * Math.hypot(x1 - x0, y1 - y0)); mag.push(NaN); continue; }
    const a = fi - i, b = fj - j, v = map[j * px + i] * (1 - a) * (1 - b) + map[j * px + i + 1] * a * (1 - b) + map[(j + 1) * px + i] * (1 - a) * b + map[(j + 1) * px + i + 1] * a * b;
    s.push(t * Math.hypot(x1 - x0, y1 - y0)); mag.push(v);
  }
  return { s, mag };
}

// ---------- fitting a lens model to observed image positions ----------
export type ObsImage = { x: number; y: number; /** position uncertainty in arcsec (default 0.003) */ sigma?: number; /** optional relative flux */ flux?: number; /** fractional flux uncertainty (default 0.1) */ fluxErr?: number };
export type LensFitParam = 'theta' | 'q' | 'phi' | 'slope' | 'gamma' | 'phig' | 'bx' | 'by' | 'xl' | 'yl';
export const LENSFIT_ORDER: LensFitParam[] = ['theta', 'q', 'phi', 'slope', 'gamma', 'phig', 'bx', 'by', 'xl', 'yl'];
export type LensFitState = Record<LensFitParam, number>;
const LF_BOUNDS: Record<LensFitParam, [number, number]> = { theta: [0.01, 100], q: [0.1, 1], phi: [-Infinity, Infinity], slope: [1.2, 2.9], gamma: [0, 0.5], phig: [-Infinity, Infinity], bx: [-100, 100], by: [-100, 100], xl: [-100, 100], yl: [-100, 100] };
export function lensFromState(s: LensFitState): Lens[] {
  const out: Lens[] = [{ type: 'epl', x: s.xl, y: s.yl, theta: s.theta, q: s.q, phi: s.phi, slope: s.slope }];
  if (s.gamma > 0) out.push({ type: 'shear', x: s.xl, y: s.yl, gamma: s.gamma, phi: s.phig });
  return out;
}
export type LensFitOptions = { free: LensFitParam[]; start?: Partial<LensFitState>; useFlux?: boolean; maxIter?: number };
export type LensFitResult = { state: LensFitState; err: Partial<Record<LensFitParam, number>>; chi2: number; dof: number; nData: number; converged: boolean; names: LensFitParam[]; residuals: { dx: number; dy: number }[]; images: ImagePos[]; rms: number };

/** Residuals of the image-plane-linearised fit: for each observed image the offset (arcsec / sigma) between where it is and where the model puts it, found as A^-1 (beta(theta) - beta_s);
 * plus, optionally, the log flux ratio to the first image against the model's magnification ratio. */
export function lensResiduals(s: LensFitState, imgs: ObsImage[], useFlux: boolean): number[] {
  const ls = lensFromState(s), r: number[] = [];
  const mu0 = (() => { const A = jac(ls, imgs[0].x, imgs[0].y, 1e-6); return Math.abs(A[0][0] * A[1][1] - A[0][1] * A[1][0]); })();
  imgs.forEach((im, i) => {
    const b = beta(ls, im.x, im.y), A = jac(ls, im.x, im.y, 1e-6), det = A[0][0] * A[1][1] - A[0][1] * A[1][0];
    const rx = b[0] - s.bx, ry = b[1] - s.by, sg = im.sigma ?? 0.003;
    r.push(((A[1][1] * rx - A[0][1] * ry) / det) / sg, ((-A[1][0] * rx + A[0][0] * ry) / det) / sg);
    if (useFlux && i > 0 && im.flux && imgs[0].flux) r.push((Math.log(Math.abs(1 / det) / (1 / mu0 || 1)) - Math.log(im.flux / imgs[0].flux)) / (im.fluxErr ?? 0.1));
  });
  return r.map((v) => (Number.isFinite(v) ? v : 1e6));
}

/** The exact image of source (bx, by) nearest to a starting point: damped Newton on beta(theta) = beta_s. Null if it does not settle. */
export function imageNear(ls: Lens[], bx: number, by: number, x: number, y: number): [number, number] | null {
  for (let i = 0; i < 60; i++) {
    const b = beta(ls, x, y), rx = b[0] - bx, ry = b[1] - by, r = Math.hypot(rx, ry);
    if (r < 1e-10) return [x, y];
    const A = jac(ls, x, y, 1e-6), det = A[0][0] * A[1][1] - A[0][1] * A[1][0];
    const dx = -(A[1][1] * rx - A[0][1] * ry) / det, dy = -(-A[1][0] * rx + A[0][0] * ry) / det, step = Math.hypot(dx, dy);
    if (!Number.isFinite(step)) return null;
    let k = Math.min(1, (0.1 * Math.max(Math.hypot(x, y), 0.1)) / step);
    for (let t = 0; t < 10; t++) { const c = beta(ls, x + k * dx, y + k * dy); if (Math.hypot(c[0] - bx, c[1] - by) < r) break; k /= 2; }
    x += k * dx; y += k * dy;
  }
  return null;
}
/** As lensResiduals, but with the model's true image positions instead of the linearised ones. The linear form is wrong near a critical
 * curve (two images close to merging), where it can call a model good that puts its images tens of mas away. */
export function exactResiduals(s: LensFitState, imgs: ObsImage[], useFlux: boolean): number[] {
  const ls = lensFromState(s), r = lensResiduals(s, imgs, useFlux), at: ([number, number] | null)[] = imgs.map((im) => imageNear(ls, s.bx, s.by, im.x, im.y));
  const width = useFlux ? 3 : 2, slot = (i: number) => (useFlux && i > 0 ? 2 + (i - 1) * width : i * 2); // where image i's two numbers sit
  at.forEach((p, i) => {
    const sg = imgs[i].sigma ?? 0.003, twin = p && at.some((o, j) => j < i && o && Math.hypot(o[0] - p[0], o[1] - p[1]) < 1e-6); // two observed images may not share one model image
    if (p && !twin) { r[slot(i)] = (p[0] - imgs[i].x) / sg; r[slot(i) + 1] = (p[1] - imgs[i].y) / sg; } else { r[slot(i)] = r[slot(i) + 1] = 0.1 / sg; }
  });
  return r;
}

/** Fit an elliptical power law plus external shear (and the unlensed source position) to observed image positions, and optionally flux ratios.
 * Levenberg-Marquardt from several starting angles on the linearised offsets, then, if the true image positions disagree with them, again on the true positions; the lens centre is held at start.xl, start.yl unless 'xl', 'yl' are free.
 * Needs at least as many numbers (2 per image, plus flux ratios) as free parameters. */
export function fitLensToImages(imgs: ObsImage[], o: LensFitOptions): LensFitResult | string {
  const n = imgs.length;
  if (n < 2) return 'Give at least 2 image positions.';
  const useFlux = !!o.useFlux && imgs.every((i) => i.flux && i.flux > 0);
  const names = LENSFIT_ORDER.filter((k) => o.free.includes(k));
  const nData = 2 * n + (useFlux ? n - 1 : 0);
  if (nData < names.length) return `${names.length} free parameters but only ${nData} numbers: fix some parameters (for example the slope or the shear) or add images.`;
  const cx = o.start?.xl ?? 0, cy = o.start?.yl ?? 0;
  const mean = (f: (i: ObsImage) => number) => imgs.reduce((a, i) => a + f(i), 0) / n;
  const rE = mean((i) => Math.hypot(i.x - cx, i.y - cy));
  const base: LensFitState = { theta: rE, q: 0.8, phi: 0, slope: 2, gamma: 0.05, phig: 0, bx: cx, by: cy, xl: cx, yl: cy, ...(o.start ?? {}) };
  const clamp = (k: LensFitParam, v: number) => Math.min(LF_BOUNDS[k][1], Math.max(LF_BOUNDS[k][0], v));
  const solve = (st0: LensFitState, resid = lensResiduals) => {
    let s = { ...st0 };
    const f = (t: LensFitState) => resid(t, imgs, useFlux), chi = (r: number[]) => r.reduce((a, v) => a + v * v, 0);
    let r = f(s), c = chi(r), lam = 1e-2, converged = false, it = 0;
    const steps: Record<LensFitParam, number> = { theta: 1e-5, q: 1e-5, phi: 1e-4, slope: 1e-5, gamma: 1e-5, phig: 1e-4, bx: 1e-6, by: 1e-6, xl: 1e-6, yl: 1e-6 };
    const jacobian = (t: LensFitState, r0: number[]) => names.map((k) => { const t2 = { ...t, [k]: t[k] + steps[k] * (k === 'phi' || k === 'phig' ? 1 : 1) }; const r1 = f(t2); return r1.map((v, i) => (v - r0[i]) / steps[k]); });
    for (; it < (o.maxIter ?? 80); it++) {
      const J = jacobian(s, r), m = names.length;
      const A = names.map((_, i) => names.map((__, j) => J[i].reduce((a, v, k) => a + v * J[j][k], 0))), g = names.map((_, i) => J[i].reduce((a, v, k) => a + v * r[k], 0));
      let improved = false;
      for (let tries = 0; tries < 12; tries++) {
        const M = A.map((row, i) => row.map((v, j) => (i === j ? v + lam * (v || 1) + 1e-12 : v)));
        const dp = solveLin(M, g.map((v) => -v)); if (!dp) { lam *= 10; continue; }
        const t2 = { ...s }; names.forEach((k, i) => { t2[k] = clamp(k, s[k] + dp[i]); });
        const r2 = f(t2), c2 = chi(r2);
        if (c2 < c) { const gain = c - c2; s = t2; r = r2; c = c2; lam = Math.max(lam / 4, 1e-9); improved = true; if (gain < 1e-9 * Math.max(1, c)) converged = true; break; }
        lam *= 5;
      }
      void m;
      if (!improved) { converged = true; break; }
      if (converged) break;
    }
    return { s, c, r, converged, it };
  };
  // try several starting orientations of the lens and shear
  const starts: LensFitState[] = [];
  for (const ph of [0, 45, 90, 135]) for (const pg of [0, 90]) starts.push({ ...base, phi: o.start?.phi ?? ph, phig: o.start?.phig ?? pg });
  const tried = (o.start?.phi !== undefined && o.start?.phig !== undefined ? [starts[0]] : starts);
  let best: ReturnType<typeof solve> | null = null;
  const sols = tried.map((st) => solve(st));
  for (const sol of sols) if (!best || sol.c < best.c) best = sol;
  // The linearised answer is kept when the model's true images agree with it; otherwise refit on the true images, also from each start with the source where the rays meet on average.
  const chiExact = (t: LensFitState) => exactResiduals(t, imgs, useFlux).reduce((a, v) => a + v * v, 0);
  let resid = lensResiduals;
  if (chiExact(best!.s) > 1.2 * best!.c + 1e-3) {
    resid = exactResiduals;
    const traced = tried.map((st) => { const l = lensFromState(st), b = imgs.map((i) => beta(l, i.x, i.y)); return { ...st, bx: names.includes('bx') ? b.reduce((a, v) => a + v[0], 0) / n : st.bx, by: names.includes('by') ? b.reduce((a, v) => a + v[1], 0) / n : st.by }; });
    best = null;
    for (const st of [...sols.map((x) => x.s), ...traced]) { const sol = solve(st, exactResiduals); if (!best || sol.c < best.c) best = sol; }
  }
  const s = best!.s;
  // errors from the Gauss-Newton covariance
  const err: Partial<Record<LensFitParam, number>> = {};
  const r0 = resid(s, imgs, useFlux);
  const J = names.map((k) => { const h = 1e-6; const r1 = resid({ ...s, [k]: s[k] + h }, imgs, useFlux); return r1.map((v, i) => (v - r0[i]) / h); });
  const Aint = names.map((_, i) => names.map((__, j) => J[i].reduce((a, v, k) => a + v * J[j][k], 0)));
  const inv = names.length ? invertMat(Aint) : null;
  if (inv) names.forEach((k, i) => { err[k] = Math.sqrt(Math.max(inv[i][i], 0)); });
  // model images of the fitted source, for the table
  const ls = lensFromState(s), half = Math.max(1, 1.5 * Math.max(...imgs.map((i) => Math.hypot(i.x - s.xl, i.y - s.yl))));
  const model = findImages(ls, s.bx, s.by, half, 200);
  const residuals = imgs.map((im) => {
    let bestM: ImagePos | null = null, bd = Infinity;
    for (const m of model) { const d = Math.hypot(m.x - im.x, m.y - im.y); if (d < bd) { bd = d; bestM = m; } }
    return { dx: bestM ? bestM.x - im.x : NaN, dy: bestM ? bestM.y - im.y : NaN };
  });
  const rms = Math.sqrt(residuals.reduce((a, v) => a + (Number.isFinite(v.dx) ? v.dx * v.dx + v.dy * v.dy : 0), 0) / n);
  return { state: s, err, chi2: best!.c, dof: nData - names.length, nData, converged: best!.converged, names, residuals, images: model, rms };
}
function solveLin(A: number[][], b: number[]): number[] | null {
  const n = b.length, M = A.map((r, i) => [...r, b[i]]);
  for (let c = 0; c < n; c++) {
    let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
    if (Math.abs(M[p][c]) < 1e-300) return null;
    [M[c], M[p]] = [M[p], M[c]];
    for (let r = 0; r < n; r++) if (r !== c) { const f = M[r][c] / M[c][c]; if (f) for (let j = c; j <= n; j++) M[r][j] -= f * M[c][j]; }
  }
  return M.map((r, i) => r[n] / r[i]);
}
function invertMat(A: number[][]): number[][] | null {
  const n = A.length, cols: number[][] = [];
  for (let j = 0; j < n; j++) { const e = Array(n).fill(0); e[j] = 1; const s = solveLin(A, e); if (!s) return null; cols.push(s); }
  return A.map((_, i) => cols.map((c) => c[i]));
}
