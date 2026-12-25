// Josephson junction basics: the RCSJ model (resistively and capacitively shunted junction) with current-voltage curves and hysteresis,
// Shapiro steps under microwave drive, the tilted washboard and thermal escape, Fraunhofer and DC SQUID modulation, and the
// Ambegaokar-Baratoff Ic Rn product. Plain TypeScript, no DOM.
// Normalised equation (time in units of 1/wc, wc = 2 e Ic R / hbar; voltage in Ic R; current in Ic):
//   betaC phi'' + phi' + sin(phi) = i(t) + noise,  betaC = 2 e Ic R^2 C / hbar = (wc / wp0)^2,  wp0 = sqrt(2 e Ic / (hbar C)).
// The average voltage is <phi'> (the Josephson relation V = (hbar/2e) dphi/dt).

// SI 2019 exact values.
export const E_CHARGE = 1.602176634e-19, H_PLANCK = 6.62607015e-34, KB = 1.380649e-23;
export const HBAR = H_PLANCK / (2 * Math.PI), PHI0 = H_PLANCK / (2 * E_CHARGE);
/** Josephson constant 2e/h in Hz per volt. */
export const KJ = (2 * E_CHARGE) / H_PLANCK;

// ---------- circuit parameters ----------
export type Circuit = { Ic: number; R: number; C: number }; // A, ohm, F
export const wc = (c: Circuit) => (2 * E_CHARGE * c.Ic * c.R) / HBAR;
export const betaC = (c: Circuit) => (2 * E_CHARGE * c.Ic * c.R * c.R * c.C) / HBAR;
export const plasmaFreq = (c: Circuit, i = 0) => Math.sqrt((2 * E_CHARGE * c.Ic) / (HBAR * c.C)) * Math.pow(1 - i * i, 0.25); // rad/s
export const qualityFactor = (c: Circuit) => c.R * c.C * plasmaFreq(c);
export const EJ = (Ic: number) => (HBAR * Ic) / (2 * E_CHARGE); // joules
export const EC = (C: number) => (E_CHARGE * E_CHARGE) / (2 * C);
export const josephsonInductance = (Ic: number, phi = 0) => PHI0 / (2 * Math.PI * Ic * Math.cos(phi));
/** Ambegaokar-Baratoff: Ic Rn = (pi Delta / 2e) tanh(Delta / 2 kT), Delta in joules, T in kelvin (T = 0 allowed). Returns volts. */
export function ambegaokarBaratoff(deltaJ: number, T = 0): number {
  const th = T > 0 ? Math.tanh(deltaJ / (2 * KB * T)) : 1; return (Math.PI * deltaJ * th) / (2 * E_CHARGE);
}
export const meVToJ = (meV: number) => meV * 1e-3 * E_CHARGE;

// ---------- RCSJ integration ----------
export function rng(seed: number) { let s = seed >>> 0; const u = () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; return () => { const a = Math.max(u(), 1e-300), b = u(); return Math.sqrt(-2 * Math.log(a)) * Math.cos(2 * Math.PI * b); }; }
export type State = { phi: number; v: number };
export type Drive = { idc: number; iac: number; Omega: number };
export type Opts = { betaC: number; dt?: number; gamma?: number; seed?: number };
/** Average voltage after a transient, from a given state; also returns the final state. */
export function runBias(d: Drive, s0: State, o: Opts, tTransient: number, tAverage: number, noise?: () => number): { v: number; state: State; vMin: number; vMax: number } {
  const bc = o.betaC, over = bc < 0.05, gam = o.gamma ?? 0; // below 0.05 the junction is treated as overdamped (first-order equation; also keeps the step stable)
  const dt0 = over ? (o.dt ?? 0.02) : Math.min(o.dt ?? 0.02, 0.5 * bc);
  let phi = s0.phi, v = s0.v;
  const drive = (t: number) => d.idc + (d.iac ? d.iac * Math.sin(d.Omega * t) : 0);
  // whole drive periods in the averaging window when driven, so the average is exact for periodic motion
  const per = d.iac && d.Omega > 0 ? (2 * Math.PI) / d.Omega : 0;
  let tAvg = tAverage; if (per) tAvg = Math.max(1, Math.round(tAverage / per)) * per;
  const dt = per ? per / Math.max(8, Math.ceil(per / dt0)) : dt0;
  const nTr = Math.ceil(tTransient / dt), nAv = Math.round(tAvg / dt);
  const sq = gam > 0 && noise ? Math.sqrt(2 * gam * dt) : 0;
  let t = 0;
  const f = (tt: number, p: number, w: number): [number, number] => (over ? [drive(tt) - Math.sin(p), 0] : [w, (drive(tt) - w - Math.sin(p)) / bc]);
  const step = () => {
    if (over) {
      const k1 = drive(t) - Math.sin(phi), k2 = drive(t + dt / 2) - Math.sin(phi + (dt / 2) * k1), k3 = drive(t + dt / 2) - Math.sin(phi + (dt / 2) * k2), k4 = drive(t + dt) - Math.sin(phi + dt * k3);
      phi += (dt / 6) * (k1 + 2 * k2 + 2 * k3 + k4) + (sq ? sq * noise!() : 0); v = k1;
    } else {
      const [a1, b1] = f(t, phi, v), [a2, b2] = f(t + dt / 2, phi + (dt / 2) * a1, v + (dt / 2) * b1), [a3, b3] = f(t + dt / 2, phi + (dt / 2) * a2, v + (dt / 2) * b2), [a4, b4] = f(t + dt, phi + dt * a3, v + dt * b3);
      phi += (dt / 6) * (a1 + 2 * a2 + 2 * a3 + a4); v += (dt / 6) * (b1 + 2 * b2 + 2 * b3 + b4) + (sq ? (sq * noise!()) / bc : 0);
    }
    t += dt;
  };
  for (let k = 0; k < nTr; k++) step();
  const p0 = phi; let vMin = Infinity, vMax = -Infinity;
  for (let k = 0; k < nAv; k++) { step(); if (v < vMin) vMin = v; if (v > vMax) vMax = v; }
  return { v: (phi - p0) / (nAv * dt), state: { phi: phi % (2 * Math.PI) + (phi < 0 ? 2 * Math.PI : 0), v }, vMin, vMax };
}

