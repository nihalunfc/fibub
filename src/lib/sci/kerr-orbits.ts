// #T1661 Kerr orbits: geodesics around a spinning (Kerr) black hole in Boyer-Lindquist coordinates, G = c = 1, lengths in
// M = GM/c^2, spin a = J/M in [-1, 1] times M. Plain TypeScript, no DOM.
//
// Method: the Carter constants E, Lz, Q of a bound orbit are found from its turning radii and its inclination;
// motion is followed in Mino time (d/dlambda = Sigma d/dtau), where r and cos(theta) obey separate smooth second-order
// equations; the three fundamental frequencies come from quadratures (Schmidt 2002, Class. Quantum Grav. 19, 2743;
// Fujita and Hikida 2009, Class. Quantum Grav. 26, 135002); circular equatorial orbits use the closed forms of
// Bardeen, Press and Teukolsky (1972, ApJ 178, 347).

// ------------------------------------------------------------------ key radii

export const horizon = (a: number) => 1 + Math.sqrt(Math.max(0, 1 - a * a));
export const innerHorizon = (a: number) => 1 - Math.sqrt(Math.max(0, 1 - a * a));
/** Outer boundary of the ergosphere at polar angle theta (static limit). */
export const ergosphere = (a: number, theta: number) => 1 + Math.sqrt(Math.max(0, 1 - a * a * Math.cos(theta) ** 2));
/** s = +1 for prograde (orbiting the way the hole spins), -1 for retrograde; a >= 0 here. */
export function isco(a: number, s: 1 | -1 = 1): number {
  a = Math.abs(a);
  const z1 = 1 + Math.cbrt(1 - a * a) * (Math.cbrt(1 + a) + Math.cbrt(1 - a)), z2 = Math.sqrt(3 * a * a + z1 * z1);
  return 3 + z2 - s * Math.sqrt((3 - z1) * (3 + z1 + 2 * z2));
}
export function photonOrbit(a: number, s: 1 | -1 = 1): number { a = Math.abs(a); return 2 * (1 + Math.cos((2 / 3) * Math.acos(-s * a))); }
export function marginallyBound(a: number, s: 1 | -1 = 1): number { a = Math.abs(a); return 2 - s * a + 2 * Math.sqrt(1 - s * a); }

// ------------------------------------------------------------------ circular equatorial orbits

export interface Circular { r: number; E: number; L: number; Omega: number; kappa: number; nu: number; stable: boolean; periodT: number; /** per-orbit shifts, radians */ periapsis: number; nodal: number }
/** Circular equatorial orbit at radius r; s = +1 prograde, -1 retrograde; spin a >= 0. Frequencies are with respect to coordinate time. */
export function circular(r: number, a: number, s: 1 | -1 = 1): Circular | null {
  a = Math.abs(a);
  if (!(r > photonOrbit(a, s))) return null; // no timelike circular orbit at or inside the photon orbit
  const sq = Math.sqrt(r), d = r ** 1.5 - 3 * sq + 2 * s * a;
  if (!(d > 0)) return null;
  const E = (r ** 1.5 - 2 * sq + s * a) / (r ** 0.75 * Math.sqrt(d));
  const L = s * (r * r - 2 * s * a * sq + a * a) / (r ** 0.75 * Math.sqrt(d));
  const Om = 1 / (r ** 1.5 + s * a);
  const k2 = Om * Om * (1 - 6 / r + 8 * s * a * r ** -1.5 - 3 * a * a / (r * r));
  const n2 = Om * Om * (1 - 4 * s * a * r ** -1.5 + 3 * a * a / (r * r));
  const kappa = Math.sqrt(Math.max(0, k2)), nu = Math.sqrt(Math.max(0, n2));
  return { r, E, L, Omega: Om, kappa, nu, stable: k2 > 0, periodT: 2 * Math.PI / Om, periapsis: kappa > 0 ? 2 * Math.PI * (Om / kappa - 1) : Infinity, nodal: 2 * Math.PI * (1 - nu / Om) };
}

// ------------------------------------------------------------------ frame dragging

/** Angular velocity of zero-angular-momentum observers (the "dragging" of space) at radius r and polar angle theta. */
export function frameDragging(a: number, r: number, theta = Math.PI / 2): number {
  const D = r * r - 2 * r + a * a, s2 = Math.sin(theta) ** 2;
  return 2 * a * r / ((r * r + a * a) ** 2 - a * a * D * s2);
}

