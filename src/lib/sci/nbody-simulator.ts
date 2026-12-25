// Gravitational N-body integration in plain TypeScript (no DOM): leapfrog (kick-drift-kick), a 4th-order symplectic
// composition (Yoshida 1990) and adaptive Dormand-Prince RK45, with softening, merging collisions, a centre-of-mass
// frame, conserved quantities, osculating orbital elements and a log of close encounters.

export const G_SI = 6.6743e-11;
export const G_AU = 4 * Math.PI * Math.PI; // AU, solar mass, year
export type Units = 'si' | 'au' | 'nbody';
export const UNITS: Record<Units, { G: number; length: string; mass: string; time: string; name: string }> = {
  si: { G: G_SI, length: 'm', mass: 'kg', time: 's', name: 'SI (m, kg, s)' },
  au: { G: G_AU, length: 'AU', mass: 'M☉', time: 'yr', name: 'AU, solar masses, years (G = 4π²)' },
  nbody: { G: 1, length: 'L', mass: 'M', time: 'T', name: 'N-body units (G = 1)' },
};

export type Body = { name: string; m: number; x: number[]; v: number[]; ref?: number };
export type Integrator = 'leapfrog' | 'yoshida4' | 'rk45';
export type Spec = {
  G: number; bodies: Body[]; integrator: Integrator;
  /** Fixed step (leapfrog, Yoshida). */ dt: number;
  /** Relative tolerance (RK45). */ tol: number;
  tEnd: number; softening: number; merge: boolean; mergeRadius: number; com: boolean;
  frames: number; encounter: number; maxSteps?: number;
};
export type Merge = { t: number; a: string; b: string; into: string; dE: number };
export type Encounter = { t: number; a: string; b: string; d: number };
export type Result = {
  names: string[]; masses: number[]; t: number[]; /** frames[k][3i+c] */ pos: Float64Array[]; vel: Float64Array[]; alive: Uint8Array[];
  energy: number[]; ang: number[]; angVec: number[][]; energyErr: number[]; angErr: number[];
  elements: { body: number; ref: number; a: number[]; e: number[]; inc: number[] }[];
  merges: Merge[]; encounters: Encounter[]; steps: number; forceEvals: number; finished: boolean; tReached: number; stepMin: number; stepMax: number;
  E0: number; L0: number;
};

// ---------- vector helpers ----------
const cross = (a: number[], b: number[]) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot3 = (a: number[], b: number[]) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const len3 = (a: number[]) => Math.hypot(a[0], a[1], a[2]);

/** Osculating elements of a body about a reference body: semi-major axis, eccentricity and inclination (radians). */
export function elementsFromState(mu: number, r: number[], v: number[]) {
  const rr = len3(r), v2 = dot3(v, v), h = cross(r, v), hh = len3(h);
  const eps = v2 / 2 - mu / rr, a = Math.abs(eps) < 1e-300 ? Infinity : -mu / (2 * eps);
  const rv = dot3(r, v), ev = [0, 1, 2].map((k) => ((v2 - mu / rr) * r[k] - rv * v[k]) / mu);
  const e = len3(ev), inc = hh > 0 ? Math.acos(Math.max(-1, Math.min(1, h[2] / hh))) : 0;
  const Om = Math.atan2(h[0], -h[1]);
  const period = a > 0 ? 2 * Math.PI * Math.sqrt((a * a * a) / mu) : Infinity;
  return { a, e, inc, Om, period, h: hh, energy: eps };
}

/** Position and velocity (relative to the central body) from elements; angles in radians, M the mean anomaly. */
export function stateFromElements(mu: number, a: number, e: number, inc: number, Om: number, om: number, M: number): { r: number[]; v: number[] } {
  if (!(a > 0)) throw new Error('The semi-major axis must be above 0.');
  if (!(e >= 0 && e < 1)) throw new Error('The eccentricity must be from 0 up to (not including) 1.');
  let E = e < 0.8 ? M : Math.PI;
  for (let i = 0; i < 60; i++) { const d = (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E)); E -= d; if (Math.abs(d) < 1e-15) break; }
  const cE = Math.cos(E), sE = Math.sin(E), rr = a * (1 - e * cE), f = Math.sqrt(mu * a) / rr;
  const xp = a * (cE - e), yp = a * Math.sqrt(1 - e * e) * sE, vx = -f * sE, vy = f * Math.sqrt(1 - e * e) * cE;
  const cO = Math.cos(Om), sO = Math.sin(Om), ci = Math.cos(inc), si = Math.sin(inc), cw = Math.cos(om), sw = Math.sin(om);
  const R = [[cO * cw - sO * sw * ci, -cO * sw - sO * cw * ci], [sO * cw + cO * sw * ci, -sO * sw + cO * cw * ci], [sw * si, cw * si]];
  return { r: R.map((row) => row[0] * xp + row[1] * yp), v: R.map((row) => row[0] * vx + row[1] * vy) };
}

