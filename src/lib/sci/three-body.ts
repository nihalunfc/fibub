// Three-body problem: the circular restricted three-body problem (CR3BP) and hierarchical triples.
// Pure maths, no DOM. Units for the CR3BP: distance between the two big bodies = 1, total mass = 1,
// angular speed of the rotating frame = 1 (so the period of the primaries is 2 pi). Big bodies sit at
// (-mu, 0) and (1 - mu, 0), with mu = m2 / (m1 + m2).
//
// Method references: Szebehely (1967) Theory of Orbits; Koon, Lo, Marsden, Ross (2011) Dynamical Systems,
// the Three-Body Problem and Space Mission Design; Howell (1984) Celest. Mech. 32, 53 (halo orbits by
// differential correction); Kozai (1962) AJ 67, 591; Lidov (1962) Planet. Space Sci. 9, 719; Katz, Dong,
// Malhotra (2011) PRL 107, 181101 (vector form); Hamilton and Burns (1991) Icarus 92, 118 (stable region).

// ---------- systems ----------
export interface System { id: string; name: string; GM1: number; GM2: number; a: number; n1: string; n2: string; note: string }
/** GM in km^3/s^2, distance in km (rounded published values; check the official source for mission work). */
export const SYSTEMS: System[] = [
  { id: 'earth-moon', name: 'Earth and Moon', GM1: 398600.4418, GM2: 4902.800066, a: 384400, n1: 'Earth', n2: 'Moon', note: 'Mean distance 384,400 km.' },
  { id: 'sun-earth', name: 'Sun and Earth', GM1: 132712440018, GM2: 398600.4418, a: 149597870.7, n1: 'Sun', n2: 'Earth', note: 'Earth alone (not the Earth-Moon barycentre); 1 au.' },
  { id: 'sun-jupiter', name: 'Sun and Jupiter', GM1: 132712440018, GM2: 126686534, a: 778570000, n1: 'Sun', n2: 'Jupiter', note: 'Jupiter alone, mean distance 5.2 au. The Trojans sit at L4 and L5.' },
  { id: 'sun-mars', name: 'Sun and Mars', GM1: 132712440018, GM2: 42828.37, a: 227940000, n1: 'Sun', n2: 'Mars', note: 'Mean distance 1.52 au.' },
  { id: 'saturn-titan', name: 'Saturn and Titan', GM1: 37931187, GM2: 8978.14, a: 1221870, n1: 'Saturn', n2: 'Titan', note: 'Mean distance 1,221,870 km.' },
  { id: 'pluto-charon', name: 'Pluto and Charon', GM1: 869.6, GM2: 105.9, a: 19591, n1: 'Pluto', n2: 'Charon', note: 'The most extreme mass ratio of the main bodies: L4 and L5 are unstable.' },
];
export const muOf = (s: System) => s.GM2 / (s.GM1 + s.GM2);

// ---------- potential, Jacobi constant, Lagrange points ----------
export const pseudoPotential = (x: number, y: number, z: number, mu: number) => {
  const r1 = Math.hypot(x + mu, y, z), r2 = Math.hypot(x - 1 + mu, y, z);
  return 0.5 * (x * x + y * y) + (1 - mu) / r1 + mu / r2;
};
/** Jacobi constant C = 2 Omega - v^2. */
export const jacobi = (s: ArrayLike<number>, mu: number) => 2 * pseudoPotential(s[0], s[1], s[2], mu) - (s[3] * s[3] + s[4] * s[4] + s[5] * s[5]);

function collinearForce(x: number, mu: number) {
  return x - (1 - mu) * (x + mu) / Math.abs(x + mu) ** 3 - mu * (x - 1 + mu) / Math.abs(x - 1 + mu) ** 3;
}
function bisect(f: (x: number) => number, a: number, b: number) {
  let fa = f(a);
  for (let i = 0; i < 200; i++) { const m = 0.5 * (a + b), fm = f(m); if ((fm < 0) === (fa < 0)) { a = m; fa = fm; } else b = m; if (b - a < 1e-16) break; }
  return 0.5 * (a + b);
}
export interface LPoint { name: string; x: number; y: number; C: number; kind: 'collinear' | 'triangular'; stable: boolean; text: string; eig: string; lambda?: number; omega?: number }
export const routhLimit = (1 - Math.sqrt(23 / 27)) / 2; // 0.0385208965...
export function lagrangePoints(mu: number): LPoint[] {
  const f = (x: number) => collinearForce(x, mu), e = 1e-12;
  const L1 = bisect(f, -mu + e, 1 - mu - e), L2 = bisect(f, 1 - mu + e, 3), L3 = bisect(f, -3, -mu - e);
  const out: LPoint[] = [];
  const pts: [string, number, number][] = [['L1', L1, 0], ['L2', L2, 0], ['L3', L3, 0], ['L4', 0.5 - mu, Math.sqrt(3) / 2], ['L5', 0.5 - mu, -Math.sqrt(3) / 2]];
  for (const [name, x, y] of pts) {
    const C = 2 * pseudoPotential(x, y, 0, mu);
    const H = hessian(x, y, 0, mu), b = 4 - H.xx - H.yy, c = H.xx * H.yy - H.xy * H.xy, disc = b * b - 4 * c;
    if (name === 'L4' || name === 'L5') {
      const stable = mu < routhLimit;
      let eig = '';
      if (stable) { const r = Math.sqrt(disc), w1 = Math.sqrt((b + r) / 2), w2 = Math.sqrt((b - r) / 2); eig = `Two oscillations, angular speeds ${w1.toFixed(4)} (short period) and ${w2.toFixed(4)} (long period).`; }
      else eig = 'The linear motion grows (complex eigenvalues): L4 and L5 are unstable at this mass ratio.';
      out.push({ name, x, y, C, kind: 'triangular', stable, text: stable ? 'Linearly stable (mass ratio below 0.03852)' : 'Unstable (mass ratio above 0.03852)', eig });
    } else {
      const lam = Math.sqrt((-b + Math.sqrt(disc)) / 2), om = Math.sqrt((b + Math.sqrt(disc)) / 2);
      out.push({ name, x, y, C, kind: 'collinear', stable: false, lambda: lam, omega: om, text: 'Unstable (saddle-centre)', eig: `Growth rate ${lam.toFixed(4)} per unit time (e-folding ${(1 / lam).toFixed(3)} units); oscillation angular speed ${om.toFixed(4)}.` });
    }
  }
  return out;
}
export function hessian(x: number, y: number, z: number, mu: number) {
  const r1 = Math.hypot(x + mu, y, z), r2 = Math.hypot(x - 1 + mu, y, z), a = 1 - mu;
  const r13 = r1 ** 3, r15 = r1 ** 5, r23 = r2 ** 3, r25 = r2 ** 5, dx1 = x + mu, dx2 = x - 1 + mu;
  return {
    xx: 1 + a * (3 * dx1 * dx1 / r15 - 1 / r13) + mu * (3 * dx2 * dx2 / r25 - 1 / r23),
    yy: 1 + a * (3 * y * y / r15 - 1 / r13) + mu * (3 * y * y / r25 - 1 / r23),
    zz: a * (3 * z * z / r15 - 1 / r13) + mu * (3 * z * z / r25 - 1 / r23),
    xy: 3 * y * (a * dx1 / r15 + mu * dx2 / r25),
    xz: 3 * z * (a * dx1 / r15 + mu * dx2 / r25),
    yz: 3 * y * z * (a / r15 + mu / r25),
  };
}

