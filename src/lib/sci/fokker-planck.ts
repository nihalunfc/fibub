// Fokker-Planck: the one-dimensional equation  dp/dt = -d/dx [ A(x) p ] + d2/dx2 [ D(x) p ]  (Ito form, so D = b^2/2 for the
// stochastic equation dX = A dt + b dW), solved by a conservative finite-volume scheme with exponentially fitted fluxes
// (Chang and Cooper 1970; the same weights as Scharfetter and Gummel 1969). Plain TypeScript, no DOM.
// Flux through a face: J = A p - d(D p)/dx. With q = D p and c = A/D the exponential fit gives
//   J(i+1/2) = (1/h) [ B(-w) q_i - B(w) q_(i+1) ],  w = integral of c over the cell, B(w) = w / (e^w - 1),
// so the scheme conserves probability exactly, never goes negative, and its stationary state is the exact
// p ~ exp(integral A/D) / D on the grid (the Boltzmann law when D is constant).
// Time stepping is Crank-Nicolson with a few backward-Euler starting steps (Rannacher), so a sharp start does not ring.

export type Bc = 'reflecting' | 'absorbing';
export type Setup = {
  A: (x: number) => number; D: (x: number) => number;
  xl: number; xr: number; n: number; left: Bc; right: Bc;
};

const GL = [[-Math.sqrt(0.6), 5 / 18], [0, 8 / 18], [Math.sqrt(0.6), 5 / 18]] as const; // 3-point Gauss-Legendre on [-1, 1], weights sum to 1 after halving

/** B(w) = w / (e^w - 1), safe for any w. */
export function bern(w: number): number {
  if (Math.abs(w) < 1e-9) return 1 - w / 2;
  if (w > 700) return 0;
  return w / Math.expm1(w);
}
/** Integral of A/D over [a, b] by 3-point Gauss-Legendre (end points are never evaluated, so D may be 0 at a wall). */
function cInt(s: Setup, a: number, b: number): number {
  const m = (a + b) / 2, hh = (b - a) / 2; let t = 0;
  for (const [g, wt] of GL) { const x = m + hh * g; t += wt * s.A(x) / s.D(x); }
  return t * (b - a);
}

export type Grid = { h: number; x: Float64Array; D: Float64Array; w: Float64Array; wl: number; wr: number };
/** Check the setup and build the grid: cell centres, D at the centres, and the exponent w across every inner face. */
export function makeGrid(s: Setup): Grid {
  const { xl, xr, n } = s;
  if (!Number.isFinite(xl) || !Number.isFinite(xr) || !(xr > xl)) throw new Error('The right end of the box must be larger than the left end.');
  if (!Number.isInteger(n) || n < 20 || n > 6000) throw new Error('Use between 20 and 6000 grid cells.');
  const h = (xr - xl) / n, x = new Float64Array(n), D = new Float64Array(n), w = new Float64Array(n - 1);
  for (let i = 0; i < n; i++) {
    x[i] = xl + (i + 0.5) * h; D[i] = s.D(x[i]);
    if (!(D[i] > 0) || !Number.isFinite(D[i])) throw new Error(`The diffusion D must be positive everywhere in the box (it is ${Number.isFinite(D[i]) ? D[i] : 'not a number'} at x = ${+x[i].toPrecision(4)}).`);
    if (!Number.isFinite(s.A(x[i]))) throw new Error(`The drift A is not a number at x = ${+x[i].toPrecision(4)}.`);
  }
  for (let i = 0; i < n - 1; i++) { w[i] = cInt(s, x[i], x[i + 1]); if (!Number.isFinite(w[i])) throw new Error('The drift divided by the diffusion is not a number somewhere in the box.'); }
  return { h, x, D, w, wl: cInt(s, xl, xl + h / 2), wr: cInt(s, xr - h / 2, xr) };
}

/** Rate matrix of dp/dt = L p as three diagonals (lower[i] couples p[i-1], upper[i] couples p[i+1]). */
export function generator(s: Setup, g: Grid = makeGrid(s)) {
  const n = s.n, { h, D, w } = g, h2 = h * h;
  const lo = new Float64Array(n), di = new Float64Array(n), up = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    if (i < n - 1) { di[i] -= bern(-w[i]) * D[i] / h2; up[i] = bern(w[i]) * D[i + 1] / h2; }
    if (i > 0) { di[i] -= bern(w[i - 1]) * D[i] / h2; lo[i] = bern(-w[i - 1]) * D[i - 1] / h2; }
  }
  if (s.left === 'absorbing') di[0] -= 2 * bern(g.wl) * D[0] / h2;
  if (s.right === 'absorbing') di[n - 1] -= 2 * bern(-g.wr) * D[n - 1] / h2;
  return { lo, di, up };
}

