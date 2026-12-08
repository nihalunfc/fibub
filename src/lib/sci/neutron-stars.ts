// Neutron stars: Tolman-Oppenheimer-Volkoff structure and the tidal Love number for a barotropic equation of state.
// Units inside: G = c = 1, lengths in km, so pressure and energy density are in km^-2. No DOM: checked in Node.
// Constants (CGS, CODATA 2022 as given by scipy.constants; GM_sun is the IAU 2015 nominal value).
export const G = 6.6743e-8, C = 2.99792458e10, HBAR = 1.054571817e-27, MN = 1.67492750056e-24, GMSUN = 1.32712440e26;
/** One solar mass in km (G Msun / c^2). */
export const MSUN_KM = GMSUN / (C * C) / 1e5;
/** erg/cm^3 -> km^-2 (energy or pressure density times G / c^4, with cm -> km). */
export const CGS_TO_KM2 = (G / (C ** 4)) * 1e10;
/** Nuclear saturation density used for axis labels, g/cm^3. */
export const RHO_SAT = 2.7e14;

export interface EOS {
  name: string;
  /** Energy density (km^-2) at pressure P (km^-2). */
  eps(P: number): number;
  /** d eps / dP at pressure P. */
  dedP(P: number): number;
  /** Largest pressure the table is meant for (km^-2). */
  Pmax: number;
  /** Pressure (km^-2) at which the outward integration stops (the surface); default is 1e-14 of the central pressure. */
  Pstop?: number;
}

// ------------------------------------------------------------ polytropic and piecewise polytropic
export type Piece = { K: number; Gamma: number; rho0: number; a: number; P0: number }; // rho in g/cm3, K cgs
export type PiecewiseSpec = { rhoBreaks: number[]; K: number[]; Gamma: number[]; rhoStop?: number };

/** Piecewise polytrope in rest-mass density: P = K_i rho^Gamma_i for rho_{i-1} <= rho < rho_i, energy density continuous (Read et al. 2009, Eqs. 7 and 11). */
export function piecewise(name: string, spec: PiecewiseSpec): EOS {
  const n = spec.K.length, pieces: Piece[] = []; let aPrev = 0, rhoPrev = 0;
  for (let i = 0; i < n; i++) {
    const K = spec.K[i], g = spec.Gamma[i]; let a = 0;
    if (i > 0) { const rb = spec.rhoBreaks[i - 1], pPrev = pieces[i - 1]; const epsOverRho = (1 + pPrev.a) + (pPrev.K / (pPrev.Gamma - 1)) * Math.pow(rb, pPrev.Gamma - 1) / (C * C); a = epsOverRho - 1 - (K / (g - 1)) * Math.pow(rb, g - 1) / (C * C); }
    pieces.push({ K, Gamma: g, rho0: i === 0 ? 0 : spec.rhoBreaks[i - 1], a, P0: i === 0 ? 0 : K * Math.pow(spec.rhoBreaks[i - 1], g) });
    void aPrev; void rhoPrev;
  }
  const pieceOfP = (Pcgs: number) => { let k = 0; for (let i = 1; i < n; i++) if (Pcgs >= pieces[i].P0) k = i; return pieces[k]; };
  return {
    name, Pmax: Infinity, Pstop: spec.rhoStop ? CGS_TO_KM2 * pieces[0].K * Math.pow(spec.rhoStop, pieces[0].Gamma) : undefined,
    eps(P) { const Pc = P / CGS_TO_KM2; if (!(Pc > 0)) return 0; const q = pieceOfP(Pc), rho = Math.pow(Pc / q.K, 1 / q.Gamma); return CGS_TO_KM2 * ((1 + q.a) * rho * C * C + Pc / (q.Gamma - 1)); },
    dedP(P) { const Pc = P / CGS_TO_KM2; if (!(Pc > 0)) return 0; const q = pieceOfP(Pc), rho = Math.pow(Pc / q.K, 1 / q.Gamma), e = (1 + q.a) * rho * C * C + Pc / (q.Gamma - 1); return (e + Pc) / (q.Gamma * Pc); },
  };
}
/** Simple polytrope P = K rho^Gamma (rest-mass density rho in g/cm3; energy density eps = rho c^2 + P/(Gamma-1)). */
export const polytrope = (K: number, Gamma: number) => piecewise(`polytrope Gamma = ${Gamma}`, { rhoBreaks: [], K: [K], Gamma: [Gamma] });
/** K from the pressure P1 (dyn/cm2) at the density rho1 (g/cm3): K = P1 / rho1^Gamma. */
export const kFromPressure = (P1: number, rho1: number, Gamma: number) => P1 / Math.pow(rho1, Gamma);

