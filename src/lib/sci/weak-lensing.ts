// Cluster weak lensing: tangential shear and convergence profiles of NFW, singular isothermal and point-mass lenses, reduced shear,
// critical density, a mass-concentration relation, aperture mass, mock catalogues and a fit of M200 and c to a pasted shear profile.
// Plain TypeScript, no DOM. Lengths in proper Mpc, masses in solar masses, angles in arcmin unless a name says otherwise.
// NFW lensing formulae: Bartelmann (1996), Wright and Brainerd (2000). Aperture mass: Schneider (1996). Distances come from the
// strong-lensing module (flat LCDM), so the two lensing tools agree.
import { distances, type Cosmo, type Dist, nfwH, ARCSEC } from './gravitational-lensing.ts';
import { rng, levenbergMarquardt } from './optimisation-solver.ts';

export type { Cosmo };
/** Newton's constant in Mpc (km/s)^2 per solar mass, and c in km/s. */
export const G_MPC = 4.30091727e-9, C_KMS = 299792.458;
export const ARCMIN = ARCSEC * 60;

/** Critical density of the universe at redshift z, in solar masses per cubic Mpc (flat LCDM). */
export function rhoCrit(z: number, cos: Cosmo): number { const H = cos.H0 * Math.sqrt(cos.Om * (1 + z) ** 3 + 1 - cos.Om); return (3 * H * H) / (8 * Math.PI * G_MPC); }
/** Critical surface density for lensing, solar masses per square Mpc: c^2 / (4 pi G) * Ds / (Dl Dls). */
export function sigmaCritMpc(d: Dist): number { return (C_KMS * C_KMS / (4 * Math.PI * G_MPC)) * d.Ds / (d.Dl * d.Dls); }
/** Duffy et al. (2008) concentration for a 200-times-critical halo (full sample): c = 5.71 (M / 2e12 Msun/h)^-0.084 (1+z)^-0.47. */
export function concDuffy(M200: number, z: number, h: number): number { return 5.71 * Math.pow((M200 * h) / 2e12, -0.084) * Math.pow(1 + z, -0.47); }

export type Halo = { M200: number; c: number; r200: number; rs: number; rhos: number; deltaC: number; rhoC: number };
export const nfwMu = (x: number) => Math.log(1 + x) - x / (1 + x);
/** NFW halo from its mass inside r200 (a sphere 200 times the critical density at the lens redshift) and concentration c = r200 / rs. */
export function nfwHalo(M200: number, c: number, zl: number, cos: Cosmo): Halo {
  const rhoC = rhoCrit(zl, cos), r200 = Math.cbrt((3 * M200) / (4 * Math.PI * 200 * rhoC)), rs = r200 / c;
  const deltaC = (200 / 3) * c ** 3 / nfwMu(c);
  return { M200, c, r200, rs, rhos: deltaC * rhoC, deltaC, rhoC };
}
/** Projected NFW surface density (Msun/Mpc^2) at projected radius R (Mpc). */
export function nfwSigma(R: number, H: Halo): number {
  const x = R / H.rs, k = 2 * H.rhos * H.rs;
  if (Math.abs(x - 1) < 1e-6) return k / 3;
  const f = x < 1 ? 1 - Math.acosh(1 / x) / Math.sqrt(1 - x * x) : 1 - Math.acos(1 / x) / Math.sqrt(x * x - 1);
  return (k * f) / (x * x - 1);
}
/** Mean projected NFW surface density inside R (Msun/Mpc^2). */
export function nfwMeanSigma(R: number, H: Halo): number { const x = R / H.rs; return (4 * H.rhos * H.rs * nfwH(x)) / (x * x); }

export type LensModel = { kind: 'nfw'; halo: Halo } | { kind: 'sis'; sigma: number } | { kind: 'point'; M: number };
/** Surface density and mean surface density inside R for the lens model (Msun/Mpc^2). */
export function surface(m: LensModel, R: number): { sigma: number; mean: number } {
  if (m.kind === 'nfw') return { sigma: nfwSigma(R, m.halo), mean: nfwMeanSigma(R, m.halo) };
  if (m.kind === 'sis') { const s = (m.sigma * m.sigma) / (2 * G_MPC * R); return { sigma: s, mean: 2 * s }; }
  return { sigma: 0, mean: m.M / (Math.PI * R * R) };
}
export type Shear = { R: number; kappa: number; meanKappa: number; gamma: number; g: number; dSigma: number; sigma: number };
/** Convergence, tangential shear gamma_t, reduced shear g_t = gamma_t / (1 - kappa) and the excess surface density at R (Mpc). */
export function shearAt(m: LensModel, R: number, sigCrit: number): Shear {
  const s = surface(m, R), kappa = s.sigma / sigCrit, meanKappa = s.mean / sigCrit, gamma = meanKappa - kappa;
  return { R, kappa, meanKappa, gamma, g: gamma / (1 - kappa), dSigma: s.mean - s.sigma, sigma: s.sigma };
}
/** Velocity dispersion (km/s) of the singular isothermal sphere that has the same Einstein radius as theta_E (arcsec). */
export const sisSigmaFromThetaE = (thetaE: number, d: Dist) => C_KMS * Math.sqrt(((thetaE * ARCSEC) * d.Ds) / (4 * Math.PI * d.Dls));
/** Radius (Mpc) where the mean convergence is 1 (the Einstein radius of an axisymmetric lens), or null if the lens is not strong enough. */
export function einsteinRadiusMpc(m: LensModel, sigCrit: number, rMax = 5): number | null {
  const f = (R: number) => surface(m, R).mean / sigCrit - 1;
  let lo = 0, hi = 0, prev = 1e-4;
  if (f(prev) < 0) return null;
  for (let R = 1e-3; R <= rMax; R *= 1.05) { if (f(R) < 0) { hi = R; lo = prev; break; } prev = R; }
  if (!hi) return null;
  for (let i = 0; i < 80; i++) { const mid = (lo + hi) / 2; if (f(mid) > 0) lo = mid; else hi = mid; }
  return (lo + hi) / 2;
}

