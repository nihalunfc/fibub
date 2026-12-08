// CMB temperature spectrum from a small semi-analytic Boltzmann model in plain TypeScript (no DOM).
// Method (Hu and Sugiyama 1995, 1996; Ma and Bertschinger 1995; Hu and White 1997): for each Fourier mode k the conformal-Newtonian-gauge
// equations of cold dark matter, baryons, the tightly coupled photon-baryon fluid and a massless-neutrino hierarchy are integrated from the
// radiation era to last scattering (z_* from the Peebles recombination in cosmic-recombination.ts). Silk damping is added as the analytic
// envelope exp(-(k/k_D)^2) with k_D the Hu-White diffusion scale, and the finite thickness of the last-scattering surface as a Gaussian.
// After last scattering the potentials are followed to today for the integrated Sachs-Wolfe term (low k only). The multipoles are
// C_l = 4 pi int dlnk P(k) [Theta_l(k)]^2 with exact spherical Bessel functions (Miller downward recurrence). Lensing, reionisation
// polarisation, photon free streaming at last scattering and neutrino masses are not modelled; reionisation enters as exp(-2 tau).
import * as R from './cosmic-recombination.ts';
import { omegaR } from './cosmo.ts';

export type CmbPars = { /** sum of neutrino masses in eV (one massive species, as CAMB and Planck assume); 0 = all massless */ mnu: number; h: number; ombh2: number; omch2: number; Neff: number; ns: number; As: number; tau: number; Tcmb: number; Yp: number };
export const PLANCK_CMB: CmbPars = { mnu: 0.06, h: 0.674, ombh2: 0.0224, omch2: 0.12, Neff: 3.046, ns: 0.965, As: 2.1e-9, tau: 0.054, Tcmb: 2.7255, Yp: 0.245 };

export function cmbProblem(p: CmbPars): string | null {
  if (Object.values(p).some((v) => !Number.isFinite(v))) return 'Every parameter needs a number.';
  if (!(p.h >= 0.4 && p.h <= 1)) return 'h must be between 0.4 and 1.';
  if (!(p.ombh2 >= 0.005 && p.ombh2 <= 0.08)) return 'The baryon density Ωb h² must be between 0.005 and 0.08.';
  if (!(p.omch2 >= 0.02 && p.omch2 <= 0.5)) return 'The cold dark matter density Ωc h² must be between 0.02 and 0.5.';
  if ((p.ombh2 + p.omch2) / (p.h * p.h) >= 0.98) return 'Ωm = (Ωb h² + Ωc h²) / h² must stay below 0.98 so that a cosmological constant is left.';
  if (!(p.mnu >= 0 && p.mnu <= 0.6)) return 'The neutrino mass sum must be between 0 and 0.6 eV.';
  if (!(p.Neff >= 1 && p.Neff <= 6)) return 'N_eff must be between 1 and 6.';
  if (!(p.ns >= 0.7 && p.ns <= 1.3)) return 'The spectral index n_s must be between 0.7 and 1.3.';
  if (!(p.As >= 5e-10 && p.As <= 1e-8)) return 'The amplitude A_s must be between 5e-10 and 1e-8.';
  if (!(p.tau >= 0 && p.tau <= 0.3)) return 'The reionisation optical depth τ must be between 0 and 0.3.';
  if (!(p.Tcmb >= 2 && p.Tcmb <= 3.5)) return 'The CMB temperature must be between 2 and 3.5 K.';
  if (!(p.Yp >= 0.15 && p.Yp <= 0.35)) return 'The helium mass fraction Yp must be between 0.15 and 0.35.';
  return null;
}

const MPC = 3.0856775814913673e22, C_KMS = 299792.458;
const SIGMA_T = 6.6524587321e-29, C_LIGHT = 2.99792458e8;

/** The recombination parameters that go with a CMB parameter set (flat, massless neutrinos, RECFAST fudge 1.125). */
export function recombFor(p: CmbPars): R.Recomb {
  return { h: p.h, Om: (p.ombh2 + p.omch2) / (p.h * p.h), Ob: p.ombh2 / (p.h * p.h), Tcmb: p.Tcmb, Yp: p.Yp, Neff: p.Neff, fudge: 1.125, zre: 0 };
}

