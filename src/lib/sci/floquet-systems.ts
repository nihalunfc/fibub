// Floquet systems: pure maths (no DOM). Time-periodic Hamiltonians H(t + T) = H(t), T = 2 pi / omega, hbar = 1.
// The evolution over one period U(T) is built with the fourth-order Magnus integrator; its eigenphases are the quasienergies
// (defined modulo omega). Also: Fourier components, the van Vleck / high-frequency effective Hamiltonian to order 1/omega^2,
// the Floquet-Magnus stroboscopic Hamiltonian, driven two-level systems (Rabi, coherent destruction of tunnelling, circular drive),
// Floquet bands of driven lattices (chain, SSH, Harper) and the exact dynamic-localisation spreading of a wave packet.
import { cm, cmFrom, mmul, madd, mscale, dag, eye, sx, sy, sz, type CM } from './quantum-dynamics.ts';
export { cm, cmFrom, eye, sx, sy, sz, madd, mscale, mmul, dag };
export type { CM };

const SQ3 = Math.sqrt(3);
export const fold = (e: number, w: number) => e - w * Math.floor(e / w + 0.5); // into [-w/2, w/2)
export const comm = (a: CM, b: CM) => madd(mmul(a, b), mmul(b, a), -1);

// ---------- Hermitian eigen-solver (real embedding + Jacobi), eigenvectors as columns
function jacobi(a: Float64Array, n: number): { w: Float64Array; v: Float64Array } {
  const A = a.slice(), V = new Float64Array(n * n); for (let i = 0; i < n; i++) V[i * n + i] = 1;
  for (let sweep = 0; sweep < 80; sweep++) {
    let off = 0; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) off += A[i * n + j] ** 2;
    if (off < 1e-28) break;
    for (let p = 0; p < n - 1; p++) for (let q = p + 1; q < n; q++) {
      const apq = A[p * n + q]; if (Math.abs(apq) < 1e-300) continue;
      const th = (A[q * n + q] - A[p * n + p]) / (2 * apq), t = Math.sign(th || 1) / (Math.abs(th) + Math.sqrt(th * th + 1)), c = 1 / Math.sqrt(t * t + 1), s = t * c;
      for (let k = 0; k < n; k++) { const akp = A[k * n + p], akq = A[k * n + q]; A[k * n + p] = c * akp - s * akq; A[k * n + q] = s * akp + c * akq; }
      for (let k = 0; k < n; k++) { const apk = A[p * n + k], aqk = A[q * n + k]; A[p * n + k] = c * apk - s * aqk; A[q * n + k] = s * apk + c * aqk; }
      for (let k = 0; k < n; k++) { const vkp = V[k * n + p], vkq = V[k * n + q]; V[k * n + p] = c * vkp - s * vkq; V[k * n + q] = s * vkp + c * vkq; }
    }
  }
  return { w: Float64Array.from({ length: n }, (_, i) => A[i * n + i]), v: V };
}
/** Eigenvalues (ascending) and orthonormal eigenvectors (columns of v) of a Hermitian matrix. */
export function hermEig(H: CM): { w: number[]; v: CM } {
  const d = H.n, n = 2 * d, M = new Float64Array(n * n);
  for (let i = 0; i < d; i++) for (let j = 0; j < d; j++) { const a = (H.re[i * d + j] + H.re[j * d + i]) / 2, b = (H.im[i * d + j] - H.im[j * d + i]) / 2; M[i * n + j] = a; M[(i + d) * n + j + d] = a; M[(i + d) * n + j] = b; M[i * n + j + d] = -b; }
  const { w, v } = jacobi(M, n), order = Array.from({ length: n }, (_, i) => i).sort((a, b) => w[a] - w[b]);
  const vals: number[] = [], cols: { re: Float64Array; im: Float64Array }[] = [];
  for (const o of order) {
    if (cols.length === d) break;
    const re = new Float64Array(d), im = new Float64Array(d);
    for (let i = 0; i < d; i++) { re[i] = v[i * n + o]; im[i] = v[(i + d) * n + o]; }
    for (const c of cols) { let pr = 0, pi = 0; for (let i = 0; i < d; i++) { pr += c.re[i] * re[i] + c.im[i] * im[i]; pi += c.re[i] * im[i] - c.im[i] * re[i]; } for (let i = 0; i < d; i++) { re[i] -= pr * c.re[i] - pi * c.im[i]; im[i] -= pr * c.im[i] + pi * c.re[i]; } }
    let nr = 0; for (let i = 0; i < d; i++) nr += re[i] * re[i] + im[i] * im[i];
    if (nr < 0.25) continue; nr = Math.sqrt(nr); for (let i = 0; i < d; i++) { re[i] /= nr; im[i] /= nr; }
    cols.push({ re, im }); vals.push(w[o]);
  }
  const V = cm(d); cols.forEach((c, j) => { for (let i = 0; i < d; i++) { V.re[i * d + j] = c.re[i]; V.im[i * d + j] = c.im[i]; } });
  return { w: vals, v: V };
}