// ---------- aperture mass (Schneider 1996), polynomial filter ----------
/** Filter for the tangential shear: Q(t) = 6/(pi th^2) * (t/th)^2 (1 - (t/th)^2) for t < th. */
export const apQ = (t: number, th: number) => (t >= th ? 0 : (6 / (Math.PI * th * th)) * (t / th) ** 2 * (1 - (t / th) ** 2));
/** Filter for the convergence: U(t) = 9/(pi th^2) (1 - (t/th)^2) (1/3 - (t/th)^2). */
export const apU = (t: number, th: number) => (t >= th ? 0 : (9 / (Math.PI * th * th)) * (1 - (t / th) ** 2) * (1 / 3 - (t / th) ** 2));
function simpson(f: (x: number) => number, a: number, b: number, n = 400): number { const h = (b - a) / n; let s = f(a) + f(b); for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * f(a + i * h); return (s * h) / 3; }
/** Model aperture mass M_ap(theta), dimensionless (a weighted mean convergence), from the tangential shear: 2 pi integral of t Q(t) gamma_t(t) dt. theta in Mpc. */
export function apertureMassModel(m: LensModel, sigCrit: number, theta: number): number { return 2 * Math.PI * simpson((t) => (t <= 0 ? 0 : t * apQ(t, theta) * shearAt(m, t, sigCrit).gamma), 0, theta); }
/** The same quantity from the convergence: integral of U kappa d2t. Equal to apertureMassModel for any axisymmetric lens. */
export function apertureMassFromKappa(m: LensModel, sigCrit: number, theta: number): number { return 2 * Math.PI * simpson((t) => (t <= 0 ? 0 : t * apU(t, theta) * shearAt(m, t, sigCrit).kappa), 0, theta); }
/** Aperture mass from binned shear (radii R ascending, in Mpc): sum of Q * gamma_t * annulus area, the annuli edges at geometric means of neighbouring radii. Returns null with fewer than 3 bins inside theta. */
export function apertureMassData(R: number[], g: number[], err: number[], theta: number): { map: number; err: number; used: number } | null {
  const edges: number[] = [R[0] ** 2 / Math.sqrt(R[0] * R[1]), ...R.slice(1).map((r, i) => Math.sqrt(R[i] * r)), R[R.length - 1] ** 2 / Math.sqrt(R[R.length - 1] * R[R.length - 2])];
  let s = 0, v = 0, used = 0;
  for (let i = 0; i < R.length; i++) {
    const lo = edges[i], hi = Math.min(edges[i + 1], theta); if (lo >= theta) break;
    const w = Math.PI * (hi * hi - lo * lo) * apQ(R[i], theta); s += w * g[i]; v += (w * err[i]) ** 2; used++;
  }
  return used < 3 ? null : { map: s, err: Math.sqrt(v), used };
}

// ---------- mock catalogue ----------
export type MockOpts = { M200: number; c: number; zl: number; zs: number; cos: Cosmo; rMin: number; rMax: number; bins: number; nGal: number; sigmaE: number; seed: number; reduced: boolean };
/** Mock binned tangential shear: logarithmic bins between rMin and rMax (arcmin), nGal sources per square arcmin, shape noise sigmaE per component. Rows: R (Mpc), g_t, error. */
export function mockProfile(o: MockOpts): { R: number[]; g: number[]; err: number[] } {
  const d = distances(o.zl, o.zs, o.cos), sc = sigmaCritMpc(d), H = nfwHalo(o.M200, o.c, o.zl, o.cos), R = rng(o.seed);
  const out = { R: [] as number[], g: [] as number[], err: [] as number[] }, lr0 = Math.log(o.rMin), step = (Math.log(o.rMax) - lr0) / o.bins;
  for (let i = 0; i < o.bins; i++) {
    const a = Math.exp(lr0 + i * step), b = Math.exp(lr0 + (i + 1) * step), mid = Math.sqrt(a * b), n = o.nGal * Math.PI * (b * b - a * a), e = o.sigmaE / Math.sqrt(n);
    const s = shearAt({ kind: 'nfw', halo: H }, mid * ARCMIN * d.Dl, sc);
    out.R.push(mid * ARCMIN * d.Dl); out.g.push((o.reduced ? s.g : s.gamma) + e * R.n()); out.err.push(e);
  }
  return out;
}