/** Allowed region: is the point reachable with Jacobi constant C (2 Omega >= C)? Returns 2 Omega - C on a grid. */
export function zvcGrid(mu: number, C: number, xmin: number, xmax: number, ymin: number, ymax: number, nx: number, ny: number) {
  const g = new Float32Array(nx * ny);
  for (let j = 0; j < ny; j++) {
    const y = ymax - ((ymax - ymin) * (j + 0.5)) / ny;
    for (let i = 0; i < nx; i++) { const x = xmin + ((xmax - xmin) * (i + 0.5)) / nx; g[j * nx + i] = 2 * pseudoPotential(x, y, 0, mu) - C; }
  }
  return g;
}
/** Which regions are open at a given C: 'closed' (only inside the lobes), 'L1' (neck at L1 open), 'L2', 'L3', 'all' (only L4 and L5 pockets are forbidden), 'none'. */
export function zvcRegime(mu: number, C: number, pts: LPoint[]): { text: string; level: number } {
  const [c1, c2, c3, c4] = [pts[0].C, pts[1].C, pts[2].C, pts[3].C];
  if (C > c1) return { level: 0, text: 'C is above C1: the Hill regions around each big body are closed off from each other and from the outside. A small body cannot pass between them.' };
  if (C > c2) return { level: 1, text: 'C is between C2 and C1: the neck at L1 is open, so a body can move between the two big bodies, but it cannot leave the system.' };
  if (C > c3) return { level: 2, text: 'C is between C3 and C2: the necks at L1 and L2 are open, so a body can leave through L2 and wander in the outer region.' };
  if (C > c4) return { level: 3, text: 'C is between C4 and C3: the necks at L1, L2 and L3 are all open; only two forbidden pockets remain, around L4 and L5.' };
  return { level: 4, text: 'C is below C4 (the value at L4 and L5): there is no forbidden region at all.' };
}

// ---------- Hill sphere ----------
export const hillRadius = (a: number, e: number, m: number, M: number) => a * (1 - e) * Math.cbrt(m / (3 * M));
/** Hamilton and Burns (1991) Icarus 92, 118: initially circular satellite orbits stay bound out to about 0.49 r_H (prograde) and nearly twice that, about 0.95 r_H (retrograde; their Amphitrite runs held at 0.99 r_H and escaped at 1.0). Approximate: the edge is fractal. */
export const HILL_STABLE = { prograde: 0.5, retrograde: 0.95 };
export const hillRadiusRoche = (a: number, e: number, m: number, M: number) => a * (1 - e) * Math.cbrt(m / (3 * (M + m)));
/** Distance of L1 and L2 from the smaller body in units of the separation (exact CR3BP value). */
export function collinearDistances(mu: number) { const p = lagrangePoints(mu); return { d1: 1 - mu - p[0].x, d2: p[1].x - (1 - mu), d3: -mu - p[2].x }; }

// ---------- ODE integrator (Dormand-Prince 5(4)) ----------
export type Deriv = (t: number, y: Float64Array, dy: Float64Array) => void;
const A21 = 1 / 5, A31 = 3 / 40, A32 = 9 / 40, A41 = 44 / 45, A42 = -56 / 15, A43 = 32 / 9;
const A51 = 19372 / 6561, A52 = -25360 / 2187, A53 = 64448 / 6561, A54 = -212 / 729;
const A61 = 9017 / 3168, A62 = -355 / 33, A63 = 46732 / 5247, A64 = 49 / 176, A65 = -5103 / 18656;
const B1 = 35 / 384, B3 = 500 / 1113, B4 = 125 / 192, B5 = -2187 / 6784, B6 = 11 / 84;
const E1 = 71 / 57600, E3 = -71 / 16695, E4 = 71 / 1920, E5 = -17253 / 339200, E6 = 22 / 525, E7 = -1 / 40;

