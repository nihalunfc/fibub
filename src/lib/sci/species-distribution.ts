// Species distribution models from your own tables: presence points and background (or absence) points, each with
// environmental values you supply. Three models: logistic regression, a MaxEnt-style exponential model (linear,
// quadratic and product features, L1 regularisation, fitted by proximal gradient), and a BIOCLIM envelope. Evaluation by
// AUC, TSS and k-fold cross-validation; variable importance by permutation; response curves. Pure functions, no DOM.
import { mulberry32 } from './isotope-mixing-model.ts';

export type Points = { vars: string[]; X: number[][]; lat: number[] | null; lon: number[] | null; dropped: number };

const isNum = (s: string) => s !== '' && Number.isFinite(Number(s.replace(',', '.')));
const split = (l: string) => (l.includes('\t') ? l.split('\t') : l.includes(';') ? l.split(';') : l.includes(',') ? l.split(',') : l.split(/\s+/)).map((s) => s.trim());
const LAT = /^(lat|latitude|y|northing)$/i, LON = /^(lon|long|lng|longitude|x|easting)$/i;

/** A header row names the columns; columns called lat/lon (or latitude/longitude, x/y) are coordinates, the rest are environmental variables. */
export function readPoints(text: string): Points {
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  if (!lines.length) throw new Error('Paste a table with a header row of column names, then one point per line.');
  const first = split(lines[0]);
  const header = !first.every(isNum);
  const names = header ? first : first.map((_, i) => `var${i + 1}`);
  const body = header ? lines.slice(1) : lines;
  let li = names.findIndex((n) => LAT.test(n)), lo = names.findIndex((n) => LON.test(n));
  if (li < 0 || lo < 0) { li = -1; lo = -1; }
  const vi = names.map((_, i) => i).filter((i) => i !== li && i !== lo);
  if (!vi.length) throw new Error('No environmental columns found. Besides lat and lon, give at least one variable such as temp or precip.');
  const X: number[][] = [], lat: number[] = [], lon: number[] = []; let dropped = 0;
  for (const l of body) {
    const p = split(l);
    if (p.length < names.length || !p.slice(0, names.length).every(isNum)) { dropped++; continue; }
    const v = p.map((s) => Number(s.replace(',', '.')));
    X.push(vi.map((i) => v[i])); if (li >= 0) { lat.push(v[li]); lon.push(v[lo]); }
  }
  return { vars: vi.map((i) => names[i]), X, lat: li >= 0 ? lat : null, lon: li >= 0 ? lon : null, dropped };
}

// ---------------------------------------------------------------- evaluation

/** AUC: the chance that a random presence scores higher than a random background point (ties count a half). */
export function auc(pos: number[], neg: number[]): number {
  if (!pos.length || !neg.length) return NaN;
  const all = [...pos.map((v) => ({ v, p: 1 })), ...neg.map((v) => ({ v, p: 0 }))].sort((a, b) => a.v - b.v);
  let rp = 0, i = 0;
  while (i < all.length) { let j = i; while (j + 1 < all.length && all[j + 1].v === all[i].v) j++; const r = (i + j) / 2 + 1; for (let k = i; k <= j; k++) if (all[k].p) rp += r; i = j + 1; }
  return (rp - (pos.length * (pos.length + 1)) / 2) / (pos.length * neg.length);
}
/** True skill statistic = sensitivity + specificity - 1, at the threshold that maximises it. */
export function tss(pos: number[], neg: number[]): { tss: number; threshold: number; sens: number; spec: number } {
  const ts = [...new Set([...pos, ...neg])].sort((a, b) => a - b);
  let best = { tss: -2, threshold: ts[0], sens: 0, spec: 0 };
  for (const t of ts) {
    const sens = pos.filter((v) => v >= t).length / pos.length, spec = neg.filter((v) => v < t).length / neg.length;
    if (sens + spec - 1 > best.tss + 1e-12) best = { tss: sens + spec - 1, threshold: t, sens, spec };
  }
  return best;
}
export const tssAt = (pos: number[], neg: number[], t: number) => { const sens = pos.filter((v) => v >= t).length / pos.length, spec = neg.filter((v) => v < t).length / neg.length; return { tss: sens + spec - 1, sens, spec }; };

// ---------------------------------------------------------------- models

export type Model = {
  kind: 'logistic' | 'maxent' | 'bioclim'; vars: string[];
  predict: (x: number[]) => number;
  /** coefficient table (feature name, value, standard error or null) */
  coefs: { name: string; value: number; se: number | null; z: number | null; p: number | null }[];
  info: Record<string, number>;
  warnings: string[];
};
export type FitOptions = { quad: boolean; prod: boolean; beta: number; trueAbsence: boolean };