// ---------- fit M200 and c ----------
export type FitOpts = { zl: number; zs: number; cos: Cosmo; reduced: boolean; freeC: boolean; cFixed?: number; startLogM?: number; startC?: number };
export type FitResult = { M200: number; logM: number; logMerr: number; c: number; cErr: number; corr: number; chi2: number; dof: number; converged: boolean; halo: Halo; model: (R: number) => number; cFromRelation: boolean };
/** Least-squares fit of an NFW halo to tangential shear points. Free: log10 M200 and (optionally) c; otherwise c comes from the Duffy relation or the fixed value. */
export function fitNFW(R: number[], g: number[], err: number[], o: FitOpts): FitResult | string {
  const n = R.length, npar = o.freeC ? 2 : 1;
  if (n < npar + 1) return `Need more than ${npar} points to fit ${npar} parameter${npar > 1 ? 's' : ''}.`;
  if (R.some((r) => !(r > 0))) return 'Every radius must be greater than 0.';
  if (err.some((e) => !(e > 0))) return 'Every uncertainty must be greater than 0.';
  if (!(o.zs > o.zl)) return 'The source redshift must be larger than the lens redshift.';
  const d = distances(o.zl, o.zs, o.cos), sc = sigmaCritMpc(d), h = o.cos.H0 / 100;
  const cOf = (lm: number, cc: number) => (o.freeC ? cc : o.cFixed ?? concDuffy(10 ** lm, o.zl, h));
  const pred = (lm: number, cc: number, r: number) => { const H = nfwHalo(10 ** lm, cOf(lm, cc), o.zl, o.cos), s = shearAt({ kind: 'nfw', halo: H }, r, sc); return o.reduced ? s.g : s.gamma; };
  const lo = o.freeC ? [11, 1] : [11], hi = o.freeC ? [16.5, 25] : [16.5];
  const res = (x: number[]) => R.map((r, i) => { const v = (pred(x[0], x[1], r) - g[i]) / err[i]; return Number.isFinite(v) ? v : 1e6; });
  const jac = (x: number[]) => { const r0 = res(x), J = r0.map(() => new Array(npar).fill(0)); for (let j = 0; j < npar; j++) { const hh = 1e-5 * Math.max(1, Math.abs(x[j])), xp = x.slice(); xp[j] += hh; const rp = res(xp); for (let i = 0; i < n; i++) J[i][j] = (rp[i] - r0[i]) / hh; } return J; };
  // a coarse grid picks the start, then Levenberg-Marquardt polishes it
  let best: number[] = [], bf = Infinity;
  const lms = o.startLogM ? [o.startLogM] : Array.from({ length: 22 }, (_, i) => 12 + i * 0.2), cs = o.freeC ? (o.startC ? [o.startC] : [2, 3, 4, 6, 8, 12]) : [0];
  for (const lm of lms) for (const cc of cs) { const x = o.freeC ? [lm, cc] : [lm], r = res(x), f = r.reduce((s, v) => s + v * v, 0); if (f < bf) { bf = f; best = x; } }
  const run = levenbergMarquardt(res, jac, best, { lo, hi, maxIter: 300 });
  const x = run.x, r = res(x), chi2 = r.reduce((s, v) => s + v * v, 0), J = jac(x);
  // covariance (J^T J)^-1 for the 1 or 2 parameters
  const a = J.reduce((s, row) => s + row[0] * row[0], 0), b = npar > 1 ? J.reduce((s, row) => s + row[0] * row[1], 0) : 0, c2 = npar > 1 ? J.reduce((s, row) => s + row[1] * row[1], 0) : 0;
  let v0 = 1 / a, v1 = 0, cv = 0;
  if (npar > 1) { const det = a * c2 - b * b; v0 = c2 / det; v1 = a / det; cv = -b / det; }
  const cVal = cOf(x[0], x[1]), H = nfwHalo(10 ** x[0], cVal, o.zl, o.cos);
  return { M200: 10 ** x[0], logM: x[0], logMerr: Math.sqrt(Math.abs(v0)), c: cVal, cErr: npar > 1 ? Math.sqrt(Math.abs(v1)) : 0, corr: npar > 1 ? cv / Math.sqrt(Math.abs(v0 * v1)) : 0, chi2, dof: n - npar, converged: run.converged, halo: H, model: (rr) => pred(x[0], x[1], rr), cFromRelation: !o.freeC && o.cFixed === undefined };
}
