// Continuation solver: equilibria of a system of ODEs dx/dt = f(x, p) followed along a parameter by pseudo-arclength
// continuation, with stability from the Jacobian's eigenvalues, detection and location of folds (limit points), Hopf
// points (with the first Lyapunov coefficient) and branch points, branch switching at a branch point, and
// two-parameter continuation of fold and Hopf curves with cusp, Bogdanov-Takens and generalised Hopf points.
// Plain TypeScript, no DOM.
import { parse, compile, variables, type Node } from './expr.ts';
import { eig, svd } from './mode-decomposition.ts';

// ---------------------------------------------------------------- the system

export interface System { vars: string[]; params: string[]; pvals: number[]; n: number; f: (x: ArrayLike<number>, p: ArrayLike<number>) => number[]; text: string }

/** Equations one per line, written x' = ..., dx/dt = ... or x_dot = ...; parameters as "a = 1, b = 2.5" (names without a value are an error). */
export function parseSystem(eqText: string, paramText: string): System {
  const lines = eqText.split(/\n|;/).map((l) => l.trim()).filter((l) => l && !l.startsWith('#'));
  if (!lines.length) throw new Error('Type the equations, one per line, such as x\' = y.');
  if (lines.length > 4) throw new Error('At most four equations.');
  const vars: string[] = [], rhs: Node[] = [];
  for (const l of lines) {
    const m = /^\s*(?:d\s*)?([A-Za-z_Ͱ-Ͽ][\wͰ-Ͽ]*)\s*(?:'|′|\/\s*dt|_dot|̇)\s*=\s*(.+)$/.exec(l) ?? /^\s*d([A-Za-z_Ͱ-Ͽ][\wͰ-Ͽ]*)\s*\/\s*dt\s*=\s*(.+)$/.exec(l);
    if (!m) throw new Error(`Write each equation as x' = ... (not "${l}").`);
    if (vars.includes(m[1])) throw new Error(`The variable ${m[1]} has two equations.`);
    vars.push(m[1]);
    try { rhs.push(parse(m[2])); } catch (e) { throw new Error(`In the equation for ${m[1]}: ${(e as Error).message}.`); }
  }
  const given: Record<string, number> = {}, order: string[] = [];
  for (const part of paramText.split(/[,;\n]/)) {
    if (!part.trim()) continue;
    const m = /^\s*([A-Za-z_Ͱ-Ͽ][\wͰ-Ͽ]*)\s*=\s*(.+)$/.exec(part);
    if (!m) throw new Error(`Write parameters as name = value (not "${part.trim()}").`);
    let v: number; try { v = compile(parse(m[2]), [])([]); } catch { v = NaN; }
    if (!Number.isFinite(v)) throw new Error(`The value of ${m[1]} must be a number (not "${m[2].trim()}").`);
    given[m[1]] = v; order.push(m[1]);
  }
  const used: string[] = [];
  rhs.forEach((r) => variables(r).forEach((v) => { if (!vars.includes(v) && !used.includes(v)) used.push(v); }));
  const params = [...order.filter((p) => used.includes(p) || true), ...used.filter((p) => !(p in given))];
  const missing = used.filter((p) => !(p in given));
  if (missing.length) throw new Error(`Give a value for ${missing.join(', ')} in the parameters box, for example ${missing[0]} = 1.`);
  const uniq = [...new Set(params)];
  if (!uniq.length) throw new Error('The system needs at least one parameter to continue in (for example a in x\' = a - x^2).');
  const names = [...vars, ...uniq], fns = rhs.map((r) => compile(r, names)), n = vars.length;
  const buf = new Float64Array(names.length);
  const f = (x: ArrayLike<number>, p: ArrayLike<number>) => { for (let i = 0; i < n; i++) buf[i] = x[i]; for (let i = 0; i < uniq.length; i++) buf[n + i] = p[i]; return fns.map((g) => g(buf)); };
  return { vars, params: uniq, pvals: uniq.map((p) => given[p]), n, f, text: lines.join('\n') };
}

// ---------------------------------------------------------------- small linear algebra

type V = number[]; type M = number[][];
export function solve(A: M, b: V): V | null {
  const n = A.length, a = A.map((r, i) => [...r, b[i]]);
  for (let c = 0; c < n; c++) {
    let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(a[r][c]) > Math.abs(a[p][c])) p = r;
    if (Math.abs(a[p][c]) < 1e-300) return null;
    [a[c], a[p]] = [a[p], a[c]];
    for (let r = c + 1; r < n; r++) { const f = a[r][c] / a[c][c]; if (f !== 0) for (let j = c; j <= n; j++) a[r][j] -= f * a[c][j]; }
  }
  const x = new Array<number>(n);
  for (let r = n - 1; r >= 0; r--) { let s = a[r][n]; for (let j = r + 1; j < n; j++) s -= a[r][j] * x[j]; x[r] = s / a[r][r]; }
  return x.every(Number.isFinite) ? x : null;
}
export function det(A: M): number {
  const n = A.length, a = A.map((r) => [...r]); let d = 1;
  for (let c = 0; c < n; c++) {
    let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(a[r][c]) > Math.abs(a[p][c])) p = r;
    if (a[p][c] === 0) return 0;
    if (p !== c) { [a[c], a[p]] = [a[p], a[c]]; d = -d; }
    d *= a[c][c];
    for (let r = c + 1; r < n; r++) { const f = a[r][c] / a[c][c]; for (let j = c; j < n; j++) a[r][j] -= f * a[c][j]; }
  }
  return d;
}
const dot = (a: V, b: V) => a.reduce((s, v, i) => s + v * b[i], 0);
const norm = (a: V) => Math.sqrt(dot(a, a));
const sub = (a: V, b: V) => a.map((v, i) => v - b[i]);
const axpy = (a: V, k: number, b: V) => a.map((v, i) => v + k * b[i]);
const scale = (v: number) => Math.max(1, Math.abs(v));

