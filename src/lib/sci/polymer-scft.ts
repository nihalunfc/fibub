// Polymer SCFT: self-consistent field theory for Gaussian chains in one dimension, the basics people open PSCF for.
//   lamellae  incompressible AB diblock melt, fraction f of A, Flory-Huggins chi N, period D (in units of the radius of gyration Rg of a whole chain):
//             q propagates by dq/ds = q'' - w q (lengths in Rg, s from 0 to 1 along the chain), fields w_A = chiN phi_B + xi, w_B = chiN phi_A + xi.
//   brush     end-grafted homopolymer in a good solvent, w = v phi, wall at z = 0 and z = Lz.
// Pseudo-spectral Strang splitting in a cosine (lamellae, mirror planes at the A centre and B centre) or sine (brush, q = 0 at the wall) basis.
// Free energies are per chain in units of kT. Also the Leibler random-phase-approximation structure factor of the disordered melt.

// ---------- spectral basis ----------
export interface Basis { M: number; len: number; k2: number[]; Psi: Float64Array; kind: 'cos' | 'sin' }
export function makeBasis(kind: 'cos' | 'sin', M: number, len: number): Basis {
  const Psi = new Float64Array(M * M), k2: number[] = [];
  for (let k = 0; k < M; k++) {
    let nr = 0;
    for (let j = 0; j < M; j++) { const v = kind === 'cos' ? Math.cos((k * Math.PI * (j + 0.5)) / M) : Math.sin(((k + 1) * Math.PI * (j + 0.5)) / M); Psi[k * M + j] = v; nr += v * v; }
    nr = Math.sqrt(nr); for (let j = 0; j < M; j++) Psi[k * M + j] /= nr;
    k2.push(((kind === 'cos' ? k : k + 1) * Math.PI / len) ** 2);
  }
  return { M, len, k2, Psi, kind };
}
const fwd = (b: Basis, q: ArrayLike<number>, out: Float64Array) => { const M = b.M; for (let k = 0; k < M; k++) { let s = 0; const r = k * M; for (let j = 0; j < M; j++) s += b.Psi[r + j] * q[j]; out[k] = s; } };
const bwd = (b: Basis, c: ArrayLike<number>, out: Float64Array) => { const M = b.M; out.fill(0); for (let k = 0; k < M; k++) { const ck = c[k], r = k * M; if (ck !== 0) for (let j = 0; j < M; j++) out[j] += b.Psi[r + j] * ck; } };
function step(b: Basis, q: Float64Array, ew: Float64Array, ek: Float64Array, tmp: Float64Array, c: Float64Array) {
  const M = b.M; for (let j = 0; j < M; j++) tmp[j] = q[j] * ew[j];
  fwd(b, tmp, c); for (let k = 0; k < M; k++) c[k] *= ek[k]; bwd(b, c, tmp);
  for (let j = 0; j < M; j++) q[j] = tmp[j] * ew[j];
}
/** All slices of the propagator for blocks given as [steps, length] pieces, starting from q0. Returns slices[0..total]. */
function propagate(b: Basis, q0: ArrayLike<number>, w: ArrayLike<number>[], pieces: [number, number][]): Float64Array[] {
  const M = b.M, out: Float64Array[] = [Float64Array.from(q0)], tmp = new Float64Array(M), c = new Float64Array(M);
  let bi = 0;
  for (const [n, len] of pieces) {
    const ds = len / n, ew = new Float64Array(M), ek = new Float64Array(M);
    for (let j = 0; j < M; j++) ew[j] = Math.exp((-0.5 * ds) * w[bi][j]);
    for (let k = 0; k < M; k++) ek[k] = Math.exp(-ds * b.k2[k]);
    for (let i = 0; i < n; i++) { const q = Float64Array.from(out[out.length - 1]); step(b, q, ew, ek, tmp, c); out.push(q); }
    bi++;
  }
  return out;
}
const simpson = (f: (i: number) => number, n: number, h: number) => { let s = f(0) + f(n); for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * f(i); return (s * h) / 3; };
const evenSteps = (n: number) => Math.max(2, 2 * Math.round(n / 2));

