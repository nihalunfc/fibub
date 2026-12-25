// Fisher-matrix forecasting: parameter errors from the curvature of the likelihood at a fiducial model.
// Plain TypeScript, no DOM. F_ab = sum_ij (dy_i/dtheta_a) Cinv_ij (dy_j/dtheta_b), computed with numerical derivatives
// of a formula typed in x and named parameters. Covariance = F^-1 (Cramer-Rao bound; Tegmark, Taylor, Heavens 1997).
import { parse, compile, variables } from './expr.ts';
import { solve, eigSym } from './optimisation-solver.ts';

export type Mat = number[][];

// ---------- model formulas with integral(...) and "where" helper definitions ----------
// integral(body, t, a, b) is the definite integral of body over the dummy name t from a to b (integral(body, a, b) uses t).
// "where E(z) = ...; D(z) = ..." after the formula defines helper functions, written out before the formula is read.
// The integral uses 20-point Gauss-Legendre panels, halved until two successive answers agree to about 1e-13 (Press et al. 2007, section 4.6).
const GL20 = (() => { // nodes and weights on [-1, 1] by Newton iteration on Legendre polynomials
  const n = 20, x: number[] = [], w: number[] = [];
  for (let i = 0; i < n / 2; i++) {
    let z = Math.cos(Math.PI * (i + 0.75) / (n + 0.5)), pp = 1;
    for (let it = 0; it < 100; it++) {
      let p1 = 1, p2 = 0;
      for (let j = 0; j < n; j++) { const p3 = p2; p2 = p1; p1 = ((2 * j + 1) * z * p2 - j * p3) / (j + 1); }
      pp = n * (z * p1 - p2) / (z * z - 1);
      const z1 = z; z = z1 - p1 / pp; if (Math.abs(z - z1) < 1e-15) break;
    }
    x[i] = -z; x[n - 1 - i] = z; w[i] = w[n - 1 - i] = 2 / ((1 - z * z) * pp * pp);
  }
  return { x, w };
})();
/** Integral of f from a to b by composite Gauss-Legendre with panel doubling. Returns NaN if f is not finite on the way. */
export function integrate(f: (t: number) => number, a: number, b: number): number {
  if (a === b) return 0;
  const once = (panels: number) => { let s = 0; const h = (b - a) / panels; for (let p = 0; p < panels; p++) { const m = a + (p + 0.5) * h; for (let k = 0; k < GL20.x.length; k++) s += GL20.w[k] * f(m + 0.5 * h * GL20.x[k]); } return s * 0.5 * h; };
  let prev = once(1);
  for (let panels = 2; panels <= 512; panels *= 2) {
    const cur = once(panels);
    if (!Number.isFinite(cur)) return NaN;
    if (Math.abs(cur - prev) <= 1e-13 * Math.max(1, Math.abs(cur))) return cur;
    prev = cur;
  }
  return prev;
}
function matchClose(t: string, open: number): number {
  let d = 0;
  for (let i = open; i < t.length; i++) { if (t[i] === '(') d++; else if (t[i] === ')') { d--; if (d === 0) return i; } }
  return -1;
}
function topSplit(t: string): string[] {
  const out: string[] = []; let d = 0, from = 0;
  for (let i = 0; i < t.length; i++) { const c = t[i]; if (c === '(' || c === '[') d++; else if (c === ')' || c === ']') d--; else if (c === ',' && d === 0) { out.push(t.slice(from, i)); from = i + 1; } }
  out.push(t.slice(from)); return out;
}
/** Write out "where" helper definitions (name(args) = expression, separated by semicolons) into the formula. */
export function expandDefinitions(formula: string): string {
  const parts = formula.split(/\bwhere\b/i);
  if (parts.length === 1) return formula.trim();
  if (parts.length > 2) throw new Error('Use "where" once, then the helper definitions separated by semicolons');
  let main = parts[0].trim();
  const defs = parts[1].split(';').map((d) => d.trim()).filter(Boolean).map((d) => {
    const m = /^([A-Za-z_][A-Za-z0-9_]*)\s*\(([^()]*)\)\s*=(.*)$/s.exec(d);
    if (!m) throw new Error(`A helper definition looks like E(z) = sqrt(Om*(1+z)^3 + 1 - Om) (got "${d}")`);
    return { name: m[1], args: m[2].split(',').map((a) => a.trim()).filter(Boolean), body: m[3].trim() };
  });
  const expand = (t: string, depth: number): string => {
    if (depth > 8) throw new Error('The helper definitions refer to each other in a loop');
    for (const d of defs) {
      const re = new RegExp(`(?<![A-Za-z0-9_])${d.name}\\s*\\(`);
      for (let m = re.exec(t); m; m = re.exec(t)) {
        const open = m.index + m[0].length - 1, close = matchClose(t, open);
        if (close < 0) throw new Error(`${d.name}( is missing its closing bracket`);
        const vals = topSplit(t.slice(open + 1, close)).map((a) => a.trim());
        if (vals.length !== d.args.length) throw new Error(`${d.name} takes ${d.args.length} value${d.args.length === 1 ? '' : 's'}`);
        let body = d.body;
        d.args.forEach((a, i) => { body = body.replace(new RegExp(`(?<![A-Za-z0-9_.])${a}(?![A-Za-z0-9_])`, 'g'), `\u0001${i}\u0002`); });
        body = body.replace(/\u0001(\d+)\u0002/g, (_, i) => `(${vals[Number(i)]})`);
        t = t.slice(0, m.index) + '(' + expand(body, depth + 1) + ')' + t.slice(close + 1);
      }
    }
    return t;
  };
  return expand(main, 0);
}
type PNode = ReturnType<typeof parse>;
type IntegralPart = { dummy: string; slot: string; body: PNode; lo: PNode; hi: PNode };
const renameVar = (n: PNode, from: string, to: string): PNode => (n.t === 'var' ? (n.name === from ? { t: 'var', name: to } : n) : n.t === 'neg' ? { t: 'neg', a: renameVar(n.a, from, to) } : n.t === 'bin' ? { ...n, a: renameVar(n.a, from, to), b: renameVar(n.b, from, to) } : n.t === 'fn' ? { ...n, args: n.args.map((a) => renameVar(a, from, to)) } : n);
const slotsIn = (n: PNode) => variables(n).filter((v) => /^__I\d+$/.test(v));
/** Pull every integral(...) out of the text, innermost first, leaving __Ik placeholder names. Each part's own integration name becomes __Dk. */
function extractIntegrals(text: string): { rest: string; parts: IntegralPart[] } {
  const parts: IntegralPart[] = []; let t = text;
  for (;;) {
    const re = /(?<![A-Za-z0-9_])integral\s*\(/g; let innermost = -1, open = -1;
    for (let m = re.exec(t); m; m = re.exec(t)) {
      const o = m.index + m[0].length - 1, c = matchClose(t, o);
      if (c < 0) throw new Error('integral( is missing its closing bracket');
      if (!/(?<![A-Za-z0-9_])integral\s*\(/.test(t.slice(o + 1, c))) { innermost = m.index; open = o; break; }
    }
    if (innermost < 0) break;
    const close = matchClose(t, open), args = topSplit(t.slice(open + 1, close)).map((a) => a.trim());
    if (args.length !== 3 && args.length !== 4) throw new Error('Write integral(formula, t, from, to), for example integral(1/sqrt(Om*(1+t)^3 + 1 - Om), t, 0, x)');
    const dummy = args.length === 4 ? args[1] : 't';
    if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(dummy)) throw new Error(`The second thing in integral( is the name you integrate over, such as t (got "${dummy}")`);
    const [bodyT, loT, hiT] = args.length === 4 ? [args[0], args[2], args[3]] : [args[0], args[1], args[2]];
    const k = parts.length;
    parts.push({ dummy, slot: `__I${k}`, body: renameVar(parse(bodyT), dummy, `__D${k}`), lo: parse(loT), hi: parse(hiT) });
    t = t.slice(0, innermost) + `__I${k}` + t.slice(close + 1);
  }
  // an outer integral's name that an inner one uses (in its limits or body, unshadowed) is the outer's __D
  for (let k = 0; k < parts.length; k++) {
    const seen = new Set<number>(), todo = [...slotsIn(parts[k].body), ...slotsIn(parts[k].lo), ...slotsIn(parts[k].hi)].map((v) => Number(v.slice(3)));
    while (todo.length) { const d = todo.pop()!; if (seen.has(d)) continue; seen.add(d); const q = parts[d]; todo.push(...[...slotsIn(q.body), ...slotsIn(q.lo), ...slotsIn(q.hi)].map((v) => Number(v.slice(3)))); }
    for (const d of seen) { const q = parts[d]; q.body = renameVar(q.body, parts[k].dummy, `__D${k}`); q.lo = renameVar(q.lo, parts[k].dummy, `__D${k}`); q.hi = renameVar(q.hi, parts[k].dummy, `__D${k}`); }
  }
  return { rest: t, parts };
}
/** Names a model formula uses (in order of first appearance), integration names and helper names left out. */
export function modelNames(formula: string): string[] {
  const text = expandDefinitions(formula), { rest, parts } = extractIntegrals(text);
  const set = new Set<string>();
  for (const v of variables(parse(rest.replace(/__I\d+/g, '0')))) set.add(v);
  for (const p of parts) for (const nd of [p.lo, p.hi, p.body]) for (const v of variables(nd)) if (!v.startsWith('__')) set.add(v);
  const pos = (v: string) => { const m = new RegExp(`(?<![A-Za-z0-9_.])${v}(?![A-Za-z0-9_])`).exec(text); return m ? m.index : 1e9; };
  return [...set].sort((a, b) => pos(a) - pos(b));
}
/** Compile a model formula (which may use integral and "where") to a function of the values of `names`. */
export function compileModel(formula: string, names: string[]): (v: ArrayLike<number>) => number {
  const { rest, parts } = extractIntegrals(expandDefinitions(formula));
  if (!parts.length) return compile(parse(rest), names);
  const P = parts.length, n = names.length, all = [...names, ...parts.map((p) => p.slot), ...parts.map((_, k) => `__D${k}`)];
  const fns = parts.map((p) => ({ lo: compile(p.lo, all), hi: compile(p.hi, all), body: compile(p.body, all), dl: [...slotsIn(p.lo), ...slotsIn(p.hi)].map((v) => Number(v.slice(3))), db: slotsIn(p.body).map((v) => Number(v.slice(3))) }));
  const dOuter = slotsIn(parse(rest)).map((v) => Number(v.slice(3))), outer = compile(parse(rest), all), buf = new Float64Array(all.length);
  const part = (k: number): number => {
    const f = fns[k]; for (const d of f.dl) buf[n + d] = part(d);
    const a = f.lo(buf), b = f.hi(buf), di = n + P + k;
    return integrate((u) => { buf[di] = u; for (const d of f.db) buf[n + d] = part(d); return f.body(buf); }, a, b);
  };
  return (v) => { for (let i = 0; i < n; i++) buf[i] = v[i]; for (const d of dOuter) buf[n + d] = part(d); return outer(buf); };
}

export function formulaParams(formula: string, xName = 'x'): string[] {
  return modelNames(formula).filter((v) => v !== xName);
}
/** y(x; theta) as a function. Throws on an unknown name. */
export function makeModel(formula: string, params: string[], xName = 'x'): (x: number, th: ArrayLike<number>) => number {
  const f = compileModel(formula, [xName, ...params]), buf = new Float64Array(params.length + 1);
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
  const fs = formulas.map((f) => compileModel(f, params));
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
