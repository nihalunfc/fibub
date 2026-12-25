// Three-flavour neutrino oscillations: PMNS matrix, vacuum and matter probabilities (exact Hamiltonian
// diagonalisation), layered Earth, oscillograms and a two-flavour MSW demo. Plain TypeScript, no DOM.
// Units: E in GeV, L in km, masses squared in eV^2, density in g/cm^3. Phase = 2.5338 * (dm2 / E) * L.

/** hbar c conversion: (eV^2/GeV) * km -> 5.0677 radians for H = M^2 / (2E), so phase = 2.5338 dm2 L / E. */
export const K_PHASE = 2.5338;
/** A = 2 sqrt(2) G_F N_e E = A_COEF * Ye * rho[g/cm^3] * E[GeV] in eV^2 (G_F = 1.1663788e-5 GeV^-2, N_A, hbar c). */
export const A_COEF = 1.5264934e-4;
export const R_EARTH = 6371;

export type Params = { th12: number; th13: number; th23: number; delta: number; dm21: number; dm3l: number; ordering: 'NO' | 'IO' };
/** NuFIT 6.0 (Esteban, Gonzalez-Garcia, Maltoni, Schwetz, Zhou 2024, JHEP 12, 216), IC19 without SK atmospheric data. */
export const NUFIT = {
  NO: { s12: 0.307, s23: 0.561, s13: 0.02195, delta: 177, dm21: 7.49e-5, dm3l: 2.534e-3 },
  IO: { s12: 0.308, s23: 0.562, s13: 0.02224, delta: 285, dm21: 7.49e-5, dm3l: 2.510e-3 },
};
export const NUFIT_DATE = 'NuFIT 6.0, October 2024 (arXiv:2410.05380), best fit without SK atmospheric data';
export function nufitParams(o: 'NO' | 'IO'): Params {
  const v = NUFIT[o];
  return { th12: (Math.asin(Math.sqrt(v.s12)) * 180) / Math.PI, th13: (Math.asin(Math.sqrt(v.s13)) * 180) / Math.PI, th23: (Math.asin(Math.sqrt(v.s23)) * 180) / Math.PI, delta: v.delta, dm21: v.dm21, dm3l: v.dm3l, ordering: o };
}
/**
 * Delta m^2_31 in eV^2 from the ordering convention.
 *
 * `dm3l` follows NuFIT: it is Delta m^2_3l, with l = 1 for normal ordering (NO, dm31 = +x > 0) and l = 2 for
 * inverted ordering (IO, dm32 = -x < 0, so dm31 = dm21 - x). Supported orderings: 'NO' and 'IO'.
 *  - NO: `dm3l` must be positive. A negative value contradicts the ordering and throws (it would silently be an IO set).
 *  - IO: `dm3l` may be given as the magnitude x (the original convention of this library, positive) or as the signed
 *    dm32 = -x exactly as papers print it (negative). Both mean the same physics; zero is allowed (no splitting).
 */
export function dm31Of(p: Params): number {
  if (p.ordering !== 'NO' && p.ordering !== 'IO') throw new Error(`neutrino-oscillations: ordering must be 'NO' or 'IO', got ${String(p.ordering)}`);
  if (!Number.isFinite(p.dm3l)) throw new Error('neutrino-oscillations: dm3l must be a finite number');
  if (p.ordering === 'NO') {
    if (p.dm3l < 0) throw new Error("neutrino-oscillations: ordering 'NO' needs dm3l > 0 (Delta m^2_31 positive); a negative dm3l is an inverted-ordering value, so set ordering to 'IO'");
    return p.dm3l;
  }
  return p.dm21 - Math.abs(p.dm3l);
}

