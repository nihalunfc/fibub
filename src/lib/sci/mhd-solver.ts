// MHD solver: one-dimensional ideal magnetohydrodynamics (seven variables, Bx constant), finite-volume schemes Rusanov, HLL and HLLD
// (Miyoshi and Kusano 2005) with MUSCL reconstruction of the primitive variables and SSP-RK2 time stepping. Linear wave speeds (fast,
// Alfven, slow), the standard Riemann test problems and the exact circularly polarised Alfven wave. Plain TypeScript, no DOM.
// Units are such that the magnetic pressure is B^2 / 2 (Heaviside-Lorentz, as in Athena and PLUTO).

export type State = { rho: number; u: number; v: number; w: number; By: number; Bz: number; p: number };
export type Scheme = 'rusanov' | 'hll' | 'hlld';
export type Limiter = 'none' | 'minmod' | 'vanleer' | 'mc';
export const SCHEMES: Record<Scheme, string> = { rusanov: 'Rusanov (local Lax-Friedrichs)', hll: 'HLL', hlld: 'HLLD (resolves the Alfvén waves)' };
export const LIMITERS: Record<Limiter, string> = { none: 'none (first order)', minmod: 'minmod', vanleer: 'van Leer', mc: 'monotonised central (MC)' };
type V7 = [number, number, number, number, number, number, number];

export type WaveSpeeds = { cf: number; ca: number; cs: number; a: number };
/** Fast, Alfven and slow speeds along x: cf,s^2 = (a^2 + b^2 ± sqrt((a^2 + b^2)^2 - 4 a^2 bx^2)) / 2, ca^2 = bx^2 (b^2 = |B|^2 / rho). */
export function waveSpeeds(s: State, Bx: number, g: number): WaveSpeeds {
  const a2 = (g * s.p) / s.rho, b2 = (Bx * Bx + s.By * s.By + s.Bz * s.Bz) / s.rho, bx2 = (Bx * Bx) / s.rho;
  const sum = a2 + b2, disc = Math.sqrt(Math.max(0, sum * sum - 4 * a2 * bx2));
  return { cf: Math.sqrt(0.5 * (sum + disc)), cs: Math.sqrt(Math.max(0, 0.5 * (sum - disc))), ca: Math.sqrt(bx2), a: Math.sqrt(a2) };
}

export const totalEnergy = (s: State, Bx: number, g: number) => s.p / (g - 1) + 0.5 * s.rho * (s.u * s.u + s.v * s.v + s.w * s.w) + 0.5 * (Bx * Bx + s.By * s.By + s.Bz * s.Bz);
const toCons = (s: State, Bx: number, g: number): V7 => [s.rho, s.rho * s.u, s.rho * s.v, s.rho * s.w, s.By, s.Bz, totalEnergy(s, Bx, g)];
const fromCons = (c: V7, Bx: number, g: number): State => {
  const rho = c[0], u = c[1] / rho, v = c[2] / rho, w = c[3] / rho;
  const p = (g - 1) * (c[6] - 0.5 * rho * (u * u + v * v + w * w) - 0.5 * (Bx * Bx + c[4] * c[4] + c[5] * c[5]));
  return { rho, u, v, w, By: c[4], Bz: c[5], p };
};
function flux(s: State, Bx: number, g: number): V7 {
  const B2 = Bx * Bx + s.By * s.By + s.Bz * s.Bz, pt = s.p + 0.5 * B2, E = totalEnergy(s, Bx, g), vB = s.u * Bx + s.v * s.By + s.w * s.Bz;
  return [s.rho * s.u, s.rho * s.u * s.u + pt - Bx * Bx, s.rho * s.u * s.v - Bx * s.By, s.rho * s.u * s.w - Bx * s.Bz, s.u * s.By - s.v * Bx, s.u * s.Bz - s.w * Bx, (E + pt) * s.u - Bx * vB];
}

