// More 3D flows for the chaos explorer: Thomas, Aizawa, Halvorsen, Chen, Rabinovich-Fabrikant and Dadras with their
// standard parameters, any typed flow x' = ..., y' = ..., z' = ... through the safe formula reader, and a quick
// estimate of the largest Lyapunov exponent for any flow. Plain TypeScript, no DOM.
import { parse, compile, variables } from './expr.ts';
import type { Flow } from './chaos.ts';

export type SystemDef = {
  id: string; name: string; labels: string[]; params: number[]; start: number[]; T: number; h: number; help: string;
  make: (p: number[]) => (s: number[]) => number[];
};

export const SYSTEMS: SystemDef[] = [
  { id: 'thomas', name: 'Thomas', labels: ['b'], params: [0.208186], start: [0.1, 0, 0], T: 600, h: 0.05,
    help: "Thomas' cyclically symmetric attractor: x′ = sin y − bx, y′ = sin z − by, z′ = sin x − bz. Below b ≈ 0.208 the path is chaotic and wanders everywhere; at b = 0 it drifts without limit, and above about 0.32 it settles to a point.",
    make: ([b]) => ([x, y, z]) => [Math.sin(y) - b * x, Math.sin(z) - b * y, Math.sin(x) - b * z] },
  { id: 'aizawa', name: 'Aizawa', labels: ['a', 'b', 'c', 'd', 'e', 'f'], params: [0.95, 0.7, 0.6, 3.5, 0.25, 0.1], start: [0.1, 0, 0], T: 200, h: 0.01,
    help: 'The Aizawa attractor: x′ = (z − b)x − dy, y′ = dx + (z − b)y, z′ = c + az − z³/3 − (x² + y²)(1 + ez) + fzx³. With the standard values it looks like a sphere with a tube through its middle.',
    make: ([a, b, c, d, e, f]) => ([x, y, z]) => [(z - b) * x - d * y, d * x + (z - b) * y, c + a * z - (z * z * z) / 3 - (x * x + y * y) * (1 + e * z) + f * z * x * x * x] },
  { id: 'halvorsen', name: 'Halvorsen', labels: ['a'], params: [1.4], start: [-1.48, -1.51, 2.04], T: 100, h: 0.005,
    help: 'The Halvorsen attractor: x′ = −ax − 4y − 4z − y², and the same pattern rotated for y and z. It has three-fold symmetry, with three lobes that the path visits in turn. a = 1.4 is chaotic; the often-drawn a = 1.89 settles to a loop (λ₁ ≈ 0).',
    make: ([a]) => ([x, y, z]) => [-a * x - 4 * y - 4 * z - y * y, -a * y - 4 * z - 4 * x - z * z, -a * z - 4 * x - 4 * y - x * x] },
  { id: 'chen', name: 'Chen', labels: ['a', 'b', 'c'], params: [35, 3, 28], start: [-3, 2, 20], T: 100, h: 0.002,
    help: 'The Chen attractor: x′ = a(y − x), y′ = (c − a)x − xz + cy, z′ = xy − bz. It looks like the Lorenz butterfly with a different twist, though it is not the same system.',
    make: ([a, b, c]) => ([x, y, z]) => [a * (y - x), (c - a) * x - x * z + c * y, x * y - b * z] },
  { id: 'rf', name: 'Rabinovich-Fabrikant', labels: ['α', 'γ'], params: [0.14, 0.1], start: [-1, 0, 0.5], T: 200, h: 0.002,
    help: 'The Rabinovich-Fabrikant system (1979), from the physics of waves in a medium: x′ = y(z − 1 + x²) + γx, y′ = x(3z + 1 − x²) + γy, z′ = −2z(α + xy). It is touchy: for example α = 0.1 with γ = 0.1 sends the path off to infinity.',
    make: ([al, g]) => ([x, y, z]) => [y * (z - 1 + x * x) + g * x, x * (3 * z + 1 - x * x) + g * y, -2 * z * (al + x * y)] },
  { id: 'dadras', name: 'Dadras', labels: ['a', 'b', 'c', 'd', 'e'], params: [3, 2.7, 1.7, 2, 9], start: [1, 1, 0], T: 100, h: 0.005,
    help: 'The Dadras-Momeni system (2010): x′ = y − ax + byz, y′ = cy − xz + z, z′ = dxy − ez. Its attractor has two or four wings, depending on the values.',
    make: ([a, b, c, d, e]) => ([x, y, z]) => [y - a * x + b * y * z, c * y - x * z + z, d * x * y - e * z] },
];

