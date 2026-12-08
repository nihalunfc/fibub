// Optimiser paths (#T1508): gradient descent and its relatives on a function f(x, y). Plain TypeScript, no DOM.
// Methods: gd, momentum (heavy ball), nesterov, adagrad, rmsprop, adam, newton.

export type Obj = { f: (x: number, y: number) => number; g: (x: number, y: number) => [number, number]; h: (x: number, y: number) => [number, number, number] };
export type Method = 'gd' | 'momentum' | 'nesterov' | 'adagrad' | 'rmsprop' | 'adam' | 'newton';
export const METHODS: { id: Method; name: string; short: string; one: string }[] = [
  { id: 'gd', name: 'Gradient descent', short: 'GD', one: 'Steps straight downhill by step size × slope.' },
  { id: 'momentum', name: 'Momentum', short: 'Momentum', one: 'Keeps 90 % of its last step, like a heavy ball rolling.' },
  { id: 'nesterov', name: 'Nesterov', short: 'Nesterov', one: 'Momentum that looks at the slope where it is about to land.' },
  { id: 'adagrad', name: 'AdaGrad', short: 'AdaGrad', one: 'Gives each direction its own step size, shrinking as slopes pile up.' },
  { id: 'rmsprop', name: 'RMSprop', short: 'RMSprop', one: 'Like AdaGrad but forgets old slopes, so it keeps moving.' },
  { id: 'adam', name: 'Adam', short: 'Adam', one: 'Momentum plus per-direction step sizes, with a start-up correction.' },
  { id: 'newton', name: 'Newton', short: 'Newton', one: 'Uses the curvature (second derivatives) to jump to the bottom of the best-fit bowl.' },
];

const h = (f: (x: number, y: number) => number) => (x: number, y: number): [number, number] => {
  const e = 1e-6 * Math.max(1, Math.abs(x), Math.abs(y));
  return [(f(x + e, y) - f(x - e, y)) / (2 * e), (f(x, y + e) - f(x, y - e)) / (2 * e)];
};

/** Gradient and Hessian by central differences, for a typed formula. */
export function numericObj(f: (x: number, y: number) => number): Obj {
  const g = h(f);
  return {
    f, g,
    h: (x, y) => {
      const e = 1e-4 * Math.max(1, Math.abs(x), Math.abs(y));
      const a = g(x + e, y), b = g(x - e, y), c = g(x, y + e), d = g(x, y - e);
      return [(a[0] - b[0]) / (2 * e), ((a[1] - b[1]) + (c[0] - d[0])) / (4 * e), (c[1] - d[1]) / (2 * e)];
    },
  };
}

export const ill = (k: number): Obj => ({ f: (x, y) => 0.5 * (x * x + k * y * y), g: (x, y) => [x, k * y], h: () => [1, 0, k] });