// ---------------------------------------------------------------- derivatives

export function fx(sys: System, x: V, p: V): M {
  const n = sys.n, J: M = Array.from({ length: n }, () => new Array<number>(n).fill(0));
  for (let j = 0; j < n; j++) {
    const h = 1e-3 * scale(x[j]), xp = x.slice();
    const g = (d: number) => { xp[j] = x[j] + d; return sys.f(xp, p); };
    const a = g(h), b = g(-h), c = g(2 * h), d = g(-2 * h);
    for (let i = 0; i < n; i++) J[i][j] = (8 * (a[i] - b[i]) - (c[i] - d[i])) / (12 * h);
  }
  return J;
}
export function fp(sys: System, x: V, p: V, k: number): V {
  const h = 1e-3 * scale(p[k]), pp = p.slice();
  const g = (d: number) => { pp[k] = p[k] + d; return sys.f(x, pp); };
  const a = g(h), b = g(-h), c = g(2 * h), d = g(-2 * h);
  return a.map((_, i) => (8 * (a[i] - b[i]) - (c[i] - d[i])) / (12 * h));
}

/** Newton's method for f(x, p) = 0 from x0. */
export function newtonEquilibrium(sys: System, x0: V, p: V, tol = 1e-12): { x: V; ok: boolean } {
  let x = x0.slice();
  for (let it = 0; it < 60; it++) {
    const F = sys.f(x, p), r = norm(F);
    if (!Number.isFinite(r)) return { x, ok: false };
    if (r < tol * scale(norm(x))) return { x, ok: true };
    const d = solve(fx(sys, x, p), F.map((v) => -v));
    if (!d) return { x, ok: false };
    let lam = 1;
    for (let k = 0; k < 20; k++) { const xn = axpy(x, lam, d), rn = norm(sys.f(xn, p)); if (Number.isFinite(rn) && rn < r) break; lam /= 2; }
    x = axpy(x, lam, d);
  }
  return { x, ok: norm(sys.f(x, p)) < 1e-9 * scale(norm(x)) };
}

// ---------------------------------------------------------------- pseudo-arclength continuation of G(u) = 0

export interface Problem { m: number; G: (u: V) => V; J: (u: V) => M; onAccept?: (u: V) => void }
export interface ContOptions { h0: number; hmin: number; hmax: number; maxPts: number; stop: (u: V) => boolean; tol?: number }
export interface Event { kind: string; u: V; t: V; index: number }
export interface Tests { (u: V, t: V): number[] } // test function values; a sign change between steps is an event
export interface ContResult { u: V[]; t: V[]; events: Event[]; stopped: string }

function tangentOf(prob: Problem, u: V, prev: V): V | null {
  const J = prob.J(u), m = prob.m, A: M = [...J.map((r) => r.slice()), prev.slice()], rhs = new Array<number>(m + 1).fill(0); rhs[m] = 1;
  const t = solve(A, rhs); if (!t) return null;
  const nn = norm(t); return t.map((v) => v / nn);
}

/** Corrector from the predictor u + h t, constraint t.(u' - u) = h. Returns null if it fails. */
function step(prob: Problem, u: V, t: V, h: number, tol: number): { u: V; its: number } | null {
  let w = axpy(u, h, t);
  for (let it = 0; it < 10; it++) {
    const g = prob.G(w), con = dot(t, sub(w, u)) - h;
    if (!Number.isFinite(dot(g, g) + con * con)) return null;
    const J = prob.J(w), A: M = [...J.map((r) => r.slice()), t.slice()], d = solve(A, [...g, con].map((v) => -v));
    if (!d) return null;
    w = w.map((v, i) => v + d[i]);
    if (norm(d) <= tol * scale(norm(w))) return { u: w, its: it + 1 };
  }
  return null;
}

