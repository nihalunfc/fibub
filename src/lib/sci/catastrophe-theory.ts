// Catastrophe theory (no DOM): Thom's one-variable elementary catastrophes (fold, cusp, swallowtail, butterfly),
// their equilibria and bifurcation sets, following a minimum while a control moves (hysteresis, delay and Maxwell conventions),
// and Zeeman's catastrophe machine. Checks: tests/eqviz2/catastrophe-theory.mjs.
export type P2 = [number, number];

// ---------- Polynomials ----------
/** Value of the polynomial c[0] + c[1] x + c[2] x^2 + ... at x. */
export const polyEval = (c: number[], x: number) => { let s = 0; for (let i = c.length - 1; i >= 0; i--) s = s * x + c[i]; return s; };
export const polyDer = (c: number[]) => c.slice(1).map((v, i) => v * (i + 1));
/** All real roots of a polynomial (lowest power first), found from the real roots of its derivative: between two neighbouring critical points there is at most one root. Double roots are reported once. */
export function realRoots(c: number[], tol = 1e-12): number[] {
  let top = c.length - 1; while (top > 0 && Math.abs(c[top]) < 1e-300) top--;
  const p = c.slice(0, top + 1);
  if (p.length <= 1) return [];
  if (p.length === 2) return [-p[0] / p[1]];
  const lead = p[p.length - 1], bound = 1 + Math.max(...p.slice(0, -1).map((v) => Math.abs(v / lead)));
  const crit = realRoots(polyDer(p), tol);
  const pts = [-bound, ...crit, bound], out: number[] = [];
  for (let i = 0; i + 1 < pts.length; i++) {
    let lo = pts[i], hi = pts[i + 1]; const flo = polyEval(p, lo), fhi = polyEval(p, hi);
    if (Math.abs(flo) <= tol * (1 + Math.abs(lo)) && i > 0) { if (!out.length || Math.abs(out[out.length - 1] - lo) > 1e-7) out.push(lo); continue; }
    if (flo * fhi < 0) { for (let k = 0; k < 200; k++) { const m = (lo + hi) / 2; if (polyEval(p, lo) * polyEval(p, m) <= 0) hi = m; else lo = m; } out.push((lo + hi) / 2); }
  }
  const last = crit[crit.length - 1];
  if (last !== undefined && Math.abs(polyEval(p, last)) <= tol * (1 + Math.abs(last)) && !out.some((r) => Math.abs(r - last) < 1e-7)) out.push(last);
  out.sort((a, b) => a - b);
  // merge a double root that came out twice
  return out.filter((r, i) => i === 0 || Math.abs(r - out[i - 1]) > 1e-7);
}

// ---------- The four catastrophes ----------
export type Cat = {
  id: 'fold' | 'cusp' | 'swallowtail' | 'butterfly';
  name: string; short: string; controls: string[];
  /** potential V(x; controls) */ V: (x: number, u: number[]) => number;
  /** dV/dx as a polynomial in x */ dV: (u: number[]) => number[];
  formula: string;
};
export const CATS: Record<Cat['id'], Cat> = {
  fold: { id: 'fold', name: 'Fold (A2)', short: 'fold', controls: ['a'], V: (x, [a]) => (x * x * x) / 3 + a * x, dV: ([a]) => [a, 0, 1], formula: 'V = x³/3 + a x' },
  cusp: { id: 'cusp', name: 'Cusp (A3)', short: 'cusp', controls: ['a', 'b'], V: (x, [a, b]) => (x ** 4) / 4 + (a * x * x) / 2 + b * x, dV: ([a, b]) => [b, a, 0, 1], formula: 'V = x⁴/4 + a x²/2 + b x' },
  swallowtail: { id: 'swallowtail', name: 'Swallowtail (A4)', short: 'swallowtail', controls: ['a', 'b', 'c'], V: (x, [a, b, c]) => (x ** 5) / 5 + (a * x ** 3) / 3 + (b * x * x) / 2 + c * x, dV: ([a, b, c]) => [c, b, a, 0, 1], formula: 'V = x⁵/5 + a x³/3 + b x²/2 + c x' },
  butterfly: { id: 'butterfly', name: 'Butterfly (A5)', short: 'butterfly', controls: ['a', 'b', 'c', 'd'], V: (x, [a, b, c, d]) => (x ** 6) / 6 + (a * x ** 4) / 4 + (b * x ** 3) / 3 + (c * x * x) / 2 + d * x, dV: ([a, b, c, d]) => [d, c, b, a, 0, 1], formula: 'V = x⁶/6 + a x⁴/4 + b x³/3 + c x²/2 + d x' },
};
export type Equilibrium = { x: number; stable: boolean; v2: number };
/** Equilibria (V' = 0) with their stability (stable when V'' > 0, a minimum of the potential). */
export function equilibria(cat: Cat, u: number[]): Equilibrium[] {
  const c = cat.dV(u), d = polyDer(c);
  return realRoots(c).map((x) => { const v2 = polyEval(d, x); return { x, stable: v2 > 1e-9, v2 }; });
}