/** A Flow from a plain function: the Jacobian is worked out by central differences. */
export function numericFlow(f: (s: number[]) => number[]): Flow {
  return {
    f,
    J: (s) => {
      const J = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
      for (let j = 0; j < 3; j++) {
        const h = 1e-6 * Math.max(1, Math.abs(s[j])), a = s.slice(), b = s.slice(); a[j] += h; b[j] -= h;
        const fa = f(a), fb = f(b);
        for (let i = 0; i < 3; i++) J[i][j] = (fa[i] - fb[i]) / (2 * h);
      }
      return J;
    },
  };
}
export const makeSystem = (def: SystemDef, p: number[]): Flow => numericFlow(def.make(p));

/** Read x' = ..., y' = ..., z' = ... typed as three formulas. Names other than x, y, z must be single letters: they become parameters, listed in order of appearance. */
export function customFlow(fx: string, fy: string, fz: string): { params: string[]; make: (values: number[]) => Flow } {
  const trees = [fx, fy, fz].map((s, k) => {
    try { return parse(s); } catch (e) { throw new Error(`${'xyz'[k]}′: ${(e as Error).message}.`); }
  });
  const params: string[] = [];
  trees.forEach((t, k) => {
    for (const v of variables(t)) {
      if (v === 'x' || v === 'y' || v === 'z') continue;
      if (v === 't') throw new Error(`${'xyz'[k]}′: the flow cannot depend on time t (autonomous flows only).`);
      if (!/^[A-Za-zͰ-Ͽ]$/.test(v)) throw new Error(`${'xyz'[k]}′: "${v}" is not a one-letter parameter. Use x, y, z and one-letter parameters like a or σ.`);
      if (!params.includes(v)) params.push(v);
    }
  });
  const names = ['x', 'y', 'z', ...params], fns = trees.map((t) => compile(t, names));
  return {
    params,
    make: (values) => { const v = new Float64Array(3 + params.length); params.forEach((_, i) => { v[3 + i] = values[i]; }); return numericFlow((s) => { v[0] = s[0]; v[1] = s[1]; v[2] = s[2]; return [fns[0](v), fns[1](v), fns[2](v)]; }); },
  };
}

/**
 * Largest Lyapunov exponent of a 3D flow by following one tangent vector (Benettin's method) with RK4, scaling it
 * back to length 1 each step. `transient` time is run first and not counted. Returns NaN if the path blows up.
 */
export function largestLyapunov(fl: Flow, s0: number[], T = 300, h = 0.01, transient = 20): number {
  let s = s0.slice();
  const step = (u: number[], hh: number) => {
    const F = (w: number[]) => { const J = fl.J(w), v = w.slice(3), o = fl.f(w.slice(0, 3)); for (let i = 0; i < 3; i++) o.push(J[i][0] * v[0] + J[i][1] * v[1] + J[i][2] * v[2]); return o; };
    const add = (a: number[], b: number[], k: number) => a.map((x, i) => x + k * b[i]);
    const k1 = F(u), k2 = F(add(u, k1, hh / 2)), k3 = F(add(u, k2, hh / 2)), k4 = F(add(u, k3, hh));
    return u.map((x, i) => x + (hh / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]));
  };
  for (let i = 0, n = Math.round(transient / h); i < n; i++) { s = step([...s, 1, 0, 0], h).slice(0, 3); if (!s.every(Number.isFinite)) return NaN; }
  let v = [1, 1, 1].map((x) => x / Math.sqrt(3)), sum = 0;
  const n = Math.round(T / h);
  for (let i = 0; i < n; i++) {
    const u = step([...s, ...v], h);
    s = u.slice(0, 3);
    const m = Math.hypot(u[3], u[4], u[5]);
    if (!(m > 0) || !s.every(Number.isFinite)) return NaN;
    sum += Math.log(m); v = [u[3] / m, u[4] / m, u[5] / m];
  }
  return sum / (n * h);
}
