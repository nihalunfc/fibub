// Magnetic reconnection: Sweet-Parker, Petschek, plasmoid and collisionless (Hall) rates from plasma parameters, the
// Ji and Daughton (2011) phase diagram, the Harris sheet, resistive tearing of a Harris sheet (FKR and Coppi
// asymptotes plus a numerical eigenvalue solver of the linear reduced-MHD equations), and a small 2D reduced-MHD
// reconnection run (pseudo-spectral, doubly periodic, double Harris sheet). SI units for the plasma part; the tearing
// and the run use units of the sheet half-width a, the Alfven speed v_A and tau_A = a / v_A. No DOM.
// Sources: Sweet 1958, Parker 1957; Petschek 1964 (max rate pi / (8 ln S)); Furth, Killeen and Rosenbluth 1963 (FKR);
// Coppi et al. 1976 (large Delta'); Loureiro, Schekochihin and Cowley 2007, Bhattacharjee et al. 2009 (plasmoid
// instability, S_c ~ 1e4, rate ~ 0.01); Birn et al. 2001 (GEM challenge, Hall rate ~ 0.1); Ji and Daughton 2011,
// Phys. Plasmas 18, 111207 (phase diagram); Harris 1962. Spitzer resistivity and Coulomb log from phplasma.ts (NRL).
import { C, plasma } from './phplasma.ts';
import { fft2 } from './latticefft.ts';

export { C };
/** FKR coefficient [Gamma(1/4) / (2 pi Gamma(3/4))]^(4/5). */
export const FKR_COEF = Math.pow(3.6256099082219083 / (2 * Math.PI * 1.2254167024651776), 0.8);

export type PlasmaInput = { B: number; n: number; Te: number; Ti: number; L: number; A: number; eta?: number; Sc?: number };
export type Regime = 'sp' | 'plasmoid' | 'hall' | 'hybrid';
export const REGIME_NAME: Record<Regime, string> = {
  sp: 'collisional Sweet-Parker', plasmoid: 'collisional plasmoid chain', hall: 'collisionless (Hall), single X-line', hybrid: 'collisionless, many X-lines (plasmoids reaching kinetic scales)',
};

/** Rates and scales for a current sheet of length L (m) in a plasma (n in m^-3, temperatures in eV, B in T). */
export function sheet(p: PlasmaInput) {
  const pl = plasma({ ne: p.n, Te: p.Te, Ti: p.Ti, B: p.B, A: p.A, Z: 1 });
  const eta = p.eta && p.eta > 0 ? p.eta : pl.etaSpitzer; // Ohm m
  const D = eta / C.mu0; // magnetic diffusivity m^2/s
  const vA = pl.vA, S = p.L * vA / D, Sc = p.Sc && p.Sc > 0 ? p.Sc : 1e4;
  const tauA = p.L / vA, tauR = p.L * p.L / D, di = pl.skinI, de = pl.skinE, rhoS = Math.sqrt(p.Te * C.e / pl.mi) / pl.wci;
  const spRate = 1 / Math.sqrt(S), dSP = p.L / Math.sqrt(S), petschek = Math.PI / (8 * Math.log(S));
  // Ji and Daughton 2011: Sweet-Parker if S < S_c and delta_SP > d_i; Hall if delta_SP < d_i; for S > S_c the
  // critical plasmoid sheets have length L_c = L S_c / S and width delta_c = L_c S_c^(-1/2).
  const dc = p.L * Math.sqrt(Sc) / S;
  let regime: Regime;
  if (S < Sc) regime = dSP > di ? 'sp' : 'hall'; else regime = dc > di ? 'plasmoid' : 'hybrid';
  const rate = regime === 'sp' ? spRate : regime === 'plasmoid' ? 0.01 : 0.1;
  const vin = rate * vA, E = vin * p.B, flux = p.B * p.B / C.mu0 * vin; // inflow Poynting flux W/m^2
  return {
    pl, eta, D, vA, S, Sc, tauA, tauR, di, de, rhoS, lambda: p.L / di, spRate, dSP, tauSP: tauA * Math.sqrt(S), petschek,
    dc, regime, rate, vin, E, flux, tRec: tauA / rate, nPlasmoids: S > Sc ? S / Sc : 0, plasmoidGrowth: Math.pow(S, 0.25) / tauA,
    beta: pl.beta, mfp: pl.mfpE,
  };
}

