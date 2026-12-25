// Magnetic pendulum: a bob swinging over magnets, with friction. Plain TypeScript, no DOM.
//   x'' = -w2 x - r x' + sum_i (c_i - x) / (|c_i - x|^2 + h^2)^(3/2)
// (x the bob's position in the plane, c_i the magnets, h the height of the bob above them, r the friction, w2 the pull towards the middle.)

export type Magnet = [number, number];
export type Params = { magnets: Magnet[]; friction: number; height: number; pull: number };
export const DEFAULTS = { friction: 0.2, height: 0.3, pull: 0.5 };

/** n magnets spaced evenly on a circle of the given radius, the first at the top (90 degrees). */
export function regular(n: number, radius = 1): Magnet[] {
  const out: Magnet[] = [];
  for (let i = 0; i < n; i++) { const t = Math.PI / 2 + (2 * Math.PI * i) / n; out.push([radius * Math.cos(t), radius * Math.sin(t)]); }
  return out;
}

/** Magnets typed as "x,y; x,y; ..." (also "(x, y)" and line breaks). Returns the list or an error message. */
export function parseMagnets(text: string): { magnets?: Magnet[]; error?: string } {
  const parts = text.split(/[;\n]+/).map((s) => s.replace(/[()]/g, '').trim()).filter(Boolean);
  if (parts.length < 1) return { error: 'Type at least one magnet as x,y, for example 0,1; -0.87,-0.5; 0.87,-0.5.' };
  if (parts.length > 8) return { error: 'Use at most 8 magnets.' };
  const out: Magnet[] = [];
  for (const p of parts) {
    const m = p.split(/[,\s]+/).filter(Boolean).map((s) => Number(s.replace('−', '-')));
    if (m.length !== 2 || !m.every(Number.isFinite)) return { error: `"${p}" is not a position. Write each magnet as x,y.` };
    if (Math.abs(m[0]) > 5 || Math.abs(m[1]) > 5) return { error: 'Keep the magnets within 5 of the middle.' };
    out.push([m[0], m[1]]);
  }
  for (let i = 0; i < out.length; i++) for (let j = i + 1; j < out.length; j++) if (Math.hypot(out[i][0] - out[j][0], out[i][1] - out[j][1]) < 1e-6) return { error: 'Two magnets sit at the same place.' };
  return { magnets: out };
}

function acc(p: Params, x: number, y: number, vx: number, vy: number, out: Float64Array) {
  let ax = -p.pull * x - p.friction * vx, ay = -p.pull * y - p.friction * vy;
  const h2 = p.height * p.height, M = p.magnets;
  for (let i = 0; i < M.length; i++) {
    const dx = M[i][0] - x, dy = M[i][1] - y, d2 = dx * dx + dy * dy + h2, k = 1 / (d2 * Math.sqrt(d2));
    ax += dx * k; ay += dy * k;
  }
  out[0] = ax; out[1] = ay;
}

/** One classical Runge-Kutta step of size dt on the state [x, y, vx, vy] (changes `s` in place). */
export function rk4(p: Params, s: Float64Array, dt: number, tmp: Float64Array) {
  const a = new Float64Array(2);
  const [x, y, vx, vy] = [s[0], s[1], s[2], s[3]];
  acc(p, x, y, vx, vy, a); const k1x = vx, k1y = vy, k1u = a[0], k1v = a[1];
  acc(p, x + 0.5 * dt * k1x, y + 0.5 * dt * k1y, vx + 0.5 * dt * k1u, vy + 0.5 * dt * k1v, a); const k2x = vx + 0.5 * dt * k1u, k2y = vy + 0.5 * dt * k1v, k2u = a[0], k2v = a[1];
  acc(p, x + 0.5 * dt * k2x, y + 0.5 * dt * k2y, vx + 0.5 * dt * k2u, vy + 0.5 * dt * k2v, a); const k3x = vx + 0.5 * dt * k2u, k3y = vy + 0.5 * dt * k2v, k3u = a[0], k3v = a[1];
  acc(p, x + dt * k3x, y + dt * k3y, vx + dt * k3u, vy + dt * k3v, a); const k4x = vx + dt * k3u, k4y = vy + dt * k3v, k4u = a[0], k4v = a[1];
  tmp[0] = x + (dt / 6) * (k1x + 2 * k2x + 2 * k3x + k4x); tmp[1] = y + (dt / 6) * (k1y + 2 * k2y + 2 * k3y + k4y);
  tmp[2] = vx + (dt / 6) * (k1u + 2 * k2u + 2 * k3u + k4u); tmp[3] = vy + (dt / 6) * (k1v + 2 * k2v + 2 * k3v + k4v);
  s[0] = tmp[0]; s[1] = tmp[1]; s[2] = tmp[2]; s[3] = tmp[3];
}

export type Settle = { magnet: number; time: number };
/** The bob "settles" on magnet i when it is within `capture` of it and slower than `slow`. */
export const CAPTURE = 0.1, SLOW = 0.08;

