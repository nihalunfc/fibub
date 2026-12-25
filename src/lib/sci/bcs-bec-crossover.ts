// BCS-BEC crossover of a two-component Fermi gas with a contact interaction (#T2219).
// Units: k_F = 1, E_F = 1, hbar^2/2m = 1 (so epsilon_k = k^2, m = 1/2), density n = 1/(3 pi^2).
// Mean field at T = 0 (Eagles 1969, Leggett 1980), mean-field pairing temperature T*, and the
// Nozieres-Schmitt-Rink (1985) T_c in the form of Sa de Melo, Randeria and Engelbrecht (1993).
// Plain TypeScript, no DOM.

// ---------- adaptive Gauss-Kronrod 7-15 ----------
const XK = [0.991455371120812639, 0.949107912342758525, 0.864864423359769073, 0.741531185599394440, 0.586087235467691130, 0.405845151377397167, 0.207784955007898468, 0];
const WK = [0.022935322010529225, 0.063092092629978553, 0.104790010322250184, 0.140653259715525919, 0.169004726639267903, 0.190350578064785410, 0.204432940075298892, 0.209482141084727828];
const WG = [0.129484966168869693, 0.279705391489276668, 0.381830050505118945, 0.417959183673469388];
function gk(f: (x: number) => number, a: number, b: number): [number, number] {
  const c = 0.5 * (a + b), h = 0.5 * (b - a), fc = f(c);
  let k = fc * WK[7], g = fc * WG[3];
  for (let j = 0; j < 7; j++) {
    const dx = h * XK[j], s = f(c - dx) + f(c + dx);
    k += WK[j] * s; if (j % 2 === 1) g += WG[(j - 1) / 2] * s;
  }
  return [k * h, Math.abs((k - g) * h)];
}
/** Adaptive Gauss-Kronrod integral of f over [a, b]. */
export function integrate(f: (x: number) => number, a: number, b: number, tol = 1e-10, depth = 40): number {
  if (b === a) return 0;
  const [v, e] = gk(f, a, b);
  return step(f, a, b, v, e, tol, depth);
}
function step(f: (x: number) => number, a: number, b: number, v: number, e: number, tol: number, depth: number): number {
  if (e <= tol * Math.max(1, Math.abs(v)) || depth <= 0 || b - a < 1e-14 * Math.max(1, Math.abs(a))) return v;
  const m = 0.5 * (a + b), [v1, e1] = gk(f, a, m), [v2, e2] = gk(f, m, b);
  return step(f, a, m, v1, e1, tol, depth - 1) + step(f, m, b, v2, e2, tol, depth - 1);
}
/** Integral over [a, infinity) with k = a + t/(1 - t). */
export function integrateInf(f: (x: number) => number, a: number, tol = 1e-10): number {
  return integrate((t) => { if (t >= 1) return 0; const u = 1 - t, x = a + t / u, v = f(x) / (u * u); return Number.isFinite(v) ? v : 0; }, 0, 1, tol);
}
/** Integral over [0, infinity) split at the given break points (sorted, positive). */
function integrate0Inf(f: (x: number) => number, breaks: number[], tol = 1e-10): number {
  let s = 0, a = 0;
  for (const b of breaks) if (b > a) { s += integrate(f, a, b, tol); a = b; }
  return s + integrateInf(f, a, tol);
}