/** Harris sheet: B_y = B0 tanh(x/a), n = n0 sech^2(x/a) + n_b; pressure balance n0 k (Te + Ti) = B0^2 / (2 mu0). */
export function harris(B0: number, Te: number, Ti: number, a: number) {
  const n0 = B0 * B0 / (2 * C.mu0) / ((Te + Ti) * C.e), J0 = B0 / (C.mu0 * a);
  return { n0, J0, vDrift: J0 / (n0 * C.e), pMag: B0 * B0 / (2 * C.mu0) };
}

/** Tearing of the Harris sheet B = tanh(x): Delta' a = 2 (1/(ka) - ka). */
export const deltaPrime = (ka: number) => 2 * (1 / ka - ka);
/** FKR constant-psi growth rate gamma tau_A (small Delta' delta). */
export const fkr = (ka: number, S: number) => { const d = deltaPrime(ka); return d > 0 ? FKR_COEF * Math.pow(d, 0.8) * Math.pow(ka, 0.4) * Math.pow(S, -0.6) : 0; };
/** Coppi (large Delta') growth rate gamma tau_A = (ka)^(2/3) S^(-1/3). */
export const coppi = (ka: number, S: number) => (ka < 1 ? Math.pow(ka, 2 / 3) * Math.pow(S, -1 / 3) : 0);

// ---------- banded LU with partial pivoting ----------
class Band {
  n: number; kl: number; ku: number; W: number; a: Float64Array; piv: Int32Array;
  constructor(n: number, kl: number, ku: number) { this.n = n; this.kl = kl; this.ku = ku; this.W = 2 * kl + ku + 1; this.a = new Float64Array(n * this.W); this.piv = new Int32Array(n); }
  idx(i: number, j: number) { return i * this.W + (j - i + this.kl); }
  set(i: number, j: number, v: number) { this.a[this.idx(i, j)] += v; }
  factor() {
    const { n, kl, ku, a } = this, U = kl + ku;
    for (let k = 0; k < n; k++) {
      let p = k, m = Math.abs(a[this.idx(k, k)]);
      for (let i = k + 1; i <= Math.min(n - 1, k + kl); i++) { const v = Math.abs(a[this.idx(i, k)]); if (v > m) { m = v; p = i; } }
      this.piv[k] = p; if (m === 0) throw new Error('singular matrix');
      const jm = Math.min(n - 1, k + U);
      if (p !== k) for (let j = k; j <= jm; j++) { const x = this.idx(k, j), y = this.idx(p, j), t = a[x]; a[x] = a[y]; a[y] = t; }
      const d = a[this.idx(k, k)];
      for (let i = k + 1; i <= Math.min(n - 1, k + kl); i++) {
        const f = a[this.idx(i, k)] / d; a[this.idx(i, k)] = f; if (f === 0) continue;
        for (let j = k + 1; j <= jm; j++) a[this.idx(i, j)] -= f * a[this.idx(k, j)];
      }
    }
  }
  solve(b: Float64Array): Float64Array {
    const { n, kl, ku, a } = this, U = kl + ku, x = Float64Array.from(b);
    for (let k = 0; k < n; k++) { const p = this.piv[k]; if (p !== k) { const t = x[k]; x[k] = x[p]; x[p] = t; } for (let i = k + 1; i <= Math.min(n - 1, k + kl); i++) x[i] -= a[this.idx(i, k)] * x[k]; }
    for (let i = n - 1; i >= 0; i--) { let s = x[i]; for (let j = i + 1; j <= Math.min(n - 1, i + U); j++) s -= a[this.idx(i, j)] * x[j]; x[i] = s / a[this.idx(i, i)]; }
    return x;
  }
}

