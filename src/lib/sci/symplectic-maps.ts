// Area-preserving (symplectic) maps (#T2015): Chirikov standard map, Henon quadratic map, Froeschle 4D map; Lyapunov exponent,
// rotation number, Greene residues and the KAM breakup, chaotic diffusion D(K), and symplectic vs non-symplectic integrators. Pure maths, no DOM.
// References: Chirikov (1979) Phys. Rep. 52, 263; Henon (1969) Q. Appl. Math. 27, 291; Froeschle (1972) Astron. Astrophys. 16, 172;
// Greene (1979) J. Math. Phys. 20, 1183; Rechester and White (1980) Phys. Rev. Lett. 44, 1586; Hairer, Lubich and Wanner (2006) Geometric Numerical Integration.
export const TWO_PI = 2 * Math.PI;
export type MapId = 'standard' | 'henon' | 'froeschle';
export interface MapPars { K: number; alpha: number; beta: number }
export const wrap2pi = (x: number) => x - TWO_PI * Math.floor(x / TWO_PI);
export const wrap1 = (x: number) => x - Math.floor(x);
export function rng(seed: number) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/** One step of a map in place. State: standard (q, p), henon (x, y), froeschle (x1, x2, y1, y2). Standard and Froeschle are taken modulo one period. */
export function step(id: MapId, P: MapPars, s: number[]): void {
  if (id === 'standard') {
    const p = s[1] + P.K * Math.sin(s[0]); s[0] = wrap2pi(s[0] + p); s[1] = wrap2pi(p);
  } else if (id === 'henon') {
    const c = Math.cos(P.alpha), sn = Math.sin(P.alpha), x = s[0], t = s[1] - x * x;
    s[0] = x * c - t * sn; s[1] = x * sn + t * c;
  } else {
    const a = 1 / TWO_PI, g = P.beta * a * Math.sin(TWO_PI * (s[0] + s[1]));
    const y1 = s[2] + P.K * a * Math.sin(TWO_PI * s[0]) + g, y2 = s[3] + P.K * a * Math.sin(TWO_PI * s[1]) + g;
    s[0] = wrap1(s[0] + y1); s[1] = wrap1(s[1] + y2); s[2] = wrap1(y1); s[3] = wrap1(y2);
  }
}
/** Jacobian (row-major, n x n) of one step at the state s (before the step). Standard: variables (q, p). */
export function jac(id: MapId, P: MapPars, s: number[]): number[][] {
  if (id === 'standard') { const c = P.K * Math.cos(s[0]); return [[1 + c, 1], [c, 1]]; }
  if (id === 'henon') { const c = Math.cos(P.alpha), sn = Math.sin(P.alpha), x = s[0]; return [[c + 2 * x * sn, -sn], [sn - 2 * x * c, c]]; }
  const a1 = P.K * Math.cos(TWO_PI * s[0]), a2 = P.K * Math.cos(TWO_PI * s[1]), b = P.beta * Math.cos(TWO_PI * (s[0] + s[1]));
  // y' = y + A (x), x' = x + y'  with A = [[a1 + b, b], [b, a2 + b]]
  const A = [[a1 + b, b], [b, a2 + b]];
  return [[1 + A[0][0], A[0][1], 1, 0], [A[1][0], 1 + A[1][1], 0, 1], [A[0][0], A[0][1], 1, 0], [A[1][0], A[1][1], 0, 1]]; // rows x1', x2', y1', y2' against (x1, x2, y1, y2)
}
export const dimOf = (id: MapId) => (id === 'froeschle' ? 4 : 2);
const matvec = (M: number[][], v: number[]) => M.map((r) => r.reduce((s, m, j) => s + m * v[j], 0));
const matmul = (A: number[][], B: number[][]) => A.map((r) => B[0].map((_, j) => r.reduce((s, a, k) => s + a * B[k][j], 0)));

/** Orbit points: first two coordinates (and for the 4D map also the last pair) for n steps. Stops early if the orbit escapes (Henon). */
export function orbit(id: MapId, P: MapPars, s0: number[], n: number): { a: Float64Array; b: Float64Array; c?: Float64Array; d?: Float64Array; escaped: boolean; count: number } {
  const s = s0.slice(), a = new Float64Array(n), b = new Float64Array(n), four = id === 'froeschle', c = four ? new Float64Array(n) : undefined, d = four ? new Float64Array(n) : undefined;
  let k = 0, escaped = false;
  for (; k < n; k++) {
    step(id, P, s);
    if (!Number.isFinite(s[0]) || Math.abs(s[0]) > 1e4 || Math.abs(s[1]) > 1e4) { escaped = true; break; }
    if (four) { a[k] = s[0]; b[k] = s[2]; c![k] = s[1]; d![k] = s[3]; } else { a[k] = s[0]; b[k] = s[1]; }
  }
  return { a, b, c, d, escaped, count: k };
}

