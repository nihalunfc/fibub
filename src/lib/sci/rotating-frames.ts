// Pure maths for the Rotating frames tool: a turntable seen from the fixed room and from the turntable, the Foucault pendulum,
// inertial circles and the sense of a cyclone. Angles in radians unless a name says Deg. No DOM.
export const SIDEREAL_DAY = 86164.0905;        // s
export const OMEGA_EARTH = 2 * Math.PI / SIDEREAL_DAY; // rad/s, 7.2921159e-5: one turn per sidereal day
export const SIDEREAL_HOURS = SIDEREAL_DAY / 3600;
export const G0 = 9.80665;
const rad = (d: number) => d * Math.PI / 180;

export type V2 = [number, number];
/** Rotate a point by angle a (counter-clockwise). */
export const rot = (p: V2, a: number): V2 => [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a)];

// ---------- turntable ----------
/** A ball launched from a thrower standing on the turntable. The turntable turns counter-clockwise at omega (rad/s). */
export type Throw = { omega: number; R: number; speed: number; aimDeg: number };
/** Position and velocity of the launch in the fixed (inertial) frame. The thrower stands at (R, 0) and aims at the far edge (aimDeg = 0 is straight at the centre). */
export function launch(th: Throw): { r0: V2; vRot: V2; vIn: V2 } {
  const a = Math.PI + rad(th.aimDeg);
  const vRot: V2 = [th.speed * Math.cos(a), th.speed * Math.sin(a)];
  // velocity in the fixed frame = velocity seen on the turntable + omega x r
  const vIn: V2 = [vRot[0] - th.omega * 0, vRot[1] + th.omega * th.R];
  return { r0: [th.R, 0], vRot, vIn };
}
/** The ball in the fixed frame: no forces, so a straight line at constant speed. */
export const ballFixed = (th: Throw, t: number): V2 => { const l = launch(th); return [l.r0[0] + l.vIn[0] * t, l.r0[1] + l.vIn[1] * t]; };
/** The same ball as seen from the turntable: the fixed position turned back by omega t. */
export const ballTurntable = (th: Throw, t: number): V2 => rot(ballFixed(th, t), -th.omega * t);
/** Time at which the ball leaves the disc of radius R (it rolls off the edge). */
export function timeOffEdge(th: Throw): number {
  const l = launch(th), [x, y] = l.r0, [vx, vy] = l.vIn; const A = vx * vx + vy * vy;
  if (A === 0) return Infinity; const B = 2 * (x * vx + y * vy), C = x * x + y * y - th.R * th.R; // C = 0 at launch
  return Math.max(0, -B / A) + 0 * C; // the line meets the circle again at t = -B / A
}
/** Fictitious accelerations seen on a turntable turning at omega: Coriolis = -2 omega x v', centrifugal = omega^2 r'. */
export function fictitious(omega: number, r: V2, v: V2): { coriolis: V2; centrifugal: V2 } {
  return { coriolis: [2 * omega * v[1], -2 * omega * v[0]], centrifugal: [omega * omega * r[0], omega * omega * r[1]] };
}
/** Acceleration of the ball as seen from the turntable (it is the sum of the two fictitious accelerations). */
export function turntableAcceleration(th: Throw, t: number): V2 {
  const h = 1e-4; // central differences of the position seen from the turntable
  const p0 = ballTurntable(th, t - h), p1 = ballTurntable(th, t), p2 = ballTurntable(th, t + h);
  return [(p0[0] - 2 * p1[0] + p2[0]) / (h * h), (p0[1] - 2 * p1[1] + p2[1]) / (h * h)];
}
/** Sideways drift (towards the right of the motion for a counter-clockwise turntable) after a short time t: about omega v t^2. */
export const shortDeflection = (omega: number, v: number, t: number) => omega * v * t * t;

// ---------- Foucault pendulum ----------
/** Turning rate of the swing plane in degrees per sidereal day: 360 sin(latitude). Negative = anticlockwise seen from above (southern hemisphere). */
export const foucaultDegPerDay = (latDeg: number) => 360 * Math.sin(rad(latDeg));
export const foucaultDegPerHour = (latDeg: number) => foucaultDegPerDay(latDeg) / SIDEREAL_HOURS;
/** Hours for the plane to turn once round: one sidereal day / |sin(latitude)|; Infinity at the equator. */
export function foucaultPeriodHours(latDeg: number): number { const s = Math.abs(Math.sin(rad(latDeg))); return s < 1e-12 ? Infinity : SIDEREAL_HOURS / s; }
/** Swing period of a simple pendulum of length L (small swings). */
export const swingPeriod = (L: number, g = G0) => 2 * Math.PI * Math.sqrt(L / g);
/** Rate (rad/s) at which the swing plane turns, with the Earth made `k` times faster for display. Positive = clockwise from above. */
export const planeRate = (latDeg: number, k = 1) => -OMEGA_EARTH * k * Math.sin(rad(latDeg));
/** Position of the bob (seen from above, on the floor) at time t: a straight swing of amplitude A in the fixed frame, turned back by the floor's turning. */
export function bobOnFloor(A: number, swingT: number, latDeg: number, k: number, t: number, psi0 = 0): V2 {
  const w0 = 2 * Math.PI / swingT, s = A * Math.cos(w0 * t);
  return rot([s * Math.cos(psi0), s * Math.sin(psi0)], planeRate(latDeg, k) * t);
}
/** The same motion by integrating the equations on the floor: r'' = -w0^2 r - 2 Omega x r' - Omega x (Omega x r), Omega = (Earth rate k) sin(lat). Returns the state after time T. */
export function foucaultODE(A: number, swingT: number, latDeg: number, k: number, T: number, dt = swingT / 400): { x: number; y: number; vx: number; vy: number } {
  const w0 = 2 * Math.PI / swingT, Om = OMEGA_EARTH * k * Math.sin(rad(latDeg));
  const f = (s: number[]) => [s[2], s[3], -w0 * w0 * s[0] + 2 * Om * s[3] + Om * Om * s[0], -w0 * w0 * s[1] - 2 * Om * s[2] + Om * Om * s[1]];
  let s = [A, 0, 0, 0 + 0 * Om]; const n = Math.max(1, Math.round(T / dt)), h = T / n;
  // start at rest on the floor: the fixed-frame velocity is then Omega x r, which turns out to be a tiny correction; we start at rest
  for (let i = 0; i < n; i++) {
    const k1 = f(s), k2 = f(s.map((v, j) => v + h / 2 * k1[j])), k3 = f(s.map((v, j) => v + h / 2 * k2[j])), k4 = f(s.map((v, j) => v + h * k3[j]));
    s = s.map((v, j) => v + h / 6 * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j]));
  }
  return { x: s[0], y: s[1], vx: s[2], vy: s[3] };
}