export class Dopri {
  n: number; k: Float64Array[]; tmp: Float64Array; ynew: Float64Array; f: Deriv;
  constructor(f: Deriv, n: number) { this.f = f; this.n = n; this.k = Array.from({ length: 7 }, () => new Float64Array(n)); this.tmp = new Float64Array(n); this.ynew = new Float64Array(n); }
  /** One step of size h from (t, y). Result in this.ynew; returns the scaled error norm. */
  step(t: number, y: Float64Array, h: number, rtol: number, atol: number, ykey = 0): number {
    const { n, k, tmp, ynew, f } = this;
    f(t, y, k[0]);
    for (let i = 0; i < n; i++) tmp[i] = y[i] + h * A21 * k[0][i];
    f(t + h / 5, tmp, k[1]);
    for (let i = 0; i < n; i++) tmp[i] = y[i] + h * (A31 * k[0][i] + A32 * k[1][i]);
    f(t + 0.3 * h, tmp, k[2]);
    for (let i = 0; i < n; i++) tmp[i] = y[i] + h * (A41 * k[0][i] + A42 * k[1][i] + A43 * k[2][i]);
    f(t + 0.8 * h, tmp, k[3]);
    for (let i = 0; i < n; i++) tmp[i] = y[i] + h * (A51 * k[0][i] + A52 * k[1][i] + A53 * k[2][i] + A54 * k[3][i]);
    f(t + (8 / 9) * h, tmp, k[4]);
    for (let i = 0; i < n; i++) tmp[i] = y[i] + h * (A61 * k[0][i] + A62 * k[1][i] + A63 * k[2][i] + A64 * k[3][i] + A65 * k[4][i]);
    f(t + h, tmp, k[5]);
    for (let i = 0; i < n; i++) ynew[i] = y[i] + h * (B1 * k[0][i] + B3 * k[2][i] + B4 * k[3][i] + B5 * k[4][i] + B6 * k[5][i]);
    f(t + h, ynew, k[6]);
    let err = 0;
    for (let i = 0; i < n; i++) {
      const e = h * (E1 * k[0][i] + E3 * k[2][i] + E4 * k[3][i] + E5 * k[4][i] + E6 * k[5][i] + E7 * k[6][i]);
      const sc = atol + rtol * Math.max(Math.abs(y[i]), Math.abs(ynew[i]));
      err += (e / sc) * (e / sc);
    }
    return Math.sqrt(err / n);
  }
}

export interface PropResult { t: number; y: Float64Array; steps: number; hit: boolean; failed?: string }
/**
 * Integrate until t reaches tEnd, or (if event is given) until the component y[event.idx] first goes through zero
 * from the side given by event.sign (+1: it was positive, now reaches 0). The first step is allowed to start on zero.
 */
export function propagate(solver: Dopri, y0: Float64Array, tEnd: number, o: { rtol?: number; atol?: number; event?: { idx: number; sign: number }; h0?: number; maxSteps?: number; t0?: number } = {}): PropResult {
  const rtol = o.rtol ?? 1e-11, atol = o.atol ?? 1e-11, maxSteps = o.maxSteps ?? 400000;
  const n = y0.length; let t = o.t0 ?? 0; const y = Float64Array.from(y0); let h = o.h0 ?? 1e-3, steps = 0, seenSide = false;
  const ev = o.event;
  while (t < tEnd - 1e-15) {
    if (++steps > maxSteps) return { t, y, steps, hit: false, failed: 'too many steps' };
    if (t + h > tEnd) h = tEnd - t;
    const err = solver.step(t, y, h, rtol, atol);
    if (!Number.isFinite(err)) return { t, y, steps, hit: false, failed: 'not a number' };
    if (err <= 1) {
      if (ev) {
        const v = solver.ynew[ev.idx] * ev.sign;
        if (v > 0) seenSide = true;
        if (seenSide && v <= 0) {
          // refine the crossing time within this step by Newton on the step length (one RK step from the old point)
          const yold = Float64Array.from(y), p0 = y[ev.idx] * ev.sign, p1 = v;
          let tau = h * p0 / (p0 - p1);
          for (let it = 0; it < 12; it++) {
            solver.step(t, yold, tau, rtol, atol);
            const g = solver.ynew[ev.idx] * ev.sign;
            const der = ev.idx === 1 ? solver.ynew[4] * ev.sign : (solver.k[6][ev.idx] * ev.sign);
            const d = g / der; tau -= d;
            if (Math.abs(d) < 1e-14 * Math.max(1, Math.abs(t))) break;
          }
          solver.step(t, yold, tau, rtol, atol);
          return { t: t + tau, y: Float64Array.from(solver.ynew), steps, hit: true };
        }
      }
      t += h; for (let i = 0; i < n; i++) y[i] = solver.ynew[i];
    }
    const fac = Math.min(5, Math.max(0.2, 0.9 * Math.pow(Math.max(err, 1e-10), -0.2)));
    h *= fac;
  }
  return { t, y, steps, hit: false };
}

// ---------- CR3BP equations of motion, with the state-transition matrix ----------
export function cr3bpDeriv(mu: number, withStm: boolean): Deriv {
  const a = 1 - mu;
  return (_t, s, d) => {
    const x = s[0], y = s[1], z = s[2], vx = s[3], vy = s[4], vz = s[5];
    const dx1 = x + mu, dx2 = x - 1 + mu, r1 = Math.sqrt(dx1 * dx1 + y * y + z * z), r2 = Math.sqrt(dx2 * dx2 + y * y + z * z);
    const r13 = r1 * r1 * r1, r23 = r2 * r2 * r2;
    d[0] = vx; d[1] = vy; d[2] = vz;
    d[3] = 2 * vy + x - a * dx1 / r13 - mu * dx2 / r23;
    d[4] = -2 * vx + y - a * y / r13 - mu * y / r23;
    d[5] = -a * z / r13 - mu * z / r23;
    if (!withStm) return;
    const r15 = r13 * r1 * r1, r25 = r23 * r2 * r2;
    const Uxx = 1 + a * (3 * dx1 * dx1 / r15 - 1 / r13) + mu * (3 * dx2 * dx2 / r25 - 1 / r23);
    const Uyy = 1 + a * (3 * y * y / r15 - 1 / r13) + mu * (3 * y * y / r25 - 1 / r23);
    const Uzz = a * (3 * z * z / r15 - 1 / r13) + mu * (3 * z * z / r25 - 1 / r23);
    const Uxy = 3 * y * (a * dx1 / r15 + mu * dx2 / r25), Uxz = 3 * z * (a * dx1 / r15 + mu * dx2 / r25), Uyz = 3 * y * z * (a / r15 + mu / r25);
    // Phi' = A Phi, with Phi stored row by row from index 6
    for (let c = 0; c < 6; c++) {
      for (let r = 0; r < 3; r++) d[6 + r * 6 + c] = s[6 + (r + 3) * 6 + c];
      const p0 = s[6 + c], p1 = s[12 + c], p2 = s[18 + c], q0 = s[24 + c], q1 = s[30 + c], q2 = s[36 + c];
      d[24 + c] = Uxx * p0 + Uxy * p1 + Uxz * p2 + 2 * q1;
      d[30 + c] = Uxy * p0 + Uyy * p1 + Uyz * p2 - 2 * q0;
      d[36 + c] = Uxz * p0 + Uyz * p1 + Uzz * p2;
    }
  };
}
const identity6 = () => { const s = new Float64Array(36); for (let i = 0; i < 6; i++) s[i * 7] = 1; return s; };
export function stateWithStm(s6: ArrayLike<number>) { const y = new Float64Array(42); for (let i = 0; i < 6; i++) y[i] = s6[i]; y.set(identity6(), 6); return y; }