function numFlux(scheme: Scheme, L: State, R: State, Bx: number, g: number): V7 {
  const FL = flux(L, Bx, g), FR = flux(R, Bx, g), UL = toCons(L, Bx, g), UR = toCons(R, Bx, g);
  const wl = waveSpeeds(L, Bx, g), wr = waveSpeeds(R, Bx, g);
  if (scheme === 'rusanov') {
    const sm = Math.max(Math.abs(L.u) + wl.cf, Math.abs(R.u) + wr.cf);
    return FL.map((f, k) => 0.5 * (f + FR[k]) - 0.5 * sm * (UR[k] - UL[k])) as V7;
  }
  if (scheme === 'hll') {
    const SL = Math.min(L.u - wl.cf, R.u - wr.cf), SR = Math.max(L.u + wl.cf, R.u + wr.cf);
    if (SL >= 0) return FL; if (SR <= 0) return FR;
    return FL.map((f, k) => (SR * f - SL * FR[k] + SL * SR * (UR[k] - UL[k])) / (SR - SL)) as V7;
  }
  return hlld(L, R, Bx, g, FL, FR, UL, UR, wl.cf, wr.cf);
}

/** HLLD flux (Miyoshi and Kusano 2005, J. Comput. Phys. 208, 315). */
function hlld(L: State, R: State, Bx: number, g: number, FL: V7, FR: V7, UL: V7, UR: V7, cfL: number, cfR: number): V7 {
  const SL = Math.min(L.u, R.u) - Math.max(cfL, cfR), SR = Math.max(L.u, R.u) + Math.max(cfL, cfR);
  if (SL >= 0) return FL; if (SR <= 0) return FR;
  const ptL = L.p + 0.5 * (Bx * Bx + L.By * L.By + L.Bz * L.Bz), ptR = R.p + 0.5 * (Bx * Bx + R.By * R.By + R.Bz * R.Bz);
  const dL = SL - L.u, dR = SR - R.u;
  const den = dR * R.rho - dL * L.rho;
  const SM = (dR * R.rho * R.u - dL * L.rho * L.u - ptR + ptL) / den;
  const ptS = (dR * R.rho * ptL - dL * L.rho * ptR + L.rho * R.rho * dR * dL * (R.u - L.u)) / den;
  type Star = { rho: number; v: number; w: number; By: number; Bz: number; E: number };
  const star = (K: State, S: number, pt: number, E: number): Star => {
    const rho = (K.rho * (S - K.u)) / (S - SM);
    const dn = K.rho * (S - K.u) * (S - SM) - Bx * Bx;
    let v = K.v, w = K.w, By = K.By, Bz = K.Bz;
    if (Math.abs(dn) > 1e-12 * ptS) {
      v = K.v - (Bx * K.By * (SM - K.u)) / dn; w = K.w - (Bx * K.Bz * (SM - K.u)) / dn;
      By = K.By * (K.rho * (S - K.u) * (S - K.u) - Bx * Bx) / dn; Bz = K.Bz * (K.rho * (S - K.u) * (S - K.u) - Bx * Bx) / dn;
    }
    const vBK = K.u * Bx + K.v * K.By + K.w * K.Bz, vBs = SM * Bx + v * By + w * Bz;
    const Es = ((S - K.u) * E - pt * K.u + ptS * SM + Bx * (vBK - vBs)) / (S - SM);
    return { rho, v, w, By, Bz, E: Es };
  };
  const EL = UL[6], ER = UR[6];
  const sL = star(L, SL, ptL, EL), sR = star(R, SR, ptR, ER);
  const cons = (s: Star): V7 => [s.rho, s.rho * SM, s.rho * s.v, s.rho * s.w, s.By, s.Bz, s.E];
  const UsL = cons(sL), UsR = cons(sR);
  const FsL = FL.map((f, k) => f + SL * (UsL[k] - UL[k])) as V7, FsR = FR.map((f, k) => f + SR * (UsR[k] - UR[k])) as V7;
  const aBx = Math.abs(Bx), sq = (x: number) => Math.sqrt(x);
  const SsL = SM - aBx / sq(sL.rho), SsR = SM + aBx / sq(sR.rho);
  if (aBx < 1e-10 * Math.sqrt(Math.max(ptS, 1e-300))) return SM >= 0 ? FsL : FsR;
  if (SsL >= 0) return FsL; if (SsR <= 0) return FsR;
  const sg = Math.sign(Bx), rl = sq(sL.rho), rr = sq(sR.rho), rs = rl + rr;
  const v2 = (rl * sL.v + rr * sR.v + (sR.By - sL.By) * sg) / rs, w2 = (rl * sL.w + rr * sR.w + (sR.Bz - sL.Bz) * sg) / rs;
  const By2 = (rl * sR.By + rr * sL.By + rl * rr * (sR.v - sL.v) * sg) / rs, Bz2 = (rl * sR.Bz + rr * sL.Bz + rl * rr * (sR.w - sL.w) * sg) / rs;
  const vBs = (s: Star) => SM * Bx + s.v * s.By + s.w * s.Bz, vB2 = SM * Bx + v2 * By2 + w2 * Bz2;
  const E2L = sL.E - rl * sg * (vBs(sL) - vB2), E2R = sR.E + rr * sg * (vBs(sR) - vB2);
  const U2L: V7 = [sL.rho, sL.rho * SM, sL.rho * v2, sL.rho * w2, By2, Bz2, E2L], U2R: V7 = [sR.rho, sR.rho * SM, sR.rho * v2, sR.rho * w2, By2, Bz2, E2R];
  if (SM >= 0) return FsL.map((f, k) => f + SsL * (U2L[k] - UsL[k])) as V7;
  return FsR.map((f, k) => f + SsR * (U2R[k] - UsR[k])) as V7;
}

