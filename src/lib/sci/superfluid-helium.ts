// Superfluid helium-4: Landau's two-fluid model from the phonon-roton excitation spectrum (normal fraction, entropy, heat
// capacity, second and fourth sound), Landau critical velocity, fountain pressure, quantised vortices (circulation h/m4,
// line energy, vortex rings, Feynman critical velocity, rotating bucket). SI units. Plain TypeScript, no DOM.

export const HBAR = 1.054571817e-34;
export const H = 6.62607015e-34;
export const KB = 1.380649e-23;
/** Mass of a helium-4 atom: 4.00260325413 u (NIST), u = 1.66053906892e-27 kg (CODATA 2022). */
export const M4 = 4.00260325413 * 1.66053906892e-27;
/** Quantum of circulation h / m4 (m^2/s). */
export const KAPPA = H / M4;
/** Lambda temperature at saturated vapour pressure (K), end point of the Donnelly-Barenghi (1998) tables. */
export const T_LAMBDA = 2.1768;
export const G = 9.80665;

export type Landau = { delta: number; p0: number; mu: number; c: number; rho: number };
/** Landau parameters near 1.1 K at saturated vapour pressure (Brooks and Donnelly 1977): Delta/k = 8.68 K, p0/hbar = 1.91 /A,
 *  mu = 0.16 m4; first sound 238.2 m/s and density 145.1 kg/m^3 at low T (Donnelly and Barenghi 1998). In SI. */
export const SVP: Landau = { delta: 8.68 * KB, p0: 1.91e10 * HBAR, mu: 0.16 * M4, c: 238.2, rho: 145.1 };
export const fromUnits = (deltaK: number, p0A: number, muM4: number, c: number, rho: number): Landau => ({ delta: deltaK * KB, p0: p0A * 1e10 * HBAR, mu: muM4 * M4, c, rho });

// ---------------------------------------------------------------- dispersion
export const phononE = (L: Landau, p: number) => L.c * p;
export const rotonE = (L: Landau, p: number) => L.delta + (p - L.p0) ** 2 / (2 * L.mu);
/** Landau critical velocity: min over p of eps(p)/p on the roton branch, at p* = sqrt(p0^2 + 2 mu Delta). */
export function landauVelocity(L: Landau) { const ps = Math.sqrt(L.p0 * L.p0 + 2 * L.mu * L.delta); return { v: (ps - L.p0) / L.mu, p: ps, approx: L.delta / L.p0 }; }

// ---------------------------------------------------------------- thermodynamics (per unit volume, Landau's phonon + roton gases)
export type Thermo = { T: number; rhoN: number; rhoNph: number; rhoNr: number; S: number; C: number; F: number; nRot: number; frac: number; s: number; cm: number };
/** Analytic Landau formulas: phonons (Bose, linear) and rotons (Boltzmann limit). Densities per m^3, entropy J/(K m^3), etc. */
export function thermo(L: Landau, T: number): Thermo {
  const kT = KB * T, h3 = HBAR ** 3;
  // phonons
  const Fph = -(Math.PI ** 2 * kT ** 4) / (90 * h3 * L.c ** 3);
  const Sph = (2 * Math.PI ** 2 * KB ** 4 * T ** 3) / (45 * h3 * L.c ** 3);
  const Cph = 3 * Sph;
  const rnph = (2 * Math.PI ** 2 * kT ** 4) / (45 * h3 * L.c ** 5);
  // rotons
  const x = L.delta / kT;
  const nR = (2 * Math.sqrt(L.mu) * L.p0 ** 2 * Math.sqrt(kT) * Math.exp(-x)) / ((2 * Math.PI) ** 1.5 * h3);
  const Fr = -kT * nR, Sr = KB * nR * (1.5 + x), Cr = KB * nR * (0.75 + x + x * x);
  const rnr = (L.p0 ** 2 / (3 * kT)) * nR;
  const rhoN = rnph + rnr, S = Sph + Sr, C = Cph + Cr;
  return { T, rhoN, rhoNph: rnph, rhoNr: rnr, S, C, F: Fph + Fr, nRot: nR, frac: rhoN / L.rho, s: S / L.rho, cm: C / L.rho };
}
/** Normal fluid density by direct numerical integration with Bose statistics over both branches (for checks):
 *  rho_n = (1/3kT) int p^2 n(n+1) 4 pi p^2 dp / (2 pi hbar)^3. The roton branch is integrated over p in (0, 4 p0). */
