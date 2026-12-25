// #T1630 Point vortices (Kirchhoff / Helmholtz): N singular vortices of strength Gamma_k in a 2D ideal fluid (pure maths, no DOM).
// dx_k/dt = -(1/2pi) sum_j G_j (y_k - y_j)/r^2,   dy_k/dt = (1/2pi) sum_j G_j (x_k - x_j)/r^2.
// Optionally periodic in x with period L (images summed in closed form with a cotangent).
export type Vortices = { G: number[]; period?: number };

const cotc = (a: number, b: number): [number, number] => { // cot of a + ib
  const d = Math.cosh(2 * b) - Math.cos(2 * a); return [Math.sin(2 * a) / d, -Math.sinh(2 * b) / d];
};

/** Velocity (u, v) induced at (x, y) by the vortices at (px[j], py[j]), skipping index `skip`. */
export function velocityAt(x: number, y: number, px: ArrayLike<number>, py: ArrayLike<number>, v: Vortices, skip = -1): [number, number] {
  let u = 0, w = 0; const n = v.G.length, L = v.period;
  for (let j = 0; j < n; j++) {
    if (j === skip) continue; const dx = x - px[j], dy = y - py[j];
    if (L) { const [cr, ci] = cotc(Math.PI * dx / L, Math.PI * dy / L); u += v.G[j] * ci / (2 * L); w += v.G[j] * cr / (2 * L); }
    else { const r2 = dx * dx + dy * dy; u += -v.G[j] * dy / (2 * Math.PI * r2); w += v.G[j] * dx / (2 * Math.PI * r2); }
  }
  return [u, w];
}

/** Right-hand side. State layout: [x_0..x_{n-1}, y_0..y_{n-1}, then tracers x_0.., y_0..] (m tracers). Tracers feel the vortices but do not move them. */
export function rhs(s: Float64Array, v: Vortices, m: number, out: Float64Array) {
  const n = v.G.length; const px = s.subarray(0, n), py = s.subarray(n, 2 * n);
  for (let k = 0; k < n; k++) { const [u, w] = velocityAt(px[k], py[k], px, py, v, k); out[k] = u; out[n + k] = w; }
  const o = 2 * n;
  for (let t = 0; t < m; t++) { const [u, w] = velocityAt(s[o + t], s[o + m + t], px, py, v); out[o + t] = u; out[o + m + t] = w; }
}

/** One classical Runge-Kutta 4 step of size h (in place on s). */
export function rk4(s: Float64Array, h: number, v: Vortices, m: number, work = new Float64Array(s.length * 5)) {
  const N = s.length, k1 = work.subarray(0, N), k2 = work.subarray(N, 2 * N), k3 = work.subarray(2 * N, 3 * N), k4 = work.subarray(3 * N, 4 * N), tmp = work.subarray(4 * N, 5 * N);
  rhs(s, v, m, k1); for (let i = 0; i < N; i++) tmp[i] = s[i] + h / 2 * k1[i];
  rhs(tmp, v, m, k2); for (let i = 0; i < N; i++) tmp[i] = s[i] + h / 2 * k2[i];
  rhs(tmp, v, m, k3); for (let i = 0; i < N; i++) tmp[i] = s[i] + h * k3[i];
  rhs(tmp, v, m, k4); for (let i = 0; i < N; i++) s[i] += h / 6 * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]);
}