// ---------- lamellar diblock melt ----------
export interface LamParams { f: number; chiN: number; D: number; M: number; Ns: number }
export interface LamSolution { x: number[]; phiA: number[]; phiB: number[]; wA: number[]; wB: number[]; F: number; Fhom: number; Q: number; iters: number; converged: boolean; resid: number; amp: number; wpm: number[]; wmm: number[] }
export interface LamOpts { lamPlus?: number; startAnderson?: number; lam?: number; anderson?: number; tol?: number; maxIter?: number; init?: { wp: number[]; wm: number[] }; onIter?: (it: number, r: number) => void; shouldStop?: () => boolean }
export function lamellarOnce(p: LamParams, o: LamOpts = {}): LamSolution | string {
  const { f, chiN, D, M, Ns } = p;
  if (!(f > 0 && f < 1)) return 'The fraction f of A must be between 0 and 1.';
  if (!(chiN > 0) || !(D > 0)) return 'chi N and the period D must be greater than 0.';
  const b = makeBasis('cos', M, D / 2), nA = evenSteps(f * Ns), nB = evenSteps((1 - f) * Ns), hA = f / nA, hB = (1 - f) / nB;
  const tol = o.tol ?? 1e-7, maxIter = o.maxIter ?? 2000;
  let wp = new Float64Array(M), wm = new Float64Array(M);
  if (o.init) { for (let j = 0; j < M; j++) { wp[j] = o.init.wp[j]; wm[j] = o.init.wm[j]; } }
  else for (let j = 0; j < M; j++) { const x = (j + 0.5) / M; wm[j] = Math.min(Math.max(1, chiN / 6), 10) * Math.cos(Math.PI * x); wp[j] = 0; }
  // mixing with Anderson acceleration on the stacked vector (wp, wm)
  const hist: { u: Float64Array; r: Float64Array }[] = [], mAnd = o.anderson ?? 15, lam = o.lam ?? 1, lamP = o.lamPlus ?? 5;
  const ones = new Float64Array(M).fill(1);
  let bestRes = Infinity; let phiA = new Float64Array(M), phiB = new Float64Array(M), Q = 1, wA = new Float64Array(M), wB = new Float64Array(M), resid = Infinity, it = 0, converged = false;
  const evalDensity = () => {
    for (let j = 0; j < M; j++) { wA[j] = wp[j] - wm[j]; wB[j] = wp[j] + wm[j]; }
    const qf = propagate(b, ones, [wA, wB], [[nA, f], [nB, 1 - f]]), qb = propagate(b, ones, [wB, wA], [[nB, 1 - f], [nA, f]]);
    // slice index: forward s = i hA (i <= nA) then f + j hB; backward t from the B end: j hB then (1-f) + i hA
    let Qs = 0; for (let j = 0; j < M; j++) Qs += qf[nA + nB][j]; Q = Qs / M;
    for (let j = 0; j < M; j++) {
      phiA[j] = simpson((i) => qf[i][j] * qb[nB + nA - i][j], nA, hA) / Q;
      phiB[j] = simpson((i) => qf[nA + i][j] * qb[nB - i][j], nB, hB) / Q;
    }
  };
  for (it = 0; it < maxIter; it++) {
    evalDensity();
    const r = new Float64Array(2 * M); resid = 0;
    for (let j = 0; j < M; j++) { r[j] = (phiA[j] + phiB[j] - 1) * lamP; r[M + j] = (chiN * (phiA[j] - phiB[j])) / 2 - wm[j]; resid = Math.max(resid, Math.abs(r[j]) / lamP, Math.abs(r[M + j])); }
    o.onIter?.(it, resid);
    if (resid < tol) { converged = true; break; }
    if (o.shouldStop?.()) break;
    const u = new Float64Array(2 * M); u.set(wp, 0); u.set(wm, M);
    if (resid > 4 * bestRes && hist.length > 1) { const last = hist[hist.length - 1]; hist.length = 0; for (let i = 0; i < 2 * M; i++) u[i] = last.u[i]; /* go back to the best iterate and restart */ bestRes = resid; }
    bestRes = Math.min(bestRes, resid);
    hist.push({ u: Float64Array.from(u), r }); if (hist.length > mAnd + 1) hist.shift();
    let next: Float64Array;
    const k = hist.length - 1;
    if (k === 0 || it < (o.startAnderson ?? 10)) { next = new Float64Array(2 * M); for (let i = 0; i < 2 * M; i++) next[i] = u[i] + lam * r[i]; if (k > 0 && it < (o.startAnderson ?? 10)) hist.length = 0; }
    else {
      // minimise |r_k - sum g_i (r_k - r_i)| over the earlier iterates
      const dR = hist.slice(0, k).map((h) => h.r.map((v, i) => hist[k].r[i] - v)), dU = hist.slice(0, k).map((h) => h.u.map((v, i) => hist[k].u[i] - v));
      const A = dR.map((a) => dR.map((c) => a.reduce((s, v, i) => s + v * c[i], 0))), bb = dR.map((a) => a.reduce((s, v, i) => s + v * hist[k].r[i], 0));
      for (let i = 0; i < k; i++) A[i][i] += 1e-12 * (A[i][i] || 1);
      const g = solveSmall(A, bb);
      next = new Float64Array(2 * M);
      for (let i = 0; i < 2 * M; i++) { let uu = hist[k].u[i], rr = hist[k].r[i]; for (let m = 0; m < k; m++) { uu -= g[m] * dU[m][i]; rr -= g[m] * dR[m][i]; } next[i] = uu + lam * rr; }
    }
    if (next.some((v) => !Number.isFinite(v))) return 'The iteration diverged. Try a smaller chi N, another period, or start again.';
    { let mx = 0; for (let i = 0; i < 2 * M; i++) mx = Math.max(mx, Math.abs(next[i] - u[i])); if (mx > 3) { const sc = 3 / mx; for (let i = 0; i < 2 * M; i++) next[i] = u[i] + sc * (next[i] - u[i]); } }
    wp = next.slice(0, M); wm = next.slice(M);
  }
  // free energy per chain: -ln Q + <chiN phiA phiB - wA phiA - wB phiB>
  let I = 0; for (let j = 0; j < M; j++) I += chiN * phiA[j] * phiB[j] - wA[j] * phiA[j] - wB[j] * phiB[j];
  const F = -Math.log(Q) + I / M, Fhom = chiN * f * (1 - f);
  let c1 = 0; for (let j = 0; j < M; j++) c1 += (phiA[j] - f) * Math.cos((Math.PI * (j + 0.5)) / M); c1 = (2 * c1) / M;
  return { x: Array.from({ length: M }, (_, j) => ((j + 0.5) * D) / (2 * M)), phiA: Array.from(phiA), phiB: Array.from(phiB), wA: Array.from(wA), wB: Array.from(wB), F, Fhom, Q, iters: it, converged, resid, amp: c1, wpm: Array.from(wp), wmm: Array.from(wm) };
}

