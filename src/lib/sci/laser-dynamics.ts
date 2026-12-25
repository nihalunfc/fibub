// Laser dynamics: 3- and 4-level rate equations (inversion and photon number) with threshold, slope efficiency, relaxation oscillations and gain switching;
// active Q-switching (Wagner-Lengyel energy extraction), passive Q-switching with a saturable absorber (Degnan-type analytic solution), the semiconductor laser
// rate equations with gain compression and the small-signal modulation response, and a mode-locked pulse train from the sum of N longitudinal modes. Plain TypeScript, no DOM.
export const H = 6.62607015e-34, C = 299792458, Q = 1.602176634e-19;

// ---------------------------------------------------------------- cavity and gain medium
export type Cavity = { lambda: number; lambdaPump: number; sigma: number; area: number; length: number; n: number; R: number; Li: number };
/** Cavity numbers from the physical inputs (SI: m, m^2, 1/m^2...). Round-trip log loss Lrt = ln(1/R) + Li, photon lifetime tauC = round-trip time / Lrt, threshold inversion Dth = Lrt A / (2 sigma). */
export function cavity(c: Cavity) {
  const trt = (2 * c.n * c.length) / C, out = Math.log(1 / c.R), Lrt = out + c.Li, tauC = trt / Lrt, Dth = (Lrt * c.area) / (2 * c.sigma);
  const hv = (H * C) / c.lambda, hvp = (H * C) / c.lambdaPump;
  return { trt, out, Lrt, tauC, Dth, hv, hvp, etaOut: out / Lrt, quantum: c.lambda === 0 ? 0 : c.lambdaPump / c.lambda };
}

// ---------------------------------------------------------------- 3- and 4-level rate equations (normalised)
export type Rate = { level: 3 | 4; tau: number; tauC: number; r: number; rho: number; beta: number };
/** Pump terms in n' = P - G n - kappa n y / tauC for the normalised inversion n = D / Dth and photon number y = phi / Dth. P and G are in 1/s. kappa = 1 (4-level) or 2 (3-level). */
export function pumpTerms(p: Rate, r = p.r) {
  if (p.level === 4) return { P: r / p.tau, G: 1 / p.tau, kappa: 1, nStart: 0 };
  const Wth = (1 / p.tau) * ((1 + p.rho) / (1 - p.rho)), Wp = r * Wth;
  return { P: Wp / p.rho - 1 / (p.rho * p.tau), G: Wp + 1 / p.tau, kappa: 2, nStart: -1 / p.rho };
}
/** Steady state above threshold: n = 1, y = (P - G) tauC / kappa. Below threshold: n = P/G, y = 0. */
export function steadyRate(p: Rate) { const t = pumpTerms(p); return p.r > 1 ? { n: 1, y: ((t.P - t.G) * p.tauC) / t.kappa } : { n: t.P / t.G, y: 0 }; }
/** Linearised relaxation oscillations above threshold: lambda^2 + P lambda + (P - G)/tauC = 0. Returns the oscillation angular frequency (0 if overdamped), the amplitude damping rate P/2 and the simple estimate sqrt((r-1)/(tau tauC)) for a 4-level laser. */
export function relaxation(p: Rate) {
  const t = pumpTerms(p), d = (t.P - t.G) / p.tauC - (t.P * t.P) / 4;
  return { omega: d > 0 ? Math.sqrt(d) : 0, damping: t.P / 2, simple: p.level === 4 ? Math.sqrt(Math.max(0, p.r - 1) / (p.tau * p.tauC)) : NaN, overdamped: d <= 0 };
}
/** Threshold inversion fraction of a 3-level gain medium and the pump-rate ratio needed for one level. Pump power at threshold (W) is Dth hv_p / tau (4-level). */
export const thresholdPump4 = (Dth: number, tau: number, hvp: number) => (Dth * hvp) / tau;
/** Slope efficiency of the output power against the absorbed pump power: etaOut * hv / hvp (4-level, every pumped atom reaches the upper level). */
export const slopeEfficiency = (etaOut: number, hv: number, hvp: number) => (etaOut * hv) / hvp;