type Scaler = { mu: number[]; sd: number[] };
const scaler = (X: number[][]): Scaler => {
  const p = X[0].length, n = X.length, mu = Array.from({ length: p }, (_, j) => X.reduce((s, r) => s + r[j], 0) / n);
  const sd = Array.from({ length: p }, (_, j) => Math.sqrt(X.reduce((s, r) => s + (r[j] - mu[j]) ** 2, 0) / Math.max(1, n - 1)) || 1);
  return { mu, sd };
};
function featureNames(vars: string[], o: FitOptions): string[] {
  const out = [...vars]; if (o.quad) vars.forEach((v) => out.push(`${v}²`));
  if (o.prod) for (let a = 0; a < vars.length; a++) for (let b = a + 1; b < vars.length; b++) out.push(`${vars[a]} × ${vars[b]}`);
  return out;
}
function features(x: number[], sc: Scaler, o: FitOptions): number[] {
  const z = x.map((v, j) => (v - sc.mu[j]) / sc.sd[j]), f = [...z];
  if (o.quad) z.forEach((v) => f.push(v * v));
  if (o.prod) for (let a = 0; a < z.length; a++) for (let b = a + 1; b < z.length; b++) f.push(z[a] * z[b]);
  return f;
}

function solve(A: number[][], b: number[]): number[] | null {
  const n = b.length, M = A.map((r, i) => [...r, b[i]]);
  for (let c = 0; c < n; c++) {
    let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
    if (Math.abs(M[p][c]) < 1e-14) return null;
    [M[c], M[p]] = [M[p], M[c]];
    for (let r = 0; r < n; r++) if (r !== c) { const f = M[r][c] / M[c][c]; for (let j = c; j <= n; j++) M[r][j] -= f * M[c][j]; }
  }
  return M.map((r, i) => r[n] / r[i]);
}
function invert(A: number[][]): number[][] | null {
  const n = A.length, cols: number[][] = [];
  for (let j = 0; j < n; j++) { const s = solve(A, Array.from({ length: n }, (_, i) => (i === j ? 1 : 0))); if (!s) return null; cols.push(s); }
  return Array.from({ length: n }, (_, i) => cols.map((c) => c[i]));
}
const erfc = (x: number): number => { const t = 1 / (1 + 0.3275911 * Math.abs(x)), y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x); return x >= 0 ? 1 - y : 1 + y; };
const normP = (z: number) => erfc(Math.abs(z) / Math.SQRT2);

/** Logistic regression of presence (1) against background or absence (0), by Newton-Raphson (IRLS). */
export function fitLogistic(Xp: number[][], Xb: number[][], o: FitOptions): Model {
  const all = [...Xp, ...Xb], y = [...Xp.map(() => 1), ...Xb.map(() => 0)], sc = scaler(all);
  const F = all.map((x) => [1, ...features(x, sc, o)]), m = F[0].length, n = F.length, warnings: string[] = [];
  let b = new Array(m).fill(0), ll = -Infinity, converged = false;
  const eta = (r: number[], bb: number[]) => r.reduce((s, v, j) => s + v * bb[j], 0);
  let H: number[][] = [];
  for (let it = 0; it < 100; it++) {
    const g = new Array(m).fill(0); H = Array.from({ length: m }, () => new Array(m).fill(0)); let cur = 0;
    for (let i = 0; i < n; i++) {
      const e = eta(F[i], b), p = 1 / (1 + Math.exp(-e)), w = Math.max(p * (1 - p), 1e-10);
      cur += y[i] ? -Math.log1p(Math.exp(-e)) : -Math.log1p(Math.exp(e));
      for (let j = 0; j < m; j++) { g[j] += (y[i] - p) * F[i][j]; for (let k = 0; k <= j; k++) H[j][k] += w * F[i][j] * F[i][k]; }
    }
    for (let j = 0; j < m; j++) for (let k = j + 1; k < m; k++) H[j][k] = H[k][j];
    for (let j = 0; j < m; j++) H[j][j] += 1e-9;
    const d = solve(H, g); if (!d) { warnings.push('The variables are collinear, so the logistic fit is not stable. Drop one of them.'); break; }
    b = b.map((v, j) => v + d[j]); ll = cur;
    if (Math.max(...d.map(Math.abs)) < 1e-9) { converged = true; break; }
    if (Math.max(...b.map(Math.abs)) > 30) { warnings.push('The presences and background are almost perfectly separated by these variables, so some coefficients are very large and not reliable.'); break; }
  }
  if (!converged && !warnings.length) warnings.push('The logistic fit did not fully converge.');
  const cov = invert(H) ?? null, names = ['Intercept', ...featureNames(sc.mu.map((_, j) => `x${j}`), o)];
  void names;
  const fn = ['Intercept', ...featureNames(Array.from({ length: sc.mu.length }, (_, j) => `v${j}`), o)];
  // final log-likelihood at b
  let L = 0; for (let i = 0; i < n; i++) { const e = eta(F[i], b); L += y[i] ? -Math.log1p(Math.exp(-e)) : -Math.log1p(Math.exp(e)); }
  const coefs = b.map((v, j) => { const se = cov ? Math.sqrt(Math.max(cov[j][j], 0)) : null; const z = se ? v / se : null; return { name: fn[j], value: v, se, z, p: z === null ? null : normP(z) }; });
  return {
    kind: 'logistic', vars: [], coefs, warnings, info: { loglik: L, aic: -2 * L + 2 * m, n, k: m, npres: Xp.length },
    predict: (x) => 1 / (1 + Math.exp(-eta([1, ...features(x, sc, o)], b))),
  };
}