/** Initial fields: a tanh profile with an interface of about 0.5 Rg at the quarter period (stronger chi N: sharper and stronger). */
function seedFields(f: number, chiN: number, D: number, M: number) {
  const wm = Array.from({ length: M }, (_, j) => { const x = ((j + 0.5) * D) / (2 * M); return (Math.min(chiN, 60) / 4) * Math.tanh((f * D / 2 - x) / (0.15 * D + 0.2)); });
  return { wp: new Array(M).fill(0), wm };
}
const trivial = (s: LamSolution) => Math.abs(s.amp) < 1e-5;
/** Solve at (f, chiN, D). With no starting fields it climbs to the target chi N in steps from just above the spinodal, each step starting from the last (or from a fresh seed when the last step found only the disordered state), then tries a direct seed at the target and keeps the lowest free energy. */
export function lamellar(p: LamParams, o: LamOpts = {}): LamSolution | string {
  if (o.init) return lamellarOnce(p, o);
  const cs = spinodal(Math.min(Math.max(p.f, 0.01), 0.99)).chiN;
  const cands: LamSolution[] = []; let err = '';
  const take = (s: LamSolution | string) => { if (typeof s === 'string') err = s; else if (s.converged) cands.push(s); else if (!cands.length) cands.push(s); };
  if (p.chiN > 1.3 * cs) {
    const c0 = 1.2 * cs, steps = Math.min(8, Math.max(1, Math.ceil(Math.log(p.chiN / c0) / Math.log(1.3)))); let init: LamOpts['init'] | undefined;
    for (let i = 0; i < steps; i++) {
      const chiN = c0 * Math.pow(p.chiN / c0, i / steps), r = lamellarOnce({ ...p, chiN }, { ...o, init: init ?? seedFields(p.f, chiN, p.D, p.M), tol: 1e-5, maxIter: 400 });
      if (typeof r === 'string') { init = undefined; continue; }
      init = r.converged && !trivial(r) ? { wp: r.wpm, wm: r.wmm } : undefined;
      if (o.shouldStop?.()) break;
    }
    take(lamellarOnce(p, { ...o, init: init ?? seedFields(p.f, p.chiN, p.D, p.M) }));
  }
  if (!cands.length || trivial(cands[0]) || !cands[0].converged) take(lamellarOnce(p, { ...o, init: seedFields(p.f, p.chiN, p.D, p.M) }));
  if (!cands.length) return err || 'No solution.';
  const ok = cands.filter((c) => c.converged); const pool = ok.length ? ok : cands;
  return pool.reduce((a, c) => (c.F < a.F ? c : a));
}
function solveSmall(A: number[][], b: number[]): number[] {
  const n = b.length, M = A.map((r, i) => [...r, b[i]]);
  for (let i = 0; i < n; i++) { let p = i; for (let r = i + 1; r < n; r++) if (Math.abs(M[r][i]) > Math.abs(M[p][i])) p = r; [M[i], M[p]] = [M[p], M[i]]; const d = M[i][i] || 1e-300; for (let r = i + 1; r < n; r++) { const fct = M[r][i] / d; for (let c = i; c <= n; c++) M[r][c] -= fct * M[i][c]; } }
  const x = new Array(n).fill(0); for (let i = n - 1; i >= 0; i--) { let s = M[i][n]; for (let c = i + 1; c < n; c++) s -= M[i][c] * x[c]; x[i] = s / (M[i][i] || 1e-300); } return x;
}
/** Free energy against period (each solved with the previous fields as the starting point). Returns the curve and the minimum by parabolic refinement. */
export function periodScan(f: number, chiN: number, Ds: number[], M: number, Ns: number, opts: { tol?: number; shouldStop?: () => boolean; onPoint?: (i: number) => void } = {}) {
  const out: { D: number; F: number; amp: number; ok: boolean }[] = []; let init: LamOpts['init'];
  for (let i = 0; i < Ds.length; i++) {
    const s = lamellar({ f, chiN, D: Ds[i], M, Ns }, { tol: opts.tol ?? 1e-7, init, shouldStop: opts.shouldStop });
    if (typeof s === 'string') { out.push({ D: Ds[i], F: NaN, amp: 0, ok: false }); continue; }
    out.push({ D: Ds[i], F: s.F, amp: s.amp, ok: s.converged }); if (s.converged && !trivial(s)) init = { wp: s.wpm, wm: s.wmm };
    opts.onPoint?.(i); if (opts.shouldStop?.()) break;
  }
  return out;
}
/** Equilibrium period: golden-section search for the minimum of F(D) between lo and hi (disordered solutions count as the homogeneous free energy plus a small slope, which keeps the search pointing towards the ordered region). */
export function guessPeriod(f: number, chiN: number) { const sp = spinodal(f); return ((2 * Math.PI) / sp.qRg) * Math.pow(Math.max(chiN / sp.chiN, 1), 1 / 6); }
export function optimumPeriod(f: number, chiN: number, M: number, Ns: number, tol = 2e-3, shouldStop?: () => boolean) {
  const g = (Math.sqrt(5) - 1) / 2; let init: LamOpts['init']; const mid = guessPeriod(f, chiN), lo = 0.7 * mid, hi = 2.2 * mid;
  const F = (D: number) => {
    const s = lamellar({ f, chiN, D, M, Ns }, { tol: 1e-7, init, shouldStop });
    if (typeof s === "string") return { F: chiN * f * (1 - f) + 0.5, s: null as LamSolution | null };
    if (s.converged && !trivial(s)) { init = { wp: s.wpm, wm: s.wmm }; return { F: s.F, s }; }
    init = undefined; return { F: s.Fhom + 0.01 * (1 + Math.abs(D - mid)), s: s.converged && !trivial(s) ? s : null };
  };
  const V = (D: number) => F(D).F;
  let a = lo, bq = hi, c = bq - g * (bq - a), d = a + g * (bq - a), fc = V(c), fd = V(d);
  for (let i = 0; i < 40 && bq - a > tol; i++) { if (shouldStop?.()) break; if (fc < fd) { bq = d; d = c; fd = fc; c = bq - g * (bq - a); fc = V(c); } else { a = c; c = d; fc = fd; d = a + g * (bq - a); fd = V(d); } }
  const D = (a + bq) / 2, r = F(D); return { D, F: r.F, sol: r.s };
}
/** Width of the A/B interface: Delta phi / max |dphi/dx|, in Rg. */
export function interfaceWidth(x: number[], phi: number[]): number {
  let m = 0; for (let j = 1; j < x.length; j++) m = Math.max(m, Math.abs((phi[j] - phi[j - 1]) / (x[j] - x[j - 1])));
  const hi = Math.max(...phi), lo = Math.min(...phi); return m > 0 ? (hi - lo) / m : NaN;
}

