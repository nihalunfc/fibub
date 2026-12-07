// Fisher-matrix forecasting: parameter errors from the curvature of the likelihood at a fiducial model.
// Plain TypeScript, no DOM. F_ab = sum_ij (dy_i/dtheta_a) Cinv_ij (dy_j/dtheta_b), computed with numerical derivatives
// of a formula typed in x and named parameters. Covariance = F^-1 (Cramer-Rao bound; Tegmark, Taylor, Heavens 1997).
import { parse, compile, variables } from './expr.ts';
import { solve, eigSym } from './optimisation-solver.ts';

export type Mat = number[][];

export function formulaParams(formula: string, xName = 'x'): string[] {
  return variables(parse(formula)).filter((v) => v !== xName);
}
/** y(x; theta) as a function. Throws on an unknown name. */
export function makeModel(formula: string, params: string[], xName = 'x'): (x: number, th: ArrayLike<number>) => number {
  const f = compile(parse(formula), [xName, ...params]), buf = new Float64Array(params.length + 1);
  return (x, th) => { buf[0] = x; for (let i = 0; i < params.length; i++) buf[i + 1] = th[i]; return f(buf); };
}

export type Stepping = 'central' | 'richardson' | 'forward';
/** d y_i / d theta_k for every data point i (rows) and parameter k (columns). rel is the step as a fraction of |theta| (abs when theta is 0). */
export function jacobian(y: (th: number[]) => number[], th: number[], rel: number, method: Stepping = 'central', absFloor = 1e-6): Mat {
  const p = th.length, y0 = y(th), m = y0.length, J: Mat = Array.from({ length: m }, () => new Array(p).fill(0));
  for (let k = 0; k < p; k++) {
    const h = rel * (Math.abs(th[k]) > 0 ? Math.abs(th[k]) : absFloor / rel * 1e-0);
    const at = (d: number) => { const t = th.slice(); t[k] += d; return y(t); };
    if (method === 'forward') { const yp = at(h); for (let i = 0; i < m; i++) J[i][k] = (yp[i] - y0[i]) / h; }
    else if (method === 'central') { const yp = at(h), ym = at(-h); for (let i = 0; i < m; i++) J[i][k] = (yp[i] - ym[i]) / (2 * h); }
    else { // Richardson: (4 D(h/2) - D(h)) / 3 removes the h^2 term
      const d = (hh: number) => { const yp = at(hh), ym = at(-hh); return yp.map((v, i) => (v - ym[i]) / (2 * hh)); };
      const a = d(h), b = d(h / 2); for (let i = 0; i < m; i++) J[i][k] = (4 * b[i] - a[i]) / 3;
    }
  }
  return J;
}

export const matT = (A: Mat): Mat => A[0].map((_, j) => A.map((r) => r[j]));
export const matMul = (A: Mat, B: Mat): Mat => A.map((r) => B[0].map((_, j) => r.reduce((s, v, k) => s + v * B[k][j], 0)));
export function inverse(A: Mat): Mat | null {
  const n = A.length, cols: number[][] = [];
  for (let j = 0; j < n; j++) { const e = new Array(n).fill(0); e[j] = 1; const c = solve(A, e); if (!c) return null; cols.push(c); }
  const inv = matT(cols);
  // symmetrise
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const m = (inv[i][j] + inv[j][i]) / 2; inv[i][j] = inv[j][i] = m; }
  return inv;
}

/** F = J^T Cinv J. `sigma` are independent errors per point; `cinv` (if given) is the inverse covariance of the data. */
export function fisherFromJacobian(J: Mat, sigma: number[] | null, cinv: Mat | null = null): Mat {
  const p = J[0].length, F: Mat = Array.from({ length: p }, () => new Array(p).fill(0));
  if (cinv) {
    const CJ = matMul(cinv, J); // m x p
    for (let a = 0; a < p; a++) for (let b = 0; b < p; b++) { let s = 0; for (let i = 0; i < J.length; i++) s += J[i][a] * CJ[i][b]; F[a][b] = s; }
  } else {
    for (let i = 0; i < J.length; i++) { const w = 1 / (sigma![i] * sigma![i]); for (let a = 0; a < p; a++) for (let b = 0; b < p; b++) F[a][b] += J[i][a] * J[i][b] * w; }
  }
  return F;
}
/** Add Gaussian priors (1/sigma^2 on the diagonal; null or 0 = no prior). */
export function addPriors(F: Mat, sigmas: (number | null)[]): Mat {
  return F.map((r, i) => r.map((v, j) => (i === j && sigmas[i] && sigmas[i]! > 0 ? v + 1 / (sigmas[i]! ** 2) : v)));
}
export const addMatrices = (...Ms: Mat[]): Mat => Ms.reduce((A, B) => A.map((r, i) => r.map((v, j) => v + B[i][j])));
/** Keep only the listed parameters (fix the others at their fiducial values: the conditional case). */
export const subMatrix = (F: Mat, keep: number[]): Mat => keep.map((i) => keep.map((j) => F[i][j]));