/** MaxEnt-style model: p(x) proportional to exp(lambda . f(x)) against the background sample, L1-regularised (FISTA). */
export function fitMaxent(Xp: number[][], Xb: number[][], o: FitOptions): Model {
  const sc = scaler(Xb), Fp = Xp.map((x) => features(x, sc, o)), Fb = Xb.map((x) => features(x, sc, o));
  const m = Fp[0].length, np = Fp.length, nb = Fb.length, warnings: string[] = [];
  const mean = (F: number[][], j: number) => F.reduce((s, r) => s + r[j], 0) / F.length;
  const fbar = Array.from({ length: m }, (_, j) => mean(Fp, j));
  const sdp = Array.from({ length: m }, (_, j) => Math.max(1e-3, Math.sqrt(Fp.reduce((s, r) => s + (r[j] - fbar[j]) ** 2, 0) / Math.max(1, np - 1))));
  const w = sdp.map((s) => (o.beta * s) / Math.sqrt(np));
  const obj = (lam: number[]) => {
    const e = Fb.map((r) => r.reduce((s, v, j) => s + v * lam[j], 0)), mx = Math.max(...e);
    const lse = mx + Math.log(e.reduce((s, v) => s + Math.exp(v - mx), 0) / nb);
    return { f: lse - lam.reduce((s, v, j) => s + v * fbar[j], 0), e, mx };
  };
  const grad = (lam: number[]) => {
    const { e, mx } = obj(lam), ex = e.map((v) => Math.exp(v - mx)), Z = ex.reduce((s, v) => s + v, 0), g = new Array(m).fill(0);
    for (let i = 0; i < nb; i++) { const q = ex[i] / Z; for (let j = 0; j < m; j++) g[j] += q * Fb[i][j]; }
    return g.map((v, j) => v - fbar[j]);
  };
  const soft = (v: number, t: number) => Math.sign(v) * Math.max(0, Math.abs(v) - t);
  let lam = new Array(m).fill(0), y = lam.slice(), t = 1, L = 1, converged = false, iters = 0;
  const pen = (l: number[]) => l.reduce((s, v, j) => s + w[j] * Math.abs(v), 0);
  for (let it = 0; it < 30000; it++) {
    iters = it;
    const gy = grad(y), fy = obj(y).f; let nl: number[];
    for (;;) {
      nl = y.map((v, j) => soft(v - gy[j] / L, w[j] / L));
      const d = nl.map((v, j) => v - y[j]), fn = obj(nl).f;
      if (fn <= fy + gy.reduce((s, v, j) => s + v * d[j], 0) + (L / 2) * d.reduce((s, v) => s + v * v, 0) + 1e-14) break;
      L *= 2; if (L > 1e12) break;
    }
    const tn = (1 + Math.sqrt(1 + 4 * t * t)) / 2;
    const f0 = obj(lam).f + pen(lam), f1 = obj(nl).f + pen(nl);
    const restart = f1 > f0;
    y = restart ? nl.slice() : nl.map((v, j) => v + ((t - 1) / tn) * (v - lam[j]));
    t = restart ? 1 : tn;
    const step = Math.max(...nl.map((v, j) => Math.abs(v - lam[j])));
    lam = nl;
    if (step < 1e-10) { converged = true; break; }
  }
  if (!converged) warnings.push('The MaxEnt fit stopped before it fully settled; try a larger regularisation.');
  const e = Fb.map((r) => r.reduce((s, v, j) => s + v * lam[j], 0)), mx = Math.max(...e), ex = e.map((v) => Math.exp(v - mx)), Z = ex.reduce((s, v) => s + v, 0);
  let H = 0; ex.forEach((v) => { const q = v / Z; if (q > 0) H -= q * Math.log(q); });
  const eH = Math.exp(H);
  const names = featureNames(Array.from({ length: sc.mu.length }, (_, j) => `v${j}`), o);
  const predict = (x: number[]) => { const f = features(x, sc, o), eta = f.reduce((s, v, j) => s + v * lam[j], 0), q = Math.exp(eta - mx) / Z; return 1 - Math.exp(-eH * q); };
  return {
    kind: 'maxent', vars: [], warnings, predict,
    coefs: lam.map((v, j) => ({ name: names[j], value: v, se: null, z: null, p: null })),
    info: { entropy: H, active: lam.filter((v) => Math.abs(v) > 1e-9).length, features: m, objective: obj(lam).f + pen(lam), iterations: iters, npres: np, nbg: nb },
  };
}
/** Raw MaxEnt coefficients (on standardised features) and objective for testing. */
export const maxentRaw = fitMaxent;

/** BIOCLIM: how central a site is within the range of each variable at the presence points (0 outside the range, 1 at the median). */
export function fitBioclim(Xp: number[][]): Model {
  const p = Xp[0].length, cols = Array.from({ length: p }, (_, j) => Xp.map((r) => r[j]).sort((a, b) => a - b));
  const predict = (x: number[]) => {
    let s = 1;
    for (let j = 0; j < p; j++) {
      const c = cols[j], v = x[j];
      if (v < c[0] || v > c[c.length - 1]) return 0;
      let lo = 0; while (lo < c.length && c[lo] < v) lo++;
      let hi = lo; while (hi < c.length && c[hi] <= v) hi++;
      const F = (lo + hi) / 2 / c.length; // mid-rank percentile
      s = Math.min(s, 2 * Math.min(F, 1 - F));
    }
    return s;
  };
  return { kind: 'bioclim', vars: [], predict, coefs: [], warnings: [], info: { npres: Xp.length } };
}

