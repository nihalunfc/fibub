// #T1746 Accretion disks: geometrically thin, optically thick disks (Shakura and Sunyaev 1973, A&A 24, 337).
// Plain TypeScript, no DOM. cgs units unless a name says otherwise; radii are in gravitational radii r_g = GM/c^2.
//
// Temperature: three flux profiles. "ss": Newtonian zero-torque disk, F = 3 G M Mdot / (8 pi R^3) (1 - sqrt(r_in/R));
// "nt": the relativistic Novikov-Thorne / Page-Thorne (1974, ApJ 191, 499) flux for a Kerr black hole,
// F = Mdot f / (4 pi r) with f = -Omega' / (E - Omega L)^2 * integral from r_isco to r of (E - Omega L) L' dr (G = c = M = 1),
// using the circular-orbit E, L, Omega of Bardeen, Press and Teukolsky (1972); "p75": T proportional to r^(-3/4)
// (the multicolour disk of Mitsuda et al. 1984, the XSPEC diskbb model). The spectrum is the sum of local blackbodies
// (optionally with a colour correction f_col); gravitational redshift and light bending are not applied.
// Structure: the three Shakura-Sunyaev zones with the alpha viscosity (nu = alpha c_s H), solved exactly in each zone,
// Frank, King and Raine (2002), chapter 5, with the Kramers opacity 5e24 rho T^-3.5 and electron scattering 0.2 (1 + X).
import { isco, circular } from './kerr-orbits.ts';

export const G = 6.6743e-8, C = 2.99792458e10, MSUN = 1.98841e33, SIGMA = 5.670374419e-5, KB = 1.380649e-16, H = 6.62607015e-27;
export const MP = 1.67262192369e-24, ARAD = 7.5657233e-15, SIGMA_T = 6.6524587321e-25, YR = 3.15576e7, EV = 1.602176634e-12;

/** Eddington luminosity for ionised hydrogen, erg/s. */
export const eddington = (mSun: number) => 4 * Math.PI * G * mSun * MSUN * MP * C / SIGMA_T;
export const rg = (mSun: number) => G * mSun * MSUN / (C * C);
/** Radiative efficiency 1 - E_isco of a thin disk around a Kerr hole; a in (-1, 1), negative = retrograde disk. */
export function efficiency(a: number): number {
  const s: 1 | -1 = a >= 0 ? 1 : -1, r = isco(Math.abs(a), s), c = circular(r + 1e-9 * r, Math.abs(a), s);
  return c ? 1 - c.E : 1 - Math.sqrt(1 - 2 / (3 * r));
}
export const planck = (nu: number, T: number) => { const x = H * nu / (KB * T); return x > 700 ? 0 : (2 * H * nu ** 3 / (C * C)) / Math.expm1(x); };

export type Profile = 'nt' | 'ss' | 'p75';
export interface DiskInput {
  mSun: number;            // black hole or star mass, solar masses
  mdot?: number;           // accretion rate, g/s (give this or ledd)
  ledd?: number;           // L_acc / L_Edd, where L_acc = eta Mdot c^2
  spin: number;            // dimensionless spin in (-1, 1)
  star?: number;           // if set: the disk ends at this radius in km (star surface), not at the ISCO
  rout: number;            // outer radius in r_g
  profile: Profile;
  fcol: number;            // colour correction
  alpha: number;
  X: number;               // hydrogen mass fraction in the disk gas
}
export interface Disk {
  rg: number; rin: number; eta: number; ledd: number; mdot: number; mdotEdd: number; lacc: number;
  r: number[]; T: number[]; F: number[];     // grid in r_g, effective temperature K, flux erg/s/cm^2 (one face)
  lum: number;                                // L = 4 pi int F R dR over the grid (both faces), erg/s
  tmax: number; rTmax: number;
}