/** exp(Omega) for a (skew-Hermitian) matrix by scaling and squaring of a Taylor series. */
export function expm(Om: CM): CM {
  const n = Om.n; let nrm = 0; for (let i = 0; i < n; i++) { let s = 0; for (let j = 0; j < n; j++) s += Math.hypot(Om.re[i * n + j], Om.im[i * n + j]); nrm = Math.max(nrm, s); }
  const sq = nrm > 0.25 ? Math.ceil(Math.log2(nrm / 0.25)) : 0, A = mscale(Om, 1 / 2 ** sq);
  let R = eye(n), term = eye(n);
  for (let k = 1; k < 18; k++) { term = mscale(mmul(term, A), 1 / k); R = madd(R, term); }
  for (let i = 0; i < sq; i++) R = mmul(R, R);
  return R;
}

// ---------- Floquet propagator
export type Ham = (t: number) => CM;
/** One Magnus-4 step from t over dt. */
export function magnusStep(H: Ham, t: number, dt: number): CM {
  const c1 = 0.5 - SQ3 / 6, c2 = 0.5 + SQ3 / 6, A1 = mscale(H(t + c1 * dt), 0, -1), A2 = mscale(H(t + c2 * dt), 0, -1);
  const Om = madd(mscale(madd(A1, A2), dt / 2), mscale(comm(A1, A2), SQ3 * dt * dt / 12), -1);
  return expm(Om);
}
/** U(t0 + T, t0) with `steps` Magnus-4 steps per period. */
export function propagator(H: Ham, omega: number, steps = 96, t0 = 0): CM {
  const T = 2 * Math.PI / omega, dt = T / steps; let U = eye(H(0).n);
  for (let s = 0; s < steps; s++) U = mmul(magnusStep(H, t0 + s * dt, dt), U);
  return U;
}
/** Eigen-decomposition of a unitary: phases theta_j with U v_j = exp(i theta_j) v_j. */
export function unitaryEig(U: CM): { theta: number[]; v: CM } {
  const n = U.n, Ud = dag(U);
  for (const c of [0.6180339887, 0.7390851332, 1.3247179572, 0.4142135624]) {
    const Hh = madd(mscale(madd(U, Ud), 0.5), mscale(madd(U, Ud, -1), 0, -c / 2)); // (U+U^+)/2 + c (U-U^+)/(2i)
    const { v } = hermEig(Hh), W = mmul(dag(v), mmul(U, v));
    let off = 0; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (i !== j) off += Math.hypot(W.re[i * n + j], W.im[i * n + j]);
    if (off < 1e-7 * n || c === 0.4142135624) return { theta: Array.from({ length: n }, (_, i) => Math.atan2(W.im[i * n + i], W.re[i * n + i])), v };
  }
  throw new Error('unreachable');
}
export type Floquet = { eps: number[]; v: CM; U: CM };
/** Quasienergies in [-omega/2, omega/2), ascending, with the Floquet modes at t0 (columns of v, in the same order). */
export function floquet(H: Ham, omega: number, steps = 96, t0 = 0): Floquet {
  const U = propagator(H, omega, steps, t0), { theta, v } = unitaryEig(U);
  const eps = theta.map((th) => fold(-th * omega / (2 * Math.PI), omega)), idx = eps.map((_, i) => i).sort((a, b) => eps[a] - eps[b]), d = U.n, V = cm(d);
  idx.forEach((o, j) => { for (let i = 0; i < d; i++) { V.re[i * d + j] = v.re[i * d + o]; V.im[i * d + j] = v.im[i * d + o]; } });
  return { eps: idx.map((i) => eps[i]), v: V, U };
}