export function rhoNNumeric(L: Landau, T: number, branch: 'phonon' | 'roton') {
  const kT = KB * T, pre = (4 * Math.PI) / (2 * Math.PI * HBAR) ** 3 / (3 * kT);
  const f = (p: number) => { const e = branch === 'phonon' ? phononE(L, p) : rotonE(L, p), x = e / kT; if (x > 700) return 0; const ex = Math.exp(x); return (p ** 4 * ex) / (ex - 1) ** 2; };
  const pmax = branch === 'phonon' ? (60 * kT) / L.c : 4 * L.p0, n = 20000, h = pmax / n;
  let s = 0; for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * f(i * h); s += f(pmax); // Simpson, f(0) = 0
  return (pre * s * h) / 3;
}
/** Second sound speed: u2^2 = (rho_s / rho_n) T s^2 / c (s, c per unit mass). */
export function secondSound(L: Landau, T: number) { const t = thermo(L, T), rs = L.rho - t.rhoN; return rs > 0 && t.rhoN > 0 ? Math.sqrt(((rs / t.rhoN) * T * t.s * t.s) / t.cm) : NaN; }
/** Fourth sound (superleak, normal fluid clamped): u4^2 = (rho_s/rho) u1^2 + (rho_n/rho) u2^2 (Atkins' approximation). */
export function fourthSound(L: Landau, T: number) { const t = thermo(L, T), u2 = secondSound(L, T); return Math.sqrt(Math.max(0, (1 - t.frac) * L.c ** 2 + t.frac * (Number.isFinite(u2) ? u2 * u2 : 0))); }
/** Fountain (thermomechanical) pressure difference dP = rho s dT (London), and the height of liquid it supports. */
export function fountain(L: Landau, T: number, dT: number) {
  // integrate rho s over the temperature step (s changes quickly), Simpson with 40 steps
  const n = 40, h = dT / n; let I = 0;
  for (let i = 0; i <= n; i++) I += (i === 0 || i === n ? 1 : i % 2 ? 4 : 2) * thermo(L, T + i * h).S;
  const dP = (I * h) / 3; return { dP, height: dP / (L.rho * G) };
}

// ---------------------------------------------------------------- vortices
export const vortexVelocity = (r: number) => KAPPA / (2 * Math.PI * r);
/** Energy per unit length of a straight vortex in a cylinder of radius b with core radius a. */
export const lineEnergy = (rhoS: number, b: number, a: number) => ((rhoS * KAPPA * KAPPA) / (4 * Math.PI)) * Math.log(b / a);
export type Core = 'hollow' | 'solid';
const CORE = { hollow: { e: 2, v: 0.5 }, solid: { e: 1.75, v: 0.25 } };
/** Vortex ring of radius R (Roberts and Donnelly 1970): E = (1/2) rho_s kappa^2 R (ln(8R/a) - cE), v = kappa/(4 pi R) (ln(8R/a) - cV),
 *  impulse P = pi rho_s kappa R^2. Hollow core: cE = 2, cV = 1/2; uniformly rotating core: 7/4 and 1/4. */
export function vortexRing(rhoS: number, R: number, a: number, core: Core = 'hollow') {
  const c = CORE[core], lg = Math.log((8 * R) / a);
  return { E: 0.5 * rhoS * KAPPA * KAPPA * R * (lg - c.e), v: (KAPPA / (4 * Math.PI * R)) * (lg - c.v), P: Math.PI * rhoS * KAPPA * R * R };
}
/** Feynman's critical velocity for a channel of width d: v = (kappa / 2 pi d) ln(d / a). */
export const feynmanVelocity = (d: number, a: number) => (KAPPA / (2 * Math.PI * d)) * Math.log(d / a);
/** Rotating bucket (Onsager-Feynman): vortex areal density 2 Omega / kappa, spacing of a triangular lattice, number in a bucket. */
export function bucket(omega: number, radius: number) {
  const n = (2 * omega) / KAPPA, spacing = Math.sqrt(2 / (Math.sqrt(3) * n));
  return { n, spacing, count: n * Math.PI * radius * radius };
}

// ---------------------------------------------------------------- measured values for comparison (Donnelly and Barenghi 1998, recommended tables)
/** rho_n / rho at saturated vapour pressure, Table 2.4. */
export const MEAS_RHON: [number, number][] = [[0.8, 9.27e-4], [1.0, 7.0e-3], [1.2, 2.6e-2], [1.6, 0.162], [1.8, 0.313], [2.0, 0.553], [2.1, 0.741]];
/** Second sound speed (m/s), Table 4.3. */
export const MEAS_U2: [number, number][] = [[0.8, 29.28], [1.0, 18.93], [1.2, 18.51], [1.6, 20.33], [1.8, 19.9], [2.0, 16.78]];
/** Dispersion curve E/k (K) against Q (1/A), recommended values of Table 13.3. */
export const MEAS_DISP: [number, number][] = [[0.05, 0.804], [0.1, 1.747], [0.15, 2.757], [1.1, 13.757], [1.9, 8.667], [1.95, 8.644], [2.0, 8.833]];
