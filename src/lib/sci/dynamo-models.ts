// Dynamo models: one-dimensional mean-field dynamos (what people write small codes or open a mean-field dynamo code for).
//   slab    alpha-Omega dynamo in a thin slab (Parker 1955): A_t = Ca a(x) B q(B) + A_xx - k2 A,  B_t = Cw g(x) A_x + B_xx - k2 B
//   sphere  the same on the colatitude circle of a thin shell: A_t = Ca cos(t) B q(B) + [A'' + cot A' - A / sin^2] - k2 A,  B_t = Cw g(t) (sin A)' + [same operator on B] - k2 B
//   alpha2  alpha-squared dynamo in a slab, B_x(z), B_y(z): Bx_t = -(a By)_z + Bx_zz, By_t = (a Bx)_z + By_zz
// Lengths are in units of the domain length (slab, alpha2) or the shell radius (sphere), time in units of the diffusion time, q(B) = 1 / (1 + (B / Beq)^2).
// The dynamo number is D = Ca Cw (alpha-Omega) or the alpha Reynolds number Ca = alpha L / eta (alpha-squared).
import { eig } from './ctl-linalg.ts';

export type Model = 'slab' | 'sphere' | 'alpha2';
export type Profile = 'cos' | 'uniform' | 'sin' | 'sin2';
export interface Params {
  model: Model; N: number; Ca: number; Cw: number; kappa2: number; alphaProfile: Profile; shearProfile: 'uniform' | 'sin'; periodic?: boolean; Beq: number;
}
export const defaults = (model: Model): Params => ({ model, N: 100, Ca: 1, Cw: -1000, kappa2: 0, alphaProfile: model === 'alpha2' ? 'uniform' : 'cos', shearProfile: 'uniform', Beq: 1 });

export interface Grid { s: number[]; h: number; a: number[]; g: number[]; cot: number[]; isin2: number[]; sinv: number[] }
export function makeGrid(p: Params): Grid {
  const N = p.N, send = p.model === 'sphere' ? Math.PI : 1, periodic = !!p.periodic && p.model === 'slab';
  const h = periodic ? send / N : send / (N + 1);
  const s = Array.from({ length: N }, (_, i) => (periodic ? i * h : (i + 1) * h));
  const x = s.map((v) => (p.model === 'sphere' ? v / Math.PI : v));
  const prof = (v: number, kind: Profile) => (kind === 'cos' ? Math.cos(p.model === 'sphere' ? v : Math.PI * v) : kind === 'sin' ? Math.sin(p.model === 'sphere' ? v : Math.PI * v) : kind === 'sin2' ? Math.sin(p.model === 'sphere' ? 2 * v : 2 * Math.PI * v) : 1);
  const a = s.map((v) => prof(v, p.alphaProfile));
  const g = s.map((v, i) => (p.shearProfile === 'sin' ? Math.sin(p.model === 'sphere' ? v : Math.PI * x[i]) : 1));
  return { s, h, a, g, cot: s.map((v) => (p.model === 'sphere' ? 1 / Math.tan(v) : 0)), isin2: s.map((v) => (p.model === 'sphere' ? 1 / Math.sin(v) ** 2 : 0)), sinv: s.map((v) => (p.model === 'sphere' ? Math.sin(v) : 1)) };
}