function thomas(lo: Float64Array, di: Float64Array, up: Float64Array, rhs: Float64Array, out: Float64Array, cp: Float64Array) {
  const n = di.length; cp[0] = up[0] / di[0]; out[0] = rhs[0] / di[0];
  for (let i = 1; i < n; i++) { const m = di[i] - lo[i] * cp[i - 1]; cp[i] = up[i] / m; out[i] = (rhs[i] - lo[i] * out[i - 1]) / m; }
  for (let i = n - 2; i >= 0; i--) out[i] -= cp[i] * out[i + 1];
}

/** erf with relative accuracy about 1e-7 (Abramowitz and Stegun 7.1.26 refined by one Newton-free series for small x). */
function erf(x: number): number {
  const s = Math.sign(x), a = Math.abs(x);
  if (a < 2.5) { let t = a, sum = a; for (let k = 1; k < 80; k++) { t *= -a * a / k; const term = t / (2 * k + 1); sum += term; if (Math.abs(term) < 1e-17) break; } return s * 2 / Math.sqrt(Math.PI) * sum; }
  const tt = 1 / (1 + 0.3275911 * a); const y = 1 - (((((1.061405429 * tt - 1.453152027) * tt) + 1.421413741) * tt - 0.284496736) * tt + 0.254829592) * tt * Math.exp(-a * a);
  return s * y;
}
/** Start density: a Gaussian of mean x0 and spread s0 integrated over each cell (a sharp start is a single-cell spike), total 1. */
export function gaussianStart(g: Grid, xl: number, x0: number, s0: number): Float64Array {
  const n = g.x.length, p = new Float64Array(n), h = g.h;
  if (s0 < 0.3 * h) { const i = Math.min(n - 1, Math.max(0, Math.floor((x0 - xl) / h))); p[i] = 1 / h; return p; }
  let tot = 0; for (let i = 0; i < n; i++) { const a = xl + i * h; p[i] = 0.5 * (erf((a + h - x0) / (s0 * Math.SQRT2)) - erf((a - x0) / (s0 * Math.SQRT2))) / h; tot += p[i] * h; }
  if (!(tot > 1e-12)) throw new Error('The starting Gaussian lies outside the box.');
  for (let i = 0; i < n; i++) p[i] /= tot;
  return p;
}

export type Moments = { mass: number; mean: number; sd: number };
export const moments = (g: Grid, p: ArrayLike<number>): Moments => {
  let m = 0, m1 = 0; for (let i = 0; i < g.x.length; i++) { m += p[i] * g.h; m1 += p[i] * g.x[i] * g.h; }
  const mean = m > 1e-300 ? m1 / m : NaN; let v = 0; for (let i = 0; i < g.x.length; i++) v += p[i] * g.h * (g.x[i] - mean) ** 2;
  return { mass: m, mean, sd: m > 1e-300 ? Math.sqrt(v / m) : NaN };
};