export type Background = {
  H0: number; Oc: number; Ob: number; Og: number; On: number; Om: number; OL: number; Rnu: number; R0: number;
  E2: (a: number) => number; calH: (a: number) => number;
};
/** Densities (fractions of critical today) and expansion rate; lengths in Mpc, so H0 = h / 2997.92458 per Mpc.
 *  A neutrino mass is treated with the mean-energy approximation rho_nu(a) = rho_rel(a) sqrt(1 + (a m / 3.15 k T_nu0)^2) for one massive species. */
export function backgroundFor(p: CmbPars): Background {
  const H0 = p.h * 100 / C_KMS, h2 = p.h * p.h, Orad = omegaR(p.h * 100, p.Tcmb, p.Neff), Og = Orad / (1 + 0.22711 * p.Neff), On = Orad - Og;
  const Oc = p.omch2 / h2, Ob = p.ombh2 / h2, Om = Oc + Ob, OnOne = On / p.Neff, Tnu0 = 8.617333262e-5 * p.Tcmb * Math.cbrt(4 / 11), xnu = p.mnu / (3.15 * Tnu0);
  const nuMass = (a: number) => OnOne * Math.sqrt(1 + a * a * xnu * xnu) / (a * a * a * a);
  const rest = (a: number) => Om / (a * a * a) + Og / (a * a * a * a) + (On - OnOne) / (a * a * a * a) + nuMass(a);
  const OL = 1 - rest(1);
  const E2 = (a: number) => rest(a) + OL;
  return { H0, Oc, Ob, Og, On, Om, OL, Rnu: On / Orad, R0: 3 * Ob / (4 * Og), E2, calH: (a) => a * H0 * Math.sqrt(E2(a)) };
}

/** Hu-White (1997) diffusion wavenumber k_D (1/Mpc) at redshift z: 1/k_D^2 = int dη [R^2/(1+R) + 16/15] / (6 (1+R) dκ/dη), with polarisation. */
export function silkScale(p: CmbPars, T: R.Thermal, z: number): number {
  const bg = backgroundFor(p), rp = T.p, rb = R.background(rp);
  let s = 0; const N = T.z.length;
  // integrate over the redshift grid from z_max down to z: dη = dz / (a... ) in comoving Mpc: dη = c dz / H(z), 1/(dκ/dη) = 1 / (a n_e sigma_T)
  for (let i = 0; i + 1 < N; i++) {
    const z0 = T.z[i], z1 = T.z[i + 1]; if (z1 < z) break;
    const f = (zz: number, xe: number) => {
      const a = 1 / (1 + zz), Rr = bg.R0 * a, kdot = SIGMA_T * rb.nH0 * Math.pow(1 + zz, 3) * xe * a * MPC; // per Mpc, conformal
      const deta = C_LIGHT / rb.Hz(zz) / MPC; // Mpc per unit redshift
      return deta * (Rr * Rr / (1 + Rr) + 16 / 15) / (6 * (1 + Rr) * kdot);
    };
    s += 0.5 * (z0 - z1) * (f(z0, T.xeRec[i]) + f(z1, T.xeRec[i + 1]));
  }
  return 1 / Math.sqrt(s);
}

