// DMFT solver: single-site dynamical mean-field theory of the half-filled Hubbard model on the Bethe lattice
// (semicircular density of states, half bandwidth D = 1, hopping t = D/2). Plain TypeScript, no DOM.
// Solvers: iterated perturbation theory (IPT, second order in U) on Matsubara frequencies at temperature T = 1/beta,
// IPT on real frequencies at T = 0, and exact diagonalisation of an Anderson model with a few bath sites
// (Caffarel and Krauth 1994) on Matsubara frequencies. Energies in units of D. Particle-hole symmetry is used
// throughout: G, G0 and Sigma (without the Hartree term U/2) are purely imaginary on the Matsubara axis.
import { fft } from './dsp.ts';
import { symEig } from './spin-chains.ts';

export const D = 1;
export const T_HOP = D / 2;
/** Brinkman-Rice critical U of the Gutzwiller approximation for the semicircle: 8 |kinetic energy| = 32 D / (3 pi). */
export const U_BR = 32 / (3 * Math.PI);
export const zGutzwiller = (U: number) => Math.max(0, 1 - (U / U_BR) ** 2);
export const doccGutzwiller = (U: number) => Math.max(0, 0.25 * (1 - U / U_BR));
/** Semicircular density of states. */
export const dos = (e: number) => (Math.abs(e) < D ? (2 / (Math.PI * D * D)) * Math.sqrt(D * D - e * e) : 0);

// ---------------------------------------------------------------- Matsubara IPT
export type Mats = { beta: number; n: number; w: Float64Array; g: Float64Array; s: Float64Array; a: Float64Array };
/** Imaginary part g of the Bethe-lattice local G(i w) for self-energy i s: G = 2 / (zeta + sqrt(zeta^2 - D^2)) with zeta = i(w - s). */
export const betheIm = (y: number) => -2 / (y + Math.sqrt(y * y + D * D));
export const matsFreq = (beta: number, n: number) => Float64Array.from({ length: n }, (_, k) => ((2 * k + 1) * Math.PI) / beta);
/** Default number of Matsubara frequencies: enough that w_max is well above the band and U. */
export const matsCount = (beta: number, U = 4) => { let n = 512; while ((2 * n * Math.PI) / beta < Math.max(60, 12 * U) && n < 16384) n *= 2; return n; };