export type IVPoint = { i: number; v: number };
export type IVResult = { up: IVPoint[]; down: IVPoint[]; ic: number; ir: number; hysteresis: boolean };
export type IVOpts = Opts & { imax?: number; n?: number; tTransient?: number; tAverage?: number; noiseGamma?: number };
/** Sweep the bias up from 0 to imax and back, continuing the state (so hysteresis shows). Calls onProgress(fraction) and may be stopped via shouldStop. */
export async function ivSweep(o: IVOpts, yieldFn?: (f: number) => Promise<boolean | void>): Promise<IVResult> {
  const n = o.n ?? 60, imax = o.imax ?? 2, bc = o.betaC;
  const tTr = o.tTransient ?? Math.min(400, 40 + 12 * bc), tAv = o.tAverage ?? 80 + 4 * Math.sqrt(bc);
  const noise = o.noiseGamma && o.noiseGamma > 0 ? rng(o.seed ?? 1) : undefined;
  const opts: Opts = { betaC: bc, dt: o.dt ?? Math.min(0.02, 0.05 * Math.max(0.05, Math.sqrt(bc) || 1)), gamma: o.noiseGamma, seed: o.seed };
  const up: IVPoint[] = [], down: IVPoint[] = []; let s: State = { phi: 0, v: 0 };
  const grid = Array.from({ length: n + 1 }, (_, k) => (imax * k) / n);
  for (let k = 0; k <= n; k++) { const r = runBias({ idc: grid[k], iac: 0, Omega: 0 }, s, opts, tTr, tAv, noise); s = r.state; up.push({ i: grid[k], v: r.v }); if (yieldFn && (k % 4 === 0) && (await yieldFn(k / (2 * n)))) break; }
  for (let k = n - 1; k >= 0; k--) { const r = runBias({ idc: grid[k], iac: 0, Omega: 0 }, s, opts, tTr, tAv, noise); s = r.state; down.push({ i: grid[k], v: r.v }); if (yieldFn && (k % 4 === 0) && (await yieldFn(0.5 + (n - k) / (2 * n)))) break; }
  down.unshift(up[up.length - 1]);
  const thr = 0.05;
  const upI = up.find((p) => p.v > thr)?.i ?? NaN;
  const dn = [...down].reverse(); let ir = NaN; for (let k = dn.length - 1; k >= 0; k--) { if (dn[k].v > thr) { ir = dn[Math.min(dn.length - 1, k + 1)] ? dn[k].i : NaN; break; } }
  // retrapping: the smallest bias on the way down that still carries voltage
  const withV = down.filter((p) => p.v > thr); if (withV.length) ir = Math.min(...withV.map((p) => p.i));
  return { up, down, ic: upI, ir, hysteresis: Number.isFinite(upI) && Number.isFinite(ir) && upI - ir > 2 * (imax / n) };
}
/** Overdamped (betaC = 0) exact I-V: v = sqrt(i^2 - 1) for i > 1. */
export const ivOverdamped = (i: number) => (Math.abs(i) <= 1 ? 0 : Math.sign(i) * Math.sqrt(i * i - 1));
/** Retrapping current estimate for betaC large: 4 / (pi sqrt(betaC)) (Stewart 1968, McCumber 1968; Tinkham, Introduction to Superconductivity). */
export const retrapApprox = (bc: number) => Math.min(1, 4 / (Math.PI * Math.sqrt(bc)));