export type TearingResult = { gamma: number; x: number[]; psi: number[]; chi: number[]; iters: number; converged: boolean };
/**
 * Growth rate gamma tau_A of the resistive tearing mode of B_y = tanh(x) at wavenumber ka and Lundquist number S
 * (based on a), from the linear reduced-MHD equations
 *   gamma psi = k B chi + (1/S)(psi'' - k^2 psi),   gamma (chi'' - k^2 chi) = -k [B (psi'' - k^2 psi) - B'' psi]
 * (phi = -i chi), second-order finite differences on a stretched grid and shift-invert inverse iteration.
 */
export function tearing(ka: number, S: number, o: { N?: number; guess?: number } = {}): TearingResult | null {
  if (!(ka > 0 && ka < 1) || !(S > 0)) return null;
  const N = o.N ?? 801, Lx = Math.max(12, 10 / ka), eta = 1 / S, k = ka;
  const g0 = o.guess ?? Math.max(1e-12, Math.min(fkr(ka, S), coppi(ka, S)));
  // stretched grid: spacing near 0 about a tenth of the resistive layer width
  const delta = Math.max(1e-4, Math.pow(g0 * eta / (k * k), 0.25)), h0 = delta / 12;
  const alpha = Math.max(0.5, Math.asinh(Lx * 2 / ((N + 1) * h0)) ); // dx/ds at s = 0 is Lx alpha / sinh(alpha)
  let al = alpha; for (let it = 0; it < 60; it++) { const f = Lx * al / Math.sinh(al) * 2 / (N + 1) - h0; const df = Lx * (Math.sinh(al) - al * Math.cosh(al)) / (Math.sinh(al) ** 2) * 2 / (N + 1); const nx = al - f / df; if (!Number.isFinite(nx) || nx <= 0.01) break; if (Math.abs(nx - al) < 1e-10) { al = nx; break; } al = nx; }
  const xs = new Float64Array(N + 2); for (let i = 0; i < N + 2; i++) { const s = -1 + 2 * i / (N + 1); xs[i] = Lx * Math.sinh(al * s) / Math.sinh(al); }
  const n = 2 * N;
  // second derivative weights at interior point i (1..N)
  const wts = (i: number) => { const hm = xs[i] - xs[i - 1], hp = xs[i + 1] - xs[i]; return [2 / (hm * (hm + hp)), -2 / (hm * hp), 2 / (hp * (hm + hp))]; };
  const B = (x: number) => Math.tanh(x), B2 = (x: number) => { const s = 1 / Math.cosh(x); return -2 * s * s * Math.tanh(x); };
  const build = (sigma: number) => {
    const M = new Band(n, 3, 3);
    for (let i = 1; i <= N; i++) {
      const [wm, w0, wp] = wts(i), r = 2 * (i - 1), x = xs[i], b = B(x);
      // psi row: eta (L psi) - sigma psi + k B chi
      if (i > 1) M.set(r, r - 2, eta * wm); M.set(r, r, eta * (w0 - k * k) - sigma); if (i < N) M.set(r, r + 2, eta * wp); M.set(r, r + 1, k * b);
      // chi row: -k (B L psi - B'' psi) - sigma L chi
      const c = r + 1;
      if (i > 1) M.set(c, r - 2, -k * b * wm); M.set(c, r, -k * (b * (w0 - k * k) - B2(x))); if (i < N) M.set(c, r + 2, -k * b * wp);
      if (i > 1) M.set(c, c - 2, -sigma * wm); M.set(c, c, -sigma * (w0 - k * k)); if (i < N) M.set(c, c + 2, -sigma * wp);
    }
    M.factor(); return M;
  };
  const applyM = (v: Float64Array) => { const out = new Float64Array(n); for (let i = 1; i <= N; i++) { const r = 2 * (i - 1), [wm, w0, wp] = wts(i); out[r] = v[r]; out[r + 1] = (i > 1 ? wm * v[r - 1] : 0) + (w0 - k * k) * v[r + 1] + (i < N ? wp * v[r + 3] : 0); } return out; };
  // start: even psi (sech-like), odd chi
  let v = new Float64Array(n); for (let i = 1; i <= N; i++) { const x = xs[i]; v[2 * (i - 1)] = Math.exp(-k * Math.abs(x)); v[2 * (i - 1) + 1] = Math.tanh(x / delta) * Math.exp(-k * Math.abs(x)); }
  let sigma = g0 * 1.3, lam = sigma, iters = 0, conv = false;
  for (let round = 0; round < 6 && !conv; round++) {
    let M: Band; try { M = build(sigma); } catch { sigma *= 1.001; continue; }
    let prev = NaN;
    for (let it = 0; it < 40; it++) {
      iters++;
      const w = M.solve(applyM(v)); let vv = 0, vw = 0, ww = 0; for (let j = 0; j < n; j++) { vv += v[j] * v[j]; vw += v[j] * w[j]; ww += w[j] * w[j]; }
      lam = sigma + vv / vw; const nw = Math.sqrt(ww); for (let j = 0; j < n; j++) v[j] = w[j] / nw;
      if (Math.abs(lam - prev) < 1e-10 * Math.abs(lam)) { conv = round > 0 || it > 3; break; }
      prev = lam;
    }
    if (!Number.isFinite(lam)) return null;
    sigma = lam * (1 + 1e-7);
  }
  const x: number[] = [], psi: number[] = [], chi: number[] = []; let pm = 0;
  for (let i = 1; i <= N; i++) pm = Math.max(pm, Math.abs(v[2 * (i - 1)]));
  const sgn = v[2 * ((N - 1) >> 1)] < 0 ? -1 : 1;
  for (let i = 1; i <= N; i++) { x.push(xs[i]); psi.push(sgn * v[2 * (i - 1)] / pm); chi.push(sgn * v[2 * (i - 1) + 1] / pm); }
  return { gamma: lam, x, psi, chi, iters, converged: conv };
}