/** Weiss field G0(tau) on tau_k = k beta / L, k = 0..L-1 (L = 2n), from its imaginary part a_n. */
export function tauFromMats(a: Float64Array, w: Float64Array, beta: number): Float64Array {
  const n = a.length, L = 2 * n, re = new Float64Array(L), im = new Float64Array(L);
  for (let k = 0; k < n; k++) re[k] = a[k] + 1 / w[k];
  fft(re, im);
  const out = new Float64Array(L);
  for (let k = 0; k < L; k++) { const c = Math.cos((Math.PI * k) / L), s = Math.sin((Math.PI * k) / L); out[k] = -0.5 + (2 / beta) * (re[k] * s - im[k] * c); }
  // tau = 0+: -1/2 + (2/beta) * sum (a + 1/w) sin(0) = -1/2
  out[0] = -0.5;
  return out;
}
/** Imaginary part of F(i w_n) = int_0^beta e^{i w tau} F(tau) dtau for F symmetric about beta/2. */
export function matsFromTau(f: Float64Array, beta: number, n: number): Float64Array {
  const L = f.length, dt = beta / L, re = new Float64Array(L), im = new Float64Array(L);
  for (let k = 1; k < L; k++) { const c = Math.cos((Math.PI * k) / L), s = Math.sin((Math.PI * k) / L); re[k] = f[k] * c; im[k] = -f[k] * s; }
  fft(re, im); // sum conj(c_k) e^{-2 pi i nk/L}; conj gives sum c_k e^{+2 pi i n k / L}
  const out = new Float64Array(n);
  // exact for piecewise-linear F(tau) (Filon-type attenuation factor W and end corrections), F(0) = F(beta)
  for (let k = 0; k < n; k++) {
    const th = ((2 * k + 1) * Math.PI * dt) / beta;
    const W = th < 1e-3 ? 1 - (th * th) / 12 : (2 * (1 - Math.cos(th))) / (th * th);
    const E = th < 1e-3 ? th / 6 - th ** 3 / 120 : 1 / th - Math.sin(th) / (th * th);
    out[k] = dt * (W * -im[k] + 2 * f[0] * E);
  }
  return out;
}
/** IPT self-energy Sigma(i w) = i s from the Weiss field i a: Sigma(tau) = U^2 G0(tau)^3. */
export function iptSigma(a: Float64Array, w: Float64Array, beta: number, U: number): Float64Array {
  const g0 = tauFromMats(a, w, beta), L = g0.length, f = new Float64Array(L);
  for (let k = 0; k < L; k++) f[k] = U * U * g0[k] ** 3;
  return matsFromTau(f, beta, a.length);
}
export type MatsOpts = { U: number; beta: number; n?: number; mix?: number; tol?: number; maxIter?: number; seed?: 'metal' | 'insulator'; start?: Float64Array };
export type MatsResult = Mats & { U: number; iterations: number; converged: boolean; Z: number; docc: number; ekin: number };
function seedA(w: Float64Array, U: number, seed: 'metal' | 'insulator'): Float64Array {
  const a = new Float64Array(w.length);
  for (let k = 0; k < w.length; k++) {
    const s = seed === 'insulator' ? -(U * U) / (4 * w[k]) : 0;
    const g = betheIm(w[k] - s); a[k] = -1 / (w[k] - T_HOP * T_HOP * g);
  }
  return a;
}
/** Self-consistent IPT on the Matsubara axis. */
export function solveMats(o: MatsOpts): MatsResult {
  const beta = o.beta, n = o.n ?? matsCount(beta, o.U), w = matsFreq(beta, n), U = o.U, mix = o.mix ?? 0.6, tol = o.tol ?? 1e-8, maxIter = o.maxIter ?? 1000;
  let a = o.start && o.start.length === n ? Float64Array.from(o.start) : seedA(w, U, o.seed ?? 'metal');
  let s: Float64Array = new Float64Array(n), it = 0, conv = false; const g = new Float64Array(n);
  for (it = 1; it <= maxIter; it++) {
    s = iptSigma(a, w, beta, U);
    let diff = 0; const an = new Float64Array(n);
    for (let k = 0; k < n; k++) { g[k] = betheIm(w[k] - s[k]); an[k] = -1 / (w[k] - T_HOP * T_HOP * g[k]); diff = Math.max(diff, Math.abs(an[k] - a[k])); a[k] = mix * an[k] + (1 - mix) * a[k]; }
    if (diff < tol) { conv = true; break; }
  }
  s = iptSigma(a, w, beta, U);
  for (let k = 0; k < n; k++) g[k] = betheIm(w[k] - s[k]);
  return { U, beta, n, w, g, s, a, iterations: Math.min(it, maxIter), converged: conv, Z: zMats(w, s), docc: doccMats(w, g, s, beta, U), ekin: ekinMats(w, g, beta) };
}
/** Quasiparticle weight from the first Matsubara frequency: Z = 1 / (1 - Im Sigma(i w0) / w0). */
export const zMats = (w: Float64Array, s: Float64Array) => 1 / (1 - s[0] / w[0]);
/** Double occupancy from the Galitskii-Migdal formula, d = 1/4 + (T/U) sum_n Sigma G (with the 1/w^2 tail added). */
/** psi'(n + 1/2) = sum_{k>=n} 1/(k + 1/2)^2, asymptotic series (n >= 8). */
export const trigammaHalf = (n: number) => { const x = n + 0.5; return 1 / x + 1 / (2 * x * x) + 1 / (6 * x ** 3) - 1 / (30 * x ** 5); };
export function doccMats(w: Float64Array, g: Float64Array, s: Float64Array, beta: number, U: number): number {
  if (U === 0) return 0.25;
  // sum to a cut-off nc where the transform is accurate, then the tail -(U^2/4)/w^2 summed with the trigamma function
  const nc = Math.max(8, Math.floor(w.length / 4));
  let sum = 0; for (let k = 0; k < nc; k++) sum += -s[k] * g[k];
  sum += -(U * U / 4) * (beta / Math.PI) ** 2 * trigammaHalf(nc) / 4;
  return 0.25 + (2 / (U * beta)) * sum;
}
/** Kinetic energy per site (both spins) on the Bethe lattice: E_kin = 2 T sum_n t^2 G(iw)^2 * 2 (real part). */
export function ekinMats(w: Float64Array, g: Float64Array, beta: number): number {
  const nc = Math.max(8, Math.floor(w.length / 4));
  let sum = 0; for (let k = 0; k < nc; k++) sum += -(T_HOP * T_HOP) * g[k] * g[k];
  sum += -(T_HOP * T_HOP) * (beta / Math.PI) ** 2 * trigammaHalf(nc) / 4;
  return 2 * (2 / beta) * sum;
}
export type SweepPoint = { U: number; Z: number; docc: number; converged: boolean; iterations: number };
/** Z(U) for U rising from a metal seed and U falling from an insulating seed: where they differ, metal and insulator coexist. */
export async function sweepU(beta: number, Us: number[], tick?: (f: number) => Promise<boolean> | boolean, n?: number): Promise<{ up: SweepPoint[]; down: SweepPoint[] }> {
  const up: SweepPoint[] = [], down: SweepPoint[] = [], nn = n ?? matsCount(beta, Math.max(...Us));
  let start: Float64Array | undefined;
  const total = 2 * Us.length; let done = 0;
  for (const U of Us) { const r = solveMats({ U, beta, n: nn, start, seed: 'metal', maxIter: 600 }); start = r.a; up.push({ U, Z: r.Z, docc: r.docc, converged: r.converged, iterations: r.iterations }); done++; if (tick && (await tick(done / total))) return { up, down }; }
  start = undefined;
  for (const U of [...Us].reverse()) { const r = solveMats({ U, beta, n: nn, start, seed: 'insulator', maxIter: 600 }); start = r.a; down.unshift({ U, Z: r.Z, docc: r.docc, converged: r.converged, iterations: r.iterations }); done++; if (tick && (await tick(done / total))) return { up, down }; }
  return { up, down };
}
/** Phase from Z: metal if Z above a small threshold. */
export const isMetal = (Z: number) => Z > 0.02;

