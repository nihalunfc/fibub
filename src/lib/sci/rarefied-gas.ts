// Direct simulation Monte Carlo (Bird) of a monatomic gas in one space dimension (x) with three velocity components:
// no-time-counter collisions, hard-sphere or variable-hard-sphere (VHS) molecules, diffuse/specular walls (Maxwell accommodation),
// plus the Navier-Stokes, slip and free-molecular theory used for comparison.
// Reduced units: molecular mass m = 1, k_B = 1/2 (so the most probable speed at T is sqrt(T)), T_ref = 1, number density n0 = 1 and
// the mean free path at (n0, T = 1) is 1. Lengths are in that mean free path, speeds in sqrt(2 k T0 / m), temperatures in T0.
import { makeRng } from './lattice-monte-carlo.ts';

export type Case = 'couette' | 'fourier' | 'shock';
export const GAMMA = 5 / 3, PR = 2 / 3;
const SQ2 = Math.SQRT2;

export function gammaFn(x: number): number {
  const g = 7, c = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
  if (x < 0.5) return Math.PI / (Math.sin(Math.PI * x) * gammaFn(1 - x));
  x -= 1; let a = c[0]; const t = x + g + 0.5; for (let i = 1; i < g + 2; i++) a += c[i] / (x + i);
  return Math.sqrt(2 * Math.PI) * t ** (x + 0.5) * Math.exp(-t) * a;
}
export function erf(x: number): number { // Abramowitz-Stegun 7.1.26 is too coarse; use a series / continued fraction
  const ax = Math.abs(x); let r: number;
  if (ax < 3) { let s = ax, term = ax; for (let n = 1; n < 100; n++) { term *= -ax * ax / n; const d = term / (2 * n + 1); s += d; if (Math.abs(d) < 1e-17) break; } r = (2 / Math.sqrt(Math.PI)) * s; }
  else { let f = 0; for (let k = 60; k >= 1; k--) f = k / 2 / (ax + f); r = 1 - Math.exp(-ax * ax) / Math.sqrt(Math.PI) / (ax + f); }
  return x < 0 ? -r : r;
}

// ------------------------------------------------------------ transport theory in reduced units
export const SIGMA_REF = 1 / SQ2; // pi d_ref^2 with n0 = 1 and lambda0 = 1
/** Viscosity at temperature T (reduced units), Bird (1994) eq. 3.73 for VHS: mu = 15 sqrt(pi m k Tref) / (2 pi d_ref^2 (5-2w)(7-2w)) (T/Tref)^w. */
export const mu = (T: number, w: number) => ((15 * Math.sqrt(Math.PI * 0.5)) / (2 * SIGMA_REF * (5 - 2 * w) * (7 - 2 * w))) * T ** w;
/** Thermal conductivity of a monatomic gas, kappa = (15/4)(k/m) mu. */
export const kappa = (T: number, w: number) => 3.75 * 0.5 * mu(T, w);
/** Maxwell slip length lambda_mu = (mu/p) sqrt(pi R T / 2) with p = n k T = nT/2 and R = k/m = 1/2. */
export const lambdaMu = (T: number, n: number, w: number) => (mu(T, w) / (n * T * 0.5)) * Math.sqrt((Math.PI * T) / 4);
/** Mean free path (VHS) at density n and temperature T. */
export const mfp = (n: number, T: number, w: number) => 1 / (SQ2 * n * SIGMA_REF * T ** (0.5 - w));
export const meanSpeed = (T: number) => 2 * Math.sqrt(T / Math.PI);

