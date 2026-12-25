// Numerical integrators for ODEs: Euler, symplectic Euler, midpoint (RK2), RK4, velocity-Verlet leapfrog,
// implicit midpoint and backward Euler, with energy, phase-space area, observed order and stability regions.
// Pure maths, no DOM. State y = [q..., p...] for the mechanical systems.

export type Method = 'euler' | 'sympeuler' | 'rk2' | 'rk4' | 'leapfrog' | 'imid' | 'beuler';
export const METHODS: { id: Method; name: string; order: number; kind: string }[] = [
  { id: 'euler', name: 'Euler', order: 1, kind: 'explicit' },
  { id: 'sympeuler', name: 'Symplectic Euler', order: 1, kind: 'explicit, symplectic' },
  { id: 'rk2', name: 'Midpoint (RK2)', order: 2, kind: 'explicit' },
  { id: 'rk4', name: 'RK4', order: 4, kind: 'explicit' },
  { id: 'leapfrog', name: 'Leapfrog (Verlet)', order: 2, kind: 'explicit, symplectic' },
  { id: 'imid', name: 'Implicit midpoint', order: 2, kind: 'implicit, symplectic' },
  { id: 'beuler', name: 'Backward Euler', order: 1, kind: 'implicit' },
];

export type System = {
  id: string; name: string; dim: number;
  f: (t: number, y: ArrayLike<number>, out: number[]) => void;
  /** Mechanical systems q'' = force(q): the first dim/2 entries are q, the rest p. Needed by leapfrog and symplectic Euler. */
  force?: (q: ArrayLike<number>, out: number[]) => void;
  y0: number[]; T: number;
  H?: (y: ArrayLike<number>) => number;
  exact?: (t: number) => number[];
};

export function harmonic(omega = 1, q0 = 1, p0 = 0): System {
  return {
    id: 'harmonic', name: 'Harmonic oscillator', dim: 2, y0: [q0, p0], T: 20,
    f: (t, y, o) => { o[0] = y[1]; o[1] = -omega * omega * y[0]; },
    force: (q, o) => { o[0] = -omega * omega * q[0]; },
    H: (y) => 0.5 * y[1] * y[1] + 0.5 * omega * omega * y[0] * y[0],
    exact: (t) => [q0 * Math.cos(omega * t) + (p0 / omega) * Math.sin(omega * t), -q0 * omega * Math.sin(omega * t) + p0 * Math.cos(omega * t)],
  };
}
/** Pendulum q'' = -sin q, H = p^2/2 + 1 - cos q (zero at rest at the bottom). */
export function pendulum(q0 = 2, p0 = 0): System {
  return {
    id: 'pendulum', name: 'Pendulum', dim: 2, y0: [q0, p0], T: 60,
    f: (t, y, o) => { o[0] = y[1]; o[1] = -Math.sin(y[0]); },
    force: (q, o) => { o[0] = -Math.sin(q[0]); },
    H: (y) => 0.5 * y[1] * y[1] + 1 - Math.cos(y[0]),
  };
}
/** Kepler problem with eccentricity e, started at the far point; period 2 pi, H = -1/2. */
export function kepler(e = 0.6): System {
  return {
    id: 'kepler', name: 'Kepler orbit', dim: 4, y0: [1 - e, 0, 0, Math.sqrt((1 + e) / (1 - e))], T: 6 * Math.PI,
    f: (t, y, o) => { const r = Math.hypot(y[0], y[1]), r3 = r * r * r; o[0] = y[2]; o[1] = y[3]; o[2] = -y[0] / r3; o[3] = -y[1] / r3; },
    force: (q, o) => { const r = Math.hypot(q[0], q[1]), r3 = r * r * r; o[0] = -q[0] / r3; o[1] = -q[1] / r3; },
    H: (y) => 0.5 * (y[2] * y[2] + y[3] * y[3]) - 1 / Math.hypot(y[0], y[1]),
    exact: undefined,
  };
}
export const angularMomentum = (y: ArrayLike<number>) => y[0] * y[3] - y[1] * y[2];
/** Prothero-Robinson stiff problem y' = -lambda (y - cos t) - sin t, y(0) = 1: the exact answer is cos t whatever lambda is. */
export function stiff(lambda = 1000): System {
  return {
    id: 'stiff', name: 'Stiff problem', dim: 1, y0: [1], T: 6,
    f: (t, y, o) => { o[0] = -lambda * (y[0] - Math.cos(t)) - Math.sin(t); },
    exact: (t) => [Math.cos(t)],
  };
}
/** Dahlquist test equation y' = lambda y, y(0) = 1. */
export function dahlquist(lambda = -1): System {
  return { id: 'dahlquist', name: 'Test equation', dim: 1, y0: [1], T: 10, f: (t, y, o) => { o[0] = lambda * y[0]; }, exact: (t) => [Math.exp(lambda * t)] };
}