// ---------------------------------------------------------------- real-frequency IPT at T = 0
type C = { re: Float64Array; im: Float64Array };
export type RealResult = { U: number; w: Float64Array; A: Float64Array; G: C; S: C; iterations: number; converged: boolean; Z: number; A0: number; docc: number };
function csqrt(x: number, y: number): [number, number] { const r = Math.hypot(x, y); let a = Math.sqrt((r + x) / 2), b = Math.sqrt(Math.max(0, (r - x) / 2)); if (y < 0) b = -b; return [a, b]; }
/** Bethe-lattice G(zeta) = 2 (zeta - sqrt(zeta - D) sqrt(zeta + D)) / D^2 for Im zeta > 0. */
export function betheG(zr: number, zi: number): [number, number] {
  const [ar, ai] = csqrt(zr - D, zi), [br, bi] = csqrt(zr + D, zi);
  const pr = ar * br - ai * bi, pi = ar * bi + ai * br;
  return [(2 / (D * D)) * (zr - pr), (2 / (D * D)) * (zi - pi)];
}
/** Hat-function kernel for the principal value integral sum_i f_i w(i - j) = P int f(x) / (x - x_j) dx. */
const xlog = (x: number) => (x === 0 ? 0 : x * Math.log(Math.abs(x)));
const hatW = (m: number) => xlog(m + 1) - 2 * xlog(m) + xlog(m - 1);
export type RealOpts = { U: number; T?: number; eta?: number; K?: number; W?: number; mix?: number; tol?: number; maxIter?: number; seed?: 'metal' | 'insulator' };
export function realGrid(K: number, W: number) { const dw = W / K, M = 2 * K + 1; return { dw, M, w: Float64Array.from({ length: M }, (_, j) => (j - K) * dw) }; }
/** Self-consistent IPT on the real axis at T = 0 (Zhang, Rozenberg and Kotliar 1993). */
function realLoop(o: RealOpts) {
  const U = o.U, K = o.K ?? 4096, W = o.W ?? Math.max(6, U / 2 + 4), mix = o.mix ?? 0.5, tol = o.tol ?? 1e-6, maxIter = o.maxIter ?? 400;
  const { dw, M, w } = realGrid(K, W), eta = o.eta ?? dw;
  const P2 = 2 ** Math.ceil(Math.log2(3 * M)), Tf = Math.max(o.T ?? 0, 1.5 * dw), H2 = 2 ** Math.ceil(Math.log2(2 * M));
  // kernel FFT for the Hilbert transform (computed once): k(d) = -w(d), d = j - i
  const kr = new Float64Array(H2), ki = new Float64Array(H2);
  for (let d = -(M - 1); d <= M - 1; d++) kr[(d + H2) % H2] = -hatW(d);
  fft(kr, ki);
  const G0 = { re: new Float64Array(M), im: new Float64Array(M) }, G = { re: new Float64Array(M), im: new Float64Array(M) }, S = { re: new Float64Array(M), im: new Float64Array(M) };
  // seed
  for (let j = 0; j < M; j++) {
    let sr = 0, si = 0;
    if (o.seed === 'insulator') { const x = w[j], e2 = 0.05; const den = x * x + e2 * e2; sr = (U * U / 4) * x / den; si = -(U * U / 4) * e2 / den; }
    const [gr, gi] = betheG(w[j] - sr, eta - si);
    const dr = w[j] - T_HOP * T_HOP * gr, di = eta - T_HOP * T_HOP * gi, dd = dr * dr + di * di;
    G0.re[j] = dr / dd; G0.im[j] = -di / dd;
  }
  const pr = new Float64Array(P2), pi = new Float64Array(P2), hr = new Float64Array(H2), hi = new Float64Array(H2);
  const step = () => {
    // A+(w) = A0(w) (1 - f(w)) with a small smoothing temperature (a few grid steps), triple convolution on the whole grid
    pr.fill(0); pi.fill(0);
    for (let j = 0; j < M; j++) pr[j] = (-G0.im[j] / Math.PI) / (1 + Math.exp(-w[j] / Tf));
    fft(pr, pi);
    for (let k = 0; k < P2; k++) { const a = pr[k], b = pi[k], a2 = a * a - b * b, b2 = 2 * a * b; pr[k] = a2 * a - b2 * b; pi[k] = -(a2 * b + b2 * a); }
    fft(pr, pi); // conj -> inverse (real result) up to 1/P2
    for (let j = 0; j < M; j++) S.im[j] = -Math.PI * U * U * ((pr[j + 2 * K] + pr[4 * K - j]) / P2) * dw * dw;
    // Kramers-Kronig: Re S_j = (1/pi) sum_i Im S_i k(j - i)
    hr.fill(0); hi.fill(0);
    for (let j = 0; j < M; j++) hr[j] = S.im[j];
    fft(hr, hi);
    for (let k = 0; k < H2; k++) { const a = hr[k] * kr[k] - hi[k] * ki[k], b = hr[k] * ki[k] + hi[k] * kr[k]; hr[k] = a; hi[k] = -b; }
    fft(hr, hi);
    for (let j = 0; j < M; j++) S.re[j] = hr[j] / H2 / Math.PI;
    let diff = 0;
    for (let j = 0; j < M; j++) {
      const [gr, gi] = betheG(w[j] - S.re[j], eta - S.im[j]); G.re[j] = gr; G.im[j] = gi;
      const dr = w[j] - T_HOP * T_HOP * gr, di = eta - T_HOP * T_HOP * gi, dd = dr * dr + di * di;
      // mix the inverse Weiss field (smooth through the pole of an insulating G0)
      const cr = G0.re[j], ci = G0.im[j], cc = cr * cr + ci * ci, ir = cr / cc, ii = -ci / cc;
      const mr = mix * dr + (1 - mix) * ir, mi = mix * di + (1 - mix) * ii, mm = mr * mr + mi * mi;
      diff = Math.max(diff, Math.abs(dr / dd - cr) + Math.abs(-di / dd - ci));
      G0.re[j] = mr / mm; G0.im[j] = -mi / mm;
    }
    return diff;
  };
  const result = (iterations: number, converged: boolean): RealResult => {
  step();
  const A = Float64Array.from(G.im, (v) => -v / Math.PI);
  const h = 3, dS = (S.re[K + h] - S.re[K - h]) / (2 * h * dw);
  const Z = Math.max(0, 1 / (1 - dS));
  // Galitskii-Migdal at T = 0: U d = U/4 + int_{-inf}^0 (-1/pi) Im[Sigma G] dw
  let gm = 0; for (let j = 0; j <= K; j++) gm += (-1 / Math.PI) * (S.re[j] * G.im[j] + S.im[j] * G.re[j]) * dw * (j === K ? 0.5 : 1);
  return { U, w, A, G, S, iterations, converged, Z: Z > 1 ? 1 : Z, A0: A[K], docc: U > 0 ? 0.25 + gm / U : 0.25 };
  };
  return { step, result, maxIter, tol };
}
export function solveReal(o: RealOpts): RealResult {
  const L = realLoop(o); let it = 1;
  for (; it <= L.maxIter; it++) if (L.step() < L.tol) return L.result(it, true);
  return L.result(L.maxIter, false);
}
/** The same, yielding to the page every few iterations; tick returns true to stop. */
export async function solveRealAsync(o: RealOpts, tick: (it: number) => Promise<boolean> | boolean): Promise<RealResult> {
  const L = realLoop(o);
  for (let it = 1; it <= L.maxIter; it++) { if (L.step() < L.tol) return L.result(it, true); if (it % 8 === 0 && (await tick(it))) return L.result(it, false); }
  return L.result(L.maxIter, false);
}
/** Matsubara G(i w) from a real-axis spectral function: G = int A(e) / (i w - e) de (imaginary part). */
export function matsFromSpectral(w: Float64Array, A: Float64Array, wn: number): number { let s = 0; const dw = w[1] - w[0]; for (let j = 0; j < w.length; j++) s += (-wn * A[j]) / (wn * wn + w[j] * w[j]); return s * dw; }