/** Sample an orbit at n+1 equally spaced times from 0 to T. */
export function orbitPath(mu: number, s0: ArrayLike<number>, T: number, n = 400): { t: number[]; s: Float64Array[]; failed?: string } {
  const solver = new Dopri(cr3bpDeriv(mu, false), 6);
  let y = Float64Array.from(s0 as ArrayLike<number>), t = 0; const ts = [0], ss = [Float64Array.from(y)]; const dt = T / n;
  for (let i = 0; i < n; i++) {
    const r = propagate(solver, y, dt, { rtol: 1e-11, atol: 1e-12, maxSteps: 20000 });
    if (r.failed) return { t: ts, s: ss, failed: r.failed };
    y = r.y; t += dt; ts.push(t); ss.push(Float64Array.from(y));
  }
  return { t: ts, s: ss };
}

// ---------- periodic orbits by differential correction ----------
export interface HalfOrbit { tf: number; s: Float64Array; phi: Float64Array; acc: Float64Array }
const halfSolvers = new Map<number, Dopri>();
function solverFor(mu: number) { let s = halfSolvers.get(mu); if (!s) { s = new Dopri(cr3bpDeriv(mu, true), 42); if (halfSolvers.size > 8) halfSolvers.clear(); halfSolvers.set(mu, s); } return s; }

/** From (x0, 0, z0, 0, vy0, 0) to the next crossing of the x-z plane (half a period for a symmetric orbit). */
export function halfOrbit(mu: number, x0: number, z0: number, vy0: number): HalfOrbit | null {
  const sv = solverFor(mu), y0 = stateWithStm([x0, 0, z0, 0, vy0, 0]);
  const r = propagate(sv, y0, 60, { rtol: 1e-11, atol: 1e-11, event: { idx: 1, sign: vy0 >= 0 ? 1 : -1 }, h0: 1e-3 });
  if (!r.hit) return null;
  const d = new Float64Array(42); cr3bpDeriv(mu, true)(0, r.y, d);
  return { tf: r.t, s: r.y.slice(0, 6), phi: r.y.slice(6), acc: d.slice(0, 6) };
}
const J = (h: HalfOrbit, row: number, col: number) => h.phi[row * 6 + col] - (h.acc[row] / h.s[4]) * h.phi[6 + col];

export interface PO { x0: number; z0: number; vy0: number; T: number; C: number }
/** Planar Lyapunov orbit with start x0 on the x-axis: correct vy0 until vx = 0 at the next crossing. */
export function correctPlanar(mu: number, x0: number, vyGuess: number): (PO & { half: HalfOrbit }) | null {
  let vy = vyGuess;
  for (let it = 0; it < 14; it++) {
    const h = halfOrbit(mu, x0, 0, vy); if (!h) return null;
    const d = J(h, 3, 4); if (!Number.isFinite(d) || d === 0) return null;
    const dv = h.s[3] / d; vy -= dv;
    if (Math.abs(h.s[3]) < 1e-11 && Math.abs(dv) < 1e-9) { const hh = halfOrbit(mu, x0, 0, vy); if (!hh) return null; return { x0, z0: 0, vy0: vy, T: 2 * hh.tf, C: jacobi([x0, 0, 0, 0, vy, 0], mu), half: hh }; }
  }
  return null;
}
/** Halo orbit with start height z0 fixed: correct x0 and vy0 until vx = vz = 0 at the next crossing. */
export function correctHalo(mu: number, z0: number, xGuess: number, vyGuess: number): PO | null {
  let x = xGuess, vy = vyGuess;
  for (let it = 0; it < 14; it++) {
    const h = halfOrbit(mu, x, z0, vy); if (!h) return null;
    const F0 = h.s[3], F1 = h.s[5];
    const a = J(h, 3, 0), b = J(h, 3, 4), c = J(h, 5, 0), d = J(h, 5, 4), det = a * d - b * c;
    if (!Number.isFinite(det) || det === 0) return null;
    const dx = (d * F0 - b * F1) / det, dv = (-c * F0 + a * F1) / det; x -= dx; vy -= dv;
    if (Math.abs(F0) < 1e-11 && Math.abs(F1) < 1e-11 && Math.abs(dx) < 1e-9 && Math.abs(dv) < 1e-9) { const hh = halfOrbit(mu, x, z0, vy); if (!hh) return null; return { x0: x, z0, vy0: vy, T: 2 * hh.tf, C: jacobi([x, 0, z0, 0, vy, 0], mu) }; }
  }
  return null;
}