// ---------- T = 0 mean field ----------
/** Integrals with Delta = 1, as functions of x0 = mu / Delta (Marini, Pistolesi and Strinati 1998 use the same variable). */
function intsX0(x0: number) {
  const c = x0 > 0 ? Math.sqrt(x0) : 0, brk = c > 0 ? [c] : [1];
  const E = (k: number) => Math.hypot(k * k - x0, 1);
  // 1 - xi/E written without cancellation
  const occ = (k: number) => { const xi = k * k - x0, e = E(k); return xi > 0 ? 1 / (e * (e + xi)) : 1 - xi / e; };
  const I = integrate0Inf((k) => k * k * occ(k), brk, 1e-12);
  const J = integrate0Inf((k) => { const e = E(k), k2 = k * k; return (2 * k2 * x0 - x0 * x0 - 1) / (e * (k2 + e)); }, brk, 1e-12);
  return { I, J };
}
export type MF = { inv: number; mu: number; Delta: number; x0: number };
/** Mean-field state for a given x0 = mu/Delta: returns 1/(k_F a), mu/E_F and Delta/E_F. */
export function fromX0(x0: number): MF {
  const { I, J } = intsX0(x0), D = Math.pow(2 / (3 * I), 2 / 3);
  return { inv: (-2 / Math.PI) * Math.sqrt(D) * J, mu: x0 * D, Delta: D, x0 };
}
/** Mean-field T = 0 solution of the gap and number equations for 1/(k_F a) (finite, |value| <= 8). */
export function meanField(inv: number): MF {
  // 1/(k_F a) falls as x0 rises; x0 = sinh(s)
  let lo = -12, hi = 12;
  for (let i = 0; i < 90; i++) { const m = 0.5 * (lo + hi), r = fromX0(Math.sinh(m)); if (r.inv > inv) lo = m; else hi = m; if (hi - lo < 1e-13) break; }
  return fromX0(Math.sinh(0.5 * (lo + hi)));
}
/** BCS weak-coupling limits: Delta = (8/e^2) exp(-pi/(2 k_F |a|)), mu = E_F; Gorkov-Melik-Barkhudarov divides the gap by (4e)^(1/3). */
export const bcsGap = (inv: number) => (8 / Math.E ** 2) * Math.exp(Math.PI * inv / 2);
export const gmbFactor = Math.pow(4 * Math.E, 1 / 3);
/** BEC limit: mu = -E_b/2 = -1/(k_F a)^2 E_F, Delta = sqrt(16/(3 pi k_F a)) E_F. */
export const becMu = (inv: number) => -inv * inv;
export const becGap = (inv: number) => Math.sqrt((16 * inv) / (3 * Math.PI));
/** Two-body bound state of the contact potential: E_b = hbar^2/(m a^2) = 2/(k_F a)^2 E_F (only for a > 0). */
export const dimerBinding = (inv: number) => (inv > 0 ? 2 * inv * inv : NaN);

/** Pair size xi_pair from the pair wavefunction phi_k = Delta / (2 E_k): xi^2 = int |d phi/dk|^2 k^2 dk / int phi^2 k^2 dk, in units of 1/k_F. */
export function pairSize(mu: number, D: number): number {
  const E = (k: number) => Math.hypot(k * k - mu, D);
  const brk = mu > 0 ? [Math.sqrt(mu)] : [1];
  const num = integrate0Inf((k) => { const e = E(k), xi = k * k - mu, d = (D * xi * k) / (e * e * e); return k * k * d * d; }, brk, 1e-11);
  const den = integrate0Inf((k) => { const p = D / (2 * E(k)); return k * k * p * p; }, brk, 1e-11);
  return Math.sqrt(num / den);
}
/** Ground-state energy per particle in units of (3/5) E_F: E/V = Omega/V + mu n with Omega/V = sum [xi - E + Delta^2/(2 eps)] - Delta^2/(8 pi a). */
export function energyRatio(m: MF): number {
  const { mu, Delta: D } = m, D2 = D * D, brk = mu > 0 ? [Math.sqrt(mu)] : [1];
  const f = integrate0Inf((k) => {
    const k2 = k * k, xi = k2 - mu, e = Math.hypot(xi, D);
    const xmE = xi > 0 ? -D2 / (e + xi) : xi - e, occ = xi > 0 ? D2 / (e * (e + xi)) : 1 - xi / e;
    return k2 * (xmE + D2 / (2 * k2) + mu * occ);
  }, brk, 1e-12);
  const eps = f / (2 * Math.PI * Math.PI) - (m.inv * D2) / (8 * Math.PI);
  return eps * 3 * Math.PI * Math.PI / 0.6;
}

