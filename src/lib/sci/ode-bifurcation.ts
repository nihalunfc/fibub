// ODE solver upgrade: (1) pseudo-arclength continuation of equilibria in one parameter, with stability from the
// Jacobian eigenvalues and detection of fold (saddle-node), Hopf, transcritical and pitchfork points (with branch
// switching at the last two); (2) basins of attraction on a grid of start points. Plain TypeScript, no DOM.
import { jacobian, eigenvalues, classify, equilibria, type Fn, type C } from './ode.ts';

export type MakeFn = (p: number) => Fn;
export type CPoint = { p: number; x: number[]; stable: boolean; eig: C[]; tp: number };
export type SpecialKind = 'fold' | 'hopf' | 'transcritical' | 'pitchfork' | 'branch';
export type Special = { kind: SpecialKind; p: number; x: number[]; /** Hopf: angular frequency of the arriving oscillation. */ omega?: number };
export type Branch = { points: CPoint[]; specials: Special[] };

/** Solve A x = b by Gaussian elimination with partial pivoting; null if singular. */
export function solve(A: number[][], b: number[]): number[] | null {
  const n = b.length, M = A.map((r, i) => [...r, b[i]]);
  for (let c = 0; c < n; c++) {
    let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
    if (!(Math.abs(M[p][c]) > 1e-300)) return null;
    [M[c], M[p]] = [M[p], M[c]];
    for (let r = c + 1; r < n; r++) { const k = M[r][c] / M[c][c]; if (k) for (let j = c; j <= n; j++) M[r][j] -= k * M[c][j]; }
  }
  const x = new Array<number>(n).fill(0);
  for (let r = n - 1; r >= 0; r--) { let s = M[r][n]; for (let j = r + 1; j < n; j++) s -= M[r][j] * x[j]; x[r] = s / M[r][r]; }
  return x.every(Number.isFinite) ? x : null;
}

export type ContOpts = { pMin: number; pMax: number; ds?: number; dsMax?: number; dsMin?: number; maxPoints?: number; t?: number };

const dot = (a: number[], b: number[]) => a.reduce((s, v, i) => s + v * b[i], 0);
const norm = (a: number[]) => Math.hypot(...a);

class Problem {
  make: MakeFn; n: number; t: number;
  constructor(make: MakeFn, n: number, t = 0) { this.make = make; this.n = n; this.t = t; }
  F(u: number[]) { return this.make(u[this.n])(this.t, u.slice(0, this.n)); }
  /** n x (n+1) matrix [Fx | Fp]. */
  J(u: number[]): number[][] {
    const n = this.n, f = this.make(u[n]), x = u.slice(0, n), Fx = jacobian(f, this.t, x);
    const h = 1e-6 * Math.max(1, Math.abs(u[n])), fp = this.make(u[n] + h)(this.t, x), fm = this.make(u[n] - h)(this.t, x);
    return Fx.map((r, i) => [...r, (fp[i] - fm[i]) / (2 * h)]);
  }
  eig(u: number[]): C[] { return eigenvalues(jacobian(this.make(u[this.n]), this.t, u.slice(0, this.n))); }
  /** Unit tangent of the solution curve at u, pointing the same way as `prev` (any vector with positive dot). */
  tangent(u: number[], prev: number[]): number[] | null {
    const J = this.J(u), n = this.n;
    const tau = solve([...J, prev], [...new Array<number>(n).fill(0), 1]);
    if (!tau) return null;
    const s = norm(tau); return tau.map((v) => v / s);
  }
  /** Newton correction onto F = 0 with the plane constraint d.(v - pred) = 0. */
  correct(pred: number[], d: number[]): number[] | null {
    const n = this.n; let v = pred.slice();
    for (let k = 0; k < 14; k++) {
      const F = this.F(v); if (!F.every(Number.isFinite)) return null;
      const r = [...F, dot(d, v.map((a, i) => a - pred[i]))];
      const dv = solve([...this.J(v), d], r.map((a) => -a)); if (!dv) return null;
      v = v.map((a, i) => a + dv[i]);
      if (norm(dv) < 1e-11 * (1 + norm(v)) && norm(this.F(v)) < 1e-9 * (1 + norm(v))) return v;
    }
    return norm(this.F(v)) < 1e-8 * (1 + norm(v)) ? v : null;
  }
  point(u: number[], tau: number[]): CPoint {
    const eig = this.eig(u);
    return { p: u[this.n], x: u.slice(0, this.n), eig, stable: eig.every((e) => e[0] < -1e-9), tp: tau[this.n] };
  }
}

