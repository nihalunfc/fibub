// Black hole imager: ray tracing of light in the Schwarzschild and Kerr spacetimes (G = c = M = 1 in the maths) for a distant observer,
// the shadow, photon rings, a thin Keplerian disk with gravitational redshift plus Doppler shift, a lensed star field, and angular units for a given mass and distance.
// Plain TypeScript, no DOM. Observer at (r_obs, theta = incl, phi = 0); sky axes: alpha to the right (+phi direction), beta up (towards the spin axis); spin axis +z.
// Schwarzschild rays are planar and integrated in the orbital angle; Kerr rays integrate the Carter-constant equations in Mino time with u = cos(theta).
const D2R = Math.PI / 180;

// ---------------------------------------------------------------- Kerr geometry
export const horizon = (a: number) => 1 + Math.sqrt(Math.max(0, 1 - a * a));
/** Prograde ISCO radius (Bardeen, Press, Teukolsky 1972). */
export function isco(a: number): number {
  const z1 = 1 + Math.cbrt(1 - a * a) * (Math.cbrt(1 + a) + Math.cbrt(1 - a)), z2 = Math.sqrt(3 * a * a + z1 * z1);
  return 3 + z2 - Math.sqrt((3 - z1) * (3 + z1 + 2 * z2));
}
export const omegaK = (r: number, a: number) => 1 / (Math.pow(r, 1.5) + a);
/** u^t of a circular equatorial geodesic orbit. */
export const uT = (r: number, a: number) => (Math.pow(r, 1.5) + a) / (Math.pow(r, 0.75) * Math.sqrt(Math.pow(r, 1.5) - 3 * Math.sqrt(r) + 2 * a));
/** Frequency ratio nu_obs / nu_emitted for a photon with E = 1 and angular momentum xi leaving a Keplerian orbit at r (gravitational + Doppler). */
export const redshift = (r: number, a: number, xi: number) => 1 / (uT(r, a) * (1 - omegaK(r, a) * xi));
/** Bardeen's constants of motion for the circular photon orbit of radius r. */
export function photonOrbitConstants(r: number, a: number): { xi: number; eta: number } {
  if (a === 0) return { xi: 0, eta: 27 };
  return { xi: (r * r * (3 - r) - a * a * (r + 1)) / (a * (r - 1)), eta: (r * r * r * (4 * a * a - r * (r - 3) * (r - 3))) / (a * a * (r - 1) * (r - 1)) };
}
/** The shadow outline (alpha, beta) for observer inclination incl (degrees): Bardeen's curve. Closed polygon, beta >= 0 half first then mirrored. */
export function shadowCurve(a: number, inclDeg: number, n = 400): [number, number][] {
  const th = Math.max(1e-6, inclDeg * D2R), s = Math.sin(th), c = Math.cos(th);
  if (a === 0) return Array.from({ length: n + 1 }, (_, k) => [3 * Math.sqrt(3) * Math.cos((2 * Math.PI * k) / n), 3 * Math.sqrt(3) * Math.sin((2 * Math.PI * k) / n)] as [number, number]);
  const pts: [number, number, number][] = []; // r, alpha, beta
  const rLo = 1 + 1e-9, rHi = 4.0;
  for (let k = 0; k <= 4000; k++) {
    const r = rLo + ((rHi - rLo) * k) / 4000, { xi, eta } = photonOrbitConstants(r, a), b2 = eta + a * a * c * c - (xi * xi * c * c) / (s * s);
    if (b2 >= 0 && eta >= 0) pts.push([r, -xi / s, Math.sqrt(b2)]);
  }
  const top = pts.map((p) => [p[1], p[2]] as [number, number]), bottom = pts.slice().reverse().map((p) => [p[1], -p[2]] as [number, number]);
  const out = [...top, ...bottom]; if (out.length) out.push(out[0]);
  return out;
}
/** Left and right edge of the shadow on the equator of the sky (beta = 0) for an edge-on observer (Bardeen). */
export function shadowEdgesEdgeOn(a: number): { left: number; right: number } {
  if (a === 0) return { left: -3 * Math.sqrt(3), right: 3 * Math.sqrt(3) };
  const eta = (r: number) => photonOrbitConstants(r, a).eta, xi = (r: number) => photonOrbitConstants(r, a).xi;
  const bis = (f: (r: number) => number, lo: number, hi: number) => { for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (f(lo) * f(m) <= 0) hi = m; else lo = m; } return (lo + hi) / 2; };
  const rPro = a >= 1 ? 1 + 1e-7 : bis(eta, horizon(a) + 1e-6, 3), rRet = bis(eta, 3, 4);
  return { left: -xi(rPro), right: -xi(rRet) }; // alpha = -xi / sin(90 deg); prograde photons (xi > 0) sit at negative alpha
}
// ---------------------------------------------------------------- units
export const GM_SUN_M = 1476.625; // GM_sun / c^2 in metres (IAU nominal GM_sun = 1.3271244e20 m^3/s^2, c = 299792458 m/s)
export const PC_M = 3.0856775814913673e16, LY_M = 9.4607304725808e15, UAS_RAD = Math.PI / 180 / 3600 / 1e6;
export type DistUnit = 'kpc' | 'Mpc' | 'ly';
export const distMetres = (d: number, u: DistUnit) => d * (u === 'kpc' ? 1e3 * PC_M : u === 'Mpc' ? 1e6 * PC_M : LY_M);
/** Angle subtended by GM/c^2 (microarcseconds) for a mass in solar masses at a distance. */
export const thetaGMuas = (massSun: number, dist: number, unit: DistUnit) => ((massSun * GM_SUN_M) / distMetres(dist, unit)) / UAS_RAD;
export const SOURCES = [
  { id: 'm87', name: 'M87*', mass: 6.5e9, dist: 16.8, unit: 'Mpc' as DistUnit, note: 'Event Horizon Telescope Collaboration (2019), ApJ Letters 875, L6: mass 6.5 +- 0.7 billion solar masses; distance 16.8 Mpc.' },
  { id: 'sgra', name: 'Sagittarius A*', mass: 4.297e6, dist: 8.277, unit: 'kpc' as DistUnit, note: 'GRAVITY Collaboration (2022), Astronomy and Astrophysics 657, L12: mass 4.297 million solar masses; distance 8.277 kpc.' },
];