/** Block-tridiagonal operator: for node i, lo[i] acts on node i-1, di[i] on i, up[i] on i+1; each block is [pp, pq, qp, qq] stored flat. alphaQ (optional) is the quenched alpha factor per node. */
export interface Ops { lo: Float64Array; di: Float64Array; up: Float64Array }
export function assemble(p: Params, G: Grid, qf?: ArrayLike<number>): Ops {
  const N = p.N, h = G.h, h2 = h * h, lo = new Float64Array(4 * N), di = new Float64Array(4 * N), up = new Float64Array(4 * N);
  for (let i = 0; i < N; i++) {
    const k = 4 * i, q = qf ? qf[i] : 1;
    if (p.model === 'alpha2') {
      const aL = i > 0 ? p.Ca * G.a[i - 1] * (qf ? qf[i - 1] : 1) : 0, aR = i < N - 1 ? p.Ca * G.a[i + 1] * (qf ? qf[i + 1] : 1) : 0;
      di[k] = -2 / h2 - p.kappa2; di[k + 3] = -2 / h2 - p.kappa2;
      lo[k] = 1 / h2; lo[k + 3] = 1 / h2; up[k] = 1 / h2; up[k + 3] = 1 / h2;
      // Bx_t = -(a By)_z ; By_t = (a Bx)_z
      lo[k + 1] = aL / (2 * h); up[k + 1] = -aR / (2 * h);
      lo[k + 2] = -aL / (2 * h); up[k + 2] = aR / (2 * h);
      continue;
    }
    const c = G.cot[i], iS = G.isin2[i];
    const dl = 1 / h2 - c / (2 * h), dr = 1 / h2 + c / (2 * h), dc = -2 / h2 - iS - p.kappa2;
    di[k] = dc; di[k + 3] = dc; lo[k] = dl; lo[k + 3] = dl; up[k] = dr; up[k + 3] = dr;
    di[k + 1] = p.Ca * G.a[i] * q; // A_t gets Ca a B q
    if (p.model === 'slab') { lo[k + 2] = -p.Cw * G.g[i] / (2 * h); up[k + 2] = p.Cw * G.g[i] / (2 * h); }
    else { const sl = i > 0 ? G.sinv[i - 1] : 0, sr = i < N - 1 ? G.sinv[i + 1] : 0; lo[k + 2] = -p.Cw * G.g[i] * sl / (2 * h); up[k + 2] = p.Cw * G.g[i] * sr / (2 * h); }
  }
  return { lo, di, up };
}
/** Dense 2N x 2N matrix of the linear operator (no quenching). Periodic slabs wrap around. */
export function denseMatrix(p: Params, G = makeGrid(p)): number[][] {
  const N = p.N, o = assemble(p, G), M = Array.from({ length: 2 * N }, () => new Array(2 * N).fill(0));
  const put = (i: number, j: number, b: Float64Array) => { const k = 4 * i; M[2 * i][2 * j] += b[k]; M[2 * i][2 * j + 1] += b[k + 1]; M[2 * i + 1][2 * j] += b[k + 2]; M[2 * i + 1][2 * j + 1] += b[k + 3]; };
  for (let i = 0; i < N; i++) {
    put(i, i, o.di);
    if (i > 0) put(i, i - 1, o.lo); else if (p.periodic && p.model === 'slab') put(i, N - 1, o.lo);
    if (i < N - 1) put(i, i + 1, o.up); else if (p.periodic && p.model === 'slab') put(i, 0, o.up);
  }
  return M;
}
export interface Mode { sigma: number; omega: number }
export type Parity = 'any' | 'dipole' | 'quadrupole';
/** Reduce the dense matrix to one parity under the mirror x -> 1 - x (theta -> pi - theta), which maps (A, B) to (A(1-x), -B(1-x)): dipole = A even and B odd, quadrupole = A odd and B even. */
function reduceParity(M: number[][], N: number, parity: 'dipole' | 'quadrupole'): number[][] {
  const eps = parity === 'dipole' ? 1 : -1, half = Math.floor(N / 2), mid = N % 2 === 1, cols: number[][] = [];
  for (let i = 0; i < half; i++) {
    const a = new Array(2 * N).fill(0), b = new Array(2 * N).fill(0), j = N - 1 - i;
    a[2 * i] = 1; a[2 * j] = eps; b[2 * i + 1] = 1; b[2 * j + 1] = -eps; cols.push(a, b);
  }
  if (mid) { const c = new Array(2 * N).fill(0); if (eps > 0) c[2 * half] = 1; else c[2 * half + 1] = 1; cols.push(c); }
  const MP = cols.map((c) => M.map((row) => row.reduce((s, v, k) => s + (c[k] ? v * c[k] : 0), 0)));
  return cols.map((ca) => cols.map((_, jb) => { const nn = ca.reduce((s, v) => s + v * v, 0); return MP[jb].reduce((s, v, k) => s + (ca[k] ? ca[k] * v : 0), 0) / nn; }));
}
/** All eigenvalues sorted by growth rate (highest first), optionally within one equatorial parity. */
export function modes(p: Params, parity: Parity = 'any'): Mode[] {
  let M = denseMatrix(p);
  if (parity !== 'any' && !p.periodic && p.model !== 'alpha2') M = reduceParity(M, p.N, parity);
  let ev: ReturnType<typeof eig>;
  try { ev = eig(M); } catch { const n = M.length; ev = eig(M.map((r, i) => r.map((v, j) => v * (1 + 1e-9 * Math.sin(1 + i * 7.3 + j * 3.1))))); void n; }
  return ev.map((z) => ({ sigma: z.re, omega: Math.abs(z.im) })).sort((a, b) => b.sigma - a.sigma);
}
export const leading = (p: Params, parity: Parity = 'any'): Mode => modes(p, parity)[0];