/** Page-Thorne relativistic flux per unit Mdot, dimensionless (G = c = M = 1), on the grid rs (rs[0] = r_isco). */
export function ntFlux(rs: number[], a: number): number[] {
  const s: 1 | -1 = a >= 0 ? 1 : -1, aa = Math.abs(a), rin = rs[0];
  const EL = (r: number) => { const c = circular(r, aa, s)!; return { E: c.E, L: c.L, Om: c.Omega }; };
  const Lp = (r: number) => { const h = 1e-5 * r; return (EL(r + h).L - EL(r - h).L) / (2 * h); };
  const g = (r: number) => { const { E, L, Om } = EL(r); return (E - Om * L) * Lp(r); };
  const x5 = [-0.9061798459386640, -0.5384693101056831, 0, 0.5384693101056831, 0.9061798459386640], w5 = [0.2369268850561891, 0.4786286704993665, 0.5688888888888889, 0.4786286704993665, 0.2369268850561891];
  const out: number[] = [0]; let acc = 0;
  for (let i = 1; i < rs.length; i++) {
    const lo = rs[i - 1], hi = rs[i], hm = (hi - lo) / 2, mid = (hi + lo) / 2; let sum = 0;
    for (let k = 0; k < 5; k++) { const r = mid + hm * x5[k]; sum += w5[k] * (r <= rin ? 0 : g(r)); }
    acc += sum * hm;
    const r = hi, { E, L, Om } = EL(r), Omp = -1.5 * Math.sqrt(r) / (r ** 1.5 + s * aa) ** 2;
    out.push(-Omp / (E - Om * L) ** 2 * acc / (4 * Math.PI * r));
  }
  // The first grid point sits on the ISCO where the flux is zero; make the table safe for logs.
  return out.map((v) => (v > 0 ? v : 0));
}

export function disk(p: DiskInput): Disk {
  const R_g = rg(p.mSun), ledd = eddington(p.mSun);
  let rin: number, eta: number;
  if (p.star) { rin = p.star * 1e5 / R_g; eta = 1 / (2 * rin); }
  else { rin = isco(Math.abs(p.spin), p.spin >= 0 ? 1 : -1); eta = efficiency(p.spin); }
  const mdot = p.mdot ?? (p.ledd! * ledd) / (eta * C * C);
  const lacc = eta * mdot * C * C;
  const n = 320, rs: number[] = [];
  const lo = rin * (1 + 1e-6), hi = Math.max(p.rout, rin * 1.01);
  for (let i = 0; i < n; i++) rs.push(lo * Math.pow(hi / lo, i / (n - 1)));
  const unit = mdot * C ** 6 / (G * G * (p.mSun * MSUN) ** 2);       // flux scale for the dimensionless NT flux
  let F: number[];
  if (p.profile === 'nt' && !p.star) F = ntFlux(rs, p.spin).map((v) => v * unit);
  else {
    const Fin = 3 * G * p.mSun * MSUN * mdot / (8 * Math.PI * (rin * R_g) ** 3);
    F = rs.map((r) => p.profile === 'p75'
      ? Fin * Math.pow(r / rin, -3)
      : 3 * G * p.mSun * MSUN * mdot / (8 * Math.PI * (r * R_g) ** 3) * (1 - Math.sqrt(rin / r)));
  }
  const T = F.map((f) => Math.pow(Math.max(f, 0) / SIGMA, 0.25));
  let lum = 0, tmax = 0, rT = rs[0];
  for (let i = 0; i < n; i++) {
    if (T[i] > tmax) { tmax = T[i]; rT = rs[i]; }
    if (i) lum += 0.5 * (F[i] * rs[i] * rs[i] + F[i - 1] * rs[i - 1] * rs[i - 1]) * Math.log(rs[i] / rs[i - 1]);
  }
  lum *= 4 * Math.PI * R_g * R_g;
  return { rg: R_g, rin, eta, ledd, mdot, mdotEdd: ledd / (eta * C * C), lacc, r: rs, T, F, lum, tmax, rTmax: rT };
}