/** Largest Lyapunov exponent per step from the tangent map (one vector, renormalised each step). */
export function lyapunov(id: MapId, P: MapPars, s0: number[], n: number, warm = 100): number {
  const s = s0.slice(); for (let i = 0; i < warm; i++) step(id, P, s);
  let v = s.map((_, i) => (i === 0 ? 1 : i === 1 ? 0.5 : 0.25)), sum = 0, m = 0;
  const nv = Math.hypot(...v); v = v.map((x) => x / nv);
  for (let i = 0; i < n; i++) {
    const J = jac(id, P, s); v = matvec(J, v); const nn = Math.hypot(...v);
    if (!Number.isFinite(nn) || nn === 0) return NaN;
    sum += Math.log(nn); v = v.map((x) => x / nn); step(id, P, s); m++;
    if (id === 'henon' && (Math.abs(s[0]) > 1e4 || Math.abs(s[1]) > 1e4)) return NaN;
  }
  return sum / m;
}

/** Rotation number of a standard-map orbit: the mean of p (taken in [0, 2 pi)) divided by 2 pi. For a torus this is the winding number. */
export function rotationNumber(K: number, q0: number, p0: number, n: number): number {
  const s = [wrap2pi(q0), wrap2pi(p0)], P = { K, alpha: 0, beta: 0 }; let sum = 0;
  for (let i = 0; i < n; i++) { step('standard', P, s); sum += s[1]; }
  return sum / n / TWO_PI;
}

/** Maximum of |det J - 1| (2D) or ||J^T Omega J - Omega|| (4D) at a state: zero for a symplectic map. */
export function symplecticDefect(id: MapId, P: MapPars, s: number[]): number {
  const J = jac(id, P, s), n = J.length, h = n / 2;
  if (n === 2) return Math.abs(J[0][0] * J[1][1] - J[0][1] * J[1][0] - 1);
  const Om = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i < h && j === i + h ? 1 : i >= h && j === i - h ? -1 : 0)));
  const Jt = J[0].map((_, j) => J.map((r) => r[j])), R = matmul(matmul(Jt, Om), J);
  let mx = 0; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) mx = Math.max(mx, Math.abs(R[i][j] - Om[i][j])); return mx;
}

/** Rotation number of a Henon-map orbit around the elliptic fixed point at the origin: the mean angle advanced per step divided by 2 pi. NaN if the orbit escapes. */
export function henonRotation(alpha: number, x0: number, y0: number, n: number): number {
  const P = { K: 0, alpha, beta: 0 }, s = [x0, y0]; let ang = Math.atan2(y0, x0), tot = 0;
  for (let i = 0; i < n; i++) {
    step('henon', P, s); if (!(Math.abs(s[0]) < 1e4 && Math.abs(s[1]) < 1e4)) return NaN;
    const a = Math.atan2(s[1], s[0]); let d = a - ang; while (d < 0) d += TWO_PI; while (d >= TWO_PI) d -= TWO_PI; tot += d; ang = a;
  }
  return tot / n / TWO_PI;
}
/** Newton search for a period-n point of an unwrapped planar map (Henon) from a guess; returns the point, the trace of the n-step tangent matrix and Greene's residue, or null. */
export function henonPeriodic(alpha: number, n: number, guess: [number, number]): { x: number; y: number; trace: number; residue: number; stable: boolean } | null {
  const P = { K: 0, alpha, beta: 0 }; let x = guess[0], y = guess[1];
  const run = (a: number, b: number) => { const s = [a, b]; let M = [[1, 0], [0, 1]]; for (let i = 0; i < n; i++) { const J = jac('henon', P, s); M = matmul(J, M); step('henon', P, s); } return { s, M }; };
  for (let it = 0; it < 80; it++) {
    const { s, M } = run(x, y), fx = s[0] - x, fy = s[1] - y, a = M[0][0] - 1, b = M[0][1], c = M[1][0], d = M[1][1] - 1, det = a * d - b * c;
    if (!Number.isFinite(det) || Math.abs(det) < 1e-14) return null;
    const dx = (d * fx - b * fy) / det, dy = (-c * fx + a * fy) / det; x -= dx; y -= dy;
    if (Math.abs(x) > 1e3 || Math.abs(y) > 1e3) return null;
    if (Math.hypot(dx, dy) < 1e-13) { const { M: M2 } = run(x, y), tr = M2[0][0] + M2[1][1]; return { x, y, trace: tr, residue: (2 - tr) / 4, stable: Math.abs(tr) < 2 }; }
  }
  return null;
}