// ---------- inertial circles ----------
/** Coriolis parameter f = 2 Omega sin(latitude), per second. */
export const coriolisParam = (latDeg: number) => 2 * OMEGA_EARTH * Math.sin(rad(latDeg));
/** Radius of an inertial circle (m) for speed v (m/s): v / |f|. Infinity at the equator. */
export function inertialRadius(v: number, latDeg: number): number { const f = Math.abs(coriolisParam(latDeg)); return f < 1e-12 ? Infinity : v / f; }
/** Period of an inertial circle in hours: 2 pi / |f|, which is half the pendulum day. */
export function inertialPeriodHours(latDeg: number): number { const f = Math.abs(coriolisParam(latDeg)); return f < 1e-12 ? Infinity : 2 * Math.PI / f / 3600; }
/** Path of a water parcel set moving at speed v, heading east at t = 0, over time T (hours); metres east and north. Clockwise in the north, anticlockwise in the south. */
export function inertialCircle(v: number, latDeg: number, hours: number, n = 200): V2[] {
  const f = coriolisParam(latDeg); const out: V2[] = [];
  for (let i = 0; i <= n; i++) { const t = hours * 3600 * i / n; if (Math.abs(f) < 1e-12) out.push([v * t, 0]); else out.push([v / f * Math.sin(f * t), -(v / f) * (1 - Math.cos(f * t))]); }
  return out;
}

// ---------- cyclones ----------
/** Parcels of air pulled towards a low by a steady pressure force P (m/s^2) with Coriolis parameter f and a little drag kappa (1/s).
 *  Returns the paths (km east, km north) and the final spin direction: +1 anticlockwise, -1 clockwise, 0 none. */
export function cycloneParcels(latDeg: number, opts: { r0km?: number; P?: number; kappa?: number; hours?: number; n?: number; parcels?: number } = {}): { paths: V2[][]; spin: number } {
  const r0 = (opts.r0km ?? 600) * 1000, P = opts.P ?? 2e-3, kappa = opts.kappa ?? 2e-5, T = (opts.hours ?? 36) * 3600, np = opts.parcels ?? 8, n = opts.n ?? 180;
  const f = coriolisParam(latDeg), dt = 30, steps = Math.round(T / dt), every = Math.max(1, Math.round(steps / n));
  const paths: V2[][] = []; let Lsum = 0;
  for (let p = 0; p < np; p++) {
    const a = 2 * Math.PI * p / np; let x = r0 * Math.cos(a), y = r0 * Math.sin(a), vx = 0, vy = 0; const path: V2[] = [[x / 1000, y / 1000]];
    const acc = (x: number, y: number, vx: number, vy: number): V2 => { const r = Math.hypot(x, y) || 1; return [-P * x / r + f * vy - kappa * vx, -P * y / r - f * vx - kappa * vy]; };
    for (let i = 1; i <= steps; i++) {
      const k1 = acc(x, y, vx, vy), k2 = acc(x + dt / 2 * vx, y + dt / 2 * vy, vx + dt / 2 * k1[0], vy + dt / 2 * k1[1]), k3 = acc(x + dt / 2 * (vx + dt / 2 * k1[0]), y + dt / 2 * (vy + dt / 2 * k1[1]), vx + dt / 2 * k2[0], vy + dt / 2 * k2[1]), k4 = acc(x + dt * (vx + dt / 2 * k2[0]), y + dt * (vy + dt / 2 * k2[1]), vx + dt * k3[0], vy + dt * k3[1]);
      x += dt * vx + dt * dt / 6 * (k1[0] + k2[0] + k3[0]); y += dt * vy + dt * dt / 6 * (k1[1] + k2[1] + k3[1]);
      vx += dt / 6 * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]); vy += dt / 6 * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]);
      if (i % every === 0) path.push([x / 1000, y / 1000]);
    }
    Lsum += x * vy - y * vx; paths.push(path);
  }
  const mean = Lsum / np, scale = r0 * 1; // angular momentum of a parcel at rest would be 0; straight-through motion averages near 0
  const spin = Math.abs(mean) < 1e-3 * scale * 1 ? 0 : Math.sign(mean);
  return { paths, spin };
}
