// Stochastic differential equations dX = a(t, X) dt + b(t, X) dW (Ito): Euler-Maruyama and Milstein paths, exact moments
// for the classic models, a conservative implicit finite-volume solver for the Fokker-Planck equation, and a strong
// convergence experiment. Pure maths, no DOM.
import { rng } from './fractional-derivatives.ts';

export type Fn = (t: number, x: number) => number;
export type Scheme = 'em' | 'milstein';
export type Sim = { times: Float64Array; X: Float64Array[]; /** X[k][p] = path p at times[k] */ paths: number; invalid: number; blown: number };

/**
 * Simulate `paths` paths on [0, T] with `steps` time steps (step dt = T/steps), recording `slices + 1` evenly spaced times.
 * A path that becomes NaN or beyond +-1e12 is frozen as NaN from then on (counted in `invalid` or `blown`).
 */
export function simulate(a: Fn, b: Fn, x0: number, T: number, steps: number, paths: number, scheme: Scheme, seed: number, slices = 100): Sim {
  const { gauss } = rng(seed), dt = T / steps, sq = Math.sqrt(dt);
  const K = Math.min(slices, steps), at = new Map<number, number>();
  for (let k = 0; k <= K; k++) at.set(Math.round((k * steps) / K), k);
  const times = new Float64Array(K + 1), X = Array.from({ length: K + 1 }, () => new Float64Array(paths));
  for (let k = 0; k <= K; k++) times[k] = Math.round((k * steps) / K) * dt;
  let invalid = 0, blown = 0;
  for (let p = 0; p < paths; p++) {
    let x = x0, t = 0, dead = false; X[0][p] = x0;
    for (let i = 1; i <= steps; i++) {
      if (!dead) {
        const dW = sq * gauss(), bv = b(t, x);
        let nx = x + a(t, x) * dt + bv * dW;
        if (scheme === 'milstein') { const h = 1e-6 * Math.max(1, Math.abs(x)), bp = (b(t, x + h) - b(t, x - h)) / (2 * h); nx += 0.5 * bv * bp * (dW * dW - dt); }
        x = nx; t += dt;
        if (!Number.isFinite(x)) { dead = true; invalid++; x = NaN; } else if (Math.abs(x) > 1e12) { dead = true; blown++; x = NaN; }
      }
      const kk = at.get(i); if (kk !== undefined) X[kk][p] = x;
    }
  }
  return { times, X, paths, invalid, blown };
}

export function meanVar(v: ArrayLike<number>): { mean: number; variance: number; n: number } {
  let n = 0, m = 0, s = 0;
  for (let i = 0; i < v.length; i++) { const x = v[i]; if (!Number.isFinite(x)) continue; n++; const d = x - m; m += d / n; s += d * (x - m); }
  return { mean: n ? m : NaN, variance: n > 1 ? s / (n - 1) : NaN, n };
}

// ---------- Closed forms ----------
export const bmMoments = (x0: number, mu: number, sigma: number, t: number) => ({ mean: x0 + mu * t, variance: sigma * sigma * t });
export const ouMoments = (x0: number, theta: number, mu: number, sigma: number, t: number) => ({ mean: mu + (x0 - mu) * Math.exp(-theta * t), variance: theta === 0 ? sigma * sigma * t : ((sigma * sigma) / (2 * theta)) * (1 - Math.exp(-2 * theta * t)) });
export const gbmMoments = (x0: number, mu: number, sigma: number, t: number) => ({ mean: x0 * Math.exp(mu * t), variance: x0 * x0 * Math.exp(2 * mu * t) * (Math.exp(sigma * sigma * t) - 1) });
/** CIR dX = kappa (theta - X) dt + sigma sqrt(X) dW: mean and variance (Cox, Ingersoll and Ross 1985). */
export const cirMoments = (x0: number, kappa: number, theta: number, sigma: number, t: number) => {
  const e = Math.exp(-kappa * t);
  return { mean: theta + (x0 - theta) * e, variance: (x0 * sigma * sigma * (e - e * e)) / kappa + (theta * sigma * sigma * (1 - e) * (1 - e)) / (2 * kappa) };
};
export const normalPdf = (x: number, m: number, v: number) => Math.exp(-((x - m) ** 2) / (2 * v)) / Math.sqrt(2 * Math.PI * v);
export const lognormalPdf = (x: number, x0: number, mu: number, sigma: number, t: number) => { if (x <= 0) return 0; const m = Math.log(x0) + (mu - sigma * sigma / 2) * t, v = sigma * sigma * t; return Math.exp(-((Math.log(x) - m) ** 2) / (2 * v)) / (x * Math.sqrt(2 * Math.PI * v)); };

// ---------- Fokker-Planck ----------
/**
 * dp/dt = -d/dx (a p) + (1/2) d2/dx2 (b^2 p) with zero flux at both ends, on N cells over [xl, xr], two implicit Euler steps then Crank-Nicolson in
 * `substeps * slices` steps. Returns the density at the `slices + 1` times (row 0 is the starting Gaussian of width `w0`).
 * Mass is conserved exactly (flux form).
 */