/** With Ca = 1 and Cw = D (alpha-Omega) or Ca = C (alpha-squared): the lowest |D| (or C) with a growing mode, by bisection on the leading growth rate. */
export function critical(p: Params, sign = -1, opts: { N?: number; tol?: number; max?: number; parity?: Parity } = {}): { Dc: number; omega: number; period: number; found: boolean } {
  const q: Params = { ...p, N: opts.N ?? Math.min(p.N, 90) }, tol = opts.tol ?? 1e-4, top = opts.max ?? 1e7;
  const at = (v: number) => { const r = q.model === 'alpha2' ? { ...q, Ca: v } : { ...q, Ca: 1, Cw: sign * v }; return leading(r, opts.parity ?? 'any'); };
  let lo = q.model === 'alpha2' ? 0.5 : 1, hi = lo, m = at(hi);
  while (m.sigma < 0 && hi < top) { lo = hi; hi *= 2; m = at(hi); }
  if (m.sigma < 0) return { Dc: NaN, omega: 0, period: Infinity, found: false };
  for (let it = 0; it < 60 && hi / lo - 1 > tol; it++) { const mid = Math.sqrt(lo * hi), mm = at(mid); if (mm.sigma > 0) { hi = mid; m = mm; } else lo = mid; }
  const f = at(hi);
  return { Dc: q.model === 'alpha2' ? hi : sign * hi, omega: f.omega, period: f.omega > 1e-8 ? (2 * Math.PI) / f.omega : Infinity, found: true };
}

/** Parker's plane-wave dispersion relation for the infinite slab with uniform alpha and shear G (D = alpha G, here the product): sigma(k) = -k^2 - kappa2 + sqrt(|D k| / 2) (1 + i sgn(D k)). */
export function parkerWave(D: number, k: number, kappa2 = 0): { sigma: number; omega: number; direction: number } {
  const r = Math.sqrt(Math.abs(D * k) / 2), sgn = Math.sign(D * k) || 1;
  return { sigma: -k * k - kappa2 + r, omega: sgn * r, direction: -Math.sign(D) };
}

