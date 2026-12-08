// Tidal disruption events (TDEs): tidal radius, Hills mass (with spin), debris energy spread, fallback time and rate,
// peak luminosity against Eddington, partial disruptions and the rate per galaxy. CGS units inside. No DOM.
// Sources: Rees 1988 (Nature 333, 523) and Phinney 1989 for the frozen-in t^-5/3 picture; Bardeen, Press and
// Teukolsky 1972 (ApJ 178, 347) for the marginally bound orbit radius used in the spin-dependent Hills mass (as in
// Kesden 2012, PRD 85, 024037); Guillochon and Ramirez-Ruiz 2013 (ApJ 767, 25, arXiv:1206.2350), appendix A,
// equations A5 to A10, for the hydrodynamic fits of peak rate, peak time and stripped mass; Stone and Metzger 2016
// (MNRAS 455, 859, arXiv:1410.7772) equation 27 for the rate per galaxy.
import { G, C, MSUN, MP, SIGMA_T, YR, efficiency } from './accretion-disks.ts';

export { G, C, MSUN, YR };
export const RSUN = 6.957e10; // IAU 2015 nominal solar radius, cm
export const DAY = 86400;

/** Tidal radius r_t = R* (M_bh / M*)^(1/3), cm. Masses in solar masses, radius in solar radii. */
export const tidalRadius = (mbh: number, ms: number, rs: number) => rs * RSUN * Math.cbrt(mbh / ms);
/** Gravitational radius GM/c^2, cm. */
export const rg = (mbh: number) => G * mbh * MSUN / (C * C);
/** Marginally bound (parabolic) equatorial orbit radius in units of GM/c^2 (Bardeen et al. 1972); a < 0 retrograde. */
export function rMarginallyBound(a: number): number {
  const s = Math.abs(a) > 1 ? Math.sign(a) : a;
  return 2 - s + 2 * Math.sqrt(1 - s);
}
/** Horizon radius r_+ in GM/c^2. */
export const rHorizon = (a: number) => 1 + Math.sqrt(1 - Math.min(1, a * a));

/**
 * Hills mass: the black hole mass above which r_t falls inside f GM/c^2 (f = 2 for the Schwarzschild radius, or the
 * marginally bound radius for capture of a parabolic star). M_H = (R* c^2 / (f G))^(3/2) M*^(-1/2), solar masses.
 */
export function hillsMass(ms: number, rs: number, f = 2): number {
  const R = rs * RSUN, M = ms * MSUN;
  return Math.pow(R * C * C / (f * G), 1.5) / Math.sqrt(M) / MSUN;
}

/**
 * Hills mass with the relativistic tidal tensor evaluated at the innermost bound (marginally bound) orbit, equatorial,
 * Mummery 2024 (arXiv:2312.00557) eq. 64: M_H = [5 R*^3 c^6 / (G^3 M*)]^(1/2) / (1 + sqrt(1 - a))^3, which is sqrt 5
 * times the Newtonian capture value above (r_mb = (1 + sqrt(1 - a))^2 GM/c^2). Negative a = retrograde.
 */
export const hillsMassGR = (ms: number, rs: number, a: number) => Math.sqrt(5) * hillsMass(ms, rs, rMarginallyBound(a));

/** Guillochon and Ramirez-Ruiz 2013 appendix A fits (A5 to A10). gamma is 5/3 or 4/3. */
export type Gamma = '5/3' | '4/3';
export const BETA_RANGE: Record<Gamma, [number, number]> = { '5/3': [0.5, 2.5], '4/3': [0.6, 4.0] };
export const BETA_D: Record<Gamma, number> = { '5/3': 0.9, '4/3': 1.85 };
export function grrA(g: Gamma, b: number): number {
  return g === '5/3' ? Math.exp((10.253 - 17.380 * b + 5.9988 * b * b) / (1 - 0.46573 * b - 4.5066 * b * b))
    : Math.exp((27.261 - 27.516 * b + 3.8716 * b * b) / (1 - 3.2605 * b - 1.3865 * b * b));
}
export function grrB(g: Gamma, b: number): number {
  const s = Math.sqrt(b);
  return g === '5/3' ? (-0.30908 + 1.1804 * s - 1.1764 * b) / (1 + 1.3089 * s - 4.1940 * b)
    : (-0.38670 + 0.57291 * s - 0.31231 * b) / (1 - 1.2744 * s - 0.90053 * b);
}
/** Fraction of the star's mass stripped, Delta M / M*: the fit below beta_d, 1 at or above it. */
export function grrC(g: Gamma, b: number): number {
  if (b >= BETA_D[g]) return 1;
  const v = g === '5/3' ? Math.exp((3.1647 - 6.3777 * b + 3.1797 * b * b) / (1 - 3.4137 * b + 2.4616 * b * b))
    : Math.exp((12.996 - 31.149 * b + 12.865 * b * b) / (1 - 5.3232 * b + 6.4262 * b * b));
  return Math.min(1, v);
}