/** Spectrum of the whole disk: nu L_nu (erg/s) for both faces, summed over local blackbodies. */
export function spectrum(d: Disk, fcol: number, nu: number[]): { Lnu: number[]; nuLnu: number[] } {
  const Lnu = nu.map((v) => {
    let s = 0;
    for (let i = 1; i < d.r.length; i++) {
      const f = (r: number, T: number) => (T > 0 ? r * r * planck(v, fcol * T) / fcol ** 4 : 0);
      s += 0.5 * (f(d.r[i], d.T[i]) + f(d.r[i - 1], d.T[i - 1])) * Math.log(d.r[i] / d.r[i - 1]);
    }
    return 4 * Math.PI * Math.PI * d.rg * d.rg * s;
  });
  return { Lnu, nuLnu: Lnu.map((l, i) => l * nu[i]) };
}

/** Frequency range that holds the spectrum: from well below the coolest ring to well above the hottest. */
export function nuRange(d: Disk, fcol: number, n = 160): number[] {
  const Tlo = Math.max(...[d.T[d.T.length - 1], d.tmax * 1e-3].filter((x) => x > 0)), lo = 0.03 * KB * fcol * Tlo / H, hi = 30 * KB * fcol * d.tmax / H;
  return Array.from({ length: n }, (_, i) => lo * Math.pow(hi / lo, i / (n - 1)));
}

// ------------------------------------------------------------------ vertical structure and zones

export type Zone = 'inner' | 'middle' | 'outer';
export interface Struct { r: number; zone: Zone; Sigma: number; rho: number; Tc: number; cs: number; H: number; tau: number; pr: number; Q: number; nu: number; tvisc: number; tth: number; tdyn: number; kff: number; kes: number; f: number }

/** Solves the three Shakura-Sunyaev zones at radius r (in r_g) with the zero-torque factor f = 1 - sqrt(r_in/r). */
export function structure(r: number, mSun: number, mdot: number, rin: number, alpha: number, X = 0.7, mu = 0.62): Struct | null {
  if (!(r > rin)) return null;
  const M = mSun * MSUN, R = r * rg(mSun), f = 1 - Math.sqrt(rin / r), Om = Math.sqrt(G * M / R ** 3);
  const S = mdot * f / (3 * Math.PI), Teff4 = 3 * G * M * mdot * f / (8 * Math.PI * SIGMA * R ** 3);
  const b = mu * MP / KB, kes = 0.2 * (1 + X), k0 = 5e24;
  const make = (cs: number, T: number) => {
    const Sigma = S * Om / (alpha * cs * cs), rho = S * Om * Om / (2 * alpha * cs ** 3);
    return { cs, T, Sigma, rho };
  };
  // inner: radiation pressure and electron scattering
  const csA = ARAD * kes * Teff4 / (4 * Om), TA = Math.pow(3 * S * Om * Om / (2 * alpha * ARAD * csA), 0.25);
  // middle: gas pressure and electron scattering
  const csB = Math.pow(3 / 8 * kes * Teff4 * S * Om / (alpha * b ** 4), 0.1);
  // outer: gas pressure and free-free (Kramers) opacity
  const csC = Math.pow(3 / 16 * k0 * Teff4 * S * S * Om ** 3 / (alpha * alpha * b ** 7.5), 0.05);
  const A = make(csA, TA), B = make(csB, b * csB * csB), Cc = make(csC, b * csC * csC);
  const kffC = k0 * Cc.rho * Cc.T ** -3.5;
  let zone: Zone, s: { cs: number; T: number; Sigma: number; rho: number };
  if (kffC > kes) { zone = 'outer'; s = Cc; }
  else if (ARAD * A.T ** 4 / 3 > A.rho * KB * A.T / (mu * MP)) { zone = 'inner'; s = A; }
  else { zone = 'middle'; s = B; }
  // Polish the zone's closed form with both pressures and both opacities (Newton in ln c_s, ln T).
  const res = (lc: number, lT: number) => {
    const cs = Math.exp(lc), T = Math.exp(lT), Sigma = S * Om / (alpha * cs * cs), rho = Sigma * Om / (2 * cs);
    const kap = kes + k0 * rho * T ** -3.5, P = rho * KB * T / (mu * MP) + ARAD * T ** 4 / 3;
    return [Math.log(P / rho / (cs * cs)), Math.log(T ** 4 / (0.375 * kap * Sigma * Teff4))];
  };
  let x = [Math.log(s.cs), Math.log(s.T)];
  for (let it = 0; it < 40; it++) {
    const f0 = res(x[0], x[1]), e = 1e-6, fa = res(x[0] + e, x[1]), fb = res(x[0], x[1] + e);
    const a11 = (fa[0] - f0[0]) / e, a12 = (fb[0] - f0[0]) / e, a21 = (fa[1] - f0[1]) / e, a22 = (fb[1] - f0[1]) / e, det = a11 * a22 - a12 * a21;
    if (!Number.isFinite(det) || Math.abs(det) < 1e-12) break;
    const dx = [-(a22 * f0[0] - a12 * f0[1]) / det, -(-a21 * f0[0] + a11 * f0[1]) / det];
    const step = Math.min(1, 1 / Math.max(1e-9, Math.abs(dx[0]), Math.abs(dx[1])));
    x = [x[0] + dx[0] * step, x[1] + dx[1] * step];
    if (Math.abs(dx[0]) < 1e-12 && Math.abs(dx[1]) < 1e-12) break;
  }
  if (Number.isFinite(x[0] + x[1]) && Math.max(...res(x[0], x[1]).map(Math.abs)) < 1e-8) {
    const cs = Math.exp(x[0]), T = Math.exp(x[1]);
    s = make(cs, T);
    const kff1 = k0 * s.rho * T ** -3.5, pr1 = (ARAD * T ** 4 / 3) / (s.rho * KB * T / (mu * MP));
    zone = kff1 > kes ? 'outer' : pr1 > 1 ? 'inner' : 'middle';
  }
  const Hh = s.cs / Om, kff = k0 * s.rho * s.T ** -3.5, kap = kes + kff;
  const nu = alpha * s.cs * Hh;
  return { r, zone, Sigma: s.Sigma, rho: s.rho, Tc: s.T, cs: s.cs, H: Hh, tau: kap * s.Sigma / 2, pr: (ARAD * s.T ** 4 / 3) / (s.rho * KB * s.T / (mu * MP)),
    Q: s.cs * Om / (Math.PI * G * s.Sigma), nu, tvisc: R * R / nu, tth: 1 / (alpha * Om), tdyn: 1 / Om, kff, kes, f };
}

