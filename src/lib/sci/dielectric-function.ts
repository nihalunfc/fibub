// Dielectric function models, optics of bulk and film, Kramers-Kronig, sum rules and bounded Levenberg-Marquardt:
// the basics people open RefFIT for. Plain TypeScript, no DOM.
// Convention: time dependence exp(-i w t), so eps = eps1 + i eps2 with eps2 >= 0 for absorbing media, N = n + i k = sqrt(eps).
// Energies are in eV inside the library; convert with fromUnit / toUnit.

export type C = [number, number];
const cadd = (a: C, b: C): C => [a[0] + b[0], a[1] + b[1]];
const csub = (a: C, b: C): C => [a[0] - b[0], a[1] - b[1]];
const cmul = (a: C, b: C): C => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
const cdiv = (a: C, b: C): C => { const d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; };
const csqrt = (a: C): C => { const r = Math.hypot(a[0], a[1]); const re = Math.sqrt(Math.max(0, (r + a[0]) / 2)); let im = Math.sqrt(Math.max(0, (r - a[0]) / 2)); if (a[1] < 0) im = -im; return [re, im]; };
const cabs2 = (a: C) => a[0] * a[0] + a[1] * a[1];
const cexp = (a: C): C => { const e = Math.exp(a[0]); return [e * Math.cos(a[1]), e * Math.sin(a[1])]; };
export const complex = { add: cadd, sub: csub, mul: cmul, div: cdiv, sqrt: csqrt, abs2: cabs2 };

// ---------- units ----------
export const HC = 1239.841984; // eV nm
export const CM = 8065.543937; // cm^-1 per eV
export const THZ = 241.798935; // THz per eV
export type Unit = 'eV' | 'cm-1' | 'nm' | 'THz';
export const UNITS: { id: Unit; label: string }[] = [{ id: 'eV', label: 'eV' }, { id: 'cm-1', label: 'cm⁻¹' }, { id: 'nm', label: 'nm' }, { id: 'THz', label: 'THz' }];
export const fromUnit = (x: number, u: Unit) => (u === 'eV' ? x : u === 'cm-1' ? x / CM : u === 'nm' ? HC / x : x / THZ);
export const toUnit = (E: number, u: Unit) => (u === 'eV' ? E : u === 'cm-1' ? E * CM : u === 'nm' ? HC / E : E * THZ);

// Frequency-type quantities (omega_p, gamma, resonance centres) are stored in eV. Papers print them in eV, THz, rad/s or cm^-1, often without saying which,
// so these converters are exported and the tool has a unit picker. "THz" here is the ordinary frequency nu = E / h; some papers use "THz" or "rad/ps" for the
// angular frequency omega = 2 pi nu, which is 2 pi times larger for the same energy (rad/ps = 1e12 rad/s).
export const RAD_PER_S_PER_EV = 2 * Math.PI * THZ * 1e12; // 1.5192674e15 rad/s per eV (= e / hbar)
export type FreqUnit = 'eV' | 'THz' | 'rad/s' | 'cm-1';
export const FREQ_UNITS: { id: FreqUnit; label: string }[] = [{ id: 'eV', label: 'eV' }, { id: 'THz', label: 'THz (frequency, not angular)' }, { id: 'rad/s', label: 'rad/s' }, { id: 'cm-1', label: 'cm⁻¹' }];
export const evToTHz = (e: number) => e * THZ;
export const thzToEv = (f: number) => f / THZ;
export const evToRadPerS = (e: number) => e * RAD_PER_S_PER_EV;
export const radPerSToEv = (w: number) => w / RAD_PER_S_PER_EV;
export const evToWavenumber = (e: number) => e * CM;
export const wavenumberToEv = (k: number) => k / CM;
/** Convert a frequency-type value given in `u` to eV. */
export const energyFromUnit = (x: number, u: FreqUnit) => (u === 'eV' ? x : u === 'THz' ? thzToEv(x) : u === 'rad/s' ? radPerSToEv(x) : wavenumberToEv(x));
/** Convert a value in eV to `u`. */
export const energyToUnit = (e: number, u: FreqUnit) => (u === 'eV' ? e : u === 'THz' ? evToTHz(e) : u === 'rad/s' ? evToRadPerS(e) : evToWavenumber(e));