const npos = (eig: C[]) => eig.filter((e) => e[0] > 0).length;

/** Left and right null vectors of the n x n matrix A (assumed to have a one-dimensional null space). */
function nullVecs(A: number[][]): { phi: number[]; psi: number[] } {
  const n = A.length, vec = (M: number[][]) => {
    // Inverse iteration for the smallest singular direction: solve (M + eps I) y = x repeatedly.
    let x = Array.from({ length: n }, (_, i) => 1 + 0.1 * i), eps = 1e-9 * (1 + Math.max(...M.flat().map(Math.abs)));
    for (let k = 0; k < 6; k++) {
      const y = solve(M.map((r, i) => r.map((v, j) => v + (i === j ? eps : 0))), x); if (!y) break;
      const s = norm(y); x = y.map((v) => v / s);
    }
    return x;
  };
  return { phi: vec(A), psi: vec(A[0].map((_, j) => A.map((r) => r[j]))) };
}

/** Classify a branch point (zero eigenvalue with no fold) and find the direction of the second branch, if any. */
function branchPoint(P: Problem, u: number[], tau: number[]): { kind: 'transcritical' | 'pitchfork' | 'branch'; other: number[] | null } {
  const n = P.n, J = P.J(u), Fx = J.map((r) => r.slice(0, n)), { phi, psi } = nullVecs(Fx);
  const x = u.slice(0, n), p = u[n], sx = 1e-3 * (1 + norm(x)), sp = 1e-3 * (1 + Math.abs(p));
  const F = (xx: number[], pp: number) => P.make(pp)(P.t, xx);
  const add = (a: number[], b: number[], k: number) => a.map((v, i) => v + k * b[i]);
  const f0 = F(x, p), fpp = F(add(x, phi, sx), p), fmm = F(add(x, phi, -sx), p);
  const a = dot(psi, fpp.map((v, i) => (v + fmm[i] - 2 * f0[i]) / (sx * sx)));
  const gp = F(x, p + sp), gm = F(x, p - sp);
  const fxp = F(add(x, phi, sx), p + sp), fxm = F(add(x, phi, -sx), p + sp), fxp2 = F(add(x, phi, sx), p - sp), fxm2 = F(add(x, phi, -sx), p - sp);
  const b = dot(psi, fxp.map((v, i) => (v - fxm[i] - fxp2[i] + fxm2[i]) / (4 * sx * sp)));
  const c = dot(psi, gp.map((v, i) => (v + gm[i] - 2 * f0[i]) / (sp * sp)));
  const sc = Math.abs(a) + Math.abs(b) + Math.abs(c);
  if (!(sc > 0)) return { kind: 'branch', other: null };
  // Directions (alpha, beta) with a alpha^2 + 2 b alpha beta + c beta^2 = 0: angles theta mod pi.
  const R = Math.hypot((a - c) / 2, b), ph = Math.atan2(b, (a - c) / 2), rhs = -(a + c) / 2;
  const kind = Math.abs(a) < 2e-3 * (Math.abs(b) + Math.abs(c)) ? 'pitchfork' : 'transcritical';
  if (!(R > 1e-12) || Math.abs(rhs) >= R * (1 - 1e-9)) return { kind: 'branch', other: null };
  const ac = Math.acos(rhs / R), th = [(ph + ac) / 2, (ph - ac) / 2];
  const a0 = dot(phi, tau.slice(0, n)) / norm(phi) * norm(phi), b0 = tau[n], known = Math.atan2(b0, a0);
  const diff = (t: number) => { let d = (t - known) % Math.PI; if (d < 0) d += Math.PI; return Math.min(d, Math.PI - d); };
  const pick = th.sort((u1, u2) => diff(u2) - diff(u1))[0];
  if (diff(pick) < 0.05) return { kind: 'branch', other: null };
  const al = Math.cos(pick), be = Math.sin(pick), pn = norm(phi);
  const d = [...phi.map((v) => (al * v) / pn), be], s = norm(d);
  return { kind, other: d.map((v) => v / s) };
}