/** Dormand-Prince 5(4) with step control. Advances s by exactly `T` (or stops early). Returns the time actually reached and how it ended. */
export function advance(s: Float64Array, T: number, v: Vortices, m: number, tol: number, hStart: number, hMin = 1e-12, dstop = 0, maxSteps = Infinity): { t: number; h: number; steps: number; stopped: 'done' | 'tiny-step' | 'non-finite' | 'collision' | 'budget' } {
  const N = s.length;
  const c = [0, 1 / 5, 3 / 10, 4 / 5, 8 / 9, 1, 1];
  const a = [[], [1 / 5], [3 / 40, 9 / 40], [44 / 45, -56 / 15, 32 / 9], [19372 / 6561, -25360 / 2187, 64448 / 6561, -212 / 729], [9017 / 3168, -355 / 33, 46732 / 5247, 49 / 176, -5103 / 18656], [35 / 384, 0, 500 / 1113, 125 / 192, -2187 / 6784, 11 / 84]];
  const b5 = [35 / 384, 0, 500 / 1113, 125 / 192, -2187 / 6784, 11 / 84, 0], b4 = [5179 / 57600, 0, 7571 / 16695, 393 / 640, -92097 / 339200, 187 / 2100, 1 / 40];
  void c;
  const K = Array.from({ length: 7 }, () => new Float64Array(N)), tmp = new Float64Array(N), y5 = new Float64Array(N);
  let t = 0, h = Math.min(hStart, T), steps = 0;
  while (t < T - 1e-15) {
    if (t + h > T) h = T - t;
    rhs(s, v, m, K[0]);
    for (let st = 1; st < 7; st++) { for (let i = 0; i < N; i++) { let acc = 0; for (let q = 0; q < st; q++) acc += a[st][q] * K[q][i]; tmp[i] = s[i] + h * acc; } rhs(tmp, v, m, K[st]); }
    let err = 0; for (let i = 0; i < N; i++) { let d5 = 0, d4 = 0; for (let q = 0; q < 7; q++) { d5 += b5[q] * K[q][i]; d4 += b4[q] * K[q][i]; } y5[i] = s[i] + h * d5; const e = Math.abs(h * (d5 - d4)) / (tol * (1 + Math.abs(s[i]))); err = Math.max(err, e); }
    if (!Number.isFinite(err)) return { t, h, steps, stopped: 'non-finite' };
    if (err <= 1) { for (let i = 0; i < N; i++) s[i] = y5[i]; t += h; steps++; if (dstop > 0 && minDistance(s.subarray(0, v.G.length), s.subarray(v.G.length, 2 * v.G.length)) < dstop) return { t, h, steps, stopped: 'collision' }; }
    h *= Math.min(5, Math.max(0.2, 0.9 * Math.pow(Math.max(err, 1e-10), -0.2)));
    if (h < hMin) return { t, h, steps, stopped: 'tiny-step' };
    if (steps >= maxSteps) return { t, h, steps, stopped: 'budget' };
  }
  return { t, h, steps, stopped: 'done' };
}

/** Hamiltonian H = -(1/2pi) sum_{j<k} G_j G_k ln r_jk (plane) or the same with ln|sin(pi z/L)| for the periodic case (constant dropped). Conserved. */
export function hamiltonian(px: ArrayLike<number>, py: ArrayLike<number>, v: Vortices): number {
  const n = v.G.length; let H = 0, L = v.period;
  for (let j = 0; j < n; j++) for (let k = j + 1; k < n; k++) {
    const dx = px[j] - px[k], dy = py[j] - py[k];
    const lr = L ? 0.5 * Math.log(Math.sin(Math.PI * dx / L) ** 2 + Math.sinh(Math.PI * dy / L) ** 2) : 0.5 * Math.log(dx * dx + dy * dy);
    H -= v.G[j] * v.G[k] * lr / (2 * Math.PI);
  }
  return H;
}
/** Linear impulse components Px = sum G y... conserved pair: (sum G_k x_k, sum G_k y_k). */
export function impulse(px: ArrayLike<number>, py: ArrayLike<number>, v: Vortices): [number, number] { let a = 0, b = 0; for (let k = 0; k < v.G.length; k++) { a += v.G[k] * px[k]; b += v.G[k] * py[k]; } return [a, b]; }
/** Angular impulse sum G_k (x_k^2 + y_k^2): conserved in the plane, not in the periodic case. */
export function angularImpulse(px: ArrayLike<number>, py: ArrayLike<number>, v: Vortices): number { let a = 0; for (let k = 0; k < v.G.length; k++) a += v.G[k] * (px[k] * px[k] + py[k] * py[k]); return a; }
export function minDistance(px: ArrayLike<number>, py: ArrayLike<number>): number { let d = Infinity; for (let j = 0; j < px.length; j++) for (let k = j + 1; k < px.length; k++) d = Math.min(d, Math.hypot(px[j] - px[k], py[j] - py[k])); return d; }