// ---------- model ----------
export type CompKind = 'drude' | 'lorentz' | 'tl' | 'cauchy' | 'sellmeier';
export type Comp = { kind: CompKind; p: number[]; free?: boolean[]; lo?: number[]; hi?: number[] };
export type Model = { einf: number; comps: Comp[]; einfFree?: boolean };
export const COMP_INFO: Record<CompKind, { name: string; pn: string[]; unit: string[]; def: number[]; help: string }> = {
  drude: { name: 'Drude', pn: ['ωp', 'γ'], unit: ['eV', 'eV'], def: [9, 0.05], help: 'Free carriers: ε = −ωp² / (ω² + iγω). ωp is the plasma frequency, γ the scattering rate.' },
  lorentz: { name: 'Lorentz oscillator', pn: ['Ωp', 'ω0', 'γ'], unit: ['eV', 'eV', 'eV'], def: [3, 2, 0.2], help: 'A bound oscillator: ε = Ωp² / (ω0² − ω² − iγω). ω0 is its centre, γ its width, Ωp its strength.' },
  tl: { name: 'Tauc-Lorentz', pn: ['A', 'E0', 'C', 'Eg'], unit: ['eV', 'eV', 'eV', 'eV'], def: [100, 3.5, 1.5, 1.5], help: 'Amorphous semiconductors (Jellison and Modine 1996): a Lorentz peak with a Tauc gap Eg; ε1 comes from the Kramers-Kronig transform of ε2.' },
  cauchy: { name: 'Cauchy', pn: ['A', 'B', 'C'], unit: ['', 'µm²', 'µm⁴'], def: [1.5, 0.005, 0], help: 'A transparent material: n = A + B/λ² + C/λ⁴ with λ in µm. Adds n² − 1 to ε (leave ε∞ at 1).' },
  sellmeier: { name: 'Sellmeier', pn: ['B1', 'C1', 'B2', 'C2', 'B3', 'C3'], unit: ['', 'µm²', '', 'µm²', '', 'µm²'], def: [0.7, 0.005, 0.4, 0.013, 0.9, 100], help: 'A transparent material: ε = 1 + Σ Bi λ² / (λ² − Ci), λ in µm. Adds Σ Bi λ² / (λ² − Ci) (leave ε∞ at 1).' },
};
export const newComp = (kind: CompKind): Comp => ({ kind, p: COMP_INFO[kind].def.slice() });

function compEps(c: Comp, E: number): C {
  const p = c.p;
  switch (c.kind) {
    case 'drude': return cdiv([-p[0] * p[0], 0], [E * E, p[1] * E]);
    case 'lorentz': return cdiv([p[0] * p[0], 0], [p[1] * p[1] - E * E, -p[2] * E]);
    case 'cauchy': { const l = HC / E / 1000, l2 = l * l, n = p[0] + p[1] / l2 + p[2] / (l2 * l2); return [n * n - 1, 0]; }
    case 'sellmeier': { const l = HC / E / 1000, l2 = l * l; let s = 0; for (let i = 0; i < 6; i += 2) { if (p[i] !== 0 && l2 !== p[i + 1]) s += p[i] * l2 / (l2 - p[i + 1]); } return [s, 0]; }
    default: return [0, 0];
  }
}
/** Tauc-Lorentz eps2 (Jellison and Modine 1996). */
export function tlEps2(p: number[], E: number): number {
  const [A, E0, Cc, Eg] = p;
  if (!(E > Eg) || E <= 0) return 0;
  return (A * E0 * Cc * (E - Eg) ** 2) / (E * ((E * E - E0 * E0) ** 2 + Cc * Cc * E * E));
}

/**
 * Kramers-Kronig: eps1(E) - 1 = (2/pi) P int_0^inf E' eps2(E') / (E'^2 - E^2) dE', for each E, with the principal value
 * handled by subtracting the value at E and the substitution E' = s tan(theta) to reach infinity.
 */
