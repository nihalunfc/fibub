// Primordial (hydrogen and helium only) gas in collisional ionisation equilibrium, plain TypeScript (no DOM).
// Rates are the fits of Katz, Weinberg and Hernquist (1996, ApJS 105, 19; Black 1981 and Cen 1992 for the high-temperature forms), their
// Tables 1 and 2 and equation 23 (Gaunt factor). cgs units inside: T in K, densities in cm^-3, cooling in erg cm^3 s^-1 per n_H^2.
// Compton cooling off the CMB uses the Thomson-scattering energy exchange 4 k sigma_T a_rad T_cmb^4 / (m_e c), which for T_cmb0 = 2.70 K
// gives the 5.41e-36 of KWH96 eq. 24 (their value is for 2.70 K; the tool uses the CMB temperature you set).
const K_B = 1.380649e-16, SIGMA_T = 6.6524587321e-25, A_RAD = 7.5657332e-15, M_E = 9.1093837015e-28, C_L = 2.99792458e10, M_H = 1.6735575e-24, G = 6.6743e-8;
const MPC = 3.0856775814913673e24, YR = 3.15576e7;

export type CoolPars = {
  /** helium mass fraction */ Yp: number;
  /** redshift (for Compton cooling and the mean density) */ z: number;
  /** CMB temperature today in K */ Tcmb: number;
  /** baryon fraction of the total mass, used in the free-fall time */ fb: number;
  h: number; Om: number; Ob: number;
};
export const COOL_DEFAULT: CoolPars = { Yp: 0.245, z: 0, Tcmb: 2.7255, fb: 0.156, h: 0.674, Om: 0.315, Ob: 0.0493 };

export function coolProblem(p: CoolPars): string | null {
  if (Object.values(p).some((v) => !Number.isFinite(v))) return 'Every setting needs a number.';
  if (!(p.Yp >= 0 && p.Yp <= 0.5)) return 'The helium mass fraction must be between 0 and 0.5.';
  if (!(p.z >= 0 && p.z <= 1000)) return 'The redshift must be between 0 and 1000.';
  if (!(p.Tcmb >= 1 && p.Tcmb <= 4)) return 'The CMB temperature must be between 1 and 4 K.';
  if (!(p.fb > 0.01 && p.fb <= 1)) return 'The baryon fraction must be between 0.01 and 1.';
  if (!(p.h > 0.3 && p.h < 1.2)) return 'h must be between 0.3 and 1.2.';
  if (!(p.Om > 0.02 && p.Om <= 1) || !(p.Ob > 0 && p.Ob <= p.Om)) return 'Ωm must be between 0.02 and 1 and Ωb must not exceed it.';
  return null;
}

const sq = (T: number) => 1 / (1 + Math.sqrt(T / 1e5));
/** Ionisation rates Gamma_e (cm^3/s) and recombination coefficients alpha (cm^3/s), KWH96 Table 2. */
export function rates(T: number) {
  const T3 = T / 1e3, T6 = T / 1e6, fac = Math.pow(T3, -0.2) / (1 + Math.pow(T6, 0.7));
  return {
    gHI: 5.85e-11 * Math.sqrt(T) * Math.exp(-157809.1 / T) * sq(T),
    gHeI: 2.38e-11 * Math.sqrt(T) * Math.exp(-285335.4 / T) * sq(T),
    gHeII: 5.68e-12 * Math.sqrt(T) * Math.exp(-631515 / T) * sq(T),
    aHII: 8.4e-11 / Math.sqrt(T) * fac,
    aHeII: 1.5e-10 * Math.pow(T, -0.6353),
    aD: 1.9e-3 * Math.pow(T, -1.5) * Math.exp(-470000 / T) * (1 + 0.3 * Math.exp(-94000 / T)),
    aHeIII: 3.36e-10 / Math.sqrt(T) * fac,
  };
}

export type Ion = { xHI: number; xHII: number; yHeI: number; yHeII: number; yHeIII: number; ne: number; y: number };
/** Collisional ionisation equilibrium: fractions of H (x) and He (y), and n_e per hydrogen nucleus (ne). */
export function ionisation(T: number, Yp: number): Ion {
  const r = rates(T), y = Yp / (4 * (1 - Yp));
  // hydrogen: n_HII / n_HI = Gamma / alpha (the electron density cancels)
  const sH = r.gHI / r.aHII, xHII = sH / (1 + sH), xHI = 1 / (1 + sH);
  const s1 = r.gHeI / (r.aHeII + r.aD), s2 = r.gHeII / r.aHeIII;
  // He0 : He+ : He++ = 1 : s1 : s1 s2, evaluated with logarithms so that neither limit overflows
  const t = [0, Math.log(s1), Math.log(s1) + Math.log(s2)].map((v) => (Number.isNaN(v) ? -Infinity : v)), m = Math.max(...t), e = t.map((v) => Math.exp(v - m)), w = e[0] + e[1] + e[2];
  const a = e[0] / w, b = e[1] / w, c = e[2] / w;
  return { xHI, xHII, yHeI: a, yHeII: b, yHeIII: c, ne: xHII + y * (b + 2 * c), y };
}