// ---------------------------------------------------------------- ray tracing
export type Crossing = { r: number; n: number };
export type Ray = { captured: boolean; crossings: Crossing[]; dir: [number, number, number] | null; deflection: number };
export type Obs = { incl: number; rObs: number };
const sky = (incl: number) => { const th = incl * D2R, s = Math.sin(th), c = Math.cos(th); return { s, c, o: [s, 0, c] as [number, number, number], eb: [-c, 0, s] as [number, number, number], ea: [0, 1, 0] as [number, number, number] }; };

/** Deflection of light by a Schwarzschild hole: integrates u'' = 3u^2 - u from the observer inward for impact parameter b. Returns the total angle swept psi (pi for a straight line) or Infinity if captured. */
export function schwarzschildSweep(b: number, rObs: number, h = 0.02, psiMax = 8 * Math.PI): { psi: number; captured: boolean; samples: { psi: number; u: number; du: number }[] } {
  const u0 = 1 / rObs; let u = u0, du = Math.sqrt(Math.max(0, 1 / (b * b) - u0 * u0 * (1 - 2 * u0))), psi = 0; const out = [{ psi, u, du }];
  const f = (uu: number) => -uu + 3 * uu * uu;
  while (psi < psiMax) {
    const k1u = du, k1d = f(u), k2u = du + 0.5 * h * k1d, k2d = f(u + 0.5 * h * k1u), k3u = du + 0.5 * h * k2d, k3d = f(u + 0.5 * h * k2u), k4u = du + h * k3d, k4d = f(u + h * k3u);
    const un = u + (h / 6) * (k1u + 2 * k2u + 2 * k3u + k4u), dn = du + (h / 6) * (k1d + 2 * k2d + 2 * k3d + k4d);
    if (un > 0.5) return { psi: Infinity, captured: true, samples: out };
    if (dn < 0 && un < u0) { const s = (u - u0) / (u - un); const psiExit = psi + s * h; out.push({ psi: psiExit, u: u0, du: du + s * (dn - du) }); return { psi: psiExit, captured: false, samples: out }; }
    u = un; du = dn; psi += h; out.push({ psi, u, du });
  }
  return { psi: Infinity, captured: true, samples: out };
}
/** Tracer for Schwarzschild: planar orbit through the observer and the pixel direction. */
export function traceSchwarzschild(alpha: number, beta: number, incl: number, rObs: number, rIn: number, rOut: number, wantCross = true): Ray {
  const b = Math.hypot(alpha, beta), S = sky(incl);
  if (b < 1e-12) { return { captured: true, crossings: [], dir: null, deflection: Infinity }; }
  const ea = alpha / b, eb = beta / b, e: [number, number, number] = [ea * S.ea[0] + eb * S.eb[0], ea * S.ea[1] + eb * S.eb[1], ea * S.ea[2] + eb * S.eb[2]];
  const sw = schwarzschildSweep(b, rObs);
  if (sw.captured) { // captured rays still cross the disk before falling in
    const cr = wantCross ? crossingsFrom(sw.samples, e[2], S.c, rObs) : [];
    return { captured: true, crossings: cr.filter((c) => c.r >= rIn && c.r <= rOut), dir: null, deflection: Infinity };
  }
  const cr = wantCross ? crossingsFrom(sw.samples, e[2], S.c, rObs) : [];
  const ps = sw.psi, cs = Math.cos(ps), sn = Math.sin(ps), dir: [number, number, number] = [cs * S.o[0] + sn * e[0], cs * S.o[1] + sn * e[1], cs * S.o[2] + sn * e[2]];
  return { captured: false, crossings: cr.filter((c) => c.r >= rIn && c.r <= rOut), dir, deflection: ps - Math.PI };
}
/** Equatorial-plane crossings along a planar orbit: z(psi) = r (c cos psi + ez sin psi) = 0. */
function crossingsFrom(samples: { psi: number; u: number; du: number }[], ez: number, c: number, rObs: number): Crossing[] {
  const R = Math.hypot(c, ez); if (R < 1e-12) return [];
  const psi0 = (((Math.atan2(ez, c) + Math.PI / 2) % Math.PI) + Math.PI) % Math.PI, out: Crossing[] = []; void rObs;
  const last = samples[samples.length - 1].psi; let n = 0;
  for (let p = psi0; p <= last + 1e-12; p += Math.PI) {
    if (p <= 1e-12) continue;
    let lo = 0, hi = samples.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (samples[m].psi <= p) lo = m; else hi = m; }
    const A = samples[lo], B = samples[hi], hh = B.psi - A.psi || 1, t = (p - A.psi) / hh, t2 = t * t, t3 = t2 * t;
    const u = (2 * t3 - 3 * t2 + 1) * A.u + (t3 - 2 * t2 + t) * hh * A.du + (-2 * t3 + 3 * t2) * B.u + (t3 - t2) * hh * B.du; // cubic Hermite
    if (u > 0) out.push({ r: 1 / u, n }); n++;
  }
  return out;
}