// ---------- finite temperature ----------
const lncosh = (x: number) => { const a = Math.abs(x); return a + Math.log1p(Math.exp(-2 * a)) - Math.LN2; };
const fermi = (x: number) => (x > 0 ? Math.exp(-x) / (1 + Math.exp(-x)) : 1 / (1 + Math.exp(x)));
/** Free-fermion density (both spins) at (mu, T), times 3 pi^2 (so 1 means n = n_target). */
export function freeDensity(mu: number, T: number): number {
  const c = mu > 0 ? Math.sqrt(mu) : 0;
  const brk = c > 0 ? [c] : [Math.sqrt(T)];
  return 3 * integrate0Inf((k) => k * k * fermi((k * k - mu) / T), brk, 1e-11);
}
/** Thouless criterion G(0,0) = -1/a + (4/pi) int [1/2 - k^2 tanh(xi/2T)/(2 xi)] dk (times 8 pi of Gamma^-1). */
export function thouless(mu: number, T: number, inv: number): number {
  const c = mu > 0 ? Math.sqrt(mu) : 0;
  const f = (k: number) => { const xi = k * k - mu; const r = Math.abs(xi) < 1e-9 * T ? 1 / (2 * T) : Math.tanh(xi / (2 * T)) / xi; return 0.5 - 0.5 * k * k * r; };
  return -inv + (4 / Math.PI) * integrate0Inf(f, c > 0 ? [Math.max(0, c - 4 * T / (c + 1e-9)), c, c + 4 * T / (c + 1e-9)].filter((x, i, a) => x > 0 && (i === 0 || x > a[i - 1])) : [1], 1e-11);
}
/** mu that satisfies the Thouless criterion at temperature T (G(0,0) falls as mu rises). */
export function thoulessMu(T: number, inv: number, grid = false): number {
  const G = grid ? (m: number) => new PairChannel(0, m, T, inv).at(0)[0] : (m: number) => thouless(m, T, inv);
  let lo = -80, hi = 3;
  if (G(hi) > 0) { hi = 40; }
  for (let i = 0; i < 100; i++) { const m = 0.5 * (lo + hi); if (G(m) > 0) lo = m; else hi = m; if (hi - lo < 1e-13 * Math.max(1, Math.abs(m))) break; }
  return 0.5 * (lo + hi);
}
/** Mean-field pairing temperature T* and its mu: Thouless criterion plus the free-fermion number equation. */
export function meanFieldTc(inv: number): { T: number; mu: number } {
  let lo = Math.log(1e-5), hi = Math.log(200);
  for (let i = 0; i < 70; i++) {
    const m = 0.5 * (lo + hi), T = Math.exp(m), mu = thoulessMu(T, inv);
    if (freeDensity(mu, T) > 1) hi = m; else lo = m; // too many particles: T is above T*
    if (hi - lo < 1e-10) break;
  }
  const T = Math.exp(0.5 * (lo + hi));
  return { T, mu: thoulessMu(T, inv) };
}

// ---------- Nozieres-Schmitt-Rink ----------
/** Angle-averaged Pauli factor 1 - f(xi_+) - f(xi_-) for momenta k +- q/2. */
function pauli(k: number, q: number, mu: number, T: number): number {
  const a = k * k + 0.25 * q * q - mu, b = k * q, B = 1 / (2 * T);
  if (b * B < 1e-6) return Math.tanh(a * B);
  return (lncosh((a + b) * B) - lncosh((a - b) * B)) / (2 * b * B);
}
/** Gauss-Legendre nodes and weights on [-1, 1] (Newton on P_n). */
function gaussLegendre(n: number): [number[], number[]] {
  const x: number[] = [], w: number[] = [];
  for (let i = 1; i <= n; i++) {
    let z = Math.cos((Math.PI * (i - 0.25)) / (n + 0.5)), dp = 0;
    for (let it = 0; it < 100; it++) {
      let p1 = 1, p2 = 0; for (let j = 1; j <= n; j++) { const p3 = p2; p2 = p1; p1 = ((2 * j - 1) * z * p2 - (j - 1) * p3) / j; }
      dp = (n * (z * p1 - p2)) / (z * z - 1); const dz = p1 / dp; z -= dz; if (Math.abs(dz) < 1e-15) break;
    }
    x.push(z); w.push(2 / ((1 - z * z) * dp * dp));
  }
  return [x, w];
}
const GL: Record<number, [number[], number[]]> = {};
const gl = (n: number) => (GL[n] ??= gaussLegendre(n));
/** Map Gauss-Legendre to [a, b]. */
function glOn(n: number, a: number, b: number): [number[], number[]] { const [x, w] = gl(n), h = 0.5 * (b - a), c = 0.5 * (a + b); return [x.map((t) => c + h * t), w.map((v) => v * h)]; }

/** Spectral density of the pair channel for one q: rho(E) = k X(k)/4 on a grid of E = 2 k^2 + q^2/2 - 2 mu,
 *  so that 8 pi Gamma^-1(q, w) = -1/a + (4/pi) [int rho(E)/(w - E) dE + k_max/2 + tail] and Im = -4 rho(w). */