export type Walls = { alpha: number; w: number };
/** Couette flow between plates at x = 0 and x = L moving at -uw and +uw (tangential), both at temperature 1. Returns stress on the upper plate (positive when it drags the gas) for each theory. */
export function couetteTheory(L: number, uw: number, o: Walls) {
  const zeta = (2 - o.alpha) / o.alpha, lam = lambdaMu(1, 1, o.w), m = mu(1, o.w);
  const noSlip = (m * 2 * uw) / L, slip = (m * 2 * uw) / (L + 2 * zeta * lam);
  const free = ((meanSpeed(1) / 2) * uw * o.alpha) / (2 - o.alpha); // (rho cbar / 2) Uw alpha / (2 - alpha)
  return { noSlip, slip, free, lam, kn: 1 / L, zeta };
}
/** Fourier flow: wall temperatures th (x = 0) and tc (x = L), mean density 1. Heat flux from NS (no jump), with temperature jump, and free molecular. */
export function fourierTheory(L: number, th: number, tc: number, o: Walls) {
  const w = o.w, k0 = kappa(1, w), zetaT = ((2 - o.alpha) / o.alpha) * ((2 * GAMMA) / (GAMMA + 1)) / PR;
  const integ = (a: number, b: number) => (k0 * (a ** (w + 1) - b ** (w + 1))) / (w + 1);
  const ns = integ(th, tc) / L;
  // temperature jump: the gas next to each wall differs from the wall by zetaT * lambda * (q/kappa); iterate
  let q = ns, t1 = th, t2 = tc;
  for (let i = 0; i < 400; i++) {
    t1 = th - zetaT * lambdaMu(th, 1, w) * (q / kappa(th, w)); t2 = tc + zetaT * lambdaMu(tc, 1, w) * (q / kappa(tc, w));
    const qn = integ(Math.max(t1, 1e-3), Math.max(t2, 1e-3)) / L; if (Math.abs(qn - q) < 1e-13) { q = qn; break; } q = 0.5 * (q + qn);
  }
  const f = (Math.sqrt(th * tc)) / (Math.sqrt(Math.PI) * (Math.sqrt(th) + Math.sqrt(tc))); // flux of molecules leaving a wall, n_avg = 1
  const free = (f * (th - tc) * o.alpha) / (2 - o.alpha);
  return { ns, jump: q, free, kn: 1 / L, t1, t2 };
}
/** Rankine-Hugoniot jump for a normal shock in a monatomic gas (gamma = 5/3). Upstream n = 1, T = 1; speeds in sqrt(2kT0/m). */
export function rankineHugoniot(M: number) {
  const g = GAMMA, n = ((g + 1) * M * M) / ((g - 1) * M * M + 2), T = ((2 * g * M * M - (g - 1)) * ((g - 1) * M * M + 2)) / ((g + 1) ** 2 * M * M);
  const u1 = M * Math.sqrt((g * 1) / 2); // speed of sound sqrt(gamma k T / m) = sqrt(gamma T / 2)
  return { n, T, p: 1 + ((2 * g) / (g + 1)) * (M * M - 1), u1, u2: u1 / n, M2: Math.sqrt(((g - 1) * M * M + 2) / (2 * g * M * M - (g - 1))) };
}
/** Knudsen number and flow regime from the mean free path and a length. */
export function regime(kn: number): string {
  if (!(kn > 0)) return '';
  return kn < 0.001 ? 'continuum (Navier-Stokes with no slip)' : kn < 0.1 ? 'slip flow (Navier-Stokes with slip and temperature jump)' : kn < 10 ? 'transition (use DSMC or kinetic theory)' : 'free molecular (molecules hardly collide with each other)';
}
/** Mean free path (m) from viscosity: lambda = (mu/p) sqrt(pi R T / 2), with R = R_universal / M. */
export function mfpFromViscosity(mu_Pas: number, p_Pa: number, T_K: number, molarMass_kg: number): number { return (mu_Pas / p_Pa) * Math.sqrt((Math.PI * (8.314462618 / molarMass_kg) * T_K) / 2); }

// ------------------------------------------------------------ the simulation
export type Opts = {
  kase: Case; kn: number; w: number; alpha: number; uw: number; th: number; tc: number; mach: number; shockLen: number;
  nCells: number; perCell: number; seed: number;
};
export type Profile = { x: number[]; n: number[]; u: number[]; v: number[]; T: number[]; Tx: number[]; Ty: number[]; Tz: number[]; nSamples: number };
export type Walled = { shear: number; heat: number; press: number };