// ---------- effective Hamiltonians
/** Fourier components H_m (H(t) = sum_m H_m exp(i m omega t)) for m = -mmax..mmax from M samples over one period. */
export function fourier(H: Ham, omega: number, mmax = 4, M = 128): Map<number, CM> {
  const T = 2 * Math.PI / omega, n = H(0).n, out = new Map<number, CM>(), samples: CM[] = [];
  for (let s = 0; s < M; s++) samples.push(H((s * T) / M));
  for (let m = -mmax; m <= mmax; m++) {
    const r = cm(n);
    for (let s = 0; s < M; s++) { const ph = -2 * Math.PI * m * s / M, c = Math.cos(ph) / M, sn = Math.sin(ph) / M; const S = samples[s]; for (let k = 0; k < n * n; k++) { r.re[k] += c * S.re[k] - sn * S.im[k]; r.im[k] += c * S.im[k] + sn * S.re[k]; } }
    out.set(m, r);
  }
  return out;
}
export type Eff = { h0: CM; h1: CM; h2: CM };
/** High-frequency (van Vleck, time-independent) effective Hamiltonian terms: H0, the 1/omega term and the 1/omega^2 term (Eckardt and Anisimovas 2015). */
export function vanVleck(H: Ham, omega: number, mmax = 4): Eff {
  const F = fourier(H, omega, mmax), n = H(0).n, Z = () => cm(n), g = (m: number) => F.get(m) ?? Z();
  const h0 = g(0); let h1 = Z(), h2 = Z();
  for (let m = 1; m <= mmax; m++) h1 = madd(h1, comm(g(m), g(-m)), 1 / (m * omega));
  for (let m = -mmax; m <= mmax; m++) {
    if (m === 0) continue;
    h2 = madd(h2, comm(comm(g(m), h0), g(-m)), 1 / (2 * m * m * omega * omega));
    for (let mp = -mmax; mp <= mmax; mp++) { if (mp === 0 || mp === m) continue; h2 = madd(h2, comm(comm(g(m), g(mp - m)), g(-mp)), 1 / (3 * m * mp * omega * omega)); }
  }
  return { h0, h1, h2 };
}
/** First two Floquet-Magnus terms for the stroboscopic Hamiltonian at t0: H_F^(0) = time average, H_F^(1) = (-i/2T) int dt1 int^t1 dt2 [H(t1), H(t2)]. */
export function floquetMagnus(H: Ham, omega: number, t0 = 0, M = 400): { f0: CM; f1: CM } {
  const T = 2 * Math.PI / omega, n = H(0).n, dt = T / M; let f0 = cm(n), f1 = cm(n), C = cm(n);
  // C(t) = integral from t0 to t of H (trapezoid); f1 = (-i / 2T) integral of [H(t), C(t)] dt
  let prev = H(t0);
  for (let s = 0; s < M; s++) {
    const cur = H(t0 + (s + 1) * dt), tmid = H(t0 + (s + 0.5) * dt);
    f0 = madd(f0, tmid, dt / T);
    const Cmid = madd(C, madd(prev, tmid), dt / 4); // approximate C at the midpoint
    f1 = madd(f1, comm(tmid, Cmid), dt);
    C = madd(C, madd(prev, cur), dt / 2); prev = cur;
  }
  return { f0, f1: mscale(f1, 0, -1 / (2 * T)) };
}
/** Real eigenvalues of a Hermitian matrix folded to [-omega/2, omega/2) and sorted. */
export const foldedSpectrum = (A: CM, omega: number) => hermEig(A).w.map((e) => fold(e, omega)).sort((a, b) => a - b);