// ---------- small complex matrices (n x n, row major) ----------
export type CM = { n: number; re: Float64Array; im: Float64Array };
export const cm = (n: number): CM => ({ n, re: new Float64Array(n * n), im: new Float64Array(n * n) });
export function cmul(a: CM, b: CM): CM {
  const n = a.n, c = cm(n);
  for (let i = 0; i < n; i++) for (let k = 0; k < n; k++) {
    const ar = a.re[i * n + k], ai = a.im[i * n + k]; if (ar === 0 && ai === 0) continue;
    for (let j = 0; j < n; j++) { const br = b.re[k * n + j], bi = b.im[k * n + j]; c.re[i * n + j] += ar * br - ai * bi; c.im[i * n + j] += ar * bi + ai * br; }
  }
  return c;
}
export function dagger(a: CM): CM { const n = a.n, c = cm(n); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { c.re[j * n + i] = a.re[i * n + j]; c.im[j * n + i] = -a.im[i * n + j]; } return c; }

/** Eigen-decomposition of a Hermitian matrix by cyclic complex Jacobi: A = V diag(w) V^dagger. */
export function eigH(A: CM): { w: Float64Array; V: CM } {
  const n = A.n, a = { n, re: A.re.slice(), im: A.im.slice() }, V = cm(n);
  for (let i = 0; i < n; i++) V.re[i * n + i] = 1;
  for (let sweep = 0; sweep < 60; sweep++) {
    let off = 0; for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) off += a.re[p * n + q] ** 2 + a.im[p * n + q] ** 2;
    let diag = 0; for (let p = 0; p < n; p++) diag += a.re[p * n + p] ** 2;
    if (off <= 1e-30 * (diag + off) || off === 0) break;
    for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) {
      const br = a.re[p * n + q], bi = a.im[p * n + q], b = Math.hypot(br, bi);
      if (b < 1e-300) continue;
      const cr = br / b, ci = bi / b; // e^{i phi}
      // phase: columns q multiplied by e^{-i phi}... build unitary G = Pd R, apply A <- G^dagger A G, V <- V G
      const app = a.re[p * n + p], aqq = a.re[q * n + q], tau = (aqq - app) / (2 * b);
      const t = (tau >= 0 ? 1 : -1) / (Math.abs(tau) + Math.sqrt(1 + tau * tau)), c = 1 / Math.sqrt(1 + t * t), s = t * c;
      // G columns: gp = c e_p - s e^{-i phi} e_q ; gq = s e_p + c e^{-i phi} e_q   (pd on q row = e^{-i phi})
      const pr = cr, pi = -ci; // e^{-i phi}
      const G = cm(n); for (let i = 0; i < n; i++) G.re[i * n + i] = 1; 
      G.re[p * n + p] = c; G.re[p * n + q] = s; G.re[q * n + p] = -s * pr; G.im[q * n + p] = -s * pi; G.re[q * n + q] = c * pr; G.im[q * n + q] = c * pi;
      // apply only to rows/cols p,q for speed
      const rot = (M: CM, left: boolean, right: boolean) => {
        if (right) for (let i = 0; i < n; i++) {
          const xr = M.re[i * n + p], xi = M.im[i * n + p], yr = M.re[i * n + q], yi = M.im[i * n + q];
          M.re[i * n + p] = xr * G.re[p * n + p] - xi * G.im[p * n + p] + yr * G.re[q * n + p] - yi * G.im[q * n + p];
          M.im[i * n + p] = xr * G.im[p * n + p] + xi * G.re[p * n + p] + yr * G.im[q * n + p] + yi * G.re[q * n + p];
          M.re[i * n + q] = xr * G.re[p * n + q] - xi * G.im[p * n + q] + yr * G.re[q * n + q] - yi * G.im[q * n + q];
          M.im[i * n + q] = xr * G.im[p * n + q] + xi * G.re[p * n + q] + yr * G.im[q * n + q] + yi * G.re[q * n + q];
        }
        if (left) for (let j = 0; j < n; j++) {
          const xr = M.re[p * n + j], xi = M.im[p * n + j], yr = M.re[q * n + j], yi = M.im[q * n + j];
          // rows of G^dagger: (G^dagger)_{pp}=conj(G_pp), (G^dagger)_{pq}=conj(G_qp), (G^dagger)_{qp}=conj(G_pq), (G^dagger)_{qq}=conj(G_qq)
          const g1r = G.re[p * n + p], g1i = -G.im[p * n + p], g2r = G.re[q * n + p], g2i = -G.im[q * n + p], g3r = G.re[p * n + q], g3i = -G.im[p * n + q], g4r = G.re[q * n + q], g4i = -G.im[q * n + q];
          M.re[p * n + j] = g1r * xr - g1i * xi + g2r * yr - g2i * yi; M.im[p * n + j] = g1r * xi + g1i * xr + g2r * yi + g2i * yr;
          M.re[q * n + j] = g3r * xr - g3i * xi + g4r * yr - g4i * yi; M.im[q * n + j] = g3r * xi + g3i * xr + g4r * yi + g4i * yr;
        }
      };
      rot(a, true, true); rot(V, false, true);
      a.re[p * n + q] = 0; a.im[p * n + q] = 0; a.re[q * n + p] = 0; a.im[q * n + p] = 0;
    }
  }
  const w = new Float64Array(n); for (let i = 0; i < n; i++) w[i] = a.re[i * n + i];
  return { w, V };
}