export type Trace = { t: number[]; n: number[]; y: number[] };
/** Integrate the rate equations (RK4) from rest. `pump(t)` returns the pump ratio at time t (default constant p.r). y starts at the spontaneous level (beta n / tau stays in the equation). */
export function simulateRate(p: Rate, tEnd: number, o: { pump?: (t: number) => number; points?: number; maxSteps?: number; y0?: number } = {}): Trace & { steps: number; truncated: boolean } {
  const rel = relaxation({ ...p, r: Math.max(p.r, 1.0001) }), wr = rel.omega > 0 ? rel.omega : 1 / p.tauC;
  let dt = Math.min(p.tauC, 1 / wr, p.tau / 50) / 25; const maxSteps = o.maxSteps ?? 3e6; let truncated = false;
  if (tEnd / dt > maxSteps) { dt = tEnd / maxSteps; if (dt > Math.min(p.tauC, 1 / wr) / 8) truncated = true; }
  const steps = Math.ceil(tEnd / dt), every = Math.max(1, Math.floor(steps / (o.points ?? 1500)));
  const tm = pumpTerms(p), kap = tm.kappa, b = p.beta, spon = (n: number) => (p.level === 4 ? (b * n) / p.tau : (b / p.tau) * (n + 1 / p.rho) / 2);
  const rhs = (t: number, n: number, y: number): [number, number] => { const pt = o.pump ? pumpTerms(p, o.pump(t)) : tm; return [pt.P - pt.G * n - (kap * n * y) / p.tauC, ((n - 1) * y) / p.tauC + spon(n)]; };
  let n = tm.nStart, y = o.y0 ?? 0, t = 0; const out: Trace = { t: [0], n: [n], y: [y] };
  for (let i = 1; i <= steps; i++) {
    const [a1, b1] = rhs(t, n, y), [a2, b2] = rhs(t + dt / 2, n + (dt / 2) * a1, y + (dt / 2) * b1), [a3, b3] = rhs(t + dt / 2, n + (dt / 2) * a2, y + (dt / 2) * b2), [a4, b4] = rhs(t + dt, n + dt * a3, y + dt * b3);
    n += (dt / 6) * (a1 + 2 * a2 + 2 * a3 + a4); y += (dt / 6) * (b1 + 2 * b2 + 2 * b3 + b4); t += dt; if (y < 0) y = 0;
    if (i % every === 0) { out.t.push(t); out.n.push(n); out.y.push(y); }
  }
  return { ...out, steps, truncated };
}
/** Times of the maxima of y (spikes), for measuring the oscillation period. */
export function peaksOf(t: number[], y: number[]): number[] { const o: number[] = []; for (let i = 1; i + 1 < y.length; i++) if (y[i] > y[i - 1] && y[i] >= y[i + 1] && y[i] > 0) o.push(t[i]); return o; }

