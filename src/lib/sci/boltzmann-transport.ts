// Boltzmann transport in the relaxation-time approximation (the everyday job of BoltzTraP-style codes), plain TypeScript.
// Transport integrals K_n = integral of Sigma(E) tau(E) (E - mu)^n (-df/dE) dE, with the transport distribution
// Sigma(E) = (1/V) sum_k v_x^2 delta(E - E_k). Conductivity sigma = e^2 K0, Seebeck S = -K1/(e T K0),
// electronic thermal conductivity kappa_e = (K2 - K1^2/K0)/T, Hall coefficient from the band-curvature integral.
// Bands: parabolic (3D or 2D, electrons and holes with a gap) and nearest-neighbour tight binding (chain, square, cubic).
// The scattering time is tau(eps) = tau0 (eps / kB 300 K)^r with eps measured from the band edge. SI units inside.
export const KB = 1.380649e-23, QE = 1.602176634e-19, H = 6.62607015e-34, HBAR = H / (2 * Math.PI), ME = 9.1093837015e-31;
const PI = Math.PI;

export interface Parabolic { kind: 'parabolic'; dim: 2 | 3; m: number; gv: number; c: number; tau0: number; r: number; edge: number; dir: 1 | -1; name: string }
export interface TightBinding { kind: 'tb'; dim: 1 | 2 | 3; t: number; a: number; c: number; tau0: number; r: number }
export type Band = Parabolic | TightBinding;

const fermiMinusDeriv = (x: number) => { // -df/dE * kT, x = (E - mu)/kT
  const ax = Math.abs(x); if (ax > 700) return 0; const e = Math.exp(-ax); return e / ((1 + e) * (1 + e));
};
const fermi = (x: number) => (x > 0 ? Math.exp(-x) / (1 + Math.exp(-x)) : 1 / (1 + Math.exp(x)));
const tauOf = (b: Band, eps: number, T: number) => b.tau0 * Math.pow(Math.max(eps, 1e-300) / (KB * 300), b.r);

export interface Integrals { K0: number; K1: number; K2: number; H0: number; n: number; mott: number }
export interface Point {
  mu: number; T: number; n: number; p: number; sigma: number; S: number; kappaE: number; L: number; RH: number; PF: number;
  mottS: number; mobility: number;
}

// Parabolic-band coefficients: g(eps) = Cg eps^pw, Sigma(eps) = Cs eps^(pw+1), SigmaH = +- Cs/m eps^(pw+1)
function pcoef(b: Parabolic) {
  const m = b.m * ME;
  if (b.dim === 3) { const Cg = (b.gv / (2 * PI * PI)) * Math.pow(2 * m / (HBAR * HBAR), 1.5); return { Cg, pw: 0.5, Cs: (2 / (3 * m)) * Cg, m }; }
  const Cg = b.gv * m / (PI * HBAR * HBAR * b.c); return { Cg, pw: 0, Cs: Cg / m, m };
}

/** Simpson integral of f(eps) over [lo, hi]; with substitution eps = u^2 when lo = 0 (removes the edge singularity). */
function simpson(f: (x: number) => number, lo: number, hi: number, n = 4000) {
  const h = (hi - lo) / n; let s = f(lo) + f(hi);
  for (let i = 1; i < n; i++) s += f(lo + i * h) * (i % 2 ? 4 : 2);
  return s * h / 3;
}
function integrate(f: (eps: number) => number, lo: number, hi: number) {
  if (!(hi > lo)) return 0;
  if (lo > 0) return simpson(f, lo, hi);
  return simpson((u) => 2 * u * f(u * u), 0, Math.sqrt(hi));
}

