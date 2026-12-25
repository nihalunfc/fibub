// Sedov-Taylor blast waves and supernova remnant phases (#T2221). Plain TypeScript, no DOM.
// Self-similar point explosion in a uniform medium (Taylor 1950, Sedov 1959): integrate the similarity ODEs from the
// strong shock inward and fix xi_0 from the energy integral. Remnant phases: free expansion of uniform ejecta,
// Truelove-McKee (1999) characteristic scales, Sedov-Taylor, shell formation (Cioffi, McKee and Bertschinger 1988),
// pressure-driven snowplough (thin shell) and momentum conservation. A 1D spherical hydro run (MUSCL-Hancock + HLL).

export type Profile = { gamma: number; lam: number[]; f: number[]; g: number[]; h: number[]; alpha: number; xi0: number; Ekin: number; Eth: number; massCheck: number };

/** Derivatives of f = u/Rdot, g = rho/rho0, h = p/(rho0 Rdot^2) with respect to lambda = r/R (R ~ t^(2/5)). */
function deriv(lam: number, y: number[], gam: number): number[] {
  const [f, g, h] = y, A = f - lam;
  const fp = (1.5 * f - (3 * h) / (A * g) + (2 * gam * h * f) / (lam * A * g)) / (A - (gam * h) / (A * g));
  const gp = -(g * fp + (2 * g * f) / lam) / A;
  const hp = (3 * h) / A + (gam * h * gp) / g;
  return [fp, gp, hp];
}
/** Sedov-Taylor profile for a spherical blast in a uniform medium of adiabatic index gamma. */
export function sedov(gamma: number, n = 400): Profile {
  if (!(gamma > 1 && gamma < 4)) throw new Error('gamma must be between 1 and 4');
  // strong-shock jump conditions at lambda = 1
  let y = [2 / (gamma + 1), (gamma + 1) / (gamma - 1), 2 / (gamma + 1)], lam = 1;
  const L: number[] = [1], F = [y[0]], G = [y[1]], H = [y[2]];
  // RK4 in s = ln(lambda) with fine steps; the profile is smooth in s down to the centre
  const s0 = 0, s1 = Math.log(1e-4), N = 4000, ds = (s1 - s0) / N;
  const d = (s: number, yy: number[]) => { const l = Math.exp(s); return deriv(l, yy, gamma).map((v) => v * l); };
  let s = s0;
  for (let i = 0; i < N; i++) {
    const k1 = d(s, y), k2 = d(s + ds / 2, y.map((v, j) => v + (ds / 2) * k1[j])), k3 = d(s + ds / 2, y.map((v, j) => v + (ds / 2) * k2[j])), k4 = d(s + ds, y.map((v, j) => v + ds * k3[j]));
    const yn = y.map((v, j) => v + (ds / 6) * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j]));
    if (!yn.every(Number.isFinite) || yn[1] < 0) break;
    y = yn; s += ds; lam = Math.exp(s); L.push(lam); F.push(y[0]); G.push(Math.max(y[1], 0)); H.push(y[2]);
  }
  // energy and mass integrals: Simpson in s = ln(lambda) (int lambda^2 X dlambda = int lambda^3 X ds); the tail below 1e-4 is negligible
  const M = L.length - 1 - ((L.length - 1) % 2);
  let ek = 0, et = 0, m = 0;
  for (let i = 0; i <= M; i++) {
    const w = (i === 0 || i === M ? 1 : i % 2 ? 4 : 2) * (Math.abs(ds) / 3), l3 = L[i] ** 3;
    ek += w * l3 * 0.5 * G[i] * F[i] * F[i]; et += (w * l3 * H[i]) / (gamma - 1); m += w * l3 * G[i];
  }
  // E = 4 pi rho0 Rdot^2 R^3 (ek + et) with Rdot = (2/5) R/t, R^5 = xi0^5 E t^2/rho0  =>  xi0^5 = 25/(16 pi (ek + et))
  const I = ek + et, xi0 = Math.pow(25 / (16 * Math.PI * I), 0.2), alpha = Math.pow(xi0, -5);
  // keep about n points spread evenly in lambda for plotting
  const out = { lam: [] as number[], f: [] as number[], g: [] as number[], h: [] as number[] };
  for (let k = 0; k <= n; k++) {
    const want = 1 - k / n; let j = 0; while (j + 1 < L.length && L[j + 1] > want) j++;
    const t = j + 1 < L.length ? (L[j] - want) / (L[j] - L[j + 1]) : 0, lerp = (A: number[]) => (j + 1 < L.length ? A[j] + (A[j + 1] - A[j]) * t : A[j]);
    out.lam.push(want); out.f.push(lerp(F)); out.g.push(lerp(G)); out.h.push(lerp(H));
  }
  return { gamma, ...out, alpha, xi0, Ekin: ek / I, Eth: et / I, massCheck: 3 * m };
}