// ------------------------------------------------------------------ constants of motion of a bound orbit

export interface Constants { a: number; E: number; Lz: number; Q: number; l: number; rp: number; ra: number; inc: number }
const Rpoly = (c: { a: number; E: number; Lz: number; Q: number }, r: number) => {
  const { a, E, Lz, Q } = c, D = r * r - 2 * r + a * a, P = E * (r * r + a * a) - a * Lz;
  return P * P - D * (r * r + (Lz - a * E) ** 2 + Q);
};
const dRpoly = (c: { a: number; E: number; Lz: number; Q: number }, r: number) => {
  const { a, E, Lz, Q } = c, D = r * r - 2 * r + a * a, P = E * (r * r + a * a) - a * Lz;
  return 4 * E * r * P - (2 * r - 2) * (r * r + (Lz - a * E) ** 2 + Q) - D * 2 * r;
};
export const radialPotential = Rpoly;
// The same potential and its slope with w = 1 - E² as the unknown and divided by r³ and r², so every term stays near 1.
// In the plain form a wide orbit (r of tens of thousands of M, E a few parts in 10⁵ below 1) loses the answer to rounding.
interface Trial { a: number; w: number; Lz: number; Q: number }
const trialK = (c: Trial) => (c.Lz - c.a * Math.sqrt(Math.max(0, 1 - c.w))) ** 2 + c.Q;
const Rscaled = (c: Trial, r: number) => 2 - c.w * r - (c.a * c.a * c.w + c.Lz * c.Lz + c.Q) / r + 2 * trialK(c) / (r * r) - c.a * c.a * c.Q / r ** 3;
const dRscaled = (c: Trial, r: number) => 6 - 4 * c.w * r - 2 * (c.a * c.a * c.w + c.Lz * c.Lz + c.Q) / r + 2 * trialK(c) / (r * r);

function newton2(f: (x: number, y: number) => [number, number], x: number, y: number): [number, number] | null {
  for (let it = 0; it < 80; it++) {
    const [f1, f2] = f(x, y);
    if (!Number.isFinite(f1) || !Number.isFinite(f2)) return null;
    if (Math.abs(f1) + Math.abs(f2) < 1e-13) return [x, y];
    const hx = 1e-6 * (x || 1e-3), hy = 1e-6 * y, a = f(x + hx, y), b = f(x, y + hy);
    const j11 = (a[0] - f1) / hx, j21 = (a[1] - f2) / hx, j12 = (b[0] - f1) / hy, j22 = (b[1] - f2) / hy, det = j11 * j22 - j12 * j21;
    if (!det || !Number.isFinite(det)) return null;
    let dx = (-f1 * j22 + f2 * j12) / det, dy = (-f2 * j11 + f1 * j21) / det;
    // damped step: keep 1 - E² in range and l positive
    let lam = 1;
    const n0 = Math.abs(f1) + Math.abs(f2);
    for (let k = 0; k < 30; k++) {
      const xn = x + lam * dx, yn = y + lam * dy;
      if (xn > -1.25 && xn < 1 && yn > 0) { const g = f(xn, yn); if (Math.abs(g[0]) + Math.abs(g[1]) < n0) break; }
      lam /= 2;
    }
    x += lam * dx; y += lam * dy;
    if (Math.abs(lam * dx) <= 1e-15 * Math.abs(x) && Math.abs(lam * dy) <= 1e-15 * y) break;
  }
  const [f1, f2] = f(x, y); return Math.abs(f1) + Math.abs(f2) < 1e-8 ? [x, y] : null;
}

/** Constants of motion for an orbit between rp and ra (equal: circular) with the given spin and inclination
 *  (degrees, 0 = prograde equatorial, 180 = retrograde equatorial, 90 = over the poles). null if there is no solution. */
