// Path integral Monte Carlo for one particle in 1D or 2D (units hbar = m = k_B = 1): primitive and Takahashi-Imada actions,
// single-bead and staging (Levy bridge) moves, thermodynamic and centroid-virial energy estimators with blocking error bars,
// position density, imaginary-time correlation, and exact references from diagonalising the Hamiltonian on a grid. Plain TypeScript, no DOM.
// References: Ceperley, Rev. Mod. Phys. 67, 279 (1995); Herman, Bruskin and Berne, J. Chem. Phys. 76, 5150 (1982) (virial estimator);
// Takahashi and Imada, J. Phys. Soc. Jpn. 53, 3765 (1984); Pollock and Ceperley, Phys. Rev. B 30, 2555 (1984) (staging); Flyvbjerg and Petersen, J. Chem. Phys. 91, 461 (1989) (blocking).
import { parse, variables, compile, ExprError } from './expr.ts';

export class PimcError extends Error {}
export type PotKind = 'harmonic' | 'anharmonic' | 'doublewell' | 'custom';
export type PotSpec = { kind: PotKind; dim: 1 | 2; omega: number; g: number; lam: number; a: number; expr: string };
export type Pot = { V: (x: number, y: number) => number; grad: (x: number, y: number) => [number, number]; dim: 1 | 2; name: string; sep: [(x: number) => number, (x: number) => number] | null; harmonicOmega: number | null };

const num1 = (f: (x: number) => number) => f;
export function makePotential(s: PotSpec): Pot {
  const dim = s.dim;
  const w2 = s.omega * s.omega;
  let fx: (x: number) => number, dfx: (x: number) => number, fy: (y: number) => number = (y) => 0.5 * w2 * y * y, dfy: (y: number) => number = (y) => w2 * y, name: string, hom: number | null = null;
  if (s.kind === 'harmonic') { fx = (x) => 0.5 * w2 * x * x; dfx = (x) => w2 * x; name = `harmonic, ω = ${s.omega}`; hom = s.omega; }
  else if (s.kind === 'anharmonic') { const g = s.g; fx = (x) => 0.5 * x * x + g * x ** 4; dfx = (x) => x + 4 * g * x ** 3; fy = fx; dfy = dfx; name = `x²/2 + ${g} x⁴`; }
  else if (s.kind === 'doublewell') { const l = s.lam, a = s.a; fx = (x) => l * (x * x - a * a) ** 2; dfx = (x) => 4 * l * x * (x * x - a * a); fy = (y) => 0.5 * y * y; dfy = (y) => y; name = `${l}(x² − ${a}²)²`; }
  else {
    let node; try { node = parse(s.expr); } catch (e) { if (e instanceof ExprError) throw new PimcError('Potential: ' + e.message); throw e; }
    const vs = variables(node), bad = vs.filter((v) => v !== 'x' && v !== 'y'); if (bad.length) throw new PimcError(`The potential may use only x${dim === 2 ? ' and y' : ''}; "${bad[0]}" is not known.`);
    if (dim === 1 && vs.includes('y')) throw new PimcError('This potential uses y: switch to 2D, or remove y.');
    const f = compile(node, ['x', 'y']); const V = (x: number, y: number) => f([x, y]);
    const v0 = V(0.3, 0.2); if (!Number.isFinite(v0)) throw new PimcError('The potential is not a finite number at x = 0.3. Use a formula that is defined everywhere.');
    const grad = (x: number, y: number): [number, number] => { const h = 1e-5 * (1 + Math.hypot(x, y)); return [(V(x + h, y) - V(x - h, y)) / (2 * h), dim === 2 ? (V(x, y + h) - V(x, y - h)) / (2 * h) : 0]; };
    // separable test: V(x,y) - V(x,0) - V(0,y) + V(0,0) = 0 at a few points lets the exact reference work in 2D
    let sep: Pot['sep'] = null;
    if (dim === 1) sep = [(x) => V(x, 0), () => 0];
    else { let ok = true; for (const [x, y] of [[0.7, 0.4], [-1.1, 0.9], [0.3, -1.3]]) if (Math.abs(V(x, y) - V(x, 0) - V(0, y) + V(0, 0)) > 1e-9 * (1 + Math.abs(V(x, y)))) ok = false; if (ok) sep = [(x) => V(x, 0) - V(0, 0) / 2, (y) => V(0, y) - V(0, 0) / 2]; }
    return { V, grad, dim, name: `V = ${s.expr}`, sep, harmonicOmega: null };
  }
  const V = dim === 1 ? (x: number) => fx(x) : (x: number, y: number) => fx(x) + fy(y);
  return { V: (x, y) => V(x, y), grad: (x, y) => [dfx(x), dim === 2 ? dfy(y) : 0], dim, name, sep: [num1(fx), num1(fy)], harmonicOmega: hom };
}