// ---------------------------------------------------------------- exact diagonalisation (Caffarel-Krauth)
export type Bath = { e: number[]; V: number[] };
/** Particle-hole symmetric bath with nb sites from parameters: pairs (+e, -e) with equal V, plus a level at 0 if nb is odd. */
export function bathFromParams(p: number[], nb: number): Bath {
  const e: number[] = [], V: number[] = [], np = Math.floor(nb / 2);
  for (let k = 0; k < np; k++) { e.push(p[2 * k], -p[2 * k]); V.push(p[2 * k + 1], p[2 * k + 1]); }
  if (nb % 2) { e.push(0); V.push(p[2 * np]); }
  return { e, V };
}
export const nParams = (nb: number) => 2 * Math.floor(nb / 2) + (nb % 2);
/** Imaginary part of the hybridisation Delta(i w) = sum V^2 / (i w - e). */
export function hybIm(b: Bath, wn: number): number { let s = 0; for (let l = 0; l < b.e.length; l++) s += (-b.V[l] * b.V[l] * wn) / (wn * wn + b.e[l] * b.e[l]); return s; }
function popc(x: number) { let c = 0; while (x) { x &= x - 1; c++; } return c; }
export type Pole = { e: number; w: number };
export type EDResult = { poles: Pole[]; docc: number; E0: number; dims: number };
/** Anderson impurity with a bath, H = sum e_l n_l + sum V_l (d+ c_l + h.c.) + U (n_up - 1/2)(n_dn - 1/2), solved by full diagonalisation of every (N_up, N_dn) sector at inverse temperature beta. */
export function solveImpurity(b: Bath, U: number, beta: number): EDResult {
  const ns = b.e.length + 1, nst = 1 << ns;
  const bySpin: number[][] = Array.from({ length: ns + 1 }, () => []);
  for (let m = 0; m < nst; m++) bySpin[popc(m)].push(m);
  const idx = new Int32Array(nst); for (const list of bySpin) list.forEach((m, i) => { idx[m] = i; });
  // one-spin hopping lists for each mask
  const hops = (m: number): [number, number][] => {
    const out: [number, number][] = [];
    for (let l = 1; l < ns; l++) {
      const v = b.V[l - 1];
      if (m & 1 && !(m & (1 << l))) { // c_l+ d : remove 0, add l
        const sgn = popc(m & ((1 << l) - 1) & ~1) % 2 ? -1 : 1; out.push([(m & ~1) | (1 << l), v * sgn]);
      }
      if (!(m & 1) && m & (1 << l)) { // d+ c_l
        const sgn = popc(m & ((1 << l) - 1)) % 2 ? -1 : 1; out.push([(m & ~(1 << l)) | 1, v * sgn]);
      }
    }
    return out;
  };
  const onsite = (m: number) => { let s = 0; for (let l = 1; l < ns; l++) if (m & (1 << l)) s += b.e[l - 1]; return s; };
  type Sec = { nu: number; nd: number; E: Float64Array; V: Float64Array; dim: number };
  const secs: Sec[][] = [];
  let E0 = Infinity;
  for (let nu = 0; nu <= ns; nu++) {
    secs.push([]);
    for (let nd = 0; nd <= ns; nd++) {
      const U_ = bySpin[nu], Dn = bySpin[nd], du = U_.length, dd = Dn.length, dim = du * dd, H = new Float64Array(dim * dim);
      for (let iu = 0; iu < du; iu++) for (let id = 0; id < dd; id++) {
        const r = iu * dd + id, mu = U_[iu], md = Dn[id];
        H[r * dim + r] = onsite(mu) + onsite(md) + U * ((mu & 1) - 0.5) * ((md & 1) - 0.5);
        for (const [m2, v] of hops(mu)) { const c = idx[m2] * dd + id; H[r * dim + c] += v; }
        for (const [m2, v] of hops(md)) { const c = iu * dd + idx[m2]; H[r * dim + c] += v; }
      }
      const r = symEig(H, dim, true);
      secs[nu].push({ nu, nd, E: r.values, V: r.vectors!, dim });
      E0 = Math.min(E0, r.values[0]);
    }
  }
  // partition function and double occupancy
  let Z = 0, dsum = 0;
  for (const row of secs) for (const s of row) {
    const dd = bySpin[s.nd].length, du = bySpin[s.nu].length;
    for (let c = 0; c < s.dim; c++) {
      const bw = Math.exp(-beta * (s.E[c] - E0)); if (bw < 1e-14) continue; Z += bw;
      let dO = 0; for (let iu = 0; iu < du; iu++) if (bySpin[s.nu][iu] & 1) for (let id = 0; id < dd; id++) if (bySpin[s.nd][id] & 1) { const v = s.V[(iu * dd + id) * s.dim + c]; dO += v * v; }
      dsum += bw * dO;
    }
  }
  // poles of G_up: <b| d_up+ |a>, a in (nu, nd), b in (nu+1, nd)
  const poles: Pole[] = [];
  for (let nu = 0; nu < ns; nu++) for (let nd = 0; nd <= ns; nd++) {
    const A = secs[nu][nd], B = secs[nu + 1][nd], dd = bySpin[nd].length;
    const wa = Float64Array.from(A.E, (e) => Math.exp(-beta * (e - E0))), wb = Float64Array.from(B.E, (e) => Math.exp(-beta * (e - E0)));
    const keepA: number[] = [], keepB: number[] = [];
    for (let c = 0; c < A.dim; c++) if (wa[c] > 1e-12) keepA.push(c);
    for (let c = 0; c < B.dim; c++) if (wb[c] > 1e-12) keepB.push(c);
    if (!keepA.length && !keepB.length) continue;
    // T = Cop * V_A : columns are d+ |a> in B's basis
    const ups = bySpin[nu];
    const map: [number, number][] = []; // (row in A basis, row in B basis)
    for (let iu = 0; iu < ups.length; iu++) if (!(ups[iu] & 1)) { const iu2 = idx[ups[iu] | 1]; for (let id = 0; id < dd; id++) map.push([iu * dd + id, iu2 * dd + id]); }
    const elem = (ca: number, cb: number) => { let s = 0; for (const [ra, rb] of map) s += B.V[rb * B.dim + cb] * A.V[ra * A.dim + ca]; return s; };
    const done = new Set<number>();
    const add = (ca: number, cb: number) => { const key = ca * 100000 + cb; if (done.has(key)) return; done.add(key); const m = elem(ca, cb); const ww = (m * m * (wa[ca] + wb[cb])) / 1; if (ww > 1e-12) poles.push({ e: B.E[cb] - A.E[ca], w: ww }); };
    for (const ca of keepA) for (let cb = 0; cb < B.dim; cb++) add(ca, cb);
    for (const cb of keepB) for (let ca = 0; ca < A.dim; ca++) add(ca, cb);
  }
  for (const p of poles) p.w /= Z;
  return { poles, docc: dsum / Z, E0, dims: nst * nst };
}
export const gImFromPoles = (poles: Pole[], wn: number) => { let s = 0; for (const p of poles) s += (-p.w * wn) / (wn * wn + p.e * p.e); return s; };
/** Nelder-Mead minimiser (small, for the bath fit). */
export function nelderMead(f: (x: number[]) => number, x0: number[], step = 0.2, iters = 600): { x: number[]; f: number } {
  const n = x0.length; let pts = [x0.slice()]; for (let i = 0; i < n; i++) { const p = x0.slice(); p[i] += step * (Math.abs(p[i]) > 0.05 ? Math.sign(p[i]) : 1); pts.push(p); }
  let fs = pts.map(f);
  for (let it = 0; it < iters; it++) {
    const ord = fs.map((v, i) => i).sort((a, b) => fs[a] - fs[b]); pts = ord.map((i) => pts[i]); fs = ord.map((i) => fs[i]);
    if (Math.abs(fs[n] - fs[0]) < 1e-14 * (1 + Math.abs(fs[0]))) break;
    const c = new Array(n).fill(0); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) c[j] += pts[i][j] / n;
    const at = (t: number) => c.map((v, j) => v + t * (pts[n][j] - v));
    const xr = at(-1), fr = f(xr);
    if (fr < fs[0]) { const xe = at(-2), fe = f(xe); if (fe < fr) { pts[n] = xe; fs[n] = fe; } else { pts[n] = xr; fs[n] = fr; } }
    else if (fr < fs[n - 1]) { pts[n] = xr; fs[n] = fr; }
    else { const xc = fr < fs[n] ? at(-0.5) : at(0.5), fc = f(xc); if (fc < Math.min(fr, fs[n])) { pts[n] = xc; fs[n] = fc; } else { for (let i = 1; i <= n; i++) { pts[i] = pts[i].map((v, j) => pts[0][j] + 0.5 * (v - pts[0][j])); fs[i] = f(pts[i]); } } }
  }
  const b = fs.indexOf(Math.min(...fs)); return { x: pts[b], f: fs[b] };
}
/** Fit the bath to a target hybridisation (imaginary parts on the first nf Matsubara frequencies), weight 1/w_n. */
export function fitBath(target: Float64Array, w: Float64Array, nb: number, p0: number[], nf: number): { p: number[]; chi2: number } {
  const m = Math.min(nf, w.length);
  const f = (p: number[]) => { const b = bathFromParams(p, nb); let s = 0; for (let k = 0; k < m; k++) { const d = target[k] - hybIm(b, w[k]); s += (d * d) / w[k]; } return s / m; };
  let r = nelderMead(f, p0, 0.2, 1500); r = nelderMead(f, r.x, 0.05, 1500);
  return { p: r.x, chi2: r.f };
}
export const defaultParams = (nb: number, U: number) => {
  const p: number[] = [], np = Math.floor(nb / 2);
  for (let k = 0; k < np; k++) { p.push(U > 2.5 ? 0.3 + 0.6 * k : 0.2 + 0.5 * k, 0.3); }
  if (nb % 2) p.push(0.3);
  return p;
};
export type EDOpts = { U: number; beta: number; nb: number; n?: number; nf?: number; maxIter?: number; tol?: number; mix?: number; start?: number[] };
export type EDDMFT = { U: number; beta: number; nb: number; w: Float64Array; g: Float64Array; s: Float64Array; bath: Bath; params: number[]; chi2: number; poles: Pole[]; docc: number; Z: number; iterations: number; converged: boolean };
/** Caffarel-Krauth DMFT loop on the Bethe lattice: new Delta = t^2 G_imp. */
export async function solveED(o: EDOpts, tick?: (it: number, change: number) => Promise<boolean> | boolean): Promise<EDDMFT> {
  const { U, beta, nb } = o, n = o.n ?? 512, w = matsFreq(beta, n), nf = o.nf ?? Math.max(8, Math.round((4 * beta) / Math.PI)), maxIter = o.maxIter ?? 40, tol = o.tol ?? 1e-5, mix = o.mix ?? 1;
  let p = o.start && o.start.length === nParams(nb) ? o.start.slice() : defaultParams(nb, U), chi2 = 0;
  let ed = solveImpurity(bathFromParams(p, nb), U, beta), it = 0, conv = false;
  const g = new Float64Array(n);
  for (it = 1; it <= maxIter; it++) {
    for (let k = 0; k < n; k++) g[k] = gImFromPoles(ed.poles, w[k]);
    const target = Float64Array.from(g, (v) => T_HOP * T_HOP * v);
    const fit = fitBath(target, w, nb, p, nf);
    const pn = fit.p.map((v, i) => mix * v + (1 - mix) * p[i]);
    const change = Math.max(...pn.map((v, i) => Math.abs(Math.abs(v) - Math.abs(p[i]))));
    p = pn.map((v) => Math.abs(v)); chi2 = fit.chi2;
    ed = solveImpurity(bathFromParams(p, nb), U, beta);
    if (tick && (await tick(it, change))) break;
    if (change < tol) { conv = true; break; }
  }
  const bath = bathFromParams(p, nb);
  for (let k = 0; k < n; k++) g[k] = gImFromPoles(ed.poles, w[k]);
  const s = new Float64Array(n);
  for (let k = 0; k < n; k++) { const g0inv = w[k] - hybIm(bath, w[k]); s[k] = g0inv - -1 / g[k]; } // Sigma = G0^-1 - G^-1 (imaginary parts): G^-1 = 1/(i g) = -i/g
  return { U, beta, nb, w, g, s, bath, params: p, chi2, poles: ed.poles, docc: ed.docc, Z: zMats(w, s), iterations: Math.min(it, maxIter), converged: conv };
}
/** Lorentzian-broadened spectral function of a set of poles. */
export const spectralFromPoles = (poles: Pole[], x: number, eta: number) => { let s = 0; for (const p of poles) s += (p.w * eta) / Math.PI / ((x - p.e) ** 2 + eta * eta); return s; };