export const PRESETS: Record<string, Obj> = {
  rosenbrock: { f: (x, y) => (1 - x) ** 2 + 100 * (y - x * x) ** 2, g: (x, y) => [-2 * (1 - x) - 400 * x * (y - x * x), 200 * (y - x * x)], h: (x, y) => [2 - 400 * y + 1200 * x * x, -400 * x, 200] },
  beale: {
    f: (x, y) => (1.5 - x + x * y) ** 2 + (2.25 - x + x * y * y) ** 2 + (2.625 - x + x * y ** 3) ** 2,
    g: (x, y) => { const a = 1.5 - x + x * y, b = 2.25 - x + x * y * y, c = 2.625 - x + x * y ** 3; return [2 * a * (y - 1) + 2 * b * (y * y - 1) + 2 * c * (y ** 3 - 1), 2 * x * (a + 2 * y * b + 3 * y * y * c)]; },
    h: (x, y) => { const a = 1.5 - x + x * y, b = 2.25 - x + x * y * y, c = 2.625 - x + x * y ** 3; return [2 * ((y - 1) ** 2 + (y * y - 1) ** 2 + (y ** 3 - 1) ** 2), 2 * (x * (y - 1) + a) + 2 * (2 * x * y * (y * y - 1) + 2 * y * b) + 2 * (3 * x * y * y * (y ** 3 - 1) + 3 * y * y * c), 2 * x * (x + 2 * b + 4 * x * y * y + 6 * y * c + 9 * x * y ** 4)]; },
  },
  himmelblau: { f: (x, y) => (x * x + y - 11) ** 2 + (x + y * y - 7) ** 2, g: (x, y) => [4 * x * (x * x + y - 11) + 2 * (x + y * y - 7), 2 * (x * x + y - 11) + 4 * y * (x + y * y - 7)], h: (x, y) => [12 * x * x + 4 * y - 42, 4 * x + 4 * y, 12 * y * y + 4 * x - 26] },
  saddle: { f: (x, y) => x * x - y * y + y ** 4 / 4, g: (x, y) => [2 * x, -2 * y + y ** 3], h: (_x, y) => [2, 0, -2 + 3 * y * y] },
  bowl: ill(50),
  rastrigin: { f: (x, y) => 20 + x * x - 10 * Math.cos(2 * Math.PI * x) + y * y - 10 * Math.cos(2 * Math.PI * y), g: (x, y) => [2 * x + 20 * Math.PI * Math.sin(2 * Math.PI * x), 2 * y + 20 * Math.PI * Math.sin(2 * Math.PI * y)], h: (x, y) => [2 + 40 * Math.PI ** 2 * Math.cos(2 * Math.PI * x), 0, 2 + 40 * Math.PI ** 2 * Math.cos(2 * Math.PI * y)] },
  plateau: { f: (x, y) => -Math.exp(-(x * x + y * y) / 2), g: (x, y) => { const e = Math.exp(-(x * x + y * y) / 2); return [x * e, y * e]; }, h: (x, y) => { const e = Math.exp(-(x * x + y * y) / 2); return [e * (1 - x * x), -x * y * e, e * (1 - y * y)]; } },
};

/** Eigenvalues of the symmetric 2x2 [[a, b], [b, c]], larger first. */
export function eig2(a: number, b: number, c: number): [number, number] {
  const m = (a + c) / 2, d = Math.hypot((a - c) / 2, b);
  return [m + d, m - d];
}

export type Run = { x: number[]; y: number[]; f: number[]; gn: number[]; status: 'converged' | 'diverged' | 'singular' | 'running'; steps: number };

export type Opts = { beta?: number; rho?: number; b1?: number; b2?: number; eps?: number; gtol?: number };

export function run(o: Obj, method: Method, x0: number, y0: number, lr: number, steps: number, opt: Opts = {}): Run {
  const beta = opt.beta ?? 0.9, rho = opt.rho ?? 0.9, b1 = opt.b1 ?? 0.9, b2 = opt.b2 ?? 0.999, eps = opt.eps ?? 1e-8, gtol = opt.gtol ?? 1e-6;
  let x = x0, y = y0, vx = 0, vy = 0, sx = 0, sy = 0, mx = 0, my = 0;
  const X = [x], Y = [y], F = [o.f(x, y)], G: number[] = [];
  let g = o.g(x, y); G.push(Math.hypot(g[0], g[1]));
  let status: Run['status'] = 'running';
  if (!Number.isFinite(F[0]) || !Number.isFinite(G[0])) return { x: X, y: Y, f: F, gn: G, status: 'diverged', steps: 0 };
  for (let k = 1; k <= steps; k++) {
    if (G[k - 1] < gtol) { status = 'converged'; break; }
    if (method === 'gd') { x -= lr * g[0]; y -= lr * g[1]; }
    else if (method === 'momentum') { vx = beta * vx - lr * g[0]; vy = beta * vy - lr * g[1]; x += vx; y += vy; }
    else if (method === 'nesterov') { const q = o.g(x + beta * vx, y + beta * vy); vx = beta * vx - lr * q[0]; vy = beta * vy - lr * q[1]; x += vx; y += vy; }
    else if (method === 'adagrad') { sx += g[0] * g[0]; sy += g[1] * g[1]; x -= lr * g[0] / (Math.sqrt(sx) + eps); y -= lr * g[1] / (Math.sqrt(sy) + eps); }
    else if (method === 'rmsprop') { sx = rho * sx + (1 - rho) * g[0] * g[0]; sy = rho * sy + (1 - rho) * g[1] * g[1]; x -= lr * g[0] / (Math.sqrt(sx) + eps); y -= lr * g[1] / (Math.sqrt(sy) + eps); }
    else if (method === 'adam') {
      mx = b1 * mx + (1 - b1) * g[0]; my = b1 * my + (1 - b1) * g[1]; sx = b2 * sx + (1 - b2) * g[0] * g[0]; sy = b2 * sy + (1 - b2) * g[1] * g[1];
      const c1 = 1 - b1 ** k, c2 = 1 - b2 ** k;
      x -= lr * (mx / c1) / (Math.sqrt(sx / c2) + eps); y -= lr * (my / c1) / (Math.sqrt(sy / c2) + eps);
    } else {
      const [a, b, c] = o.h(x, y), det = a * c - b * b;
      if (!Number.isFinite(det) || Math.abs(det) < 1e-12 * Math.max(1, a * a + c * c)) { status = 'singular'; break; }
      x -= lr * (c * g[0] - b * g[1]) / det; y -= lr * (a * g[1] - b * g[0]) / det;
    }
    const fv = o.f(x, y);
    g = o.g(x, y);
    const gn = Math.hypot(g[0], g[1]);
    if (!Number.isFinite(fv) || !Number.isFinite(gn) || Math.abs(x) > 1e8 || Math.abs(y) > 1e8 || Math.abs(fv) > 1e30) { status = 'diverged'; break; }
    X.push(x); Y.push(y); F.push(fv); G.push(gn);
  }
  if (status === 'running' && G[G.length - 1] < gtol) status = 'converged';
  return { x: X, y: Y, f: F, gn: G, status, steps: X.length - 1 };
}