// ---------------------------------------------------------------- random numbers
export class Rng {
  private s: number; private spare: number | null = null;
  constructor(seed: number) { this.s = (seed >>> 0) || 1; }
  next(): number { let t = (this.s += 0x6d2b79f5); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  gauss(): number { if (this.spare !== null) { const v = this.spare; this.spare = null; return v; } let u = 0; while (u === 0) u = this.next(); const r = Math.sqrt(-2 * Math.log(u)), th = 2 * Math.PI * this.next(); this.spare = r * Math.sin(th); return r * Math.cos(th); }
}

// ---------------------------------------------------------------- the simulation
export type Action = 'primitive' | 'ti';
export type Moves = 'single' | 'staging';
export type Setup = { pot: PotSpec; beta: number; P: number; action: Action; moves: Moves; stage: number; step: number; sweeps: number; equil: number; seed: number; nbins: number; range: number };
export type Series = { eth: Float64Array; evir: Float64Array; r2: Float64Array; corr: Float64Array; hist: Float64Array; nCorr: number; acc: number; accStage: number; nsamples: number; range: number; nbins: number };

export class Pimc {
  readonly pot: Pot; readonly d: number; readonly P: number; readonly tau: number; x: Float64Array; rng: Rng;
  acc = 0; tries = 0; accS = 0; triesS = 0;
  readonly s: Setup;
  constructor(setup: Setup) {
    this.s = setup; const s = setup;
    this.pot = makePotential(s.pot); this.d = this.pot.dim; this.P = s.P; this.tau = s.beta / s.P; this.rng = new Rng(s.seed);
    this.x = new Float64Array(this.P * this.d); const w = Math.sqrt(Math.min(1, this.tau * 4)) * 0.5; for (let i = 0; i < this.x.length; i++) this.x[i] = 0.2 * this.rng.gauss() + (w * 0) ;
  }
  private Vb(k: number): number { // potential at bead k including the Takahashi-Imada term
    const { x, d, pot } = this, X = x[k * d], Y = d === 2 ? x[k * d + 1] : 0, v = pot.V(X, Y);
    if (this.s.action === 'ti') { const g = pot.grad(X, Y); return v + (this.tau * this.tau / 24) * (g[0] * g[0] + g[1] * g[1]); }
    return v;
  }
  /** One sweep: a single-bead pass (or staging moves) and a centre-of-mass shift. */
  sweep() {
    const { P, d, tau, x, rng } = this, step = this.s.step;
    if (this.s.moves === 'single') {
      for (let n = 0; n < P; n++) {
        const k = Math.floor(rng.next() * P), kp = (k + 1) % P, km = (k + P - 1) % P;
        const old = [x[k * d], d === 2 ? x[k * d + 1] : 0], Vold = this.Vb(k);
        let kin0 = 0; for (let c = 0; c < d; c++) kin0 += (x[k * d + c] - x[km * d + c]) ** 2 + (x[kp * d + c] - x[k * d + c]) ** 2;
        for (let c = 0; c < d; c++) x[k * d + c] += step * (rng.next() - 0.5) * 2;
        const Vnew = this.Vb(k); let kin1 = 0; for (let c = 0; c < d; c++) kin1 += (x[k * d + c] - x[km * d + c]) ** 2 + (x[kp * d + c] - x[k * d + c]) ** 2;
        const dS = (kin1 - kin0) / (2 * tau) + tau * (Vnew - Vold); this.tries++;
        if (dS <= 0 || rng.next() < Math.exp(-dS)) this.acc++; else for (let c = 0; c < d; c++) x[k * d + c] = old[c];
      }
    } else {
      const m = Math.max(2, Math.min(this.s.stage, P)), nmoves = Math.max(1, Math.round(P / m));
      const seg: number[] = [], old = new Float64Array(m * d);
      for (let n = 0; n < nmoves; n++) {
        const j = Math.floor(rng.next() * P); let dV = 0;
        for (let i = 1; i < m; i++) { const k = (j + i) % P; dV -= this.Vb(k); for (let c = 0; c < d; c++) old[i * d + c] = x[k * d + c]; }
        const end = (j + m) % P;
        for (let i = 1; i < m; i++) {
          const k = (j + i) % P, kprev = (j + i - 1) % P, rem = m - i, sd = Math.sqrt((tau * rem) / (rem + 1));
          for (let c = 0; c < d; c++) x[k * d + c] = (rem * x[kprev * d + c] + x[end * d + c]) / (rem + 1) + sd * rng.gauss();
        }
        for (let i = 1; i < m; i++) dV += this.Vb((j + i) % P);
        this.triesS++; if (dV <= 0 || rng.next() < Math.exp(-tau * dV)) this.accS++; else for (let i = 1; i < m; i++) { const k = (j + i) % P; for (let c = 0; c < d; c++) x[k * d + c] = old[i * d + c]; }
        void seg;
      }
      // a single-bead pass keeps the ends of segments moving
      for (let n = 0; n < Math.ceil(P / 4); n++) {
        const k = Math.floor(rng.next() * P), kp = (k + 1) % P, km = (k + P - 1) % P, o = [x[k * d], d === 2 ? x[k * d + 1] : 0], Vold = this.Vb(k);
        let kin0 = 0; for (let c = 0; c < d; c++) kin0 += (x[k * d + c] - x[km * d + c]) ** 2 + (x[kp * d + c] - x[k * d + c]) ** 2;
        for (let c = 0; c < d; c++) x[k * d + c] += step * (rng.next() - 0.5) * 2;
        const Vnew = this.Vb(k); let kin1 = 0; for (let c = 0; c < d; c++) kin1 += (x[k * d + c] - x[km * d + c]) ** 2 + (x[kp * d + c] - x[k * d + c]) ** 2;
        const dS = (kin1 - kin0) / (2 * tau) + tau * (Vnew - Vold); this.tries++; if (dS <= 0 || rng.next() < Math.exp(-dS)) this.acc++; else for (let c = 0; c < d; c++) x[k * d + c] = o[c];
      }
    }
    // centre-of-mass move
    { const dx = [step * (rng.next() - 0.5) * 2, d === 2 ? step * (rng.next() - 0.5) * 2 : 0]; let dV = 0; const oldV: number[] = []; for (let k = 0; k < P; k++) oldV.push(this.Vb(k));
      for (let k = 0; k < P; k++) for (let c = 0; c < d; c++) x[k * d + c] += dx[c];
      for (let k = 0; k < P; k++) dV += this.Vb(k) - oldV[k]; this.tries++;
      if (dV <= 0 || rng.next() < Math.exp(-tau * dV)) this.acc++; else for (let k = 0; k < P; k++) for (let c = 0; c < d; c++) x[k * d + c] -= dx[c]; }
  }
  /** Energy estimators and the quantities to histogram for the current configuration. */
  measure(): { eth: number; evir: number; r2: number } {
    const { P, d, tau, x, pot } = this; let kin = 0, vsum = 0, vtd = 0; const c0 = new Array<number>(d).fill(0);
    for (let k = 0; k < P; k++) for (let c = 0; c < d; c++) c0[c] += x[k * d + c] / P;
    let vir = 0, r2 = 0;
    for (let k = 0; k < P; k++) {
      const kp = (k + 1) % P; for (let c = 0; c < d; c++) kin += (x[kp * d + c] - x[k * d + c]) ** 2;
      const X = x[k * d], Y = d === 2 ? x[k * d + 1] : 0, v = pot.V(X, Y), g = pot.grad(X, Y); vsum += v; vtd += v + (tau * tau / 8) * (g[0] * g[0] + g[1] * g[1]);
      vir += v + 0.5 * ((X - c0[0]) * g[0] + (d === 2 ? (Y - c0[1]) * g[1] : 0)); r2 += X * X + Y * Y;
    }
    const eth = (this.s.action === 'ti' ? vtd : vsum) / P + d / (2 * tau) - kin / (2 * tau * tau * P);
    return { eth, evir: d / (2 * this.s.beta) + vir / P, r2: r2 / P };
  }
}

export function run(s: Setup, hooks: { progress?: (done: number, total: number) => void; shouldStop?: () => boolean } = {}): Series {
  validate(s); const sim = new Pimc(s), n = s.sweeps, P = s.P, ns = Math.floor(P / 2) + 1;
  for (let i = 0; i < s.equil; i++) sim.sweep();
  const out: Series = { eth: new Float64Array(n), evir: new Float64Array(n), r2: new Float64Array(n), corr: new Float64Array(n * ns), hist: new Float64Array(s.nbins), nCorr: ns, acc: 0, accStage: 0, nsamples: 0, range: s.range, nbins: s.nbins };
  const d = sim.d, w = (2 * s.range) / s.nbins; let done = 0;
  for (let i = 0; i < n; i++) {
    sim.sweep(); const m = sim.measure(); out.eth[i] = m.eth; out.evir[i] = m.evir; out.r2[i] = m.r2;
    const x = sim.x; for (let k = 0; k < P; k++) { const b = Math.floor((x[k * d] + s.range) / w); if (b >= 0 && b < s.nbins) out.hist[b] += 1; }
    for (let sft = 0; sft < ns; sft++) { let c = 0; for (let k = 0; k < P; k++) c += x[k * d] * x[((k + sft) % P) * d]; out.corr[i * ns + sft] = c / P; }
    done = i + 1; if (hooks.shouldStop && (i & 255) === 255 && hooks.shouldStop()) break;
    if (hooks.progress && (i & 511) === 511) hooks.progress(i + 1, n);
  }
  out.nsamples = done; out.acc = sim.tries ? sim.acc / sim.tries : 0; out.accStage = sim.triesS ? sim.accS / sim.triesS : 0; void d;
  if (done < n) { out.eth = out.eth.slice(0, done); out.evir = out.evir.slice(0, done); out.r2 = out.r2.slice(0, done); out.corr = out.corr.slice(0, done * ns); }
  return out;
}
export function validate(s: Setup) {
  if (!(s.beta > 0) || !Number.isFinite(s.beta)) throw new PimcError('The inverse temperature β = 1/T must be a number above 0.');
  if (!Number.isInteger(s.P) || s.P < 4 || s.P > 512) throw new PimcError('Use 4 to 512 time slices.');
  if (!(s.sweeps >= 200 && s.sweeps <= 400000)) throw new PimcError('Use 200 to 400,000 sweeps.');
  if (!(s.equil >= 0)) throw new PimcError('Warm-up sweeps must be 0 or more.');
  if (!(s.step > 0)) throw new PimcError('The step size must be above 0.');
  if (s.moves === 'staging' && !(s.stage >= 2)) throw new PimcError('The staging length must be at least 2.');
  makePotential(s.pot);
}

// ---------------------------------------------------------------- statistics
/** Mean and standard error of correlated data by blocking: the largest error over block sizes that leave at least 16 blocks. Also the integrated autocorrelation time. */
export function blocking(x: ArrayLike<number>): { mean: number; err: number; tau: number } {
  let a = Array.from(x as ArrayLike<number>), n = a.length; if (n < 2) return { mean: n ? a[0] : NaN, err: NaN, tau: 1 };
  const mean = a.reduce((p, v) => p + v, 0) / n; const err0 = Math.sqrt(Math.max(0, a.reduce((p, v) => p + (v - mean) ** 2, 0) / (n - 1) / n)); let best = err0;
  while (a.length >= 32) { const b: number[] = []; for (let i = 0; i + 1 < a.length; i += 2) b.push((a[i] + a[i + 1]) / 2); a = b; const m = a.length, mu = a.reduce((p, v) => p + v, 0) / m, e = Math.sqrt(Math.max(0, a.reduce((p, v) => p + (v - mu) ** 2, 0) / (m - 1) / m)); if (m >= 16) best = Math.max(best, e); }
  return { mean, err: best, tau: err0 > 0 ? Math.max(0.5, (best / err0) ** 2 / 2) : 0.5 };
}
/** Mean and error of a column of a (n x ns) array of per-sweep vectors. */
export function columnStats(data: Float64Array, ns: number, col: number): { mean: number; err: number } { const n = data.length / ns, v = new Float64Array(n); for (let i = 0; i < n; i++) v[i] = data[i * ns + col]; const b = blocking(v); return { mean: b.mean, err: b.err }; }

// ---------------------------------------------------------------- exact references by diagonalising H on a grid
export function tqli(d: number[], e: number[], wantV: boolean): { w: number[]; z: Float64Array[] } {
  // symmetric tridiagonal QL with implicit shifts (Numerical Recipes style). d: diagonal (n), e: sub-diagonal (n-1).
  const n = d.length, dd = d.slice(), ee = [...e, 0]; const z: Float64Array[] = wantV ? Array.from({ length: n }, (_, i) => { const r = new Float64Array(n); r[i] = 1; return r; }) : [];
  for (let l = 0; l < n; l++) {
    let iter = 0, m: number;
    do {
      for (m = l; m < n - 1; m++) { const dd2 = Math.abs(dd[m]) + Math.abs(dd[m + 1]); if (Math.abs(ee[m]) <= 2.2e-16 * dd2) break; }
      if (m !== l) {
        if (iter++ === 60) throw new PimcError('The exact reference failed to converge.');
        let g = (dd[l + 1] - dd[l]) / (2 * ee[l]); let r = Math.hypot(g, 1); g = dd[m] - dd[l] + ee[l] / (g + (g >= 0 ? Math.abs(r) : -Math.abs(r)));
        let s = 1, c = 1, p = 0, i: number;
        for (i = m - 1; i >= l; i--) {
          let f = s * ee[i]; const b = c * ee[i]; r = Math.hypot(f, g); ee[i + 1] = r;
          if (r === 0) { dd[i + 1] -= p; ee[m] = 0; break; }
          s = f / r; c = g / r; g = dd[i + 1] - p; r = (dd[i] - g) * s + 2 * c * b; p = s * r; dd[i + 1] = g + p; g = c * r - b;
          if (wantV) for (let k = 0; k < n; k++) { f = z[k][i + 1]; z[k][i + 1] = s * z[k][i] + c * f; z[k][i] = c * z[k][i] - s * f; }
        }
        if (r === 0 && i >= l) continue; dd[l] -= p; ee[l] = g; ee[m] = 0;
      }
    } while (m !== l);
  }
  return { w: dd, z };
}
export type Exact1D = { x: number[]; h: number; E: number[]; psi: Float64Array[]; xmat: (m: number, n: number) => number };
export function exact1D(V: (x: number) => number, opt: { n?: number; L?: number } = {}): Exact1D {
  const nc = opt.n ?? 200; let L = opt.L ?? 0; const n = 2 * nc + 1;
  if (!L) { L = 1; while (L < 40 && V(L) < 60 && V(-L) < 60) L *= 1.15; L = Math.max(L, 3) + 1; }
  const build = (m: number) => { const h = (2 * L) / (m + 1), x = Array.from({ length: m }, (_, i) => -L + (i + 1) * h); return { h, x, dg: x.map((xx) => 1 / (h * h) + V(xx)), off: new Array(m - 1).fill(-0.5 / (h * h)) }; };
  const c = build(nc), f = build(n);
  if (f.dg.some((v) => !Number.isFinite(v))) throw new PimcError('The potential is not finite on the grid used for the exact reference.');
  // the coarse and fine grids share points (h and h/2): Richardson extrapolation of the eigenvalues removes the h^2 error
  const wc = tqli(c.dg, c.off, false).w.sort((p, q) => p - q), { w, z } = tqli(f.dg, f.off, true), h = f.h, x = f.x;
  const order = w.map((v, i) => i).sort((p, q) => w[p] - w[q]), keep = Math.min(60, nc);
  const E = order.slice(0, keep).map((i, k) => w[i] + (w[i] - wc[k]) / 3), psi = order.slice(0, keep).map((i) => { const v = new Float64Array(n); let nm = 0; for (let k = 0; k < n; k++) { v[k] = z[k][i]; nm += v[k] * v[k]; } nm = Math.sqrt(nm * h); for (let k = 0; k < n; k++) v[k] /= nm; return v; });
  const xmat = (a: number, b: number) => { let s = 0; for (let k = 0; k < n; k++) s += psi[a][k] * x[k] * psi[b][k]; return s * h; };
  return { x, h, E, psi, xmat };
}
export type Reference = { E0: number; gap: number; energy: (beta: number) => number; density: (beta: number, xs: number[]) => number[]; corr: (beta: number, s: number) => number; note: string };
/** Exact thermal energy, density (along x), imaginary-time correlation of x and level data, if the potential is separable (or 1D). */
export function reference(pot: Pot, dim: 1 | 2): Reference | null {
  if (!pot.sep) return null;
  const ex = exact1D(pot.sep[0]), ey = dim === 2 ? exact1D(pot.sep[1]) : null;
  const Ex = ex.E, Ey = ey ? ey.E : [0];
  const part = (E: number[], beta: number) => { const e0 = E[0]; let Z = 0, U = 0; for (const e of E) { const w = Math.exp(-beta * (e - e0)); Z += w; U += w * e; } return { Z, U, e0 }; };
  const energy = (beta: number) => { const a = part(Ex, beta), b = part(Ey, beta); return a.U / a.Z + b.U / b.Z; };
  const density = (beta: number, xs: number[]) => { const e0 = Ex[0]; let Z = 0; const w = Ex.map((e) => Math.exp(-beta * (e - e0))); for (const v of w) Z += v;
    return xs.map((xx) => { let t = 0; const k = (xx - ex.x[0]) / ex.h; const i0 = Math.floor(k), f = k - i0; if (i0 < 0 || i0 + 1 >= ex.x.length) return 0; for (let n = 0; n < Ex.length; n++) { const p = ex.psi[n][i0] * (1 - f) + ex.psi[n][i0 + 1] * f; t += w[n] * p * p; } return t / Z; }); };
  const nlev = Math.min(30, Ex.length); const X: number[][] = []; for (let a = 0; a < nlev; a++) { X.push([]); for (let b = 0; b < nlev; b++) X[a].push(ex.xmat(a, b)); }
  const corr = (beta: number, s: number) => { const e0 = Ex[0]; let Z = 0, c = 0, m1 = 0; for (let a = 0; a < nlev; a++) Z += Math.exp(-beta * (Ex[a] - e0));
    for (let a = 0; a < nlev; a++) for (let b = 0; b < nlev; b++) c += Math.exp(-(beta - s) * (Ex[a] - e0) - s * (Ex[b] - e0)) * X[a][b] * X[a][b];
    for (let a = 0; a < nlev; a++) m1 += Math.exp(-beta * (Ex[a] - e0)) * X[a][a]; return c / Z - (m1 / Z) ** 2; };
  const gap = Ex[1] - Ex[0];
  return { E0: Ex[0] + Ey[0], gap: dim === 2 && ey ? Math.min(gap, Ey[1] - Ey[0]) : gap, energy, density, corr, note: dim === 2 ? 'Exact values come from diagonalising the x and y parts separately (the potential is separable).' : 'Exact values come from diagonalising H on a grid (401 points, extrapolated in the grid spacing).' };
}
/** Exact thermal energy of the discretised harmonic chain (primitive action): what the thermodynamic estimator converges to for a given P. */
export function harmonicChainEnergy(beta: number, P: number, omega = 1, d = 1): number {
  const tau = beta / P; let s = 0; for (let j = 0; j < P; j++) s += 1 / (4 * Math.sin((Math.PI * j) / P) ** 2 + (tau * omega) ** 2);
  return (d * tau * omega * omega * s) / P;
}
/** The same for the Takahashi-Imada action (potential x^2/2 + tau^2 x^2/24, so the effective frequency depends on tau). */
export function harmonicChainEnergyTI(beta: number, P: number, d = 1): number {
  const tau = beta / P; let s = 0; for (let j = 0; j < P; j++) s += (2 * tau + (tau ** 3) / 3) / (4 * Math.sin((Math.PI * j) / P) ** 2 + tau * tau + tau ** 4 / 12);
  return (d * s) / (2 * P);
}
export const harmonicExact = (beta: number, omega = 1, d = 1) => (d * omega) / 2 / Math.tanh((beta * omega) / 2);

/** Fit A exp(-gap s) to the correlation by a straight line through log C on the window where C is positive and well above its error. */
export function fitGap(s: number[], c: number[], err: number[]): { gap: number; amp: number; from: number; to: number } | null {
  const pts: { s: number; y: number; w: number }[] = [];
  for (let i = 0; i < s.length; i++) if (c[i] > 0 && c[i] > 5 * (err[i] || 0)) pts.push({ s: s[i], y: Math.log(c[i]), w: 1 / Math.max(1e-12, (err[i] || 1e-6) / c[i]) ** 2 });
  const use = pts.filter((p) => p.s > 0 && p.s <= s[s.length - 1] * 0.5 + 1e-12 && p.s >= s[s.length - 1] * 0.08); if (use.length < 3) return null;
  let sw = 0, sx = 0, sy = 0, sxx = 0, sxy = 0; for (const p of use) { sw += p.w; sx += p.w * p.s; sy += p.w * p.y; sxx += p.w * p.s * p.s; sxy += p.w * p.s * p.y; }
  const den = sw * sxx - sx * sx; if (!(Math.abs(den) > 0)) return null; const slope = (sw * sxy - sx * sy) / den, icpt = (sy - slope * sx) / sw;
  return { gap: -slope, amp: Math.exp(icpt), from: use[0].s, to: use[use.length - 1].s };
}
/** Weighted straight-line fit y = a + b t with the error of a. */
export function lineFit(t: number[], y: number[], e: number[]): { a: number; b: number; ea: number } {
  let sw = 0, sx = 0, sy = 0, sxx = 0, sxy = 0; for (let i = 0; i < t.length; i++) { const w = 1 / Math.max(1e-300, e[i] * e[i]); sw += w; sx += w * t[i]; sy += w * y[i]; sxx += w * t[i] * t[i]; sxy += w * t[i] * y[i]; }
  const den = sw * sxx - sx * sx, b = (sw * sxy - sx * sy) / den, a = (sy - b * sx) / sw; return { a, b, ea: Math.sqrt(sxx / den) };
}

export const POT_PRESETS: { id: string; name: string; spec: Partial<PotSpec>; beta: number; P: number; action: Action; moves: Moves; sweeps: number; range: number; blurb: string }[] = [
  { id: 'sho', name: 'Harmonic oscillator, T = 0.5', spec: { kind: 'harmonic', dim: 1, omega: 1 }, beta: 2, P: 32, action: 'primitive', moves: 'staging', sweeps: 20000, range: 4, blurb: 'ω = 1. Exact energy (1/2) coth(β/2) = 0.6565; the thermodynamic and virial estimators should agree with it up to a Trotter error that falls as 1/P².' },
  { id: 'sho-cold', name: 'Harmonic oscillator, near ground state', spec: { kind: 'harmonic', dim: 1, omega: 1 }, beta: 8, P: 64, action: 'ti', moves: 'staging', sweeps: 20000, range: 4, blurb: 'At β = 8 the path is in the ground state: ⟨E⟩ → 1/2 and the density is the Gaussian |ψ₀|².' },
  { id: 'sho2d', name: '2D harmonic oscillator', spec: { kind: 'harmonic', dim: 2, omega: 1 }, beta: 4, P: 48, action: 'primitive', moves: 'staging', sweeps: 20000, range: 4, blurb: 'Two independent oscillators: ⟨E⟩ = coth(β/2).' },
  { id: 'anharm', name: 'Anharmonic oscillator x²/2 + 0.1 x⁴', spec: { kind: 'anharmonic', dim: 1, g: 0.1 }, beta: 6, P: 48, action: 'ti', moves: 'staging', sweeps: 20000, range: 4.5, blurb: 'The ground-state energy of x²/2 + 0.1x⁴ is 0.5591 (exact diagonalisation).' },
  { id: 'dw', name: 'Double well 2(x² − 1)²', spec: { kind: 'doublewell', dim: 1, lam: 2, a: 1 }, beta: 6, P: 64, action: 'ti', moves: 'staging', sweeps: 30000, range: 2.5, blurb: 'Two wells, barrier height 2. The imaginary-time correlation of x decays at the tunnelling gap E₁ − E₀.' },
  { id: 'dw-deep', name: 'Deeper double well 4(x² − 1)²', spec: { kind: 'doublewell', dim: 1, lam: 4, a: 1 }, beta: 8, P: 64, action: 'ti', moves: 'staging', sweeps: 30000, range: 2.5, blurb: 'Barrier height 4: the tunnelling splitting is much smaller than at barrier 2.' },
  { id: 'custom', name: 'Your own potential', spec: { kind: 'custom', dim: 1, expr: 'x^2/2 + cos(3*x)/2' }, beta: 4, P: 48, action: 'ti', moves: 'staging', sweeps: 20000, range: 4, blurb: 'Type V(x) (or V(x, y) in 2D). The exact comparison is computed whenever V is a function of x alone or separable in x and y.' },
];