export const supports = (s: System, m: Method) => (m !== 'leapfrog' && m !== 'sympeuler') || !!s.force;

function solveLinear(A: number[][], b: number[]): number[] | null {
  const n = b.length; const M = A.map((r, i) => [...r, b[i]]);
  for (let c = 0; c < n; c++) {
    let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
    if (Math.abs(M[p][c]) < 1e-300) return null; [M[c], M[p]] = [M[p], M[c]];
    for (let r = c + 1; r < n; r++) { const k = M[r][c] / M[c][c]; for (let j = c; j <= n; j++) M[r][j] -= k * M[c][j]; }
  }
  const x = new Array(n).fill(0);
  for (let r = n - 1; r >= 0; r--) { let s = M[r][n]; for (let j = r + 1; j < n; j++) s -= M[r][j] * x[j]; x[r] = s / M[r][r]; }
  return x;
}

/** One step of an implicit method: z solves z = y + h f(t + c h, a y + b z) (a = b = 1/2, c = 1/2 for midpoint; a = 0, b = 1, c = 1 for backward Euler). */
function implicitStep(s: System, t: number, y: number[], h: number, a: number, b: number, c: number): number[] {
  const n = s.dim, f0 = new Array(n).fill(0), f1 = new Array(n).fill(0);
  let z = y.slice();
  for (let it = 0; it < 40; it++) {
    const w = z.map((zi, i) => a * y[i] + b * zi); s.f(t + c * h, w, f0);
    const G = z.map((zi, i) => zi - y[i] - h * f0[i]);
    const J: number[][] = Array.from({ length: n }, (_, i) => new Array(n).fill(0).map((_, j) => (i === j ? 1 : 0)));
    for (let j = 0; j < n; j++) {
      const d = 1e-7 * (1 + Math.abs(w[j])), w2 = w.slice(); w2[j] += d; s.f(t + c * h, w2, f1);
      for (let i = 0; i < n; i++) J[i][j] -= h * b * (f1[i] - f0[i]) / d;
    }
    const dz = solveLinear(J, G); if (!dz) break;
    let mx = 0, sc = 1; for (let i = 0; i < n; i++) { z[i] -= dz[i]; mx = Math.max(mx, Math.abs(dz[i])); sc = Math.max(sc, Math.abs(z[i])); }
    if (!(mx <= 1e-13 * sc)) { if (!isFinite(mx)) break; } else break;
  }
  return z;
}