// ---------- physical units (cgs) ----------
export const MH = 1.6735575e-24, KB = 1.380649e-16, PC = 3.0856775814913673e18, YR = 3.15576e7, MSUN = 1.98847e33;
/** Blast radius R = xi0 (E t^2 / rho)^(1/5), speed dR/dt = (2/5) R/t, any consistent units. */
export const radius = (xi0: number, E: number, rho: number, t: number) => xi0 * Math.pow((E * t * t) / rho, 0.2);
export const timeAt = (xi0: number, E: number, rho: number, R: number) => Math.sqrt((Math.pow(R / xi0, 5) * rho) / E);
export const energyFrom = (xi0: number, rho: number, R: number, t: number) => (rho * Math.pow(R, 5)) / (t * t * Math.pow(xi0, 5));
/** Post-shock temperature of a strong shock: T = 2 (gamma - 1)/(gamma + 1)^2 mu m_H v^2 / k (3/16 mu m_H v^2/k for gamma = 5/3). */
export const shockT = (v: number, gamma: number, mu: number) => ((2 * (gamma - 1)) / ((gamma + 1) ** 2)) * (mu * MH * v * v) / KB;
/** Truelove and McKee (1999) characteristic scales for a uniform medium: R_ch = (M_ej/rho0)^(1/3), t_ch = E^(-1/2) M_ej^(5/6) rho0^(-1/3). */
export const chScales = (E: number, Mej: number, rho: number) => { const R = Math.cbrt(Mej / rho), t = Math.pow(E, -0.5) * Math.pow(Mej, 5 / 6) * Math.pow(rho, -1 / 3); return { R, t, v: R / t }; };
/** Free expansion of uniform ejecta with v proportional to r: E = (3/10) M v_t^2. */
export const ejectaSpeed = (E: number, Mej: number) => Math.sqrt((10 * E) / (3 * Mej));
/** Shell formation (Cioffi, McKee and Bertschinger 1988, as used in Leahy and Williams 2017): t_sf = 3.61e4 E51^(3/14) zeta_m^(-5/14) n0^(-4/7) yr; t_PDS = t_sf / e. */
export const tShellFormation = (E51: number, n0: number, zeta = 1) => 3.61e4 * Math.pow(E51, 3 / 14) * Math.pow(zeta, -5 / 14) * Math.pow(n0, -4 / 7);

export type Phase = { t: number[]; R: number[]; v: number[]; phase: string[]; tFE: number; tPDS: number; tMCS: number | null; RPDS: number; momentumPDS: number };
/** Remnant radius through the phases (cgs in, cgs out): free expansion until the swept mass equals the ejecta mass
 *  (smoothly joined to Sedov by R = min-free form), Sedov-Taylor until t_PDS, then a thin shell pushed by the adiabatic
 *  interior (P ~ R^(-3 gamma)) and, after t_MCS (if given), momentum conservation. */