/** Monodromy matrix (6x6, row by row) of a periodic orbit. */
export function monodromy(mu: number, o: PO): Float64Array | null {
  const sv = solverFor(mu), r = propagate(sv, stateWithStm([o.x0, 0, o.z0, 0, o.vy0, 0]), o.T, { rtol: 1e-11, atol: 1e-11 });
  if (r.failed) return null; return r.y.slice(6);
}
/** Stability indices: the two non-trivial pairs of the monodromy matrix, as k = (lambda + 1/lambda)/2 (|k| <= 1: stable). */
export function stabilityIndices(M: Float64Array): { k: [number, number]; text: string } {
  // characteristic polynomial coefficients by Faddeev-LeVerrier
  const n = 6, c = new Array(n + 1).fill(0); c[0] = 1;
  let Mk = new Float64Array(36); // M_k
  const A = (i: number, j: number) => M[i * 6 + j];
  let prev = new Float64Array(36); // M_0 = 0
  for (let k = 1; k <= n; k++) {
    // M_k = A * M_{k-1} + c_{k-1} I
    const next = new Float64Array(36);
    for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) { let s = 0; for (let l = 0; l < 6; l++) s += A(i, l) * prev[l * 6 + j]; next[i * 6 + j] = s + (i === j ? c[k - 1] : 0); }
    let tr = 0; for (let i = 0; i < 6; i++) for (let l = 0; l < 6; l++) tr += A(i, l) * next[l * 6 + i];
    c[k] = -tr / k; prev = next; Mk = next;
  }
  // palindromic: s^3 + c1 s^2 + (c2 - 3) s + (c3 - 2 c1) = 0, with s = lambda + 1/lambda
  const p = [1, c[1], c[2] - 3, c[3] - 2 * c[1]];
  const roots = cubicRoots(p);
  roots.sort((a, b) => Math.abs(a[0] - 2) - Math.abs(b[0] - 2));
  const rest = roots.slice(1).map((r) => r[0] / 2).sort((a, b) => Math.abs(b) - Math.abs(a));
  void Mk;
  const k: [number, number] = [rest[0], rest[1]];
  const kmax = Math.max(Math.abs(k[0]), Math.abs(k[1]));
  return { k, text: kmax <= 1 + 1e-6 ? 'both indices within [-1, 1]: linearly stable' : `largest index ${kmax.toPrecision(4)} (above 1): unstable` };
}
function cubicRoots(p: number[]): [number, number][] {
  // Durand-Kerner on a monic cubic
  const [a, b, c, d] = p; const co = [b / a, c / a, d / a];
  let z: [number, number][] = [[1.4, 0.3], [-0.7, 1.2], [0.2, -1.1]];
  const mul = (u: [number, number], v: [number, number]): [number, number] => [u[0] * v[0] - u[1] * v[1], u[0] * v[1] + u[1] * v[0]];
  const div = (u: [number, number], v: [number, number]): [number, number] => { const q = v[0] * v[0] + v[1] * v[1]; return [(u[0] * v[0] + u[1] * v[1]) / q, (u[1] * v[0] - u[0] * v[1]) / q]; };
  for (let it = 0; it < 500; it++) {
    const nz: [number, number][] = z.map((zi, i) => {
      let f: [number, number] = [1, 0]; // z^3 + co0 z^2 + co1 z + co2
      f = mul(f, zi); f = [f[0] + co[0], f[1]]; f = mul(f, zi); f = [f[0] + co[1], f[1]]; f = mul(f, zi); f = [f[0] + co[2], f[1]];
      let den: [number, number] = [1, 0];
      z.forEach((zj, j) => { if (j !== i) den = mul(den, [zi[0] - zj[0], zi[1] - zj[1]]); });
      const q = div(f, den); return [zi[0] - q[0], zi[1] - q[1]] as [number, number];
    });
    z = nz;
  }
  return z;
}

export interface Member extends PO { index: number; amp: number; kv?: number; k?: [number, number]; stab?: string }
export type FamilyKind = 'lyapunov' | 'halo-n' | 'halo-s';

/** Linearised planar frequency and the guess for a Lyapunov orbit of x-amplitude A at collinear point xL. */
function lyapGuess(mu: number, xL: number, A: number) {
  const H = hessian(xL, 0, 0, mu), b = 4 - H.xx - H.yy, c = H.xx * H.yy, disc = b * b - 4 * c;
  // lambda^2 = (-b +- sqrt(disc)) / 2; the oscillation has lambda^2 = -omega^2 < 0
  const lam2m = (-b - Math.sqrt(disc)) / 2, lam2p = (-b + Math.sqrt(disc)) / 2;
  const omega2 = -Math.min(lam2m, lam2p);
  return { omega: Math.sqrt(omega2), vy: -(omega2 + H.xx) * A / 2 };
}

export interface FamilyOpts { point: 'L1' | 'L2' | 'L3'; kind: FamilyKind; maxMembers: number; shouldStop?: () => boolean }
export interface FamilyResult { members: Member[]; message: string; bifurcation?: { A: number; x0: number; vy0: number } }