export function kkEps1(eps2: (E: number) => number, Es: number[], n = 3000, scale?: number): number[] {
  const s = scale ?? Math.max(1e-6, Es.reduce((a, b) => a + b, 0) / Math.max(1, Es.length));
  const th = Math.PI / 2 / n, xs = new Float64Array(n), f = new Float64Array(n), w = new Float64Array(n);
  for (let k = 0; k < n; k++) { const t = (k + 0.5) * th, tn = Math.tan(t); xs[k] = s * tn; f[k] = xs[k] * eps2(xs[k]); w[k] = (s * th) / (Math.cos(t) ** 2); }
  return Es.map((E) => {
    const fE = E * eps2(E);
    let tot = 0;
    for (let k = 0; k < n; k++) {
      const d = xs[k] * xs[k] - E * E;
      if (Math.abs(d) < 1e-9 * E * E) { const h = 1e-5 * E; tot += w[k] * ((((E + h) * eps2(E + h)) - ((E - h) * eps2(E - h))) / (2 * h)) / (2 * E); continue; }
      tot += w[k] * (f[k] - fE) / d;
    }
    return (2 / Math.PI) * tot;
  });
}

/** eps(E) of the whole model at every energy in Es (eV). Tauc-Lorentz parts use one Kramers-Kronig pass for the whole list. */
export function epsSpectrum(m: Model, Es: number[], kkN = 2000): C[] {
  const out: C[] = Es.map((E) => [m.einf, 0] as C);
  for (const c of m.comps) {
    if (c.kind === 'tl') {
      const e1 = kkEps1((E) => tlEps2(c.p, E), Es, kkN, Math.max(c.p[1], 1e-3));
      Es.forEach((E, i) => { out[i] = cadd(out[i], [e1[i], tlEps2(c.p, E)]); });
    } else Es.forEach((E, i) => { out[i] = cadd(out[i], compEps(c, E)); });
  }
  return out;
}
export const epsAt = (m: Model, E: number): C => epsSpectrum(m, [E])[0];

// ---------- optics ----------
export const refractive = (eps: C): C => csqrt(eps);
/** Absorption coefficient in cm^-1. */
export const absorption = (k: number, E: number) => 4 * Math.PI * k * E * CM;
/** Optical conductivity sigma1 in ohm^-1 cm^-1 (eps2 times omega[cm^-1] / 60). */
export const sigma1 = (eps2: number, E: number) => (eps2 * E * CM) / 59.9584916;
export const lossFunction = (eps: C): number => { const d = cabs2(eps); return d ? eps[1] / d : 0; };

/** Complex Fresnel amplitudes at the interface n0 -> N (angle in degrees in medium n0). */
export function fresnel(n0: number, N: C, thetaDeg: number): { rs: C; rp: C; cosT: C } {
  const th = (thetaDeg * Math.PI) / 180, s0 = n0 * Math.sin(th), c0 = Math.cos(th);
  const cosT = csqrt(csub([1, 0], cdiv([s0 * s0, 0], cmul(N, N))));
  const a: C = [n0 * c0, 0], b = cmul(N, cosT);
  const rs = cdiv(csub(a, b), cadd(a, b));
  const c: C = cmul(N, [c0, 0]), d: C = [n0 * cosT[0], n0 * cosT[1]];
  const rp = cdiv(csub(c, d), cadd(c, d));
  return { rs, rp, cosT };
}
export type Pol = 's' | 'p' | 'avg';
/** Reflectance of a bulk sample (semi-infinite) in a medium n0. */
export function reflectance(eps: C, thetaDeg = 0, pol: Pol = 's', n0 = 1): number {
  const f = fresnel(n0, csqrt(eps), thetaDeg), Rs = cabs2(f.rs), Rp = cabs2(f.rp);
  return pol === 's' ? Rs : pol === 'p' ? Rp : (Rs + Rp) / 2;
}
export function normalR(eps: C): number { return reflectance(eps, 0, 's', 1); }