// ---------- disordered melt: Debye functions, RPA ----------
export const debye = (f: number, x: number) => (x < 1e-6 ? f * f * (1 - (f * x) / 3) : (2 * (f * x + Math.exp(-f * x) - 1)) / (x * x));
/** N / S(q) for the AB diblock melt in the random-phase approximation (Leibler 1980) at x = (q Rg)^2: [S_AA + S_BB + 2 S_AB] / [S_AA S_BB - S_AB^2] - 2 chiN, with S_ij per N. */
export function rpaInverse(f: number, x: number, chiN: number): number {
  const gAA = debye(f, x), gBB = debye(1 - f, x), g1 = debye(1, x), sAB = 0.5 * (g1 - gAA - gBB);
  return (gAA + gBB + 2 * sAB) / (gAA * gBB - sAB * sAB) - 2 * chiN;
}
/** Spinodal of the disordered melt: smallest chiN at which some q has 1/S = 0, and the wavenumber q* Rg there (golden search over x). */
export function spinodal(f: number): { chiN: number; qRg: number } {
  const h = (x: number) => rpaInverse(f, x, 0) / 2;
  let a = 0.05, b = 30; const g = (Math.sqrt(5) - 1) / 2; let c = b - g * (b - a), d = a + g * (b - a);
  for (let i = 0; i < 200; i++) { if (h(c) < h(d)) { b = d; } else { a = c; } c = b - g * (b - a); d = a + g * (b - a); }
  const x = (a + b) / 2; return { chiN: h(x), qRg: Math.sqrt(x) };
}