export class PairChannel {
  E: number[] = []; rho: number[] = []; slope: number[] = []; wc: number; kmax: number; inv: number; q: number; mu: number; T: number;
  constructor(q: number, mu: number, T: number, inv: number) {
    this.q = q; this.mu = mu; this.T = T; this.inv = inv; this.wc = 0.5 * q * q - 2 * mu;
    const kc = Math.sqrt(Math.max(mu, 0)) + 0.5 * q, kmax = Math.max(kc + Math.sqrt(60 * T) + 2 * Math.sqrt(T) + 1, 3);
    this.kmax = kmax;
    let k = 0;
    while (k < kmax) {
      this.E.push(this.wc + 2 * k * k); this.rho.push((k * pauli(k, q, mu, T)) / 4);
      const near = Math.abs(k * k + 0.25 * q * q - mu) < 3 * T + k * q + 0.1;
      const hk = Math.min(0.03, Math.max(4e-4, (near ? 0.15 : 0.5) * T / (2 * k + q + 0.05)));
      k += k < 0.05 ? Math.min(hk, 0.005) : hk;
    }
    this.E.push(this.wc + 2 * kmax * kmax); this.rho.push((kmax * pauli(kmax, q, mu, T)) / 4);
    for (let j = 0; j + 1 < this.E.length; j++) this.slope.push((this.rho[j + 1] - this.rho[j]) / (this.E[j + 1] - this.E[j]));
  }
  rhoAt(w: number): number {
    const E = this.E; if (w <= E[0] || w >= E[E.length - 1]) return w <= E[0] ? 0 : (Math.sqrt((w - this.wc) / 2)) / 4;
    let lo = 0, hi = E.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (E[m] <= w) lo = m; else hi = m; }
    return this.rho[lo] + this.slope[lo] * (w - E[lo]);
  }
  /** 8 pi Gamma^-1(q, w + i0): [Re, Im]. */
  at(w: number): [number, number] {
    const E = this.E, R = this.rho, S = this.slope; let h = 0;
    for (let j = 0; j + 1 < E.length; j++) {
      const ra = R[j] + S[j] * (w - E[j]), da = w - E[j], db = w - E[j + 1];
      if (da === 0 || db === 0) { h += -S[j] * (E[j + 1] - E[j]); continue; }
      h += ra * Math.log(Math.abs(da / db)) - S[j] * (E[j + 1] - E[j]);
    }
    // k > k_max with X = 1: int [k^2/(s - 2k^2) + 1/2] dk, s = w - wc
    const s = w - this.wc, km = this.kmax; let tail = 0;
    if (s > 0) { const b = Math.sqrt(s / 2); tail = (s / (8 * b)) * Math.log((km - b) / (km + b)); }
    else if (s < 0) { const b = Math.sqrt(-s / 2); tail = (-s / (4 * b)) * (Math.PI / 2 - Math.atan(km / b)); }
    const re = -this.inv + (4 / Math.PI) * (h + km / 2 + tail);
    return [re, -4 * this.rhoAt(w)];
  }
}
/** 8 pi times the inverse pair propagator at real frequency w + i0: [Re, Im]. */
export const invPair = (q: number, w: number, mu: number, T: number, inv: number) => new PairChannel(q, mu, T, inv).at(w);
const nB = (w: number, T: number) => 1 / Math.expm1(w / T);
/** Fluctuation grand potential Omega_fl / V = -(1/pi) int q^2 dq/(2 pi^2) int dw n_B(w) delta(q, w), delta = -arg Gamma^-1(w + i0). */
export function omegaFl(mu: number, T: number, inv: number, nq = 28, nw = 64, contOnly = false): number {
  const qmax = Math.sqrt(Math.max(4 * 40 * T, 2 * (40 * T + 2 * mu))) + 0.2;
  const perQ = (q: number) => {
    const P = new PairChannel(q, mu, T, inv), wc = P.wc, top = Math.max(wc, 0) + 40 * T;
    const delta = (w: number) => { const [re, im] = P.at(w); return -Math.atan2(im, re); };
    let tot = 0;
    if (wc > 0) {
      const gc = P.at(wc)[0];
      if (gc < 0) {
        let lo = 0, hi = wc;
        if (P.at(0)[0] > 0) for (let i = 0; i < 50; i++) { const m = 0.5 * (lo + hi); if (P.at(m)[0] > 0) lo = m; else hi = m; }
        const wb = Math.max(0.5 * (lo + hi), 1e-12 * T);
        if (!contOnly) tot += -T * Math.log(-Math.expm1(-wc / T) / -Math.expm1(-wb / T));
      }
      // continuum: w = wc + (top - wc) t^2
      const [ts, ws] = glOn(nw, 0, 1); let s = 0;
      ts.forEach((t, i) => { const w = wc + (top - wc) * t * t; s += ws[i] * 2 * (top - wc) * t * nB(w, T) * delta(w); });
      tot += (-1 / Math.PI) * s;
    } else {
      // log-graded on both sides of w = 0
      let s = 0; const lo = Math.log(1e-7 * T);
      for (const [sign, end] of [[1, top], [-1, -wc]] as [number, number][]) {
        if (end <= 1e-7 * T) continue;
        const [us, ws] = glOn(nw, lo, Math.log(end));
        us.forEach((u, i) => { const w = sign * Math.exp(u); s += ws[i] * Math.exp(u) * nB(w, T) * delta(w); });
      }
      tot += (-1 / Math.PI) * s;
    }
    return (q * q * tot) / (2 * Math.PI * Math.PI);
  };
  const qs = 2 * Math.sqrt(Math.max(mu, 0));
  const segs: [number, number][] = qs > 0.05 && qs < qmax - 0.05 ? [[0, qs], [qs, qmax]] : [[0, qmax]];
  let s = 0; for (const [a, b] of segs) { const [xs, ws] = glOn(nq, a, b); xs.forEach((x, i) => { s += ws[i] * perQ(x); }); }
  return s;
}
/** Bound-pair part of -dOmega_fl/dmu, worked out at mu itself: Omega_b = -T sum_q ln[(1 - e^-w_c/T)/(1 - e^-w_b/T)],
 *  with dw_b/dmu = -(dG/dmu)/(dG/dw) from the pole condition Re G(q, w_b) = 0 and dw_c/dmu = -2. Times 3 pi^2. */