/** Follow G(u) = 0 from u0 (already on the curve) along the direction t0. Events are located by bisection in the step length. */
export function continueCurve(prob: Problem, u0: V, t0: V, o: ContOptions, tests?: Tests, kinds?: (i: number, before: number[], after: number[]) => string | null): ContResult {
  const tol = o.tol ?? 1e-9;
  const us: V[] = [u0], ts: V[] = [t0], events: Event[] = [];
  let u = u0, t = t0, h = o.h0, tf = tests ? tests(u, t) : [], stopped = 'maximum number of points';
  prob.onAccept?.(u);
  for (let k = 0; k < o.maxPts; k++) {
    let s = step(prob, u, t, h, tol);
    while (!s && h > o.hmin) { h /= 2; s = step(prob, u, t, h, tol); }
    if (!s) { stopped = 'the step size became too small (the curve may have ended or turned sharply)'; break; }
    let tn = tangentOf(prob, s.u, t);
    if (!tn || dot(tn, t) < 0.3) { // jumped: retry smaller
      if (h <= o.hmin * 2) { stopped = 'the branch could not be followed further'; break; }
      h /= 2; continue;
    }
    if (dot(tn, t) < 0) tn = tn.map((v) => -v);
    // events
    if (tests) {
      const tf2 = tests(s.u, tn);
      const hits: number[] = []; tf2.forEach((v, i) => { if (Number.isFinite(v) && Number.isFinite(tf[i]) && ((tf[i] < 0 && v > 0) || (tf[i] > 0 && v < 0))) hits.push(i); });
      for (const i of hits) {
        const kind = kinds ? kinds(i, tf, tf2) : `T${i}`;
        if (!kind) continue;
        let a = 0, b = h, fa = tf[i]; let best: { u: V; t: V } | null = null;
        for (let b2 = 0; b2 < 60; b2++) {
          const mid = (a + b) / 2, r = step(prob, u, t, mid, tol * 1e-2); if (!r) break;
          const tm = tangentOf(prob, r.u, t) ?? tn, tfm = tests(r.u, dot(tm, t) < 0 ? tm.map((v) => -v) : tm);
          best = { u: r.u, t: dot(tm, t) < 0 ? tm.map((v) => -v) : tm };
          if (!Number.isFinite(tfm[i])) break;
          if ((tfm[i] < 0) === (fa < 0)) { a = mid; fa = tfm[i]; } else b = mid;
          if (b - a < 1e-13 * Math.max(1, h)) break;
        }
        if (best) events.push({ kind, u: best.u, t: best.t, index: us.length });
      }
      tf = tf2;
    }
    us.push(s.u); ts.push(tn); u = s.u; t = tn;
    prob.onAccept?.(u);
    if (o.stop(u)) { stopped = 'reached the end of the range'; break; }
    if (s.its <= 3) h = Math.min(o.hmax, h * 1.4); else if (s.its >= 6) h = Math.max(o.hmin, h / 1.6);
  }
  return { u: us, t: ts, events, stopped };
}

// ---------------------------------------------------------------- equilibrium branches (one parameter)

export interface BranchPoint { p: number; x: number[]; eig: { re: number; im: number }[]; unstable: number; stable: boolean }
export interface Special { type: 'LP' | 'H' | 'BP'; p: number; x: number[]; omega?: number; l1?: number; eig: { re: number; im: number }[]; unstable: number }
export interface Branch { points: BranchPoint[]; specials: Special[]; stopped: string; extra?: Branch[] }

export function eigenvalues(J: M): { re: number; im: number }[] { return J.length === 1 ? [{ re: J[0][0], im: 0 }] : eig(J).values; }
const countUnstable = (e: { re: number }[]) => e.filter((z) => z.re > 1e-9).length;

/** Left and right null vectors (smallest singular value) of a square matrix. */
export function nullVectors(A: M): { v: V; w: V; sigma: number } {
  const { U, S, V } = svd(A), k = S.length - 1;
  return { v: Array.from(V[k]), w: Array.from(U[k]), sigma: S[k] };
}

/** A singular Jacobian is a fold when the left null vector w has w.f_p different from zero, a branch point when it is zero. */
export function isFold(sys: System, x: V, p: V, ip: number): boolean {
  const J = fx(sys, x, p), { w } = nullVectors(J), c = fp(sys, x, p, ip);
  return Math.abs(dot(w, c)) > 1e-4 * (1 + norm(J.flat()));
}