// ---------- PMNS ----------
const rad = (d: number) => (d * Math.PI) / 180;
/** Standard (PDG) parametrisation, Dirac phase only. Rows e, mu, tau; columns 1, 2, 3. */
export function pmns(th12: number, th13: number, th23: number, delta: number): CM {
  const s12 = Math.sin(rad(th12)), c12 = Math.cos(rad(th12)), s13 = Math.sin(rad(th13)), c13 = Math.cos(rad(th13)), s23 = Math.sin(rad(th23)), c23 = Math.cos(rad(th23));
  const cd = Math.cos(rad(delta)), sd = Math.sin(rad(delta)), U = cm(3);
  const set = (i: number, j: number, r: number, m: number) => { U.re[i * 3 + j] = r; U.im[i * 3 + j] = m; };
  set(0, 0, c12 * c13, 0); set(0, 1, s12 * c13, 0); set(0, 2, s13 * cd, -s13 * sd);
  // U_mu1 = -s12 c23 - c12 s23 s13 e^{i d}; U_mu2 = c12 c23 - s12 s23 s13 e^{i d}; U_mu3 = s23 c13
  set(1, 0, -s12 * c23 - c12 * s23 * s13 * cd, -c12 * s23 * s13 * sd);
  set(1, 1, c12 * c23 - s12 * s23 * s13 * cd, -s12 * s23 * s13 * sd);
  set(1, 2, s23 * c13, 0);
  // U_tau1 = s12 s23 - c12 c23 s13 e^{i d}; U_tau2 = -c12 s23 - s12 c23 s13 e^{i d}; U_tau3 = c23 c13
  set(2, 0, s12 * s23 - c12 * c23 * s13 * cd, -c12 * c23 * s13 * sd);
  set(2, 1, -c12 * s23 - s12 * c23 * s13 * cd, -s12 * c23 * s13 * sd);
  set(2, 2, c23 * c13, 0);
  return U;
}
export const FLAVOURS = ['e', 'μ', 'τ'];
/** Jarlskog invariant J = c12 s12 c23 s23 c13^2 s13 sin(delta). */
export function jarlskog(p: Params) { const r = rad; return Math.cos(r(p.th12)) * Math.sin(r(p.th12)) * Math.cos(r(p.th23)) * Math.sin(r(p.th23)) * Math.cos(r(p.th13)) ** 2 * Math.sin(r(p.th13)) * Math.sin(r(p.delta)); }