// ---------- physics ----------
export class Simulation {
  readonly N: number; readonly G: number; readonly spec: Spec;
  m: Float64Array; x: Float64Array; v: Float64Array; a: Float64Array; alive: Uint8Array; names: string[];
  t = 0; steps = 0; forceEvals = 0; stepMin = Infinity; stepMax = 0; Elost = 0;
  private eps2: number; private h: number; private nextFrame = 0; private frame = 0; private frameDt: number;
  private rk: { dt: number; lscale: number; vscale: number } | null = null;
  private prevD = new Map<number, [number, number]>();
  private out: Result;

  constructor(spec: Spec) {
    const N = spec.bodies.length;
    if (N < 1) throw new Error('Add at least one body.');
    if (N > 500) throw new Error('Up to 500 bodies, please.');
    if (!(spec.tEnd > 0)) throw new Error('The duration must be above 0.');
    if (!(spec.softening >= 0)) throw new Error('Softening must be 0 or more.');
    this.N = N; this.G = spec.G; this.spec = spec; this.names = spec.bodies.map((b) => b.name);
    this.m = Float64Array.from(spec.bodies, (b) => b.m); this.x = new Float64Array(3 * N); this.v = new Float64Array(3 * N); this.a = new Float64Array(3 * N);
    this.alive = new Uint8Array(N).fill(1);
    spec.bodies.forEach((b, i) => { for (let k = 0; k < 3; k++) { this.x[3 * i + k] = b.x[k]; this.v[3 * i + k] = b.v[k]; } });
    for (const b of spec.bodies) if (!(b.m >= 0) || !b.x.every(Number.isFinite) || !b.v.every(Number.isFinite)) throw new Error(`Body "${b.name}": mass must be 0 or more and positions and velocities must be numbers.`);
    if (spec.com) this.toCom();
    this.eps2 = spec.softening * spec.softening;
    if (spec.integrator !== 'rk45') {
      if (!(spec.dt > 0)) throw new Error('The time step must be above 0.');
      const n = Math.ceil(spec.tEnd / spec.dt - 1e-9);
      if (n > (spec.maxSteps ?? 5e6)) throw new Error(`That is ${n.toLocaleString('en')} steps. Use a larger time step or a shorter duration.`);
      this.h = spec.tEnd / n;
    } else { if (!(spec.tol > 0 && spec.tol < 1)) throw new Error('The tolerance must be between 0 and 1, for example 1e-10.'); this.h = 0; }
    this.frameDt = spec.tEnd / spec.frames;
    this.accel(this.x, this.a);
    const E0 = this.energy(), L0 = len3(this.angVec());
    this.out = { names: this.names, masses: Array.from(this.m), t: [], pos: [], vel: [], alive: [], energy: [], ang: [], angVec: [], energyErr: [], angErr: [], elements: [], merges: [], encounters: [], steps: 0, forceEvals: 0, finished: false, tReached: 0, stepMin: 0, stepMax: 0, E0, L0 };
    spec.bodies.forEach((b, i) => { if (b.ref !== undefined && b.ref >= 0 && b.ref !== i && b.ref < N) this.out.elements.push({ body: i, ref: b.ref, a: [], e: [], inc: [] }); });
    if (spec.integrator === 'rk45') {
      let ls = 0, vs = 0; for (let i = 0; i < N; i++) { ls = Math.max(ls, Math.hypot(this.x[3 * i], this.x[3 * i + 1], this.x[3 * i + 2])); vs = Math.max(vs, Math.hypot(this.v[3 * i], this.v[3 * i + 1], this.v[3 * i + 2])); }
      this.rk = { dt: 0, lscale: ls || 1, vscale: vs || 1 };
      // First step guess from the shortest dynamical time.
      let tmin = Infinity; for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) { if (!this.alive[i] || !this.alive[j]) continue; const r = Math.hypot(this.x[3 * i] - this.x[3 * j], this.x[3 * i + 1] - this.x[3 * j + 1], this.x[3 * i + 2] - this.x[3 * j + 2]); const mm = this.m[i] + this.m[j]; if (mm > 0 && r > 0) tmin = Math.min(tmin, Math.sqrt((r * r * r) / (this.G * mm))); }
      this.rk.dt = Math.min(spec.tEnd / 100, Number.isFinite(tmin) ? tmin * 1e-3 : spec.tEnd / 1000);
    }
    this.record();
  }

  private toCom() {
    let M = 0; const c = [0, 0, 0], u = [0, 0, 0];
    for (let i = 0; i < this.N; i++) { M += this.m[i]; for (let k = 0; k < 3; k++) { c[k] += this.m[i] * this.x[3 * i + k]; u[k] += this.m[i] * this.v[3 * i + k]; } }
    if (M > 0) for (let i = 0; i < this.N; i++) for (let k = 0; k < 3; k++) { this.x[3 * i + k] -= c[k] / M; this.v[3 * i + k] -= u[k] / M; }
  }
  /** Accelerations of all live bodies at positions x (Plummer-softened). */
  accel(x: Float64Array, a: Float64Array) {
    this.forceEvals++;
    const N = this.N, G = this.G, m = this.m, e2 = this.eps2, al = this.alive;
    a.fill(0);
    for (let i = 0; i < N; i++) {
      if (!al[i]) continue;
      const xi = x[3 * i], yi = x[3 * i + 1], zi = x[3 * i + 2], mi = m[i];
      let ax = 0, ay = 0, az = 0;
      for (let j = i + 1; j < N; j++) {
        if (!al[j]) continue;
        const dx = x[3 * j] - xi, dy = x[3 * j + 1] - yi, dz = x[3 * j + 2] - zi, r2 = dx * dx + dy * dy + dz * dz + e2, ir3 = G / (r2 * Math.sqrt(r2));
        const fj = m[j] * ir3, fi = mi * ir3;
        ax += dx * fj; ay += dy * fj; az += dz * fj;
        a[3 * j] -= dx * fi; a[3 * j + 1] -= dy * fi; a[3 * j + 2] -= dz * fi;
      }
      a[3 * i] += ax; a[3 * i + 1] += ay; a[3 * i + 2] += az;
    }
  }
  energy(): number {
    const N = this.N, m = this.m, x = this.x, v = this.v; let K = 0, U = 0;
    for (let i = 0; i < N; i++) {
      if (!this.alive[i]) continue;
      K += 0.5 * m[i] * (v[3 * i] ** 2 + v[3 * i + 1] ** 2 + v[3 * i + 2] ** 2);
      for (let j = i + 1; j < N; j++) { if (!this.alive[j]) continue; const r2 = (x[3 * i] - x[3 * j]) ** 2 + (x[3 * i + 1] - x[3 * j + 1]) ** 2 + (x[3 * i + 2] - x[3 * j + 2]) ** 2 + this.eps2; U -= (this.G * m[i] * m[j]) / Math.sqrt(r2); }
    }
    return K + U;
  }
  angVec(): number[] {
    const L = [0, 0, 0];
    for (let i = 0; i < this.N; i++) { if (!this.alive[i]) continue; const c = cross([this.x[3 * i], this.x[3 * i + 1], this.x[3 * i + 2]], [this.v[3 * i], this.v[3 * i + 1], this.v[3 * i + 2]]); for (let k = 0; k < 3; k++) L[k] += this.m[i] * c[k]; }
    return L;
  }

  // --- integrators ---
  private kdk(dt: number) {
    const n3 = 3 * this.N, v = this.v, x = this.x, a = this.a;
    for (let k = 0; k < n3; k++) v[k] += 0.5 * dt * a[k];
    for (let k = 0; k < n3; k++) x[k] += dt * v[k];
    this.accel(x, a);
    for (let k = 0; k < n3; k++) v[k] += 0.5 * dt * a[k];
  }
  private stepFixed(dt: number) {
    if (this.spec.integrator === 'leapfrog') this.kdk(dt);
    else { const c = Math.cbrt(2), w1 = 1 / (2 - c), w0 = -c / (2 - c); this.kdk(w1 * dt); this.kdk(w0 * dt); this.kdk(w1 * dt); }
    this.t += dt;
  }
  // Dormand-Prince 5(4) with the FSAL property is used without reuse of the last stage, for simplicity.
  private static readonly C = [0, 1 / 5, 3 / 10, 4 / 5, 8 / 9, 1, 1];
  private static readonly A = [[], [1 / 5], [3 / 40, 9 / 40], [44 / 45, -56 / 15, 32 / 9], [19372 / 6561, -25360 / 2187, 64448 / 6561, -212 / 729], [9017 / 3168, -355 / 33, 46732 / 5247, 49 / 176, -5103 / 18656], [35 / 384, 0, 500 / 1113, 125 / 192, -2187 / 6784, 11 / 84]];
  private static readonly B5 = [35 / 384, 0, 500 / 1113, 125 / 192, -2187 / 6784, 11 / 84, 0];
  private static readonly B4 = [5179 / 57600, 0, 7571 / 16695, 393 / 640, -92097 / 339200, 187 / 2100, 1 / 40];
  private stepRK(hmax: number): void {
    const n3 = 3 * this.N, rk = this.rk!, tol = this.spec.tol, A = Simulation.A, B5 = Simulation.B5, B4 = Simulation.B4;
    const x0 = this.x, v0 = this.v;
    const kx: Float64Array[] = [], kv: Float64Array[] = [];
    const xs = new Float64Array(n3), acc = new Float64Array(n3);
    for (let tries = 0; tries < 60; tries++) {
      const h = Math.min(rk.dt, hmax);
      kx.length = 0; kv.length = 0;
      kx.push(Float64Array.from(v0)); kv.push(Float64Array.from(this.a));
      for (let s = 1; s < 7; s++) {
        const vs = new Float64Array(n3);
        for (let k = 0; k < n3; k++) { let dx = 0, dv = 0; for (let j = 0; j < s; j++) { dx += A[s][j] * kx[j][k]; dv += A[s][j] * kv[j][k]; } xs[k] = x0[k] + h * dx; vs[k] = v0[k] + h * dv; }
        this.accel(xs, acc); kx.push(vs); kv.push(Float64Array.from(acc));
      }
      let err = 0; const xn = new Float64Array(n3), vn = new Float64Array(n3);
      for (let k = 0; k < n3; k++) {
        let dx5 = 0, dv5 = 0, dx4 = 0, dv4 = 0;
        for (let j = 0; j < 7; j++) { dx5 += B5[j] * kx[j][k]; dv5 += B5[j] * kv[j][k]; dx4 += B4[j] * kx[j][k]; dv4 += B4[j] * kv[j][k]; }
        xn[k] = x0[k] + h * dx5; vn[k] = v0[k] + h * dv5;
        const ex = Math.abs(h * (dx5 - dx4)) / (tol * Math.max(Math.abs(x0[k]), Math.abs(xn[k]), 1e-3 * rk.lscale)), ev = Math.abs(h * (dv5 - dv4)) / (tol * Math.max(Math.abs(v0[k]), Math.abs(vn[k]), 1e-3 * rk.vscale));
        err = Math.max(err, ex, ev);
      }
      const fac = Math.min(5, Math.max(0.2, 0.9 * Math.pow(Math.max(err, 1e-10), -0.2)));
      if (err <= 1 || h < 1e-14 * this.spec.tEnd) {
        x0.set(xn); v0.set(vn); this.t += h; this.accel(this.x, this.a);
        this.stepMin = Math.min(this.stepMin, h); this.stepMax = Math.max(this.stepMax, h);
        rk.dt = Math.max(1e-14 * this.spec.tEnd, h < rk.dt && fac >= 1 ? rk.dt : h * fac);
        this.lastH = h;
        return;
      }
      rk.dt = h * Math.max(0.1, fac);
    }
    throw new Error('The step size shrank too far: the bodies may have hit each other (try softening or merging).');
  }
  lastH = 0;

  // --- collisions and encounters ---
  private mergeStep() {
    const R = this.spec.mergeRadius, N = this.N;
    for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) {
      if (!this.alive[i] || !this.alive[j]) continue;
      if (Math.hypot(this.x[3 * i] - this.x[3 * j], this.x[3 * i + 1] - this.x[3 * j + 1], this.x[3 * i + 2] - this.x[3 * j + 2]) >= R) continue;
      const E1 = this.energy(), [s, d] = this.m[i] >= this.m[j] ? [i, j] : [j, i], M = this.m[s] + this.m[d];
      for (let k = 0; k < 3; k++) { this.x[3 * s + k] = (this.m[s] * this.x[3 * s + k] + this.m[d] * this.x[3 * d + k]) / M; this.v[3 * s + k] = (this.m[s] * this.v[3 * s + k] + this.m[d] * this.v[3 * d + k]) / M; }
      this.m[s] = M; this.alive[d] = 0; this.m[d] = 0;
      const dE = this.energy() - E1; this.Elost += E1 - this.energy();
      this.out.merges.push({ t: this.t, a: this.names[s], b: this.names[d], into: this.names[s], dE });
      this.accel(this.x, this.a);
    }
  }
  private watch(first: boolean) {
    const d0 = this.spec.encounter; if (!(d0 > 0) || this.N > 30) return;
    for (let i = 0; i < this.N; i++) for (let j = i + 1; j < this.N; j++) {
      if (!this.alive[i] || !this.alive[j]) continue;
      const d = Math.hypot(this.x[3 * i] - this.x[3 * j], this.x[3 * i + 1] - this.x[3 * j + 1], this.x[3 * i + 2] - this.x[3 * j + 2]), key = i * this.N + j, p = this.prevD.get(key);
      if (!first && p && p[1] < p[0] && p[1] <= d && p[1] < d0) this.out.encounters.push({ t: this.t - (this.lastH || this.h), a: this.names[i], b: this.names[j], d: p[1] });
      this.prevD.set(key, [p ? p[1] : d, d]);
    }
  }

  // --- recording ---
  private record() {
    const o = this.out, E = this.energy() + this.Elost, L = this.angVec(), Ln = len3(L);
    o.t.push(this.t); o.pos.push(Float64Array.from(this.x)); o.vel.push(Float64Array.from(this.v)); o.alive.push(Uint8Array.from(this.alive));
    o.energy.push(E); o.ang.push(Ln); o.angVec.push(L);
    o.energyErr.push(Math.abs(E - o.E0) / (Math.abs(o.E0) || 1)); o.angErr.push(Math.abs(Ln - o.L0) / (o.L0 || 1));
    for (const el of o.elements) {
      if (!this.alive[el.body] || !this.alive[el.ref]) { el.a.push(NaN); el.e.push(NaN); el.inc.push(NaN); continue; }
      const r = [0, 1, 2].map((k) => this.x[3 * el.body + k] - this.x[3 * el.ref + k]), v = [0, 1, 2].map((k) => this.v[3 * el.body + k] - this.v[3 * el.ref + k]);
      const s = elementsFromState(this.G * (this.m[el.body] + this.m[el.ref]), r, v);
      el.a.push(s.a); el.e.push(s.e); el.inc.push(s.inc);
    }
    this.frame++;
  }

  get done() { return this.t >= this.spec.tEnd - 1e-12 * this.spec.tEnd; }
  /** Integrate for about `ms` milliseconds. Returns true when finished. */
  advance(ms: number): boolean {
    const t0 = performance.now(), fixed = this.spec.integrator !== 'rk45', cap = this.spec.maxSteps ?? 5e6;
    if (this.steps === 0) this.watch(true);
    while (!this.done) {
      if (fixed) {
        if (this.stepTarget === 0) this.stepTarget = Math.round(this.spec.tEnd / this.h);
        this.stepFixed(this.h); this.lastH = this.h; this.steps++;
        if (this.steps >= this.stepTarget) this.t = this.spec.tEnd;
      } else {
        const tNext = Math.min(this.spec.tEnd, (this.out.t.length) * this.frameDt);
        this.stepRK(tNext - this.t > 1e-14 * this.spec.tEnd ? tNext - this.t : this.frameDt); this.steps++;
        if (Math.abs(this.t - tNext) < 1e-13 * this.spec.tEnd) this.t = tNext;
      }
      if (this.spec.merge && this.spec.mergeRadius > 0) this.mergeStep();
      this.watch(false);
      if (fixed ? this.steps % Math.max(1, Math.round(this.stepTarget / this.spec.frames)) === 0 || this.done : this.t >= this.out.t.length * this.frameDt - 1e-13 * this.spec.tEnd) { this.record(); }
      if (this.steps > cap) throw new Error('Too many steps: use a looser tolerance or a shorter duration.');
      if (performance.now() - t0 > ms) break;
    }
    return this.done;
  }
  private stepTarget = 0;
  /** Everything recorded so far (can be taken early to stop a run). */
  result(): Result {
    const o = this.out;
    if (o.t[o.t.length - 1] < this.t - 1e-12) this.record();
    o.steps = this.steps; o.forceEvals = this.forceEvals; o.finished = this.done; o.tReached = this.t; o.stepMin = Number.isFinite(this.stepMin) ? this.stepMin : this.h; o.stepMax = this.stepMax || this.h;
    return o;
  }
}