/** First Lyapunov coefficient of a Hopf point (Kuznetsov 2004, Elements of Applied Bifurcation Theory, 3rd ed., formula 3.20). */
export function lyapunov1(sys: System, x: V, p: V): { l1: number; omega: number } | null {
  const n = sys.n; if (n < 2) return null;
  const A = fx(sys, x, p), { values, vectors } = eig(A);
  let k = -1, best = Infinity;
  values.forEach((z, i) => { if (z.im > 1e-8 && Math.abs(z.re) < best) { best = Math.abs(z.re); k = i; } });
  if (k < 0) return null;
  const omega = values[k].im, q = vectors[k];
  // left eigenvector p with A^T p = -i omega p : the conjugate of the right eigenvector of A^T for +i omega
  const AT = A[0].map((_, j) => A.map((r) => r[j])), eT = eig(AT); let kk = -1, b2 = Infinity;
  eT.values.forEach((z, i) => { const d = Math.hypot(z.re - 0, z.im - omega); if (d < b2) { b2 = d; kk = i; } });
  const pv = eT.vectors[kk].map((z) => ({ re: z.re, im: -z.im })); // conj of eigenvector of A^T for +i omega gives A^T p = -i omega p
  const cm = (a: { re: number; im: number }, b: { re: number; im: number }) => ({ re: a.re * b.re - a.im * b.im, im: a.re * b.im + a.im * b.re });
  const cdot = (a: { re: number; im: number }[], b: { re: number; im: number }[]) => a.reduce((s, z, i) => { const c = cm({ re: z.re, im: -z.im }, b[i]); return { re: s.re + c.re, im: s.im + c.im }; }, { re: 0, im: 0 }); // <a,b> = sum conj(a) b
  const qn = Math.sqrt(cdot(q, q).re); const qq = q.map((z) => ({ re: z.re / qn, im: z.im / qn }));
  const s = cdot(pv, qq), sd = s.re * s.re + s.im * s.im;
  // scale p so that <p,q> = 1: <p',q> = conj(c) <p,q> = 1 with p' = c p -> c = 1/conj(<p,q>)
  const cc = { re: s.re / sd, im: s.im / sd }; // c = 1/conj(s) = s/|s|^2
  const pp = pv.map((z) => cm(cc, z));
  // multilinear forms by finite differences along real directions
  const hB = 1e-3 * scale(norm(x)), hC = 1e-2 * scale(norm(x));
  const Breal = (u: V, v: V): V => { const a = sys.f(axpy(axpy(x, hB, u), hB, v), p), b = sys.f(axpy(axpy(x, hB, u), -hB, v), p), c = sys.f(axpy(axpy(x, -hB, u), hB, v), p), d = sys.f(axpy(axpy(x, -hB, u), -hB, v), p); return a.map((_, i) => (a[i] - b[i] - c[i] + d[i]) / (4 * hB * hB)); };
  type C = { re: number; im: number };
  const B = (a: C[], b: C[]): C[] => { const ar = a.map((z) => z.re), ai = a.map((z) => z.im), br = b.map((z) => z.re), bi = b.map((z) => z.im); const rr = Breal(ar, br), ii = Breal(ai, bi), ri = Breal(ar, bi), ir = Breal(ai, br); return rr.map((_, i) => ({ re: rr[i] - ii[i], im: ri[i] + ir[i] })); };
  const Creal = (u: V, v: V, w: V): V => { const out = new Array<number>(n).fill(0); for (const s1 of [1, -1]) for (const s2 of [1, -1]) for (const s3 of [1, -1]) { const y = sys.f(axpy(axpy(axpy(x, s1 * hC, u), s2 * hC, v), s3 * hC, w), p); y.forEach((val, i) => { out[i] += s1 * s2 * s3 * val; }); } return out.map((v2) => v2 / (8 * hC ** 3)); };
  const Cc = (a: C[], b: C[], c: C[]): C[] => {
    const parts = (z: C[]) => [z.map((e) => e.re), z.map((e) => e.im)];
    const [ar, ai] = parts(a), [br, bi] = parts(b), [cr, ci] = parts(c); const re = new Array(n).fill(0), im = new Array(n).fill(0);
    const add = (A2: V, B2: V, C2: V, sr: number, si: number) => { const r = Creal(A2, B2, C2); r.forEach((v, i) => { re[i] += sr * v; im[i] += si * v; }); };
    // trilinear expansion over real and imaginary parts: i^(number of imaginary factors)
    const pick = [[ar, ai], [br, bi], [cr, ci]];
    for (let m = 0; m < 8; m++) { const bits = [m & 1, (m >> 1) & 1, (m >> 2) & 1], nim = bits[0] + bits[1] + bits[2]; add(pick[0][bits[0]], pick[1][bits[1]], pick[2][bits[2]], [1, 0, -1, 0][nim % 4], [0, 1, 0, -1][nim % 4]); }
    return re.map((_, i) => ({ re: re[i], im: im[i] }));
  };
  const qbar = qq.map((z) => ({ re: z.re, im: -z.im }));
  const cmat = (shift: C): { re: M; im: M } => ({ re: A.map((r, i) => r.map((v, j) => (i === j ? shift.re : 0) - v)), im: A.map((r, i) => r.map((_, j) => (i === j ? shift.im : 0))) }); // shift I - A
  const csol = (S: { re: M; im: M }, b: C[]): C[] | null => { // solve (Sre + i Sim) z = b through the real 2n system
    const N = b.length, R: M = Array.from({ length: 2 * N }, (_, i) => Array.from({ length: 2 * N }, (_, j) => (i < N ? (j < N ? S.re[i][j] : -S.im[i][j - N]) : (j < N ? S.im[i - N][j] : S.re[i - N][j - N]))));
    const s2 = solve(R, [...b.map((z) => z.re), ...b.map((z) => z.im)]); return s2 ? Array.from({ length: N }, (_, i) => ({ re: s2[i], im: s2[N + i] })) : null;
  };
  const Bqqb = B(qq, qbar), Bqq = B(qq, qq);
  const w1 = csol(cmat({ re: 0, im: 0 }), Bqqb.map((z) => ({ re: -z.re, im: -z.im }))); // A^-1 B = -(0 I - A)^-1 B ... (0I - A) z = B => z = -A^-1 B ; so A^-1 B = -z
  const w2 = csol(cmat({ re: 0, im: 2 * omega }), Bqq);
  if (!w1 || !w2) return null;
  const A1B = w1; // = A^-1 B(q, qbar)
  const t1 = cdot(pp, Cc(qq, qq, qbar)), t2 = cdot(pp, B(qq, A1B)), t3 = cdot(pp, B(qbar, w2));
  const l1 = (t1.re - 2 * t2.re + t3.re) / (2 * omega);
  return Number.isFinite(l1) ? { l1, omega } : null;
}

export interface BranchOptions { index: number; pmin: number; pmax: number; maxPts?: number; hmax?: number; followBranchPoints?: boolean }