// ---------------------------------------------------------------- active Q-switching (Wagner-Lengyel)
/** Final-to-initial inversion x = Df/Di for initial inversion z = Di/Dth (above 1): the root of z (1 - x) + ln x = 0 in (0, 1). */
export function extractionX(z: number): number {
  if (!(z > 1)) return 1;
  let lo = 1e-300, hi = 1 - 1e-16;
  const f = (x: number) => z * (1 - x) + Math.log(x);
  // f(lo) < 0 and f(hi) > 0 (derivative at 1 is z - 1 > 0)
  for (let i = 0; i < 400; i++) { const m = 0.5 * (lo + hi); if (f(m) > 0) hi = m; else lo = m; if (hi - lo < 1e-17) break; }
  return 0.5 * (lo + hi);
}
export type QS = { z: number; x: number; etaE: number; peakY: number; widthTauC: number; gamma: number };
/** Wagner-Lengyel: extraction efficiency etaE = 1 - x, peak photon number (in units of Dth) (z - 1 - ln z)/gamma, and the pulse width (energy / peak power) tauC etaE z / (z - 1 - ln z). */
export function qswitchActive(z: number, gamma: number): QS {
  const x = extractionX(z), etaE = 1 - x, den = z - 1 - Math.log(z);
  return { z, x, etaE, peakY: den / gamma, widthTauC: den > 0 ? (etaE * z) / den : NaN, gamma };
}
/** Initial inversion z = Di/Dth reached after pumping for time tp with the Q-switch closed (closed cavity: no photons). */
export function zAfterPump(p: Rate, tp: number): number { const t = pumpTerms(p), ninf = t.P / t.G; return ninf - (ninf - t.nStart) * Math.exp(-t.G * tp); }
/** Integrate the pulse after the Q-switch opens (RK4, time in tauC). Returns n(t), y(t) and the measured peak, FWHM (in tauC), output energy fraction and the final inversion. */
export function simulateQswitch(z: number, gamma: number, y0 = 1e-10) {
  let n = z, y = y0, t = 0, dt = 0.01 / Math.max(1, z); const T: number[] = [0], N: number[] = [n], Y: number[] = [y];
  let peak = y, tPeak = 0, passed = false;
  const rhs = (n: number, y: number): [number, number] => [-gamma * n * y, (n - 1) * y];
  for (let i = 0; i < 4e6; i++) {
    // adaptive step: resolve both the growth rate and the pulse
    const rate = Math.max(Math.abs(n - 1), gamma * n * y, 1e-3); dt = Math.min(0.02 / rate, 5);
    const [a1, b1] = rhs(n, y), [a2, b2] = rhs(n + (dt / 2) * a1, y + (dt / 2) * b1), [a3, b3] = rhs(n + (dt / 2) * a2, y + (dt / 2) * b2), [a4, b4] = rhs(n + dt * a3, y + dt * b3);
    n += (dt / 6) * (a1 + 2 * a2 + 2 * a3 + a4); y += (dt / 6) * (b1 + 2 * b2 + 2 * b3 + b4); t += dt;
    T.push(t); N.push(n); Y.push(y); if (y > peak) { peak = y; tPeak = t; }
    if (y > 1e-3 * 0 && peak > 1e-3 && y < 1e-6 * peak) { passed = true; break; }
    if (n < 1 && y < 1e-12) break;
  }
  void passed; void tPeak;
  // FWHM by interpolation
  const half = peak / 2; let l = NaN, r = NaN;
  for (let i = 1; i < Y.length; i++) { if (Number.isNaN(l) && Y[i - 1] < half && Y[i] >= half) l = T[i - 1] + ((half - Y[i - 1]) * (T[i] - T[i - 1])) / (Y[i] - Y[i - 1]); if (Number.isNaN(r) && T[i] > tPeak && Y[i - 1] >= half && Y[i] < half) r = T[i - 1] + ((Y[i - 1] - half) * (T[i] - T[i - 1])) / (Y[i - 1] - Y[i]); }
  return { t: T, n: N, y: Y, peak, fwhm: r - l, tPeak, nFinal: N[N.length - 1] };
}

// ---------------------------------------------------------------- passive Q-switching (saturable absorber, Degnan type)
export type Passive = { Gi: number; a0: number; L: number; s: number; gamma: number };
/** Analytic solution for a ground-state absorber (no excited-state absorption, no recovery during the pulse): with a_gs = a0 (G/Gi)^(s/gamma) the peak is at G_p = a(G_p) + L and the final gain G_f solves
 *  (Gi - Gf) - L ln(Gi/Gf) - (a0 gamma / s) (1 - (Gf/Gi)^(s/gamma)) = 0. Peak photon number x_p = (1/gamma)[(Gi - Gp) - L ln(Gi/Gp) - (a0 gamma/s)(1 - (Gp/Gi)^(s/gamma))] in units 2 sigma phi / A. */