/**
 * A film (complex index Nf, thickness d in nm) between an ambient n0 and a thick substrate ns (real, back surface ignored),
 * by the characteristic (transfer) matrix. Returns R, T and A = 1 - R - T for s or p light at the given angle.
 */
export function filmRT(Nf: C, dnm: number, E: number, ns: number, thetaDeg = 0, pol: 's' | 'p' = 's', n0 = 1): { R: number; T: number; A: number } {
  const th = (thetaDeg * Math.PI) / 180, s0 = n0 * Math.sin(th), c0: C = [Math.cos(th), 0];
  const lam = HC / E;
  const cosF = csqrt(csub([1, 0], cdiv([s0 * s0, 0], cmul(Nf, Nf))));
  const cosS = csqrt([1 - (s0 / ns) ** 2, 0]);
  const eta = (N: C, cs: C): C => (pol === 's' ? cmul(N, cs) : cdiv(N, cs));
  const e0 = eta([n0, 0], c0), ef = eta(Nf, cosF), es = eta([ns, 0], cosS);
  const delta = cmul([(2 * Math.PI * dnm) / lam, 0], cmul(Nf, cosF));
  const cd: C = [Math.cos(delta[0]) * Math.cosh(delta[1]), -Math.sin(delta[0]) * Math.sinh(delta[1])];
  const sd: C = [Math.sin(delta[0]) * Math.cosh(delta[1]), Math.cos(delta[0]) * Math.sinh(delta[1])];
  // M = [[cd, -i sd / ef], [-i ef sd, cd]] ; [B, Cc] = M [1, es]
  const isd: C = [sd[1], -sd[0]]; // -i sin(delta): the exp(-i w t) convention
  const B = cadd(cd, cmul(cdiv(isd, ef), es));
  const Cc = cadd(cmul(cmul(ef, isd), [1, 0]), cmul(cd, es));
  const den = cadd(cmul(e0, B), Cc);
  const r = cdiv(csub(cmul(e0, B), Cc), den), t = cdiv([2 * e0[0], 2 * e0[1]], den);
  const R = cabs2(r), T = (es[0] / e0[0]) * cabs2(t);
  return { R, T, A: 1 - R - T };
}

// ---------- Kramers-Kronig of a measured reflectance ----------
export type KKOpts = { low: 'const' | 'hagen-rubens'; highPower: number };
/**
 * Phase of the reflected amplitude from R(E): theta(E) = -(E/pi) P int_0^inf ln R(E') / (E'^2 - E^2) dE'.
 * R is known on [E1, E2]; below E1 it is held constant or follows 1 - a sqrt(E) (Hagen-Rubens, for metals); above E2 it falls as E^-highPower
 * (0 = constant, 2 or 4 for free carriers or core electrons). Returns theta (rad) at each data energy.
 */
export function kkPhase(E: number[], R: number[], o: KKOpts, n = 14000): number[] {
  const m = E.length, E1 = E[0], E2 = E[m - 1], R1 = R[0], R2 = R[m - 1];
  const lnR = (x: number): number => {
    let r: number;
    if (x <= E1) { r = o.low === 'hagen-rubens' ? Math.max(1e-6, 1 - ((1 - R1) / Math.sqrt(E1)) * Math.sqrt(x)) : R1; }
    else if (x >= E2) r = R2 * Math.pow(E2 / x, o.highPower);
    else { let lo = 0, hi = m - 1; while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (E[mid] <= x) lo = mid; else hi = mid; } const t = (x - E[lo]) / (E[hi] - E[lo]); r = R[lo] + t * (R[hi] - R[lo]); }
    return Math.log(Math.max(r, 1e-12));
  };
  const s = Math.sqrt(E1 * E2), th = Math.PI / 2 / n, xs = new Float64Array(n), f = new Float64Array(n), w = new Float64Array(n);
  for (let k = 0; k < n; k++) { const t = (k + 0.5) * th; xs[k] = s * Math.tan(t); f[k] = lnR(xs[k]); w[k] = (s * th) / (Math.cos(t) ** 2); }
  return E.map((x, j) => {
    const fx = Math.log(Math.max(R[j], 1e-12)); let tot = 0;
    for (let k = 0; k < n; k++) { const d = xs[k] * xs[k] - x * x; if (Math.abs(d) < 1e-9 * x * x) continue; tot += w[k] * (f[k] - fx) / d; }
    return -(x / Math.PI) * tot;
  });
}
/** n, k, eps from R and the phase: r = sqrt(R) exp(i theta), N = (1 + r) / (1 - r). */
export function nkFromRTheta(R: number[], theta: number[]): { n: number[]; k: number[]; e1: number[]; e2: number[] } {
  const n: number[] = [], k: number[] = [], e1: number[] = [], e2: number[] = [];
  R.forEach((r, i) => { const a = Math.sqrt(r), rc: C = [a * Math.cos(theta[i]), a * Math.sin(theta[i])]; const N = cdiv(cadd([1, 0], rc), csub([1, 0], rc)); const e = cmul(N, N); n.push(N[0]); k.push(N[1]); e1.push(e[0]); e2.push(e[1]); });
  return { n, k, e1, e2 };
}