/** Follow an equilibrium branch in parameter number `index` from the equilibrium near x0 at the current parameter values, both ways. */
export function continueEquilibria(sys: System, x0: V, pvals: V, o: BranchOptions): Branch {
  const n = sys.n, ip = o.index, lo = Math.min(o.pmin, o.pmax), hi = Math.max(o.pmin, o.pmax);
  const nw = newtonEquilibrium(sys, x0, pvals);
  if (!nw.ok) throw new Error('No equilibrium was found near the starting state at these parameter values: try another starting state, or one nearer an equilibrium.');
  const P = (u: V) => { const p = pvals.slice(); p[ip] = u[n]; return p; };
  const prob: Problem = {
    m: n, G: (u) => sys.f(u.slice(0, n), P(u)),
    J: (u) => { const p = P(u), J = fx(sys, u.slice(0, n), p), c = fp(sys, u.slice(0, n), p, ip); return J.map((r, i) => [...r, c[i]]); },
  };
  const range = hi - lo || 1;
  const stop = (u: V) => u[n] < lo || u[n] > hi || u.slice(0, n).some((v) => Math.abs(v) > 1e7);
  const copt: ContOptions = { h0: range / 200, hmin: range * 1e-9, hmax: o.hmax ?? range / 25, maxPts: o.maxPts ?? 2500, stop };
  const tests: Tests = (u, t) => {
    const p = P(u), A = fx(sys, u.slice(0, n), p), e = eigenvalues(A);
    // Hopf test: real part of the complex pair nearest the imaginary axis (NaN when there is none)
    let hv = NaN, bd = Infinity; for (const z of e) if (Math.abs(z.im) > 1e-7 * (1 + Math.abs(z.re)) && Math.abs(z.re) < bd) { bd = Math.abs(z.re); hv = z.re; }
    return [t[n], det(A) * (n % 2 ? 1 : 1), hv];
  };
  const kinds = (i: number, a: number[], b: number[]): string | null => {
    if (i === 0) return 'LP';
    if (i === 1) return (a[0] < 0) !== (b[0] < 0) ? null : 'BP'; // a fold also changes the sign of det
    return 'H';
  };
  const u0 = [...nw.x, pvals[ip]];
  let t0 = tangentOf(prob, u0, [...new Array(n).fill(0), 1]);
  if (!t0) { const p2 = pvals.slice(); p2[ip] += range * 1e-6; const n2 = newtonEquilibrium(sys, nw.x, p2); u0[n] = p2[ip]; for (let i = 0; i < n; i++) u0[i] = n2.x[i]; t0 = tangentOf(prob, u0, [...new Array(n).fill(0), 1]); }
  if (!t0) throw new Error('Could not find the direction of the branch at the starting point (it may be a singular point: change the parameter value a little).');
  const fw = continueCurve(prob, u0, t0, copt, tests, kinds), bw = continueCurve(prob, u0, t0.map((v) => -v), copt, tests, kinds);
  const toPoint = (u: V): BranchPoint => { const e = eigenvalues(fx(sys, u.slice(0, n), P(u))); return { p: u[n], x: u.slice(0, n), eig: e, unstable: countUnstable(e), stable: e.every((z) => z.re < -1e-9) }; };
  // clip the last point of each side to the range edge by linear interpolation
  const side = (r: ContResult): V[] => { const pts = r.u.slice(); const last = pts.length - 1; if (last >= 1 && (pts[last][n] < lo || pts[last][n] > hi)) { const edge = pts[last][n] < lo ? lo : hi, a = pts[last - 1], b = pts[last], f = (edge - a[n]) / (b[n] - a[n]); pts[last] = a.map((v, i) => v + f * (b[i] - v)); } return pts; };
  const all = [...side(bw).slice(1).reverse(), ...side(fw)];
  const specials: Special[] = [];
  for (const r of [fw, bw]) for (const ev of r.events) {
    const x = ev.u.slice(0, n), p = P(ev.u), A = fx(sys, x, p), e = eigenvalues(A);
    if (ev.u[n] < lo - 1e-9 || ev.u[n] > hi + 1e-9) continue;
    const sp: Special = { type: ev.kind as Special['type'], p: ev.u[n], x, eig: e, unstable: countUnstable(e) };
    if (ev.kind === 'LP' || ev.kind === 'BP') sp.type = isFold(sys, x, p, ip) ? 'LP' : 'BP';
    if (ev.kind === 'H') {
      const w = e.filter((z) => z.im > 1e-7).sort((a, b) => Math.abs(a.re) - Math.abs(b.re))[0];
      if (!w || Math.abs(w.re) > 1e-3 * (1 + Math.abs(w.im))) continue; // not a real crossing
      sp.omega = w.im; const l = lyapunov1(sys, x, p); if (l) sp.l1 = l.l1;
    }
    const tolP = sp.type === 'H' ? 1e-7 * range : 1e-4 * range;
    if (!specials.some((s) => (s.type === sp.type || (s.type !== 'H' && sp.type !== 'H')) && Math.abs(s.p - sp.p) < tolP && s.x.every((v, i) => Math.abs(v - sp.x[i]) < 1e-3 * scale(v)))) specials.push(sp);
  }
  specials.sort((a, b) => a.p - b.p);
  const points = all.map(toPoint);
  // follow the other branches that leave each branch point (one level)
  if (o.followBranchPoints) {
    const extra: Branch[] = [];
    for (const sp of specials.filter((s) => s.type === 'BP')) {
      const ub = [...sp.x, sp.p], J = prob.J(ub), Jp: M = [...J.map((r) => r.slice()), new Array(n + 1).fill(0)];
      const { V } = svd(Jp); const nulls = V.slice(-2).map((v) => Array.from(v));
      const main = tangentOf(prob, ub, [...new Array(n).fill(0), 1]) ?? nulls[0];
      let cand = nulls.map((v) => axpy(v, -dot(v, main), main)).sort((a, b) => norm(b) - norm(a))[0];
      const cn = norm(cand); if (cn < 1e-6) continue; cand = cand.map((v) => v / cn);
      for (const dir of [1, -1]) {
        const start = axpy(ub, dir * range * 1e-4, cand), nw2 = (() => { const t2 = cand.map((v) => dir * v); return { u: start, t: t2 }; })();
        const r = continueCurve(prob, nw2.u, nw2.t, copt, tests, kinds);
        const pts = [ub, ...r.u].map(toPoint);
        const sps: Special[] = [];
        for (const ev of r.events) { const x = ev.u.slice(0, n), p = P(ev.u), A = fx(sys, x, p), e = eigenvalues(A); const s2: Special = { type: ev.kind as Special['type'], p: ev.u[n], x, eig: e, unstable: countUnstable(e) }; if (ev.kind === 'LP' || ev.kind === 'BP') s2.type = isFold(sys, x, p, ip) ? 'LP' : 'BP'; if (ev.kind === 'H') { const w = e.filter((z) => z.im > 1e-7).sort((a, b) => Math.abs(a.re) - Math.abs(b.re))[0]; if (!w || Math.abs(w.re) > 1e-3 * (1 + Math.abs(w.im))) continue; s2.omega = w.im; const l = lyapunov1(sys, x, p); if (l) s2.l1 = l.l1; } if (s2.type === 'BP' && Math.abs(s2.p - sp.p) < 1e-6 * range) continue; sps.push(s2); }
        if (pts.length > 2) extra.push({ points: pts, specials: sps, stopped: r.stopped });
      }
    }
    const every = [...specials, ...extra.flatMap((b2) => b2.specials)].filter((a, i, arr) => arr.findIndex((c2) => (c2.type === a.type || (c2.type !== 'H' && a.type !== 'H')) && Math.abs(c2.p - a.p) < (a.type === 'H' ? 1e-7 : 1e-4) * range && c2.x.every((v, j) => Math.abs(v - a.x[j]) < 1e-3 * scale(v))) === i).sort((a, b2) => a.p - b2.p);
    extra.forEach((b2) => { b2.specials = []; });
    return { points, specials: every, stopped: `${bw.stopped}; ${fw.stopped}`, extra };
  }
  return { points, specials, stopped: `${bw.stopped}; ${fw.stopped}` };
}