function parabolicIntegrals(b: Parabolic, mu: number, T: number): Integrals & { dens: number } {
  const { Cg, pw, Cs, m } = pcoef(b), kT = KB * T;
  // energy of the state: E = edge + dir*eps (eV in, joules inside)
  const edge = b.edge * QE, x0 = b.dir === 1 ? mu - edge : edge - mu; // eps at which E = mu
  const lo = Math.max(0, x0 - 40 * kT), hi = Math.max(x0 + 40 * kT, 0);
  const occ = (eps: number) => { const E = edge + b.dir * eps; return b.dir === 1 ? fermi((E - mu) / kT) : 1 - fermi((E - mu) / kT); };
  const win = (k: number, tau2 = false) => integrate((eps) => {
    const E = edge + b.dir * eps, x = (E - mu) / kT, w = fermiMinusDeriv(x) / kT, t = tauOf(b, eps, T);
    return Cs * Math.pow(eps, pw + 1) * (tau2 ? t * t / m * b.dir : t) * w * Math.pow(E - mu, k);
  }, lo, hi);
  const K0 = win(0), K1 = win(1), K2 = win(2), H0 = win(0, true);
  const dens = (lo > 0 ? Cg * Math.pow(lo, pw + 1) / (pw + 1) : 0) + integrate((eps) => Cg * Math.pow(eps, pw) * occ(eps), lo, hi);
  // Mott: d ln sigma(E)/dE = (pw + 1 + r)/eps / dir
  const mott = x0 > 0 ? (pw + 1 + b.r) / x0 * b.dir : 0;
  return { K0, K1, K2, H0, n: dens, mott, dens };
}