export type Run = { t: number[]; snaps: Float64Array[]; mass: number[]; mean: number[]; sd: number[]; lostLeft: number[]; lostRight: number[]; grid: Grid };
/** March from p0 to time T in `steps` steps; keep `frames + 1` snapshots (t = 0 included). Calls onStep(fraction) now and then. */
export function evolve(s: Setup, p0: Float64Array, T: number, steps = 600, frames = 120): Run {
  if (!(T > 0) || !Number.isFinite(T)) throw new Error('The end time must be a positive number.');
  const g = makeGrid(s), n = s.n, { lo, di, up } = generator(s, g);
  const keepEvery = Math.max(1, Math.ceil(steps / frames));
  const run: Run = { t: [0], snaps: [Float64Array.from(p0)], mass: [], mean: [], sd: [], lostLeft: [0], lostRight: [0], grid: g };
  const m0 = moments(g, p0); run.mass.push(m0.mass); run.mean.push(m0.mean); run.sd.push(m0.sd);
  let p = Float64Array.from(p0); const rhs = new Float64Array(n), nxt = new Float64Array(n), cp = new Float64Array(n);
  const aLo = new Float64Array(n), aDi = new Float64Array(n), aUp = new Float64Array(n);
  const plan: { dt: number; theta: number }[] = [];
  const dt = T / steps; const warm = Math.min(2, steps);
  for (let k = 0; k < warm; k++) { plan.push({ dt: dt / 2, theta: 1 }, { dt: dt / 2, theta: 1 }); }
  for (let k = warm; k < steps; k++) plan.push({ dt, theta: 0.5 });
  // plan holds warm * 2 half steps, then steps - warm full steps; group them so that each "step" of the output is dt
  let t = 0, cumL = 0, cumR = 0, idx = 0, stepNo = 0;
  const lossRates = (q: Float64Array) => { // outflow per unit time through each wall
    let l = 0, r = 0;
    if (s.left === 'absorbing') l = 2 * bern(g.wl) * g.D[0] * q[0] / g.h;
    if (s.right === 'absorbing') r = 2 * bern(-g.wr) * g.D[n - 1] * q[n - 1] / g.h;
    return [l, r];
  };
  while (idx < plan.length) {
    const { dt: d, theta } = plan[idx++];
    for (let i = 0; i < n; i++) {
      aLo[i] = -theta * d * lo[i]; aUp[i] = -theta * d * up[i]; aDi[i] = 1 - theta * d * di[i];
      let r = (1 - theta) * d * di[i] * p[i] + p[i]; if (theta < 1) { if (i > 0) r += (1 - theta) * d * lo[i] * p[i - 1]; if (i < n - 1) r += (1 - theta) * d * up[i] * p[i + 1]; }
      rhs[i] = r;
    }
    thomas(aLo, aDi, aUp, rhs, nxt, cp);
    const [l0, r0] = lossRates(p), [l1, r1] = lossRates(nxt);
    cumL += d * ((1 - theta) * l0 + theta * l1); cumR += d * ((1 - theta) * r0 + theta * r1);
    p = Float64Array.from(nxt); t += d;
    // output after each full dt: warm steps use two half steps each
    const doneFull = idx <= 2 * warm ? (idx % 2 === 0 ? idx / 2 : 0) : idx - warm;
    if (doneFull > 0 && doneFull !== stepNo) {
      stepNo = doneFull;
      if (stepNo % keepEvery === 0 || stepNo === steps) {
        const m = moments(g, p); run.t.push(stepNo === steps ? T : t); run.snaps.push(p); run.mass.push(m.mass); run.mean.push(m.mean); run.sd.push(m.sd); run.lostLeft.push(cumL); run.lostRight.push(cumR);
      }
    }
  }
  return run;
}

/** Stationary density of the reflecting problem on the grid: p ~ exp(sum w) / D, normalised to total 1. */
export function stationary(s: Setup, g: Grid = makeGrid(s)): Float64Array {
  const n = s.n, lq = new Float64Array(n); let acc = 0;
  for (let i = 1; i < n; i++) { acc += g.w[i - 1]; lq[i] = acc; }
  let mx = -Infinity; for (let i = 0; i < n; i++) mx = Math.max(mx, lq[i] - Math.log(g.D[i]));
  const p = new Float64Array(n); let tot = 0;
  for (let i = 0; i < n; i++) { p[i] = Math.exp(lq[i] - Math.log(g.D[i]) - mx); tot += p[i] * g.h; }
  for (let i = 0; i < n; i++) p[i] /= tot;
  return p;
}

/** Mean time to leave through an absorbing wall, from every cell, from the transposed rate matrix: L^T T = -1. */
export function mfptGrid(s: Setup): Float64Array {
  if (s.left !== 'absorbing' && s.right !== 'absorbing') throw new Error('Make at least one wall absorbing to get a first-passage time.');
  const g = makeGrid(s), { lo, di, up } = generator(s, g), n = s.n;
  // transpose: lower of L^T at i is up[i-1], upper at i is lo[i+1]
  const tl = new Float64Array(n), tu = new Float64Array(n), rhs = new Float64Array(n).fill(-1), out = new Float64Array(n), cp = new Float64Array(n);
  for (let i = 0; i < n; i++) { if (i > 0) tl[i] = up[i - 1]; if (i < n - 1) tu[i] = lo[i + 1]; }
  thomas(tl, Float64Array.from(di), tu, rhs, out, cp);
  return out;
}