const mm = (a: number, b: number) => (a * b <= 0 ? 0 : Math.abs(a) < Math.abs(b) ? a : b);
export function limitSlope(lim: Limiter, a: number, b: number): number {
  switch (lim) {
    case 'none': return 0;
    case 'minmod': return mm(a, b);
    case 'vanleer': return a * b > 0 ? (2 * a * b) / (a + b) : 0;
    case 'mc': { if (a * b <= 0) return 0; return Math.sign(a) * Math.min(2 * Math.abs(a), 2 * Math.abs(b), 0.5 * Math.abs(a + b)); }
  }
}

export type MhdSetup = {
  /** initial state as a function of x (cell centre); give `left`/`right`/`x0` through `riemannSetup` for a discontinuity */
  init: (x: number) => State; Bx: number; gamma: number;
  xmin: number; xmax: number; n: number; cfl: number; tEnd: number; scheme: Scheme; limiter: Limiter; periodic: boolean;
};
export const riemannInit = (L: State, R: State, x0: number) => (x: number) => (x < x0 ? L : R);
export type MhdResult = { x: number[]; rho: number[]; u: number[]; v: number[]; w: number[]; By: number[]; Bz: number[]; p: number[]; t: number; steps: number; mass0: number; mass: number; energy0: number; energy: number; failed: string };

const NK = ['rho', 'u', 'v', 'w', 'By', 'Bz', 'p'] as const;
const arr = (s: State): V7 => [s.rho, s.u, s.v, s.w, s.By, s.Bz, s.p];
const stateOf = (a: ArrayLike<number>): State => ({ rho: a[0], u: a[1], v: a[2], w: a[3], By: a[4], Bz: a[5], p: a[6] });