export class FamilyBuilder {
  members: Member[] = []; message = ''; done = false; o: FamilyOpts;
  private mu: number; private xL: number; private gamma: number; private sign: number; private phase: 'lyap' | 'halo' = 'lyap';
  private hist: { p: number; v: number[] }[] = []; private A: number; private dA: number; private prevTrv: number | null = null; private prevL: { A: number; x0: number; vy0: number; trv: number } | null = null;
  private halo: { z: number; dz: number } | null = null; bif?: { A: number; x0: number; vy0: number };
  constructor(mu: number, o: FamilyOpts) {
    this.o = o; this.mu = mu; const pts = lagrangePoints(mu), L = pts[o.point === 'L1' ? 0 : o.point === 'L2' ? 1 : 2]; this.xL = L.x;
    this.gamma = o.point === 'L1' ? 1 - mu - L.x : o.point === 'L2' ? L.x - (1 - mu) : -mu - L.x;
    // amplitude measured away from the nearer big body's side: towards the secondary for L1 and L3, away from it for L2 (any sign works)
    this.sign = 1;
    this.A = 0.004 * this.gamma; this.dA = 0.02 * this.gamma;
    if (o.kind !== 'lyapunov' && o.point === 'L3') { this.message = 'Halo orbits are built here for L1 and L2 only.'; this.done = true; }
  }
  /** Do a bit of work; returns true when finished. */
  work(budget = 8): boolean {
    for (let b = 0; b < budget && !this.done; b++) {
      if (this.o.shouldStop?.()) { this.done = true; this.message = 'Stopped.'; break; }
      if (this.members.length >= this.o.maxMembers) { this.done = true; break; }
      if (this.phase === 'lyap') this.lyapStep(); else this.haloStep();
    }
    return this.done;
  }
  private lyapOrbit(A: number): (PO & { half: HalfOrbit }) | null {
    const x0 = this.xL + this.sign * A;
    let vy: number;
    const h = this.hist;
    if (h.length >= 2) { const [a, c] = [h[h.length - 2], h[h.length - 1]]; vy = c.v[0] + ((c.v[0] - a.v[0]) / (c.p - a.p)) * (A - c.p); }
    else if (h.length === 1) vy = h[0].v[0] * A / h[0].p;
    else vy = this.sign * lyapGuess(this.mu, this.xL, A).vy;
    return correctPlanar(this.mu, x0, vy);
  }
  private lyapStep() {
    const need = this.o.kind !== 'lyapunov';
    const o = this.lyapOrbit(this.A);
    if (!o || (this.hist.length >= 2 && Math.abs(o.vy0 - this.hist[this.hist.length - 1].v[0]) > 0.5 * Math.abs(o.vy0) + 0.2 * this.gamma)) {
      // halve the step; give up when it is tiny
      if (this.hist.length) { this.A -= this.dA; this.dA /= 2; this.A += this.dA; if (this.dA < 1e-4 * this.gamma) { this.done = true; this.message = this.members.length ? 'The family stops here: the orbits become too stretched to follow with these steps.' : 'No orbit found for this mass ratio.'; } }
      else { this.A /= 2; if (this.A < 1e-6) { this.done = true; this.message = 'No orbit found for this mass ratio.'; } }
      return;
    }
    const M = monodromy(this.mu, o), trv = M ? M[2 * 6 + 2] + M[5 * 6 + 5] : NaN;
    this.hist.push({ p: this.A, v: [o.vy0] }); if (this.hist.length > 3) this.hist.shift();
    if (!need) {
      const st = M ? stabilityIndices(M) : undefined;
      this.members.push({ ...strip(o), index: this.members.length, amp: this.sign * this.A, kv: trv / 2, k: st?.k, stab: st?.text });
      this.A += this.dA; if (this.A > 0.9) { this.done = true; this.message = 'Reached the largest amplitude computed.'; }
      return;
    }
    // looking for the halo bifurcation: the vertical trace of the monodromy matrix reaches 2
    if (this.prevL && Number.isFinite(trv) && (this.prevL.trv - 2) < 0 && (trv - 2) >= 0) {
      // refine by bisection in amplitude
      let lo = this.prevL.A, hi = this.A, ol = this.prevL, oh = { A: this.A, x0: o.x0, vy0: o.vy0, trv };
      for (let it = 0; it < 18; it++) {
        const mid = 0.5 * (lo + hi); this.hist = [{ p: ol.A, v: [ol.vy0] }, { p: oh.A, v: [oh.vy0] }];
        const om = this.lyapOrbit(mid); if (!om) break; const Mm = monodromy(this.mu, om); if (!Mm) break; const t = Mm[14] + Mm[35];
        if (t - 2 < 0) { lo = mid; ol = { A: mid, x0: om.x0, vy0: om.vy0, trv: t }; } else { hi = mid; oh = { A: mid, x0: om.x0, vy0: om.vy0, trv: t }; }
      }
      this.bif = { A: lo, x0: ol.x0, vy0: ol.vy0 };
      this.phase = 'halo'; this.hist = []; this.halo = { z: 0.0015 * Math.max(0.1, this.gamma) * (this.o.kind === 'halo-s' ? -1 : 1), dz: 0.004 * (this.o.kind === 'halo-s' ? -1 : 1) * Math.max(0.1, this.gamma) * 1.0 };
      return;
    }
    this.prevL = { A: this.A, x0: o.x0, vy0: o.vy0, trv };
    this.A += this.dA;
    if (this.A > 0.8 * (this.o.point === 'L3' ? 1 : 1)) { this.done = true; this.message = 'No halo orbits branch off this Lyapunov family for this mass ratio and point.'; }
  }
  private haloStep() {
    const hl = this.halo!, h = this.hist; let guess: [number, number];
    if (h.length >= 2) { const [a, c] = [h[h.length - 2], h[h.length - 1]]; const t = (hl.z - c.p) / (c.p - a.p); guess = [c.v[0] + (c.v[0] - a.v[0]) * t, c.v[1] + (c.v[1] - a.v[1]) * t]; }
    else if (h.length === 1) guess = [h[0].v[0], h[0].v[1]]; else guess = [this.bif!.x0, this.bif!.vy0];
    const o = correctHalo(this.mu, hl.z, guess[0], guess[1]);
    const jump = o && h.length ? Math.abs(o.x0 - h[h.length - 1].v[0]) > 0.35 * this.gamma * 4 : false;
    if (!o || jump) {
      if (this.members.length === 0 && Math.abs(hl.dz) > 1e-7) { hl.z /= 2; hl.dz /= 2; return; }
      if (Math.abs(hl.dz) > 2e-4 * this.gamma) { hl.z -= hl.dz; hl.dz /= 2; hl.z += hl.dz; return; }
      this.done = true; this.message = this.members.length ? `The family is followed up to height z = ${this.members[this.members.length - 1].z0.toFixed(4)}; beyond that it turns back in z and needs a different continuation.` : 'No halo orbit found.'; return;
    }
    this.hist.push({ p: hl.z, v: [o.x0, o.vy0] }); if (this.hist.length > 3) this.hist.shift();
    const M = monodromy(this.mu, o), st = M ? stabilityIndices(M) : undefined;
    this.members.push({ ...o, index: this.members.length, amp: o.z0, k: st?.k, stab: st?.text });
    hl.z += hl.dz;
    if (o.x0 !== o.x0) this.done = true;
  }
  result(): FamilyResult { if (!this.message && this.done) this.message = ''; return { members: this.members, message: this.message, bifurcation: this.bif }; }
}
function strip(o: PO & { half?: HalfOrbit }): PO { return { x0: o.x0, z0: o.z0, vy0: o.vy0, T: o.T, C: o.C }; }