// Kerr: state [r, pr, u, pu, phi] in Mino time
type KState = [number, number, number, number, number];
function kerrDeriv(y: KState, a: number, xi: number, eta: number): KState {
  const r = y[0], u = y[2], P = r * r + a * a - a * xi, D = r * r - 2 * r + a * a, K = eta + (xi - a) * (xi - a), u2 = u * u;
  return [y[1], 2 * r * P - (r - 1) * K, y[3], (a * a - eta - xi * xi) * u - 2 * a * a * u * u2, -(xi / Math.max(1 - u2, 1e-12) - a + (a * P) / D)]; // minus: the traced ray runs backwards in time
}
/** Kerr ray from the observer for the constants xi, eta (Bardeen): returns equatorial crossings and the escape direction. alpha/beta sets the initial sign of the polar motion. */
export function traceKerr(a: number, alpha: number, beta: number, incl: number, rObs: number, rIn: number, rOut: number, eps = 0.04, wantCross = true): Ray {
  const th = incl * D2R, s = Math.sin(th), c = Math.cos(th), xi = -alpha * s, eta = beta * beta + (alpha * alpha - a * a) * c * c;
  if (eta < -1e-9) return { captured: true, crossings: [], dir: null, deflection: Infinity };
  const rH = horizon(a) + 0.01, P0 = rObs * rObs + a * a - a * xi, D0 = rObs * rObs - 2 * rObs + a * a, K = eta + (xi - a) * (xi - a);
  const R0 = P0 * P0 - D0 * K; if (R0 <= 0) return { captured: true, crossings: [], dir: null, deflection: Infinity };
  let y: KState = [rObs, -Math.sqrt(R0), c, beta * s, 0]; const cross: Crossing[] = []; let nc = 0;
  for (let step = 0; step < 40000; step++) {
    let h = eps / Math.max(y[0], 2.5); if (y[2] * y[2] > 0.9) h = Math.min(h, (0.3 * (1 - y[2] * y[2]) + 1e-7) / (Math.abs(y[3]) + 1)); // slow down over the poles (phi turns quickly there)
    const k1 = kerrDeriv(y, a, xi, eta), y2 = y.map((v, i) => v + 0.5 * h * k1[i]) as KState, k2 = kerrDeriv(y2, a, xi, eta), y3 = y.map((v, i) => v + 0.5 * h * k2[i]) as KState, k3 = kerrDeriv(y3, a, xi, eta), y4 = y.map((v, i) => v + h * k3[i]) as KState, k4 = kerrDeriv(y4, a, xi, eta);
    const yn = y.map((v, i) => v + (h / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i])) as KState;
    if (wantCross && y[2] * yn[2] < 0) { const f = y[2] / (y[2] - yn[2]), rc = y[0] + f * (yn[0] - y[0]); if (rc >= rIn && rc <= rOut) cross.push({ r: rc, n: nc }); nc++; }
    const yPu = y[3]; y = yn;
    { // keep the first integrals: (dr/dtau)^2 = R(r) and (du/dtau)^2 = Theta_u(u); the second-order form alone drifts off them
      const r = y[0], P = r * r + a * a - a * xi, Rr = P * P - (r * r - 2 * r + a * a) * K; y[1] = Rr > 0 ? Math.sign(y[1] || -1) * Math.sqrt(Rr) : 0;
      const u = y[2], Tu = eta + (a * a - eta - xi * xi) * u * u - a * a * u * u * u * u; y[3] = Tu > 0 ? Math.sign(y[3] || 1) * Math.sqrt(Tu) : 0;
    }
    if (Math.abs(xi) < 1e-9 && Math.abs(y[2]) > 0.9 && yPu * y[3] < 0) y[4] += Math.PI; // a ray with xi = 0 passes through the pole: phi jumps by pi there
    if (y[0] < rH) return { captured: true, crossings: cross, dir: null, deflection: Infinity };
    if (y[0] > rObs && y[1] > 0) {
      const uu = Math.max(-1, Math.min(1, y[2])), st = Math.sqrt(1 - uu * uu), phi = y[4];
      return { captured: false, crossings: cross, dir: [st * Math.cos(phi), st * Math.sin(phi), uu], deflection: NaN };
    }
  }
  return { captured: true, crossings: cross, dir: null, deflection: Infinity };
}
/** Smallest impact parameter that escapes, along a sky ray at angle chi, by bisection of the capture boundary (Schwarzschild: 3 sqrt 3). */
export function captureEdge(trace: (alpha: number, beta: number) => Ray, chi: number, lo = 2, hi = 9, iters = 40): number {
  for (let i = 0; i < iters; i++) { const m = (lo + hi) / 2; const r = trace(m * Math.cos(chi), m * Math.sin(chi)); if (r.captured) lo = m; else hi = m; }
  return (lo + hi) / 2;
}