export function constantsFor(a: number, rp: number, ra: number, incDeg: number): Constants | null {
  const inc = incDeg * Math.PI / 180, ci = Math.cos(inc), si = Math.sin(inc), circ = Math.abs(ra - rp) < 1e-12 * rp;
  const p = 2 * rp * ra / (rp + ra), e = (ra - rp) / (ra + rp);
  if (circ && (incDeg === 0 || incDeg === 180)) { // flat circular orbit: closed form
    const cc = circular(rp, a, incDeg === 0 ? 1 : -1);
    return cc ? { a, E: cc.E, Lz: cc.L, Q: 0, l: Math.abs(cc.L), rp, ra, inc: incDeg } : null;
  }
  if (circ) { // tilted circular orbit: start from the flat one at the same radius
    const cc = circular(rp, a, ci >= 0 ? 1 : -1);
    if (cc) { const r0 = newton2((w, y) => { const c = { a, w, Lz: y * ci, Q: y * y * si * si }; return [Rscaled(c, rp), dRscaled(c, rp)]; }, 1 - cc.E * cc.E, Math.abs(cc.L)); if (r0) return { a, E: Math.sqrt(1 - r0[0]), Lz: r0[1] * ci, Q: r0[1] * r0[1] * si * si, l: r0[1], rp, ra, inc: incDeg }; }
  }
  // Schwarzschild start, then walk the spin up in steps so Newton always starts close.
  const den = p * (p - 3 - e * e);
  if (!(den > 0)) return null;
  const w0 = Math.min(1 - 1e-6, ((1 - e * e) * (p - 4)) / den), l0 = p / Math.sqrt(p - 3 - e * e); // w = 1 - E²
  const steps = Math.max(1, Math.ceil(Math.abs(a) / 0.05));
  let sol: [number, number] | null = [w0, l0];
  for (let k = 1; k <= steps; k++) {
    const ak = (a * k) / steps;
    sol = newton2((x, y) => {
      const c = { a: ak, w: x, Lz: y * ci, Q: y * y * si * si };
      return [Rscaled(c, rp), circ ? dRscaled(c, rp) : Rscaled(c, ra)];
    }, sol![0], sol![1]);
    if (!sol) return null;
  }
  const [ws, ls] = sol!;
  return { a, E: Math.sqrt(1 - ws), Lz: ls * ci, Q: ls * ls * si * si, l: ls, rp, ra, inc: incDeg };
}

// ------------------------------------------------------------------ frequencies

function gl(n: number): { x: number[]; w: number[] } {
  const x: number[] = [], w: number[] = [];
  for (let i = 0; i < n; i++) {
    let z = Math.cos(Math.PI * (i + 0.75) / (n + 0.5)), dp = 1;
    for (let it = 0; it < 100; it++) {
      let p0 = 1, p1 = z; for (let k = 2; k <= n; k++) { const p2 = ((2 * k - 1) * z * p1 - (k - 1) * p0) / k; p0 = p1; p1 = p2; }
      dp = n * (z * p1 - p0) / (z * z - 1); const dz = p1 / dp; z -= dz; if (Math.abs(dz) < 1e-15) break;
    }
    x.push(z); w.push(2 / ((1 - z * z) * dp * dp));
  }
  return { x, w };
}
const GL = gl(128);
const integ = (f: (t: number) => number, lo: number, hi: number) => { let s = 0; const c = (lo + hi) / 2, d = (hi - lo) / 2; for (let i = 0; i < GL.x.length; i++) s += GL.w[i] * f(c + d * GL.x[i]); return s * d; };