/** A running simulation that can be advanced in small chunks, so a page never freezes. */
export class MhdRun {
  S: MhdSetup; n: number; dx: number; x: number[]; U: V7[]; t = 0; steps = 0; failed = ''; mass0 = 0; energy0 = 0;
  history: { t: number; amp: number; mass: number; energy: number }[] = [];
  constructor(S: MhdSetup) {
    this.S = S; this.n = S.n; this.dx = (S.xmax - S.xmin) / S.n;
    this.x = Array.from({ length: S.n }, (_, i) => S.xmin + (i + 0.5) * this.dx);
    // cell averages of the initial data by sampling 4 points per cell (exact for a step that falls on a face)
    this.U = this.x.map((xx) => { const acc: V7 = [0, 0, 0, 0, 0, 0, 0]; for (let k = 0; k < 4; k++) { const c = toCons(S.init(xx + ((k + 0.5) / 4 - 0.5) * this.dx), S.Bx, S.gamma); for (let m = 0; m < 7; m++) acc[m] += c[m] / 4; } return acc; });
    const [m, e] = this.totals(); this.mass0 = m; this.energy0 = e;
    this.record();
  }
  totals(): [number, number] { let m = 0, e = 0; for (const c of this.U) { m += c[0] * this.dx; e += c[6] * this.dx; } return [m, e]; }
  prims(): State[] { return this.U.map((c) => fromCons(c, this.S.Bx, this.S.gamma)); }
  record() { const [m, e] = this.totals(); let a = 0; for (const c of this.U) a += c[4] * c[4] + c[5] * c[5]; this.history.push({ t: this.t, amp: Math.sqrt(a / this.n), mass: m, energy: e }); }
  get done() { return !!this.failed || this.t >= this.S.tEnd * (1 - 1e-12); }
  private rhs(Uc: V7[]): V7[] | null {
    const { n, S } = this, g = S.gamma, Bx = S.Bx;
    const W = Uc.map((c) => arr(fromCons(c, Bx, g)));
    for (const w of W) if (!(w[0] > 0) || !(w[6] > 0) || !w.every(Number.isFinite)) return null;
    const at = (i: number) => (S.periodic ? W[((i % n) + n) % n] : W[Math.min(n - 1, Math.max(0, i))]);
    const slope = (i: number): number[] => { const a = at(i - 1), b = at(i), c = at(i + 1); return NK.map((_, k) => limitSlope(S.limiter, b[k] - a[k], c[k] - b[k])); };
    const sl: number[][] = []; for (let i = -1; i <= n; i++) sl.push(slope(i));
    const edge = (i: number, sgn: number): State => {
      const w = at(i), s = sl[i + 1], r = w.map((v, k) => v + 0.5 * sgn * s[k]);
      return r[0] > 0 && r[6] > 0 ? stateOf(r) : stateOf(w);
    };
    const F: V7[] = [];
    for (let i = 0; i <= n; i++) F.push(numFlux(S.scheme, edge(i - 1, 1), edge(i, -1), Bx, g));
    const dU: V7[] = [];
    for (let i = 0; i < n; i++) { const lf = S.periodic && i === 0 ? F[n] : F[i], rf = S.periodic && i === n - 1 ? F[0] : F[i + 1]; dU.push(lf.map((f, k) => -(rf[k] - f) / this.dx) as V7); }
    return dU;
  }
  private dt(): number {
    let smax = 0; const { S } = this;
    for (const c of this.U) { const w = fromCons(c, S.Bx, S.gamma); smax = Math.max(smax, Math.abs(w.u) + waveSpeeds(w, S.Bx, S.gamma).cf); }
    if (!(smax > 0) || !Number.isFinite(smax)) return NaN;
    let dt = (S.cfl * this.dx) / smax; if (this.steps < 4) dt *= 0.2;
    return Math.min(dt, S.tEnd - this.t);
  }
  /** Advance by up to `maxSteps` steps (or to the end time). */
  advance(maxSteps: number) {
    const BAD = 'The plasma became unphysical (negative density or pressure). Try a smaller CFL number, a limiter, or a more diffusive scheme.';
    for (let s = 0; s < maxSteps && !this.done; s++) {
      if (this.steps > 400000) { this.failed = 'Stopped after too many steps; use fewer cells or a shorter time.'; break; }
      const dt = this.dt(); if (!(dt > 0)) { this.failed = BAD; break; }
      const k1 = this.rhs(this.U); if (!k1) { this.failed = BAD; break; }
      if (this.S.limiter === 'none') { for (let i = 0; i < this.n; i++) for (let k = 0; k < 7; k++) this.U[i][k] += dt * k1[i][k]; }
      else {
        const U1 = this.U.map((c, i) => c.map((v, k) => v + dt * k1[i][k]) as V7);
        const k2 = this.rhs(U1); if (!k2) { this.failed = BAD; break; }
        for (let i = 0; i < this.n; i++) for (let k = 0; k < 7; k++) this.U[i][k] = 0.5 * this.U[i][k] + 0.5 * (U1[i][k] + dt * k2[i][k]);
      }
      this.t += dt; this.steps++;
      if (this.steps % 10 === 0 || this.done) this.record();
    }
  }
  result(): MhdResult {
    const W = this.prims(), [mass, energy] = this.totals();
    return { x: this.x, rho: W.map((w) => w.rho), u: W.map((w) => w.u), v: W.map((w) => w.v), w: W.map((w) => w.w), By: W.map((w) => w.By), Bz: W.map((w) => w.Bz), p: W.map((w) => w.p), t: this.t, steps: this.steps, mass0: this.mass0, mass, energy0: this.energy0, energy, failed: this.failed };
  }
}
export function simulateMhd(S: MhdSetup): MhdResult { const r = new MhdRun(S); r.advance(1e9); return r.result(); }