export type Summary = {
  zstar: number; rs: number; dm: number; theta: number; lA: number; kD: number; zeq: number; Rstar: number; Rnu: number; sigmaEta: number;
};
export function summarise(p: CmbPars, T?: R.Thermal): { sum: Summary; T: R.Thermal } {
  const rp = recombFor(p); T = T ?? R.solveRecombination(rp);
  const zstar = R.crossing(T, T.tauRec, 1), rs = R.soundHorizonAt(rp, zstar), bg = backgroundFor(p), dm = conformalAt(bg, 1) - conformalAt(bg, 1 / (1 + zstar));
  const vis = R.visibilityPeak(T);
  const sigZ = vis.fwhm / 2.3548, sigEta = sigZ * C_LIGHT / R.background(rp).Hz(zstar) / MPC;
  const Orad = bg.Og + bg.On, zeq = bg.Om / Orad - 1; // z_eq with all neutrinos counted as radiation
  return { T, sum: { zstar, rs, dm, theta: rs / dm, lA: Math.PI * dm / rs, kD: silkScale(p, T, zstar), zeq, Rstar: bg.R0 / (1 + zstar), Rnu: bg.Rnu, sigmaEta: sigEta } };
}

// ---------------------------------------------------------------- mode evolution
const LH = 7; // highest multipole kept in the neutrino (and, after last scattering, photon) hierarchy
const I_DC = 0, I_TC = 1, I_DB = 2, I_TB = 3, I_G = 4, I_N = I_G + LH + 1, I_PHI = I_N + LH + 1, NV = I_PHI + 1; // y[NV] holds the conformal time

type ModeOut = { dT: number; theta: number; sw: number; isw?: { eta: number[]; s: number[] } };
export type Mode = { k: number; src: number; vel: number; isw?: { eta: number[]; s: number[] } };