// ---------- Kozai-Lidov (hierarchical triple, quadrupole order, test-particle limit) ----------
export interface Triple { ma: number; mb: number; mc: number; ain: number; aout: number; ein: number; eout: number; incl: number; omega: number }
/** Critical inclination: below it (and above 180 - it) there is no Kozai-Lidov cycle. */
export const kozaiCritical = Math.acos(Math.sqrt(3 / 5)) * 180 / Math.PI; // 39.2315 degrees
/** Maximum eccentricity for a circular start: e_max = sqrt(1 - 5/3 cos^2 i0). 0 when i0 is below the critical angle. */
export function kozaiEmaxCircular(incl: number) { const c = Math.cos(incl * Math.PI / 180), v = 1 - (5 / 3) * c * c; return v > 0 ? Math.sqrt(v) : 0; }
/** Kozai-Lidov timescale in years for masses in solar masses, a in au. t_K = (1/n_in) (Ma+Mb)/Mc (a_out/a_in)^3 (1-e_out^2)^(3/2). */
export function kozaiTimescaleYears(t: Triple) {
  const Min = t.ma + t.mb, Pin = Math.sqrt(t.ain ** 3 / Min), nin = 2 * Math.PI / Pin;
  return (1 / nin) * (Min / t.mc) * Math.pow(t.aout / t.ain, 3) * Math.pow(1 - t.eout * t.eout, 1.5);
}
export const periodYears = (a: number, M: number) => Math.sqrt(a ** 3 / M);
export interface KozaiSample { tau: number; e: number; i: number; w: number }
const cross = (a: number[], b: number[]) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export function kozaiInitial(e0: number, incl: number, omega: number): Float64Array {
  const i = incl * Math.PI / 180, w = omega * Math.PI / 180, j0 = Math.sqrt(1 - e0 * e0);
  const jh = [0, -Math.sin(i), Math.cos(i)], nh = [1, 0, 0], qh = cross(jh, nh);
  const y = new Float64Array(6);
  for (let k = 0; k < 3; k++) { y[k] = j0 * jh[k]; y[3 + k] = e0 * (Math.cos(w) * nh[k] + Math.sin(w) * qh[k]); }
  return y;
}
const kozaiDeriv: Deriv = (_t, y, d) => {
  const jx = y[0], jy = y[1], jz = y[2], ex = y[3], ey = y[4], ez = y[5];
  // outer orbit normal n = z. a x n = (ay, -ax, 0)
  const jxn = [jy, -jx, 0], exn = [ey, -ex, 0], jxe = cross([jx, jy, jz], [ex, ey, ez]);
  for (let k = 0; k < 3; k++) {
    d[k] = 0.75 * (jz * jxn[k] - 5 * ez * exn[k]);
    d[3 + k] = 0.75 * (jz * exn[k] + 2 * jxe[k] - 5 * ez * jxn[k]);
  }
};
export function kozaiElements(y: ArrayLike<number>): { e: number; i: number; w: number } {
  const j = Math.hypot(y[0], y[1], y[2]), e = Math.hypot(y[3], y[4], y[5]), i = Math.acos(Math.max(-1, Math.min(1, y[2] / j))) * 180 / Math.PI;
  // node direction = z x j
  const nx = -y[1], ny = y[0], nn = Math.hypot(nx, ny);
  let w = 0;
  if (nn > 1e-12 && e > 1e-12) {
    const nh = [nx / nn, ny / nn, 0], jh = [y[0] / j, y[1] / j, y[2] / j], qh = cross(jh, nh);
    w = Math.atan2(y[3] * qh[0] + y[4] * qh[1] + y[5] * qh[2], y[3] * nh[0] + y[4] * nh[1]) * 180 / Math.PI;
  }
  return { e, i, w };
}
/** Integrate the secular equations over tauEnd (units of t_K) and sample n+1 points. */
export function kozaiSecular(e0: number, incl: number, omega: number, tauEnd: number, n = 600): KozaiSample[] {
  const sv = new Dopri(kozaiDeriv, 6); let y = kozaiInitial(e0, incl, omega); const out: KozaiSample[] = []; const dt = tauEnd / n;
  for (let k = 0; k <= n; k++) {
    const el = kozaiElements(y); out.push({ tau: k * dt, ...el });
    if (k < n) { const r = propagate(sv, y, dt, { rtol: 1e-10, atol: 1e-12, h0: 1e-3 }); y = r.y; }
  }
  return out;
}
/** Time (in t_K) and value of the first maximum of e, found on a sampled run; also the end of the first full cycle if seen. */
export function kozaiPeaks(s: KozaiSample[]) {
  const peaks: { tau: number; e: number }[] = [];
  for (let k = 1; k < s.length - 1; k++) if (s[k].e > s[k - 1].e && s[k].e >= s[k + 1].e) peaks.push({ tau: s[k].tau, e: s[k].e });
  const max = s.reduce((m, p) => Math.max(m, p.e), 0), min = s.reduce((m, p) => Math.min(m, p.e), 2);
  return { peaks, max, min };
}