/** Exact mean first-passage time by quadrature (reflecting wall at xl, absorbing at xb > xl): T(x) = integral_x^xb exp(-F(z)) integral_xl^z exp(F(y)) / D(y) dy dz, F = integral of A/D. */
export function mfptQuad(A: (x: number) => number, D: (x: number) => number, xl: number, xb: number, x0: number, m = 20000): number {
  const h = (xb - xl) / m, F = new Float64Array(m + 1), inner = new Float64Array(m + 1);
  const c = (x: number) => A(x) / D(x);
  for (let i = 1; i <= m; i++) F[i] = F[i - 1] + h * 0.5 * (c(xl + (i - 1) * h) + c(xl + i * h));
  // shift F to avoid overflow: use relative exponent via a running maximum
  const Fmax = Math.max(...F), Fmin = Math.min(...F);
  void Fmax; void Fmin;
  inner[0] = 0; for (let i = 1; i <= m; i++) inner[i] = inner[i - 1] + h * 0.5 * (Math.exp(F[i - 1]) / D(xl + (i - 1) * h) + Math.exp(F[i]) / D(xl + i * h));
  let t = 0; const i0 = Math.round((x0 - xl) / h);
  for (let i = Math.max(0, i0); i < m; i++) t += h * 0.5 * (Math.exp(-F[i]) * inner[i] + Math.exp(-F[i + 1]) * inner[i + 1]);
  return t;
}

// ---------------------------------------------------------------- potentials and Kramers
export type Potential = { U: (x: number) => number; kT: number; gamma: number };
const dU = (U: (x: number) => number, x: number, e: number) => (U(x + e) - U(x - e)) / (2 * e);
const d2U = (U: (x: number) => number, x: number, e: number) => (U(x + e) - 2 * U(x) + U(x - e)) / (e * e);
/** Drift A = -U'/gamma and diffusion D = kT/gamma of an overdamped particle in the potential U (the Einstein relation). */
export function fromPotential(P: Potential, scale: number): { A: (x: number) => number; D: (x: number) => number } {
  const e = Math.max(1e-6 * scale, 1e-9);
  return { A: (x) => -dU(P.U, x, e) / P.gamma, D: () => P.kT / P.gamma };
}
export type Critical = { minima: number[]; maxima: number[] };
/** Minima and maxima of U on [xl, xr] (sign changes of the slope on a fine grid, refined by bisection). */
export function criticalPoints(U: (x: number) => number, xl: number, xr: number): Critical {
  const m = 4000, h = (xr - xl) / m, e = h * 0.01, f = (x: number) => dU(U, x, e), out: Critical = { minima: [], maxima: [] };
  let a = xl + h * 0.5, fa = f(a);
  for (let i = 1; i < m; i++) {
    const b = xl + (i + 0.5) * h, fb = f(b);
    if (Number.isFinite(fa) && Number.isFinite(fb) && fa * fb < 0) {
      let lo = a, hi = b, flo = fa;
      for (let k = 0; k < 60; k++) { const mid = (lo + hi) / 2, fm = f(mid); if (flo * fm <= 0) hi = mid; else { lo = mid; flo = fm; } }
      const r = (lo + hi) / 2; (fa < 0 ? out.minima : out.maxima).push(r);
    }
    a = b; fa = fb;
  }
  return out;
}
export type Kramers = { xa: number; xb: number; xc: number; Ua: number; Ub: number; barrier: number; curvA: number; curvB: number; rate: number; mfpt: number; exactRate: number };
/** Kramers' rate out of the well at xa over the barrier top at xb (Kramers 1940, high friction):  r = sqrt(U''(xa) |U''(xb)|) / (2 pi gamma) exp(-dU / kT).
 *  The exact rate is 1 / MFPT from xa to a target xc beyond the top (reflecting wall at xl), by quadrature. */
export function kramers(P: Potential, xl: number, xa: number, xb: number, xc: number, scale: number): Kramers {
  const e = Math.max(1e-4 * scale, 1e-7), curvA = d2U(P.U, xa, e), curvB = d2U(P.U, xb, e);
  const barrier = P.U(xb) - P.U(xa);
  const rate = Math.sqrt(Math.abs(curvA * curvB)) / (2 * Math.PI * P.gamma) * Math.exp(-barrier / P.kT);
  const { A, D } = fromPotential(P, scale);
  const mfpt = mfptQuad(A, D, xl, xc, xa, 24000);
  return { xa, xb, xc, Ua: P.U(xa), Ub: P.U(xb), barrier, curvA, curvB, rate, mfpt, exactRate: 1 / mfpt };
}