// ---------- driven two-level systems
export type Axis = 'x' | 'z' | 'circ';
export type TwoLevel = { delta: number; tun: number; amp: number; omega: number; axis: Axis };
/** H(t) = (delta/2) sigma_z + (tun/2) sigma_x + amp cos(omega t) sigma_axis; for 'circ': amp (cos(omega t) sigma_x + sin(omega t) sigma_y). */
export function twoLevelH(p: TwoLevel): Ham {
  const H0 = madd(mscale(sz, p.delta / 2), mscale(sx, p.tun / 2));
  return (t) => {
    if (p.axis === 'circ') return madd(madd(H0, sx, p.amp * Math.cos(p.omega * t)), sy, p.amp * Math.sin(p.omega * t));
    return madd(H0, p.axis === 'x' ? sx : sz, p.amp * Math.cos(p.omega * t));
  };
}
export function validateTwoLevel(p: TwoLevel): string {
  for (const [k, v] of Object.entries(p)) if (k !== 'axis' && !Number.isFinite(v as number)) return `Type a number for ${k}.`;
  if (!(p.omega > 0)) return 'The drive frequency omega must be above 0.';
  if (p.amp < 0) return 'Use a drive amplitude of 0 or more.';
  if (p.omega > 1000 || Math.abs(p.amp) > 1000 || Math.abs(p.delta) > 1000 || Math.abs(p.tun) > 1000) return 'Use values of at most 1000 (the time step is a fraction of the drive period).';
  return '';
}
/** Steps per period needed to keep the Magnus-4 error small: grows with the largest energy scale times the period. */
export function stepsFor(scale: number, omega: number) { return Math.min(2000, Math.max(64, Math.ceil(24 * Math.max(1, scale / omega) ** 0.8 * 4))); }
export const twoLevelScale = (p: TwoLevel) => Math.abs(p.delta) / 2 + Math.abs(p.tun) / 2 + Math.abs(p.amp) * (p.axis === 'circ' ? 1.5 : 1);
export function twoLevelFloquet(p: TwoLevel, t0 = 0): Floquet { return floquet(twoLevelH(p), p.omega, stepsFor(twoLevelScale(p) * 2, p.omega), t0); }

/** Rotating-wave quasienergy splitting sqrt(delta_det^2 + amp^2) for a linear x drive amp cos(omega t) sigma_x on (delta/2) sigma_z (tun = 0). */
export const rwaSplitting = (delta: number, amp: number, omega: number) => Math.hypot(delta - omega, amp);
/** Exact quasienergies of the circularly driven two-level system, folded: the rotating-frame energy +-(1/2) sqrt((delta - omega)^2 + 4 amp^2) shifted by omega/2. */
export function circularExact(delta: number, amp: number, omega: number): number[] {
  const e = 0.5 * Math.hypot(delta - omega, 2 * amp);
  return [fold(omega / 2 - e, omega), fold(omega / 2 + e, omega)].sort((a, b) => a - b);
}
/** Coherent destruction of tunnelling: effective splitting tun |J0(2 amp / omega)| for a z drive amp cos(omega t) sigma_z on (tun/2) sigma_x (delta = 0, high frequency). */
export function cdtSplitting(tun: number, amp: number, omega: number, j0: (x: number) => number): number { return Math.abs(tun * j0(2 * amp / omega)); }