type Run = { pts: CPoint[]; taus: number[][]; specials: Special[]; spawn: { u: number[]; tau: number[]; kind: SpecialKind; dirs: number[][] }[] };

/** Walk along the solution curve from u (tangent tau) until p leaves [pMin, pMax]. */
function walk(P: Problem, u0: number[], tau0: number[], o: Required<Pick<ContOpts, 'pMin' | 'pMax' | 'ds' | 'dsMax' | 'dsMin' | 'maxPoints'>>, firstPoint = true): Run {
  const run: Run = { pts: [], taus: [], specials: [], spawn: [] };
  let u = u0.slice(), tau = tau0.slice(), ds = o.ds;
  if (firstPoint) { run.pts.push(P.point(u, tau)); run.taus.push(tau); }
  const n = P.n;
  const stepFrom = (uA: number[], tA: number[], s: number) => {
    const c = P.correct(uA.map((v, i) => v + s * tA[i]), tA); if (!c) return null;
    const t2 = P.tangent(c, tA); return t2 ? { u: c, tau: t2 } : null;
  };
  let guard = 0;
  while (run.pts.length < o.maxPoints && guard++ < o.maxPoints * 6) {
    const nx = stepFrom(u, tau, ds);
    if (!nx || dot(nx.tau, tau) < 0.8) { ds /= 2; if (ds < o.dsMin) break; continue; }
    const A = run.pts.length ? run.pts[run.pts.length - 1] : P.point(u, tau), Ataus = tau;
    let B = P.point(nx.u, nx.tau);
    // Leaving the parameter range: stop on the boundary.
    if (B.p < o.pMin || B.p > o.pMax) {
      const edge = B.p < o.pMin ? o.pMin : o.pMax; let lo = 0, hi = ds, best = null as ReturnType<typeof stepFrom>;
      for (let k = 0; k < 40; k++) { const mid = (lo + hi) / 2, r = stepFrom(u, tau, mid); if (!r) break; best = r; if ((r.u[n] < edge) === (A.p < edge)) lo = mid; else hi = mid; }
      const fin = best && Math.abs(best.u[n] - edge) < 1e-6 * (1 + Math.abs(edge)) ? best : null;
      if (fin) { run.pts.push(P.point(fin.u, fin.tau)); run.taus.push(fin.tau); }
      break;
    }
    const foldHere = A.tp * B.tp < 0, cA = npos(A.eig), cB = npos(B.eig);
    let handled = false;
    if (foldHere) {
      let lo = 0, hi = ds, got = nx;
      for (let k = 0; k < 40; k++) { const mid = (lo + hi) / 2, r = stepFrom(u, tau, mid); if (!r) break; if (r.tau[n] * Ataus[n] > 0) lo = mid; else hi = mid; got = r; }
      run.specials.push({ kind: 'fold', p: got.u[n], x: got.u.slice(0, n) }); handled = true;
    }
    if (!handled && cA !== cB) {
      let lo = 0, hi = ds, got = nx;
      for (let k = 0; k < 44; k++) { const mid = (lo + hi) / 2, r = stepFrom(u, tau, mid); if (!r) break; const e = P.eig(r.u); if (npos(e) === cA) lo = mid; else hi = mid; got = r; }
      const e = P.eig(got.u), crossing = e.reduce((m, c) => (Math.abs(c[0]) < Math.abs(m[0]) ? c : m), e[0]);
      const scale = Math.max(1, ...e.map((c) => Math.hypot(c[0], c[1])));
      if (Math.abs(crossing[1]) > 1e-4 * scale) run.specials.push({ kind: 'hopf', p: got.u[n], x: got.u.slice(0, n), omega: Math.abs(crossing[1]) });
      else {
        const bp = branchPoint(P, got.u, got.tau);
        run.specials.push({ kind: bp.kind, p: got.u[n], x: got.u.slice(0, n) });
        if (bp.other) run.spawn.push({ u: got.u, tau: got.tau, kind: bp.kind, dirs: [bp.other, bp.other.map((v) => -v)] });
      }
    }
    run.pts.push(B); run.taus.push(nx.tau);
    u = nx.u; tau = nx.tau;
    ds = Math.min(o.dsMax, ds * 1.35);
  }
  return run;
}