// ---------------------------------------------------------------- two-parameter curves

export interface CurvePoint { p1: number; p2: number; x: number[]; omega?: number }
export interface CurveSpecial { type: 'CP' | 'BT' | 'GH'; p1: number; p2: number; x: number[] }
export interface Curve { kind: 'fold' | 'hopf'; points: CurvePoint[]; specials: CurveSpecial[]; stopped: string }

export interface CurveOptions { i1: number; i2: number; p1min: number; p1max: number; p2min: number; p2max: number; maxPts?: number }

function pAt(pvals: V, i1: number, i2: number, a: number, b: number): V { const p = pvals.slice(); p[i1] = a; p[i2] = b; return p; }

/** Number the unknown vector, evaluate the defining system by finite differences. */
function numJac(G: (u: V) => V, m: number) {
  return (u: V): M => {
    const J: M = Array.from({ length: m }, () => new Array<number>(u.length).fill(0));
    for (let j = 0; j < u.length; j++) {
      const h = 1e-5 * scale(u[j]), a = u.slice(), b = u.slice(); a[j] += h; b[j] -= h;
      const ga = G(a), gb = G(b); for (let i = 0; i < m; i++) J[i][j] = (ga[i] - gb[i]) / (2 * h);
    }
    return J;
  };
}

/** Continue a fold (limit point) curve in two parameters starting at the fold (x, pvals) found by the one-parameter run. */
export function continueFold(sys: System, x0: V, pvals: V, o: CurveOptions): Curve {
  const n = sys.n, { i1, i2 } = o;
  const A0 = fx(sys, x0, pvals), nv = nullVectors(A0);
  if (nv.sigma > 1e-5 * (1 + norm(A0.flat()))) throw new Error('The chosen point is not a fold: the Jacobian is not singular there.');
  const v0 = nv.v.slice();
  let ref = v0.slice();
  const G = (u: V): V => {
    const x = u.slice(0, n), v = u.slice(n, 2 * n), p = pAt(pvals, i1, i2, u[2 * n], u[2 * n + 1]), A = fx(sys, x, p);
    const f = sys.f(x, p), Av = A.map((r) => dot(r, v));
    return [...f, ...Av, dot(v, ref) - 1];
  };
  const m = 2 * n + 1, prob: Problem = { m, G, J: numJac(G, m), onAccept: (u) => { ref = u.slice(n, 2 * n); } };
  const vs = v0.map((z) => z / dot(v0, ref));
  const u0 = [...x0, ...vs, pvals[i1], pvals[i2]];
  ref = vs.slice();
  const t0 = tangentOf(prob, u0, (() => { const e = new Array(m + 1).fill(0); e[2 * n] = 1; return e; })());
  if (!t0) throw new Error('Could not start the fold curve.');
  let wPrev: V | null = null;
  const tests: Tests = (u) => {
    const x = u.slice(0, n), p = pAt(pvals, i1, i2, u[2 * n], u[2 * n + 1]), A = fx(sys, x, p);
    const nv2 = nullVectors(A); let w = nv2.w; if (wPrev && dot(w, wPrev) < 0) w = w.map((z) => -z); wPrev = w;
    const v = u.slice(n, 2 * n), vn = norm(v), vu = v.map((z) => z / vn);
    const h = 1e-3 * scale(norm(x)), a = sys.f(axpy(x, h, vu), p), b = sys.f(axpy(x, -h, vu), p), c = sys.f(x, p);
    const Bvv = a.map((_, i) => (a[i] - 2 * c[i] + b[i]) / (h * h));
    return [dot(w, Bvv), dot(w, vu)];
  };
  const kinds = (i: number) => (i === 0 ? 'CP' : 'BT');
  const range1 = Math.abs(o.p1max - o.p1min) || 1, range2 = Math.abs(o.p2max - o.p2min) || 1, rr = Math.max(range1, range2);
  const stop = (u: V) => u[2 * n] < Math.min(o.p1min, o.p1max) || u[2 * n] > Math.max(o.p1min, o.p1max) || u[2 * n + 1] < Math.min(o.p2min, o.p2max) || u[2 * n + 1] > Math.max(o.p2min, o.p2max);
  const copt: ContOptions = { h0: rr / 200, hmin: rr * 1e-8, hmax: rr / 20, maxPts: o.maxPts ?? 1500, stop };
  wPrev = null; const fw = continueCurve(prob, u0, t0, copt, tests, kinds); ref = u0.slice(n, 2 * n); wPrev = null;
  const bw = continueCurve(prob, u0, t0.map((z) => -z), copt, tests, kinds);
  const pt = (u: V): CurvePoint => ({ p1: u[2 * n], p2: u[2 * n + 1], x: u.slice(0, n) });
  const clip = (r: ContResult): V[] => { const pts = r.u.slice(), last = pts.length - 1; if (last >= 1 && stop(pts[last])) { /* keep the in-range part */ pts.pop(); } return pts; };
  const points = [...clip(bw).slice(1).reverse(), ...clip(fw)].map(pt);
  const specials: CurveSpecial[] = [...fw.events, ...bw.events].map((e) => ({ type: e.kind as CurveSpecial['type'], p1: e.u[2 * n], p2: e.u[2 * n + 1], x: e.u.slice(0, n) }));
  return { kind: 'fold', points, specials: dedupe(specials), stopped: `${bw.stopped}; ${fw.stopped}` };
}