// ------------------------------------------------------------------ periodic orbits and Greene's residue (standard map)
export interface PeriodicOrbit { q0: number; p0: number; trace: number; residue: number; kind: 'stable' | 'unstable' | 'reflection' }
/** Run q steps of the standard map on the plane (no wrapping), returning the end point and the tangent matrix. */
function runLift(K: number, q: number, a: number, b: number) {
  let m: number[][] = [[1, 0], [0, 1]];
  for (let i = 0; i < q; i++) { const c = K * Math.cos(a); b += K * Math.sin(a); a += b; m = matmul([[1 + c, 1], [c, 1]], m); }
  return { a, b, m };
}
/** Symmetric periodic orbits of rotation number p/q (starting on q = 0 or q = pi), found by scanning the momentum and bisecting.
 *  Residue R = (2 - trace M) / 4 (Greene 1979): 0 < R < 1 is stable (elliptic), R < 0 or R > 1 is unstable. */
export function periodicOrbits(K: number, p: number, q: number): PeriodicOrbit[] {
  const out: PeriodicOrbit[] = [], centre = (TWO_PI * p) / q, half = Math.min(Math.PI, K + 0.5), N = Math.min(6000, 500 + 40 * q);
  for (const q0 of [0, Math.PI]) {
    const g = (p0: number) => runLift(K, q, q0, p0).a - q0 - TWO_PI * p;
    let pa = centre - half, ga = g(pa);
    for (let i = 1; i <= N; i++) {
      const pb = centre - half + (2 * half * i) / N, gb = g(pb);
      if (ga * gb <= 0 && (ga !== 0 || gb !== 0)) {
        let lo = pa, hi = pb, glo = ga;
        for (let it = 0; it < 70; it++) { const mid = (lo + hi) / 2, gm = g(mid); if (glo * gm <= 0) hi = mid; else { lo = mid; glo = gm; } }
        const p0 = (lo + hi) / 2, r = runLift(K, q, q0, p0);
        if (Math.abs(r.b - p0) < 1e-6 && Math.abs(r.a - q0 - TWO_PI * p) < 1e-6) {
          const tr = r.m[0][0] + r.m[1][1], R = (2 - tr) / 4;
          if (!out.some((o) => Math.abs(o.residue - R) < 1e-7 && Math.abs(wrap2pi(o.q0) - wrap2pi(q0)) < 1e-6 && Math.abs(o.p0 - p0) < 1e-6)) out.push({ q0, p0, trace: tr, residue: R, kind: R > 0 && R < 1 ? 'stable' : 'unstable' });
        }
      }
      pa = pb; ga = gb;
    }
  }
  return out;
}
/** The elliptic (stable) residue of the p/q orbit, or NaN if the orbit has gone unstable or does not exist. Largest residue between 0 and 1 of the symmetric orbits. */
export function stableResidue(K: number, p: number, q: number): number {
  let best = NaN; for (const o of periodicOrbits(K, p, q)) if (o.residue > 0 && o.residue < 1 && !(o.residue <= best)) best = o.residue; return best;
}
/** Fibonacci approximants F(n-1)/F(n) of the golden-mean rotation number. */
export function goldenApproximants(count: number): { p: number; q: number }[] {
  const out: { p: number; q: number }[] = []; let a = 1, b = 1; // 1/1, then 1/2, 2/3, 3/5 ...
  let p = 1, q = 1; out.push({ p, q });
  for (let i = 1; i < count; i++) { const np = q, nq = p + q; p = np; q = nq; out.push({ p, q }); } void a; void b; return out;
}
/** K at which the stable residue of the p/q orbit equals 1/4 (Greene's criterion), searched between lo and hi (a sign change is needed). */
export function greeneK(p: number, q: number, lo = 0.9, hi = 1.0, target = 0.25): number {
  const f = (K: number) => { let r = 0; for (const o of periodicOrbits(K, p, q)) if (o.residue > r) r = o.residue; return r - target; };
  let a = lo, b = hi, fa = f(a), fb = f(b);
  if (fa * fb > 0) return NaN;
  for (let i = 0; i < 45; i++) { const m = (a + b) / 2, fm = f(m); if (fa * fm <= 0) { b = m; fb = fm; } else { a = m; fa = fm; } }
  void fb; return (a + b) / 2;
}