/** Interpolate the x of a branch at parameter value p, for every place it crosses p. */
function crossings(b: Branch, p: number): number[][] {
  const out: number[][] = b.points.filter((q) => Math.abs(q.p - p) < 1e-6 * (1 + Math.abs(p))).map((q) => q.x);
  for (let i = 1; i < b.points.length; i++) {
    const A = b.points[i - 1], B = b.points[i];
    if ((A.p - p) * (B.p - p) <= 0 && A.p !== B.p) { const s = (p - A.p) / (B.p - A.p); out.push(A.x.map((v, k) => v + s * (B.x[k] - v))); }
  }
  return out;
}

/**
 * Follow the equilibria of the system as the parameter moves over [pMin, pMax]. Seeds are the equilibria found by
 * Newton from `starts` at several parameter values; branch points hand over to the branches that cross there.
 */
export function continuation(make: MakeFn, n: number, starts: number[][], o: ContOpts & { pStart?: number }): { branches: Branch[]; specials: Special[] } {
  const span = o.pMax - o.pMin, opt = { pMin: o.pMin, pMax: o.pMax, ds: o.ds ?? span / 60, dsMax: o.dsMax ?? span / 25, dsMin: o.dsMin ?? span * 1e-9, maxPoints: o.maxPoints ?? 1500 };
  const P = new Problem(make, n, o.t ?? 0);
  const branches: Branch[] = [], specials: Special[] = [];
  const addSpecial = (s: Special) => { if (!specials.some((q) => q.kind === s.kind && Math.abs(q.p - s.p) < 1e-5 * (1 + span) && q.x.every((v, i) => Math.abs(v - s.x[i]) < 1e-4 * (1 + Math.abs(v))))) specials.push(s); };
  const queue: { u: number[]; tau: number[]; kind: SpecialKind }[] = [];
  const finish = (run: Run, prefix?: Run) => {
    const pts = prefix ? [...prefix.pts.slice(1).reverse(), ...run.pts] : run.pts;
    const sp = prefix ? [...prefix.specials, ...run.specials] : run.specials;
    if (pts.length < 2) return;
    branches.push({ points: pts, specials: sp });
    for (const s of sp) addSpecial(s);
    for (const r of prefix ? [prefix, run] : [run]) for (const sw of r.spawn) {
      if (specials.filter((q) => q.kind === sw.kind && Math.abs(q.p - sw.u[n]) < 1e-5 * (1 + span)).length > 1) continue;
      for (const d of sw.dirs) queue.push({ u: sw.u, tau: d, kind: sw.kind });
    }
  };
  let guard = 0;
  const drain = () => {
  while (queue.length && branches.length < 60 && guard++ < 60) {
    const q = queue.shift()!;
    const d = q.tau, delta = opt.ds * 0.6;
    const seed = P.correct(q.u.map((v, i) => v + delta * d[i]), d);
    if (!seed) continue;
    const dir = q.u.map((v, i) => seed[i] - v), s = norm(dir), t1 = dir.map((v) => v / s);
    // Skip a second branch already followed (its points are near the seed).
    if (branches.some((b) => crossings(b, seed[n]).some((x) => x.every((v, i) => Math.abs(v - seed[i]) < 1e-3 * (1 + Math.abs(v)))))) continue;
    const run = walk(P, seed, t1, opt);
    const bpPoint = P.point(q.u, t1); bpPoint.stable = run.pts[0]?.stable ?? false; bpPoint.eig = run.pts[0]?.eig ?? bpPoint.eig;
    run.pts.unshift(bpPoint);
    finish(run);
  }
  };
  const ps = [o.pStart ?? (o.pMin + o.pMax) / 2, o.pMin, o.pMax, o.pMin + span / 4, o.pMin + (3 * span) / 4];
  for (const p0 of ps) {
    if (p0 < o.pMin || p0 > o.pMax) continue;
    for (const e of equilibria(make(p0), starts, o.t ?? 0, 30)) {
      if (branches.length >= 40) break;
      if (branches.some((b) => crossings(b, p0).some((x) => x.every((v, i) => Math.abs(v - e.x[i]) < 2e-3 * (1 + Math.abs(v)))))) continue;
      const u = [...e.x, p0], t0 = P.tangent(u, [...new Array<number>(n).fill(0), 1]);
      if (!t0) continue;
      const fwd = walk(P, u, t0, opt), back = walk(P, u, t0.map((v) => -v), opt);
      finish(fwd, back); drain();
    }
  }
  // A fold that is really the vertex of a branch that has just been switched onto is the branch point itself.
  const keep = specials.filter((f) => f.kind !== 'fold' || !specials.some((q) => q.kind !== 'fold' && q.kind !== 'hopf' && Math.abs(q.p - f.p) < 1e-3 * (1 + span) && q.x.every((v, i) => Math.abs(v - f.x[i]) < 1e-2 * (1 + Math.abs(v)))));
  for (const br of branches) br.specials = br.specials.filter((f) => keep.some((k) => k.kind === f.kind && k.p === f.p));
  return { branches, specials: keep };
}