// ---------- Shapiro steps ----------
export type ShapiroResult = { i: number[]; v: number[]; steps: { n: number; v: number; iLo: number; iHi: number; width: number }[] };
export async function shapiro(o: { betaC: number; Omega: number; iac: number; imax: number; n: number; dt?: number; tTransient?: number; periods?: number }, yieldFn?: (f: number) => Promise<boolean | void>): Promise<ShapiroResult> {
  const per = (2 * Math.PI) / o.Omega, np = o.periods ?? 40, tTr = o.tTransient ?? Math.max(10 * per, 30 + 10 * o.betaC);
  const opts: Opts = { betaC: o.betaC, dt: o.dt ?? Math.min(0.02, per / 80) };
  const iArr: number[] = [], vArr: number[] = []; let s: State = { phi: 0, v: 0 };
  for (let k = 0; k <= o.n; k++) {
    const idc = (o.imax * k) / o.n; const r = runBias({ idc, iac: o.iac, Omega: o.Omega }, s, opts, k === 0 ? tTr : tTr / 4, np * per); s = r.state; iArr.push(idc); vArr.push(r.v);
    if (yieldFn && k % 4 === 0 && (await yieldFn(k / o.n))) break;
  }
  // detect plateaus: |v - m Omega| small for runs of points
  const steps: ShapiroResult['steps'] = []; const tol = 0.01 * o.Omega;
  const nmax = Math.floor(Math.max(...vArr) / o.Omega + 0.5);
  for (let m = 0; m <= nmax; m++) {
    const idx = vArr.map((v, k) => (Math.abs(v - m * o.Omega) < tol ? k : -1)).filter((k) => k >= 0);
    if (idx.length >= 1) { const lo = iArr[idx[0]], hi = iArr[idx[idx.length - 1]], d = iArr[1] - iArr[0]; steps.push({ n: m, v: m * o.Omega, iLo: lo, iHi: hi, width: hi - lo + (idx.length > 1 || m ? d : 0) * 0 }); }
  }
  return { i: iArr, v: vArr, steps };
}
/** Voltage of the nth Shapiro step for drive frequency f (Hz): V = n h f / 2e. */
export const shapiroVoltage = (n: number, fHz: number) => (n * fHz) / KJ;

// ---------- tilted washboard and thermal escape ----------
/** Washboard potential in units of EJ: U/EJ = -cos(phi) - i phi. */
export const washboard = (phi: number, i: number) => -Math.cos(phi) - i * phi;
/** Barrier height in units of EJ: 2 (sqrt(1 - i^2) - i arccos i), for |i| < 1. */
export const barrier = (i: number) => (i >= 1 ? 0 : i <= -1 ? 4 * 0 : 2 * (Math.sqrt(1 - i * i) - i * Math.acos(i)));
/** Kramers-Buttiker-Harris-Landauer prefactor a_t = sqrt(1 + 1/(4Q^2)) - 1/(2Q) (moderate to high damping). */
export const kramersFactor = (Q: number) => Math.sqrt(1 + 1 / (4 * Q * Q)) - 1 / (2 * Q);
/** Thermal escape rate (per second): (a_t wp/2pi) exp(-dU/kT). */
export function escapeRate(c: Circuit, i: number, T: number): number {
  if (i >= 1) return plasmaFreq(c, 0) / (2 * Math.PI); if (T <= 0) return 0;
  const dU = barrier(i) * EJ(c.Ic), wp = plasmaFreq(c, i), Q = c.R * c.C * wp;
  return (kramersFactor(Q) * wp * Math.exp(-dU / (KB * T))) / (2 * Math.PI);
}
/** Crossover temperature to quantum tunnelling, T* = (hbar wp / 2 pi kB) (sqrt(1 + 1/4Q^2) - 1/2Q), at bias i. */
export const crossoverTemperature = (c: Circuit, i = 0) => ((HBAR * plasmaFreq(c, i)) / (2 * Math.PI * KB)) * kramersFactor(qualityFactor(c));
/** Switching-current histogram for a bias ramped at dI/dt (A/s): P(I) = Gamma(I) / (dI/dt) exp(-integral Gamma / (dI/dt)). Returns the grid in units of Ic. */
export function switchingDistribution(c: Circuit, T: number, rate: number, n = 400): { i: number[]; p: number[]; mean: number; sd: number } {
  const i: number[] = [], G: number[] = []; for (let k = 0; k < n; k++) { const x = (k + 0.5) / n; i.push(x); G.push(escapeRate(c, x, T)); }
  const di = 1 / n; let cum = 0; const p: number[] = [];
  for (let k = 0; k < n; k++) { cum += (G[k] * di * c.Ic) / rate; p.push((G[k] / rate) * c.Ic * Math.exp(-cum)); }
  // remaining weight switches at i = 1
  const tot = p.reduce((a, b) => a + b, 0) * di; const mean = p.reduce((a, b, k) => a + b * i[k], 0) * di / (tot || 1), m2 = p.reduce((a, b, k) => a + b * i[k] * i[k], 0) * di / (tot || 1);
  return { i, p, mean, sd: Math.sqrt(Math.max(0, m2 - mean * mean)) };
}