export function fit(kind: Model['kind'], vars: string[], Xp: number[][], Xb: number[][], o: FitOptions): Model {
  if (Xp.length < 5) throw new Error('Need at least 5 presence points.');
  if (Xb.length < 5) throw new Error('Need at least 5 background or absence points.');
  const need = vars.length * (o.quad ? 2 : 1) + 2;
  if (kind !== 'bioclim' && Xp.length < need) throw new Error(`With these features the model has ${need - 1} terms; give it at least ${need} presence points, or untick quadratic terms.`);
  const m = kind === 'logistic' ? fitLogistic(Xp, Xb, o) : kind === 'maxent' ? fitMaxent(Xp, Xb, o) : fitBioclim(Xp);
  m.vars = vars;
  if (kind !== 'bioclim' && vars.length > 1) {
    const all = [...Xp, ...Xb], mu = vars.map((_, j) => all.reduce((a, r) => a + r[j], 0) / all.length);
    for (let a = 0; a < vars.length; a++) for (let b = a + 1; b < vars.length; b++) {
      let sab = 0, saa = 0, sbb = 0; for (const r of all) { const da = r[a] - mu[a], db = r[b] - mu[b]; sab += da * db; saa += da * da; sbb += db * db; }
      const r = sab / Math.sqrt(saa * sbb || 1);
      if (Math.abs(r) > 0.98) m.warnings.push(`${vars[a]} and ${vars[b]} are almost the same thing (correlation ${r.toFixed(3)}), so their separate coefficients are not reliable. Drop one of them.`);
    }
  }
  const base = vars; if (kind !== 'bioclim') { const n = featureNames(base, o); m.coefs.forEach((c, j) => { c.name = kind === 'logistic' ? (j === 0 ? 'Intercept' : n[j - 1]) : n[j]; }); }
  return m;
}

// ---------------------------------------------------------------- evaluation helpers

export type Eval = { auc: number; tss: number; threshold: number; sens: number; spec: number; scoresPos: number[]; scoresBg: number[] };
export function evaluate(m: Model, Xp: number[][], Xb: number[][]): Eval {
  const sp = Xp.map((x) => m.predict(x)), sb = Xb.map((x) => m.predict(x)), t = tss(sp, sb);
  return { auc: auc(sp, sb), tss: t.tss, threshold: t.threshold, sens: t.sens, spec: t.spec, scoresPos: sp, scoresBg: sb };
}

export type CV = { folds: number; auc: number[]; tss: number[]; aucMean: number; aucSd: number; tssMean: number; tssSd: number };
/** k-fold cross-validation, the presences and the background each split into k parts (seeded). TSS at the training threshold. */
export function crossValidate(kind: Model['kind'], vars: string[], Xp: number[][], Xb: number[][], o: FitOptions, k: number, seed: number): CV {
  const rng = mulberry32(seed);
  const folds = (n: number) => { const idx = Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; } const f = new Array(n); idx.forEach((v, r) => { f[v] = r % k; }); return f as number[]; };
  const fp = folds(Xp.length), fb = folds(Xb.length), A: number[] = [], S: number[] = [];
  for (let f = 0; f < k; f++) {
    const trP = Xp.filter((_, i) => fp[i] !== f), trB = Xb.filter((_, i) => fb[i] !== f), teP = Xp.filter((_, i) => fp[i] === f), teB = Xb.filter((_, i) => fb[i] === f);
    if (teP.length < 1 || teB.length < 1 || trP.length < 5) continue;
    const m = fit(kind, vars, trP, trB, o), tr = tss(trP.map((x) => m.predict(x)), trB.map((x) => m.predict(x)));
    const sp = teP.map((x) => m.predict(x)), sb = teB.map((x) => m.predict(x));
    A.push(auc(sp, sb)); S.push(tssAt(sp, sb, tr.threshold).tss);
  }
  const mean = (v: number[]) => v.reduce((a, b) => a + b, 0) / v.length, sd = (v: number[]) => (v.length > 1 ? Math.sqrt(v.reduce((a, b) => a + (b - mean(v)) ** 2, 0) / (v.length - 1)) : NaN);
  return { folds: A.length, auc: A, tss: S, aucMean: mean(A), aucSd: sd(A), tssMean: mean(S), tssSd: sd(S) };
}

/** Permutation importance: the drop in AUC when one variable is shuffled among all points (mean over repeats), as a share of the total drop. */
export function permutationImportance(m: Model, Xp: number[][], Xb: number[][], seed: number, repeats = 20): { name: string; drop: number; share: number }[] {
  const rng = mulberry32(seed), all = [...Xp, ...Xb], np = Xp.length, p = all[0].length;
  const base = auc(Xp.map((x) => m.predict(x)), Xb.map((x) => m.predict(x)));
  const drops = m.vars.map((_, j) => {
    let s = 0;
    for (let r = 0; r < repeats; r++) {
      const col = all.map((x) => x[j]); for (let i = col.length - 1; i > 0; i--) { const t = Math.floor(rng() * (i + 1)); [col[i], col[t]] = [col[t], col[i]]; }
      const sh = all.map((x, i) => { const c = x.slice(); c[j] = col[i]; return c; });
      s += auc(sh.slice(0, np).map((x) => m.predict(x)), sh.slice(np).map((x) => m.predict(x)));
    }
    return Math.max(0, base - s / repeats);
  });
  void p;
  const tot = drops.reduce((a, b) => a + b, 0) || 1;
  return m.vars.map((n, j) => ({ name: n, drop: drops[j], share: drops[j] / tot }));
}

