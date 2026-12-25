// WIMP direct detection: spin-independent nuclear recoil spectra in the standard halo model.
// Pure maths, no DOM. Method: Lewin and Smith (1996) Astropart. Phys. 6, 87 (rate, Helm form factor, v_min);
// the truncated Maxwell-Boltzmann velocity integral eta(v_min) in closed form: McCabe (2010) Phys. Rev. D 82, 023530;
// Poisson upper limits with a known background: Helene (1983) Nucl. Instrum. Meth. 212, 319 (equal to CLs for counting).

export const AMU = 0.9314940954;       // GeV
export const M_PROTON = 0.938272088;    // GeV
export const HBARC_FM = 0.1973269804;   // GeV fm
export const C_KMS = 299792.458, C_CMS = 2.99792458e10;
export const KG_PER_GEV = 1.78266192e-27;

export interface Nucleus { sym: string; A: number; mass: number; frac: number }
export interface Target { id: string; name: string; nuclei: Nucleus[] }
// A = mass number used in the form factor and the A^2 enhancement; mass = atomic mass in u; frac = share of the target's mass.
export const TARGETS: Target[] = [
  { id: 'Xe', name: 'Xenon', nuclei: [{ sym: 'Xe', A: 131, mass: 131.293, frac: 1 }] },
  { id: 'Ar', name: 'Argon', nuclei: [{ sym: 'Ar', A: 40, mass: 39.948, frac: 1 }] },
  { id: 'Ge', name: 'Germanium', nuclei: [{ sym: 'Ge', A: 73, mass: 72.630, frac: 1 }] },
  { id: 'Si', name: 'Silicon', nuclei: [{ sym: 'Si', A: 28, mass: 28.085, frac: 1 }] },
  { id: 'NaI', name: 'Sodium iodide (NaI)', nuclei: [{ sym: 'Na', A: 23, mass: 22.990, frac: 22.990 / 149.894 }, { sym: 'I', A: 127, mass: 126.904, frac: 126.904 / 149.894 }] },
  { id: 'CaWO4', name: 'Calcium tungstate (CaWO4)', nuclei: [{ sym: 'Ca', A: 40, mass: 40.078, frac: 40.078 / 287.92 }, { sym: 'W', A: 184, mass: 183.84, frac: 183.84 / 287.92 }, { sym: 'O', A: 16, mass: 15.999, frac: 4 * 15.999 / 287.92 }] },
];

export interface Halo { v0: number; vsun: number; vesc: number; rho: number; vorb: number; cosg: number; t0: number }
/** Standard halo model: v0 = 220 km/s, Sun's speed 232 km/s, escape 544 km/s, density 0.3 GeV/cm^3. */
export const SHM: Halo = { v0: 220, vsun: 232, vesc: 544, rho: 0.3, vorb: 29.8, cosg: 0.49, t0: 152.5 };
/** Baxter et al. (2021) arXiv 2105.00599 Table 1: v0 = 238 km/s, Sun = 238 + 12.2 (peculiar V) = 250.2 km/s, v_esc 544, rho 0.3, Earth orbital speed 29.8. Used by XENONnT (2303.14729). */
export const SHM_BAXTER: Halo = { ...SHM, v0: 238, vsun: 250.2 };
/** Earth's speed through the halo on a day of the year (0 = 1 January). */
export const earthSpeed = (h: Halo, day: number) => h.vsun + h.vorb * h.cosg * Math.cos((2 * Math.PI * (day - h.t0)) / 365.25);

function erf(x: number): number {
  // Abramowitz-Stegun 7.1.26 is too coarse; use a series / continued fraction with ~1e-15 accuracy
  const ax = Math.abs(x); let r: number;
  if (ax < 2.5) { let sum = ax, term = ax; for (let n = 1; n < 80; n++) { term *= -ax * ax / n; const d = term / (2 * n + 1); sum += d; if (Math.abs(d) < 1e-17 * Math.abs(sum)) break; } r = (2 / Math.sqrt(Math.PI)) * sum; }
  else { // erfc by continued fraction
    let f = 0; for (let k = 60; k >= 1; k--) f = k / 2 / (ax + f);
    r = 1 - Math.exp(-ax * ax) / Math.sqrt(Math.PI) / (ax + f);
  }
  return x < 0 ? -r : r;
}
export { erf };