export interface Orbit {
  c: Constants; ok: boolean; why?: string;
  /** Mino-time frequencies and the coordinate-time frequencies (rad per M), plus periods */
  Gamma: number; Yr: number; Yth: number; Yph: number;
  Or: number; Oth: number; Oph: number;
  Tr: number; // radial period in coordinate time (M)
  periapsis: number; nodal: number; // per radial period, radians
  e: number; p: number; umax: number; thetaMin: number; // thetaMin: smallest polar angle reached (rad)
  r3: number; r4: number;
}
export function describe(c: Constants): Orbit {
  const { a, E, Lz, Q, rp, ra } = c, bad = (why: string): Orbit => ({ c, ok: false, why, Gamma: NaN, Yr: NaN, Yth: NaN, Yph: NaN, Or: NaN, Oth: NaN, Oph: NaN, Tr: NaN, periapsis: NaN, nodal: NaN, e: NaN, p: NaN, umax: NaN, thetaMin: NaN, r3: NaN, r4: NaN });
  const A = E * E - 1, e = (ra - rp) / (ra + rp), p = 2 * rp * ra / (rp + ra);
  // R(r) = A r^4 + 2 r^3 + C2 r^2 + C1 r + C0 = A (r - ra)(r - rp)(r^2 + q1 r + q0)
  const C2 = a * a * A - Lz * Lz - Q;
  const q1 = 2 / A + (ra + rp), q0 = C2 / A + (ra + rp) * q1 - ra * rp;
  const qf = (r: number) => r * r + q1 * r + q0;
  const disc = q1 * q1 - 4 * q0, r3 = disc >= 0 ? (-q1 + Math.sqrt(disc)) / 2 : NaN, r4 = disc >= 0 ? (-q1 - Math.sqrt(disc)) / 2 : NaN;
  if (!(A < 0)) return bad('The orbit is not bound (E is 1 or more).');
  const rm = (rp + ra) / 2;
  if (!(qf(rp) > 0 && qf(ra) > 0 && qf(rm) > 0)) return bad('No stable bound orbit with these distances: the closest point is inside the separatrix, so the particle would plunge.');
  // polar motion
  const beta = a * a * (1 - E * E), S = Q + Lz * Lz + beta, sd = Math.sqrt(Math.max(0, S * S - 4 * beta * Q));
  const zeta = (S + sd) / 2, umax2 = Q > 0 ? Q / zeta : 0, umax = Math.sqrt(umax2);
  const F = (psi: number) => Math.sqrt(Math.max(1e-300, zeta - beta * umax2 * Math.sin(psi) ** 2));
  const w = (chi: number) => { const r = p / (1 + e * Math.cos(chi)); return Math.sqrt(1 - e * e) / (Math.sqrt(1 - E * E) * (1 + e * Math.cos(chi)) * Math.sqrt(qf(r))); };
  const rr = (chi: number) => p / (1 + e * Math.cos(chi));
  const Dl = (r: number) => r * r - 2 * r + a * a, Pp = (r: number) => E * (r * r + a * a) - a * Lz;
  const Tr = (r: number) => (r * r + a * a) * Pp(r) / Dl(r) - a * a * E + a * Lz, Fr = (r: number) => a * Pp(r) / Dl(r) - a * E;
  const Wr = integ(w, 0, Math.PI), Lam_r = 2 * Wr;
  const avgR = (f: (r: number) => number) => integ((x) => f(rr(x)) * w(x), 0, Math.PI) / Wr;
  const Wt = integ((s) => 1 / F(s), 0, Math.PI / 2), Lam_t = 4 * Wt;
  const avgT = (f: (u2: number) => number) => integ((s) => f(umax2 * Math.sin(s) ** 2) / F(s), 0, Math.PI / 2) / Wt;
  const Gamma = avgR(Tr) + avgT((u2) => a * a * E * u2);
  const Yph = avgR(Fr) + avgT((u2) => Lz / (1 - u2));
  const Yr = 2 * Math.PI / Lam_r, Yth = 2 * Math.PI / Lam_t;
  const Or = Yr / Gamma, Oth = Yth / Gamma, Oph = Yph / Gamma;
  const sgn = Lz > 1e-14 ? 1 : Lz < -1e-14 ? -1 : 0;
  return { c, ok: true, Gamma, Yr, Yth, Yph, Or, Oth, Oph, Tr: 2 * Math.PI / Or, periapsis: (2 * Math.PI * (Oth - Or)) / Or, nodal: (2 * Math.PI * (Oph - sgn * Oth)) / Or, e, p, umax, thetaMin: Math.acos(Math.min(1, umax)), r3, r4 };
}

// ------------------------------------------------------------------ trajectory