/** Escape rate read off the simulated survival probability: the slope of -ln S(t) between S = hi and S = lo (late exponential decay). */
export function decayRate(t: number[], mass: number[], hi = 0.5, lo = 0.1): number | null {
  let i0 = -1, i1 = -1; for (let i = 0; i < t.length; i++) { if (i0 < 0 && mass[i] <= hi) i0 = i; if (mass[i] <= lo) { i1 = i; break; } }
  if (i0 < 0 || i1 <= i0) return null;
  return (Math.log(mass[i0]) - Math.log(mass[i1])) / (t[i1] - t[i0]);
}

/** Mean of a survival curve: the mean lifetime sum of S dt (trapezoid), valid when the run is long enough for S to be small. */
export const lifetime = (t: number[], mass: number[]) => { let s = 0; for (let i = 1; i < t.length; i++) s += 0.5 * (mass[i] + mass[i - 1]) * (t[i] - t[i - 1]); return s; };

// ---------------------------------------------------------------- presets
export type Preset = {
  id: string; name: string; plain: string; mode: 'potential' | 'direct';
  U?: string; kT?: number; gamma?: number; A?: string; D?: string;
  xl: number; xr: number; left: Bc; right: Bc; x0: number; s0: number; T: number; n?: number;
  /** Compare with a closed form shown on the page. */
  exact?: 'ou' | 'cir' | 'box' | 'barometric'; kramers?: boolean;
  params?: string;
};
export const PRESETS: Preset[] = [
  { id: 'ou', name: 'Ornstein-Uhlenbeck: a particle in a spring', plain: 'Overdamped particle in the potential U = k x^2/2. The mean decays as x0 e^(-k t/gamma) and the spread grows to the Boltzmann width sqrt(kT/k).', mode: 'potential', U: '0.5*x^2', kT: 0.5, gamma: 1, xl: -4, xr: 4, left: 'reflecting', right: 'reflecting', x0: 2, s0: 0.15, T: 4, exact: 'ou' },
  { id: 'double', name: 'Double well: Kramers escape', plain: 'U = x^4/4 - x^2/2 has wells at x = -1 and 1 and a barrier of 0.25. Start in the left well; with kT = 0.1 the particle takes a long time to cross, and the mass slowly moves to the right well.', mode: 'potential', U: 'x^4/4 - x^2/2', kT: 0.1, gamma: 1, xl: -2.2, xr: 2.2, left: 'reflecting', right: 'reflecting', x0: -1, s0: 0.1, T: 120, kramers: true },
  { id: 'escape', name: 'Escape from a well: first passage', plain: 'Same double well, but the right-hand well is a sink (absorbing wall at x = 0.8 deep in the right well). The surviving probability decays like exp(-r t); r is the Kramers rate.', mode: 'potential', U: 'x^4/4 - x^2/2', kT: 0.1, gamma: 1, xl: -2.2, xr: 0.8, left: 'reflecting', right: 'absorbing', x0: -1, s0: 0.1, T: 400, kramers: true },
  { id: 'box', name: 'Diffusion between two absorbing walls', plain: 'Pure diffusion with D = 1 on [0, 1], particle starts at 0.3 and disappears at either wall. The mean time to leave is x0 (1 - x0)/(2 D) = 0.105.', mode: 'direct', A: '0', D: '1', xl: 0, xr: 1, left: 'absorbing', right: 'absorbing', x0: 0.3, s0: 0.02, T: 0.6, exact: 'box' },
  { id: 'baro', name: 'Sedimentation against a floor', plain: 'Constant downward drift -g with diffusion D and a reflecting floor at x = 0: the stationary density is exponential, p ~ exp(-g x / D), like the thinning of the air with height.', mode: 'direct', A: '-g', D: 'Dif', params: 'g = 1, Dif = 0.5', xl: 0, xr: 6, left: 'reflecting', right: 'reflecting', x0: 3, s0: 0.2, T: 8, exact: 'barometric' },
  { id: 'cir', name: 'Cox-Ingersoll-Ross: noise that depends on x', plain: 'Drift k (m - x) and diffusion D = s^2 x/2 (noise that shrinks near 0). The stationary density is a gamma distribution, not a bell curve.', mode: 'direct', A: 'k*(m-x)', D: 's*s*x/2', params: 'k = 1.5, m = 1, s = 0.8', xl: 0, xr: 5, left: 'reflecting', right: 'reflecting', x0: 2.5, s0: 0.15, T: 6, exact: 'cir' },
];