/** Read, Lackey, Owen and Friedman (2009), Phys. Rev. D 79, 124032: the low-density crust fit (Table II, SLy) and the core pieces
 *  joined at rho1 = 10^14.7 and rho2 = 10^15.0 g/cm3, parameterised by log10 p1 (dyn/cm2) and Gamma1, Gamma2, Gamma3. */
/** The K values of Table II are for the pressure divided by c^2 (g/cm3); multiplying by c^2 makes the crust join the core fit at rho0 of about 1.5e14 g/cm3 and gives the neutron-drip pressure, as checked in the tests. */
export const READ_CRUST = { K: [6.80110e-9, 1.06186e-6, 5.32697e1, 3.99874e-8].map((k) => k * C * C), Gamma: [1.58425, 1.28733, 0.62223, 1.35692], rho: [2.44034e7, 3.78358e11, 2.62780e12] };
export function readPiecewise(name: string, logp1: number, G1: number, G2: number, G3: number): EOS {
  const rho1 = Math.pow(10, 14.7), rho2 = 1e15, p1 = Math.pow(10, logp1);
  const K1 = p1 / Math.pow(rho1, G1), K2 = p1 / Math.pow(rho1, G2), K3 = K2 * Math.pow(rho2, G2 - G3);
  const [c1, c2, c3, c4] = READ_CRUST.K, [g1, g2, g3, g4] = READ_CRUST.Gamma;
  const rho0 = Math.pow(c4 / K1, 1 / (G1 - g4)); // where the first core piece meets the last crust piece
  return piecewise(name, { rhoBreaks: [...READ_CRUST.rho, rho0, rho1, rho2], K: [c1, c2, c3, c4, K1, K2, K3], Gamma: [g1, g2, g3, g4, G1, G2, G3], rhoStop: 1e6 });
}
export const READ_FITS: { id: string; name: string; logp1: number; G1: number; G2: number; G3: number }[] = [
  { id: 'sly', name: 'SLy (Read et al. fit)', logp1: 34.384, G1: 3.005, G2: 2.988, G3: 2.851 },
  { id: 'ap4', name: 'AP4 (Read et al. fit)', logp1: 34.269, G1: 2.830, G2: 3.445, G3: 3.348 },
  { id: 'ms1', name: 'MS1 (Read et al. fit)', logp1: 34.858, G1: 3.224, G2: 3.033, G3: 1.325 },
];

// ------------------------------------------------------------ two power laws: eps = a1 p^G1 + a2 p^G2, in solar units
/** Energy density as a sum of two power laws of the pressure, both in units of eps_sun = rho_sun c^2 = 1 / r_sun^2, r_sun = G Msun / c^2
 *  (the form used by Chen, Zhou and Zhang 2026, arXiv:2607.00070). */
export function powerPair(a1: number, G1: number, a2: number, G2: number): EOS {
  const e0 = 1 / (MSUN_KM * MSUN_KM);
  return {
    name: 'two power laws', Pmax: Infinity,
    eps(P) { if (!(P > 0)) return 0; const x = P / e0; return e0 * (a1 * Math.pow(x, G1) + a2 * Math.pow(x, G2)); },
    dedP(P) { if (!(P > 0)) return 1e12; const x = P / e0; return a1 * G1 * Math.pow(x, G1 - 1) + a2 * G2 * Math.pow(x, G2 - 1); },
  };
}