export function step(s: System, m: Method, t: number, y: number[], h: number): number[] {
  const n = s.dim, k1 = new Array(n), k2 = new Array(n), k3 = new Array(n), k4 = new Array(n);
  const ax = (a: number[], k: number[], c: number) => a.map((v, i) => v + c * k[i]);
  switch (m) {
    case 'euler': s.f(t, y, k1); return ax(y, k1, h);
    case 'rk2': s.f(t, y, k1); s.f(t + h / 2, ax(y, k1, h / 2), k2); return ax(y, k2, h);
    case 'rk4':
      s.f(t, y, k1); s.f(t + h / 2, ax(y, k1, h / 2), k2); s.f(t + h / 2, ax(y, k2, h / 2), k3); s.f(t + h, ax(y, k3, h), k4);
      return y.map((v, i) => v + (h / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]));
    case 'leapfrog': case 'sympeuler': {
      const d = n / 2, q = y.slice(0, d), p = y.slice(d), F = new Array(d);
      if (m === 'sympeuler') { s.force!(q, F); for (let i = 0; i < d; i++) { p[i] += h * F[i]; q[i] += h * p[i]; } return [...q, ...p]; }
      s.force!(q, F); for (let i = 0; i < d; i++) { p[i] += 0.5 * h * F[i]; q[i] += h * p[i]; }
      s.force!(q, F); for (let i = 0; i < d; i++) p[i] += 0.5 * h * F[i];
      return [...q, ...p];
    }
    case 'imid': return implicitStep(s, t, y, h, 0.5, 0.5, 0.5);
    case 'beuler': return implicitStep(s, t, y, h, 0, 1, 1);
  }
}

/** Where and how a run went wrong: the step (1-based, the step that produced the bad number), the time, the first bad component, its value, the step size and a sentence. */
export type Blowup = { step: number; t: number; component: number; value: number; h: number; message: string };
export type Run = { t: number[]; y: number[][]; H: number[]; blown: boolean; steps: number; blowup?: Blowup };
/**
 * Integrate from 0 to T with step h; stops early (blown) if a number is not finite or larger than 1e12 in size.
 * When that happens `blowup` says which step it was (`step`, 1-based: steps completed before it = `steps`), at what time, which component
 * (0-based index into y), what value it took and the step size, plus a `message` ready to show.
 */
export function integrate(s: System, m: Method, h: number, T = s.T, y0 = s.y0, every = 1): Run {
  const n = Math.max(1, Math.round(T / h)), hh = T / n;
  const t = [0], y = [y0.slice()], H = [s.H ? s.H(y0) : NaN]; let cur = y0.slice(), blown = false, i = 0, blowup: Blowup | undefined;
  for (; i < n; i++) {
    cur = step(s, m, i * hh, cur, hh);
    const bad = cur.findIndex((v) => !(isFinite(v) && Math.abs(v) < 1e12));
    if (bad >= 0) {
      blown = true;
      const value = cur[bad], tt = (i + 1) * hh;
      blowup = { step: i + 1, t: tt, component: bad, value, h: hh, message: `Blew up at step ${i + 1} of ${n} (t = ${+tt.toPrecision(6)}, step size h = ${+hh.toPrecision(6)}): component ${bad} became ${Number.isFinite(value) ? value.toExponential(3) : String(value)}, which is not finite or is larger than 1e12.` };
      break;
    }
    if ((i + 1) % every === 0 || i === n - 1) { t.push((i + 1) * hh); y.push(cur.slice()); H.push(s.H ? s.H(cur) : NaN); }
  }
  return blowup ? { t, y, H, blown, steps: i, blowup } : { t, y, H, blown, steps: i };
}

/** Area of a polygon (shoelace). */
export function polyArea(pts: [number, number][]): number {
  let a = 0; for (let i = 0; i < pts.length; i++) { const [x1, y1] = pts[i], [x2, y2] = pts[(i + 1) % pts.length]; a += x1 * y2 - x2 * y1; }
  return Math.abs(a) / 2;
}
/** A small circle of starting points in (q, p) around the start, pushed through n steps; returns the polygon at the start and at the end. */
export function phaseBlob(s: System, m: Method, h: number, T: number, radius = 0.1, npts = 48): { start: [number, number][]; end: [number, number][]; ratio: number } {
  const start: [number, number][] = [], end: [number, number][] = [];
  const n = Math.max(1, Math.round(T / h)), hh = T / n;
  for (let k = 0; k < npts; k++) {
    const a = (2 * Math.PI * k) / npts; let y = s.y0.slice(); y[0] += radius * Math.cos(a); y[s.dim / 2] += radius * Math.sin(a);
    start.push([y[0], y[s.dim / 2]]);
    for (let i = 0; i < n; i++) y = step(s, m, i * hh, y, hh);
    end.push([y[0], y[s.dim / 2]]);
  }
  return { start, end, ratio: polyArea(end) / polyArea(start) };
}