export function fokkerPlanck(a: Fn, b: Fn, x0: number, w0: number, xl: number, xr: number, N: number, T: number, slices: number, substeps = 8): { x: Float64Array; times: Float64Array; p: Float64Array[]; mass: number[] } {
  const dx = (xr - xl) / N, x = new Float64Array(N), p = new Float64Array(N);
  for (let i = 0; i < N; i++) x[i] = xl + (i + 0.5) * dx;
  const s = Math.max(w0, 1.5 * dx);
  let tot = 0; for (let i = 0; i < N; i++) { p[i] = Math.exp(-((x[i] - x0) ** 2) / (2 * s * s)); tot += p[i] * dx; }
  for (let i = 0; i < N; i++) p[i] /= tot;
  const dt = T / (slices * substeps), out = [Float64Array.from(p)], times = new Float64Array(slices + 1), mass: number[] = [1];
  const lo = new Float64Array(N), di = new Float64Array(N), up = new Float64Array(N), rhs = new Float64Array(N), cp = new Float64Array(N), dp = new Float64Array(N);
  let t = 0, nstep = 0;
  for (let k = 1; k <= slices; k++) {
    for (let sub = 0; sub < substeps; sub++) {
      t += dt;
      const Dv = new Float64Array(N); for (let i = 0; i < N; i++) { const bb = b(t, x[i]); Dv[i] = Number.isFinite(bb) ? bb * bb : 0; }
      // dp_i/dt = -(J_{i+1/2} - J_{i-1/2}) / dx, J_{i+1/2} = af (p_i + p_{i+1})/2 - (D_{i+1} p_{i+1} - D_i p_i) / (2 dx)
      lo.fill(0); di.fill(0); up.fill(0);
      for (let i = 0; i + 1 < N; i++) {
        const af = a(t, xl + (i + 1) * dx), A = Number.isFinite(af) ? af : 0;
        // flux through face i+1/2 = cL p_i + cR p_{i+1}
        const cL = A / 2 + Dv[i] / (2 * dx), cR = A / 2 - Dv[i + 1] / (2 * dx);
        di[i] += cL / dx; up[i] += cR / dx; // loss from cell i
        lo[i + 1] -= cL / dx; di[i + 1] -= cR / dx; // gain in cell i+1
      }
      // implicit Euler: (I + dt L) p_new = p_old where L has diagonal di, upper up, lower lo
      const th = ++nstep <= 3 ? 1 : 0.5; // two implicit Euler steps first (damps the sharp start), then Crank-Nicolson
      for (let i = 0; i < N; i++) rhs[i] = p[i] - (1 - th) * dt * (di[i] * p[i] + (i + 1 < N ? up[i] * p[i + 1] : 0) + (i > 0 ? lo[i] * p[i - 1] : 0));
      let m = 1 + th * dt * di[0]; cp[0] = (th * dt * up[0]) / m; dp[0] = rhs[0] / m;
      for (let i = 1; i < N; i++) { const l = th * dt * lo[i]; m = 1 + th * dt * di[i] - l * cp[i - 1]; cp[i] = (th * dt * up[i]) / m; dp[i] = (rhs[i] - l * dp[i - 1]) / m; }
      p[N - 1] = dp[N - 1]; for (let i = N - 2; i >= 0; i--) p[i] = dp[i] - cp[i] * p[i + 1];
    }
    times[k] = t; out.push(Float64Array.from(p));
    let ms = 0; for (let i = 0; i < N; i++) ms += p[i] * dx; mass.push(ms);
  }
  return { x, times, p: out, mass };
}

export function densityMoments(x: ArrayLike<number>, p: ArrayLike<number>) {
  let m0 = 0, m1 = 0, m2 = 0; const dx = x[1] - x[0];
  for (let i = 0; i < x.length; i++) { m0 += p[i] * dx; m1 += x[i] * p[i] * dx; m2 += x[i] * x[i] * p[i] * dx; }
  return { mass: m0, mean: m1 / m0, variance: m2 / m0 - (m1 / m0) ** 2 };
}

// ---------- Strong convergence ----------
/** Strong error E|X_T - X_T^exact| for geometric Brownian motion with Euler and Milstein, using the same Brownian paths, at each step count. */
export function strongConvergence(mu: number, sigma: number, x0: number, T: number, stepCounts: number[], paths: number, seed: number): { steps: number[]; em: number[]; mil: number[]; emOrder: number; milOrder: number } {
  const { gauss } = rng(seed), finest = Math.max(...stepCounts), em = stepCounts.map(() => 0), mil = stepCounts.map(() => 0);
  const dW = new Float64Array(finest), dtf = T / finest;
  for (let p = 0; p < paths; p++) {
    let W = 0; for (let i = 0; i < finest; i++) { dW[i] = Math.sqrt(dtf) * gauss(); W += dW[i]; }
    const exact = x0 * Math.exp((mu - (sigma * sigma) / 2) * T + sigma * W);
    stepCounts.forEach((n, j) => {
      const r = finest / n, dt = T / n; let xe = x0, xm = x0;
      for (let i = 0; i < n; i++) { let w = 0; for (let k = 0; k < r; k++) w += dW[i * r + k]; xe += mu * xe * dt + sigma * xe * w; xm += mu * xm * dt + sigma * xm * w + 0.5 * sigma * sigma * xm * (w * w - dt); }
      em[j] += Math.abs(xe - exact) / paths; mil[j] += Math.abs(xm - exact) / paths;
    });
  }
  const slope = (e: number[]) => { const l = stepCounts.map((n, j) => [Math.log(T / n), Math.log(e[j])]); const n = l.length; const sx = l.reduce((s, v) => s + v[0], 0), sy = l.reduce((s, v) => s + v[1], 0), sxx = l.reduce((s, v) => s + v[0] * v[0], 0), sxy = l.reduce((s, v) => s + v[0] * v[1], 0); return (n * sxy - sx * sy) / (n * sxx - sx * sx); };
  return { steps: stepCounts, em, mil, emOrder: slope(em), milOrder: slope(mil) };
}