/** Mean absolute difference between two profiles on the same grid, or after sampling the finer one at the coarse cell centres by averaging. */
export function l1Error(a: number[], b: number[]): number { let s = 0; for (let i = 0; i < a.length; i++) s += Math.abs(a[i] - b[i]); return s / a.length; }
/** Block-average a fine profile (n * ratio cells) onto n cells. */
export function coarsen(f: number[], ratio: number): number[] { const out: number[] = []; for (let i = 0; i < f.length / ratio; i++) { let s = 0; for (let k = 0; k < ratio; k++) s += f[i * ratio + k]; out.push(s / ratio); } return out; }

// ---------------------------------------------------------------- circularly polarised Alfven wave (exact nonlinear solution)
export type AlfvenSetup = { amp: number; Bx: number; rho: number; p: number; gamma: number };
/** State at x (domain [0,1], one wavelength) and time t of the right-moving wave: B_t = A (cos k(x - ca t), sin k(x - ca t)), v_t = -B_t / sqrt(rho). */
export function alfvenState(A: AlfvenSetup, x: number, t: number): State {
  const ca = Math.abs(A.Bx) / Math.sqrt(A.rho), ph = 2 * Math.PI * (x - Math.sign(A.Bx) * ca * t), s = -Math.sign(A.Bx) / Math.sqrt(A.rho);
  return { rho: A.rho, u: 0, v: s * A.amp * Math.cos(ph), w: s * A.amp * Math.sin(ph), By: A.amp * Math.cos(ph), Bz: A.amp * Math.sin(ph), p: A.p };
}
export const alfvenPeriod = (A: AlfvenSetup) => Math.sqrt(A.rho) / Math.abs(A.Bx);
export function alfvenSetup(A: AlfvenSetup, n: number, periods: number, scheme: Scheme, limiter: Limiter, cfl: number): MhdSetup {
  return { init: (x) => alfvenState(A, x, 0), Bx: A.Bx, gamma: A.gamma, xmin: 0, xmax: 1, n, cfl, tEnd: periods * alfvenPeriod(A), scheme, limiter, periodic: true };
}
/** Fit amplitude decay: returns the e-folding rate (per Alfven period) from the recorded rms of B_t, which is A at t = 0. */
export function decayPerPeriod(hist: { t: number; amp: number }[], period: number): number {
  const a0 = hist[0].amp, a1 = hist[hist.length - 1].amp, T = hist[hist.length - 1].t / period;
  return T > 0 && a1 > 0 ? -Math.log(a1 / a0) / T : 0;
}