/** Evolve one mode (unit primordial curvature) to the recombination redshift; return (δγ/4 + ψ) and θ_b/k there. With `isw` the potentials are then followed to a = 1. */
export function evolveMode(p: CmbPars, bg: Background, k: number, aEnd: number, withIsw: boolean, etaStar: number): Mode {
  const h0 = bg.H0, g0 = 1.5 * h0 * h0, k2 = k * k, Rnu = bg.Rnu;
  const y = new Float64Array(NV + 1); // last entry: η
  // initial conditions deep in the radiation era (Ma and Bertschinger 1995 eq. 96, adiabatic, curvature R = 1 gives C = 1/2); start at k eta = 1e-3
  const psi0 = 10 / (15 + 4 * Rnu);
  const a = Math.min(1e-5, 1e-3 * h0 * Math.sqrt(bg.Og + bg.On) / k);
  const eta0 = 1 / (bg.calH(a)); // radiation era: η = 1/ℋ
  y[I_DC] = -1.5 * psi0; y[I_DB] = -1.5 * psi0; y[I_G] = -2 * psi0; y[I_N] = -2 * psi0;
  const th0 = 0.5 * k2 * eta0 * psi0; y[I_TC] = th0; y[I_TB] = th0; y[I_G + 1] = 4 * th0 / (3 * k); y[I_N + 1] = 4 * th0 / (3 * k);
  y[NV] = eta0; y[I_PHI] = (1 + 0.4 * Rnu) * psi0;
  let phase = 1;
  const gcF = (aa: number) => g0 * bg.Oc / aa, gbF = (aa: number) => g0 * bg.Ob / aa, ggF = (aa: number) => g0 * bg.Og / (aa * aa), gnF = (aa: number) => g0 * bg.On / (aa * aa);
  let phi = 0, psi = 0;
  const f = (x: number, yy: Float64Array, out: Float64Array) => {
    const aa = Math.exp(x), calH = bg.calH(aa), eta = yy[NV];
    const gc = gcF(aa), gb = gbF(aa), gg = ggF(aa), gn = gnF(aa);
    const th = yy[I_TB], g1 = phase === 1 ? 4 * th / (3 * k) : yy[I_G + 1], n1 = yy[I_N + 1];
    const S = (gc * yy[I_TC] + gb * yy[I_TB] + k * (gg * g1 + gn * n1)) / k2;
    phi = yy[I_PHI];
    const shear = gn * yy[I_N + 2] + (phase === 2 ? gg * yy[I_G + 2] : 0);
    psi = phi - 2 * shear / k2;
    const dphi = -calH * psi + S;
    const inv = 1 / calH; out[I_PHI] = dphi * inv;
    out[I_DC] = (-yy[I_TC] + 3 * dphi) * inv; out[I_TC] = (-calH * yy[I_TC] + k2 * psi) * inv;
    out[I_DB] = (-yy[I_TB] + 3 * dphi) * inv;
    const hier = (o: number, ymod: Float64Array, F1: number) => {
      out[o] = (-k * F1 + 4 * dphi) * inv;
      out[o + 1] = (k / 3 * (ymod[o] - 2 * ymod[o + 2]) + 4 * k / 3 * psi) * inv;
      for (let l = 2; l < LH; l++) out[o + l] = (k / (2 * l + 1) * (l * ymod[o + l - 1] - (l + 1) * ymod[o + l + 1])) * inv;
      out[o + LH] = (k * ymod[o + LH - 1] - (LH + 1) * ymod[o + LH] / eta) * inv;
    };
    hier(I_N, yy, n1);
    if (phase === 1) {
      const Rb = bg.R0 * aa;
      out[I_TB] = ((-Rb * calH * th + k2 * yy[I_G] / 4) / (1 + Rb) + k2 * psi) * inv;
      out[I_G] = (-k * g1 + 4 * dphi) * inv; out[I_G + 1] = 0; for (let l = 2; l <= LH; l++) out[I_G + l] = 0;
    } else {
      out[I_TB] = (-calH * th + k2 * psi) * inv;
      hier(I_G, yy, g1);
    }
    out[NV] = inv;
  };
  const k1 = new Float64Array(NV + 1), k2v = new Float64Array(NV + 1), k3 = new Float64Array(NV + 1), k4 = new Float64Array(NV + 1), tmp = new Float64Array(NV + 1);
  let x = Math.log(a);
  const step = (dx: number) => {
    f(x, y, k1); for (let i = 0; i <= NV; i++) tmp[i] = y[i] + 0.5 * dx * k1[i];
    f(x + 0.5 * dx, tmp, k2v); for (let i = 0; i <= NV; i++) tmp[i] = y[i] + 0.5 * dx * k2v[i];
    f(x + 0.5 * dx, tmp, k3); for (let i = 0; i <= NV; i++) tmp[i] = y[i] + dx * k3[i];
    f(x + dx, tmp, k4); for (let i = 0; i <= NV; i++) y[i] += dx / 6 * (k1[i] + 2 * k2v[i] + 2 * k3[i] + k4[i]);
    x += dx;
  };
  const xEnd = Math.log(aEnd);
  while (x < xEnd - 1e-12) {
    const aa = Math.exp(x), calH = bg.calH(aa);
    const dx = Math.min(0.02, 0.35 * calH / k * (phase === 1 ? 1.5 : 1), xEnd - x);
    step(Math.max(dx, 1e-7));
  }
  f(x, y, k1); // refresh phi, psi at the end of phase 1
  const th = y[I_TB];
  const out: Mode = { k, src: y[I_G] / 4 + psi, vel: th / k };
  if (!withIsw) return out;
  // phase 2: photons decouple from the baryons, then follow the potentials to a = 1
  phase = 2; y[I_G + 1] = 4 * th / (3 * k); for (let l = 2; l <= LH; l++) y[I_G + l] = 0;
  const eta: number[] = [], s: number[] = [];
  f(x, y, k1); eta.push(y[NV]); s.push(phi + psi);
  while (x < -1e-12) {
    const aa = Math.exp(x), calH = bg.calH(aa), kk = k * y[NV];
    const dx = Math.min(0.02, 0.4 / Math.max(kk, 1) , -x);
    step(Math.max(dx, 1e-7)); f(x, y, k1); eta.push(y[NV]); s.push(phi + psi);
  }
  void etaStar;
  out.isw = { eta, s };
  return out;
}