// ---------- end-grafted brush ----------
export interface BrushParams { Sigma: number; v: number; Lz: number; M: number; Ns: number; z0?: number; wid?: number }
export interface BrushSolution { z: number[]; n: number[]; w: number[]; mean: number; height: number; rms: number; iters: number; converged: boolean; resid: number; Q: number }
/** Brush of Gaussian chains grafted at z = 0, w(z) = v n(z); Sigma = sigma Rg^2 is the grafting density, v = v_excl N^2 / Rg^3. Segment density n in units of N / Rg^3, so that the integral of n dz equals Sigma. */
export function brush(p: BrushParams, o: { tol?: number; maxIter?: number; lam?: number; start?: number; shouldStop?: () => boolean } = {}): BrushSolution | string {
  const { Sigma, v, Lz, M, Ns } = p;
  if (!(Sigma > 0) || !(v >= 0) || !(Lz > 0)) return 'Use a grafting density above 0, an excluded-volume parameter of 0 or more and a box height above 0.';
  const b = makeBasis('sin', M, Lz), h = Lz / M, n = evenSteps(Ns), ds = 1 / n, tol = o.tol ?? 1e-7, maxIter = o.maxIter ?? 3000;
  const z = Array.from({ length: M }, (_, j) => (j + 0.5) * h);
  let w = new Float64Array(M), dens = new Float64Array(M), Q = 1, resid = Infinity, converged = false, it = 0;
  // start from a rough guess
  for (let j = 0; j < M; j++) w[j] = v * Sigma * Math.max(0, 1 - z[j] / (2 * Math.cbrt(Math.max(v * Sigma, 1e-9)) + 0.5)) / (1 + Math.cbrt(Math.max(v * Sigma, 1e-9)));
  const q0 = new Float64Array(M); { let t = 0; for (let j = 0; j < M; j++) { q0[j] = Math.exp(-(((z[j] - (p.z0 ?? 1.5 * h)) / (p.wid ?? 1.2 * h)) ** 2)); t += q0[j] * h; } for (let j = 0; j < M; j++) q0[j] /= t; } // grafting point: a narrow bump next to the wall
  const ones = new Float64Array(M).fill(1), hist: { u: Float64Array; r: Float64Array }[] = [], lam = o.lam ?? 0.1;
  for (it = 0; it < maxIter; it++) {
    const qf = propagate(b, q0, [w], [[n, 1]]), qb = propagate(b, ones, [w], [[n, 1]]);
    let Qs = 0; for (let j = 0; j < M; j++) Qs += qb[n][j] * q0[j] * h; Q = Qs;
    for (let j = 0; j < M; j++) dens[j] = (Sigma * simpson((i) => qf[i][j] * qb[n - i][j], n, ds)) / Q;
    const r = new Float64Array(M); resid = 0; for (let j = 0; j < M; j++) { dens[j] = Math.max(0, dens[j]); r[j] = v * dens[j] - w[j]; resid = Math.max(resid, Math.abs(r[j])); }
    if (resid < tol * Math.max(1, v * Sigma)) { converged = true; break; }
    if (o.shouldStop?.()) break;
    hist.push({ u: Float64Array.from(w), r }); if (hist.length > 9) hist.shift();
    const k = hist.length - 1; let next: Float64Array;
    if (k === 0 || it < (o.start ?? 30)) { next = new Float64Array(M); for (let j = 0; j < M; j++) next[j] = w[j] + lam * r[j]; }
    else {
      const dR = hist.slice(0, k).map((hh) => hh.r.map((vv, i) => hist[k].r[i] - vv)), dU = hist.slice(0, k).map((hh) => hh.u.map((vv, i) => hist[k].u[i] - vv));
      const A = dR.map((a) => dR.map((c) => a.reduce((s, vv, i) => s + vv * c[i], 0))), bb = dR.map((a) => a.reduce((s, vv, i) => s + vv * hist[k].r[i], 0));
      for (let i = 0; i < k; i++) A[i][i] += 1e-12 * (A[i][i] || 1);
      const g = solveSmall(A, bb); next = new Float64Array(M);
      for (let i = 0; i < M; i++) { let uu = hist[k].u[i], rr = hist[k].r[i]; for (let m = 0; m < k; m++) { uu -= g[m] * dU[m][i]; rr -= g[m] * dR[m][i]; } next[i] = uu + lam * rr; }
    }
    if (next.some((vv) => !Number.isFinite(vv))) return 'The iteration diverged. Try a smaller excluded-volume parameter or a taller box.';
    for (let j = 0; j < M; j++) w[j] = Math.max(0, next[j]);
  }
  let m0 = 0, m1 = 0, m2 = 0; for (let j = 0; j < M; j++) { m0 += dens[j] * h; m1 += dens[j] * z[j] * h; m2 += dens[j] * z[j] * z[j] * h; }
  const mean = m1 / m0;
  // height from the first moment of a parabolic profile: <z> = 3H / 8
  return { z, n: Array.from(dens), w: Array.from(w), mean, height: (8 * mean) / 3, rms: Math.sqrt(m2 / m0), iters: it, converged, resid, Q };
}
/** Strong-stretching (Milner-Witten-Cates) brush height in these units: n = (pi^2 / 16 v)(H^2 - z^2), so H = (24 v Sigma / pi^2)^(1/3). */
export const brushHeightSST = (Sigma: number, v: number) => Math.cbrt((24 * v * Sigma) / (Math.PI * Math.PI));