export class Dsmc {
  o: Opts; L: number; nC: number; dx: number; dt: number; fnum: number; rng: () => number;
  x: Float64Array; vx: Float64Array; vy: Float64Array; vz: Float64Array; np = 0; cap: number;
  cellOf: Int32Array; start: Int32Array; order: Int32Array; sigCrMax: Float64Array; carry: Float64Array;
  acc: Float64Array; nSamp = 0; wall = { mom: [0, 0, 0, 0, 0, 0], en: [0, 0], t: 0 };
  shock: ReturnType<typeof rankineHugoniot> | null = null; steps = 0;
  constructor(o: Opts) {
    this.o = o; this.rng = makeRng(o.seed);
    this.nC = o.nCells;
    if (o.kase === 'shock') { this.shock = rankineHugoniot(o.mach); this.L = o.shockLen; } else this.L = 1 / o.kn;
    this.dx = this.L / this.nC;
    const nTot = o.perCell * this.nC; this.fnum = (1 * this.L) / nTot; // n0 = 1 (per unit area)
    this.cap = o.kase === 'shock' ? Math.ceil(nTot * 5) : Math.ceil(nTot * 1.6);
    this.x = new Float64Array(this.cap); this.vx = new Float64Array(this.cap); this.vy = new Float64Array(this.cap); this.vz = new Float64Array(this.cap);
    this.cellOf = new Int32Array(this.cap); this.order = new Int32Array(this.cap); this.start = new Int32Array(this.nC + 1);
    this.sigCrMax = new Float64Array(this.nC); this.carry = new Float64Array(this.nC);
    const hot = Math.max(o.th, o.tc, 1), cmax = o.kase === 'shock' ? 2 * (this.shock!.u1 + 4 * Math.sqrt(this.shock!.T)) : 2 * (Math.sqrt(hot) * 4 + Math.abs(o.uw) * 2);
    this.sigCrMax.fill(this.sigmaCr(cmax));
    // time step: a fraction of the mean collision time and of the cell crossing time
    const tcoll = mfp(1, hot, o.w) / (meanSpeed(hot) * (o.kase === 'shock' ? 1 + 2 * this.shock!.u1 : 1));
    const speed = o.kase === 'shock' ? this.shock!.u1 + 3 : 3 * Math.sqrt(hot) + Math.abs(o.uw);
    this.dt = Math.min(0.25 * tcoll, 0.3 * this.dx / speed, 0.5);
    this.acc = new Float64Array(this.nC * 8);
    this.init();
  }
  sigmaCr(cr: number) { return SIGMA_REF * (2 / (cr * cr)) ** (this.o.w - 0.5) / gammaFn(2.5 - this.o.w) * cr; }
  gauss() { const u = this.rng; let a = 0; while (a === 0) a = u(); return Math.sqrt(-2 * Math.log(a)) * Math.cos(2 * Math.PI * u()); }
  add(x: number, ux: number, uy: number, uz: number, T: number) { // thermal std per component sqrt(T/2)
    if (this.np >= this.cap) return; const s = Math.sqrt(T / 2), i = this.np++;
    this.x[i] = x; this.vx[i] = ux + s * this.gauss(); this.vy[i] = uy + s * this.gauss(); this.vz[i] = uz + s * this.gauss();
  }
  init() {
    const { o, nC, dx } = this, u = this.rng;
    let norm = 1; if (o.kase === 'fourier') { let a = 0; for (let c = 0; c < nC; c++) a += 1 / (o.th + (o.tc - o.th) * ((c + 0.5) / nC)); norm = nC / a; } // keeps the mean density at 1
    if (o.kase === 'shock') {
      const s = this.shock!;
      for (let c = 0; c < nC; c++) { const up = (c + 0.5) * dx < this.L / 2, n = up ? 1 : s.n, cnt = Math.floor((n * dx) / this.fnum + u()); for (let k = 0; k < cnt; k++) this.add((c + u()) * dx, up ? s.u1 : s.u2, 0, 0, up ? 1 : s.T); }
    } else {
      for (let c = 0; c < nC; c++) {
        const f = (c + 0.5) / nC; let T = 1, uy = 0, n = 1;
        if (o.kase === 'fourier') { T = o.th + (o.tc - o.th) * f; n = norm / T; } else uy = o.uw * (2 * f - 1) * (this.L / (this.L + 2 * ((2 - o.alpha) / o.alpha) * lambdaMu(1, 1, o.w)));
        const cnt = Math.floor((n * dx) / this.fnum + u()); for (let k = 0; k < cnt; k++) this.add((c + u()) * dx, 0, uy, 0, T);
      }
    }
  }
  /** Gas at rest/drifting with thermal speed; the flux-weighted normal speed (> 0, into the domain) for the inflow boundaries. */
  inflowSpeed(uin: number, T: number): number {
    const c = Math.sqrt(T), s = c / SQ2, vmax = Math.max(uin, 0) + 4 * c;
    for (let tries = 0; tries < 1000; tries++) { const v = uin + s * this.gauss(); if (v > 0 && this.rng() * vmax < v) return v; }
    return Math.max(uin, 0.1);
  }
  wallEmit(side: 0 | 1, tw: number, uwall: number) { // returns [vx, vy, vz] of a diffusely emitted molecule
    const c = Math.sqrt(tw), s = c / SQ2, vn = c * Math.sqrt(-Math.log(1 - this.rng()));
    return [side === 0 ? vn : -vn, uwall + s * this.gauss(), s * this.gauss()] as const;
  }
  move() {
    const { o, L, dt } = this, u = this.rng;
    const tw0 = o.kase === 'fourier' ? o.th : 1, tw1 = o.kase === 'fourier' ? o.tc : 1, uw0 = o.kase === 'couette' ? -o.uw : 0, uw1 = o.kase === 'couette' ? o.uw : 0;
    for (let i = 0; i < this.np; i++) {
      const xo = this.x[i]; let x = xo + this.vx[i] * dt;
      if (o.kase === 'shock') {
        if (x < 0 || x > L) { this.np--; this.x[i] = this.x[this.np]; this.vx[i] = this.vx[this.np]; this.vy[i] = this.vy[this.np]; this.vz[i] = this.vz[this.np]; i--; continue; }
        this.x[i] = x; continue;
      }
      if (x < 0 || x > L) {
        const side = x < 0 ? 0 : 1, vin = [this.vx[i], this.vy[i], this.vz[i]], ein = 0.5 * (vin[0] ** 2 + vin[1] ** 2 + vin[2] ** 2);
        const frac = (side === 0 ? x : x - L) / this.vx[i]; // time left in the step after the hit (> 0)
        let out: readonly [number, number, number];
        if (u() < o.alpha) out = this.wallEmit(side as 0 | 1, side === 0 ? tw0 : tw1, side === 0 ? uw0 : uw1);
        else out = [-vin[0], vin[1], vin[2]];
        const eout = 0.5 * (out[0] ** 2 + out[1] ** 2 + out[2] ** 2), k = side * 3;
        this.wall.mom[k] += vin[0] - out[0]; this.wall.mom[k + 1] += vin[1] - out[1]; this.wall.mom[k + 2] += vin[2] - out[2]; this.wall.en[side] += ein - eout;
        this.vx[i] = out[0]; this.vy[i] = out[1]; this.vz[i] = out[2]; x = side === 0 ? out[0] * frac : L + out[0] * frac;
        if (x < 0) x = 0; if (x > L) x = L;
      }
      this.x[i] = x;
    }
    this.wall.t += dt;
    if (o.kase === 'shock') this.inflow();
  }
  inflow() {
    const { shock: s, dt, fnum } = this; if (!s) return; const u = this.rng, L = this.L;
    const flux = (n: number, uin: number, T: number) => { const c = Math.sqrt(T), sr = uin / c; return (n * c) / (2 * Math.sqrt(Math.PI)) * (Math.exp(-sr * sr) + Math.sqrt(Math.PI) * sr * (1 + erf(sr))); };
    for (const side of [0, 1] as const) {
      const n = side === 0 ? 1 : s.n, T = side === 0 ? 1 : s.T, uin = side === 0 ? s.u1 : -s.u2;
      const cnt = Math.floor((flux(n, uin, T) * dt) / fnum + u());
      for (let k = 0; k < cnt && this.np < this.cap; k++) {
        const vn = this.inflowSpeed(uin, T), sd = Math.sqrt(T / 2), i = this.np++, d = vn * u() * dt;
        this.vx[i] = side === 0 ? vn : -vn; this.vy[i] = sd * this.gauss(); this.vz[i] = sd * this.gauss(); this.x[i] = side === 0 ? d : L - d;
      }
    }
  }
  sortCells() {
    const { nC, dx, np } = this; this.start.fill(0);
    for (let i = 0; i < np; i++) { let c = Math.floor(this.x[i] / dx); if (c >= nC) c = nC - 1; if (c < 0) c = 0; this.cellOf[i] = c; this.start[c + 1]++; }
    for (let c = 0; c < nC; c++) this.start[c + 1] += this.start[c];
    const fill = this.start.slice(0, nC);
    for (let i = 0; i < np; i++) this.order[fill[this.cellOf[i]]++] = i;
  }
  collide() {
    const { nC, dt, dx, fnum } = this, u = this.rng, w = this.o.w, g25 = gammaFn(2.5 - w), w2 = (fnum / dx);
    for (let c = 0; c < nC; c++) {
      const a = this.start[c], n = this.start[c + 1] - a; if (n < 2) continue;
      const nsel = 0.5 * n * (n - 1) * w2 * this.sigCrMax[c] * dt + this.carry[c], m = Math.floor(nsel); this.carry[c] = nsel - m;
      for (let k = 0; k < m; k++) {
        const li = Math.floor(u() * n), i = this.order[a + li], j = this.order[a + ((li + 1 + Math.floor(u() * (n - 1))) % n)];
        const dvx = this.vx[i] - this.vx[j], dvy = this.vy[i] - this.vy[j], dvz = this.vz[i] - this.vz[j], cr = Math.sqrt(dvx * dvx + dvy * dvy + dvz * dvz);
        if (cr === 0) continue;
        const sc = SIGMA_REF * (2 / (cr * cr)) ** (w - 0.5) / g25 * cr; if (sc > this.sigCrMax[c]) this.sigCrMax[c] = sc;
        if (u() * this.sigCrMax[c] < sc) {
          const cx = 0.5 * (this.vx[i] + this.vx[j]), cy = 0.5 * (this.vy[i] + this.vy[j]), cz = 0.5 * (this.vz[i] + this.vz[j]);
          const cosT = 2 * u() - 1, sinT = Math.sqrt(1 - cosT * cosT), ph = 2 * Math.PI * u(), hx = 0.5 * cr * cosT, hy = 0.5 * cr * sinT * Math.cos(ph), hz = 0.5 * cr * sinT * Math.sin(ph);
          this.vx[i] = cx + hx; this.vx[j] = cx - hx; this.vy[i] = cy + hy; this.vy[j] = cy - hy; this.vz[i] = cz + hz; this.vz[j] = cz - hz;
        }
      }
    }
  }
  step() { this.move(); this.sortCells(); this.collide(); this.steps++; if (this.o.kase === 'shock' && this.steps % 100 === 0) this.recentre(); }
  /** Keep the shock in the middle: the density integral gives its centre; shift all molecules and fill the gap with the upstream or downstream gas. */
  recentre() {
    const s = this.shock!, { dx, L, nC } = this; const cnt = new Float64Array(nC);
    for (let i = 0; i < this.np; i++) { let c = Math.floor(this.x[i] / dx); if (c >= nC) c = nC - 1; cnt[c]++; }
    let integral = 0; for (let c = 0; c < nC; c++) integral += (((cnt[c] * this.fnum) / dx - 1) / (s.n - 1)) * dx;
    const xc = L - integral, d = L / 2 - xc; if (Math.abs(d) < dx) return;
    let j = 0; for (let i = 0; i < this.np; i++) { const xn = this.x[i] + d; if (xn >= 0 && xn <= L) { this.x[j] = xn; this.vx[j] = this.vx[i]; this.vy[j] = this.vy[i]; this.vz[j] = this.vz[i]; j++; } } this.np = j;
    const u = this.rng;
    if (d > 0) { const cn = Math.floor((d * 1) / this.fnum + u()); for (let k = 0; k < cn; k++) this.add(u() * d, s.u1, 0, 0, 1); }
    else { const cn = Math.floor((-d * s.n) / this.fnum + u()); for (let k = 0; k < cn; k++) this.add(L + u() * d, s.u2, 0, 0, s.T); }
  }
  /** Steps to warm up and to sample, from the diffusion time L^2 / (pi^2 nu) of the gas and a few flight times. */
  plan(): { warm: number; samp: number } {
    const o = this.o; let tw: number, ts: number;
    if (o.kase === 'shock') { tw = 80 + this.L; ts = 160; } else { const nu = mu(1, o.w); tw = 20 + (0.4 * this.L * this.L) / (Math.PI ** 2 * nu) + 6 * this.L; ts = Math.max(100, 1.5 * tw); }
    const cap = 150000; let warm = Math.ceil(tw / this.dt), samp = Math.ceil(ts / this.dt);
    if (warm + samp > cap) { const f = cap / (warm + samp); warm = Math.ceil(warm * f); samp = Math.ceil(samp * f); }
    return { warm: Math.max(warm, 200), samp: Math.max(samp, 400) };
  }
  sample() {
    const { np } = this; for (let i = 0; i < np; i++) { const c = this.cellOf[i] * 8, vx = this.vx[i], vy = this.vy[i], vz = this.vz[i]; this.acc[c]++; this.acc[c + 1] += vx; this.acc[c + 2] += vy; this.acc[c + 3] += vz; this.acc[c + 4] += vx * vx; this.acc[c + 5] += vy * vy; this.acc[c + 6] += vz * vz; }
    this.nSamp++;
  }
  resetSampling() { this.acc.fill(0); this.nSamp = 0; this.wall = { mom: [0, 0, 0, 0, 0, 0], en: [0, 0], t: 0 }; }
  profile(): Profile {
    const { nC, dx, acc } = this, p: Profile = { x: [], n: [], u: [], v: [], T: [], Tx: [], Ty: [], Tz: [], nSamples: this.nSamp };
    for (let c = 0; c < nC; c++) {
      const k = c * 8, N = acc[k]; p.x.push((c + 0.5) * dx);
      if (!N) { for (const key of ['n', 'u', 'v', 'T', 'Tx', 'Ty', 'Tz'] as const) p[key].push(NaN); continue; }
      const ux = acc[k + 1] / N, uy = acc[k + 2] / N, uz = acc[k + 3] / N, tx = 2 * (acc[k + 4] / N - ux * ux), ty = 2 * (acc[k + 5] / N - uy * uy), tz = 2 * (acc[k + 6] / N - uz * uz);
      p.n.push((N / this.nSamp) * this.fnum / dx); p.u.push(ux); p.v.push(uy); p.T.push((tx + ty + tz) / 3); p.Tx.push(tx); p.Ty.push(ty); p.Tz.push(tz);
    }
    return p;
  }
  /** Averages over the sampling time: shear stress and heat flux (mean of the two plates) and normal pressure, per unit area. */
  walls(): Walled {
    const t = this.wall.t * 1; if (!(t > 0)) return { shear: NaN, heat: NaN, press: NaN };
    const f = this.fnum / t, m = this.wall.mom, e = this.wall.en;
    // momentum given to wall 0 (at x = 0) per area and time: sum(vin - vout) in x and y; the upper plate pulls the gas toward +y
    return { shear: 0.5 * (m[1] - m[4]) * f, heat: 0.5 * (e[1] - e[0]) * f, press: 0.5 * (m[3] - m[0]) * f };
  }
}