// The cusp has its bifurcation set where V' = x^3 + a x + b has a double root: 4 a^3 + 27 b^2 = 0
/** Discriminant-style test for the cusp V = x^4/4 + a x^2/2 + b x: positive inside the cusp (three equilibria), zero on the bifurcation curve, negative outside. */
export const cuspDelta = (a: number, b: number) => -4 * a * a * a - 27 * b * b;
/** Half-width of the cusp in b at a given a < 0 (the curve b = +-sqrt(-4 a^3 / 27)). */
export const cuspB = (a: number) => (a < 0 ? Math.sqrt((-4 * a * a * a) / 27) : NaN);
/** The same set for the other common form V = x^4 + a x^2 + b x is 8 a^3 + 27 b^2 = 0, that is b = +-sqrt(-8 a^3 / 27). */
export const cuspBScaled = (a: number) => (a < 0 ? Math.sqrt((-8 * a * a * a) / 27) : NaN);
/** Fold: equilibria x = +-sqrt(-a) exist only for a < 0. */
export const foldPoints = (a: number): number[] => (a < 0 ? [-Math.sqrt(-a), Math.sqrt(-a)] : a === 0 ? [0] : []);

/** Swallowtail bifurcation surface (double root at x = t): b = -4 t^3 - 2 a t, c = 3 t^4 + a t^2. */
export const swallowtailPoint = (a: number, t: number): [number, number, number] => [a, -4 * t ** 3 - 2 * a * t, 3 * t ** 4 + a * t * t];
/** Cuspidal edge (triple root at x = t): a = -6 t^2, b = 8 t^3, c = -3 t^4. */
export const swallowtailEdge = (t: number): [number, number, number] => [-6 * t * t, 8 * t ** 3, -3 * t ** 4];
/** Self-intersection line (two double roots at x = +-p): a = -2 p^2, b = 0, c = p^4. */
export const swallowtailCross = (p: number): [number, number, number] => [-2 * p * p, 0, p ** 4];
/** The bifurcation curve of the swallowtail in the (b, c) plane for fixed a, from t in [-T, T]. */
export function swallowtailCurve(a: number, T: number, n = 800): P2[] { const o: P2[] = []; for (let i = 0; i <= n; i++) { const t = -T + (2 * T * i) / n, p = swallowtailPoint(a, t); o.push([p[1], p[2]]); } return o; }
/** Butterfly bifurcation curve in the (c, d) plane for fixed a, b (double root at x = t): c = -5 t^4 - 3 a t^2 - 2 b t, d = 4 t^5 + 2 a t^3 + b t^2. */
export function butterflyCurve(a: number, b: number, T: number, n = 1200): P2[] { const o: P2[] = []; for (let i = 0; i <= n; i++) { const t = -T + (2 * T * i) / n; o.push([-5 * t ** 4 - 3 * a * t * t - 2 * b * t, 4 * t ** 5 + 2 * a * t ** 3 + b * t * t]); } return o; }
/** Number of equilibria of a catastrophe at the given controls. */
export const countEquilibria = (cat: Cat, u: number[]) => equilibria(cat, u).length;

// ---------- Following a minimum (hysteresis) ----------
export type Follow = { x: number[]; jumps: { i: number; from: number; to: number }[]; lost: boolean };
/** Where a ball sitting at x rolls to: the first equilibrium in the downhill direction (a minimum), or NaN if it rolls away for ever. */
export function rollDown(cat: Cat, u: number[], x: number): number {
  const c = cat.dV(u), g = polyEval(c, x);
  if (Math.abs(g) < 1e-12) return x;
  const roots = realRoots(c);
  if (g > 0) { const left = roots.filter((r) => r < x); return left.length ? left[left.length - 1] : NaN; }
  const right = roots.filter((r) => r > x); return right.length ? right[0] : NaN;
}
/**
 * Slowly change the controls along path[i] (a list of control vectors).
 * `delay`: the state is a ball that rolls to the nearest minimum downhill from where it was, so it stays in its minimum until that minimum disappears and then jumps to the next one (what a slow, noise-free system does).
 * `maxwell`: the state always sits in the global minimum (what a system with a lot of noise does), so the jump is where two minima are equally deep.
 */