// ---------- sum rules ----------
/** Number density equivalent (m^-3) per eV^2 of the integral of E eps2 dE: 2 eps0 m_e / (pi hbar^2). */
export const NEFF_PER_EV2 = 4.617060e26; // was 4.6176e26 (1e-4 too high) until 2026-12-08; recomputed from scipy.constants
/** Cumulative effective electron density (m^-3) from eps2 on a grid: n_eff(E) = NEFF_PER_EV2 * int_0^E E' eps2(E') dE' (trapezoid, starting at the first point). */
export function neffCumulative(E: number[], e2: number[]): number[] {
  const out: number[] = [0]; let acc = 0;
  for (let i = 1; i < E.length; i++) { acc += 0.5 * (E[i] * e2[i] + E[i - 1] * e2[i - 1]) * (E[i] - E[i - 1]); out.push(acc * NEFF_PER_EV2); }
  return out;
}
/**
 * Plasma frequency (eV) of a free-carrier density n (m^-3) with effective-mass ratio m*: hbar sqrt(n e^2 / (eps0 m* m_e)).
 * Optional epsInf (default 1): with epsInf > 1 the SCREENED plasma frequency hbar sqrt(n e^2 / (eps0 m* m_e epsInf)) is returned (where eps1 crosses zero when
 * epsInf is the only other contribution); with the default you get the bare Drude parameter omega_p of eps = eps_inf - omega_p^2 / (w^2 + i gamma w).
 */
export const plasmaFromDensity = (nm3: number, mstar = 1, epsInf = 1) => Math.sqrt((2 * nm3) / (Math.PI * NEFF_PER_EV2 * mstar * epsInf));
/**
 * Inverse of plasmaFromDensity: carrier density n (m^-3) from a printed plasma frequency omegaP_eV (eV; use energyFromUnit if the paper gave THz, rad/s or cm^-1),
 * effective-mass ratio effectiveMass = m_star over m_e (default 1) and epsInf (default 1). With epsInf = 1 omegaP_eV is the bare Drude omega_p. If the paper printed the
 * SCREENED plasma frequency (the zero of eps1) pass the background epsInf as the third argument; n = pi NEFF m* epsInf omega^2 / 2. To get the density per cm^3 divide by 1e6.
 */
export const densityFromPlasma = (omegaP_eV: number, effectiveMass = 1, epsInf = 1) => (Math.PI * NEFF_PER_EV2 * effectiveMass * epsInf * omegaP_eV * omegaP_eV) / 2;
/** Effective-mass ratio (m_star over m_e) implied by a plasma frequency (eV) and a carrier density n (m^-3); epsInf as in densityFromPlasma. */
export const massFromPlasmaAndDensity = (omegaP_eV: number, nm3: number, epsInf = 1) => (2 * nm3) / (Math.PI * NEFF_PER_EV2 * epsInf * omegaP_eV * omegaP_eV);