// ---------------------------------------------------------------- stars, colours and rendering
function hash3(x: number, y: number, z: number, k: number): number { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647) ^ Math.imul(k + 1, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; }
const CELL = 0.0016;
/** Brightness and tint of the procedural star field in the direction n; sigma is the angular size of a star (radians). */
export function starAt(n: [number, number, number], sigma: number, seed = 1): [number, number, number] {
  const ix = Math.floor(n[0] / CELL), iy = Math.floor(n[1] / CELL), iz = Math.floor(n[2] / CELL); let R = 0, G = 0, B = 0;
  for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) for (let dz = -1; dz <= 1; dz++) {
    const cx = ix + dx, cy = iy + dy, cz = iz + dz, k = seed * 7;
    if (hash3(cx, cy, cz, k) > 0.22) continue;
    let px = (cx + 0.25 + 0.5 * hash3(cx, cy, cz, k + 1)) * CELL, py = (cy + 0.25 + 0.5 * hash3(cx, cy, cz, k + 2)) * CELL, pz = (cz + 0.25 + 0.5 * hash3(cx, cy, cz, k + 3)) * CELL;
    const pl = Math.hypot(px, py, pz); px /= pl; py /= pl; pz /= pl;
    const d2 = (n[0] - px) ** 2 + (n[1] - py) ** 2 + (n[2] - pz) ** 2; if (d2 > 16 * sigma * sigma) continue;
    const mag = hash3(cx, cy, cz, k + 4), amp = 0.15 + 0.85 * mag * mag * mag, w = amp * Math.exp(-d2 / (2 * sigma * sigma)), tint = hash3(cx, cy, cz, k + 5);
    R += w * (0.8 + 0.2 * tint); G += w * (0.85 + 0.1 * tint); B += w * (1 - 0.25 * tint);
  }
  return [R, G, B];
}
/** Approximate sRGB colour of a blackbody of temperature T (kelvin), components 0..1 (Helland's fit, 1000 K to 40000 K). */
export function blackbodyRGB(T: number): [number, number, number] {
  const t = Math.max(1000, Math.min(40000, T)) / 100; let r: number, g: number, b: number;
  r = t <= 66 ? 255 : 329.698727446 * Math.pow(t - 60, -0.1332047592); g = t <= 66 ? 99.4708025861 * Math.log(t) - 161.1195681661 : 288.1221695283 * Math.pow(t - 60, -0.0755148492);
  b = t >= 66 ? 255 : t <= 19 ? 0 : 138.5177312231 * Math.log(t - 10) - 305.0447927307;
  const cl = (v: number) => Math.max(0, Math.min(255, v)) / 255; return [cl(r), cl(g), cl(b)];
}
export type Cfg = {
  a: number; incl: number; rObs: number; rOut: number; rIn?: number; fov: number; res: number;
  disk: boolean; opaque: boolean; beam: 3 | 4; Tpeak: number; stars: boolean; ringStar: boolean; eps?: number; seed?: number;
};
/** Shakura-Sunyaev style temperature profile with a zero-torque inner edge, normalised to 1 at its maximum. */
export function diskTemp(r: number, rIn: number): number { const f = (x: number) => Math.pow(x, -0.75) * Math.pow(Math.max(0, 1 - Math.sqrt(1 / x)), 0.25); let m = 0; for (let x = 1.01; x < 6; x += 0.01) m = Math.max(m, f(x)); return f(r / rIn) / m; }
export type Frame = { res: number; rgb: Float32Array; ring: Uint8Array; captured: Uint8Array; gmap: Float32Array };
export const newFrame = (res: number): Frame => ({ res, rgb: new Float32Array(res * res * 3), ring: new Uint8Array(res * res), captured: new Uint8Array(res * res), gmap: new Float32Array(res * res) });
/** Render rows y0..y1-1 of a res x res image into the frame. Linear RGB, not tone-mapped. */
export function renderRows(cfg: Cfg, fr: Frame, y0: number, y1: number, cancelled?: () => boolean): void {
  const res = fr.res, rIn = cfg.rIn ?? isco(cfg.a), kerr = cfg.a !== 0, incl = Math.max(1, Math.min(179, cfg.incl)), seed = cfg.seed ?? 1;
  const pixAng = (2 * cfg.fov) / res / cfg.rObs, sigma = Math.max(pixAng * 0.8, 1e-6), S = sky(incl), back: [number, number, number] = [-S.o[0], -S.o[1], -S.o[2]], ringRad = 0.45 / cfg.rObs;
  for (let y = y0; y < y1; y++) {
    if (cancelled?.()) return;
    for (let x = 0; x < res; x++) {
      const alpha = ((x + 0.5) / res - 0.5) * 2 * cfg.fov, beta = (0.5 - (y + 0.5) / res) * 2 * cfg.fov, i = y * res + x;
      const ray = kerr ? traceKerr(cfg.a, alpha, beta, incl, cfg.rObs, rIn, cfg.rOut, cfg.eps ?? 0.04, cfg.disk) : traceSchwarzschild(alpha, beta, incl, cfg.rObs, rIn, cfg.rOut, cfg.disk);
      let R = 0, G = 0, B = 0, hit = false; const xi = -alpha * S.s;
      if (cfg.disk) for (const c of ray.crossings) {
        const g = redshift(c.r, cfg.a, xi); if (!(g > 0) || !Number.isFinite(g)) continue;
        const T = diskTemp(c.r, rIn), I = Math.pow(g, cfg.beam) * Math.pow(T, 4), col = blackbodyRGB(g * T * cfg.Tpeak);
        R += I * col[0]; G += I * col[1]; B += I * col[2];
        if (!hit) { fr.ring[i] = Math.min(250, c.n + 1); fr.gmap[i] = g; hit = true; }
        if (cfg.opaque) break;
      }
      fr.captured[i] = ray.captured && !hit ? 1 : 0;
      if (ray.dir && !(cfg.opaque && hit)) {
        if (cfg.stars) { const st = starAt(ray.dir, sigma, seed); R += st[0]; G += st[1]; B += st[2]; }
        if (cfg.ringStar) { const d = Math.acos(Math.max(-1, Math.min(1, ray.dir[0] * back[0] + ray.dir[1] * back[1] + ray.dir[2] * back[2]))); if (d < ringRad) { R += 1.4; G += 1.4; B += 1.5; } }
      }
      fr.rgb[3 * i] = R; fr.rgb[3 * i + 1] = G; fr.rgb[3 * i + 2] = B;
    }
  }
}
/** Gaussian blur of an RGB frame; sigmaPx in pixels. */
export function blur(rgb: Float32Array, res: number, sigmaPx: number): Float32Array {
  if (sigmaPx < 0.05) return Float32Array.from(rgb);
  const rad = Math.ceil(3 * sigmaPx), k = Array.from({ length: 2 * rad + 1 }, (_, i) => Math.exp(-((i - rad) ** 2) / (2 * sigmaPx * sigmaPx))), sum = k.reduce((a, b) => a + b, 0); for (let i = 0; i < k.length; i++) k[i] /= sum;
  const tmp = new Float32Array(rgb.length), out = new Float32Array(rgb.length);
  for (let y = 0; y < res; y++) for (let x = 0; x < res; x++) for (let c = 0; c < 3; c++) { let s = 0; for (let j = -rad; j <= rad; j++) { const xx = Math.min(res - 1, Math.max(0, x + j)); s += k[j + rad] * rgb[3 * (y * res + xx) + c]; } tmp[3 * (y * res + x) + c] = s; }
  for (let y = 0; y < res; y++) for (let x = 0; x < res; x++) for (let c = 0; c < 3; c++) { let s = 0; for (let j = -rad; j <= rad; j++) { const yy = Math.min(res - 1, Math.max(0, y + j)); s += k[j + rad] * tmp[3 * (yy * res + x) + c]; } out[3 * (y * res + x) + c] = s; }
  return out;
}
/** Tone map linear RGB to 8-bit sRGB-like bytes: scale by `ref` (white level), gamma 1/2.2. */
export function toBytes(rgb: Float32Array, ref: number): Uint8ClampedArray {
  const n = rgb.length / 3, out = new Uint8ClampedArray(n * 4);
  for (let i = 0; i < n; i++) { for (let c = 0; c < 3; c++) out[4 * i + c] = 255 * Math.pow(Math.min(1, Math.max(0, rgb[3 * i + c] / ref)), 1 / 2.2); out[4 * i + 3] = 255; }
  return out;
}
export const whiteLevel = (rgb: Float32Array): number => { const v: number[] = []; for (let i = 0; i < rgb.length; i += 3) v.push(Math.max(rgb[i], rgb[i + 1], rgb[i + 2])); v.sort((a, b) => a - b); return Math.max(1e-6, v[Math.floor(v.length * 0.9995)] || 1e-6); };