export function follow(cat: Cat, path: number[][], x0: number | null, convention: 'delay' | 'maxwell' = 'delay'): Follow {
  const xs: number[] = [], jumps: Follow['jumps'] = []; let lost = false;
  let x = x0;
  for (let i = 0; i < path.length; i++) {
    const mins = equilibria(cat, path[i]).filter((e) => e.stable).map((e) => e.x);
    const global = () => (mins.length ? mins.reduce((b, m) => (cat.V(m, path[i]) < cat.V(b, path[i]) ? m : b), mins[0]) : NaN);
    let nx: number;
    if (convention === 'maxwell' || x === null || !Number.isFinite(x)) nx = global();
    else { nx = rollDown(cat, path[i], x); if (!Number.isFinite(nx)) { lost = true; } }
    if (!Number.isFinite(nx) && mins.length === 0) lost = true;
    if (x !== null && Number.isFinite(x) && Number.isFinite(nx) && Math.abs(nx - x) > 0.5) jumps.push({ i, from: x, to: nx });
    if (Number.isFinite(nx)) x = nx;
    xs.push(nx);
  }
  return { x: xs, jumps, lost };
}

// ---------- Zeeman's catastrophe machine ----------
export type Machine = { R: number; A: P2; l: number; k: number };
/** A disc of radius R turns about its centre (the origin). A point P on its rim is joined by two elastic bands of natural length l: one to the fixed anchor A, one to the hand W. */
export const ZEEMAN: Machine = { R: 1, A: [-2.2, 0], l: 1.2, k: 1 };
export const machineP = (m: Machine, th: number): P2 => [m.R * Math.cos(th), m.R * Math.sin(th)];
/** Elastic energy of both bands at disc angle th with the hand at W. */
export function machineEnergy(m: Machine, th: number, W: P2): number {
  const P = machineP(m, th), s1 = Math.hypot(P[0] - m.A[0], P[1] - m.A[1]) - m.l, s2 = Math.hypot(P[0] - W[0], P[1] - W[1]) - m.l;
  return 0.5 * m.k * (s1 * s1 + s2 * s2);
}
/** Local minima of the energy over the angle th (radians, in [-pi, pi)). */
export function machineMinima(m: Machine, W: P2, n = 720): number[] {
  const E: number[] = []; for (let i = 0; i < n; i++) E.push(machineEnergy(m, -Math.PI + (2 * Math.PI * i) / n, W));
  const out: number[] = [];
  for (let i = 0; i < n; i++) {
    const a = E[(i + n - 1) % n], b = E[i], c = E[(i + 1) % n];
    if (b < a && b <= c) {
      // refine by parabola then golden-section
      let lo = -Math.PI + (2 * Math.PI * (i - 1)) / n, hi = -Math.PI + (2 * Math.PI * (i + 1)) / n;
      for (let k = 0; k < 60; k++) { const m1 = lo + (hi - lo) * 0.382, m2 = lo + (hi - lo) * 0.618; if (machineEnergy(m, m1, W) < machineEnergy(m, m2, W)) hi = m2; else lo = m1; }
      let th = (lo + hi) / 2; th = ((th + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
      out.push(th);
    }
  }
  return out;
}
/** Number of local minima of the machine's energy for a hand position W: 1 or 2 (two means the machine can sit in either, and a jump is possible). */
export const machineStates = (m: Machine, W: P2, n = 720) => machineMinima(m, W, n).length;
const wrap = (x: number) => Math.atan2(Math.sin(x), Math.cos(x));
/** Where the disc rolls to from angle th0 when the hand is at W: step downhill until the energy stops falling. */
export function machineDescend(m: Machine, W: P2, th0: number): number {
  const h = 0.004, e0 = machineEnergy(m, th0, W);
  const up = machineEnergy(m, th0 + h, W), dn = machineEnergy(m, th0 - h, W);
  if (up >= e0 && dn >= e0) return th0;
  const dir = up < dn ? 1 : -1; let th = th0, e = e0;
  for (let i = 0; i < 2000; i++) { const t2 = th + dir * h, e2 = machineEnergy(m, t2, W); if (e2 >= e) break; th = t2; e = e2; }
  let lo = th - h, hi = th + h; for (let k = 0; k < 50; k++) { const m1 = lo + (hi - lo) * 0.382, m2 = lo + (hi - lo) * 0.618; if (machineEnergy(m, m1, W) < machineEnergy(m, m2, W)) hi = m2; else lo = m1; }
  return wrap((lo + hi) / 2);
}
/** Move the hand along `path` with the disc rolling to the nearest minimum downhill each time; returns the angles and the steps where the disc jumps (a change of more than 0.3 radian between neighbouring steps). */
export function machineFollow(m: Machine, path: P2[], th0: number | null): { th: number[]; jumps: number[] } {
  const th: number[] = [], jumps: number[] = []; let cur = th0;
  for (let i = 0; i < path.length; i++) {
    let nx: number;
    if (cur === null) { const mins = machineMinima(m, path[i]); nx = mins.reduce((b, x) => (machineEnergy(m, x, path[i]) < machineEnergy(m, b, path[i]) ? x : b), mins[0]); }
    else nx = machineDescend(m, path[i], cur);
    if (cur !== null && Math.abs(wrap(nx - cur)) > 0.3) jumps.push(i);
    cur = nx; th.push(nx);
  }
  return { th, jumps };
}