// ---------- nonlinear time stepping ----------
/** Solve a block-tridiagonal system (I - c * L) u = rhs with 2 x 2 blocks by the block Thomas algorithm. u is overwritten into out. */
function blockSolve(o: Ops, c: number, N: number, rhs: Float64Array, out: Float64Array, work: Float64Array) {
  // work holds modified upper blocks (4N) followed by modified rhs (2N)
  const U = work.subarray(0, 4 * N), R = work.subarray(4 * N, 6 * N);
  const dg = new Float64Array(4);
  for (let i = 0; i < N; i++) {
    const k = 4 * i;
    // D_i = I - c di[i] - (-c lo[i]) * U_{i-1}
    let a = 1 - c * o.di[k], b = -c * o.di[k + 1], cc = -c * o.di[k + 2], d = 1 - c * o.di[k + 3];
    let r0 = rhs[2 * i], r1 = rhs[2 * i + 1];
    if (i > 0) {
      const l0 = -c * o.lo[k], l1 = -c * o.lo[k + 1], l2 = -c * o.lo[k + 2], l3 = -c * o.lo[k + 3], kp = 4 * (i - 1);
      const u0 = U[kp], u1 = U[kp + 1], u2 = U[kp + 2], u3 = U[kp + 3];
      a -= l0 * u0 + l1 * u2; b -= l0 * u1 + l1 * u3; cc -= l2 * u0 + l3 * u2; d -= l2 * u1 + l3 * u3;
      r0 -= l0 * R[2 * (i - 1)] + l1 * R[2 * (i - 1) + 1]; r1 -= l2 * R[2 * (i - 1)] + l3 * R[2 * (i - 1) + 1];
    }
    const det = a * d - b * cc, ia = d / det, ib = -b / det, ic = -cc / det, id = a / det;
    dg[0] = ia; dg[1] = ib; dg[2] = ic; dg[3] = id;
    R[2 * i] = ia * r0 + ib * r1; R[2 * i + 1] = ic * r0 + id * r1;
    if (i < N - 1) { const w0 = -c * o.up[k], w1 = -c * o.up[k + 1], w2 = -c * o.up[k + 2], w3 = -c * o.up[k + 3]; U[k] = ia * w0 + ib * w2; U[k + 1] = ia * w1 + ib * w3; U[k + 2] = ic * w0 + id * w2; U[k + 3] = ic * w1 + id * w3; }
  }
  out[2 * (N - 1)] = R[2 * (N - 1)]; out[2 * (N - 1) + 1] = R[2 * (N - 1) + 1];
  for (let i = N - 2; i >= 0; i--) { const k = 4 * i; out[2 * i] = R[2 * i] - (U[k] * out[2 * (i + 1)] + U[k + 1] * out[2 * (i + 1) + 1]); out[2 * i + 1] = R[2 * i + 1] - (U[k + 2] * out[2 * (i + 1)] + U[k + 3] * out[2 * (i + 1) + 1]); }
}
const applyOps = (o: Ops, N: number, u: Float64Array, out: Float64Array) => {
  for (let i = 0; i < N; i++) {
    const k = 4 * i; let r0 = o.di[k] * u[2 * i] + o.di[k + 1] * u[2 * i + 1], r1 = o.di[k + 2] * u[2 * i] + o.di[k + 3] * u[2 * i + 1];
    if (i > 0) { r0 += o.lo[k] * u[2 * i - 2] + o.lo[k + 1] * u[2 * i - 1]; r1 += o.lo[k + 2] * u[2 * i - 2] + o.lo[k + 3] * u[2 * i - 1]; }
    if (i < N - 1) { r0 += o.up[k] * u[2 * i + 2] + o.up[k + 1] * u[2 * i + 3]; r1 += o.up[k + 2] * u[2 * i + 2] + o.up[k + 3] * u[2 * i + 3]; }
    out[2 * i] = r0; out[2 * i + 1] = r1;
  }
};
export interface Run { t: number[]; x: number[]; A: Float32Array[]; B: Float32Array[]; Bmax: number[]; energy: number[]; }
/** Crank-Nicolson in time with the quenching factor taken from the previous step (second-order extrapolation). Saves `frames` snapshots. Returns early if shouldStop() is true. */
export function simulate(p: Params, tEnd: number, frames = 400, dtIn = 0, seed = 1, parity: Parity = 'dipole', shouldStop?: () => boolean, onProgress?: (f: number) => void): Run {
  if (p.periodic) throw new Error('Time stepping needs a closed domain (poles or walls), not a periodic one.');
  const N = p.N, G = makeGrid(p), nonlin = p.Beq > 0 && Number.isFinite(p.Beq);
  const rate = Math.sqrt(Math.abs(p.Ca * p.Cw) * Math.PI / 2) + Math.abs(p.Ca) * (p.model === 'alpha2' ? 1 : 0) * Math.PI + 1;
  const dt = dtIn > 0 ? dtIn : Math.min(2e-3, 0.03 / rate), steps = Math.ceil(tEnd / dt), every = Math.max(1, Math.floor(steps / frames));
  let u = new Float64Array(2 * N), un = new Float64Array(2 * N), rhs = new Float64Array(2 * N), tmp = new Float64Array(2 * N), work = new Float64Array(6 * N);
  let rnd = seed >>> 0; const rand = () => { rnd = (rnd * 1664525 + 1013904223) >>> 0; return rnd / 4294967296 - 0.5; };
  for (let i = 0; i < N; i++) {
    const x = (i + 1) / (N + 1), n = rand();
    if (p.model === 'alpha2' || parity === 'any') { u[2 * i] = 1e-3 * (0.5 * Math.sin(Math.PI * x) + 0.2 * rand()); u[2 * i + 1] = 1e-3 * (0.5 * Math.sin(2 * Math.PI * x) + 0.2 * n); }
    else if (parity === 'dipole') { u[2 * i] = 1e-3 * Math.sin(Math.PI * x); u[2 * i + 1] = 1e-3 * Math.sin(2 * Math.PI * x); }
    else { u[2 * i] = 1e-3 * Math.sin(2 * Math.PI * x); u[2 * i + 1] = 1e-3 * Math.sin(Math.PI * x); }
  }
  const run: Run = { t: [], x: G.s.map((v) => (p.model === 'sphere' ? 90 - (v * 180) / Math.PI : v)), A: [], B: [], Bmax: [], energy: [] };
  const lin = assemble({ ...p }, G), qf = new Float64Array(N).fill(1);
  const qOf = (v: Float64Array, prev: Float64Array | null) => {
    if (!nonlin) { qf.fill(1); return; }
    for (let i = 0; i < N; i++) {
      let b2: number;
      const bn = p.model === 'alpha2' ? v[2 * i] ** 2 + v[2 * i + 1] ** 2 : v[2 * i + 1] ** 2;
      if (prev) { const bp = p.model === 'alpha2' ? prev[2 * i] ** 2 + prev[2 * i + 1] ** 2 : prev[2 * i + 1] ** 2; b2 = Math.max(0, 1.5 * bn - 0.5 * bp); } else b2 = bn;
      qf[i] = 1 / (1 + b2 / (p.Beq * p.Beq));
    }
  };
  let prev: Float64Array | null = null, ops = lin;
  const snap = (t: number) => {
    run.t.push(t); const Af = new Float32Array(N), Bf = new Float32Array(N); let m = 0, e = 0;
    for (let i = 0; i < N; i++) { Af[i] = u[2 * i]; Bf[i] = u[2 * i + 1]; m = Math.max(m, Math.abs(u[2 * i + 1]), p.model === 'alpha2' ? Math.abs(u[2 * i]) : 0); e += u[2 * i + 1] ** 2 + (p.model === 'alpha2' ? u[2 * i] ** 2 : 0); }
    run.A.push(Af); run.B.push(Bf); run.Bmax.push(m); run.energy.push(e / N);
  };
  snap(0);
  for (let n = 1; n <= steps; n++) {
    qOf(u, prev); ops = nonlin ? assemble(p, G, qf) : lin;
    applyOps(ops, N, u, tmp); for (let i = 0; i < 2 * N; i++) rhs[i] = u[i] + 0.5 * dt * tmp[i];
    blockSolve(ops, 0.5 * dt, N, rhs, un, work);
    prev = u.slice(); [u, un] = [un, u];
    if (n % every === 0 || n === steps) { snap(n * dt); onProgress?.(n / steps); if (shouldStop?.()) break; }
    if (!Number.isFinite(u[0])) throw new Error('The field blew up: use a smaller time step or a larger Beq.');
  }
  return run;
}

