// Power towers x^x^x^... (tetration): iteration, the Lambert W limit, the period-2 split, real heights
// and the complex escape picture of z -> c^z. Pure maths, no DOM.

export const E_INV_E = Math.exp(1 / Math.E); // 1.444667861..., the top of the convergence range
export const E_NEG_E = Math.exp(-Math.E); // 0.065988035..., the bottom of the convergence range

/** Principal branch W0 of the Lambert W function for z >= -1/e (NaN below). */
export function lambertW0(z: number): number {
  if (Number.isNaN(z) || z < -1 / Math.E - 1e-15) return NaN;
  if (z <= -1 / Math.E) return -1;
  if (z === 0) return 0;
  let w: number;
  if (z < -0.25) { const p = Math.sqrt(2 * (Math.E * z + 1)); w = -1 + p - p * p / 3 + 11 / 72 * p * p * p; }
  else if (z < 3) w = Math.log1p(z) * (1 - Math.log1p(Math.log1p(z)) / (2 + Math.log1p(z)));
  else { const l = Math.log(z), ll = Math.log(l); w = l - ll + ll / l; }
  for (let i = 0; i < 60; i++) {
    const ew = Math.exp(w), f = w * ew - z, d = ew * (w + 1) - (w + 2) * f / (2 * w + 2);
    const step = f / d; w -= step;
    if (Math.abs(step) <= 1e-16 * (1 + Math.abs(w))) break;
  }
  return w;
}

/** The tower of height n: x^x^...^x with n copies of x (n = 0 gives 1). */
export function tower(x: number, n: number): number {
  let t = 1;
  for (let i = 0; i < n; i++) { t = Math.pow(x, t); if (!Number.isFinite(t)) return t; }
  return t;
}

/** All heights 0..n of the tower (index k is the tower of height k). */
export function towerPath(x: number, n: number): number[] {
  const out = [1]; let t = 1;
  for (let i = 0; i < n; i++) { t = Math.pow(x, t); out.push(t); if (!Number.isFinite(t)) break; }
  return out;
}

export type Fate = 'converges' | 'period2' | 'diverges' | 'invalid';
/** What the infinite tower does for x > 0. */
export function fate(x: number): Fate {
  if (!(x > 0) || !Number.isFinite(x)) return 'invalid';
  if (x > E_INV_E) return 'diverges';
  if (x < E_NEG_E) return 'period2';
  return 'converges';
}

/** Limit of the infinite tower for e^-e <= x <= e^(1/e): -W(-ln x)/ln x (and 1 at x = 1). */
export function towerLimit(x: number): number {
  if (fate(x) !== 'converges') return NaN;
  const l = Math.log(x);
  if (Math.abs(l) < 1e-12) return 1 + l;
  return -lambertW0(-l) / l;
}

/** For 0 < x < e^-e the tower settles into two values that alternate: a = x^b, b = x^a. Returns [low, high]. */
export function period2(x: number): [number, number] {
  if (fate(x) !== 'period2') return [NaN, NaN];
  let t = 1; for (let i = 0; i < 4000; i++) t = Math.pow(x, t);
  const u = Math.pow(x, t); return t < u ? [t, u] : [u, t];
}

/** Multiplier of the tower's fixed point: ln(x) * limit = -W(-ln x). Below 1 in size means the tower is drawn to it. */
export function multiplier(x: number): number {
  if (fate(x) !== 'converges') return NaN;
  const l = Math.log(x); return Math.abs(l) < 1e-12 ? l : -lambertW0(-l);
}

/** Smallest height at which the tower is within tol of its limit (or -1 if not within max). */
export function stepsToConverge(x: number, tol = 1e-9, max = 100000): number {
  const L = towerLimit(x); if (!Number.isFinite(L)) return -1;
  let t = 1; for (let i = 1; i <= max; i++) { t = Math.pow(x, t); if (Math.abs(t - L) <= tol * Math.max(1, Math.abs(L))) return i; }
  return -1;
}

/** Real height tetration for a > 0, using the standard linear ("unit interval") or quadratic approximation on (-1, 0]. Valid for h > -2. */
export function realTet(a: number, h: number, kind: 'linear' | 'quadratic' = 'linear'): number {
  if (!(a > 0) || !(h > -2)) return NaN;
  const base = (y: number) => { // y in (-1, 0]
    if (kind === 'linear') return 1 + y;
    const l = Math.log(a); return 1 + 2 * l / (1 + l) * y - (1 - l) / (1 + l) * y * y;
  };
  if (h <= -1) { const v = realTet(a, h + 1, kind); return v > 0 ? Math.log(v) / Math.log(a) : NaN; }
  if (h <= 0) return base(h);
  return Math.pow(a, realTet(a, h - 1, kind));
}

/** Escape time of z0 = 1 under z -> c^z (principal power). Returns the count when Re(z ln c) passes `cap`, or -1 if it never does. */
export function escapeCount(cr: number, ci: number, max = 80, cap = 24): number {
  if (cr === 0 && ci === 0) return -1;
  const Lr = Math.log(Math.hypot(cr, ci)), Li = Math.atan2(ci, cr);
  let zr = 1, zi = 0;
  for (let n = 0; n < max; n++) {
    const ur = Lr * zr - Li * zi, ui = Lr * zi + Li * zr;
    if (ur > cap) return n;
    const m = Math.exp(ur); zr = m * Math.cos(ui); zi = m * Math.sin(ui);
    if (!Number.isFinite(zr) || !Number.isFinite(zi)) return n;
  }
  return -1;
}