const dedupe = (s: CurveSpecial[]) => s.filter((a, i) => s.findIndex((b) => b.type === a.type && Math.abs(b.p1 - a.p1) < 1e-6 && Math.abs(b.p2 - a.p2) < 1e-6) === i);

/** Continue a Hopf curve in two parameters starting at the Hopf point (x, pvals). */
export function continueHopf(sys: System, x0: V, pvals: V, o: CurveOptions): Curve {
  const n = sys.n, { i1, i2 } = o;
  const A0 = fx(sys, x0, pvals), { values, vectors } = eig(A0);
  let k = -1, best = Infinity; values.forEach((z, i) => { if (z.im > 1e-7 && Math.abs(z.re) < best) { best = Math.abs(z.re); k = i; } });
  if (k < 0 || best > 1e-4 * (1 + Math.abs(values[k].im))) throw new Error('The chosen point is not a Hopf point: no pair of eigenvalues sits on the imaginary axis there.');
  const q = vectors[k]; let v1ref = q.map((z) => z.re), v2ref = q.map((z) => z.im);
  const omega0 = values[k].im;
  const G = (u: V): V => {
    const x = u.slice(0, n), v1 = u.slice(n, 2 * n), v2 = u.slice(2 * n, 3 * n), w = u[3 * n], p = pAt(pvals, i1, i2, u[3 * n + 1], u[3 * n + 2]), A = fx(sys, x, p);
    const f = sys.f(x, p);
    return [...f, ...A.map((r, i) => dot(r, v1) + w * v2[i]), ...A.map((r, i) => dot(r, v2) - w * v1[i]), dot(v1ref, v1) + dot(v2ref, v2) - 1, dot(v1ref, v2) - dot(v2ref, v1)];
  };
  const m = 3 * n + 2, prob: Problem = { m, G, J: numJac(G, m), onAccept: (u) => { v1ref = u.slice(n, 2 * n); v2ref = u.slice(2 * n, 3 * n); } };
  const s0 = dot(v1ref, v1ref) + dot(v2ref, v2ref);
  const u0 = [...x0, ...v1ref.map((z) => z / s0), ...v2ref.map((z) => z / s0), omega0, pvals[i1], pvals[i2]];
  v1ref = u0.slice(n, 2 * n); v2ref = u0.slice(2 * n, 3 * n);
  const e0 = new Array(m + 1).fill(0); e0[3 * n + 1] = 1;
  const t0 = tangentOf(prob, u0, e0);
  if (!t0) throw new Error('Could not start the Hopf curve.');
  const tests: Tests = (u) => {
    const x = u.slice(0, n), p = pAt(pvals, i1, i2, u[3 * n + 1], u[3 * n + 2]), w = u[3 * n];
    const l = n >= 2 ? lyapunov1(sys, x, p) : null;
    return [w, l ? l.l1 : NaN];
  };
  const kinds = (i: number) => (i === 0 ? 'BT' : 'GH');
  const rr = Math.max(Math.abs(o.p1max - o.p1min) || 1, Math.abs(o.p2max - o.p2min) || 1);
  const stop = (u: V) => u[3 * n + 1] < Math.min(o.p1min, o.p1max) || u[3 * n + 1] > Math.max(o.p1min, o.p1max) || u[3 * n + 2] < Math.min(o.p2min, o.p2max) || u[3 * n + 2] > Math.max(o.p2min, o.p2max);
  const copt: ContOptions = { h0: rr / 200, hmin: rr * 1e-8, hmax: rr / 20, maxPts: o.maxPts ?? 1000, stop };
  const fw = continueCurve(prob, u0, t0, copt, tests, kinds); v1ref = u0.slice(n, 2 * n); v2ref = u0.slice(2 * n, 3 * n);
  const bw = continueCurve(prob, u0, t0.map((z) => -z), copt, tests, kinds);
  const pt = (u: V): CurvePoint => ({ p1: u[3 * n + 1], p2: u[3 * n + 2], x: u.slice(0, n), omega: u[3 * n] });
  const clip = (r: ContResult): V[] => { const pts = r.u.slice(); if (pts.length > 1 && stop(pts[pts.length - 1])) pts.pop(); return pts; };
  const points = [...clip(bw).slice(1).reverse(), ...clip(fw)].map(pt);
  const specials: CurveSpecial[] = [...fw.events, ...bw.events].map((e) => ({ type: e.kind as CurveSpecial['type'], p1: e.u[3 * n + 1], p2: e.u[3 * n + 2], x: e.u.slice(0, n) }));
  return { kind: 'hopf', points, specials: dedupe(specials), stopped: `${bw.stopped}; ${fw.stopped}` };
}