/** Release the bob at rest at (x0, y0); returns the magnet it ends up on (-1 if it has not settled by tmax) and the time it took. */
export function settle(p: Params, x0: number, y0: number, tmax = 150, dt = 0.05): Settle {
  const s = new Float64Array([x0, y0, 0, 0]), tmp = new Float64Array(4), M = p.magnets, n = Math.ceil(tmax / dt);
  for (let k = 0; k < n; k++) {
    rk4(p, s, dt, tmp);
    if (k % 4 === 3) {
      if (s[2] * s[2] + s[3] * s[3] < SLOW * SLOW) for (let i = 0; i < M.length; i++) if (Math.hypot(s[0] - M[i][0], s[1] - M[i][1]) < CAPTURE) return { magnet: i, time: (k + 1) * dt };
    }
  }
  return { magnet: -1, time: tmax };
}

/** The whole path from rest at (x0, y0): points every `every` steps until it settles or tmax. */
export function trajectory(p: Params, x0: number, y0: number, tmax = 150, dt = 0.05, every = 2): { x: number[]; y: number[]; magnet: number; time: number } {
  const s = new Float64Array([x0, y0, 0, 0]), tmp = new Float64Array(4), M = p.magnets, n = Math.ceil(tmax / dt);
  const xs = [x0], ys = [y0];
  for (let k = 0; k < n; k++) {
    rk4(p, s, dt, tmp);
    if (k % every === every - 1) { xs.push(s[0]); ys.push(s[1]); }
    if (k % 4 === 3 && s[2] * s[2] + s[3] * s[3] < SLOW * SLOW) for (let i = 0; i < M.length; i++) if (Math.hypot(s[0] - M[i][0], s[1] - M[i][1]) < CAPTURE) { xs.push(s[0]); ys.push(s[1]); return { x: xs, y: ys, magnet: i, time: (k + 1) * dt }; }
  }
  return { x: xs, y: ys, magnet: -1, time: tmax };
}

/** Potential energy U = w2 |x|^2 / 2 - sum 1/sqrt(|x - c_i|^2 + h^2); the total energy of the bob is |v|^2/2 + U. */
export function energy(p: Params, s: ArrayLike<number>): number {
  let u = 0.5 * p.pull * (s[0] * s[0] + s[1] * s[1]);
  for (const m of p.magnets) u -= 1 / Math.sqrt((s[0] - m[0]) ** 2 + (s[1] - m[1]) ** 2 + p.height * p.height);
  return 0.5 * (s[2] * s[2] + s[3] * s[3]) + u;
}

/** Deterministic pseudo-random numbers in [0, 1) so that measurements repeat. */
export function rng(seed = 12345) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/**
 * Uncertainty exponent (Grebogi, McDonald, Ott and Yorke 1983): the share f(e) of random starts whose outcome changes when the start moves
 * by e grows like e^alpha; the boundary has fractal dimension 2 - alpha. Returns the points and the fitted dimension (1 = smooth boundary, 2 = every point is on it).
 */
export function uncertainty(p: Params, half: number, eps = [0.04, 0.02, 0.01, 0.005], samples = 600, tmax = 150): { eps: number[]; f: number[]; alpha: number; dim: number; unsettled: number } {
  const r = rng(7), f: number[] = []; let unsettled = 0;
  for (const e of eps) {
    let changed = 0, used = 0;
    for (let i = 0; i < samples; i++) {
      const x = (r() * 2 - 1) * half, y = (r() * 2 - 1) * half, t = r() * 2 * Math.PI;
      const a = settle(p, x, y, tmax), b = settle(p, x + e * Math.cos(t), y + e * Math.sin(t), tmax);
      if (a.magnet < 0 || b.magnet < 0) { unsettled++; continue; }
      used++; if (a.magnet !== b.magnet) changed++;
    }
    f.push(used ? changed / used : 0);
  }
  // least squares line of log f against log e (skipping zeros)
  const pts = eps.map((e, i) => [Math.log(e), Math.log(f[i])]).filter((q) => Number.isFinite(q[1]));
  if (pts.length < 2) return { eps, f, alpha: 1, dim: 1, unsettled };
  const mx = pts.reduce((s, q) => s + q[0], 0) / pts.length, my = pts.reduce((s, q) => s + q[1], 0) / pts.length;
  const alpha = pts.reduce((s, q) => s + (q[0] - mx) * (q[1] - my), 0) / pts.reduce((s, q) => s + (q[0] - mx) ** 2, 0);
  return { eps, f, alpha, dim: 2 - Math.min(1, Math.max(0, alpha)), unsettled };
}

/** Colour index of a basin: the magnet number, or -1 for "not settled". Brightness comes from how long it took. */
export const BASIN_COLOURS = ['#D55E00', '#0072B2', '#009E73', '#CC79A7', '#E69F00', '#56B4E9', '#F0E442', '#999999'];