export function phases(o: { E: number; Mej: number; rho: number; gamma: number; xi0: number; tPDS: number; tMCS: number | null; tEnd: number; n?: number }): Phase {
  const { E, Mej, rho, gamma, xi0, tPDS } = o, vt = ejectaSpeed(E, Mej), n = o.n ?? 400;
  const Rsw = Math.cbrt((3 * Mej) / (4 * Math.PI * rho)), tFE = Rsw / vt;
  const t0 = tFE * 1e-3, out: Phase = { t: [], R: [], v: [], phase: [], tFE, tPDS, tMCS: o.tMCS, RPDS: radius(xi0, E, rho, tPDS), momentumPDS: 0 };
  // early phases: the smaller of free expansion and Sedov, joined with a smooth harmonic blend
  const early = (t: number) => { const a = vt * t, b = radius(xi0, E, rho, t); return Math.pow(Math.pow(a, -4) + Math.pow(b, -4), -0.25); };
  // thin-shell state at t_PDS: mass inside, speed of the Sedov shock, mean interior pressure of the Sedov solution
  const R0 = early(tPDS);
  let R = R0, v: number, Mshell = (4 / 3) * Math.PI * rho * R0 ** 3;
  const Pint0 = ((gamma - 1) * (o.E * thermalShare(gamma))) / ((4 / 3) * Math.PI * R0 ** 3);
  v = (0.4 * R0) / tPDS; let p = Mshell * v; out.momentumPDS = p;
  const ts = Array.from({ length: n }, (_, i) => t0 * Math.pow(o.tEnd / t0, i / (n - 1)));
  let tc = tPDS;
  for (const t of ts) {
    if (t <= tPDS) { const r = early(t), dt = t * 1e-4, vv = (early(t + dt) - early(t - dt)) / (2 * dt); out.t.push(t); out.R.push(r); out.v.push(vv); out.phase.push(r < vt * t * 0.98 ? (r > 0.98 * radius(xi0, E, rho, t) ? 'Sedov-Taylor' : 'transition') : 'free expansion'); continue; }
    // integrate the thin shell from tc to t: d(Mv)/dt = 4 pi R^2 P, dM/dt = 4 pi R^2 rho v, dR/dt = v
    const steps = 60, h = (t - tc) / steps;
    for (let k = 0; k < steps; k++) {
      const tk = tc + k * h, P = o.tMCS !== null && tk >= o.tMCS ? 0 : Pint0 * Math.pow(R / R0, -3 * gamma);
      const fdot = (RR: number, pp: number, MM: number) => { const vv = pp / MM; return [vv, 4 * Math.PI * RR * RR * P, 4 * Math.PI * RR * RR * rho * vv]; };
      const a1 = fdot(R, p, Mshell), a2 = fdot(R + h / 2 * a1[0], p + h / 2 * a1[1], Mshell + h / 2 * a1[2]), a3 = fdot(R + h / 2 * a2[0], p + h / 2 * a2[1], Mshell + h / 2 * a2[2]), a4 = fdot(R + h * a3[0], p + h * a3[1], Mshell + h * a3[2]);
      R += (h / 6) * (a1[0] + 2 * a2[0] + 2 * a3[0] + a4[0]); p += (h / 6) * (a1[1] + 2 * a2[1] + 2 * a3[1] + a4[1]); Mshell += (h / 6) * (a1[2] + 2 * a2[2] + 2 * a3[2] + a4[2]);
    }
    tc = t; v = p / Mshell;
    out.t.push(t); out.R.push(R); out.v.push(v); out.phase.push(o.tMCS !== null && t >= o.tMCS ? 'momentum conserving' : 'pressure-driven snowplough');
  }
  return out;
}
/** Share of the blast energy that is thermal in the Sedov solution (0.72 for gamma = 5/3). */
const thermCache = new Map<number, number>();
export function thermalShare(gamma: number): number { if (!thermCache.has(gamma)) thermCache.set(gamma, sedov(gamma, 50).Eth); return thermCache.get(gamma)!; }