/** Fastest-growing mode from the numerical solver: golden-section search in log(ka). */
export function fastest(S: number, N = 801): { ka: number; gamma: number } | null {
  let a = Math.log(Math.max(0.01, 0.3 * Math.pow(S, -0.25))), b = Math.log(0.95);
  const f = (lk: number) => { const r = tearing(Math.exp(lk), S, { N }); return r && r.gamma > 0 ? -r.gamma : 0; };
  const gr = (Math.sqrt(5) - 1) / 2; let c = b - gr * (b - a), d = a + gr * (b - a), fc = f(c), fd = f(d);
  for (let i = 0; i < 28; i++) { if (fc < fd) { b = d; d = c; fd = fc; c = b - gr * (b - a); fc = f(c); } else { a = c; c = d; fc = fd; d = a + gr * (b - a); fd = f(d); } }
  const lk = (a + b) / 2, g = -f(lk); return g > 0 ? { ka: Math.exp(lk), gamma: g } : null;
}

// ---------- 2D reduced MHD run ----------
export type SimOpts = { N: number; S: number; Pm: number; ka: number; amp: number; dt?: number };
/**
 * Doubly periodic box with a double Harris sheet B_y0(x) = tanh((x - Lx/4)/a) - tanh((x - 3Lx/4)/a) - 1, a = 1.
 * Box: Ly = 2 pi / ka, Lx = Ly (square). Fields: flux psi (B = grad psi x z), stream function phi (v = grad phi x z),
 * vorticity w = -lap phi, current J = -lap psi. Equations: d psi/dt + v.grad psi = eta lap(psi - psi0),
 * d w/dt + v.grad w = B.grad J + nu lap w. Pseudo-spectral with 2/3 dealiasing, integrating factor for the
 * diffusion and second-order Runge-Kutta (Heun).
 */