// ------------------------------------------------------------------ chaotic diffusion of the standard map
/** Bessel function J_n(x) (integer n) from its integral, 1/pi times the integral of cos(n t - x sin t) over 0..pi (Simpson, 2000 intervals). */
export function besselJ(n: number, x: number): number {
  const N = 2000, h = Math.PI / N, f = (t: number) => Math.cos(n * t - x * Math.sin(t)); let s = f(0) + f(Math.PI);
  for (let i = 1; i < N; i++) s += f(i * h) * (i % 2 ? 4 : 2); return (s * h) / 3 / Math.PI;
}
/** Quasilinear diffusion coefficient K^2 / 4 for D defined by <(dp)^2> = 2 D n. */
export const dQuasilinear = (K: number) => (K * K) / 4;
/** Rechester-White (1980) result including the first correlations: D = (K^2 / 4)(1 - 2 J_2(K) + 2 J_2(K)^2); a good guide for K above about 8, away from accelerator modes. */
export const dRechesterWhite = (K: number) => { const j = besselJ(2, K); return (K * K / 4) * (1 - 2 * j + 2 * j * j); };
/** Measured D = <(p_n - p_0)^2> / (2 n) over many random starts; the momentum is not wrapped, so dp is the sum of K sin q. */
export function diffusion(K: number, orbits: number, n: number, seed = 1): { D: number; se: number; ratio: number } {
  const r = rng(seed), vals: number[] = [];
  for (let k = 0; k < orbits; k++) { let q = TWO_PI * r(), p = TWO_PI * r(), dp = 0; for (let i = 0; i < n; i++) { const kick = K * Math.sin(q); dp += kick; p += kick; q += p; q = wrap2pi(q); p = wrap2pi(p); } vals.push((dp * dp) / (2 * n)); }
  const D = vals.reduce((a, b) => a + b, 0) / orbits, v = vals.reduce((a, b) => a + (b - D) ** 2, 0) / Math.max(1, orbits - 1);
  return { D, se: Math.sqrt(v / orbits), ratio: D / dQuasilinear(K) };
}

// ------------------------------------------------------------------ symplectic vs non-symplectic integrators for the pendulum H = p^2/2 - cos q
export type Method = 'euler' | 'symplectic-euler' | 'verlet' | 'rk4' | 'yoshida4';
export const METHODS: { id: Method; name: string; symplectic: boolean; order: number }[] = [
  { id: 'euler', name: 'Explicit Euler', symplectic: false, order: 1 },
  { id: 'symplectic-euler', name: 'Symplectic Euler', symplectic: true, order: 1 },
  { id: 'verlet', name: 'Stormer-Verlet (leapfrog)', symplectic: true, order: 2 },
  { id: 'rk4', name: 'Runge-Kutta 4', symplectic: false, order: 4 },
  { id: 'yoshida4', name: 'Yoshida 4th order', symplectic: true, order: 4 },
];
export const pendulumH = (q: number, p: number) => 0.5 * p * p - Math.cos(q);
const verletStep = (s: number[], h: number) => { s[1] -= (h / 2) * Math.sin(s[0]); s[0] += h * s[1]; s[1] -= (h / 2) * Math.sin(s[0]); };
const Y1 = 1 / (2 - Math.cbrt(2)), Y0 = -Math.cbrt(2) / (2 - Math.cbrt(2));
export function integrateStep(m: Method, s: number[], h: number): void {
  const [q, p] = s;
  if (m === 'euler') { s[0] = q + h * p; s[1] = p - h * Math.sin(q); }
  else if (m === 'symplectic-euler') { s[1] = p - h * Math.sin(q); s[0] = q + h * s[1]; }
  else if (m === 'verlet') verletStep(s, h);
  else if (m === 'yoshida4') { verletStep(s, Y1 * h); verletStep(s, Y0 * h); verletStep(s, Y1 * h); }
  else {
    const f = (a: number, b: number) => [b, -Math.sin(a)], k1 = f(q, p), k2 = f(q + (h / 2) * k1[0], p + (h / 2) * k1[1]), k3 = f(q + (h / 2) * k2[0], p + (h / 2) * k2[1]), k4 = f(q + h * k3[0], p + h * k3[1]);
    s[0] = q + (h / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]); s[1] = p + (h / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]);
  }
}
/** Energy error H - H0 and the phase-space area factor det J of the whole map after each sampled time (J from central differences of four neighbouring
 *  runs, eps = 1e-6): exactly 1 for a symplectic method, whatever the step size. */
export function integratorRun(m: Method, h: number, n: number, q0: number, p0: number, samples = 200) {
  const s = [q0, p0], H0 = pendulumH(q0, p0), t: number[] = [], err: number[] = [], area: number[] = [], e = 1e-6;
  const nb = [[q0 + e, p0], [q0 - e, p0], [q0, p0 + e], [q0, p0 - e]];
  const det = () => { const dq = [(nb[0][0] - nb[1][0]) / (2 * e), (nb[0][1] - nb[1][1]) / (2 * e)], dp = [(nb[2][0] - nb[3][0]) / (2 * e), (nb[2][1] - nb[3][1]) / (2 * e)]; return dq[0] * dp[1] - dq[1] * dp[0]; };
  const every = Math.max(1, Math.floor(n / samples));
  for (let i = 0; i <= n; i++) {
    if (i % every === 0) { t.push(i * h); err.push(pendulumH(s[0], s[1]) - H0); area.push(det()); }
    integrateStep(m, s, h); for (const r of nb) integrateStep(m, r, h);
  }
  return { t, err, area, final: s.slice() };
}