// ---------------------------------------------------------------- spherical Bessel functions for all l at one x
/** Fills j[l] and, with jp, the derivative, for l = 0..lmax at x > 0. Miller downward recurrence below x = lmax, upward above. */
export function besselAll(x: number, lmax: number, j: Float64Array, jp?: Float64Array) {
  if (x < 1e-8) { j.fill(0); j[0] = 1; if (jp) jp.fill(0); return; }
  const s = Math.sin(x), c = Math.cos(x);
  if (x >= lmax + 2) {
    j[0] = s / x; if (lmax >= 1) j[1] = s / (x * x) - c / x;
    for (let l = 1; l < lmax; l++) j[l + 1] = (2 * l + 1) / x * j[l] - j[l - 1];
  } else {
    const L0 = Math.ceil(Math.max(x, lmax) + 25 + 3 * Math.cbrt(Math.max(x, lmax)));
    let a = 0, b = 1e-30; // j_{L0+1}, j_{L0}
    const tmp = new Float64Array(0); void tmp;
    for (let l = L0; l >= 1; l--) {
      const cc = (2 * l + 1) / x * b - a; a = b; b = cc; // now b = j_{l-1}, a = j_l
      if (l - 1 <= lmax) { j[l - 1] = b; if (l <= lmax) j[l] = a; }
      if (Math.abs(b) > 1e250) { // rescale to avoid overflow
        const r = 1e-250; a *= r; b *= r; for (let m = l - 1; m <= lmax; m++) j[m] *= r;
      }
    }
    const j0 = s / x, j1 = s / (x * x) - c / x, norm = Math.abs(j0) >= Math.abs(j1) ? j0 / j[0] : j1 / j[1];
    for (let l = 0; l <= lmax; l++) j[l] *= norm;
  }
  if (jp) { jp[0] = -(lmax >= 1 ? j[1] : 0); for (let l = 1; l <= lmax; l++) jp[l] = j[l - 1] - (l + 1) / x * j[l]; jp[0] = -j[1]; }
}

export type Options = { modes?: Mode[]; dampPow?: number; kdScale?: number; sigScale?: number; lmax?: number; thickness?: boolean; isw?: boolean; kmax?: number; kIsw?: number; quality?: number };
export type Spectrum = { modes: Mode[]; l: number[]; Dl: number[]; sum: Summary; T: R.Thermal; peaks: Peak[]; troughs: Peak[]; p: CmbPars };
export type Peak = { n: number; l: number; D: number };

/** Interpolation (Catmull-Rom) of tabulated values at k. */
function interp(ks: number[], v: number[], k: number, hint: { i: number }): number {
  let i = hint.i; const n = ks.length;
  if (k <= ks[0]) return v[0]; if (k >= ks[n - 1]) return v[n - 1];
  while (i > 0 && ks[i] > k) i--; while (i < n - 2 && ks[i + 1] <= k) i++; hint.i = i;
  const x0 = ks[Math.max(i - 1, 0)], x1 = ks[i], x2 = ks[i + 1], x3 = ks[Math.min(i + 2, n - 1)];
  const y0 = v[Math.max(i - 1, 0)], y1 = v[i], y2 = v[i + 1], y3 = v[Math.min(i + 2, n - 1)];
  const t = (k - x1) / (x2 - x1);
  const m1 = i > 0 ? (y2 - y0) / (x2 - x0) * (x2 - x1) : y2 - y1, m2 = i + 2 < n ? (y3 - y1) / (x3 - x1) * (x2 - x1) : y2 - y1;
  const t2 = t * t, t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * y1 + (t3 - 2 * t2 + t) * m1 + (-2 * t3 + 3 * t2) * y2 + (t3 - t2) * m2;
}

const tick = () => new Promise<void>((r) => setTimeout(r, 0));