/** Largest error |y(T) - reference| over the components, where the reference is exact or a very fine RK4 run. */
export function errorAtT(s: System, m: Method, h: number, T: number, ref?: number[]): number {
  const r = ref ?? (s.exact ? s.exact(T) : step4ref(s, T)); const y = integrate(s, m, h, T, s.y0, Infinity as unknown as number);
  const e = y.y[y.y.length - 1]; let mx = 0; for (let i = 0; i < e.length; i++) mx = Math.max(mx, Math.abs(e[i] - r[i])); return y.blown ? Infinity : mx;
}
function step4ref(s: System, T: number): number[] { const r = integrate(s, 'rk4', T / 20000, T, s.y0, 1e9); return r.y[r.y.length - 1]; }
/**
 * Observed order: least-squares slope of log error against log h.
 * Guard for a step range that straddles the stability limit: if some steps blow up and others do not, the blown ones have no
 * finite error and a slope through them is meaningless. Then `slope` is fitted to the stable steps only (NaN if fewer than two),
 * `straddles` is true, `stabilityEdge` is the step size where stability ends (found by bisection between the largest stable and the smallest blown
 * step in `hs`, to 0.1 %) and `warning` says so in words. `errs` still lists Infinity for the blown steps.
 */
export function observedOrder(s: System, m: Method, hs: number[], T: number): { slope: number; errs: number[]; straddles: boolean; stabilityEdge?: number; warning?: string } {
  const ref = s.exact ? s.exact(T) : step4ref(s, T);
  const errs = hs.map((h) => errorAtT(s, m, h, T, ref));
  const stable = hs.map((_, i) => i).filter((i) => Number.isFinite(errs[i]));
  const straddles = stable.length > 0 && stable.length < hs.length;
  const use = straddles ? stable : hs.map((_, i) => i);
  const xs = use.map((i) => Math.log(hs[i])), ys = use.map((i) => Math.log(Math.max(errs[i], 1e-300)));
  let slope = NaN;
  if (xs.length >= 2) {
    const mx = xs.reduce((a, b) => a + b) / xs.length, my = ys.reduce((a, b) => a + b) / ys.length;
    let num = 0, den = 0; xs.forEach((x, i) => { num += (x - mx) * (ys[i] - my); den += (x - mx) ** 2; });
    slope = num / den;
  }
  if (!straddles) return { slope, errs, straddles };
  let lo = Math.max(...stable.map((i) => hs[i])), hi = Math.min(...hs.filter((_, i) => !Number.isFinite(errs[i])));
  if (lo > hi) { const t = lo; lo = hi; hi = t; } // non-monotone: still bracket the two groups
  for (let k = 0; k < 40 && hi / lo > 1.001; k++) { const mid = Math.sqrt(lo * hi); (Number.isFinite(errorAtT(s, m, mid, T, ref)) ? (lo = mid) : (hi = mid)); }
  const edge = Math.sqrt(lo * hi), nb = hs.length - stable.length;
  const warning = `${nb} of ${hs.length} step sizes blow up (stability ends near h = ${+edge.toPrecision(3)}), so their errors are infinite and cannot be fitted. The slope uses only the ${stable.length} stable step size${stable.length === 1 ? '' : 's'}${stable.length < 2 ? ' (too few: slope is NaN)' : ''}. Choose step sizes all below ${+edge.toPrecision(3)} to measure the order.`;
  return { slope, errs, straddles, stabilityEdge: edge, warning };
}

