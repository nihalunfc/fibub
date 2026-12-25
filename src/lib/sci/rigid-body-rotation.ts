// Pure maths for the Spinning bodies tool: Euler's equations for a torque-free rigid body, with the orientation
// followed as a quaternion. Principal moments I = [I1, I2, I3]; omega is the angular velocity in body axes. No DOM.
export type V3 = [number, number, number];
export type Q4 = [number, number, number, number];

/** Euler's equations: I1 w1' = (I2 - I3) w2 w3, and cyclic. */
export function eulerRates(I: V3, w: V3): V3 {
  return [(I[1] - I[2]) * w[1] * w[2] / I[0], (I[2] - I[0]) * w[2] * w[0] / I[1], (I[0] - I[1]) * w[0] * w[1] / I[2]];
}
export const energy = (I: V3, w: V3) => 0.5 * (I[0] * w[0] * w[0] + I[1] * w[1] * w[1] + I[2] * w[2] * w[2]);
export const angMomBody = (I: V3, w: V3): V3 => [I[0] * w[0], I[1] * w[1], I[2] * w[2]];
export const angMomMag = (I: V3, w: V3) => { const L = angMomBody(I, w); return Math.hypot(L[0], L[1], L[2]); };

const qmulW = (q: Q4, w: V3): Q4 => [
  0.5 * (-q[1] * w[0] - q[2] * w[1] - q[3] * w[2]),
  0.5 * (q[0] * w[0] + q[2] * w[2] - q[3] * w[1]),
  0.5 * (q[0] * w[1] - q[1] * w[2] + q[3] * w[0]),
  0.5 * (q[0] * w[2] + q[1] * w[1] - q[2] * w[0])];
type S = { w: V3; q: Q4 };
const rates = (I: V3, s: S): S => ({ w: eulerRates(I, s.w), q: qmulW(s.q, s.w) });
const axpy = (s: S, k: S, h: number): S => ({ w: [s.w[0] + h * k.w[0], s.w[1] + h * k.w[1], s.w[2] + h * k.w[2]], q: [s.q[0] + h * k.q[0], s.q[1] + h * k.q[1], s.q[2] + h * k.q[2], s.q[3] + h * k.q[3]] });

/** One classical Runge-Kutta step of size h for the angular velocity and the orientation quaternion (renormalised). */
export function rk4(I: V3, s: S, h: number): S {
  const k1 = rates(I, s), k2 = rates(I, axpy(s, k1, h / 2)), k3 = rates(I, axpy(s, k2, h / 2)), k4 = rates(I, axpy(s, k3, h));
  const w: V3 = [0, 0, 0]; const q: Q4 = [0, 0, 0, 0];
  for (let i = 0; i < 3; i++) w[i] = s.w[i] + h / 6 * (k1.w[i] + 2 * k2.w[i] + 2 * k3.w[i] + k4.w[i]);
  for (let i = 0; i < 4; i++) q[i] = s.q[i] + h / 6 * (k1.q[i] + 2 * k2.q[i] + 2 * k3.q[i] + k4.q[i]);
  const n = Math.hypot(q[0], q[1], q[2], q[3]); for (let i = 0; i < 4; i++) q[i] /= n;
  return { w, q };
}
/** Rotate a body-frame vector into the fixed (inertial) frame with quaternion q (body to world). */
export function toWorld(q: Q4, v: V3): V3 {
  const [a, b, c, d] = q;
  return [(1 - 2 * (c * c + d * d)) * v[0] + 2 * (b * c - a * d) * v[1] + 2 * (b * d + a * c) * v[2],
    2 * (b * c + a * d) * v[0] + (1 - 2 * (b * b + d * d)) * v[1] + 2 * (c * d - a * b) * v[2],
    2 * (b * d - a * c) * v[0] + 2 * (c * d + a * b) * v[1] + (1 - 2 * (b * b + c * c)) * v[2]];
}

/** A rigid body being followed in time. */
export class Body {
  I: V3; w: V3; q: Q4 = [1, 0, 0, 0]; t = 0; E0: number; L0: number; Lw0: V3;
  constructor(I: V3, w: V3, q: Q4 = [1, 0, 0, 0]) {
    this.I = I; this.w = [...w] as V3; this.q = [...q] as Q4; this.E0 = energy(I, w); this.L0 = angMomMag(I, w);
    this.Lw0 = toWorld(this.q, angMomBody(I, w));
  }
  step(h: number) { const s = rk4(this.I, { w: this.w, q: this.q }, h); this.w = s.w; this.q = s.q; this.t += h; }
  advance(T: number, h = 0.002) { const n = Math.max(1, Math.ceil(T / h)), hh = T / n; for (let i = 0; i < n; i++) this.step(hh); }
  get E() { return energy(this.I, this.w); }
  get L() { return angMomMag(this.I, this.w); }
  /** angular momentum in the fixed frame; it should never change */
  get Lworld(): V3 { return toWorld(this.q, angMomBody(this.I, this.w)); }
  get energyDrift() { return Math.abs(this.E - this.E0) / this.E0; }
  get momentumDrift() { return Math.abs(this.L - this.L0) / this.L0; }
  get worldDrift() { const a = this.Lworld, b = this.Lw0; return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) / this.L0; }
}