/** Run a whole simulation at once (used by the tests; the page runs it in a worker in small chunks). */
export function simulate(spec: Spec): Result {
  const s = new Simulation(spec);
  while (!s.advance(1000)) { /* keep going */ }
  return s.result();
}

// ---------- parsing the body table ----------
/** Bodies from lines "name, mass, x, y, z, vx, vy, vz [, orbits]". A header line is skipped; # starts a comment. */
export function parseBodies(text: string, num: (s: string) => number): Body[] | string {
  const lines = text.split('\n').map((l) => l.replace(/#.*$/, '').trim()).filter(Boolean);
  const out: Body[] = [], refs: string[] = [];
  for (const [li, l] of lines.entries()) {
    const c = l.split(/[,;\t]|\s{2,}/).map((s) => s.trim());
    if (li === 0 && Number.isNaN(num(c[1] ?? ''))) continue;
    if (c.length < 8) return `Line ${li + 1}: write name, mass, x, y, z, vx, vy, vz (8 values, optionally a ninth: the body it orbits).`;
    const v = c.slice(1, 8).map(num);
    if (v.some((q) => !Number.isFinite(q))) return `Line ${li + 1}: mass, positions and velocities must be numbers.`;
    if (v[0] < 0) return `Line ${li + 1}: the mass cannot be negative.`;
    out.push({ name: c[0] || `Body ${out.length + 1}`, m: v[0], x: v.slice(1, 4), v: v.slice(4, 7) }); refs.push(c[8] ?? '');
  }
  const names = out.map((b) => b.name);
  if (new Set(names).size !== names.length) return 'Give every body its own name.';
  refs.forEach((r, i) => { if (r) { const j = names.indexOf(r); if (j >= 0 && j !== i) out[i].ref = j; } });
  if (!out.length) return 'Add at least one body.';
  return out;
}

/** A Plummer sphere of n equal-mass stars in N-body units (G = M = a = 1), virial equilibrium, in the centre-of-mass frame. */
export function plummer(n: number, rand: () => number): Body[] {
  const bodies: Body[] = [];
  const dir = () => { const z = 2 * rand() - 1, p = 2 * Math.PI * rand(), s = Math.sqrt(1 - z * z); return [s * Math.cos(p), s * Math.sin(p), z]; };
  for (let i = 0; i < n; i++) {
    let X = rand(); while (X < 1e-6) X = rand();
    const r = 1 / Math.sqrt(X ** (-2 / 3) - 1), d = dir();
    let q = 0, g = 0; do { q = rand(); g = 0.1 * rand(); } while (g > q * q * (1 - q * q) ** 3.5);
    const vesc = Math.SQRT2 * (1 + r * r) ** -0.25, e = dir();
    bodies.push({ name: `s${i + 1}`, m: 1 / n, x: d.map((c) => c * r), v: e.map((c) => c * q * vesc) });
  }
  return bodies;
}