export class ReducedMHD {
  N: number; Lx: number; Ly: number; eta: number; nu: number; dt: number; t = 0;
  kx: Float64Array; ky: Float64Array; k2: Float64Array; mask: Uint8Array;
  p1r: Float64Array; p1i: Float64Array; wr: Float64Array; wi: Float64Array; // perturbation flux and vorticity in Fourier space
  p0r: Float64Array; p0i: Float64Array; // equilibrium flux in Fourier space
  hist: { t: number; flux: number; ekin: number }[] = [];
  private tmp: Float64Array[];
  constructor(o: SimOpts) {
    const N = this.N = o.N; this.Ly = 2 * Math.PI / o.ka; this.Lx = this.Ly; this.eta = 1 / o.S; this.nu = this.eta * o.Pm;
    const NN = N * N; this.kx = new Float64Array(NN); this.ky = new Float64Array(NN); this.k2 = new Float64Array(NN); this.mask = new Uint8Array(NN);
    const kc = N / 3;
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const mi = i <= N / 2 ? i : i - N, mj = j <= N / 2 ? j : j - N, id = j * N + i;
      this.kx[id] = 2 * Math.PI * mi / this.Lx; this.ky[id] = 2 * Math.PI * mj / this.Ly; this.k2[id] = this.kx[id] ** 2 + this.ky[id] ** 2;
      this.mask[id] = Math.abs(mi) < kc && Math.abs(mj) < kc && !(i === N / 2 || j === N / 2) ? 1 : 0;
    }
    const dx = this.Lx / N; this.dt = o.dt ?? Math.min(1.2 / (2 * Math.PI * (N / 3) / this.Lx), 0.1);
    this.tmp = Array.from({ length: 12 }, () => new Float64Array(NN));
    // equilibrium B_y0(x) -> psi0 with B_y = -d psi / dx -> psi0_hat = -B_hat / (i kx) = i B_hat / kx
    const br = new Float64Array(NN), bi = new Float64Array(NN);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = i * dx; br[j * N + i] = Math.tanh(x - this.Lx / 4) - Math.tanh(x - 3 * this.Lx / 4) - 1; }
    fft2(br, bi, N);
    this.p0r = new Float64Array(NN); this.p0i = new Float64Array(NN);
    for (let id = 0; id < NN; id++) if (this.kx[id] !== 0 && this.mask[id]) { this.p0r[id] = -bi[id] / this.kx[id]; this.p0i[id] = br[id] / this.kx[id]; }
    // perturbation: psi1 = amp cos(ky y) exp(-(x - x_s)^2 / 2) at both sheets (tearing-like)
    this.p1r = new Float64Array(NN); this.p1i = new Float64Array(NN); this.wr = new Float64Array(NN); this.wi = new Float64Array(NN);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = i * dx, y = j * this.Ly / N; this.p1r[j * N + i] = o.amp * Math.cos(2 * Math.PI * y / this.Ly) * (Math.exp(-((x - this.Lx / 4) ** 2) / 2) + Math.exp(-((x - 3 * this.Lx / 4) ** 2) / 2)); }
    fft2(this.p1r, this.p1i, N); for (let id = 0; id < NN; id++) if (!this.mask[id]) { this.p1r[id] = 0; this.p1i[id] = 0; }
    this.record();
  }
  /** Real-space derivative d/dx (dir 0) or d/dy (dir 1) of a spectral field times factor f(k2), into out. */
  private deriv(sr: Float64Array, si: Float64Array, dir: 0 | 1, pow: number, out: Float64Array, scratch: Float64Array) {
    const k = dir === 0 ? this.kx : this.ky, NN = sr.length;
    for (let id = 0; id < NN; id++) { const f = (pow === 0 ? 1 : pow > 0 ? this.k2[id] : (this.k2[id] > 0 ? 1 / this.k2[id] : 0)) * k[id]; out[id] = -si[id] * f; scratch[id] = sr[id] * f; }
    fft2(out, scratch, this.N, true);
  }
  /** Right-hand sides (nonlinear terms) in Fourier space for flux psi = psi0 + psi1 and vorticity. */
  private rhs(p1r: Float64Array, p1i: Float64Array, wr: Float64Array, wi: Float64Array, out: Float64Array[]) {
    const NN = p1r.length, T = this.tmp, pr = T[10], pi = T[11];
    for (let id = 0; id < NN; id++) { pr[id] = this.p0r[id] + p1r[id]; pi[id] = this.p0i[id] + p1i[id]; }
    const [phx, phy, psx, psy, wx, wy, jx, jy, sc] = T;
    // phi_hat = w_hat / k2 ; J_hat = k2 psi_hat
    this.deriv(wr, wi, 0, -1, phx, sc); this.deriv(wr, wi, 1, -1, phy, sc);
    this.deriv(pr, pi, 0, 0, psx, sc); this.deriv(pr, pi, 1, 0, psy, sc);
    this.deriv(wr, wi, 0, 0, wx, sc); this.deriv(wr, wi, 1, 0, wy, sc);
    this.deriv(pr, pi, 0, 1, jx, sc); this.deriv(pr, pi, 1, 1, jy, sc);
    // v = (dphi/dy, -dphi/dx), B = (dpsi/dy, -dpsi/dx)
    const [ar, ai, br, bi] = out;
    for (let id = 0; id < NN; id++) {
      const vx = phy[id], vy = -phx[id], bx = psy[id], by = -psx[id];
      ar[id] = -(vx * psx[id] + vy * psy[id]); ai[id] = 0;
      br[id] = -(vx * wx[id] + vy * wy[id]) + (bx * jx[id] + by * jy[id]); bi[id] = 0;
    }
    fft2(ar, ai, this.N); fft2(br, bi, this.N);
    for (let id = 0; id < NN; id++) if (!this.mask[id]) { ar[id] = ai[id] = br[id] = bi[id] = 0; }
  }
  private bufs: Float64Array[] = [];
  /** Advance n steps (fourth-order Runge-Kutta with an integrating factor for resistivity and viscosity). */
  step(n = 1) {
    const NN = this.N * this.N, dt = this.dt;
    if (this.bufs.length === 0) this.bufs = Array.from({ length: 24 }, () => new Float64Array(NN));
    const B = this.bufs, K = [B.slice(0, 4), B.slice(4, 8), B.slice(8, 12), B.slice(12, 16)], U = B.slice(16, 20);
    const ep = new Float64Array(NN), ev = new Float64Array(NN), ep2 = new Float64Array(NN), ev2 = new Float64Array(NN);
    for (let id = 0; id < NN; id++) { ep[id] = Math.exp(-this.eta * this.k2[id] * dt); ev[id] = Math.exp(-this.nu * this.k2[id] * dt); ep2[id] = Math.sqrt(ep[id]); ev2[id] = Math.sqrt(ev[id]); }
    const u = [this.p1r, this.p1i, this.wr, this.wi], E = [ep, ep, ev, ev], E2 = [ep2, ep2, ev2, ev2];
    for (let s = 0; s < n; s++) {
      this.rhs(u[0], u[1], u[2], u[3], K[0]);
      for (let f = 0; f < 4; f++) for (let id = 0; id < NN; id++) U[f][id] = E2[f][id] * (u[f][id] + 0.5 * dt * K[0][f][id]);
      this.rhs(U[0], U[1], U[2], U[3], K[1]);
      for (let f = 0; f < 4; f++) for (let id = 0; id < NN; id++) U[f][id] = E2[f][id] * u[f][id] + 0.5 * dt * K[1][f][id];
      this.rhs(U[0], U[1], U[2], U[3], K[2]);
      for (let f = 0; f < 4; f++) for (let id = 0; id < NN; id++) U[f][id] = E[f][id] * u[f][id] + dt * E2[f][id] * K[2][f][id];
      this.rhs(U[0], U[1], U[2], U[3], K[3]);
      for (let f = 0; f < 4; f++) for (let id = 0; id < NN; id++) u[f][id] = E[f][id] * u[f][id] + dt / 6 * (E[f][id] * K[0][f][id] + 2 * E2[f][id] * (K[1][f][id] + K[2][f][id]) + K[3][f][id]);
      this.t += dt;
    }
    this.record();
  }
  /** Real-space field: 'psi' (total flux), 'J' (current), 'w' (vorticity). Row j = y, column i = x. */
  field(kind: 'psi' | 'J' | 'w'): Float64Array {
    const NN = this.N * this.N, r = new Float64Array(NN), im = new Float64Array(NN);
    for (let id = 0; id < NN; id++) {
      if (kind === 'w') { r[id] = this.wr[id]; im[id] = this.wi[id]; }
      else { const f = kind === 'J' ? this.k2[id] : 1; r[id] = (this.p0r[id] + this.p1r[id]) * f; im[id] = (this.p0i[id] + this.p1i[id]) * f; }
    }
    fft2(r, im, this.N, true); return r;
  }
  /** Reconnected flux at the first sheet: max minus min of psi along the line x = Lx/4 (twice the m = 1 amplitude early on). */
  reconnected(): number {
    const N = this.N, psi = this.field('psi'), i = Math.round(N / 4); let lo = Infinity, hi = -Infinity;
    for (let j = 0; j < N; j++) { const v = psi[j * N + i]; lo = Math.min(lo, v); hi = Math.max(hi, v); }
    return hi - lo;
  }
  kinetic(): number { let e = 0; const NN = this.N * this.N; for (let id = 0; id < NN; id++) if (this.k2[id] > 0) e += (this.wr[id] ** 2 + this.wi[id] ** 2) / this.k2[id]; return 0.5 * e / (NN * NN) * this.Lx * this.Ly; }
  private record() { this.hist.push({ t: this.t, flux: this.reconnected(), ekin: this.kinetic() }); }
  /** Growth rate from a least-squares fit of ln(flux) over the window where flux is between lo and hi. */
  growth(lo = 3e-3, hi = 3e-2): number | null {
    const pts = this.hist.filter((h) => h.flux > lo && h.flux < hi && h.t > 5);
    if (pts.length < 5) return null;
    let sx = 0, sy = 0, sxx = 0, sxy = 0; for (const p of pts) { const y = Math.log(p.flux); sx += p.t; sy += y; sxx += p.t * p.t; sxy += p.t * y; }
    const n = pts.length; return (n * sxy - sx * sy) / (n * sxx - sx * sx);
  }
}