/** Which kind of motion a spin about (nearly) one axis is: 'stable' for the smallest and largest moment, 'unstable' for the middle one. */
export function axisStability(I: V3, axis: 0 | 1 | 2): 'stable' | 'unstable' | 'symmetric' {
  const s = [...I].sort((a, b) => a - b); const eq = (a: number, b: number) => Math.abs(a - b) < 1e-9 * Math.max(a, b);
  if (eq(s[0], s[1]) || eq(s[1], s[2])) return 'symmetric';
  const m = I[axis]; return m === s[1] ? 'unstable' : 'stable';
}
/** Rate (per unit time) at which a small wobble grows when spinning at rate w about the middle axis: w sqrt((I2 - I1)(I3 - I2) / (I1 I3)); axes in order of size. */
export function growthRate(I: V3, spin: number): number {
  const s = [...I].sort((a, b) => a - b); return Math.abs(spin) * Math.sqrt(Math.max(0, (s[1] - s[0]) * (s[2] - s[1]) / (s[0] * s[2])));
}
/** Angular frequency of the small wobble about the largest or smallest axis at spin w: w sqrt((Ia - Ib)(Ia - Ic) / (Ib Ic)), a = the spin axis. */
export function wobbleFrequency(I: V3, axis: 0 | 1 | 2, spin: number): number {
  const a = I[axis], o = [0, 1, 2].filter((i) => i !== axis).map((i) => I[i]);
  return Math.abs(spin) * Math.sqrt(Math.max(0, (a - o[0]) * (a - o[1]) / (o[0] * o[1])));
}
/** Symmetric top (I1 = I2 = Ip, I3 = Ia): the angular velocity circles the symmetry axis (as seen from the body) at (Ia - Ip) / Ip times the spin w3. */
export const precessionRate = (Ip: number, Ia: number, spin: number) => (Ia - Ip) / Ip * spin;

/** Polhode: the path of the unit angular-momentum direction l = L / |L| in the body frame, l' = l x omega; returns points, one lap or until time T. */
export function polhode(I: V3, l0: V3, T: number, n = 240): V3[] {
  let l = l0; const out: V3[] = [l]; const h = T / n;
  const f = (v: V3): V3 => { const w: V3 = [v[0] / I[0], v[1] / I[1], v[2] / I[2]]; return [v[1] * w[2] - v[2] * w[1], v[2] * w[0] - v[0] * w[2], v[0] * w[1] - v[1] * w[0]]; };
  for (let i = 0; i < n; i++) {
    const k1 = f(l), k2 = f(add(l, k1, h / 2)), k3 = f(add(l, k2, h / 2)), k4 = f(add(l, k3, h));
    l = [l[0] + h / 6 * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]), l[1] + h / 6 * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]), l[2] + h / 6 * (k1[2] + 2 * k2[2] + 2 * k3[2] + k4[2])];
    const m = Math.hypot(l[0], l[1], l[2]); l = [l[0] / m, l[1] / m, l[2] / m]; out.push(l);
  }
  return out;
}
const add = (a: V3, b: V3, h: number): V3 => [a[0] + h * b[0], a[1] + h * b[1], a[2] + h * b[2]];
/** Energy of the unit angular-momentum direction l: E = (1/2) sum l_i^2 / I_i (for |L| = 1). The separatrix has E = 1 / (2 I2). */
export const polhodeEnergy = (I: V3, l: V3) => 0.5 * (l[0] * l[0] / I[0] + l[1] * l[1] / I[1] + l[2] * l[2] / I[2]);
/** Number of times a series changes sign (used to count the flips of the middle-axis spin). */
export function signChanges(a: ArrayLike<number>, eps = 0): number { let n = 0, last = 0; for (let i = 0; i < a.length; i++) { const s = a[i] > eps ? 1 : a[i] < -eps ? -1 : 0; if (s !== 0) { if (last !== 0 && s !== last) n++; last = s; } } return n; }
/** Moments of a uniform solid box of mass m and edges a, b, c (x, y, z): I = m (b^2 + c^2) / 12 etc. */
export const boxMoments = (m: number, a: number, b: number, c: number): V3 => [m * (b * b + c * c) / 12, m * (a * a + c * c) / 12, m * (a * a + b * b) / 12];