export type TdeIn = { mbh: number; ms: number; rs: number; beta: number; gamma: Gamma; spin: number; eta?: number };
export type TdeOut = {
  rt: number; rp: number; rs: number; rg: number; rtOverRs: number; rmb: number; captured: boolean;
  hillsS: number; hillsSpin: number; hillsRetro: number; hillsGR: number;
  dE: number; tmin: number; mdotFrozen: number; mPeakFrozen: number;
  inFit: boolean; mdotGRR: number; tpeakGRR: number; dM: number; full: boolean;
  eta: number; lPeak: number; lEdd: number; mdotEdd: number; eddRatio: number; mdotPeakUse: number; tPeakUse: number;
  rate: number; vp: number;
};

/** Everything for one star and one black hole. mbh, ms in Msun, rs in Rsun; times in s, rates in g/s. */
export function tde(p: TdeIn): TdeOut {
  const { mbh, ms, rs, beta, gamma, spin } = p;
  const M = mbh * MSUN, Ms = ms * MSUN;
  const rt = tidalRadius(mbh, ms, rs), rp = rt / beta, Rg = rg(mbh), Rs = 2 * Rg;
  const rmb = rMarginallyBound(spin) * Rg;
  // Frozen-in energy spread at the tidal radius, Delta eps = G M R* / r_t^2 (Stone, Sari and Loeb 2013 argue it does not
  // grow with beta); the most bound debris returns after t_min = 2 pi G M / (2 Delta eps)^(3/2).
  const dE = G * M * rs * RSUN / (rt * rt);
  const tmin = 2 * Math.PI * G * M / Math.pow(2 * dE, 1.5);
  // Flat dM/deps = M* / (2 Delta eps) over the bound half: Mdot = M* / (3 t_min) (t/t_min)^(-5/3).
  const mdotFrozen = Ms / (3 * tmin);
  const [b0, b1] = BETA_RANGE[gamma], inFit = beta >= b0 && beta <= b1;
  const bb = Math.min(b1, Math.max(b0, beta));
  const m6 = mbh / 1e6;
  const mdotGRR = grrA(gamma, bb) * Math.pow(m6, -0.5) * ms * ms * Math.pow(rs, -1.5) * MSUN / YR;
  const tpeakGRR = grrB(gamma, bb) * Math.sqrt(m6) / ms * Math.pow(rs, 1.5) * YR;
  const frac = grrC(gamma, bb), full = beta >= BETA_D[gamma];
  const eta = p.eta && p.eta > 0 ? p.eta : efficiency(Math.max(-0.998, Math.min(0.998, spin)));
  const lEdd = 4 * Math.PI * G * M * MP * C / SIGMA_T, mdotEdd = lEdd / (eta * C * C);
  const mdotPeakUse = inFit ? mdotGRR : mdotFrozen * (full ? 1 : frac);
  const tPeakUse = inFit ? tpeakGRR : tmin;
  const lPeak = eta * mdotPeakUse * C * C;
  const rate = 2.9e-5 * Math.pow(mbh / 1e8, -0.404); // per year per galaxy, Stone and Metzger 2016 eq. 27
  const vp = Math.sqrt(2 * G * M / rp);
  return {
    rt, rp, rs: Rs, rg: Rg, rtOverRs: rt / Rs, rmb, captured: rp <= rmb,
    hillsS: hillsMass(ms, rs, 2), hillsSpin: hillsMass(ms, rs, rMarginallyBound(spin)), hillsRetro: hillsMass(ms, rs, rMarginallyBound(-Math.abs(spin))), hillsGR: hillsMassGR(ms, rs, spin),
    dE, tmin, mdotFrozen, mPeakFrozen: Ms / 2,
    inFit, mdotGRR, tpeakGRR, dM: frac * ms, full,
    eta, lPeak, lEdd, mdotEdd, eddRatio: mdotPeakUse / mdotEdd, mdotPeakUse, tPeakUse, rate, vp,
  };
}