// ---------- d.c. conductivity and resistivity ----------
const EPS0 = 8.8541878128e-12; // F/m
const HBAR_EV_S = 6.582119569e-16; // eV s
/** Drude d.c. limit sigma_dc = eps0 omega_p^2 / gamma (S/m), summed over every Drude component of the model (parameters in eV). Analytic. */
export function sigmaDCAnalytic(m: Model): number {
  let s = 0;
  for (const c of m.comps) if (c.kind === 'drude' && c.p[1] > 0) { const wp = c.p[0] / HBAR_EV_S, g = c.p[1] / HBAR_EV_S; s += (EPS0 * wp * wp) / g; }
  return s;
}
/**
 * d.c. conductivity (S/m) by the documented recipe: evaluate sigma1 (ohm^-1 cm^-1) at a deliberately tiny photon energy, 1e-3 of the smallest Drude gamma
 * (the Drude sigma1 is then within about 1e-6 of its d.c. limit), and convert to S/m. Returns NaN when the model has no Drude part.
 */
export function sigmaDC(m: Model): number {
  const g = m.comps.filter((c) => c.kind === 'drude' && c.p[1] > 0).map((c) => c.p[1]);
  if (!g.length) return NaN;
  const E = 1e-3 * Math.min(...g);
  return sigma1(epsAt(m, E)[1], E) * 100;
}
/** d.c. resistivity in OHM METRES (1 uOhm cm = 1e-8 ohm m) from the Drude part of the model, analytic by default or by the tiny-energy recipe. NaN with no Drude part. */
export function rhoDC(m: Model, method: 'analytic' | 'recipe' = 'analytic'): number {
  const s = method === 'recipe' ? sigmaDC(m) : sigmaDCAnalytic(m);
  return s > 0 ? 1 / s : NaN;
}
/** the same resistivity in micro-ohm centimetres, the unit four-probe papers use */
export const rhoDCMicroOhmCm = (m: Model, method: 'analytic' | 'recipe' = 'analytic') => rhoDC(m, method) * 1e8;

// ---------- spectrum and features ----------
export function logGrid(lo: number, hi: number, n: number): number[] { const a = Math.log(lo), b = Math.log(hi); return Array.from({ length: n }, (_, i) => Math.exp(a + ((b - a) * i) / (n - 1))); }
export function linGrid(lo: number, hi: number, n: number): number[] { return Array.from({ length: n }, (_, i) => lo + ((hi - lo) * i) / (n - 1)); }
/** Zero crossings of y(x), linearly interpolated. */
export function zeroCrossings(x: number[], y: number[]): { x: number; rising: boolean }[] {
  const o: { x: number; rising: boolean }[] = [];
  for (let i = 1; i < x.length; i++) if (y[i - 1] * y[i] < 0) { const t = y[i - 1] / (y[i - 1] - y[i]); o.push({ x: x[i - 1] + t * (x[i] - x[i - 1]), rising: y[i] > y[i - 1] }); }
  return o;
}
export function peaks(x: number[], y: number[], minRel = 0.1): { x: number; y: number }[] {
  const mx = Math.max(...y), o: { x: number; y: number }[] = [];
  for (let i = 1; i < x.length - 1; i++) if (y[i] > y[i - 1] && y[i] >= y[i + 1] && y[i] > minRel * mx) o.push({ x: x[i], y: y[i] });
  return o;
}