/** FFT-based tight-binding transport distribution on an energy grid. */
export interface TBGrid { E: Float64Array; dE: number; dos: Float64Array; sig: Float64Array; sigH: Float64Array; bottom: number; Vc: number }
function fft(re: Float64Array, im: Float64Array, inv: boolean) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) { let bit = n >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = 2 * PI / len * (inv ? 1 : -1), wr = Math.cos(ang), wi = Math.sin(ang);
    for (let i = 0; i < n; i += len) { let cr = 1, ci = 0; for (let j = 0; j < len / 2; j++) {
      const ur = re[i + j], ui = im[i + j], vr = re[i + j + len / 2] * cr - im[i + j + len / 2] * ci, vi = re[i + j + len / 2] * ci + im[i + j + len / 2] * cr;
      re[i + j] = ur + vr; im[i + j] = ui + vi; re[i + j + len / 2] = ur - vr; im[i + j + len / 2] = ui - vi;
      const nr = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = nr; } }
  }
  if (inv) for (let i = 0; i < n; i++) { re[i] /= n; im[i] /= n; }
}
function convolveAll(arrs: Float64Array[], outLen: number): Float64Array {
  let size = 1; while (size < outLen) size <<= 1;
  const R = new Float64Array(size).fill(0), I = new Float64Array(size).fill(0); R[0] = 1;
  fft(R, I, false);
  for (const a of arrs) { const r = new Float64Array(size), im = new Float64Array(size); r.set(a); fft(r, im, false); for (let i = 0; i < size; i++) { const x = R[i] * r[i] - I[i] * im[i], y = R[i] * im[i] + I[i] * r[i]; R[i] = x; I[i] = y; } }
  fft(R, I, true); return R.slice(0, outLen);
}
const gridCache = new Map<string, TBGrid>();
export function tbGrid(b: TightBinding, M = 8192): TBGrid {
  const key = `${b.dim}|${b.t}|${b.a}|${b.c}|${M}`; const hit = gridCache.get(key); if (hit) return hit;
  const t = b.t * QE, a = b.a * 1e-10, dE = 4 * t / M;
  // per-bin 1D masses of dk/pi, sin^2, cos over the band eps1 = -2 t cos(k a)
  const A0 = new Float64Array(M), Av = new Float64Array(M), Ah = new Float64Array(M);
  const kOf = (e: number) => Math.acos(Math.max(-1, Math.min(1, -e / (2 * t)))); // k a in [0, pi]
  for (let i = 0; i < M; i++) {
    const k1 = kOf(-2 * t + i * dE), k2 = kOf(-2 * t + (i + 1) * dE);
    A0[i] = (k2 - k1) / PI; Av[i] = ((k2 / 2 - Math.sin(2 * k2) / 4) - (k1 / 2 - Math.sin(2 * k1) / 4)) / PI; Ah[i] = (Math.sin(k2) - Math.sin(k1)) / PI;
  }
  const d = b.dim, len = d * M, Vc = Math.pow(a, d) * Math.pow(b.c * 1e-10, 3 - d);
  const parts = (list: Float64Array[]) => convolveAll(list, len);
  const dos = parts(Array(d).fill(A0));
  const sig = parts([Av, ...Array(d - 1).fill(A0)]);
  const sigH = d >= 2 ? parts([Av, Ah, ...Array(d - 2).fill(A0)]) : new Float64Array(len);
  const fv = 4 * t * t * a * a / (HBAR * HBAR), fh = fv * 2 * t * a * a / (HBAR * HBAR), spin = 2 / Vc;
  const E = new Float64Array(len);
  for (let j = 0; j < len; j++) { E[j] = -2 * d * t + (j + d / 2) * dE; dos[j] *= spin; sig[j] *= spin * fv; sigH[j] *= spin * fh; }
  const g = { E, dE, dos, sig, sigH, bottom: -2 * d * t, Vc };
  if (gridCache.size > 8) gridCache.clear();
  gridCache.set(key, g); return g;
}
function tbIntegrals(b: TightBinding, mu: number, T: number): Integrals & { dens: number } {
  const g = tbGrid(b), kT = KB * T; let K0 = 0, K1 = 0, K2 = 0, H0 = 0, dens = 0;
  const lnSig: number[] = [];
  for (let j = 0; j < g.E.length; j++) {
    const E = g.E[j], x = (E - mu) / kT; dens += g.dos[j] * fermi(x);
    const w = fermiMinusDeriv(x) / kT; if (w === 0) continue;
    const t = tauOf(b, E - g.bottom, T), s = g.sig[j] * t * w, d = E - mu;
    K0 += s; K1 += s * d; K2 += s * d * d; H0 += g.sigH[j] * t * t * w;
  }
  // Mott: logarithmic derivative of Sigma tau smoothed over +- kT
  const sm = (Ec: number) => { let s = 0, w = 0; const hw = Math.max(kT, 3 * g.dE); for (let j = 0; j < g.E.length; j++) { const dd = Math.abs(g.E[j] - Ec); if (dd < hw) { s += g.sig[j] * tauOf(b, g.E[j] - g.bottom, T); w++; } } return w ? s / w : 0; };
  const dl = Math.max(kT, 4 * g.dE), s1 = sm(mu + dl), s0 = sm(mu - dl), sm0 = sm(mu);
  const mott = sm0 > 0 ? (s1 - s0) / (2 * dl * sm0) : 0;
  return { K0, K1, K2, H0, n: dens, mott, dens };
}

export interface Material {
  type: 'semi' | 'metal' | 'tb';
  bands: Band[];
  /** conduction/valence only for 'semi': gap in eV. */
  kappaL: number;
}
const bandIntegrals = (b: Band, mu: number, T: number) => (b.kind === 'parabolic' ? parabolicIntegrals(b, mu, T) : tbIntegrals(b, mu, T));