// ------------------------------------------------------------ ideal neutron Fermi gas (Oppenheimer and Volkoff 1939)
const K0_CGS = (MN ** 4 * C ** 5) / (Math.PI ** 2 * HBAR ** 3); // erg/cm3
function series(x: number) { // Pbar, Ebar and series for x < 0.5 (termwise integrals of x^4/3 (1+x^2)^(-1/2) and x^2 (1+x^2)^(1/2))
  let p = 0, e = 0, bm = 1, bp = 1; const x2 = x * x; let xp = x;
  for (let k = 0; k < 14; k++) {
    if (k > 0) { bm *= (-0.5 - (k - 1)) / k; bp *= (0.5 - (k - 1)) / k; }
    p += (bm / 3) * (xp * x2 * x2) / (2 * k + 5); e += bp * (xp * x2) / (2 * k + 3); xp *= x2;
  }
  return { P: p, E: e };
}
const fermiBar = (x: number) => x < 0.5 ? series(x) : { P: (x * (2 * x * x - 3) * Math.sqrt(1 + x * x) + 3 * Math.asinh(x)) / 24, E: (x * (2 * x * x + 1) * Math.sqrt(1 + x * x) - Math.asinh(x)) / 8 };
export function fermiGas(): EOS {
  const k0 = K0_CGS * CGS_TO_KM2;
  const xOfP = (P: number) => { let lo = -12, hi = 6; const t = P / k0; for (let i = 0; i < 100; i++) { const m = (lo + hi) / 2; if (fermiBar(Math.exp(m)).P < t) lo = m; else hi = m; } return Math.exp((lo + hi) / 2); };
  return {
    name: 'ideal neutron gas', Pmax: Infinity,
    eps(P) { if (!(P > 0)) return 0; return k0 * fermiBar(xOfP(P)).E; },
    dedP(P) { if (!(P > 0)) return 1e12; const x = xOfP(P); return 3 * (1 + x * x) / (x * x); },
  };
}

// ------------------------------------------------------------ structure
export type Star = { Pc: number; epsC: number; M: number; R: number; C: number; k2: number; Lambda: number; y: number; steps: number; ok: boolean };
export type Profile = { r: number[]; m: number[]; P: number[]; eps: number[] };

function rhs(eos: EOS, r: number, s: number[], out: number[]) {
  const m = s[0], P = Math.max(s[1], 0), y = s[2], e = eos.eps(P), f = 1 - (2 * m) / r, el = 1 / f;
  const dP = (-(e + P) * (m + 4 * Math.PI * r ** 3 * P)) / (r * r * f);
  const nup = (2 * el * (m + 4 * Math.PI * r ** 3 * P)) / (r * r);
  const Q = 4 * Math.PI * el * (5 * e + 9 * P + (e + P) * eos.dedP(P)) - (6 * el) / (r * r) - nup * nup;
  out[0] = 4 * Math.PI * r * r * e; out[1] = dP;
  out[2] = (-y * y - y * el * (1 + 4 * Math.PI * r * r * (P - e)) - r * r * Q) / r;
}
// Dormand-Prince 5(4) coefficients
const A = [[], [1 / 5], [3 / 40, 9 / 40], [44 / 45, -56 / 15, 32 / 9], [19372 / 6561, -25360 / 2187, 64448 / 6561, -212 / 729], [9017 / 3168, -355 / 33, 46732 / 5247, 49 / 176, -5103 / 18656], [35 / 384, 0, 500 / 1113, 125 / 192, -2187 / 6784, 11 / 84]];
const B5 = [35 / 384, 0, 500 / 1113, 125 / 192, -2187 / 6784, 11 / 84, 0], B4 = [5179 / 57600, 0, 7571 / 16695, 393 / 640, -92097 / 339200, 187 / 2100, 1 / 40], CN = [0, 1 / 5, 3 / 10, 4 / 5, 8 / 9, 1, 1];

