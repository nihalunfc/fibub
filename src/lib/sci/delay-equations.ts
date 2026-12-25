// Delay differential equations y'(t) = f(t, y(t), y(t - tau)) solved by the method of steps with RK4 and cubic Hermite
// history, plus the linear stability of y' = p y + q y(t - tau) through the Lambert W function. Pure maths, no DOM.

export type Cx = [number, number];
const cmul = (a: Cx, b: Cx): Cx => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
const cdiv = (a: Cx, b: Cx): Cx => { const d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; };
const cexp = (a: Cx): Cx => { const e = Math.exp(a[0]); return [e * Math.cos(a[1]), e * Math.sin(a[1])]; };
const clog = (a: Cx): Cx => [Math.log(Math.hypot(a[0], a[1])), Math.atan2(a[1], a[0])];

/** Branch k of the Lambert W function for a complex z (solves w e^w = z), by Halley iteration. */
export function lambertWk(z: Cx, k: number): Cx {
  if (z[0] === 0 && z[1] === 0) return k === 0 ? [0, 0] : [-Infinity, 0];
  const l1: Cx = [clog(z)[0], clog(z)[1] + 2 * Math.PI * k], l2 = clog(l1);
  let starts: Cx[] = [cdiv([l2[0], l2[1]], l1)].map((q) => [l1[0] - l2[0] + q[0], l1[1] - l2[1] + q[1]] as Cx);
  if (k === 0) { const q = clog([1 + z[0], z[1]]); starts = Math.hypot(z[0], z[1]) <= 3 ? [Number.isFinite(q[0]) ? q : [0, 0], [0, 0], ...starts] : [...starts, [0, 0]]; }
  if (k === -1 || k === 1) starts.push([-1, k * 2]);
  for (const s of starts) {
    let w: Cx = s;
    for (let it = 0; it < 100; it++) {
      const ew = cexp(w), f: Cx = [w[0] * ew[0] - w[1] * ew[1] - z[0], w[0] * ew[1] + w[1] * ew[0] - z[1]];
      const wp1: Cx = [w[0] + 1, w[1]], fp = cmul(ew, wp1); // f' = e^w (w + 1)
      const w2 = cmul([w[0] + 2, w[1]], f), corr = cdiv(cmul(f, [1, 0]), [fp[0] - cdiv(w2, [2 * wp1[0], 2 * wp1[1]])[0], fp[1] - cdiv(w2, [2 * wp1[0], 2 * wp1[1]])[1]]);
      w = [w[0] - corr[0], w[1] - corr[1]];
      if (!Number.isFinite(w[0]) || !Number.isFinite(w[1])) break;
      if (Math.hypot(corr[0], corr[1]) < 1e-14 * (1 + Math.hypot(w[0], w[1]))) break;
    }
    const ew = cexp(w), r: Cx = [w[0] * ew[0] - w[1] * ew[1] - z[0], w[0] * ew[1] + w[1] * ew[0] - z[1]];
    if (Number.isFinite(w[0]) && Math.hypot(r[0], r[1]) < 1e-10 * (1 + Math.hypot(z[0], z[1]))) return w;
  }
  return [NaN, NaN];
}

/**
 * Characteristic roots of y' = p y + q y(t - tau): lambda = p + W_k(q tau e^(-p tau)) / tau, branches k = -K..K,
 * sorted by real part (largest first). The solution grows if the first real part is above 0.
 */
export function characteristicRoots(p: number, q: number, tau: number, K = 6): Cx[] {
  const out: Cx[] = [];
  if (q === 0) return [[p, 0]];
  if (tau === 0) return [[p + q, 0]];
  const z: Cx = [q * tau * Math.exp(-p * tau), 0];
  for (let k = -K; k <= K; k++) { const w = lambertWk(z, k); if (Number.isFinite(w[0])) out.push([p + w[0] / tau, w[1] / tau]); }
  return out.sort((a, b) => b[0] - a[0]);
}

export type DDE = {
  dim: number;
  /** derivative: writes f(t, y, yd) into out */
  f: (t: number, y: ArrayLike<number>, yd: ArrayLike<number>, out: number[]) => void;
  tau: number;
  /** history for t <= 0 */
  hist: (t: number) => number[];
  T: number;
  /** steps per delay (step h = tau / m) */
  m: number;
};
export type DDESolution = { t: Float64Array; y: Float64Array[]; blewUp: boolean; h: number };