/** Flavour-basis "2E H" in eV^2: U diag(0, dm21, dm31) U^dagger + diag(A,0,0); antineutrinos use conj(U) and A -> -A. A in eV^2. */
export function hamiltonian(p: Params, A: number, anti: boolean): CM {
  const U = pmns(p.th12, p.th13, p.th23, anti ? -p.delta : p.delta), d = [0, p.dm21, dm31Of(p)], H = cm(3);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { let r = 0, m = 0; for (let k = 1; k < 3; k++) { // k=0 has zero mass-squared
    const ar = U.re[i * 3 + k], ai = U.im[i * 3 + k], br = U.re[j * 3 + k], bi = -U.im[j * 3 + k]; r += d[k] * (ar * br - ai * bi); m += d[k] * (ar * bi + ai * br); }
    H.re[i * 3 + j] = r; H.im[i * 3 + j] = m; }
  H.re[0] += anti ? -A : A;
  return H;
}
/** exp(-i * 2.5338 * (L/E) * X) for a Hermitian X (eV^2); L km, E GeV. */
export function evolve(X: CM, LoverE: number): CM {
  const { w, V } = eigH(X), n = X.n, S = cm(n);
  for (let k = 0; k < n; k++) {
    const ph = -K_PHASE * LoverE * w[k], cr = Math.cos(ph), ci = Math.sin(ph);
    for (let i = 0; i < n; i++) { const vr = V.re[i * n + k], vi = V.im[i * n + k]; for (let j = 0; j < n; j++) {
      const ur = V.re[j * n + k], ui = -V.im[j * n + k], pr = vr * ur - vi * ui, pi = vr * ui + vi * ur; S.re[i * n + j] += cr * pr - ci * pi; S.im[i * n + j] += cr * pi + ci * pr; } }
  }
  return S;
}
/** Matter term A in eV^2 for density rho (g/cm3), electron fraction Ye and energy E (GeV). */
export const matterA = (rho: number, ye: number, E: number) => A_COEF * ye * rho * E;

export type Layer = { L: number; rho: number; ye: number };
/** S matrix through layers (in order of travel). Probabilities P(a->b) = |S[b][a]|^2. */
export function amplitude(p: Params, E: number, layers: Layer[], anti: boolean): CM {
  let S = cm(3); for (let i = 0; i < 3; i++) S.re[i * 4] = 1;
  const cache = new Map<string, CM>();
  for (const ly of layers) {
    if (!(ly.L > 0)) continue;
    const key = `${ly.L}|${ly.rho}|${ly.ye}`; let M = cache.get(key);
    if (!M) { M = evolve(hamiltonian(p, matterA(ly.rho, ly.ye, E), anti), ly.L / E); cache.set(key, M); }
    S = cmul(M, S);
  }
  return S;
}
/** 3x3 matrix of probabilities P[a][b] = P(nu_a -> nu_b). */
export function probMatrix(p: Params, E: number, layers: Layer[], anti = false): number[][] {
  const S = amplitude(p, E, layers, anti);
  return [0, 1, 2].map((a) => [0, 1, 2].map((b) => S.re[b * 3 + a] ** 2 + S.im[b * 3 + a] ** 2));
}
export const vacuum = (L: number): Layer[] => [{ L, rho: 0, ye: 0.5 }];
export const slab = (L: number, rho: number, ye = 0.5): Layer[] => [{ L, rho, ye }];