/** Pieces of a branch with constant stability, ready to draw (solid for stable, dashed for unstable). */
export function segments(b: Branch, iv: number): { stable: boolean; p: number[]; v: number[] }[] {
  const out: { stable: boolean; p: number[]; v: number[] }[] = [];
  for (let i = 0; i < b.points.length; i++) {
    const pt = b.points[i];
    const st = i === 0 && b.points.length > 1 ? b.points[1].stable : pt.stable;
    let cur = out[out.length - 1];
    if (!cur || cur.stable !== st) {
      const prev = cur; cur = { stable: st, p: [], v: [] }; out.push(cur);
      if (prev && prev.p.length) { cur.p.push(prev.p[prev.p.length - 1]); cur.v.push(prev.v[prev.v.length - 1]); }
    }
    cur.p.push(pt.p); cur.v.push(pt.x[iv]);
  }
  return out;
}

// ---------- Basins of attraction ----------

export const ESCAPES = -1, OTHER = -2;
export type BasinSetup = {
  f: Fn; n: number; ix: number; iy: number; base: number[];
  x0: number; x1: number; y0: number; y1: number; nx: number; ny: number;
  attractors: number[][]; tMax: number; h: number; t0?: number;
};

/** Integrate one start point with RK4 and say which attractor it ends on (index), ESCAPES or OTHER. */
export function basinOf(S: BasinSetup, a: number, b: number): number {
  const { f, n, ix, iy } = S, y = S.base.slice(); y[ix] = a; if (iy >= 0) y[iy] = b;
  const span = Math.max(S.x1 - S.x0, iy >= 0 ? S.y1 - S.y0 : 0), rho = 0.02 * span, big = 1e3 * Math.max(1, span, ...S.attractors.map((q) => Math.abs(q[ix]) + (iy >= 0 ? Math.abs(q[iy]) : 0)));
  const h = S.h, k1 = new Array<number>(n), tmp = new Array<number>(n);
  const steps = Math.ceil(S.tMax / h); let t = S.t0 ?? 0;
  const near = () => { for (let k = 0; k < S.attractors.length; k++) { const q = S.attractors[k]; let s = 0; for (let i = 0; i < n; i++) { const d = y[i] - q[i]; s += d * d; } if (s < rho * rho) return k; } return -3; };
  for (let st = 0; st < steps; st++) {
    if (st % 8 === 0) { const k = near(); if (k >= 0) return k; }
    const A = f(t, y); for (let i = 0; i < n; i++) { k1[i] = A[i]; tmp[i] = y[i] + 0.5 * h * A[i]; }
    const B = f(t + h / 2, tmp); for (let i = 0; i < n; i++) tmp[i] = y[i] + 0.5 * h * B[i];
    const C = f(t + h / 2, tmp); for (let i = 0; i < n; i++) tmp[i] = y[i] + h * C[i];
    const D = f(t + h, tmp);
    for (let i = 0; i < n; i++) y[i] += (h / 6) * (A[i] + 2 * B[i] + 2 * C[i] + D[i]);
    t += h;
    for (let i = 0; i < n; i++) if (!Number.isFinite(y[i]) || Math.abs(y[i]) > big) return ESCAPES;
  }
  const k = near(); return k >= 0 ? k : OTHER;
}

/** One row (j = 0 at the bottom) of the basin grid; cell centres. */
export function basinRow(S: BasinSetup, j: number): Int16Array {
  const row = new Int16Array(S.nx), b = S.iy >= 0 ? S.y0 + ((j + 0.5) / S.ny) * (S.y1 - S.y0) : 0;
  for (let i = 0; i < S.nx; i++) row[i] = basinOf(S, S.x0 + ((i + 0.5) / S.nx) * (S.x1 - S.x0), b);
  return row;
}