/** Solve the structure for central energy density epsC (km^-2). Integrates outward until the pressure falls to Pc * surfaceRatio. */
export function solve(eos: EOS, epsC: number, opts: { rtol?: number; surface?: number; profile?: boolean } = {}): { star: Star; profile: Profile | null } {
  const rtol = opts.rtol ?? 1e-9, floor = opts.surface ?? 1e-14;
  // central pressure from epsC: bisection on the monotone eos.eps
  let lo = 1e-30, hi = epsC * 3; for (let i = 0; i < 300; i++) { const mid = Math.sqrt(lo * hi); if (eos.eps(mid) < epsC) lo = mid; else hi = mid; if (hi / lo < 1 + 1e-13) break; }
  const Pc = Math.sqrt(lo * hi);
  let r = 1e-3, s = [(4 * Math.PI / 3) * epsC * r ** 3, Pc - 2 * Math.PI * (epsC + Pc) * (Pc + epsC / 3) * r * r, 2];
  const pr: Profile | null = opts.profile ? { r: [0, r], m: [0, s[0]], P: [Pc, s[1]], eps: [epsC, eos.eps(s[1])] } : null;
  let h = 1e-3, steps = 0, ok = true; const k: number[][] = Array.from({ length: 7 }, () => [0, 0, 0]); const tmp = [0, 0, 0];
  const Pstop = opts.surface !== undefined ? Pc * floor : (eos.Pstop ?? Pc * floor);
  /** One Dormand-Prince step of length hh from (r, st): returns the 5th-order state and the scaled error. */
  const rk = (st: number[], hh: number): { s5: number[]; err: number } => {
    for (let i = 0; i < 7; i++) {
      for (let j = 0; j < 3; j++) { let v = st[j]; for (let l = 0; l < i; l++) v += hh * (A[i][l] ?? 0) * k[l][j]; tmp[j] = v; }
      rhs(eos, r + CN[i] * hh, tmp, k[i]);
    }
    const s5 = [0, 0, 0]; let err = 0;
    for (let j = 0; j < 3; j++) { let v5 = st[j], v4 = st[j]; for (let i = 0; i < 7; i++) { v5 += hh * B5[i] * k[i][j]; v4 += hh * B4[i] * k[i][j]; } s5[j] = v5; err = Math.max(err, Math.abs(v5 - v4) / (rtol * Math.max(Math.abs(st[j]), Math.abs(v5)) + 1e-30)); }
    return { s5, err };
  };
  while (s[1] > Pstop) {
    if (++steps > 400000 || !(h > 1e-14)) { ok = false; break; }
    const { s5, err } = rk(s, h);
    if (!(err <= 1) || !Number.isFinite(err)) { h *= Number.isFinite(err) ? Math.max(0.2, 0.9 * Math.pow(err, -0.2)) : 0.1; continue; }
    if (s5[1] <= Pstop) { // the step crosses the surface: find the length that lands on it (bisection on the same step)
      let a = 0, b = h, last = s5;
      for (let it = 0; it < 60; it++) { const mid = (a + b) / 2, t = rk(s, mid).s5; if (t[1] > Pstop) a = mid; else b = mid; last = t; if (Math.abs(t[1] - Pstop) < 1e-13 * Pstop) break; }
      r += (a + b) / 2; s = last; if (pr) { pr.r.push(r); pr.m.push(s[0]); pr.P.push(s[1]); pr.eps.push(eos.eps(s[1])); } break;
    }
    r += h; s = s5; if (pr) { pr.r.push(r); pr.m.push(s[0]); pr.P.push(s[1]); pr.eps.push(eos.eps(s[1])); }
    h *= Math.min(5, Math.max(0.2, 0.9 * Math.pow(Math.max(err, 1e-10), -0.2)));
  }
  const M = s[0], R = r, Cc = M / R, star: Star = { Pc, epsC, M: M / MSUN_KM, R, C: Cc, k2: NaN, Lambda: NaN, y: s[2], steps, ok };
  if (ok && Cc < 0.5) { star.k2 = loveK2(Cc, s[2]); star.Lambda = (2 / 3) * star.k2 / Cc ** 5; }
  return { star, profile: pr };
}
/** Tidal Love number k2 from compactness C = M/R and y = R H'(R) / H(R) (Hinderer 2008; Hinderer et al. 2010, ApJ 677 1216 and PRD 81 123016; as in Yagi and Yunes 2013, Eq. 53). */
export function loveK2(C: number, y: number): number {
  const pre = (8 / 5) * (1 - 2 * C) ** 2 * (2 + 2 * C * (y - 1) - y);
  if (C < 0.03) { // the closed form loses digits to cancellation at small C: use the exact series of its denominator in C (orders 5 to 14, from sympy)
    const c = [16 * (y + 3) / 5, -16 * y / 5, -32 * (3 * y + 1) / 35, -32 * (3 * y + 2) / 35, -64 * (y + 1) / 21, -128 * (3 * y + 4) / 105, -256 * (3 * y + 5) / 165, -1024 * (y + 2) / 165, -2048 * (3 * y + 7) / 715, -4096 * (3 * y + 8) / 1001];
    let d = 0; for (let n = c.length - 1; n >= 0; n--) d = d * C + c[n];
    return pre / d;
  }
  const a = 2 * C * (6 - 3 * y + 3 * C * (5 * y - 8)) + 4 * C ** 3 * (13 - 11 * y + C * (3 * y - 2) + 2 * C * C * (1 + y)) + 3 * (1 - 2 * C) ** 2 * (2 - y + 2 * C * (y - 1)) * Math.log(1 - 2 * C);
  return pre * C ** 5 / a;
}
/** Binary tidal deformability Lambda~ (Flanagan and Hinderer 2008; Favata 2014) from two masses and their Lambdas. */
export function lambdaTilde(m1: number, m2: number, L1: number, L2: number) { return (16 / 13) * (((m1 + 12 * m2) * m1 ** 4 * L1 + (m2 + 12 * m1) * m2 ** 4 * L2) / (m1 + m2) ** 5); }
export const chirpMass = (m1: number, m2: number) => Math.pow(m1 * m2, 0.6) / Math.pow(m1 + m2, 0.2);