/** Suitability along one variable with the others held at the mean of the presence points. */
export function responseCurve(m: Model, Xp: number[][], Xall: number[][], j: number, points = 60): { x: number[]; y: number[] } {
  const p = Xp[0].length, mu = Array.from({ length: p }, (_, k) => Xp.reduce((s, r) => s + r[k], 0) / Xp.length);
  const vals = Xall.map((r) => r[j]), lo = Math.min(...vals), hi = Math.max(...vals), x: number[] = [], y: number[] = [];
  for (let i = 0; i < points; i++) { const v = lo + ((hi - lo) * i) / (points - 1), row = mu.slice(); row[j] = v; x.push(v); y.push(m.predict(row)); }
  return { x, y };
}
/** Suitability over a grid of two variables, the others at the presence means. */
export function surface(m: Model, Xp: number[][], Xall: number[][], a: number, b: number, n = 40): { xa: number[]; xb: number[]; z: number[][] } {
  const p = Xp[0].length, mu = Array.from({ length: p }, (_, k) => Xp.reduce((s, r) => s + r[k], 0) / Xp.length);
  const rng = (j: number) => { const v = Xall.map((r) => r[j]); return [Math.min(...v), Math.max(...v)]; };
  const [a0, a1] = rng(a), [b0, b1] = rng(b), xa = Array.from({ length: n }, (_, i) => a0 + ((a1 - a0) * i) / (n - 1)), xb = Array.from({ length: n }, (_, i) => b0 + ((b1 - b0) * i) / (n - 1));
  const z = xb.map((vb) => xa.map((va) => { const row = mu.slice(); row[a] = va; row[b] = vb; return m.predict(row); }));
  return { xa, xb, z };
}

export const MODEL_NAMES: Record<Model['kind'], string> = { logistic: 'Logistic regression', maxent: 'MaxEnt-style model', bioclim: 'BIOCLIM envelope' };