export type Errors = { marg: number[]; cond: number[]; cov: Mat; corr: Mat };
/** Marginalised errors sqrt((F^-1)_aa), conditional errors 1/sqrt(F_aa), the covariance and the correlation matrix. */
export function errors(F: Mat): Errors | null {
  const ev = eigSym(F).values; if (!(ev[0] > 1e-10 * ev[ev.length - 1])) return null; // singular or nearly so: some parameters are degenerate
  const cov = inverse(F); if (!cov) return null;
  const marg = cov.map((r, i) => Math.sqrt(r[i]));
  if (marg.some((v) => !Number.isFinite(v))) return null;
  return { marg, cond: F.map((r, i) => 1 / Math.sqrt(r[i])), cov, corr: cov.map((r, i) => r.map((v, j) => v / (marg[i] * marg[j]))) };
}
/** Error ellipse for the pair (i, j): semi-axes for n sigma (as a 1D equivalent, so the area holds 68.3 / 95.4 % of a 2D Gaussian). */
export function ellipse(cov: Mat, i: number, j: number, nsig = 1): { a: number; b: number; angle: number; chi2: number } {
  const chi2 = nsig === 1 ? 2.30 : nsig === 2 ? 6.18 : nsig === 3 ? 11.83 : nsig * nsig;
  const sx = cov[i][i], sy = cov[j][j], sxy = cov[i][j];
  const tr = (sx + sy) / 2, d = Math.sqrt(((sx - sy) / 2) ** 2 + sxy * sxy);
  return { a: Math.sqrt(chi2 * (tr + d)), b: Math.sqrt(chi2 * Math.max(tr - d, 0)), angle: 0.5 * Math.atan2(2 * sxy, sx - sy), chi2 };
}
/** Figure of merit: 1 / sqrt(det of the marginal covariance of the chosen parameters) (DETF: the pair w0, wa). */
export function figureOfMerit(cov: Mat, keep: number[]): number {
  const S = subMatrix(cov, keep), ev = eigSym(S).values; let det = 1; for (const v of ev) det *= v;
  return det > 0 ? 1 / Math.sqrt(det) : NaN;
}
/** Covariance of derived parameters: J C J^T for a Jacobian dq/dtheta (derived x params). */
export function transformCov(cov: Mat, Jd: Mat): Mat { return matMul(matMul(Jd, cov), matT(Jd)); }
/** Numerical Jacobian of derived formulas q_k(theta). */
export function derivedJacobian(formulas: string[], params: string[], th: number[], rel = 1e-4): { J: Mat; values: number[] } {
  const fs = formulas.map((f) => compile(parse(f), params));
  const ev = (t: number[]) => fs.map((f) => f(t));
  const J = jacobian(ev, th, rel, 'central');
  return { J, values: ev(th) };
}