export function passiveAnalytic(p: Passive) {
  const k = p.s / p.gamma, { Gi, a0, L } = p;
  const bis = (f: (G: number) => number, lo: number, hi: number) => { let a = lo, b = hi, fa = f(a); for (let i = 0; i < 300; i++) { const m = 0.5 * (a + b), fm = f(m); if (fa * fm <= 0) b = m; else { a = m; fa = fm; } } return 0.5 * (a + b); };
  const Fint = (G: number) => (Gi - G) - L * Math.log(Gi / G) - ((a0 / k) * (1 - Math.pow(G / Gi, k)));
  // peak: dx/dt = 0 where G = a + L
  const g0 = (G: number) => G - a0 * Math.pow(G / Gi, k) - L;
  if (!(g0(Gi) > 0)) return { fires: false as const, Gp: NaN, xp: NaN, Gf: NaN, lnRatio: NaN };
  const Gp = bis(g0, 1e-12, Gi); // g0(G) goes from negative (small G) to positive at Gi; it is monotone near the root for physical parameters
  const xp = Fint(Gp) / p.gamma;
  const Gf = bis((G) => Fint(G), 1e-12, Gp);
  return { fires: true as const, Gp, xp, Gf, lnRatio: Math.log(Gi / Gf) };
}
/** Pulse energy (J) of the passively Q-switched laser: E = hv (A / (2 gamma sigma)) ln(1/R) ln(Gi/Gf). */
export const passiveEnergy = (hv: number, area: number, sigma: number, gamma: number, out: number, lnRatio: number) => hv * (area / (2 * gamma * sigma)) * out * lnRatio;
/** Integrate x' = x (G - a_gs - kappa a_es - L), G' = -gamma G x, a_gs' = -s a_gs x + (a0 - a_tot...)/recovery, in units of the round-trip time (RK4, adaptive). a_es = a0 - a_gs. */
export function simulatePassive(p: Passive & { kappa?: number; recovery?: number }, x0 = 1e-12) {
  const kap = p.kappa ?? 0, rec = p.recovery ?? 0; let G = p.Gi, ag = p.a0, x = x0, t = 0;
  const T: number[] = [0], X: number[] = [x], Gs: number[] = [G], A: number[] = [ag]; let peak = x, tPeak = 0;
  const rhs = (G: number, ag: number, x: number): [number, number, number] => [-p.gamma * G * x, -p.s * ag * x + (rec ? (p.a0 - ag) * rec : 0), x * (G - ag - kap * (p.a0 - ag) - p.L)];
  let stepsDone = 0;
  for (let i = 0; i < 3e6; i++) {
    const rate = Math.max(Math.abs(G - ag - kap * (p.a0 - ag) - p.L), p.gamma * G * x, p.s * x, 1e-5); const dt = Math.min(0.015 / rate, 200);
    const k1 = rhs(G, ag, x), k2 = rhs(G + (dt / 2) * k1[0], ag + (dt / 2) * k1[1], x + (dt / 2) * k1[2]), k3 = rhs(G + (dt / 2) * k2[0], ag + (dt / 2) * k2[1], x + (dt / 2) * k2[2]), k4 = rhs(G + dt * k3[0], ag + dt * k3[1], x + dt * k3[2]);
    G += (dt / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]); ag += (dt / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]); x += (dt / 6) * (k1[2] + 2 * k2[2] + 2 * k3[2] + k4[2]); t += dt; stepsDone = i;
    if (i % 5 === 0) { T.push(t); X.push(x); Gs.push(G); A.push(ag); }
    if (x > peak) { peak = x; tPeak = t; }
    if (peak > 1e-3 && x < 1e-5 * peak && t > tPeak) break;
  }
  void stepsDone;
  const half = peak / 2; let l = NaN, r = NaN;
  for (let i = 1; i < X.length; i++) { if (Number.isNaN(l) && X[i - 1] < half && X[i] >= half) l = T[i - 1] + ((half - X[i - 1]) * (T[i] - T[i - 1])) / (X[i] - X[i - 1]); if (Number.isNaN(r) && T[i] > tPeak && X[i - 1] >= half && X[i] < half) r = T[i - 1] + ((X[i - 1] - half) * (T[i] - T[i - 1])) / (X[i - 1] - X[i]); }
  return { t: T, x: X, G: Gs, a: A, peak, fwhm: r - l, tPeak, Gf: G, lnRatio: Math.log(p.Gi / G) };
}

// ---------------------------------------------------------------- semiconductor laser
export type Semi = { a: number; Ntr: number; Gamma: number; vg: number; tauP: number; tauN: number; beta: number; eps: number; V: number };
/** Standard single-mode rate equations in carrier density N and photon density S (SI: m^-3):
 *  dN/dt = J - N/tauN - vg g S,  dS/dt = Gamma vg g S - S/tauP + Gamma beta N/tauN,  g = a (N - Ntr)/(1 + eps S), J = I/(q V). */