export function boundDensity(mu: number, T: number, inv: number, nq = 28): number {
  const qmax = Math.sqrt(Math.max(4 * 40 * T, 2 * (40 * T + 2 * mu))) + 0.2, e = 1e-5 * Math.max(1, Math.abs(mu));
  const perQ = (q: number) => {
    const P = new PairChannel(q, mu, T, inv), wc = P.wc;
    if (!(wc > 0) || P.at(wc)[0] >= 0) return 0;
    let lo = 0, hi = wc; if (P.at(0)[0] > 0) for (let i = 0; i < 55; i++) { const m = 0.5 * (lo + hi); if (P.at(m)[0] > 0) lo = m; else hi = m; }
    const wb = Math.max(0.5 * (lo + hi), 1e-14), dw = 1e-5 * Math.max(wb, T);
    const gw = (P.at(wb + dw)[0] - P.at(Math.max(0, wb - dw))[0]) / (wb + dw - Math.max(0, wb - dw));
    const gm = (new PairChannel(q, mu + e, T, inv).at(wb)[0] - new PairChannel(q, mu - e, T, inv).at(wb)[0]) / (2 * e);
    const wbp = -gm / gw; // dw_b/dmu
    const dOmega = -(nB(wc, T) * -2 - nB(wb, T) * wbp);
    return (q * q * -dOmega) / (2 * Math.PI * Math.PI);
  };
  let s = 0; const [xs, ws] = glOn(nq, 0, qmax); xs.forEach((x, i) => { s += ws[i] * perQ(x); });
  return s * 3 * Math.PI * Math.PI;
}
/** Fluctuation density -dOmega_fl/dmu, times 3 pi^2: bound pairs exactly at mu, the scattering continuum by a one-sided
 *  difference from the stable side of the Thouless point (extrapolated to mu). */