/**
 * Fallback rate curve (g/s) at times t (s after disruption). 'frozen': the flat-dM/deps model, zero before t_min and
 * M* / (3 t_min) (t/t_min)^(-5/3) after. 'grr': the same t^-5/3 tail scaled so that it passes through the
 * Guillochon and Ramirez-Ruiz peak (t_peak, Mdot_peak), with a smooth rise before it (shape only illustrative).
 */
export function fallback(o: TdeOut, ms: number, ts: number[], model: 'frozen' | 'grr'): number[] {
  if (model === 'frozen') return ts.map((t) => (t < o.tmin ? 0 : o.mdotFrozen * Math.pow(t / o.tmin, -5 / 3)));
  const tp = o.tPeakUse, mp = o.mdotPeakUse, t0 = Math.min(o.tmin, 0.6 * tp);
  return ts.map((t) => {
    if (t <= t0) return 0;
    if (t >= tp) return mp * Math.pow(t / tp, -5 / 3);
    const x = (t - t0) / (tp - t0); return mp * x * x * (3 - 2 * x);
  });
}
/** Mass fallen back by time t in the frozen model, as a fraction of M* (tends to 1/2). */
export const fallenFrozen = (o: TdeOut, t: number) => (t <= o.tmin ? 0 : 0.5 * (1 - Math.pow(t / o.tmin, -2 / 3)));

/** Time after the peak when the fallback rate drops below the Eddington rate (s); 0 if it never exceeds it. */
export function superEddingtonTime(o: TdeOut): number {
  if (o.mdotPeakUse <= o.mdotEdd) return 0;
  return o.tPeakUse * Math.pow(o.mdotPeakUse / o.mdotEdd, 3 / 5) - o.tPeakUse;
}

/** Black hole mass (Msun) that gives an observed peak time t_peak (days) with the GRR13 B fit. */
export function massFromPeakTime(tDays: number, ms: number, rs: number, gamma: Gamma, beta: number): number {
  const B = grrB(gamma, beta), t = tDays * DAY / YR;
  return 1e6 * Math.pow(t * ms / (B * Math.pow(rs, 1.5)), 2);
}

export const PRESETS: { id: string; name: string; v: TdeIn; note: string }[] = [
  { id: 'sun', name: 'Sun-like star, 10⁶ M☉ black hole, β = 1', v: { mbh: 1e6, ms: 1, rs: 1, beta: 1, gamma: '4/3', spin: 0 }, note: 'The textbook case: a centrally concentrated (γ = 4/3) Sun-like star grazing the tidal radius.' },
  { id: 'full', name: 'Sun-like star, deep encounter β = 2', v: { mbh: 1e6, ms: 1, rs: 1, beta: 2, gamma: '4/3', spin: 0 }, note: 'β above β_d = 1.85: the whole star is destroyed.' },
  { id: 'partial', name: 'Partial disruption, β = 0.7', v: { mbh: 1e6, ms: 1, rs: 1, beta: 0.7, gamma: '5/3', spin: 0 }, note: 'Below β_d = 0.9 for γ = 5/3 only the outer layers are torn off; a core survives.' },
  { id: 'mdwarf', name: 'Low-mass star (0.3 M☉, γ = 5/3)', v: { mbh: 1e6, ms: 0.3, rs: 0.3, beta: 1, gamma: '5/3', spin: 0 }, note: 'Fully convective stars are close to a γ = 5/3 polytrope. Radius illustrative.' },
  { id: 'heavy', name: 'Near the Hills mass: 10⁸ M☉, spinning a = 0.9', v: { mbh: 1e8, ms: 1, rs: 1, beta: 1, gamma: '4/3', spin: 0.9 }, note: 'A non-spinning 10⁸ M☉ hole swallows a Sun-like star almost whole; prograde spin raises the Hills mass.' },
  { id: 'wd', name: 'White dwarf by a 10⁴ M☉ intermediate-mass black hole', v: { mbh: 1e4, ms: 0.6, rs: 0.0125, beta: 1, gamma: '5/3', spin: 0 }, note: 'White dwarfs can only be disrupted by black holes below about 10⁵ M☉. Radius illustrative; outside the GRR13 mass scalings, which were made for main-sequence stars.' },
];