/** Radii (in r_g) where the zones change and where the disk becomes self-gravitating (Toomre Q < 1), by scanning and bisection. */
export function zoneEdges(mSun: number, mdot: number, rin: number, rout: number, alpha: number, X = 0.7) {
  const n = 400, rs = Array.from({ length: n }, (_, i) => rin * 1.001 * Math.pow(rout / (rin * 1.001), i / (n - 1)));
  const at = (r: number) => structure(r, mSun, mdot, rin, alpha, X)!;
  const edges: { from: Zone; to: Zone; r: number }[] = []; let selfGrav: number | null = null;
  let prev = at(rs[0]);
  for (let i = 1; i < n; i++) {
    const cur = at(rs[i]);
    if (cur.zone !== prev.zone) {
      let a = rs[i - 1], b = rs[i];
      for (let k = 0; k < 50; k++) { const m = Math.sqrt(a * b); if (at(m).zone === prev.zone) a = m; else b = m; }
      edges.push({ from: prev.zone, to: cur.zone, r: Math.sqrt(a * b) });
    }
    if (selfGrav === null && cur.Q < 1 && prev.Q >= 1) {
      let a = rs[i - 1], b = rs[i];
      for (let k = 0; k < 50; k++) { const m = Math.sqrt(a * b); if (at(m).Q >= 1) a = m; else b = m; }
      selfGrav = Math.sqrt(a * b);
    }
    prev = cur;
  }
  return { edges, selfGrav };
}

/** Efficiency against spin from -0.998 to 0.998, for the chart. */
export function spinSweepEff(n = 61): { a: number[]; eta: number[] } {
  const a = Array.from({ length: n }, (_, i) => -0.998 + (1.996 * i) / (n - 1));
  return { a, eta: a.map(efficiency) };
}