// ---------- direct three-body check (hierarchical triple, G = 1, masses in solar masses, a in au, time in 1/(2 pi) years) ----------
const gnbody: Deriv = (() => {
  return (_t, y, d) => {
    // y: 3 positions (0..8), 3 velocities (9..17); masses in the closure below are set through `masses`
    void y; void d;
  };
})();
void gnbody;
export class DirectTriple {
  tr: Triple; solver: Dopri; y: Float64Array; t = 0; private m: number[]; tK: number; steps = 0; h = 1e-3; samples: { tau: number; e: number; i: number }[] = []; private nextSample = 0; private dtSample: number; private tEnd: number; ended = false; emax = 0;
  constructor(tr: Triple, tauEnd: number, nSamples = 300) {
    this.tr = tr;
    const m = [tr.ma, tr.mb, tr.mc]; this.m = m;
    const f: Deriv = (_t, y, d) => {
      for (let i = 0; i < 9; i++) d[i] = y[9 + i];
      for (let i = 0; i < 3; i++) { let ax = 0, ay = 0, az = 0; for (let k = 0; k < 3; k++) if (k !== i) { const dx = y[3 * k] - y[3 * i], dy = y[3 * k + 1] - y[3 * i + 1], dz = y[3 * k + 2] - y[3 * i + 2], r2 = dx * dx + dy * dy + dz * dz, r3 = r2 * Math.sqrt(r2); ax += m[k] * dx / r3; ay += m[k] * dy / r3; az += m[k] * dz / r3; } d[9 + 3 * i] = ax; d[10 + 3 * i] = ay; d[11 + 3 * i] = az; }
    };
    this.solver = new Dopri(f, 18);
    const Min = tr.ma + tr.mb, i = tr.incl * Math.PI / 180, w = tr.omega * Math.PI / 180;
    // inner orbit: start at the node (true anomaly such that the argument of latitude equals omega) with pericentre direction as set
    const a = tr.ain, e = tr.ein, nu = 0, r = a * (1 - e * e) / (1 + e * Math.cos(nu)), vp = Math.sqrt(Min / (a * (1 - e * e)));
    // perifocal -> inertial: node along x, normal tilted by i about x, argument of pericentre w
    const P = [Math.cos(w), Math.sin(w) * Math.cos(i), Math.sin(w) * Math.sin(i)], Q = [-Math.sin(w), Math.cos(w) * Math.cos(i), Math.cos(w) * Math.sin(i)];
    const rel = [r * Math.cos(nu), r * Math.sin(nu)], vel = [-vp * Math.sin(nu), vp * (e + Math.cos(nu))];
    const rv = [0, 1, 2].map((k) => rel[0] * P[k] + rel[1] * Q[k]), vv = [0, 1, 2].map((k) => vel[0] * P[k] + vel[1] * Q[k]);
    const mtot = Min + tr.mc, ao = tr.aout, eo = tr.eout, ro = ao * (1 - eo), vo = Math.sqrt(mtot * (1 + eo) / (ao * (1 - eo)));
    // bodies: a (origin), b = a + rel, c at outer pericentre in the x-y plane relative to the inner centre of mass
    const pos = [[0, 0, 0], rv, [ro, 0, 0]], vel3 = [[0, 0, 0], vv, [0, vo, 0]];
    // move to centre of mass of the whole system
    const M = m[0] + m[1] + m[2]; const cm = [0, 1, 2].map((k) => (m[0] * pos[0][k] + m[1] * pos[1][k] + m[2] * pos[2][k]) / M), cv = [0, 1, 2].map((k) => (m[0] * vel3[0][k] + m[1] * vel3[1][k] + m[2] * vel3[2][k]) / M);
    this.y = new Float64Array(18);
    // inner binary's centre of mass is where c's orbit is measured from: shift c by the inner centre-of-mass offset
    const icm = [0, 1, 2].map((k) => (m[0] * pos[0][k] + m[1] * pos[1][k]) / Min), icv = [0, 1, 2].map((k) => (m[0] * vel3[0][k] + m[1] * vel3[1][k]) / Min);
    for (let k = 0; k < 3; k++) { pos[2][k] += icm[k]; vel3[2][k] += icv[k]; }
    for (let b = 0; b < 3; b++) for (let k = 0; k < 3; k++) { this.y[3 * b + k] = pos[b][k] - cm[k]; this.y[9 + 3 * b + k] = vel3[b][k] - cv[k]; }
    // fix the centre of mass after the shift
    const cm2 = [0, 1, 2].map((k) => (m[0] * this.y[k] + m[1] * this.y[3 + k] + m[2] * this.y[6 + k]) / M), cv2 = [0, 1, 2].map((k) => (m[0] * this.y[9 + k] + m[1] * this.y[12 + k] + m[2] * this.y[15 + k]) / M);
    for (let b = 0; b < 3; b++) for (let k = 0; k < 3; k++) { this.y[3 * b + k] -= cm2[k]; this.y[9 + 3 * b + k] -= cv2[k]; }
    void cm; void cv; void icm; void icv;
    this.tK = kozaiTimescaleYears(tr) * 2 * Math.PI; // in code time units (1/(2 pi) yr)
    this.tEnd = tauEnd * this.tK; this.dtSample = this.tEnd / nSamples; this.h = 1e-3 * Math.min(1, Math.sqrt(tr.ain ** 3 / Min));
    this.record();
  }
  /** Inner elements from the inner binary's relative motion (osculating, so they ripple at the inner period). */
  private record() {
    const y = this.y, m = this.m, mu = m[0] + m[1];
    const r = [y[3] - y[0], y[4] - y[1], y[5] - y[2]], v = [y[12] - y[9], y[13] - y[10], y[14] - y[11]], h = cross(r, v), rr = Math.hypot(r[0], r[1], r[2]);
    const vxh = cross(v, h), ev = [vxh[0] / mu - r[0] / rr, vxh[1] / mu - r[1] / rr, vxh[2] / mu - r[2] / rr];
    const e = Math.hypot(ev[0], ev[1], ev[2]), hn = Math.hypot(h[0], h[1], h[2]);
    // inclination to the outer orbit: use the inner-binary / perturber relative orbit normal
    const R = [y[6] - (m[0] * y[0] + m[1] * y[3]) / mu, y[7] - (m[0] * y[1] + m[1] * y[4]) / mu, y[8] - (m[0] * y[2] + m[1] * y[5]) / mu];
    const Vc = [y[15] - (m[0] * y[9] + m[1] * y[12]) / mu, y[16] - (m[0] * y[10] + m[1] * y[13]) / mu, y[17] - (m[0] * y[11] + m[1] * y[14]) / mu];
    const ho = cross(R, Vc), hon = Math.hypot(ho[0], ho[1], ho[2]);
    const ci = (h[0] * ho[0] + h[1] * ho[1] + h[2] * ho[2]) / (hn * hon);
    this.samples.push({ tau: this.t / this.tK, e, i: Math.acos(Math.max(-1, Math.min(1, ci))) * 180 / Math.PI });
    this.emax = Math.max(this.emax, e);
  }
  /** Advance by up to maxSteps accepted steps. Returns true when finished. */
  advance(maxSteps = 4000): boolean {
    let n = 0;
    while (!this.ended && n < maxSteps) {
      const target = Math.min(this.tEnd, this.nextSample + this.dtSample);
      if (this.t + this.h > target) { this.h = target - this.t; }
      const err = this.solver.step(this.t, this.y, this.h, 1e-10, 1e-12);
      if (!Number.isFinite(err)) { this.ended = true; break; }
      if (err <= 1) { this.t += this.h; for (let i = 0; i < 18; i++) this.y[i] = this.solver.ynew[i]; n++; this.steps++; if (this.t >= target - 1e-12) { this.nextSample = target; this.record(); if (this.t >= this.tEnd - 1e-9) this.ended = true; } }
      const fac = Math.min(5, Math.max(0.2, 0.9 * Math.pow(Math.max(err, 1e-10), -0.2)));
      this.h *= fac;
    }
    return this.ended;
  }
}

/** Mardling-Aarseth (2001) stability limit: smallest a_out / a_in for a stable hierarchical triple (i in degrees). */
export function mardlingAarseth(t: Triple) {
  const q = t.mc / (t.ma + t.mb);
  return 2.8 * Math.pow(1 + q, 0.4) * Math.pow(1 + t.eout, 0.4) * Math.pow(1 - t.eout, -1.2) * (1 - 0.3 * t.incl / 180);
}