// ---------- 1D spherical hydrodynamics ----------
export type HydroInit = { kind: 'point' | 'ejecta'; gamma: number; n: number; rMax: number; rho0: number; E: number; Mej?: number; rEj?: number; pAmb?: number };
export type HydroState = { t: number; r: number[]; rho: number[]; u: number[]; p: number[]; steps: number; shock: number; energy: number };
/** Spherical Euler equations on a uniform grid, MUSCL-Hancock with minmod slopes and the HLL flux; reflecting centre, open outer edge. */
export class SphericalHydro {
  g: number; n: number; dr: number; rc: Float64Array; ra: Float64Array; vol: Float64Array; area: Float64Array;
  U: Float64Array[]; t = 0; steps = 0; rho0: number; pAmb: number; history: { t: number; R: number }[] = [];
  constructor(o: HydroInit) {
    this.g = o.gamma; this.n = o.n; this.dr = o.rMax / o.n; this.rho0 = o.rho0;
    const n = o.n, dr = this.dr; this.rc = new Float64Array(n); this.ra = new Float64Array(n + 1); this.vol = new Float64Array(n); this.area = new Float64Array(n + 1);
    for (let i = 0; i <= n; i++) { this.ra[i] = i * dr; this.area[i] = this.ra[i] ** 2; }
    for (let i = 0; i < n; i++) { this.rc[i] = (i + 0.5) * dr; this.vol[i] = (this.ra[i + 1] ** 3 - this.ra[i] ** 3) / 3; }
    this.U = [new Float64Array(n), new Float64Array(n), new Float64Array(n)];
    const pAmb = o.pAmb ?? 1e-6 * o.E / o.rMax ** 3; this.pAmb = pAmb;
    for (let i = 0; i < n; i++) { this.U[0][i] = o.rho0; this.U[1][i] = 0; this.U[2][i] = pAmb / (this.g - 1); }
    if (o.kind === 'point') {
      // energy into the first few cells as heat
      const k = 3; let V = 0; for (let i = 0; i < k; i++) V += 4 * Math.PI * this.vol[i];
      for (let i = 0; i < k; i++) this.U[2][i] += o.E / V;
    } else {
      // uniform ejecta of mass Mej and radius rEj with v = v_t r/rEj and kinetic energy E; start time rEj/v_t
      const Mej = o.Mej ?? 1, rEj = o.rEj ?? 0.1 * o.rMax, vt = ejectaSpeed(o.E, Mej), rhoE = Mej / ((4 / 3) * Math.PI * rEj ** 3);
      for (let i = 0; i < n; i++) { const r = this.rc[i]; if (r < rEj) { const v = vt * r / rEj; this.U[0][i] = rhoE; this.U[1][i] = rhoE * v; this.U[2][i] = pAmb / (this.g - 1) + 0.5 * rhoE * v * v; } }
      // rescale the kinetic energy so that the cell-centred ejecta carry exactly E
      let Ek = 0; for (let i = 0; i < n; i++) if (this.rc[i] < rEj) Ek += 4 * Math.PI * this.vol[i] * (0.5 * this.U[1][i] ** 2 / this.U[0][i]);
      const sc = Math.sqrt(o.E / Ek); for (let i = 0; i < n; i++) if (this.rc[i] < rEj) { const ke = 0.5 * this.U[1][i] ** 2 / this.U[0][i]; this.U[1][i] *= sc; this.U[2][i] += ke * (sc * sc - 1); }
      this.t = rEj / vt;
    }
  }
  prim(i: number): [number, number, number] { const d = Math.max(this.U[0][i], 1e-12 * this.rho0), u = this.U[1][i] / d; return [d, u, Math.max((this.g - 1) * (this.U[2][i] - 0.5 * d * u * u), 1e-12 * this.pAmb + 1e-300)]; }
  maxSpeed(): number { let s = 0; for (let i = 0; i < this.n; i++) { const [d, u, p] = this.prim(i); s = Math.max(s, Math.abs(u) + Math.sqrt((this.g * p) / d)); } return s; }
  /** One time step with CFL number 0.4; returns dt. */
  step(dtMax = Infinity): number {
    const n = this.n, g = this.g, dr = this.dr, dt = Math.min(dtMax, (0.4 * dr) / this.maxSpeed());
    const W = Array.from({ length: n }, (_, i) => this.prim(i));
    const get = (i: number): [number, number, number] => (i < 0 ? [W[-i - 1][0], -W[-i - 1][1], W[-i - 1][2]] : i >= n ? W[n - 1] : W[i]);
    const mm = (a: number, b: number) => (a * b <= 0 ? 0 : Math.abs(a) < Math.abs(b) ? a : b);
    // Hancock half step on primitive slopes
    const L: [number, number, number][] = [], R: [number, number, number][] = [];
    for (let i = 0; i < n; i++) {
      const a = get(i - 1), b = get(i), c = get(i + 1), s = [0, 1, 2].map((k) => mm(b[k] - a[k], c[k] - b[k]));
      const [d, u, p] = b, h = dt / (2 * dr);
      const dd = d - h * (u * s[0] + d * s[1]), du = u - h * (u * s[1] + s[2] / d), dp = p - h * (g * p * s[1] + u * s[2]);
      L.push([Math.max(dd - 0.5 * s[0], 1e-12), du - 0.5 * s[1], Math.max(dp - 0.5 * s[2], 1e-300)]);
      R.push([Math.max(dd + 0.5 * s[0], 1e-12), du + 0.5 * s[1], Math.max(dp + 0.5 * s[2], 1e-300)]);
    }
    const flux = (l: [number, number, number], r: [number, number, number]) => {
      const [dl, ul, pl] = l, [dR, uR, pR] = r, cl = Math.sqrt((g * pl) / dl), cr = Math.sqrt((g * pR) / dR);
      const sl = Math.min(ul - cl, uR - cr), sr = Math.max(ul + cl, uR + cr);
      const El = pl / (g - 1) + 0.5 * dl * ul * ul, Er = pR / (g - 1) + 0.5 * dR * uR * uR;
      const Fl = [dl * ul, dl * ul * ul + pl, (El + pl) * ul], Fr = [dR * uR, dR * uR * uR + pR, (Er + pR) * uR];
      if (sl >= 0) return Fl; if (sr <= 0) return Fr;
      const Ul = [dl, dl * ul, El], Ur = [dR, dR * uR, Er];
      return [0, 1, 2].map((k) => (sr * Fl[k] - sl * Fr[k] + sl * sr * (Ur[k] - Ul[k])) / (sr - sl));
    };
    const F: number[][] = [];
    for (let f = 0; f <= n; f++) {
      if (f === 0) { const r0 = R[0]; F.push([0, flux([r0[0], -r0[1], r0[2]], r0)[1], 0]); continue; }
      F.push(flux(R[f - 1], f < n ? L[f] : R[n - 1]));
    }
    for (let i = 0; i < n; i++) {
      const V = this.vol[i], a0 = this.area[i], a1 = this.area[i + 1], pc = W[i][2];
      for (let k = 0; k < 3; k++) this.U[k][i] -= (dt / V) * (a1 * F[i + 1][k] - a0 * F[i][k]);
      this.U[1][i] += (dt / V) * pc * (a1 - a0);
      if (this.U[0][i] < 1e-10 * this.rho0) this.U[0][i] = 1e-10 * this.rho0;
    }
    this.t += dt; this.steps++;
    if (this.steps % 4 === 0) this.history.push({ t: this.t, R: this.shock() });
    return dt;
  }
  /** Outermost cell where the density is above 1.5 rho0 or the pressure is above 10 times ambient. */
  shock(): number { for (let i = this.n - 1; i >= 0; i--) { const [d, , p] = this.prim(i); if (d > 1.5 * this.rho0 || p > 10 * this.pAmb) return this.ra[i + 1]; } return 0; }
  energy(): number { let e = 0; for (let i = 0; i < this.n; i++) e += 4 * Math.PI * this.vol[i] * (this.U[2][i] - this.pAmb / (this.g - 1)); return e; }
  state(): HydroState { const r: number[] = [], rho: number[] = [], u: number[] = [], p: number[] = []; for (let i = 0; i < this.n; i++) { const w = this.prim(i); r.push(this.rc[i]); rho.push(w[0]); u.push(w[1]); p.push(w[2]); } return { t: this.t, r, rho, u, p, steps: this.steps, shock: this.shock(), energy: this.energy() }; }
}
/** Least-squares fit of R = K t^(2/5) to (t, R) data: K and the implied E = rho K^5 / xi0^5; also the free slope in log-log. */
export function fitTaylor(t: number[], R: number[], rho: number, xi0: number) {
  const n = t.length, lt = t.map(Math.log), lr = R.map(Math.log);
  const lk = lr.reduce((s, v, i) => s + v - 0.4 * lt[i], 0) / n, K = Math.exp(lk);
  const mt = lt.reduce((a, b) => a + b, 0) / n, mr = lr.reduce((a, b) => a + b, 0) / n;
  let sxy = 0, sxx = 0; for (let i = 0; i < n; i++) { sxy += (lt[i] - mt) * (lr[i] - mr); sxx += (lt[i] - mt) ** 2; }
  const slope = sxy / sxx, rms = Math.sqrt(lr.reduce((s, v, i) => s + (v - lk - 0.4 * lt[i]) ** 2, 0) / n);
  return { K, E: (rho * Math.pow(K, 5)) / Math.pow(xi0, 5), slope, rms };
}