export type Setup = { formula: string; params: string[]; theta: number[]; x: number[]; sigma: number[] | null; cinv: Mat | null; rel: number; method: Stepping };
export function fisherOf(s: Setup): { F: Mat; J: Mat } {
  const m = makeModel(s.formula, s.params);
  const J = jacobian((th) => s.x.map((x) => m(x, th)), s.theta, s.rel, s.method);
  for (const r of J) for (const v of r) if (!Number.isFinite(v)) throw new Error('The model gives a non-finite derivative at these parameter values. Check the formula, the x values and the fiducial values.');
  return { F: fisherFromJacobian(J, s.sigma, s.cinv), J };
}
/** How much F changes when the derivative step changes by 1/4, 1/2, 2 and 4: the largest change relative to sqrt(F_aa F_bb). */
export function stability(s: Setup): { worst: number; steps: number[] } {
  const ref = fisherOf(s).F, steps = [0.25, 0.5, 2, 4]; let worst = 0;
  for (const f of steps) { const F = fisherOf({ ...s, rel: s.rel * f }).F; for (let a = 0; a < ref.length; a++) for (let b = 0; b < ref.length; b++) worst = Math.max(worst, Math.abs(F[a][b] - ref[a][b]) / Math.sqrt(Math.abs(ref[a][a] * ref[b][b]) || 1)); }
  return { worst, steps: steps.map((f) => s.rel * f) };
}
/** Parse a pasted Fisher matrix (rows of numbers). Returns an error text if it is not square, finite and symmetric enough. */
export function parseMatrix(text: string, n: number): Mat | string {
  const rows = text.split(/\n/).map((l) => l.trim()).filter((l) => l && !l.startsWith('#')).map((l) => l.split(/[\s,;\t]+/).map(Number));
  if (!rows.length) return 'empty';
  if (rows.length !== n || rows.some((r) => r.length !== n)) return `A ${n} × ${n} matrix is needed (one row per parameter, in the order of the parameter table).`;
  if (rows.some((r) => r.some((v) => !Number.isFinite(v)))) return 'The matrix has something that is not a number.';
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (Math.abs(rows[i][j] - rows[j][i]) > 1e-6 * (Math.abs(rows[i][j]) + Math.abs(rows[j][i]) + 1e-300) + 1e-12) return `The matrix is not symmetric at row ${i + 1}, column ${j + 1}.`;
  return rows;
}

// ---------- check against an MCMC run ----------
import { ensembleSampler, flatten, summarise, type Chain } from './mcmc-fitter.ts';
import { rng } from './optimisation-solver.ts';
/**
 * The posterior implied by the same inputs: noise-free data at the fiducial model (so the likelihood peaks there),
 * Gaussian priors, an optional extra Fisher matrix as a Gaussian, and the fixed parameters held at their fiducial values.
 * For a model that is linear in its parameters this posterior is exactly Gaussian with covariance F^-1.
 */
export function mcmcLnProb(exps: Setup[], theta: number[], free: number[], priorSigma: (number | null)[], extraF: Mat | null): (t: Float64Array) => number {
  const models = exps.map((e) => makeModel(e.formula, e.params));
  const ref = exps.map((e, k) => e.x.map((x) => models[k](x, theta)));
  const th = theta.slice();
  return (t) => {
    for (let a = 0; a < free.length; a++) th[free[a]] = t[a];
    let chi = 0;
    for (let k = 0; k < exps.length; k++) {
      const e = exps[k], d = e.x.map((x, i) => models[k](x, th) - ref[k][i]);
      if (d.some((v) => !Number.isFinite(v))) return -Infinity;
      if (e.cinv) { for (let i = 0; i < d.length; i++) for (let j = 0; j < d.length; j++) chi += d[i] * e.cinv[i][j] * d[j]; }
      else for (let i = 0; i < d.length; i++) chi += (d[i] / e.sigma![i]) ** 2;
    }
    for (const a of free) { const s = priorSigma[a]; if (s && s > 0) chi += ((th[a] - theta[a]) / s) ** 2; }
    if (extraF) for (const a of free) for (const b of free) chi += (th[a] - theta[a]) * extraF[a][b] * (th[b] - theta[b]);
    return -0.5 * chi;
  };
}
/** Start an ensemble sampler for the free parameters; walkers begin in a small ball scaled by the Fisher errors. */
export function startMcmc(lnprob: (t: Float64Array) => number, theta: number[], free: number[], sigmas: number[], steps: number, seed = 1, walkers = 0) {
  const nd = free.length, nw = walkers || Math.max(32, 4 * nd + (nd % 2)), R = rng(seed);
  const even = nw % 2 ? nw + 1 : nw;
  const p0 = Array.from({ length: even }, () => free.map((a, k) => theta[a] + 0.3 * sigmas[k] * R.n()));
  return { sampler: ensembleSampler(lnprob, p0, seed, steps), steps };
}
export function mcmcErrors(c: Chain, burn: number): { std: number[]; mean: number[] } {
  const flat = flatten(c, burn, 1), s = Array.from({ length: c.ndim }, (_, k) => summarise(flat, k));
  return { std: s.map((v) => v.std), mean: s.map((v) => v.mean) };
}