// ---------- cycle diagnostics ----------
/** Mean period from the sign changes of a signal (full period = twice the spacing of zero crossings), ignoring the first `skip` fraction. */
export function periodFromSeries(t: number[], y: number[], skip = 0.5): number {
  const i0 = Math.floor(t.length * skip), cr: number[] = [];
  for (let i = Math.max(1, i0); i < t.length; i++) if (y[i - 1] * y[i] < 0) cr.push(t[i - 1] + (t[i] - t[i - 1]) * (y[i - 1] / (y[i - 1] - y[i])));
  if (cr.length < 3) return NaN;
  return (2 * (cr[cr.length - 1] - cr[0])) / (cr.length - 1);
}
/** Direction the toroidal-field maximum moves: sign of d(x of max |B| in the half domain)/dt over the late saved frames, as +1 (towards larger x / lower latitude for the sphere's x = latitude... see tool) or -1. */
export function migration(run: Run, half: 'first' | 'second', skip = 0.5): number {
  const N = run.x.length, lo = half === 'first' ? 0 : Math.floor(N / 2), hi = half === 'first' ? Math.floor(N / 2) : N;
  const i0 = Math.floor(run.t.length * skip); let up = 0, down = 0;
  // track the position of the strongest positive field lobe
  const pos: number[] = [];
  for (let f = i0; f < run.t.length; f++) { let bi = lo, bv = -Infinity; for (let i = lo; i < hi; i++) if (run.B[f][i] > bv) { bv = run.B[f][i]; bi = i; } pos.push(bi); }
  for (let f = 1; f < pos.length; f++) { const d = pos[f] - pos[f - 1]; if (d > 0 && d < (hi - lo) / 4) up++; else if (d < 0 && d > -(hi - lo) / 4) down++; }
  return up > down ? 1 : down > up ? -1 : 0;
}
/** Direction the pattern of B moves late in the run in the first half of the domain (the northern hemisphere of the sphere): +1 towards larger s (colatitude or x), -1 towards smaller, 0 if there is no clear drift. Found as the sideways shift (in grid cells per saved frame) that best matches B(x, t) to B(x + shift, t + dt). */
export function phaseDirection(run: Run, skip = 0.6, lo = 4, hi = Math.floor(run.x.length / 2)): number {
  const F = run.t.length, f0 = Math.floor(F * skip); if (F - f0 < 6) return 0;
  let best = 0, bs = 0, bn = 0;
  for (const sh of [-3, -2, -1, 1, 2, 3]) {
    let sum = 0, norm = 0; for (let f = f0; f < F - 1; f++) for (let i = lo; i < hi; i++) { const j = i + sh; if (j >= 0 && j < run.x.length) { sum += run.B[f][i] * run.B[f + 1][j]; norm += run.B[f][i] ** 2; } }
    if (sum / (norm || 1) > bs) { bs = sum / (norm || 1); best = Math.sign(sh); bn = norm; }
  }
  return bn > 0 && bs > 0.2 ? best : 0;
}
/** Parker-Yoshimura rule for this model: in the slab the wave moves towards -x when D > 0 and towards +x when D < 0 (x runs with the s coordinate; for the sphere s = colatitude, so D < 0 moves it towards the equator in the northern hemisphere where alpha > 0). */
export const parkerDirection = (D: number) => -Math.sign(D);