export const semiRhs = (p: Semi, J: number, N: number, S: number): [number, number] => { const g = (p.a * (N - p.Ntr)) / (1 + p.eps * S); return [J - N / p.tauN - p.vg * g * S, p.Gamma * p.vg * g * S - S / p.tauP + (p.Gamma * p.beta * N) / p.tauN]; };
export const semiThreshold = (p: Semi) => { const N0 = p.Ntr + 1 / (p.Gamma * p.a * p.vg * p.tauP); return { Nth: N0, Jth: N0 / p.tauN, Ith: (Q * p.V * N0) / p.tauN }; };
/** Steady state above threshold with gain compression, without spontaneous emission: S = (J - N0/tauN) / (1/(Gamma tauP) + c/tauN), c = eps / (Gamma a vg tauP), N = N0 + c S. */
export function semiSteady(p: Semi, I: number) {
  const th = semiThreshold(p), J = I / (Q * p.V);
  if (J <= th.Jth) { // below threshold: solve with spontaneous emission by bisection on N (stimulated term negligible) is not needed; return the clamped carrier density
    return { N: Math.min(th.Nth, J * p.tauN), S: 0, above: false };
  }
  const c = p.eps / (p.Gamma * p.a * p.vg * p.tauP), S = (J - th.Nth / p.tauN) / (1 / (p.Gamma * p.tauP) + c / p.tauN);
  return { N: th.Nth + c * S, S, above: true };
}
/** Jacobian by central differences at (N, S) and the small-signal modulation response H(f) = dS/dI (normalised to its d.c. value), the relaxation frequency and damping. */
export function semiSmallSignal(p: Semi, I: number) {
  const st = semiSteady(p, I), J = I / (Q * p.V), N = st.N, S = Math.max(st.S, 1e-30);
  const hN = Math.max(Math.abs(N) * 1e-6, 1), hS = Math.max(S * 1e-6, 1);
  const f = (n: number, s: number) => semiRhs(p, J, n, s);
  const a1 = f(N + hN, S), a0 = f(N - hN, S), b1 = f(N, S + hS), b0 = f(N, S - hS);
  const J11 = (a1[0] - a0[0]) / (2 * hN), J21 = (a1[1] - a0[1]) / (2 * hN), J12 = (b1[0] - b0[0]) / (2 * hS), J22 = (b1[1] - b0[1]) / (2 * hS);
  const tr = J11 + J22, det = J11 * J22 - J12 * J21, disc = tr * tr / 4 - det;
  const omega = disc < 0 ? Math.sqrt(-disc) : 0, gamma = -tr; // amplitude decay rate is -tr/2; the damping factor of the response is gamma = -tr
  // delta-S response to a current step: solve (i w - Jac) x = (1, 0)^T / (q V)
  const H = (fHz: number): [number, number] => {
    const w = 2 * Math.PI * fHz, m11 = [-J11, w], m12 = [-J12, 0], m21 = [-J21, 0], m22 = [-J22, w]; // (i w I - Jac)
    // x = M^-1 b with b = (1, 0): x2 = -m21 / det(M)
    const dr = m11[0] * m22[0] - m11[1] * m22[1] - m12[0] * m21[0], di = m11[0] * m22[1] + m11[1] * m22[0] - m12[1] * m21[0];
    const nr = -m21[0], ni = 0, d2 = dr * dr + di * di; return [(nr * dr + ni * di) / d2, (ni * dr - nr * di) / d2];
  };
  const h0 = Math.hypot(...H(0));
  const mag = (f: number) => Math.hypot(...H(f)) / h0;
  let f3 = NaN; if (st.above && omega > 0) { let lo = 0, hi = omega / (2 * Math.PI) * 6; for (let i = 0; i < 80; i++) { const m = 0.5 * (lo + hi); if (mag(m) > Math.SQRT1_2) lo = m; else hi = m; } f3 = 0.5 * (lo + hi); }
  const fN = det > 0 ? Math.sqrt(det) / (2 * Math.PI) : 0; // undamped natural frequency sqrt(det J), the f_R many papers quote
  return { ...st, fR: omega / (2 * Math.PI), fN, dampingRate: gamma, mag, f3dB: f3, ratio3: f3 / (omega / (2 * Math.PI)), jac: [[J11, J12], [J21, J22]] };
}
/** Simple closed-form relaxation frequency without compression: fR = (1/2pi) sqrt(vg a S0 Gamma / (tauP ... )) -> omega_R^2 = Gamma vg a S0 / tauP (with Gamma folded: omega^2 = vg a S / tauP * ...). */
export const semiFrDirect = (p: Semi, S0: number) => Math.sqrt((p.vg * p.a * S0) / p.tauP) / (2 * Math.PI);
/** Output power (W) from the above-threshold current with differential efficiency etaD: P = etaD (hv / q) (I - Ith). */
export const semiPower = (etaD: number, hv: number, I: number, Ith: number) => (I > Ith ? etaD * (hv / Q) * (I - Ith) : 0);
/** Integrate the semiconductor equations after a current step (RK4), returning S(t). */
export function simulateSemi(p: Semi, I: number, tEnd: number, points = 1500, N0 = 0, S0 = 0) {
  const J = I / (Q * p.V), th = semiThreshold(p), dt = Math.min(p.tauP, 1 / (2 * Math.PI * 1e11)) / 4, steps = Math.ceil(tEnd / dt), every = Math.max(1, Math.floor(steps / points));
  let N = N0, S = S0 + 1e-3 * 0, t = 0; void th; const T = [0], Sx = [S], Nx = [N];
  for (let i = 1; i <= steps; i++) {
    const a = semiRhs(p, J, N, S), b = semiRhs(p, J, N + (dt / 2) * a[0], S + (dt / 2) * a[1]), c = semiRhs(p, J, N + (dt / 2) * b[0], S + (dt / 2) * b[1]), d = semiRhs(p, J, N + dt * c[0], S + dt * c[1]);
    N += (dt / 6) * (a[0] + 2 * b[0] + 2 * c[0] + d[0]); S += (dt / 6) * (a[1] + 2 * b[1] + 2 * c[1] + d[1]); t += dt; if (S < 0) S = 0;
    if (i % every === 0) { T.push(t); Sx.push(S); Nx.push(N); }
  }
  return { t: T, S: Sx, N: Nx };
}