// ---------------------------------------------------------------- presets
export type Preset = { id: string; name: string; a: number; incl: number; disk: boolean; opaque: boolean; ringStar: boolean; stars: boolean; rOut: number; fov: number; source: string; note: string };
export const PRESETS: Preset[] = [
  { id: 'schw-disk', name: 'Schwarzschild hole with a disk (tilted 75 degrees)', a: 0, incl: 75, disk: true, opaque: true, ringStar: false, stars: true, rOut: 14, fov: 16, source: 'm87', note: 'The classic picture: the disk seen directly, plus its far side bent over the top of the hole by gravity.' },
  { id: 'face', name: 'Face-on disk (photon rings visible)', a: 0, incl: 1, disk: true, opaque: false, ringStar: false, stars: true, rOut: 12, fov: 14, source: 'm87', note: 'Looking down on the disk. The thin bright rings just outside the shadow are light that went round the hole once, twice and more.' },
  { id: 'edge', name: 'Edge-on view', a: 0, incl: 88, disk: true, opaque: true, ringStar: false, stars: true, rOut: 14, fov: 16, source: 'm87', note: 'Seen from the disk plane, the approaching side (left) is much brighter than the receding side because of Doppler beaming.' },
  { id: 'einstein', name: 'Einstein ring (star behind the hole)', a: 0, incl: 60, disk: false, opaque: true, ringStar: true, stars: true, rOut: 12, fov: 10, source: 'm87', note: 'No disk. A bright star directly behind the hole is stretched into a ring; the stars around it are lensed too.' },
  { id: 'kerr', name: 'Spinning hole (a = 0.94), tilted 60 degrees', a: 0.94, incl: 60, disk: true, opaque: true, ringStar: false, stars: true, rOut: 14, fov: 16, source: 'm87', note: 'The shadow of a spinning hole is flattened and shifted; the disk reaches closer in because the ISCO shrinks.' },
  { id: 'shadow', name: 'Shadow only (no disk, stars)', a: 0, incl: 60, disk: false, opaque: true, ringStar: false, stars: true, rOut: 12, fov: 10, source: 'sgra', note: 'Only the star field: the shadow is the black disc of radius 3 sqrt(3) M = 5.196 M where rays are captured.' },
];