export type Curve = { stars: Star[]; iMax: number; Mmax: number; Rmax: number; Cmax: number; epsMax: number };
/** Mass-radius curve over central mass-energy densities rhoLo..rhoHi (g/cm3), n points, with the maximum mass refined by golden-section search. */
export function curve(eos: EOS, rhoLo: number, rhoHi: number, n = 50, opts: { rtol?: number } = {}): Curve {
  const toE = (rho: number) => rho * C * C * CGS_TO_KM2, stars: Star[] = [];
  for (let i = 0; i < n; i++) stars.push(solve(eos, toE(rhoLo * Math.pow(rhoHi / rhoLo, i / (n - 1))), opts).star);
  let iMax = 0; for (let i = 0; i < n; i++) if (stars[i].ok && stars[i].M > stars[iMax].M) iMax = i;
  let best = stars[iMax];
  if (iMax > 0 && iMax < n - 1) {
    let a = Math.log(stars[iMax - 1].epsC), b = Math.log(stars[iMax + 1].epsC); const g = (Math.sqrt(5) - 1) / 2;
    let c = b - g * (b - a), d = a + g * (b - a), fc = solve(eos, Math.exp(c), opts).star, fd = solve(eos, Math.exp(d), opts).star;
    for (let i = 0; i < 40; i++) { if (fc.M > fd.M) { b = d; d = c; fd = fc; c = b - g * (b - a); fc = solve(eos, Math.exp(c), opts).star; } else { a = c; c = d; fc = fd; d = a + g * (b - a); fd = solve(eos, Math.exp(d), opts).star; } }
    const m = solve(eos, Math.exp((a + b) / 2), opts).star; if (m.M >= best.M) best = m;
  }
  return { stars, iMax, Mmax: best.M, Rmax: best.R, Cmax: best.C, epsMax: best.epsC };
}
/** Central energy density (km^-2) of the stable star of mass M (solar masses): bisection on the rising branch below the maximum. */
export function starOfMass(eos: EOS, M: number, cur: Curve, opts: { rtol?: number } = {}): Star | null {
  if (!(M > 0) || M > cur.Mmax) return null;
  let lo = cur.stars.find((s) => s.ok)!.epsC, hi = cur.epsMax; if (solve(eos, lo, opts).star.M > M) return null;
  for (let i = 0; i < 60; i++) { const mid = Math.sqrt(lo * hi), m = solve(eos, mid, opts).star.M; if (m < M) lo = mid; else hi = mid; if (hi / lo < 1 + 1e-9) break; }
  return solve(eos, Math.sqrt(lo * hi), opts).star;
}