// ---------------------------------------------------------------- mode locking
export type ModeLock = { N: number; df: number; envelope: 'flat' | 'gaussian'; phases: 'locked' | 'quadratic' | 'random'; chirp?: number; seed?: number };
function rng(seed: number) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
/** Amplitudes and phases of N equally spaced modes k = -(N-1)/2 ... (N-1)/2. The Gaussian envelope has a power spectrum exp(-4 ln2 (3k/N)^2): a full width at half maximum of N/3 modes, so the N modes cover 1.5 widths on each side. */
export function modeSet(m: ModeLock) {
  const a: number[] = [], ph: number[] = [], r = rng(m.seed ?? 1);
  for (let i = 0; i < m.N; i++) {
    const k = i - (m.N - 1) / 2;
    a.push(m.envelope === 'gaussian' ? Math.exp(-2 * Math.LN2 * ((3 * k) / m.N) ** 2) : 1);
    ph.push(m.phases === 'locked' ? 0 : m.phases === 'quadratic' ? (m.chirp ?? 1) * k * k * 0.05 : 2 * Math.PI * r());
  }
  return { a, ph };
}
/** Intensity |sum a_k exp(i (2 pi k df t + phi_k))|^2 at times t (seconds). */
export function modeIntensity(m: ModeLock, ts: number[]): number[] {
  const { a, ph } = modeSet(m); const out: number[] = [];
  for (const t of ts) { let re = 0, im = 0; for (let i = 0; i < m.N; i++) { const k = i - (m.N - 1) / 2, arg = 2 * Math.PI * k * m.df * t + ph[i]; re += a[i] * Math.cos(arg); im += a[i] * Math.sin(arg); } out.push(re * re + im * im); }
  return out;
}
/** Peak-to-average power ratio and the FWHM of the main pulse (s) from sampled intensity over one period. */
export function pulseStats(ts: number[], I: number[]) {
  const mean = I.reduce((s, v) => s + v, 0) / I.length; let ip = 0; I.forEach((v, i) => { if (v > I[ip]) ip = i; });
  const half = I[ip] / 2; let l = ip, r = ip; while (l > 0 && I[l] > half) l--; while (r < I.length - 1 && I[r] > half) r++;
  const lt = I[l] === I[l + 1] ? ts[l] : ts[l] + ((half - I[l]) * (ts[l + 1] - ts[l])) / (I[l + 1] - I[l]), rt = I[r] === I[r - 1] ? ts[r] : ts[r - 1] + ((I[r - 1] - half) * (ts[r] - ts[r - 1])) / (I[r - 1] - I[r]);
  return { peak: I[ip], mean, ratio: I[ip] / mean, fwhm: rt - lt, tPeak: ts[ip] };
}