export const PRESETS: { id: string; name: string; v: PlasmaInput; note: string }[] = [
  { id: 'flare', name: 'Solar flare current sheet', v: { B: 0.01, n: 1e16, Te: 100, Ti: 100, L: 1e7, A: 1 }, note: 'Corona: 100 G, 10¹⁰ cm⁻³, about 1 MK, a 10 000 km sheet. Illustrative values.' },
  { id: 'tail', name: "Earth's magnetotail", v: { B: 20e-9, n: 3e5, Te: 600, Ti: 3000, L: 6.4e7, A: 1 }, note: '20 nT lobe field, 0.3 cm⁻³, hot plasma sheet, about 10 Earth radii. Illustrative values.' },
  { id: 'mrx', name: 'Laboratory experiment (MRX-like)', v: { B: 0.03, n: 5e19, Te: 8, Ti: 8, L: 0.3, A: 1 }, note: 'A small laboratory plasma: 300 G, 5 × 10¹³ cm⁻³, 8 eV, 30 cm. Illustrative values.' },
  { id: 'tokamak', name: 'Tokamak sawtooth crash', v: { B: 0.3, n: 5e19, Te: 3000, Ti: 3000, L: 1, A: 2 }, note: 'Poloidal-scale field 0.3 T, deuterium, 3 keV, 1 m. Illustrative values.' },
];