export function flDensity(mu: number, T: number, inv: number, h = 4e-4 * Math.max(T, 0.02)): number {
  const o1 = omegaFl(mu - h, T, inv, 28, 64, true), o2 = omegaFl(mu - 2 * h, T, inv, 28, 64, true), o3 = omegaFl(mu - 3 * h, T, inv, 28, 64, true);
  const d1 = (o1 - o2) / h, d2 = (o2 - o3) / h; // at mu-1.5h and mu-2.5h
  const der = d1 + 1.5 * (d1 - d2);
  return -der * 3 * Math.PI * Math.PI + boundDensity(mu, T, inv);
}
/** NSR T_c: Thouless criterion with the number equation n = n_free + n_fluct. Calls back with progress. */
export function nsrTc(inv: number, guess?: number): { T: number; mu: number; nFree: number } {
  const mf = meanFieldTc(inv);
  const F = (T: number) => { const mu = thoulessMu(T, inv, true); const nf = freeDensity(mu, T); return { r: nf + flDensity(mu, T, inv) - 1, mu, nf }; };
  // T_c lies below T*; the total density rises with T, so F < 0 below T_c
  let hi = Math.log(mf.T), lo = Math.log(Math.max(1e-4, Math.min(guess ?? mf.T * 0.5, mf.T * 0.95)));
  let tries = 0; while (F(Math.exp(lo)).r > 0 && tries++ < 8) { hi = lo; lo -= 0.5; }
  for (let i = 0; i < 24; i++) { const m = 0.5 * (lo + hi), r = F(Math.exp(m)).r; if (r > 0) hi = m; else lo = m; if (hi - lo < 1e-4) break; }
  const T = Math.exp(0.5 * (lo + hi)), o = F(T);
  return { T, mu: o.mu, nFree: o.nf };
}
/** Ideal Bose gas of dimers (mass 2m, density n/2): T_BEC / T_F = 2 pi / (6 pi^2 zeta(3/2))^(2/3) = 0.2180. */
export const T_BEC = (2 * Math.PI) / Math.pow(6 * Math.PI * Math.PI * 2.612375348685488, 2 / 3);

// ---------- Feshbach resonances ----------
export type Resonance = { id: string; name: string; B0: number; Delta: number; abg: number; alpha: number; note: string };
/** a(B) = a_bg [1 + Delta/(B - B0)] [1 + alpha (B - B0)], in Bohr radii. */
export const RESONANCES: Resonance[] = [
  { id: 'li6', name: 'Li-6, states |1> + |2>, broad resonance near 834 G', B0: 834.149, Delta: 300, abg: -1405, alpha: 0.0004, note: 'Bartenstein et al. 2005, PRL 94, 103201: a_bg = -1405 a0, B0 = 834.149 G, Delta = 300 G, alpha = 0.0004 /G.' },
  { id: 'k40', name: 'K-40, |9/2,-9/2> + |9/2,-7/2> near 202 G', B0: 202.1, Delta: -7.8, abg: 174, alpha: 0, note: 'B0 = 202.1 G (Regal, Greiner and Jin 2004), width 7.8 G (Greiner, Regal and Jin 2003), a_bg = 174 a0 (Loftus et al. 2002), as collected by Szymanska et al. 2005 (cond-mat/0501728).' },
];
export const scatteringLength = (r: Resonance, B: number) => r.abg * (1 + r.Delta / (B - r.B0)) * (1 + r.alpha * (B - r.B0));
export const BOHR = 5.29177210903e-11;
export const HBAR = 1.054571817e-34, KB = 1.380649e-23, AMU = 1.66053906660e-27;
export const MASS: Record<string, number> = { li6: 6.0151228874 * AMU, k40: 39.963998166 * AMU };
/** Fermi wavevector (1/m), energy (J) and temperature (K) for total density n (1/m^3) of a two-component gas. */
export function fermiScales(n: number, m: number) { const kF = Math.cbrt(3 * Math.PI * Math.PI * n), EF = (HBAR * HBAR * kF * kF) / (2 * m); return { kF, EF, TF: EF / KB }; }
/** Field B where 1/(k_F a) takes a given value (bisection on the side of the pole that has the same sign of a). */
export function fieldFor(r: Resonance, kF: number, target: number, lo: number, hi: number): number | null {
  const g = (B: number) => 1 / (kF * scatteringLength(r, B) * BOHR) - target;
  let a = lo, b = hi, fa = g(a), fb = g(b); if (!(fa * fb < 0)) return null;
  for (let i = 0; i < 100; i++) { const m = 0.5 * (a + b), fm = g(m); if (fa * fm <= 0) { b = m; fb = fm; } else { a = m; fa = fm; } } void fb;
  return 0.5 * (a + b);
}

/** Curve of mean-field quantities against 1/(k_F a), sampled densely in x0. */
export function curve(lo: number, hi: number, n = 160): MF[] {
  const a = meanField(hi), b = meanField(lo), s0 = Math.asinh(a.x0), s1 = Math.asinh(b.x0), out: MF[] = [];
  for (let i = 0; i <= n; i++) out.push(fromX0(Math.sinh(s0 + ((s1 - s0) * i) / n)));
  return out.reverse();
}