/** Electron and hole densities (per m^3) at a Fermi level (J) and temperature (K): electrons fill conduction/tight-binding bands, holes empty valence bands. */
export function densities(mat: Material, mu: number, T: number): { n: number; p: number } {
  let n = 0, p = 0; const kT = KB * T;
  for (const b of mat.bands) {
    let d = 0;
    if (b.kind === 'parabolic') {
      const { Cg, pw } = pcoef(b), edge = b.edge * QE, x0 = b.dir === 1 ? mu - edge : edge - mu;
      const lo = Math.max(0, x0 - 40 * kT), hi = Math.max(x0 + 40 * kT, 0);
      d = (lo > 0 ? Cg * Math.pow(lo, pw + 1) / (pw + 1) : 0) + integrate((eps) => { const E = edge + b.dir * eps, f = fermi((E - mu) / kT); return Cg * Math.pow(eps, pw) * (b.dir === 1 ? f : 1 - f); }, lo, hi, 1500);
      if (b.dir === -1) p += d; else n += d;
    } else { const g = tbGrid(b); for (let j = 0; j < g.E.length; j++) d += g.dos[j] * g.dE * 0 + g.dos[j] * fermi((g.E[j] - mu) / kT); n += d; }
  }
  return { n, p };
}

/** Evaluate all transport coefficients at a Fermi level mu (J) and temperature T (K). */
export function evaluate(mat: Material, mu: number, T: number): Point {
  let K0 = 0, K1 = 0, K2 = 0, H0 = 0, mottNum = 0;
  for (const b of mat.bands) { const r = bandIntegrals(b, mu, T); K0 += r.K0; K1 += r.K1; K2 += r.K2; H0 += r.H0; mottNum += r.mott * r.K0; }
  const { n, p } = densities(mat, mu, T);
  const sigma = QE * QE * K0;
  const S = K0 > 0 ? -K1 / (QE * T * K0) : 0;
  const kappaE = K0 > 0 ? (K2 - K1 * K1 / K0) / T : 0;
  const RH = K0 > 0 && H0 !== 0 ? -H0 / (QE * K0 * K0) : 0;
  const mottS = K0 > 0 ? -(PI * PI / 3) * (KB * KB * T / QE) * (mottNum / K0) : 0;
  return { mu, T, n, p, sigma, S, kappaE, L: sigma > 0 ? kappaE / (sigma * T) : 0, RH, PF: S * S * sigma, mottS };
}

/** Fermi level (J) giving the net electron density target = n - p (per m^3) at temperature T; bisection (the net density rises with mu). */
export function solveMu(mat: Material, T: number, target: number): number {
  let lo: number, hi: number;
  const par = mat.bands.filter((b): b is Parabolic => b.kind === 'parabolic');
  if (par.length) { const es = par.map((b) => b.edge); lo = (Math.min(...es) - 1.5) * QE; hi = (Math.max(...es) + 40) * QE; }
  else { const b = mat.bands[0] as TightBinding, t = b.t * QE, d = b.dim; lo = (-2 * d * t) - 4 * t; hi = 2 * d * t + 4 * t; }
  const f = (mu: number) => { const { n, p } = densities(mat, mu, T); return n - p - target; };
  for (let i = 0; i < 90; i++) { const mid = (lo + hi) / 2; if (f(mid) < 0) lo = mid; else hi = mid; }
  return (lo + hi) / 2;
}

/** Bloch-Gruneisen phonon resistivity, normalised so that rhoTheta is the phonon part at T = Theta, plus Matthiessen's rule: rho = rho0 + rho_ph. */
export function blochGruneisen(T: number, theta: number, n: number, rhoTheta: number): number {
  const G = (u: number) => { // integral from 0 to u of x^n / ((e^x - 1)(1 - e^-x)) dx, Simpson
    if (!(u > 0)) return 0; const N = 2000, h = u / N, f = (x: number) => x < 1e-8 ? Math.pow(x, n - 2) : Math.pow(x, n) / ((Math.exp(x) - 1) * (1 - Math.exp(-x)));
    let s = f(1e-12) + f(u); for (let i = 1; i < N; i++) s += f(i * h) * (i % 2 ? 4 : 2); return s * h / 3;
  };
  const shape = (t: number) => Math.pow(t / theta, n) * G(theta / t);
  return rhoTheta * shape(T) / shape(theta);
}
/** Sommerfeld value of the Lorenz number, (pi^2/3)(kB/e)^2, in W Ohm / K^2. */
export const L0 = (PI * PI / 3) * (KB / QE) ** 2;