/** Sweep a parameter and collect the folded quasienergies at each value. */
export function sweepTwoLevel(base: TwoLevel, key: 'amp' | 'omega' | 'delta' | 'tun', values: number[]): number[][] {
  return values.map((v) => twoLevelFloquet({ ...base, [key]: v }).eps);
}
/** Population of the first basis state during evolution from psi0 over tEnd, nt samples (each a whole number of Magnus steps). */
export function evolveTwoLevel(p: TwoLevel, psi0: [number, number, number, number], tEnd: number, nt: number): { t: number[]; pUp: number[]; sx: number[]; sy: number[]; sz: number[] } {
  const H = twoLevelH(p), steps = stepsFor(twoLevelScale(p) * 2, p.omega), dt0 = (2 * Math.PI / p.omega) / steps, total = Math.max(1, Math.ceil(tEnd / dt0)), dt = tEnd / total, every = Math.max(1, Math.floor(total / nt));
  let a = [psi0[0], psi0[1]], b = [psi0[2], psi0[3]]; // (re,im) of up, then down
  const nrm = Math.hypot(a[0], a[1], b[0], b[1]); if (!(nrm > 0)) throw new Error('The starting state must not be zero.');
  a = a.map((x) => x / nrm); b = b.map((x) => x / nrm);
  const out = { t: [0], pUp: [a[0] ** 2 + a[1] ** 2], sx: [0], sy: [0], sz: [0] };
  const rec = (t: number) => { out.t.push(t); const pu = a[0] ** 2 + a[1] ** 2, pd = b[0] ** 2 + b[1] ** 2; out.pUp.push(pu); out.sz.push(pu - pd); out.sx.push(2 * (a[0] * b[0] + a[1] * b[1])); out.sy.push(2 * (a[0] * b[1] - a[1] * b[0])); };
  { const pu = out.pUp[0], pd = 1 - pu; out.sz[0] = pu - pd; out.sx[0] = 2 * (a[0] * b[0] + a[1] * b[1]); out.sy[0] = 2 * (a[0] * b[1] - a[1] * b[0]); }
  for (let s = 0; s < total; s++) {
    const U = magnusStep(H, s * dt, dt), na = [U.re[0] * a[0] - U.im[0] * a[1] + U.re[1] * b[0] - U.im[1] * b[1], U.re[0] * a[1] + U.im[0] * a[0] + U.re[1] * b[1] + U.im[1] * b[0]], nb = [U.re[2] * a[0] - U.im[2] * a[1] + U.re[3] * b[0] - U.im[3] * b[1], U.re[2] * a[1] + U.im[2] * a[0] + U.re[3] * b[1] + U.im[3] * b[0]];
    a = na; b = nb; if ((s + 1) % every === 0 || s + 1 === total) rec(s + 1 === total ? tEnd : (s + 1) * dt);
  }
  return out;
}