/** eta(v_min) = integral over |v| > v_min of f(v)/v d^3v for the Maxwell-Boltzmann halo cut at v_esc, seen by a detector moving at vE. Units 1/(km/s). */
export function eta(vmin: number, vE: number, v0 = SHM.v0, vesc = SHM.vesc): number {
  const z = vesc / v0, Nesc = erf(z) - (2 / Math.sqrt(Math.PI)) * z * Math.exp(-z * z);
  const x = vmin / v0, y = vE / v0, e = Math.exp(-z * z);
  if (vE < 1e-9) vE = 1e-9;
  if (vmin < vesc - vE) return (1 / (2 * Nesc * vE)) * (erf(x + y) - erf(x - y) - ((4 / Math.sqrt(Math.PI)) * y) * e);
  if (vmin < vesc + vE) return (1 / (2 * Nesc * vE)) * (erf(z) - erf(x - y) - ((2 / Math.sqrt(Math.PI)) * (z + y - x)) * e);
  return 0;
}
/** Largest WIMP speed in the lab frame, so the highest recoil energy. */
export const vmax = (h: Halo, day = h.t0) => h.vesc + earthSpeed(h, day);

/** Helm form factor (Lewin and Smith): q in GeV, A mass number. */
export function helm(qGeV: number, A: number): number {
  const q = qGeV / HBARC_FM; // fm^-1
  const s = 0.9, a = 0.52, c = 1.23 * Math.cbrt(A) - 0.60;
  const rn = Math.sqrt(c * c + (7 / 3) * Math.PI * Math.PI * a * a - 5 * s * s);
  const x = q * rn;
  const j1 = x < 1e-3 ? x / 3 - (x * x * x) / 30 : Math.sin(x) / (x * x) - Math.cos(x) / x;
  const f = x < 1e-3 ? 1 - (x * x) / 10 : (3 * j1) / x;
  return f * Math.exp((-q * q * s * s) / 2);
}

export interface Model { mchi: number; sigma: number; halo: Halo; nucleus: Nucleus; day?: number; vE?: number }
const reduced = (a: number, b: number) => (a * b) / (a + b);
/** Minimum WIMP speed (km/s) that can give recoil energy ER (keV) to the nucleus. */
export function vmin(ER_keV: number, mchi: number, nu: Nucleus): number {
  const mN = nu.mass * AMU, muA = reduced(mchi, mN);
  return C_KMS * Math.sqrt((mN * ER_keV * 1e-6) / (2 * muA * muA));
}
/** Largest recoil energy (keV) for a WIMP of speed v (km/s). */
export function erMax(v: number, mchi: number, nu: Nucleus): number {
  const mN = nu.mass * AMU, muA = reduced(mchi, mN), b = v / C_KMS;
  return (2 * muA * muA * b * b / mN) * 1e6;
}
/** Differential rate dR/dE_R in events per kg of this nucleus per keV per day. sigma = WIMP-nucleon cross section in cm^2. */
export function dRdE(ER_keV: number, m: Model): number {
  const nu = m.nucleus, mN = nu.mass * AMU, muA = reduced(m.mchi, mN), muN = reduced(m.mchi, M_PROTON);
  const vE = m.vE ?? earthSpeed(m.halo, m.day ?? m.halo.t0);
  const vm = vmin(ER_keV, m.mchi, nu);
  const et = eta(vm, vE, m.halo.v0, m.halo.vesc) * C_KMS; // dimensionless
  if (!(et > 0)) return 0;
  const q = Math.sqrt(2 * mN * ER_keV * 1e-6), F = helm(q, nu.A);
  const sigma0 = m.sigma * nu.A * nu.A * (muA / muN) ** 2; // cm^2, zero-momentum, WIMP-nucleus
  const n = m.halo.rho / m.mchi;                           // WIMPs per cm^3
  const perGeV = (n * sigma0 * C_CMS * F * F * mN / (2 * muA * muA) * et) / (mN * KG_PER_GEV); // per kg per GeV per s
  return perGeV * 1e-6 * 86400;
}
/** Rate in a window (events per kg per day), by Simpson's rule on a logarithmic grid. */
export function rateInWindow(E1: number, E2: number, m: Model, n = 400): number {
  const top = Math.min(E2, erMax(vmax(m.halo, m.day ?? m.halo.t0) + (m.vE !== undefined ? 0 : 0), m.mchi, m.nucleus) * 1.0000001);
  if (!(top > E1)) return 0;
  const a = Math.log(E1), b = Math.log(top), h = (b - a) / n; let s = 0;
  for (let i = 0; i <= n; i++) { const E = Math.exp(a + i * h), w = i === 0 || i === n ? 1 : i % 2 ? 4 : 2; s += w * dRdE(E, m) * E; }
  return (s * h) / 3;
}
/** Total over the target's nuclei, weighted by mass fraction (per kg of target). */
export function targetDRdE(ER: number, m: Omit<Model, 'nucleus'>, t: Target) { return t.nuclei.reduce((s, nu) => s + nu.frac * dRdE(ER, { ...m, nucleus: nu }), 0); }
export function targetRate(E1: number, E2: number, m: Omit<Model, 'nucleus'>, t: Target) { return t.nuclei.reduce((s, nu) => s + nu.frac * rateInWindow(E1, E2, { ...m, nucleus: nu }), 0); }