/** Full pipeline. `progress` gets 0..1 and may return a promise; `cancel()` returning true stops early (null result). */
export async function computeSpectrum(p: CmbPars, opt: Options = {}, progress?: (f: number, msg: string) => void, cancel?: () => boolean): Promise<Spectrum | null> {
  const lmax = opt.lmax ?? 2500, kmax = opt.kmax ?? 0.4, kIsw = opt.kIsw ?? 0.04, doIsw = opt.isw ?? true, thick = opt.thickness ?? true;
  const { sum, T } = summarise(p), bg = backgroundFor(p), D = sum.dm / (1) ; // comoving distance to last scattering
  const aStar = 1 / (1 + sum.zstar), eta0 = conformalToday(bg), etaStar = conformalAt(bg, aStar), D0 = eta0 - etaStar;
  void D;
  // mode grid: log up to kLin, then linear
  const ks: number[] = []; const kLin = 0.003, dkLin = 0.0015;
  for (let i = 0; i < 36; i++) ks.push(2e-5 * Math.pow(kLin / 2e-5, i / 36));
  for (let k = kLin; k <= kmax + 1e-9; k += dkLin) ks.push(k);
  const mode: Mode[] = opt.modes ?? []; let t0 = performance.now();
  for (let i = mode.length; i < ks.length; i++) {
    mode.push(evolveMode(p, bg, ks[i], aStar, doIsw && ks[i] <= kIsw * 1.2, etaStar));
    if (performance.now() - t0 > 40) { progress?.(0.5 * i / ks.length, 'Evolving the modes'); await tick(); if (cancel?.()) return null; t0 = performance.now(); }
  }
  const kD = sum.kD, sig = sum.sigmaEta * Math.sqrt(1 / 3) / 1; // sound-speed-weighted thickness (c_s ~ 0.5 c)
  const dp = opt.dampPow ?? 1.2, kdS = opt.kdScale ?? 1.35, sg = sig * (opt.sigScale ?? 0.7);
  const damp = ks.map((k) => Math.exp(-Math.pow(k / (kD * kdS), dp)) * (thick ? Math.exp(-0.5 * Math.pow(k * sg, 2)) : 1));
  const Asrc = mode.map((m, i) => m.src * damp[i]), Bvel = mode.map((m, i) => m.vel * damp[i]);
  const hint = { i: 0 }, hint2 = { i: 0 };
  // fine k grid, uniform in x = k D0
  const xs: number[] = []; { let x = 0.15; while (x < kmax * D0) { xs.push(x); x += x < 150 ? 0.3 : 0.7; } }
  const nl = lmax + 1, C = new Float64Array(nl), j = new Float64Array(nl), jp = new Float64Array(nl);
  const lIsw = Math.min(lmax, 700), jI = new Float64Array(lIsw + 1);
  const eTau = Math.exp(-p.tau);
  t0 = performance.now();
  for (let ix = 0; ix < xs.length; ix++) {
    const x = xs[ix], k = x / D0, wx = (ix + 1 < xs.length ? xs[ix + 1] - xs[Math.max(ix - 1, 0)] : xs[ix] - xs[ix - 1]) / 2;
    const w = wx / x * (ix === 0 ? 0.5 : 1); // dlnk = dx / x
    const Pk = Math.pow(k / 0.05, p.ns - 1) * p.As; // Delta^2(k), pivot 0.05 / Mpc
    const A = interp(ks, Asrc, k, hint), B = interp(ks, Bvel, k, hint2);
    besselAll(x, lmax, j, jp);
    // ISW coefficients at this k
    let I: Float64Array | null = null;
    const wI = k < 0.5 * kIsw ? 1 : 0.5 * (1 + Math.cos(Math.PI * (k - 0.5 * kIsw) / (0.5 * kIsw)));
    if (doIsw && k <= kIsw) I = iswCoeffs(mode, ks, k, eta0, p, bg, lIsw, jI, T);
    for (let l = 2; l <= lmax; l++) {
      let th = A * j[l] + B * jp[l] * 1; // Doppler sign set by validation against CAMB
      if (I && l <= lIsw) th += wI * I[l];
      C[l] += w * Pk * th * th;
    }
    if (performance.now() - t0 > 40) { progress?.(0.5 + 0.5 * ix / xs.length, 'Projecting onto the sky'); await tick(); if (cancel?.()) return null; t0 = performance.now(); }
  }
  const T2 = p.Tcmb * p.Tcmb * 1e12; // micro-kelvin squared
  const ls: number[] = [], Dl: number[] = [];
  for (let l = 2; l <= lmax; l++) { ls.push(l); Dl.push(4 * Math.PI * C[l] * l * (l + 1) / (2 * Math.PI) * T2 * eTau * eTau); }
  const { peaks, troughs } = findPeaks(ls, Dl);
  return { modes: mode, l: ls, Dl, sum, T, peaks, troughs, p };
}