// ---------- driven lattices
export type LatticeKind = 'chain' | 'ssh' | 'harper';
export type DriveKind = 'field' | 'stagger' | 'none';
export type Lattice = { kind: LatticeKind; J: number; v: number; w: number; V: number; p: number; q: number; drive: DriveKind; amp: number; omega: number };
export const cellSize = (c: Lattice) => (c.kind === 'chain' ? 1 : c.kind === 'ssh' ? 2 : c.q);
export function validateLattice(c: Lattice): string {
  for (const [k, v] of Object.entries(c)) if (typeof v === 'number' && !Number.isFinite(v)) return `Type a number for ${k}.`;
  if (!(c.omega > 0)) return 'The drive frequency omega must be above 0.';
  if (c.kind === 'harper') { if (!Number.isInteger(c.p) || !Number.isInteger(c.q) || c.q < 2 || c.q > 8 || c.p < 1 || c.p >= c.q) return 'For the Harper chain use whole numbers 1 <= p < q with q from 2 to 8 (beta = p/q).'; if (c.drive === 'stagger' && c.q % 2) return 'The staggered drive needs an even number of sites q.'; }
  if (c.amp < 0) return 'Use a drive amplitude of 0 or more.';
  if (c.omega > 1000 || c.amp > 1000) return 'Use values of at most 1000.';
  return '';
}
/** Bloch Hamiltonian H(k, t) for a unit cell of q sites. Forward hops carry exp(i a(t)), a(t) = (amp / omega) sin(omega t) (a uniform force amp cos(omega t) per site, Peierls gauge). */
export function latticeH(c: Lattice, k: number): Ham {
  const d = cellSize(c);
  const t = (j: number) => (c.kind === 'chain' ? c.J : c.kind === 'ssh' ? (j === 0 ? c.v : c.w) : c.J); // bond j -> j+1 (the last one wraps to the next cell)
  const onsite = (j: number) => (c.kind === 'harper' ? c.V * Math.cos(2 * Math.PI * c.p * j / c.q) : 0);
  return (time) => {
    const H = cm(d), a = c.drive === 'field' ? (c.amp / c.omega) * Math.sin(c.omega * time) : 0;
    for (let j = 0; j < d; j++) {
      H.re[j * d + j] += onsite(j) + (c.drive === 'stagger' ? c.amp * Math.cos(c.omega * time) * (j % 2 === 0 ? 1 : -1) : 0);
      const to = (j + 1) % d, ph = a + (j === d - 1 ? k : 0), cr = Math.cos(ph) * t(j), ci = Math.sin(ph) * t(j);
      // hop from j to j+1: element H[to][j] = -t e^{i ph}; its conjugate on the other side (the minus sign is the usual -t convention)
      H.re[to * d + j] += -cr; H.im[to * d + j] += -ci; H.re[j * d + to] += -cr; H.im[j * d + to] += ci;
    }
    return H;
  };
}
export type Bands = { k: number[]; eps: number[][]; stat: number[][]; omega: number; d: number };
/** Floquet quasienergy bands (folded) and the undriven bands over the Brillouin zone [-pi, pi]. */
export function floquetBands(c: Lattice, nk = 61, onProgress?: (i: number) => void): Bands {
  const bad = validateLattice(c); if (bad) throw new Error(bad);
  const d = cellSize(c), k: number[] = [], eps: number[][] = [], stat: number[][] = [], steps = Math.min(600, Math.max(72, Math.ceil(48 * Math.max(1, (4 * Math.max(c.J, c.v, c.w, c.V) + c.amp) / c.omega) ** 0.8)));
  for (let i = 0; i < nk; i++) {
    const kk = -Math.PI + (2 * Math.PI * i) / (nk - 1); k.push(kk);
    const H = latticeH(c, kk);
    eps.push(floquet(H, c.omega, steps).eps);
    stat.push(hermEig(latticeH({ ...c, drive: 'none' }, kk)(0)).w);
    onProgress?.(i + 1);
  }
  return { k, eps, stat, omega: c.omega, d };
}
/** Quasienergy of the single-band chain: exactly -2 J J0(amp/omega) cos k (modulo omega) for the field drive. */
export function chainBandExact(J: number, ratio: number, k: number, j0: (x: number) => number) { return -2 * J * j0(ratio) * Math.cos(k); }

/** Exact spreading <x^2>(t) of a particle starting on one site of a chain H = -J sum (|n><n+1| + h.c.) with force F cos(omega t) per site. */
export function chainSpread(J: number, F: number, omega: number, tEnd: number, nt: number, N = 256): { t: number[]; x2: number[]; cdt: number } {
  if (!(omega > 0) || !(tEnd > 0)) throw new Error('Use omega and the end time above 0.');
  const T = 2 * Math.PI / omega, sub = 48, dt = T / sub, total = Math.max(1, Math.round(tEnd / dt)), every = Math.max(1, Math.floor(total / nt));
  const ks = Array.from({ length: N }, (_, i) => (2 * Math.PI * i) / N), phase = new Float64Array(N), out = { t: [0], x2: [0] };
  const x2At = () => {
    let s = 0;
    for (let n = -N / 2; n < N / 2; n++) { let re = 0, im = 0; for (let i = 0; i < N; i++) { const ph = ks[i] * n + phase[i]; re += Math.cos(ph); im += Math.sin(ph); } s += n * n * (re * re + im * im) / (N * N); }
    return s;
  };
  const E = (k: number, t: number) => -2 * J * Math.cos(k + (F / omega) * Math.sin(omega * t));
  for (let s = 0; s < total; s++) {
    const t = s * dt;
    for (let i = 0; i < N; i++) { // Simpson rule for the phase integral of -E over [t, t + dt]
      const e0 = E(ks[i], t), e1 = E(ks[i], t + dt / 2), e2 = E(ks[i], t + dt);
      phase[i] -= (dt / 6) * (e0 + 4 * e1 + e2);
    }
    if ((s + 1) % every === 0) { out.t.push((s + 1) * dt); out.x2.push(x2At()); }
  }
  return { ...out, cdt: 0 };
}