export interface Modulation { days: number[]; rate: number[]; mean: number; amplitude: number; relative: number; peakDay: number; phaseText: string }
/** Rate (per kg per day) through the year, with the cosine amplitude from the maximum and minimum. */
export function modulation(E1: number, E2: number, m: Omit<Model, 'nucleus'>, t: Target, n = 73): Modulation {
  const days: number[] = [], rate: number[] = [];
  for (let i = 0; i < n; i++) { const d = (365.25 * i) / n; days.push(d); rate.push(targetRate(E1, E2, { ...m, day: d }, t)); }
  const mean = rate.reduce((s, v) => s + v, 0) / n, mx = Math.max(...rate), mn = Math.min(...rate);
  // fit rate = mean + A cos(2 pi (d - t0)/T): A = 2/n sum rate cos, B = 2/n sum rate sin
  let c = 0, s = 0; days.forEach((d, i) => { const ph = (2 * Math.PI * (d - m.halo.t0)) / 365.25; c += rate[i] * Math.cos(ph); s += rate[i] * Math.sin(ph); });
  const A = (2 * c) / n, B = (2 * s) / n, amp = A;
  void B; void mx; void mn;
  const peakDay = amp >= 0 ? m.halo.t0 : (m.halo.t0 + 365.25 / 2) % 365.25;
  return { days, rate, mean, amplitude: Math.abs(amp), relative: mean > 0 ? amp / mean : 0, peakDay, phaseText: amp >= 0 ? 'peaks near 2 June (Earth moves fastest against the halo)' : 'peaks near 2 December (the phase has flipped at these low energies)' };
}

// ---------- counting statistics ----------
const poissonCdf = (n: number, mean: number) => { let t = Math.exp(-mean), s = t; for (let k = 1; k <= n; k++) { t *= mean / k; s += t; } return s; };
/** Upper limit s_up on a signal at confidence cl (0.9 default) for n observed events and a known mean background b (Helene / CLs). */
export function poissonUpper(n: number, b: number, cl = 0.9): number {
  const f = (s: number) => poissonCdf(n, s + b) / poissonCdf(n, b) - (1 - cl);
  let lo = 0, hi = 10 + 5 * n + 5 * Math.sqrt(n + 1);
  if (f(0) <= 0) return 0;
  while (f(hi) > 0) hi *= 2;
  for (let i = 0; i < 200; i++) { const mid = (lo + hi) / 2; if (f(mid) > 0) lo = mid; else hi = mid; }
  return (lo + hi) / 2;
}
export interface LimitOpts { E1: number; E2: number; exposureTyr: number; efficiency: number; observed: number; background: number; cl: number }
/** Expected signal events for the exposure in the energy window. */
export function expectedEvents(mchi: number, sigma: number, halo: Halo, t: Target, o: LimitOpts) {
  return targetRate(o.E1, o.E2, { mchi, sigma, halo }, t) * o.exposureTyr * 1000 * 365.25 * o.efficiency;
}
/** Limit on the WIMP-nucleon cross section (cm^2) for one mass. Returns Infinity when no event can be seen. */
export function sigmaLimit(mchi: number, halo: Halo, t: Target, o: LimitOpts): number {
  const ref = 1e-45, N = expectedEvents(mchi, ref, halo, t, o);
  if (!(N > 1e-300)) return Infinity;
  return (ref * poissonUpper(o.observed, o.background, o.cl)) / N;
}
export function limitCurve(halo: Halo, t: Target, o: LimitOpts, m1 = 3, m2 = 10000, n = 40) {
  const mass: number[] = [], lim: number[] = [];
  for (let i = 0; i < n; i++) { const m = m1 * Math.pow(m2 / m1, i / (n - 1)), s = sigmaLimit(m, halo, t, o); if (Number.isFinite(s)) { mass.push(m); lim.push(s); } }
  return { mass, lim };
}