// ---------- fitting ----------
export type DataKind = 'R' | 'T' | 'eps' | 'nk';
export type FitSetup = { kind: DataKind; E: number[]; a: number[]; b?: number[]; dnm?: number; ns?: number; thetaDeg?: number; pol?: 's' | 'p'; relative?: boolean };
/** The free parameters of a model as a flat list with bounds. */
export function freeList(m: Model): { get: () => number; set: (v: number) => void; lo: number; hi: number; name: string }[] {
  const l: { get: () => number; set: (v: number) => void; lo: number; hi: number; name: string }[] = [];
  if (m.einfFree) l.push({ get: () => m.einf, set: (v) => { m.einf = v; }, lo: 0.5, hi: 100, name: 'ε∞' });
  m.comps.forEach((c, ci) => c.p.forEach((_, j) => {
    if (c.free && c.free[j] === false) return;
    if (!c.free) return;
    l.push({ get: () => c.p[j], set: (v) => { c.p[j] = v; }, lo: c.lo?.[j] ?? -Infinity, hi: c.hi?.[j] ?? Infinity, name: `${COMP_INFO[c.kind].name} ${ci + 1} ${COMP_INFO[c.kind].pn[j]}` });
  }));
  return l;
}
/** Model values for the data type at the setup's energies. Returns two arrays (second is empty for R and T). */
export function modelValues(m: Model, s: FitSetup): [number[], number[]] {
  const eps = epsSpectrum(m, s.E, 800);
  if (s.kind === 'R') return [eps.map((e) => reflectance(e, s.thetaDeg ?? 0, s.pol ?? 's')), []];
  if (s.kind === 'T') return [eps.map((e, i) => filmRT(csqrt(e), s.dnm ?? 100, s.E[i], s.ns ?? 1.5, s.thetaDeg ?? 0, s.pol ?? 's').T), []];
  if (s.kind === 'eps') return [eps.map((e) => e[0]), eps.map((e) => e[1])];
  const N = eps.map(csqrt); return [N.map((v) => v[0]), N.map((v) => v[1])];
}
export type LMResult = { p: number[]; se: number[]; chi2: number; dof: number; rms: number; iterations: number; converged: boolean; message: string };
/**
 * Levenberg-Marquardt with box bounds. Each bounded parameter is mapped to an unbounded one (p = lo + (hi - lo)(1 + sin u)/2) so a step can
 * never leave its box; one-sided bounds use p = lo + u^2. resid(p) returns the residual vector.
 */