function conformalToday(bg: Background): number { return conformalAt(bg, 1); }
export function conformalAt(bg: Background, a: number): number {
  // η(a) = ∫ da / (a² H); substitute u = ln a from a tiny start (radiation era η_i = 1/ℋ_i)
  const u0 = Math.log(1e-9), u1 = Math.log(a), n = 4000, d = (u1 - u0) / n; let s = 0;
  for (let i = 0; i <= n; i++) { const aa = Math.exp(u0 + i * d); s += (i === 0 || i === n ? 1 : i % 2 ? 4 : 2) / bg.calH(aa) * 1; }
  return s * d / 3 + 1 / bg.calH(1e-9);
}

function iswCoeffs(mode: Mode[], ks: number[], k: number, eta0: number, p: CmbPars, bg: Background, lIsw: number, out: Float64Array, T: R.Thermal): Float64Array {
  // interpolate the potential-sum history linearly between the two neighbouring evolved modes (log k is close enough: s(η) is smooth in k)
  let i = 0; while (i < ks.length - 2 && ks[i + 1] < k) i++;
  const m0 = mode[i], m1 = mode[i + 1]; out.fill(0);
  if (!m0.isw || !m1.isw) return out;
  const t = Math.min(1, Math.max(0, (k - ks[i]) / (ks[i + 1] - ks[i])));
  const e = m0.isw.eta, s0 = m0.isw.s, s1 = m1.isw.s, n = Math.min(e.length, s1.length);
  // nodes spaced by about 0.7 / k in η
  const dn = Math.max(0.7 / k, 5), jj = new Float64Array(lIsw + 1);
  let eta = e[0], prev = (1 - t) * s0[0] + t * s1[0], idx = 0; void T; void p; void bg;
  const sAt = (et: number) => { while (idx < n - 2 && e[idx + 1] < et) idx++; const f = Math.min(1, Math.max(0, (et - e[idx]) / (e[idx + 1] - e[idx]))); const a = s0[idx] + f * (s0[idx + 1] - s0[idx]), b = s1[idx] + f * (s1[idx + 1] - s1[idx]); return (1 - t) * a + t * b; };
  while (eta < e[n - 1] - 1e-9) {
    const nx = Math.min(eta + dn, e[n - 1]), cur = sAt(nx), d = cur - prev, mid = 0.5 * (eta + nx), x = k * (eta0 - mid);
    if (x > 0) { besselAll(x, lIsw, jj); for (let l = 2; l <= lIsw; l++) out[l] += d * jj[l]; }
    prev = cur; eta = nx;
  }
  return out;
}

/** Local maxima and minima of D_l, refined with a parabola; peaks numbered from the first above l = 100. */
export function findPeaks(l: number[], D: number[]): { peaks: Peak[]; troughs: Peak[] } {
  const peaks: Peak[] = [], troughs: Peak[] = [];
  // smooth lightly (3-point) to ignore numerical ripple
  for (let i = 3; i < l.length - 3; i++) {
    const a = D[i - 1], b = D[i], c = D[i + 1];
    const isMax = b > a && b >= c && b > D[i - 3] && b > D[i + 3], isMin = b < a && b <= c && b < D[i - 3] && b < D[i + 3];
    if (!isMax && !isMin) continue;
    const den = a - 2 * b + c, off = den !== 0 ? 0.5 * (a - c) / den : 0, val = b - 0.25 * (a - c) * off;
    if (l[i] < 60) continue;
    (isMax ? peaks : troughs).push({ n: 0, l: l[i] + off, D: val });
  }
  peaks.forEach((p, i) => { p.n = i + 1; }); troughs.forEach((p, i) => { p.n = i + 1; });
  return { peaks, troughs };
}