// ---------- magnetic field patterns ----------
const sinc = (x: number) => (Math.abs(x) < 1e-8 ? 1 : Math.sin(x) / x);
/** Fraunhofer pattern of a short uniform junction: Ic(Phi)/Ic(0) = |sin(pi f) / (pi f)|, f = Phi / Phi0. */
export const fraunhofer = (f: number) => Math.abs(sinc(Math.PI * f));
/** Flux through a rectangular junction: Phi = B W (d + 2 lambda_L). Returns the field (T) for one flux quantum. */
export const fieldPerFluxQuantum = (width: number, thickness: number, lambdaL: number) => PHI0 / (width * (thickness + 2 * lambdaL));
/** Josephson penetration depth lambda_J = sqrt(Phi0 / (2 pi mu0 Jc (d + 2 lambda_L))); lengths in m, Jc in A/m^2. */
export const MU0 = 1.25663706212e-6;
export const josephsonLength = (Jc: number, d: number, lambdaL: number) => Math.sqrt(PHI0 / (2 * Math.PI * MU0 * Jc * (d + 2 * lambdaL)));
/** Maximum supercurrent of a DC SQUID with screening. Ic1, Ic2 in units of Ic0; betaL = 2 L Ic0 / Phi0 (L the loop inductance, split evenly); fx = Phi_ext / Phi0. */
export function squidIc(fx: number, betaL = 0, asym = 0): { ic: number; j: number } {
  const I1 = 1 + asym, I2 = 1 - asym; // asym = (Ic1 - Ic2) / (Ic1 + Ic2) with Ic1 + Ic2 = 2
  if (betaL <= 1e-9) { // exact: Ic = sqrt((I1 - I2)^2 + 4 I1 I2 cos^2(pi fx))
    return { ic: Math.sqrt((I1 - I2) ** 2 + 4 * I1 * I2 * Math.cos(Math.PI * fx) ** 2), j: 0 };
  }
  // flux quantisation: phi2 - phi1 = 2 pi fx + pi betaL (I1 sin phi1 - I2 sin phi2) / 2 ... with betaL = 2 L Ic0/Phi0 and Ic0 = (I1+I2)/2 = 1
  const g = (p1: number, p2: number) => p2 - p1 - 2 * Math.PI * fx - (Math.PI * betaL * (I1 * Math.sin(p1) - I2 * Math.sin(p2))) / 2;
  let best = 0, bj = 0; const NP = 720;
  for (let a = 0; a < NP; a++) {
    const p1 = (2 * Math.PI * a) / NP;
    // roots in p2 over a window wide enough for the screening term
    const span = 6 + Math.PI * betaL * 2, M = 400; let prev = g(p1, p1 - span / 2 + 0), pp = p1 - span / 2;
    for (let k = 1; k <= M; k++) { const p2 = p1 - span / 2 + (span * k) / M; const v = g(p1, p2); if (prev * v <= 0) { let lo = pp, hi = p2; for (let it = 0; it < 50; it++) { const m = (lo + hi) / 2; if (g(p1, lo) * g(p1, m) <= 0) hi = m; else lo = m; } const r = (lo + hi) / 2; const I = I1 * Math.sin(p1) + I2 * Math.sin(r); if (I > best) { best = I; bj = (I1 * Math.sin(p1) - I2 * Math.sin(r)) / 2; } } prev = v; pp = p2; }
  }
  return { ic: best, j: bj };
}
/** SQUID flux-to-voltage transfer and sensitivity: modulation depth (Icmax - Icmin)/Icmax and, for the standard optimum betaL = 1, dV/dPhi ~ R/L. */
export function squidModulation(betaL: number, asym = 0) { const a = squidIc(0, betaL, asym).ic, b = squidIc(0.5, betaL, asym).ic; return { icMax: a, icMin: b, depth: a > 0 ? (a - b) / a : 0 }; }