/** Steps for a method to bring f(x, y) = (x² + κ y²)/2 from (1, 1) below tol × f0, with its textbook best settings. Infinity if it never does. */
export function stepsForKappa(method: 'gd' | 'gd-safe' | 'momentum' | 'newton', kappa: number, tol = 1e-6, cap = 200000): number {
  const f = (x: number, y: number) => 0.5 * (x * x + kappa * y * y), f0 = f(1, 1);
  const sk = Math.sqrt(kappa);
  let x = 1, y = 1, vx = 0, vy = 0;
  const lrGd = method === 'gd-safe' ? 1 / kappa : 2 / (1 + kappa), lrM = 4 / (1 + sk) ** 2, b = ((sk - 1) / (sk + 1)) ** 2;
  for (let k = 0; k < cap; k++) {
    if (f(x, y) < tol * f0) return k;
    if (method === 'newton') { x = 0; y = 0; } else if (method === 'momentum') { vx = b * vx - lrM * x; vy = b * vy - lrM * kappa * y; x += vx; y += vy; } else { x -= lrGd * x; y -= lrGd * kappa * y; }
  }
  return Infinity;
}
/** Per-step shrink factor of gradient descent on a quadratic with curvatures lo <= hi: max |1 - lr λ|. */
export const gdRate = (lo: number, hi: number, lr: number) => Math.max(Math.abs(1 - lr * lo), Math.abs(1 - lr * hi));
/** The step size 2/(L + μ) gives the best possible gdRate, (κ − 1)/(κ + 1). */
export const bestGdRate = (kappa: number) => (kappa - 1) / (kappa + 1);

/** Contour-shading values: log-compressed height above the lowest sampled value. */
export function field(o: Obj, xa: number, xb: number, ya: number, yb: number, nx: number, ny: number): { v: Float32Array; lo: number; hi: number } {
  const v = new Float32Array(nx * ny); let lo = Infinity, hi = -Infinity;
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const t = o.f(xa + ((i + 0.5) / nx) * (xb - xa), yb - ((j + 0.5) / ny) * (yb - ya));
    v[j * nx + i] = t; if (Number.isFinite(t)) { if (t < lo) lo = t; if (t > hi) hi = t; }
  }
  if (!(hi > lo)) { lo = 0; hi = 1; }
  return { v, lo, hi };
}

/** What kind of point a path ended on, judged from the Hessian there. */
export function endKind(o: Obj, x: number, y: number): 'minimum' | 'saddle' | 'maximum' | 'flat' {
  const [a, b, c] = o.h(x, y); if (![a, b, c].every(Number.isFinite)) return 'flat';
  const [l1, l2] = eig2(a, b, c), tol = 1e-6;
  if (Math.abs(l1) < tol && Math.abs(l2) < tol) return 'flat';
  if (l2 > -tol && l1 > tol) return 'minimum';
  if (l1 < tol && l2 < -tol) return 'maximum';
  return 'saddle';
}