/** Made-up example: a cool-upland species in a West African box (not real records). */
export const EXAMPLE_PRESENCE = `lat	lon	temp	precip	elev
8.82	0.17	17.4	1105	187
8.96	2.08	18.7	1264	320
8.73	2.91	19.3	1371	477
9.69	1.98	17.9	1293	334
9.72	3.41	18.2	1325	531
9.08	4.65	18.4	1452	410
8.51	6.13	18.5	1575	449
8.99	1.30	18.0	1206	346
6.54	5.61	20.4	1387	452
8.24	2.87	19.5	1314	300
9.40	0.58	17.6	1155	268
6.03	7.91	20.8	1527	642
9.13	0.07	17.3	1147	344
5.96	2.90	22.5	1143	505
7.12	5.21	20.5	1393	312
8.71	3.32	19.3	1371	294
7.92	6.01	19.4	1525	558
9.49	2.39	18.4	1271	284
8.96	1.44	18.2	1209	296
8.77	1.22	18.7	1189	417
9.11	0.66	17.6	1175	282
7.98	0.10	18.2	1127	265
9.96	3.73	17.8	1360	421
9.17	3.13	19.3	1356	374
7.53	1.93	20.5	1213	313
6.14	6.33	21.2	1408	313
9.13	5.11	18.0	1486	405
9.46	3.88	18.5	1341	249
9.50	7.57	17.3	1697	488
8.60	0.36	18.1	1131	383
8.58	3.06	19.5	1344	416
7.72	0.66	19.2	1117	272
7.09	0.50	19.5	1095	323
9.65	0.55	16.9	1118	324
8.93	3.74	19.0	1376	315
9.51	1.75	18.0	1179	226
7.83	0.26	18.8	1106	162
9.36	1.45	17.7	1176	223
9.85	2.68	18.0	1305	471
8.00	1.25	19.5	1168	429
7.58	3.06	20.2	1336	311
9.33	1.70	18.4	1201	298
7.92	0.06	18.6	1106	392
7.55	1.48	20.3	1176	262
8.39	6.18	18.6	1597	595
5.54	7.65	21.1	1445	620
7.53	6.19	19.6	1516	495
9.88	1.53	16.9	1206	398
9.38	0.25	16.9	1089	340
9.58	0.22	17.8	1114	401
4.95	5.63	22.5	1204	353
9.91	4.62	17.5	1401	487
9.80	1.33	17.1	1164	315
8.14	0.63	18.9	1187	427
9.66	2.35	18.4	1228	492
9.03	5.47	18.1	1494	526
9.02	2.17	18.6	1281	386
9.97	2.81	17.5	1272	473
9.98	2.80	17.7	1249	434
6.70	4.92	20.8	1354	521
7.44	0.33	19.7	1047	320
6.09	4.18	22.3	1199	382
9.03	2.15	19.2	1257	225
8.29	2.37	19.6	1259	400
8.92	0.63	17.7	1125	209
9.62	4.53	17.8	1460	512
9.26	1.50	18.4	1199	329
5.72	5.10	22.5	1255	353
6.67	4.36	20.7	1279	305
5.51	7.86	21.8	1452	619
9.06	1.43	18.1	1215	407
6.02	1.01	21.7	970	295
8.04	4.27	20.0	1423	352
9.91	1.99	17.7	1259	292
9.21	0.37	17.5	1157	239
7.63	0.34	18.9	1109	268
9.77	0.44	16.5	1087	243
7.64	1.25	20.1	1195	334
8.42	7.35	18.7	1659	506
9.35	4.38	18.5	1437	365
3.36	8.33	24.1	1349	597
8.43	3.96	18.7	1452	316
8.31	0.63	18.6	1158	184
6.14	0.12	20.1	936	155
7.34	2.72	20.6	1238	259
8.50	0.62	18.2	1125	299
4.00	7.45	23.0	1295	575
8.06	1.47	19.7	1229	408
8.53	2.57	19.3	1296	489
8.10	0.95	19.1	1156	261
8.24	2.86	19.9	1257	417
7.08	0.05	19.7	1044	345
9.14	0.62	17.5	1192	237
9.85	1.00	16.8	1148	373
5.56	6.82	21.1	1366	357
9.73	0.12	17.0	1044	401
9.96	3.09	18.1	1297	294
8.53	4.04	19.3	1429	296
9.40	1.90	18.3	1235	336
9.71	9.72	18.1	1781	529
8.80	3.25	18.8	1338	456
7.50	5.74	19.7	1532	456
8.39	1.20	18.6	1215	252
9.80	5.12	18.1	1476	406
7.26	4.79	20.0	1405	467
7.69	6.60	19.8	1551	375
9.28	7.29	17.7	1614	362
5.23	9.11	22.1	1509	662
8.96	0.16	17.0	1155	324
7.49	2.82	20.7	1343	469`;
export const EXAMPLE_BACKGROUND = `lat	lon	temp	precip	elev
7.10	5.68	20.8	1451	433
3.96	4.20	24.1	1001	439
1.67	1.50	26.3	905	230
7.21	5.84	20.2	1456	458
0.12	0.28	27.4	861	359
6.74	0.08	19.9	1031	215
5.72	3.41	22.6	1169	511
9.18	2.35	19.2	1281	260
9.43	3.70	18.4	1368	484
0.70	9.09	26.9	1493	612
9.06	7.94	17.7	1719	433
0.24	6.89	27.5	1331	373
3.56	8.65	24.1	1436	392
8.61	1.70	19.1	1249	305
3.68	6.91	24.0	1238	385
5.52	1.64	22.4	945	210
6.32	4.57	21.2	1318	374
2.68	8.17	24.9	1361	506
4.98	9.69	23.2	1494	553
1.21	9.75	27.2	1549	414
1.34	5.66	27.3	1228	372
5.91	2.57	22.1	1077	220
7.27	2.33	20.8	1211	393
3.55	5.04	24.9	1127	463
4.18	9.95	24.5	1409	568
3.96	2.54	24.6	890	265
5.48	8.29	21.9	1500	438
9.32	10.00	18.6	1859	569
1.97	0.71	26.0	821	407
7.55	5.80	20.3	1528	436
3.63	2.21	24.9	867	327
4.75	6.99	22.3	1284	614
2.97	4.61	25.4	1079	310
5.83	4.08	21.9	1209	411
7.66	2.43	20.6	1290	296
0.30	8.14	27.8	1441	449
0.96	7.90	26.3	1405	567
9.51	0.27	16.6	1111	157
5.57	8.77	22.2	1521	531
4.01	6.52	23.4	1223	376
0.02	1.42	28.3	900	485
7.25	0.97	19.5	1161	281
2.68	5.42	25.5	1117	501
1.55	9.68	27.4	1532	546
4.45	1.19	23.4	849	406
5.79	7.64	21.4	1439	451
5.58	9.69	22.4	1591	425
4.75	4.66	23.0	1162	507
3.28	9.21	24.6	1391	632
9.53	3.34	18.1	1360	401
0.38	9.88	28.4	1588	489
8.03	3.24	20.3	1332	244
6.41	4.92	21.4	1298	387
2.88	6.25	25.2	1188	375
5.54	9.27	22.8	1616	442
6.54	9.99	22.2	1779	699
2.82	1.64	25.1	845	478
2.26	3.47	26.3	1022	449
4.62	3.53	24.0	1023	381
4.47	9.71	24.0	1445	644
2.79	7.33	24.8	1303	520
4.00	3.11	24.9	989	258
1.45	2.98	28.0	1039	288
6.35	9.40	22.5	1631	471
9.60	4.94	17.5	1493	443
4.83	4.46	23.0	1078	525
0.73	3.85	27.7	1133	505
1.94	4.04	26.7	1072	333
7.48	0.10	19.3	1058	394
9.12	4.23	19.1	1423	401
1.15	0.89	26.6	869	435
9.41	3.57	18.8	1405	508
9.48	8.48	17.1	1756	423
1.26	7.41	26.3	1341	453
6.25	3.40	22.2	1152	248
2.38	6.80	25.0	1206	385
1.07	1.56	27.1	937	432
7.57	3.09	20.0	1305	273
7.51	7.54	19.2	1637	352
3.02	8.80	25.1	1364	554
6.59	9.44	21.4	1662	596
2.05	5.13	26.7	1188	506
1.60	3.20	27.1	1042	252
2.18	9.85	26.6	1497	453
2.62	4.26	25.9	1046	526
4.77	6.12	22.4	1240	586
7.39	4.48	20.7	1415	445
5.18	7.09	22.3	1261	425
0.99	7.02	27.4	1351	342
5.10	4.08	23.2	1139	436
3.63	1.45	24.5	850	303
8.09	1.61	20.2	1239	423
3.60	0.24	23.3	710	316
5.61	7.65	21.7	1422	624
7.11	4.53	21.2	1345	526
4.45	4.17	23.8	1080	273
5.96	4.08	22.3	1201	404
9.42	4.18	18.4	1428	520
8.20	4.13	19.6	1445	316
9.23	9.23	18.2	1809	590
5.95	5.73	21.9	1327	533
3.81	3.81	25.3	998	417
7.91	5.04	19.8	1441	336
9.47	5.45	17.6	1468	512
6.55	7.59	19.6	1525	429
1.08	5.75	26.9	1271	466
4.70	0.99	21.9	841	440
7.87	5.98	19.1	1522	536
6.74	4.92	20.5	1364	337
6.44	2.79	21.4	1112	424
0.30	5.12	28.3	1212	282
7.31	9.29	20.0	1696	412
2.26	6.24	25.7	1209	565
0.62	4.61	28.4	1186	353
1.28	9.96	27.5	1532	447
8.27	5.23	19.4	1527	388
5.05	7.07	22.1	1266	483
6.12	9.22	21.6	1609	416
2.22	2.39	26.5	954	215
5.28	8.12	21.6	1414	649
7.85	0.11	18.4	1118	367
7.18	0.28	19.1	1073	207
3.76	2.84	24.2	889	322
1.33	2.23	27.1	972	364
3.26	8.99	24.4	1391	377
4.31	5.14	23.8	1133	561
3.58	6.57	24.0	1225	525
3.15	1.19	24.6	762	465
4.22	7.76	23.4	1350	463
2.81	0.29	23.9	747	331
9.50	9.87	18.0	1825	627
2.40	9.36	25.7	1364	414
2.13	8.48	25.6	1390	526
7.41	3.36	20.5	1311	240
1.41	3.83	27.4	1123	441
4.42	3.03	23.6	962	468
0.69	2.78	28.0	1061	446
7.41	0.37	19.1	1089	206
1.70	0.84	26.4	862	309
4.80	3.30	23.7	1032	445
2.70	8.76	25.0	1385	467
8.46	8.12	18.8	1748	556
1.61	8.85	26.2	1457	618
2.78	2.35	26.0	953	256
9.27	1.66	18.1	1233	468
7.44	8.88	19.8	1740	490
8.99	7.06	17.8	1650	593
4.64	3.27	24.3	988	460
3.78	9.92	25.0	1465	473
7.61	9.33	20.6	1763	584
3.40	2.42	25.6	929	506
5.95	7.45	20.9	1436	364
1.54	7.13	26.1	1293	369
4.18	9.24	23.9	1413	472
8.31	3.12	20.6	1332	450
0.96	8.18	27.0	1430	437
6.00	4.61	22.1	1286	322
0.27	5.11	28.0	1245	537
8.53	1.86	19.5	1255	384
2.09	0.25	25.1	793	295
5.58	9.61	22.8	1565	676
5.82	2.38	21.7	1058	494
9.98	3.52	18.0	1385	490
7.22	7.27	19.9	1579	554
1.20	2.00	27.5	943	380
1.11	4.57	27.3	1127	500
2.63	7.75	24.7	1327	467
6.63	1.98	21.1	1138	336
0.06	0.67	27.6	859	206
4.94	7.61	22.5	1382	412
9.71	3.02	18.1	1284	271
9.94	5.49	17.2	1478	324
2.57	2.10	25.9	923	342
6.12	2.84	22.4	1127	261
0.27	2.31	28.5	1027	505
3.28	3.96	25.4	1035	311
0.97	2.52	28.0	1059	220
5.84	2.15	21.9	998	208
6.22	9.53	21.6	1652	427
9.25	5.34	17.7	1542	564
2.78	4.24	25.7	1054	358
6.53	9.95	21.7	1741	540
5.35	0.79	21.8	868	178
7.77	6.59	19.5	1574	542
0.89	7.07	26.5	1332	502
3.82	9.97	24.8	1423	668
8.58	0.71	18.3	1183	386
5.70	5.25	22.2	1270	556
4.60	4.09	24.0	1037	256
2.10	6.84	25.6	1272	468
6.01	9.23	21.3	1614	421
2.45	4.65	25.7	1132	361
9.43	1.85	18.9	1197	321
4.97	2.19	23.3	955	226
9.67	8.59	17.6	1735	499
8.43	9.91	19.6	1900	640
3.19	5.60	24.6	1157	345
4.29	2.88	24.6	946	448
2.57	0.17	24.6	744	345
9.90	8.99	17.6	1740	512
4.11	9.95	24.8	1450	693
1.88	8.86	26.2	1464	441
4.98	5.89	22.3	1178	351
4.13	5.36	23.7	1130	335
4.14	0.62	22.8	784	245
6.16	3.71	21.8	1151	360
1.75	7.34	25.8	1268	536
1.59	5.69	26.0	1229	467
9.29	4.66	18.7	1468	435
0.93	1.61	27.7	942	315
1.90	3.26	27.1	979	255
2.67	3.85	26.1	975	253
1.08	6.13	26.6	1253	454
8.59	8.54	18.9	1756	656
2.07	5.20	26.9	1135	422
7.31	2.90	20.3	1304	339
0.14	1.96	28.2	957	472
1.96	9.70	27.5	1531	531
4.80	5.88	22.7	1236	482
3.85	2.24	24.5	871	410
0.01	0.97	28.2	898	202
9.35	8.60	18.3	1778	472
3.76	3.58	24.7	1026	328
6.32	3.36	21.8	1214	377
1.76	8.00	25.5	1441	532
5.39	5.13	22.9	1232	448
8.00	1.06	19.2	1184	311
9.05	0.98	18.1	1184	222
5.58	7.06	21.1	1377	394
7.12	1.86	21.0	1161	391
6.61	9.17	21.1	1615	515
5.36	5.81	22.3	1282	406
8.17	8.62	18.8	1750	613
9.90	8.36	16.3	1696	532
5.19	1.69	23.0	927	338
2.63	6.31	24.6	1200	360
0.09	7.15	28.2	1386	415
3.39	3.73	25.2	977	318
2.26	6.33	25.8	1192	478
8.27	7.68	18.6	1716	363
8.79	3.31	19.4	1421	235
3.71	7.08	23.5	1244	532
3.49	6.47	23.8	1247	339
7.62	4.32	20.6	1440	494
2.24	7.41	25.0	1322	488
5.41	9.47	23.1	1538	656
4.78	5.11	23.0	1168	472
1.40	2.00	26.7	1007	452
9.93	0.53	17.2	1103	266
7.96	0.75	18.7	1159	466
7.58	6.23	20.1	1564	574
7.46	0.15	18.6	1020	436
0.89	2.68	28.3	999	330
4.24	6.14	22.9	1187	500
2.42	5.53	25.5	1194	389
8.17	4.95	19.2	1503	399
8.90	2.09	18.4	1222	499
7.79	8.03	19.3	1698	563
9.81	0.72	16.9	1125	440
8.07	3.50	20.4	1360	508
4.08	4.64	24.0	1081	501
5.67	7.84	22.3	1435	468
9.35	8.80	18.3	1716	502
2.74	1.41	25.6	840	341
6.25	0.67	20.7	963	313
6.12	0.49	21.2	955	316
1.63	8.02	26.1	1423	497
9.70	6.00	17.8	1524	486
6.15	8.69	21.2	1577	523
5.53	6.69	21.8	1381	529
1.59	4.67	26.4	1176	547
9.61	4.81	17.9	1441	445
2.59	9.24	25.3	1446	536
5.79	2.30	23.1	1075	259
7.64	9.34	20.2	1769	392
0.13	9.09	28.2	1513	612
2.11	0.13	24.5	802	210
0.64	9.50	27.8	1521	581
2.75	7.44	24.7	1327	484
7.23	2.77	20.9	1297	337
7.93	4.00	20.6	1425	334
3.77	4.56	24.7	1057	469
0.37	2.66	28.1	1023	373
1.43	2.16	27.5	974	442
1.68	6.98	26.1	1319	423
2.20	0.64	24.8	813	178
8.27	9.69	19.4	1821	620
2.13	3.70	26.2	1070	282
7.46	4.95	19.8	1410	552
9.88	9.71	17.9	1795	408
4.33	8.95	23.7	1445	603
7.77	2.86	20.5	1318	410
2.21	5.96	25.4	1254	537
2.08	9.99	26.9	1519	495
9.52	4.24	18.7	1380	471
3.75	8.34	24.1	1382	390
9.67	7.80	17.0	1695	404
8.77	7.89	17.8	1712	638
0.33	4.66	28.3	1154	346
8.55	1.33	18.8	1244	476
3.00	9.24	25.5	1402	621
9.10	2.73	18.8	1338	439
1.53	2.43	27.5	944	344
3.68	1.83	24.6	838	440
0.48	5.84	27.9	1248	433
9.77	5.42	17.5	1534	455
3.47	9.36	24.7	1423	432
3.64	3.58	25.3	989	357
3.54	7.45	23.6	1250	548
6.58	0.52	20.4	989	261
5.70	7.44	21.7	1372	588
5.70	9.20	22.4	1576	619
0.34	0.89	27.6	890	371
5.30	9.29	22.4	1534	521
4.37	8.60	23.0	1439	432
8.04	6.05	19.5	1570	471
0.06	8.40	28.2	1411	453
5.74	5.42	22.0	1296	494
2.14	10.00	26.5	1508	664
2.80	3.77	25.7	967	450`;