// ---------- presets as state builders ----------
export type Setup = { v: Vortices; x: number[]; y: number[] };
/** Two vortices a distance d apart on the x axis. */
export const pair = (g1: number, g2: number, d: number): Setup => ({ v: { G: [g1, g2] }, x: [0, 0], y: [-d / 2, d / 2] });
/** n identical vortices on a ring of radius R, the first nudged radially by `nudge` (a fraction of R). */
export function ring(n: number, G: number, R: number, nudge = 0): Setup {
  const x: number[] = [], y: number[] = []; for (let k = 0; k < n; k++) { const a = 2 * Math.PI * k / n, r = R * (k === 0 ? 1 + nudge : 1); x.push(r * Math.cos(a)); y.push(r * Math.sin(a)); }
  return { v: { G: new Array(n).fill(G) }, x, y };
}
/** Staggered Karman street with `cells` periods of length a, row separation h; periodic of period cells*a. Top row +G, bottom row -G. `nudge` shifts the first vortex up by that amount. */
export function karman(cells: number, a: number, h: number, G = 1, nudge = 0): Setup {
  const x: number[] = [], y: number[] = [], g: number[] = [];
  for (let c = 0; c < cells; c++) { x.push(c * a); y.push(h / 2 + (c === 0 ? nudge : 0)); g.push(G); x.push(c * a + a / 2); y.push(-h / 2); g.push(-G); }
  return { v: { G: g, period: cells * a }, x, y };
}
/** Two vortex pairs (+G, -G) one behind the other, each pair of width d, gap between pairs. Leapfrogging. */
export function leapfrog(d: number, gap: number, G = 1): Setup { return { v: { G: [G, -G, G, -G] }, x: [0, 0, gap, gap], y: [d / 2, -d / 2, d / 2, -d / 2] }; }

/** Run a setup with the adaptive integrator for time T in nChunks pieces; samples the time series of H, impulse and the minimum distance. */
export function run(setup: Setup, T: number, tol = 1e-11, samples = 200, dstop = 0): { t: number[]; H: number[]; P: [number, number][]; Lz: number[]; dmin: number[]; final: Float64Array; stopped: string } {
  const n = setup.v.G.length, s = new Float64Array(2 * n); s.set(setup.x, 0); s.set(setup.y, n);
  const out = { t: [0], H: [hamiltonian(setup.x, setup.y, setup.v)], P: [impulse(setup.x, setup.y, setup.v)], Lz: [angularImpulse(setup.x, setup.y, setup.v)], dmin: [minDistance(setup.x, setup.y)], final: s, stopped: 'done' };
  let t = 0, h = 1e-3; const dt = T / samples;
  for (let i = 0; i < samples; i++) {
    const r = advance(s, dt, setup.v, 0, tol, h, 1e-12, dstop); t += r.t; h = Math.max(r.h, 1e-9);
    const px = s.subarray(0, n), py = s.subarray(n, 2 * n);
    out.t.push(t); out.H.push(hamiltonian(px, py, setup.v)); out.P.push(impulse(px, py, setup.v)); out.Lz.push(angularImpulse(px, py, setup.v)); out.dmin.push(minDistance(px, py));
    if (r.stopped !== 'done') { out.stopped = r.stopped; break; }
  }
  return out;
}

/** Three vortices (1, 1, -1/2) whose strengths satisfy G1 G2 + G2 G3 + G3 G1 = 0 and whose triangle shrinks to a point at exactly t = 1 (Gröbli 1877, Aref 1979): the squared sides fall like (1 - t). */
export function collapse3(): Setup {
  const c = [0.2276987449851238, 0.06476806344868256, 0.3906294265215604]; // squared sides l12, l23, l31 at t = 0, found by solving the self-similar equations
  const l12 = Math.sqrt(c[0]), l23 = Math.sqrt(c[1]), l31 = Math.sqrt(c[2]); const x3 = (l12 * l12 + l31 * l31 - l23 * l23) / (2 * l12), y3 = Math.sqrt(l31 * l31 - x3 * x3);
  return { v: { G: [1, 1, -0.5] }, x: [0, l12, x3], y: [0, 0, y3] };
}