/** Earth shells (outer radius km, density g/cm3, Ye): PREM-like averages after Dziewonski and Anderson (1981). */
export type Shell = { r: number; rho: number; ye: number };
export const EARTH: Shell[] = [
  { r: 1221.5, rho: 12.9, ye: 0.468 }, { r: 3480, rho: 11.1, ye: 0.468 }, { r: 5701, rho: 5.0, ye: 0.494 }, { r: 6346, rho: 3.9, ye: 0.494 }, { r: 6371, rho: 2.7, ye: 0.494 },
];
/** Layers along a chord for cos(zenith) = c (c = -1 straight up through the centre, c >= 0 does not enter the Earth). */
export function earthPath(cosZ: number, shells: Shell[] = EARTH, R = R_EARTH): Layer[] {
  if (cosZ >= 0) return [];
  const rmin = R * Math.sqrt(1 - cosZ * cosZ);
  let prev = rmin;
  const sorted = shells.slice().sort((a, b) => a.r - b.r);
  // walk outward from the closest approach: segments of the half chord from the turning point out to the surface
  const out: Layer[] = [];
  for (const s of sorted) {
    if (s.r <= prev) continue;
    const l = Math.sqrt(Math.max(0, s.r * s.r - rmin * rmin)) - Math.sqrt(Math.max(0, prev * prev - rmin * rmin));
    if (l > 0) out.push({ L: l, rho: s.rho, ye: s.ye });
    prev = Math.max(prev, s.r);
  }
  return [...out.slice().reverse(), ...out];
}
export const chordLength = (cosZ: number, R = R_EARTH) => (cosZ >= 0 ? 0 : 2 * R * -cosZ);

// ---------- two-flavour ----------
/** Two-flavour vacuum P(a->b) = sin^2(2 theta) sin^2(1.26693 dm2 L / E). */
export const twoFlavourVacuum = (thetaDeg: number, dm2: number, L: number, E: number) => Math.sin(2 * rad(thetaDeg)) ** 2 * Math.sin((K_PHASE / 2) * dm2 * L / E) ** 2;
/** Matter mixing angle (deg): tan 2 theta_m = sin 2theta / (cos 2theta - A/dm2). */
export function thetaMatter(thetaDeg: number, dm2: number, A: number) { const t = rad(thetaDeg); return (0.5 * Math.atan2(Math.sin(2 * t), Math.cos(2 * t) - A / dm2) * 180) / Math.PI; }
/** Matter eigenvalue splitting dm2_m = dm2 sqrt((cos2t - A/dm2)^2 + sin^2 2t). */
export const dm2Matter = (thetaDeg: number, dm2: number, A: number) => dm2 * Math.hypot(Math.cos(2 * rad(thetaDeg)) - A / dm2, Math.sin(2 * rad(thetaDeg)));
/** MSW resonance: A = dm2 cos 2 theta, i.e. rho_res = dm2 cos2t / (A_COEF Ye E). */
export const resonanceDensity = (thetaDeg: number, dm2: number, E: number, ye = 0.5) => (dm2 * Math.cos(2 * rad(thetaDeg))) / (A_COEF * ye * E);
/** Two-flavour constant-density survival-transition probability P(a->b) = sin^2(2 theta_m) sin^2(K/2 dm2_m L/E). */
export function twoFlavourMatter(thetaDeg: number, dm2: number, rho: number, ye: number, L: number, E: number) {
  const A = matterA(rho, ye, E), tm = thetaMatter(thetaDeg, dm2, A), d = dm2Matter(thetaDeg, dm2, A);
  return Math.sin(2 * rad(tm)) ** 2 * Math.sin((K_PHASE / 2) * d * L / E) ** 2;
}
/** Adiabatic survival probability of nu_e leaving a source at density rho0 to vacuum: 1/2 (1 + cos 2 tm0 cos 2 t). */
export const adiabaticSurvival = (thetaDeg: number, dm2: number, A0: number) => 0.5 * (1 + Math.cos(2 * rad(thetaMatter(thetaDeg, dm2, A0))) * Math.cos(2 * rad(thetaDeg)));

// ---------- scans ----------
export type Channel = { from: number; to: number };
export const logSpace = (a: number, b: number, n: number) => Array.from({ length: n }, (_, i) => a * Math.pow(b / a, i / (n - 1)));
export const linSpace = (a: number, b: number, n: number) => Array.from({ length: n }, (_, i) => a + ((b - a) * i) / (n - 1));