export interface Track { t: number[]; tau: number[]; r: number[]; th: number[]; ph: number[]; x: number[]; y: number[]; z: number[] }
/** Follow the geodesic from periapsis on the equator for n radial periods (Mino time), Dormand-Prince 5(4). */
export function trace(c: Constants, n: number, pointsPerOrbit = 600): Track {
  const { a, E, Lz, Q } = c, o = describe(c);
  const out: Track = { t: [0], tau: [0], r: [c.rp], th: [Math.PI / 2], ph: [0], x: [], y: [], z: [] };
  if (!o.ok) return out;
  const beta = a * a * (1 - E * E), S = Q + Lz * Lz + beta;
  const Up = (u: number) => -(S * u) + 2 * beta * u ** 3; // U'(u)/2 with U = Q - S u^2 + beta u^4
  // state: r, r', u, u', phi, t, tau
  const f = (y: number[]): number[] => {
    const r = y[0], u = y[2], D = r * r - 2 * r + a * a, P = E * (r * r + a * a) - a * Lz, s2 = 1 - u * u;
    return [y[1], dRpoly(c, r) / 2, y[3], Up(u), Lz / s2 - a * E + a * P / D, -a * (a * E * s2 - Lz) + (r * r + a * a) * P / D, r * r + a * a * u * u];
  };
  const up0 = Math.sqrt(Math.max(0, Q)) * (c.inc > 90 ? 1 : 1); // starts crossing the equator going towards -theta (u increasing)
  let y = [c.rp, 0, 0, up0, 0, 0, 0];
  const Lam = 2 * Math.PI / o.Yr, T = n * Lam, dt0 = Lam / pointsPerOrbit;
  let lam = 0, h = dt0;
  const rec = (yy: number[]) => { out.t.push(yy[5]); out.tau.push(yy[6]); out.r.push(yy[0]); out.th.push(Math.acos(Math.max(-1, Math.min(1, yy[2])))); out.ph.push(yy[4]); };
  const K = (yy: number[], hh: number) => {
    const k: number[][] = [f(yy)];
    const A = [[], [1 / 5], [3 / 40, 9 / 40], [44 / 45, -56 / 15, 32 / 9], [19372 / 6561, -25360 / 2187, 64448 / 6561, -212 / 729], [9017 / 3168, -355 / 33, 46732 / 5247, 49 / 176, -5103 / 18656], [35 / 384, 0, 500 / 1113, 125 / 192, -2187 / 6784, 11 / 84]];
    for (let i = 1; i < 7; i++) { const z = yy.slice(); for (let j = 0; j < i; j++) for (let m = 0; m < z.length; m++) z[m] += hh * A[i][j] * k[j][m]; k.push(f(z)); }
    const b5 = [35 / 384, 0, 500 / 1113, 125 / 192, -2187 / 6784, 11 / 84, 0], b4 = [5179 / 57600, 0, 7571 / 16695, 393 / 640, -92097 / 339200, 187 / 2100, 1 / 40];
    const y5 = yy.slice(); let err = 0;
    for (let m = 0; m < yy.length; m++) { let d5 = 0, d4 = 0; for (let i = 0; i < 7; i++) { d5 += b5[i] * k[i][m]; d4 += b4[i] * k[i][m]; } y5[m] = yy[m] + hh * d5; const sc = 1e-12 + 1e-10 * Math.max(Math.abs(yy[m]), Math.abs(y5[m]), m === 1 || m === 3 ? 1 : 0.01); err = Math.max(err, Math.abs(hh * (d5 - d4)) / sc); }
    return { y5, err };
  };
  let guard = 0;
  while (lam < T - 1e-12 && guard++ < 400000) {
    if (lam + h > T) h = T - lam;
    const { y5, err } = K(y, h);
    if (err <= 1 || h < 1e-9) { y = y5; lam += h; rec(y); }
    h = Math.min(dt0, h * Math.min(4, Math.max(0.2, 0.9 * Math.pow(Math.max(err, 1e-10), -0.2))));
  }
  for (let i = 0; i < out.r.length; i++) { const R = Math.sqrt(out.r[i] ** 2 + a * a) * Math.sin(out.th[i]); out.x.push(R * Math.cos(out.ph[i])); out.y.push(R * Math.sin(out.ph[i])); out.z.push(out.r[i] * Math.cos(out.th[i])); }
  return out;
}

// ------------------------------------------------------------------ tables for plots

export function spinSweep(n = 101): { a: number[]; isco: number[]; iscoRet: number[]; photon: number[]; photonRet: number[]; mb: number[]; mbRet: number[]; horizon: number[]; efficiency: number[] } {
  const o = { a: [] as number[], isco: [] as number[], iscoRet: [] as number[], photon: [] as number[], photonRet: [] as number[], mb: [] as number[], mbRet: [] as number[], horizon: [] as number[], efficiency: [] as number[] };
  for (let i = 0; i < n; i++) {
    const a = i / (n - 1) * 0.9999; o.a.push(a); o.isco.push(isco(a, 1)); o.iscoRet.push(isco(a, -1)); o.photon.push(photonOrbit(a, 1)); o.photonRet.push(photonOrbit(a, -1));
    o.mb.push(marginallyBound(a, 1)); o.mbRet.push(marginallyBound(a, -1)); o.horizon.push(horizon(a));
    const c = circular(o.isco[i] + 1e-9, a, 1); o.efficiency.push(c ? 1 - c.E : NaN);
  }
  return o;
}

// ------------------------------------------------------------------ QPO triplet: relativistic precession model