const lin = (x: number[], y: number[]) => { const n = x.length; let sx = 0, sy = 0, sxx = 0, sxy = 0; for (let i = 0; i < n; i++) { sx += x[i]; sy += y[i]; sxx += x[i] * x[i]; sxy += x[i] * y[i]; } const b = (n * sxy - sx * sy) / (n * sxx - sx * sx); return { a: (sy - b * sx) / n, b }; };
const middle = (p: Profile, L: number, key: 'v' | 'T') => { const x: number[] = [], y: number[] = []; p.x.forEach((xx, i) => { if (xx > 0.25 * L && xx < 0.75 * L && Number.isFinite(p[key][i])) { x.push(xx); y.push(p[key][i]); } }); return { x, y }; };
/** Velocity slip at the plates from a straight-line fit through the middle half of the Couette profile, extrapolated to the plates. */
export function couetteSlip(p: Profile, L: number, uw: number, o: Walls) {
  const m = middle(p, L, 'v'); if (m.x.length < 3) return null; const f = lin(m.x, m.y), g = f.b, atTop = f.a + g * L, atBottom = f.a;
  const slipMeas = 0.5 * ((uw - atTop) + (atBottom + uw)), lam = lambdaMu(1, 1, o.w), zeta = (2 - o.alpha) / o.alpha;
  return { gradient: g, slip: slipMeas, slipTheory: zeta * lam * g, relative: slipMeas / uw };
}
/** Temperature jump at the plates from a straight-line fit through the middle half of the Fourier profile. */
export function fourierJump(p: Profile, L: number, th: number, tc: number) {
  const m = middle(p, L, 'T'); if (m.x.length < 3) return null; const f = lin(m.x, m.y);
  return { hot: th - f.a, cold: f.a + f.b * L - tc };
}
/** Shock thickness (upstream density jump over the steepest density slope, in upstream mean free paths) and the density/temperature levels at the two ends. */
export function shockStats(p: Profile, dx: number, rh: ReturnType<typeof rankineHugoniot>, w = 0.5) {
  const k = 4, up = (a: number[]) => a.slice(0, k).reduce((s, v) => s + v, 0) / k, dn = (a: number[]) => a.slice(-k).reduce((s, v) => s + v, 0) / k, sm = (a: number[]) => a.map((_, i) => { const lo = Math.max(0, i - 1), hi = Math.min(a.length - 1, i + 1); let s = 0; for (let j = lo; j <= hi; j++) s += a[j]; return s / (hi - lo + 1); });
  const n = sm(p.n); let mx = 0; for (let i = 1; i < n.length; i++) mx = Math.max(mx, Math.abs(n[i] - n[i - 1]) / dx);
  const n1 = up(p.n), n2 = dn(p.n), T2 = dn(p.T), u2 = dn(p.u);
  let Tmax = 0, Tpm = 0, ratio = 0; for (let i = 0; i < p.Tx.length; i++) { if (p.Tx[i] > Tmax) Tmax = p.Tx[i]; const perp = 0.5 * (p.Ty[i] + p.Tz[i]); if (p.Tx[i] - perp > Tpm) Tpm = p.Tx[i] - perp; if (perp > 0 && p.Tx[i] / perp > ratio) ratio = p.Tx[i] / perp; }
  const lMu = mu(1, w) / Math.sqrt(0.5); // upstream length mu1 sqrt(R T1)/p1 = mu1/(rho1 sqrt(R T1)) used by some authors; 1.277 mean free paths for hard spheres
  return { n1, n2, T2, u2, thickness: (n2 - n1) / mx, nRatio: n2 / n1, rh, TxMax: Tmax, TxMaxOverT2: Tmax / rh.T, anisotropy: Tpm, anisoRatio: ratio, thicknessMu: ((n2 - n1) / mx) / lMu, lMu };
}