// ---------------------------------------------------------------- presets (the standard Riemann test problems)
const k4 = 1 / Math.sqrt(4 * Math.PI);
export type MhdPreset = { id: string; name: string; L: State; R: State; Bx: number; gamma: number; x0: number; tEnd: number; note: string };
export const PRESETS: MhdPreset[] = [
  { id: 'briowu', name: 'Brio-Wu shock tube', L: { rho: 1, u: 0, v: 0, w: 0, By: 1, Bz: 0, p: 1 }, R: { rho: 0.125, u: 0, v: 0, w: 0, By: -1, Bz: 0, p: 0.1 }, Bx: 0.75, gamma: 2, x0: 0.5, tEnd: 0.1, note: 'Brio and Wu (1988): the MHD Sod tube. From left to right a fast rarefaction, a slow compound wave, a contact, a slow shock and a fast rarefaction.' },
  { id: 'rj1a', name: 'Ryu-Jones 1a', L: { rho: 1, u: 10, v: 0, w: 0, By: 5 * k4, Bz: 0, p: 20 }, R: { rho: 1, u: -10, v: 0, w: 0, By: 5 * k4, Bz: 0, p: 1 }, Bx: 5 * k4, gamma: 5 / 3, x0: 0.5, tEnd: 0.08, note: 'After Ryu and Jones (1995), test 1a: two fast shocks and two slow rarefactions run apart from a head-on collision of two streams. Field in units where the magnetic pressure is B²/2.' },
  { id: 'rj2a', name: 'Ryu-Jones 2a (Dai-Woodward)', L: { rho: 1.08, u: 1.2, v: 0.01, w: 0.5, By: 3.6 * k4, Bz: 2 * k4, p: 0.95 }, R: { rho: 1, u: 0, v: 0, w: 0, By: 4 * k4, Bz: 2 * k4, p: 1 }, Bx: 2 * k4, gamma: 5 / 3, x0: 0.5, tEnd: 0.2, note: 'After Ryu and Jones (1995), test 2a, a problem from Dai and Woodward (1994) with all seven waves: fast, Alfvén, slow and a contact each way, in three dimensions of field and velocity.' },
  { id: 'hydro', name: 'Sod tube with no field (hydrodynamic limit)', L: { rho: 1, u: 0, v: 0, w: 0, By: 0, Bz: 0, p: 1 }, R: { rho: 0.125, u: 0, v: 0, w: 0, By: 0, Bz: 0, p: 0.1 }, Bx: 0, gamma: 1.4, x0: 0.5, tEnd: 0.2, note: 'With B = 0 the equations reduce to the Euler equations: the answer must match the exact Sod solution (see the shock tube tool).' },
  { id: 'alfven', name: 'Rotational (Alfvén) discontinuity', L: { rho: 1, u: 0, v: 0, w: 0, By: 1, Bz: 0, p: 1 }, R: { rho: 1, u: 0, v: 2, w: 0, By: -1, Bz: 0, p: 1 }, Bx: 1, gamma: 5 / 3, x0: 0.5, tEnd: 0.2, note: 'The transverse field flips by 180° and the transverse velocity jumps by the matching amount: one pure Alfvén wave that leaves density and pressure unchanged. HLLD keeps it sharp; HLL smears it.' },
];

// ---------------------------------------------------------------- text helpers
export type Fan = { name: string; speed: number };
/** The seven characteristic speeds u -/+ cf, u -/+ ca, u -/+ cs, u of a state. */
export function characteristics(s: State, Bx: number, g: number): Fan[] {
  const w = waveSpeeds(s, Bx, g);
  return [{ name: 'fast left', speed: s.u - w.cf }, { name: 'Alfvén left', speed: s.u - w.ca }, { name: 'slow left', speed: s.u - w.cs }, { name: 'entropy / contact', speed: s.u }, { name: 'slow right', speed: s.u + w.cs }, { name: 'Alfvén right', speed: s.u + w.ca }, { name: 'fast right', speed: s.u + w.cf }];
}
/** Plasma beta = gas pressure / magnetic pressure. */
export const plasmaBeta = (s: State, Bx: number) => s.p / (0.5 * (Bx * Bx + s.By * s.By + s.Bz * s.Bz));