// Stella and Vietri (1998, ApJ 492, L59; 1999, PRL 82, 17); inversion from three observed frequencies as in Motta et al. (2014, MNRAS 439, L65):
// a quasi-periodic oscillation triplet is read as the orbital frequency nu_phi, the periastron precession nu_per = nu_phi - nu_r and the
// nodal (Lense-Thirring) precession nu_nod = nu_phi - nu_theta of a test mass on a circular equatorial prograde orbit of radius r (in M).
const M_SUN_S = 4.925490947e-6; // GM_sun/c^3 in seconds (IAU nominal)
export interface Rpm { M: number; a: number; r: number; nuPhi: number; nuPer: number; nuNod: number; nuR: number; nuTheta: number; stable: boolean; isco: number }
/** Forward model: mass M (solar masses), spin a (0 to 0.998, prograde) and radius r (units of GM/c^2) to the three frequencies in Hz. null if no circular orbit exists there. */
export function rpmForward(M: number, a: number, r: number): Rpm | null {
  const c = circular(r, a, 1); if (!c) return null;
  const f = 1 / (2 * Math.PI * M * M_SUN_S), nuPhi = c.Omega * f, nuR = c.kappa * f, nuTheta = c.nu * f;
  return { M, a, r, nuPhi, nuPer: nuPhi - nuR, nuNod: nuPhi - nuTheta, nuR, nuTheta, stable: c.stable, isco: isco(a, 1) };
}
const rpmRatios = (a: number, r: number): [number, number] | null => { // (nu_per, nu_nod) / nu_phi, dimensionless
  const c = circular(r, a, 1); if (!c) return null;
  return [1 - c.kappa / c.Omega, 1 - c.nu / c.Omega];
};
export interface RpmFit { M: number; a: number; r: number; isco: number; nuPhi: number; nuPer: number; nuNod: number }
/** Inverse model: find every (M, a, r) with 0 <= a <= 0.998 and r at or outside the ISCO that gives the observed triplet (Hz).
 *  Two dimensionless ratios fix a and r; the orbital frequency then fixes M. Solved by scanning r, solving a from the nodal ratio
 *  at each r, and bisecting on the periastron residual. Returns solutions sorted by r; empty if the triplet is not consistent. */
export function rpmInverse(nuPhi: number, nuPer: number, nuNod: number): RpmFit[] {
  if (!(nuPhi > 0 && nuPer > 0 && nuNod > 0 && nuPer < nuPhi && nuNod < nuPhi)) return [];
  const tPer = nuPer / nuPhi, tNod = nuNod / nuPhi, AMAX = 0.998;
  const aOf = (r: number): number | null => { // nodal ratio rises with a at fixed r
    const g = (a: number) => { const q = rpmRatios(a, r); return q ? q[1] - tNod : -1; }; // no circular orbit (r inside the photon orbit) counts as too little spin
    const g0 = g(0), g1 = g(AMAX); if (g0 * g1 > 0) return null;
    let lo = 0, hi = AMAX; for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2, gm = g(m); if (g0 * gm <= 0) hi = m; else lo = m; if (hi - lo < 1e-16) break; }
    return (lo + hi) / 2;
  };
  const h = (r: number): number => { const a = aOf(r); if (a === null) return NaN; const q = rpmRatios(a, r); return q ? q[0] - tPer : NaN; };
  const out: RpmFit[] = [], N = 4000, r0 = 1.2, r1 = 2000;
  let rPrev = r0, hPrev = h(r0);
  for (let i = 1; i <= N; i++) {
    const r = r0 * Math.pow(r1 / r0, i / N), hv = h(r);
    if (Number.isFinite(hPrev) && Number.isFinite(hv) && hPrev * hv <= 0) {
      let lo = rPrev, hi = r, hl = hPrev; for (let k = 0; k < 200; k++) { const m = (lo + hi) / 2, hm = h(m); if (!Number.isFinite(hm)) break; if (hl * hm <= 0) hi = m; else { lo = m; hl = hm; } if (hi - lo < 1e-15 * hi) break; }
      const rr = (lo + hi) / 2, a = aOf(rr);
      if (a !== null && rr >= isco(a, 1) - 1e-9) {
        const c = circular(rr, a, 1);
        if (c && Math.abs(h(rr)) < 1e-9) out.push({ M: c.Omega / (2 * Math.PI * nuPhi * M_SUN_S), a, r: rr, isco: isco(a, 1), nuPhi, nuPer, nuNod });
      }
    }
    rPrev = r; hPrev = hv;
  }
  return out;
}