/** Stable equilibria in the window (plus the unstable ones, for marking), found by Newton from a grid. */
export function basinAttractors(f: Fn, S: Pick<BasinSetup, 'n' | 'ix' | 'iy' | 'base' | 'x0' | 'x1' | 'y0' | 'y1' | 't0'>): { stable: number[][]; unstable: number[][] } {
  const starts: number[][] = [], k = S.iy >= 0 ? 11 : 41;
  for (let a = 0; a < k; a++) for (let b = 0; b < (S.iy >= 0 ? k : 1); b++) {
    const s = S.base.slice(); s[S.ix] = S.x0 + ((a + 0.5) / k) * (S.x1 - S.x0); if (S.iy >= 0) s[S.iy] = S.y0 + ((b + 0.5) / k) * (S.y1 - S.y0); starts.push(s);
  }
  const eqs = equilibria(f, starts, S.t0 ?? 0, 30).filter((e) => e.x[S.ix] >= S.x0 && e.x[S.ix] <= S.x1 && (S.iy < 0 || (e.x[S.iy] >= S.y0 && e.x[S.iy] <= S.y1)));
  return { stable: eqs.filter((e) => e.stable === true).map((e) => e.x), unstable: eqs.filter((e) => e.stable !== true).map((e) => e.x) };
}

// Stroboscopic basins for a periodically forced system (a Poincare map): which long-run state does each start reach?
export type PoincareSetup = {
  f: Fn; n: number; ix: number; iy: number; base: number[]; x0: number; x1: number; y0: number; y1: number; nx: number; ny: number;
  period: number; periods: number; perStep: number; /** Variable index that is an angle (wrapped at 2 pi), or -1. */ angle: number; centres: number[][];
};
export function poincareOf(S: PoincareSetup, a: number, b: number): number {
  const { f, n } = S, y = S.base.slice(); y[S.ix] = a; y[S.iy] = b;
  const h = S.period / S.perStep, A: number[][] = [];
  let t = 0;
  const wrap = (v: number[]) => { const w = v.slice(); if (S.angle >= 0) { w[S.angle] = ((w[S.angle] % (2 * Math.PI)) + 3 * Math.PI) % (2 * Math.PI) - Math.PI; } return w; };
  const diff = (p: number[], q: number[]) => { let s = 0; for (let i = 0; i < n; i++) { let d = p[i] - q[i]; if (i === S.angle) d = ((d + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI; s += d * d; } return Math.sqrt(s); };
  const k1 = new Array<number>(n);
  for (let per = 0; per < S.periods; per++) {
    for (let s = 0; s < S.perStep; s++) {
      const P = f(t, y), tmp = y.map((v, i) => v + 0.5 * h * P[i]), Q = f(t + h / 2, tmp), tmp2 = y.map((v, i) => v + 0.5 * h * Q[i]), R = f(t + h / 2, tmp2), tmp3 = y.map((v, i) => v + h * R[i]), T = f(t + h, tmp3);
      for (let i = 0; i < n; i++) { k1[i] = (h / 6) * (P[i] + 2 * Q[i] + 2 * R[i] + T[i]); y[i] += k1[i]; if (!Number.isFinite(y[i])) return ESCAPES; }
      t += h;
    }
    if (per >= S.periods - 7) A.push(wrap(y));
  }
  const span = Math.max(S.x1 - S.x0, S.y1 - S.y0), tol = 0.04 * span;
  // A steady state is a cycle of the map with period 1, 2 or 3 (compared after the transient).
  let per = 0;
  for (let p = 1; p <= 3 && !per; p++) { let good = true; for (let i = 0; i + p < A.length; i++) if (!(diff(A[i], A[i + p]) < tol)) { good = false; break; } if (good) per = p; }
  if (!per) return OTHER;
  const cyc = A.slice(A.length - per);
  let rep = cyc[0]; for (const c of cyc) if (c[S.ix] < rep[S.ix] - 1e-9) rep = c;
  for (let k = 0; k < S.centres.length; k++) if (S.centres[k][n] === per && diff(S.centres[k], rep) < 2 * tol) return k;
  S.centres.push([...rep, per]); return S.centres.length - 1;
}