/** Method of steps: RK4 where the delayed value at the half step uses cubic Hermite interpolation (exact at grid points). */
export function solveDDE(p: DDE, limit = 1e9): DDESolution {
  const { dim: d, tau, m } = p, h = tau / m, N = Math.max(1, Math.ceil(p.T / h - 1e-9));
  const Y = Array.from({ length: d }, () => new Float64Array(N + 1)), K = Array.from({ length: d }, () => new Float64Array(N + 1)), t = new Float64Array(N + 1);
  const y0 = p.hist(0); for (let c = 0; c < d; c++) Y[c][0] = y0[c];
  const yd0 = new Array(d), yd1 = new Array(d), ydm = new Array(d), ys = new Array(d), k1 = new Array(d), k2 = new Array(d), k3 = new Array(d), k4 = new Array(d), yi = new Array(d);
  const delayed = (i: number, off: 0 | 1 | 2, out: number[]) => { // off 0: t_i - tau, 1: + h/2, 2: + h
    const j = i - m + (off === 2 ? 1 : 0);
    if (off === 1) {
      if (i - m < 0) { const hv = p.hist((i - m + 0.5) * h); for (let c = 0; c < d; c++) out[c] = hv[c]; }
      else for (let c = 0; c < d; c++) out[c] = (Y[c][j] + Y[c][j + 1]) / 2 + (h * (K[c][j] - K[c][j + 1])) / 8;
      return;
    }
    if (j < 0) { const hv = p.hist(j * h); for (let c = 0; c < d; c++) out[c] = hv[c]; } else for (let c = 0; c < d; c++) out[c] = Y[c][j];
  };
  let blewUp = false, last = N;
  for (let i = 0; i <= N; i++) {
    t[i] = i * h;
    for (let c = 0; c < d; c++) yi[c] = Y[c][i];
    delayed(i, 0, yd0);
    p.f(t[i], yi, yd0, k1); for (let c = 0; c < d; c++) K[c][i] = k1[c];
    if (i === N) break;
    delayed(i, 1, ydm); delayed(i, 2, yd1);
    for (let c = 0; c < d; c++) ys[c] = yi[c] + (h / 2) * k1[c];
    p.f(t[i] + h / 2, ys, ydm, k2);
    for (let c = 0; c < d; c++) ys[c] = yi[c] + (h / 2) * k2[c];
    p.f(t[i] + h / 2, ys, ydm, k3);
    for (let c = 0; c < d; c++) ys[c] = yi[c] + h * k3[c];
    p.f(t[i] + h, ys, yd1, k4);
    for (let c = 0; c < d; c++) {
      const v = yi[c] + (h / 6) * (k1[c] + 2 * k2[c] + 2 * k3[c] + k4[c]);
      Y[c][i + 1] = v;
      if (!Number.isFinite(v) || Math.abs(v) > limit) blewUp = true;
    }
    if (blewUp) { last = i; break; }
  }
  if (blewUp) { for (let c = 0; c < d; c++) for (let i = last + 1; i <= N; i++) Y[c][i] = NaN; for (let i = last + 1; i <= N; i++) t[i] = i * h; }
  return { t, y: Y, blewUp, h };
}

/** Local maxima and minima of the values from index `from` on. */
export function extrema(y: ArrayLike<number>, from = 0): { max: number[]; min: number[] } {
  const max: number[] = [], min: number[] = [];
  for (let i = Math.max(1, from); i + 1 < y.length; i++) {
    if (y[i] > y[i - 1] && y[i] >= y[i + 1]) max.push(y[i]); else if (y[i] < y[i - 1] && y[i] <= y[i + 1]) min.push(y[i]);
  }
  return { max, min };
}

/**
 * Period estimate from the times of successive maxima of the last half of a run; null when there is no clear cycle.
 * Returns the spread of the peak heights as `spread` (0 for a pure cycle, large for chaos).
 */
export function cycleInfo(t: ArrayLike<number>, y: ArrayLike<number>, from: number): { period: number | null; peaks: number; spread: number } {
  const pk: number[] = [], ph: number[] = [];
  for (let i = Math.max(1, from); i + 1 < y.length; i++) if (y[i] > y[i - 1] && y[i] >= y[i + 1]) { pk.push(t[i]); ph.push(y[i]); }
  if (pk.length < 3) return { period: null, peaks: pk.length, spread: 0 };
  const per = (pk[pk.length - 1] - pk[0]) / (pk.length - 1), mean = ph.reduce((a, b) => a + b, 0) / ph.length;
  const spread = (Math.max(...ph) - Math.min(...ph)) / (Math.abs(mean) || 1);
  return { period: per, peaks: pk.length, spread };
}

/** Mackey-Glass right side: beta y_d / (1 + y_d^n) - gamma y. */
export const mackeyGlass = (beta: number, gam: number, n: number) => (y: number, yd: number) => (beta * yd) / (1 + Math.pow(yd, n)) - gam * y;
/** Positive equilibrium of Mackey-Glass, (beta/gamma - 1)^(1/n). */
export const mackeyGlassEquilibrium = (beta: number, gam: number, n: number) => (beta > gam ? Math.pow(beta / gam - 1, 1 / n) : 0);