// ------------------------------------------------------------ equation-of-state specs (so a worker can rebuild them)
export type EosSpec = { kind: 'read'; name: string; logp1: number; G1: number; G2: number; G3: number } | { kind: 'poly'; Gamma: number; logP: number } | { kind: 'pair'; a1: number; G1: number; a2: number; G2: number } | { kind: 'fermi' };
export function makeEos(s: EosSpec): EOS {
  if (s.kind === 'read') return readPiecewise(s.name, s.logp1, s.G1, s.G2, s.G3);
  if (s.kind === 'poly') return polytrope(kFromPressure(Math.pow(10, s.logP), Math.pow(10, 14.7), s.Gamma), s.Gamma);
  if (s.kind === 'pair') return powerPair(s.a1, s.G1, s.a2, s.G2);
  if (s.kind === 'pair') return powerPair(s.a1, s.G1, s.a2, s.G2);
  return fermiGas();
}
/** Validate an EOS spec; returns a message or null. */
export function checkSpec(s: EosSpec): string | null {
  if (s.kind === 'read') { if (![s.logp1, s.G1, s.G2, s.G3].every(Number.isFinite)) return 'Every EOS parameter needs a number.'; if (s.logp1 < 33 || s.logp1 > 36) return 'log10 p1 should be between 33 and 36 (dyn/cm²); realistic values are 34.2 to 34.9.'; if ([s.G1, s.G2, s.G3].some((g) => g < 0.5 || g > 8)) return 'Each adiabatic index Γ should be between 0.5 and 8.'; if (s.G1 <= READ_CRUST.Gamma[3]) return 'Γ₁ must be above the crust value 1.357 for the crust to join the core.'; }
  if (s.kind === 'poly') { if (!Number.isFinite(s.Gamma) || !Number.isFinite(s.logP)) return 'The polytrope needs Γ and the pressure as numbers.'; if (s.Gamma <= 1.05 || s.Gamma > 6) return 'Γ should be between 1.05 and 6.'; if (s.logP < 30 || s.logP > 37) return 'The log10 pressure at 5×10¹⁴ g/cm³ should be between 30 and 37 (dyn/cm²).'; }
  if (s.kind === 'pair') { if (![s.a1, s.G1, s.a2, s.G2].every(Number.isFinite)) return 'Every EOS parameter needs a number.'; if (s.a1 <= 0 || s.a2 <= 0) return 'The coefficients a₁ and a₂ must be above 0.'; if (s.G1 <= 0 || s.G2 <= 0 || s.G1 > 5 || s.G2 > 5) return 'The exponents must be between 0 and 5.'; }
  return null;
}