// ---- stability on the test equation y' = lambda y, z = h lambda ----
type C = [number, number];
const cmul = (a: C, b: C): C => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
const cdiv = (a: C, b: C): C => { const d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; };
/** Stability function R(z) of a one-step method (amplification per step). Leapfrog and symplectic Euler are not single-step on y' = lambda y; use oscillatorRadius for them. */
export function stabilityFunction(m: Method, z: C): C {
  const z2 = cmul(z, z), z3 = cmul(z2, z), z4 = cmul(z3, z);
  switch (m) {
    case 'euler': return [1 + z[0], z[1]];
    case 'rk2': return [1 + z[0] + z2[0] / 2, z[1] + z2[1] / 2];
    case 'rk4': return [1 + z[0] + z2[0] / 2 + z3[0] / 6 + z4[0] / 24, z[1] + z2[1] / 2 + z3[1] / 6 + z4[1] / 24];
    case 'imid': return cdiv([1 + z[0] / 2, z[1] / 2], [1 - z[0] / 2, -z[1] / 2]);
    case 'beuler': return cdiv([1, 0], [1 - z[0], -z[1]]);
    default: return [NaN, NaN];
  }
}
export const isSingleStep = (m: Method) => m !== 'leapfrog' && m !== 'sympeuler';
export const amp = (m: Method, z: C) => { const r = stabilityFunction(m, z); return Math.hypot(r[0], r[1]); };
/** Furthest point along the negative real axis (and up the imaginary axis) where |R| stays <= 1, scanning outwards from 0. Infinity if it never leaves. */
export function stabilityLimit(m: Method, axis: 'real' | 'imag', max = 60): number {
  const val = (x: number) => amp(m, axis === 'real' ? [-x, 0] : [0, x]);
  const dx = 0.002; let x = 0;
  for (; x < max; x += dx) { if (val(x + dx) > 1 + 1e-12) { let lo = x, hi = x + dx; for (let i = 0; i < 80; i++) { const mid = (lo + hi) / 2; if (val(mid) > 1 + 1e-12) hi = mid; else lo = mid; } return (lo + hi) / 2; } }
  return Infinity;
}
/** The one-step 2x2 map of the oscillator q'' = -w^2 q (h w = hw), and its spectral radius: below 1 decays, 1 neutral, above 1 grows. Works for every method. */
export function oscillatorMap(m: Method, hw: number): number[][] {
  const s = harmonic(1); const c1 = step(s, m, 0, [1, 0], hw), c2 = step(s, m, 0, [0, 1], hw);
  return [[c1[0], c2[0]], [c1[1], c2[1]]];
}
export function oscillatorRadius(m: Method, hw: number): number {
  const [[a, b], [c, d]] = oscillatorMap(m, hw), tr = a + d, det = a * d - b * c, disc = tr * tr / 4 - det;
  return disc >= 0 ? Math.max(Math.abs(tr / 2 + Math.sqrt(disc)), Math.abs(tr / 2 - Math.sqrt(disc))) : Math.sqrt(Math.abs(det));
}
/** Largest h w (up to max) for which the oscillator stays bounded for this method (spectral radius <= 1 + 1e-12). Infinity if none found. */
export function oscillatorLimit(m: Method, max = 20): number {
  const dx = 0.002; for (let x = dx; x < max; x += dx) if (oscillatorRadius(m, x) > 1 + 1e-12) { let lo = x - dx, hi = x; for (let i = 0; i < 60; i++) { const mid = (lo + hi) / 2; if (oscillatorRadius(m, mid) > 1 + 1e-12) hi = mid; else lo = mid; } return (lo + hi) / 2; }
  return Infinity;
}
/** |R| on a grid over the complex plane, row 0 at the top. */
export function stabilityGrid(m: Method, x0: number, x1: number, y0: number, y1: number, nx: number, ny: number): Float32Array {
  const out = new Float32Array(nx * ny);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) out[j * nx + i] = amp(m, [x0 + ((i + 0.5) / nx) * (x1 - x0), y1 - ((j + 0.5) / ny) * (y1 - y0)]);
  return out;
}