export function lmBounded(resid: (p: number[]) => number[], p0: number[], lo: number[], hi: number[], maxIter = 200): LMResult {
  const m = p0.length;
  const toU = (p: number[]) => p.map((v, i) => {
    const l = lo[i], h = hi[i];
    if (Number.isFinite(l) && Number.isFinite(h)) { const t = Math.min(1, Math.max(-1, (2 * (v - l)) / (h - l) - 1)); return Math.asin(t); }
    if (Number.isFinite(l)) return Math.sqrt(Math.max(0, v - l));
    if (Number.isFinite(h)) return Math.sqrt(Math.max(0, h - v));
    return v;
  });
  const toP = (u: number[]) => u.map((v, i) => {
    const l = lo[i], h = hi[i];
    if (Number.isFinite(l) && Number.isFinite(h)) return l + ((h - l) * (1 + Math.sin(v))) / 2;
    if (Number.isFinite(l)) return l + v * v;
    if (Number.isFinite(h)) return h - v * v;
    return v;
  });
  let u = toU(p0), p = toP(u), r = resid(p);
  let c = r.reduce((s, v) => s + v * v, 0);
  if (!Number.isFinite(c)) throw new Error('The starting values give no finite result.');
  const n = r.length;
  const jac = (uu: number[], pp: number[], rr: number[]) => {
    const J: number[][] = Array.from({ length: n }, () => new Array(m).fill(0));
    for (let j = 0; j < m; j++) {
      const h = 1e-6 * Math.max(Math.abs(uu[j]), 1e-2), up = uu.slice(); up[j] += h;
      const rp = resid(toP(up));
      for (let i = 0; i < n; i++) J[i][j] = (rp[i] - rr[i]) / h * -1; // dr/du with r = data - model sign handled by caller: here J = d(model)/du = -(dr/du)
    }
    return J;
  };
  let lambda = 1e-2, it = 0, converged = false, message = 'Reached the iteration limit.';
  for (; it < maxIter; it++) {
    const J = jac(u, p, r);
    const A = Array.from({ length: m }, (_, a) => Array.from({ length: m }, (_, b) => J.reduce((s, row) => s + row[a] * row[b], 0)));
    const g = Array.from({ length: m }, (_, a) => J.reduce((s, row, i) => s + row[a] * r[i], 0));
    let improved = false;
    for (let tries = 0; tries < 25; tries++) {
      const Ad = A.map((row, i) => row.map((v, j) => (i === j ? v + lambda * (v || 1) + 1e-30 : v)));
      const d = solve(Ad, g);
      if (d) {
        const un = u.map((v, i) => v + d[i]), pn = toP(un), rn = resid(pn), cn = rn.reduce((s, v) => s + v * v, 0);
        if (Number.isFinite(cn) && cn < c) {
          const rel = (c - cn) / Math.max(c, 1e-300);
          u = un; p = pn; r = rn; const cOld = c; c = cn; lambda = Math.max(lambda / 8, 1e-12); improved = true;
          if (rel < 1e-12 || cOld - cn < 1e-18) { converged = true; message = 'Converged.'; }
          break;
        }
      }
      lambda *= 8;
    }
    if (!improved) { converged = true; message = 'Converged (no further improvement).'; break; }
    if (converged) break;
  }
  // errors from the Jacobian in p space
  const dof = Math.max(1, n - m);
  const Jp: number[][] = Array.from({ length: n }, () => new Array(m).fill(0));
  for (let j = 0; j < m; j++) {
    const h = 1e-6 * Math.max(Math.abs(p[j]), 1e-3), pp = p.slice(); pp[j] += h; const rp = resid(pp);
    for (let i = 0; i < n; i++) Jp[i][j] = -(rp[i] - r[i]) / h;
  }
  const A = Array.from({ length: m }, (_, a) => Array.from({ length: m }, (_, b) => Jp.reduce((s, row) => s + row[a] * row[b], 0)));
  const se = A.map((_, i) => { const e = new Array(m).fill(0); e[i] = 1; const col = solve(A.map((row, a) => row.map((v, b) => (a === b ? v * (1 + 1e-12) + 1e-300 : v))), e); return col && col[i] > 0 ? Math.sqrt((c / dof) * col[i]) : NaN; });
  return { p, se, chi2: c, dof, rms: Math.sqrt(c / n), iterations: it, converged, message };
}
function solve(A: number[][], b: number[]): number[] | null {
  const n = b.length, M = A.map((r, i) => [...r, b[i]]);
  for (let i = 0; i < n; i++) {
    let piv = i; for (let k = i + 1; k < n; k++) if (Math.abs(M[k][i]) > Math.abs(M[piv][i])) piv = k;
    if (Math.abs(M[piv][i]) < 1e-300) return null;
    [M[i], M[piv]] = [M[piv], M[i]];
    for (let k = i + 1; k < n; k++) { const f = M[k][i] / M[i][i]; for (let j = i; j <= n; j++) M[k][j] -= f * M[i][j]; }
  }
  const x = new Array(n).fill(0);
  for (let i = n - 1; i >= 0; i--) { let s = M[i][n]; for (let j = i + 1; j < n; j++) s -= M[i][j] * x[j]; x[i] = s / M[i][i]; }
  return x.every(Number.isFinite) ? x : null;
}
/** Fit the free parameters of the model (which is updated in place) to the data. */
export function fitModel(m: Model, s: FitSetup, maxIter = 150): LMResult {
  const fl = freeList(m);
  if (!fl.length) throw new Error('Tick at least one parameter to fit.');
  const nData = s.E.length * (s.kind === 'R' || s.kind === 'T' ? 1 : 2);
  if (nData <= fl.length) throw new Error(`Need more data values than free parameters (${nData} values, ${fl.length} parameters).`);
  const scale = (y: number) => (s.relative ? 1 / Math.max(Math.abs(y), 1e-3) : 1);
  const resid = (p: number[]) => {
    fl.forEach((f, i) => f.set(p[i]));
    const [x1, x2] = modelValues(m, s);
    const r = s.a.map((y, i) => (y - x1[i]) * scale(y));
    if (s.b) s.b.forEach((y, i) => r.push((y - x2[i]) * scale(y)));
    return r;
  };
  const res = lmBounded(resid, fl.map((f) => f.get()), fl.map((f) => f.lo), fl.map((f) => f.hi), maxIter);
  fl.forEach((f, i) => f.set(res.p[i]));
  return res;
}
export const cloneModel = (m: Model): Model => JSON.parse(JSON.stringify(m));