// ---------------------------------------------------------------- simulation, for a quick look at what the branch means

export function simulate(sys: System, x0: V, p: V, T: number, steps: number): { t: number[]; X: number[][] } {
  const t: number[] = [0], X: number[][] = [x0.slice()], h = T / steps;
  let x = x0.slice();
  for (let i = 0; i < steps; i++) {
    const k1 = sys.f(x, p), k2 = sys.f(axpy(x, h / 2, k1), p), k3 = sys.f(axpy(x, h / 2, k2), p), k4 = sys.f(axpy(x, h, k3), p);
    x = x.map((v, j) => v + (h / 6) * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j]));
    if (x.some((v) => !Number.isFinite(v) || Math.abs(v) > 1e9)) break;
    t.push((i + 1) * h); X.push(x.slice());
  }
  return { t, X };
}

// ---------------------------------------------------------------- examples

export interface Example { id: string; name: string; eqs: string; params: string; start: string; pi: string; pmin: number; pmax: number; p2?: string; p2min?: number; p2max?: number; note: string; show?: number }

export const EXAMPLES: Example[] = [
  { id: 'cusp', name: 'Cusp normal form (S-curve)', eqs: "x' = mu + beta*x - x^3", params: 'mu = 0, beta = 1', start: 'x = 1.3', pi: 'mu', pmin: -1, pmax: 1, p2: 'beta', p2min: 0, p2max: 2, note: "x' = mu + beta x - x^3: for beta > 0 the equilibria form an S-shaped curve in mu with two folds at mu = +-2 beta^1.5 / (3 sqrt 3) = +-0.3849 (beta = 1). The fold curve 4 beta^3 = 27 mu^2 ends at a cusp at the origin." },
  { id: 'cstr', name: 'Exothermic reactor (CSTR)', eqs: "x' = -x + Da*(1 - x)*exp(y/(1 + y/gam))\ny' = -y + B*Da*(1 - x)*exp(y/(1 + y/gam)) - bet*y", params: 'Da = 0.05, B = 22, bet = 3, gam = 1000', start: 'x = 0.01, y = 0.1', pi: 'Da', pmin: 0, pmax: 0.2, p2: 'B', p2min: 10, p2max: 30, note: 'A continuous stirred-tank reactor (Uppal, Ray and Poore 1974 form): x is conversion, y dimensionless temperature, Da the Damkohler number. A low-conversion and a high-conversion state coexist between two folds: ignition and extinction.' },
  { id: 'brusselator', name: 'Brusselator (Hopf)', eqs: "x' = a - (b + 1)*x + x^2*y\ny' = b*x - x^2*y", params: 'a = 1.5, b = 1', start: 'x = 1.5, y = 0.7', pi: 'b', pmin: 0.5, pmax: 5, p2: 'a', p2min: 0.3, p2max: 2.5, note: 'The chemical oscillator x\' = a - (b+1)x + x^2 y, y\' = b x - x^2 y. The equilibrium (a, b/a) loses stability by a Hopf bifurcation at b = 1 + a^2 (3.25 for a = 1.5), which is supercritical: a stable oscillation is born.' },
  { id: 'allee', name: 'Predator-prey with an Allee effect', eqs: "x' = x*(1 - x)*(x - A) - x*y/(x + h)\ny' = y*(c*x/(x + h) - d)", params: 'A = 0.3, h = 0.3, c = 1, d = 0.6', start: 'x = 0.45, y = 0.0619', pi: 'd', pmin: 0.48, pmax: 0.76, p2: 'A', p2min: 0, p2max: 0.5, note: "Prey x with a weak Allee effect (growth is negative below density A) eaten by a predator y with a saturating response, d is the predator death rate. The coexistence equilibrium is stable for large d, loses stability in a supercritical Hopf bifurcation near d = 0.70 (a stable oscillation appears) and ends in transcritical branch points where the predator or the Allee threshold is reached." },
  { id: 'lorenz', name: 'Lorenz system (pitchfork and Hopf)', eqs: "x' = s*(y - x)\ny' = r*x - y - x*z\nz' = x*y - b*z", params: 's = 10, r = 0.5, b = 2.6666666667', start: 'x = 0, y = 0, z = 0', pi: 'r', pmin: 0, pmax: 30, p2: 'b', p2min: 1, p2max: 4, note: 'The origin loses stability at r = 1 in a pitchfork (branch point) that creates the two convective states; each of them loses stability at r = s(s + b + 3)/(s - b - 1) = 24.7368 (s = 10, b = 8/3) in a subcritical Hopf bifurcation, where unstable cycles shrink onto the states.' },
];