export type Lambda = {
  total: number; exc: number; ion: number; rec: number; brems: number; compton: number; excHI: number; excHeII: number;
  ionHI: number; ionHeI: number; ionHeII: number; recHII: number; recHeII: number; recHeIII: number; dielec: number; gff: number;
};
/** Cooling function Lambda_net(T) in erg cm^3 s^-1, per n_H^2: collisional excitation, ionisation, recombination, bremsstrahlung and Compton (can be negative if the gas is colder than the CMB). */
export function lambda(T: number, p: CoolPars): Lambda {
  const f = ionisation(T, p.Yp), y = f.y, ne = f.ne;
  const nHI = f.xHI, nHII = f.xHII, nHeI = y * f.yHeI, nHeII = y * f.yHeII, nHeIII = y * f.yHeIII;
  const s = sq(T), T3 = T / 1e3, T6 = T / 1e6, fac = Math.pow(T3, -0.2) / (1 + Math.pow(T6, 0.7));
  const excHI = 7.5e-19 * Math.exp(-118348 / T) * s * ne * nHI, excHeII = 5.54e-17 * Math.pow(T, -0.397) * Math.exp(-473638 / T) * s * ne * nHeII;
  const ionHI = 1.27e-21 * Math.sqrt(T) * Math.exp(-157809.1 / T) * s * ne * nHI, ionHeI = 9.38e-22 * Math.sqrt(T) * Math.exp(-285335.4 / T) * s * ne * nHeI, ionHeII = 4.95e-22 * Math.sqrt(T) * Math.exp(-631515 / T) * s * ne * nHeII;
  const recHII = 8.7e-27 * Math.sqrt(T) * fac * ne * nHII, recHeII = 1.55e-26 * Math.pow(T, 0.3647) * ne * nHeII, recHeIII = 3.48e-26 * Math.sqrt(T) * fac * ne * nHeIII;
  const dielec = 1.24e-13 * Math.pow(T, -1.5) * Math.exp(-470000 / T) * (1 + 0.3 * Math.exp(-94000 / T)) * ne * nHeII;
  const gff = 1.1 + 0.34 * Math.exp(-Math.pow(5.5 - Math.log10(T), 2) / 3);
  const brems = 1.42e-27 * gff * Math.sqrt(T) * (nHII + nHeII + 4 * nHeIII) * ne;
  const Tc = p.Tcmb * (1 + p.z), kC = 4 * K_B * SIGMA_T * A_RAD * Math.pow(p.Tcmb, 4) / (M_E * C_L);
  const compton = kC * Math.pow(1 + p.z, 4) * ne * (T - Tc);
  const exc = excHI + excHeII, ion = ionHI + ionHeI + ionHeII, rec = recHII + recHeII + recHeIII + dielec;
  return { total: exc + ion + rec + brems + compton, exc, ion, rec, brems, compton, excHI, excHeII, ionHI, ionHeI, ionHeII, recHII, recHeII, recHeIII, dielec, gff };
}

/** Mean hydrogen number density at redshift z (cm^-3), flat universe. */
export function meanNH(p: CoolPars): number {
  const H0 = p.h * 100 * 1e5 / MPC, rhoc = 3 * H0 * H0 / (8 * Math.PI * G);
  return (1 - p.Yp) * p.Ob * rhoc / M_H * Math.pow(1 + p.z, 3);
}
/** Hubble time 1/H(z) in years for a flat matter + Lambda universe. */
export function hubbleTimeYr(p: CoolPars): number {
  const H0 = p.h * 100 * 1e5 / MPC; return 1 / (H0 * Math.sqrt(p.Om * Math.pow(1 + p.z, 3) + 1 - p.Om)) / YR;
}
/** Cooling time at constant volume, (3/2) n k T / (n_H^2 Lambda), in years (Infinity when the net rate is not cooling). */
export function coolingTimeYr(nH: number, T: number, p: CoolPars): number {
  const f = ionisation(T, p.Yp), L = lambda(T, p).total, nTot = nH * (1 + f.y + f.ne);
  if (!(L > 0)) return Infinity;
  return 1.5 * nTot * K_B * T / (nH * nH * L) / YR;
}
/** Free-fall time sqrt(3 pi / (32 G rho)) in years, with total density rho = baryon density / baryon fraction. */
export function freeFallTimeYr(nH: number, p: CoolPars): number {
  const rho = nH * M_H * (1 + 4 * ionisation(1e4, p.Yp).y) / p.fb;
  return Math.sqrt(3 * Math.PI / (32 * G * rho)) / YR;
}
/** Hydrogen density (cm^-3) at which t_cool = t_ff for a given temperature (closed form: t_cool ~ 1/n, t_ff ~ n^-1/2). NaN where the gas does not cool. */
export function equalTimesDensity(T: number, p: CoolPars): number {
  const A = coolingTimeYr(1, T, p), B = freeFallTimeYr(1, p); // times at n_H = 1 cm^-3: t_cool = A/n, t_ff = B/sqrt(n)
  if (!Number.isFinite(A)) return NaN; const r = A / B; return r * r;
}
/** Temperature (K) where Lambda_net peaks between lo and hi. */
export function lambdaPeak(p: CoolPars, lo = 1e4, hi = 1e6): { T: number; L: number } {
  let bt = lo, bl = -Infinity; for (let i = 0; i <= 400; i++) { const T = lo * Math.pow(hi / lo, i / 400), L = lambda(T, p).total; if (L > bl) { bl = L; bt = T; } }
  return { T: bt, L: bl };
}
/** Temperature where a given fraction of hydrogen is ionised in equilibrium. */
export function halfIonisedT(): number { let lo = 3e3, hi = 1e5; for (let i = 0; i < 60; i++) { const m = Math.sqrt(lo * hi); if (ionisation(m, 0).xHII > 0.5) hi = m; else lo = m; } return Math.sqrt(lo * hi); }
