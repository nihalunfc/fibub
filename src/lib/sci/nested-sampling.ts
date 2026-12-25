// Nested sampling (Skilling 2004, 2006) in plain TypeScript (no DOM): static run with a fixed number of live points,
// priors given as transforms of the unit cube, new points drawn inside the likelihood contour by one of
//   'ellipsoid' : one bounding ellipsoid of the live points (enlarged), as in the first MultiNest/dynesty bounds,
//   'multi'     : several ellipsoids found by recursive 2-means splitting (MultiNest, Feroz et al. 2009), for multimodal problems,
//   'slice'     : random-direction slice sampling started from a live point (Neal 2003; dynesty's "rslice").
// Gives ln Z with its error, the information H, posterior weights and equal-weight resampled posterior samples.
import { rng } from './optimisation-solver.ts';
import { normInv, logGamma } from './stats.ts';
import { makeModel, type Prior, type Problem } from './mcmc-fitter.ts';

export type Method = 'ellipsoid' | 'multi' | 'slice';
export type NSOptions = {
  ndim: number;
  /** Map a point of the unit cube to parameter values. */
  prior: (u: ArrayLike<number>, out: Float64Array) => void;
  /** Natural log of the likelihood (use -Infinity where it is zero). */
  loglike: (theta: Float64Array) => number;
  nlive: number; method: Method; seed: number;
  /** Stop when the evidence still to come is below exp(dlogz) times the evidence so far. */
  dlogz?: number; maxIter?: number; maxCalls?: number;
  /** Volume enlargement of every bounding ellipsoid (1.25 as dynesty). */
  enlarge?: number;
  /** Slice steps per new point (default 3 ndim + 2). */
  nslice?: number;
};
export type NSResult = {
  ndim: number; nlive: number; method: Method; niter: number; ncall: number;
  logz: number; logzerr: number; h: number;
  /** One row per dead point, then the live points in order of likelihood. */
  theta: Float64Array; logl: Float64Array; logvol: Float64Array;
  /** ln of (likelihood × prior-volume shell), not normalised. */
  logwt: Float64Array;
  /** Normalised posterior weights, sum = 1. */
  weight: Float64Array;
  ess: number; efficiency: number; stopped: boolean; message: string;
};

const LN2 = Math.LN2;
const lse2 = (a: number, b: number) => (a === -Infinity ? b : b === -Infinity ? a : Math.max(a, b) + Math.log1p(Math.exp(-Math.abs(a - b))));

// ---------- priors ----------
/** Transform of the unit cube for a list of the mcmc-fitter priors (uniform, normal, log-uniform). */
export function priorTransform(priors: Prior[]): (u: ArrayLike<number>, out: Float64Array) => void {
  return (u, out) => {
    for (let k = 0; k < priors.length; k++) {
      const p = priors[k], x = Math.min(Math.max(u[k], 1e-15), 1 - 1e-15);
      out[k] = p.kind === 'uniform' ? p.a + (p.b - p.a) * u[k] : p.kind === 'normal' ? p.a + p.b * normInv(x) : p.a * Math.pow(p.b / p.a, u[k]);
    }
  };
}
/** Nested-sampling set-up for an mcmc-fitter problem (same formula, data, priors and scatter term). */
export function problemToNested(p: Problem): { names: string[]; ndim: number; prior: NSOptions['prior']; loglike: NSOptions['loglike'] } {
  const m = makeModel(p), priors = [...p.priors, ...(m.ndim > p.priors.length ? [p.lnfPrior] : [])];
  return { names: m.names, ndim: m.ndim, prior: priorTransform(priors), loglike: (t) => { const l = m.lnlike(t); return Number.isFinite(l) ? l : -Infinity; } };
}

// ---------- test likelihoods ----------
/** The eggbox (Feroz et al. 2009): 2D, theta in [0, 10 pi]^2, 18 equal peaks. */
export const eggboxLogL = (t: ArrayLike<number>) => (2 + Math.cos(t[0] / 2) * Math.cos(t[1] / 2)) ** 5;
export const EGGBOX_PEAKS: [number, number][] = (() => { const o: [number, number][] = []; for (const a of [0, 4, 8]) for (const b of [0, 4, 8]) o.push([a * Math.PI, b * Math.PI]); for (const a of [2, 6, 10]) for (const b of [2, 6, 10]) o.push([a * Math.PI, b * Math.PI]); return o; })();
/** Spherical Gaussian of width s centred at 0.5 in the unit cube; ln Z = ln of the product of the 1D integrals over [0, 1]. */
export const gaussLogL = (d: number, s: number) => (t: ArrayLike<number>) => { let q = 0; for (let k = 0; k < d; k++) q += ((t[k] - 0.5) / s) ** 2; return -0.5 * q - d * Math.log(s * Math.sqrt(2 * Math.PI)); };

export type TestProblem = { id: string; label: string; names: string[]; ndim: number; prior: NSOptions['prior']; loglike: NSOptions['loglike']; refLogz: number; note: string };
/** Built-in problems whose evidence is known (grid integration and the closed form for a truncated Gaussian, checked in tests/research2). */
export const TESTS: Record<string, TestProblem> = {
  eggbox: { id: 'eggbox', label: 'Eggbox, 18 equal peaks', names: ['θ1', 'θ2'], ndim: 2, prior: (u, o) => { o[0] = u[0] * 10 * Math.PI; o[1] = u[1] * 10 * Math.PI; }, loglike: eggboxLogL, refLogz: 235.85594033,
    note: 'Likelihood exp((2 + cos(θ1/2) cos(θ2/2))^5) with a uniform prior on [0, 10π] in both. The evidence, from a fine grid, is ln Z = 235.856. All 18 peaks should hold posterior mass.' },
  gauss5: { id: 'gauss5', label: 'Gaussian in 5 dimensions', names: ['x1', 'x2', 'x3', 'x4', 'x5'], ndim: 5, prior: (u, o) => { for (let k = 0; k < 5; k++) o[k] = u[k]; }, loglike: (t) => { let q = 0; for (let k = 0; k < 5; k++) q += ((t[k] - 0.3) / 0.15) ** 2; return -0.5 * q - 5 * Math.log(0.15 * Math.sqrt(2 * Math.PI)); }, refLogz: -0.115072,
    note: 'A round Gaussian of width 0.15 centred at 0.3 in each of five parameters, uniform prior on [0, 1]. Part of the Gaussian is cut off by the prior, so ln Z = 5 ln(Φ(4.67) − Φ(−2)) = −0.1151.' },
};

// ---------- linear algebra for ellipsoids ----------
function cholesky(A: Float64Array, d: number): Float64Array | null {
  const L = new Float64Array(d * d);
  for (let i = 0; i < d; i++) for (let j = 0; j <= i; j++) {
    let s = A[i * d + j]; for (let k = 0; k < j; k++) s -= L[i * d + k] * L[j * d + k];
    if (i === j) { if (!(s > 0)) return null; L[i * d + i] = Math.sqrt(s); } else L[i * d + j] = s / L[j * d + j];
  }
  return L;
}
function invLower(L: Float64Array, d: number): Float64Array {
  const X = new Float64Array(d * d);
  for (let c = 0; c < d; c++) for (let i = c; i < d; i++) { let s = i === c ? 1 : 0; for (let k = c; k < i; k++) s -= L[i * d + k] * X[k * d + c]; X[i * d + c] = s / L[i * d + i]; }
  return X;
}
const logUnitBall = (d: number) => (d / 2) * Math.log(Math.PI) - logGamma(d / 2 + 1);

export type Ellipsoid = { c: Float64Array; L: Float64Array; Li: Float64Array; logvol: number; n: number };

/** Mean and covariance Cholesky factor of the rows `idx` of the flat point array. */
function meanCovChol(pts: Float64Array, idx: ArrayLike<number>, d: number): { c: Float64Array; L: Float64Array } | null {
  const n = idx.length, c = new Float64Array(d);
  for (let i = 0; i < n; i++) for (let k = 0; k < d; k++) c[k] += pts[idx[i] * d + k] / n;
  const C = new Float64Array(d * d);
  for (let i = 0; i < n; i++) for (let a = 0; a < d; a++) { const da = pts[idx[i] * d + a] - c[a]; for (let b = 0; b <= a; b++) C[a * d + b] += da * (pts[idx[i] * d + b] - c[b]) / Math.max(1, n - 1); }
  for (let a = 0; a < d; a++) for (let b = 0; b < a; b++) C[b * d + a] = C[a * d + b];
  let tr = 0; for (let a = 0; a < d; a++) tr += C[a * d + a]; tr = tr / d || 1e-12;
  for (let tryN = 0, eps = 1e-12; tryN < 8; tryN++, eps *= 100) {
    const A = C.slice(); for (let a = 0; a < d; a++) A[a * d + a] += eps * tr;
    const L = cholesky(A, d); if (L) return { c, L };
  }
  return null;
}

/** Smallest ellipsoid of the covariance's shape that holds every point of `idx`, enlarged in volume by `enlarge`, and at least `minLogVol` big. */
export function makeEllipsoid(pts: Float64Array, idx: ArrayLike<number>, d: number, enlarge: number, minLogVol = -Infinity): Ellipsoid | null {
  const mc = meanCovChol(pts, idx, d); if (!mc) return null;
  const Li0 = invLower(mc.L, d); let k2 = 0; const z = new Float64Array(d);
  for (let i = 0; i < idx.length; i++) {
    for (let a = 0; a < d; a++) { let s = 0; for (let b = 0; b <= a; b++) s += Li0[a * d + b] * (pts[idx[i] * d + b] - mc.c[b]); z[a] = s; }
    let q = 0; for (let a = 0; a < d; a++) q += z[a] * z[a]; if (q > k2) k2 = q;
  }
  let scale = Math.sqrt(Math.max(k2, 1e-300)) * Math.pow(enlarge, 1 / d);
  const lv = (s: number) => { let t = logUnitBall(d); for (let a = 0; a < d; a++) t += Math.log(mc.L[a * d + a] * s); return t; };
  if (lv(scale) < minLogVol) scale *= Math.exp((minLogVol - lv(scale)) / d);
  const L = mc.L.map((v) => v * scale), Li = Li0.map((v) => v / scale);
  return { c: mc.c, L, Li, logvol: lv(scale), n: idx.length };
}
const inside = (e: Ellipsoid, x: ArrayLike<number>, d: number) => {
  let q = 0;
  for (let a = 0; a < d; a++) { let s = 0; for (let b = 0; b <= a; b++) s += e.Li[a * d + b] * (x[b] - e.c[b]); q += s * s; }
  return q <= 1;
};

/** Several ellipsoids: split recursively with 2-means when two ellipsoids are clearly smaller than one (MultiNest). */
export function multiEllipsoids(pts: Float64Array, n: number, d: number, enlarge: number, logX: number, nlive: number, volDec = 0.5, maxEll = 24): Ellipsoid[] {
  const minPts = 2 * (d + 1), out: Ellipsoid[] = [];
  const minLv = (m: number) => logX + Math.log(m / nlive);
  const build = (idx: number[], e: Ellipsoid, depth: number) => {
    if (idx.length < 2 * minPts || depth > 8 || out.length + 1 >= maxEll) { out.push(e); return; }
    // 2-means in the whitened frame of the parent ellipsoid
    const w = new Float64Array(idx.length * d);
    idx.forEach((p, i) => { for (let a = 0; a < d; a++) { let s = 0; for (let b = 0; b <= a; b++) s += e.Li[a * d + b] * (pts[p * d + b] - e.c[b]); w[i * d + a] = s; } });
    const dist2 = (i: number, c: Float64Array) => { let q = 0; for (let a = 0; a < d; a++) q += (w[i * d + a] - c[a]) ** 2; return q; };
    let far = 0, fq = -1; const zero = new Float64Array(d);
    for (let i = 0; i < idx.length; i++) { const q = dist2(i, zero); if (q > fq) { fq = q; far = i; } }
    const c1 = Float64Array.from(w.subarray(far * d, far * d + d)); let far2 = 0; fq = -1;
    for (let i = 0; i < idx.length; i++) { const q = dist2(i, c1); if (q > fq) { fq = q; far2 = i; } }
    let cA = c1, cB = Float64Array.from(w.subarray(far2 * d, far2 * d + d)), lab = new Uint8Array(idx.length);
    for (let it = 0; it < 12; it++) {
      let changed = false; const sa = new Float64Array(d), sb = new Float64Array(d); let na = 0, nb = 0;
      for (let i = 0; i < idx.length; i++) {
        const l = dist2(i, cB) < dist2(i, cA) ? 1 : 0; if (l !== lab[i]) { lab[i] = l; changed = true; }
        const s = l ? sb : sa; for (let a = 0; a < d; a++) s[a] += w[i * d + a]; if (l) nb++; else na++;
      }
      if (!na || !nb) break;
      cA = sa.map((v) => v / na); cB = sb.map((v) => v / nb);
      if (!changed && it > 0) break;
    }
    const A: number[] = [], B: number[] = []; idx.forEach((p, i) => (lab[i] ? B : A).push(p));
    if (A.length < minPts || B.length < minPts) { out.push(e); return; }
    const ea = makeEllipsoid(pts, A, d, enlarge, minLv(A.length)), eb = makeEllipsoid(pts, B, d, enlarge, minLv(B.length));
    if (!ea || !eb || lse2(ea.logvol, eb.logvol) >= e.logvol + Math.log(volDec)) { out.push(e); return; }
    build(A, ea, depth + 1); build(B, eb, depth + 1);
  };
  const all = Array.from({ length: n }, (_, i) => i), e0 = makeEllipsoid(pts, all, d, enlarge, minLv(n));
  if (!e0) return [];
  build(all, e0, 0);
  return out;
}

// ---------- the sampler ----------
export type Nested = {
  /** Run for about `ms` milliseconds; true when finished. */
  step: (ms: number) => boolean;
  progress: () => { iter: number; ncall: number; logz: number; dlogz: number; logvol: number; lmax: number; nell: number };
  stop: () => void;
  result: () => NSResult;
};

export function createNested(o: NSOptions): Nested {
  const d = o.ndim, N = Math.round(o.nlive), R = rng(o.seed), enlarge = o.enlarge ?? 1.25, dlz = o.dlogz ?? 0.05;
  const maxIter = o.maxIter ?? 5e6, maxCalls = o.maxCalls ?? 3e8, nslice = o.nslice ?? 3 * d + 2;
  if (N < 2 * d + 2 || N < 10) throw new Error(`Use at least ${Math.max(10, 2 * d + 2)} live points for ${d} parameters.`);
  const u = new Float64Array(N * d), th = new Float64Array(N * d), ll = new Float64Array(N);
  const tmp = new Float64Array(d), ut = new Float64Array(d);
  let ncall = 0, msg = '';
  const evalAt = (x: ArrayLike<number>) => { o.prior(x, tmp); ncall++; const l = o.loglike(tmp); return Number.isNaN(l) ? -Infinity : l; };
  for (let i = 0; i < N; i++) {
    for (let tries = 0; ; tries++) {
      for (let k = 0; k < d; k++) u[i * d + k] = R.u();
      const l = evalAt(u.subarray(i * d, i * d + d));
      if (l > -Infinity) { ll[i] = l; th.set(tmp, i * d); break; }
      if (tries > 1e5) throw new Error('The likelihood is zero (or not a number) almost everywhere in the prior range. Check the model and the priors.');
    }
  }
  const dead = { th: [] as number[], ll: [] as number[], lv: [] as number[], lw: [] as number[] };
  let iter = 0, logz = -Infinity, h = 0, logvol = 0, prevL = -Infinity, stopped = false, done = false, ellips: Ellipsoid[] = [], lastBuild = -1e9, lc: Float64Array | null = null, finalR: NSResult | null = null;
  const every = Math.max(1, Math.round(0.2 * N)), logdv = Math.log1p(-Math.exp(-1 / N));
  const lmaxLive = () => { let m = -Infinity; for (let i = 0; i < N; i++) if (ll[i] > m) m = ll[i]; return m; };

  const rebuild = (worst: number) => {
    if (o.method === 'slice') {
      const idx = Array.from({ length: N }, (_, i) => i), mc = meanCovChol(u, idx, d); lc = mc ? mc.L : null; return;
    }
    // bound the live points that are still inside the contour (all but the one about to be replaced)
    const keep: number[] = []; for (let i = 0; i < N; i++) if (i !== worst) keep.push(i);
    const pts = new Float64Array(keep.length * d); keep.forEach((p, i) => pts.set(u.subarray(p * d, p * d + d), i * d));
    ellips = o.method === 'multi' ? multiEllipsoids(pts, keep.length, d, enlarge, logvol, N) : (() => { const e = makeEllipsoid(pts, keep.map((_, i) => i), d, enlarge, logvol + Math.log((N - 1) / N)); return e ? [e] : []; })();
  };

  const gauss = new Float64Array(d);
  const drawNew = (worst: number, lmin: number): { l: number } | null => {
    const maxTry = 2e5;
    if (o.method === 'slice') {
      // start at a random other live point
      let s = Math.floor(R.u() * (N - 1)); if (s >= worst) s++;
      const x = Float64Array.from(u.subarray(s * d, s * d + d)), y = new Float64Array(d), v = new Float64Array(d);
      let lx = ll[s];
      const ok = (t: number, base: Float64Array) => { for (let k = 0; k < d; k++) { y[k] = base[k] + t * v[k]; if (!(y[k] >= 0 && y[k] <= 1)) return -Infinity; } const l = evalAt(y); return l > lmin ? l : -Infinity; };
      for (let sl = 0; sl < nslice; sl++) {
        let nn = 0; for (let k = 0; k < d; k++) { gauss[k] = R.n(); nn += gauss[k] ** 2; } nn = Math.sqrt(nn) || 1;
        for (let a = 0; a < d; a++) { let sacc = 0; if (lc) { for (let b = 0; b <= a; b++) sacc += lc[a * d + b] * gauss[b] / nn; } else sacc = gauss[a] / nn * 0.1; v[a] = sacc; }
        const r = R.u(); let tl = -r, tr = 1 - r;
        for (let k = 0; k < 60 && ok(tl, x) > -Infinity; k++) tl -= 1;
        for (let k = 0; k < 60 && ok(tr, x) > -Infinity; k++) tr += 1;
        let acc = false;
        for (let k = 0; k < 200; k++) {
          const t = tl + R.u() * (tr - tl), l = ok(t, x);
          if (l > -Infinity) { for (let a = 0; a < d; a++) x[a] += t * v[a]; lx = l; acc = true; break; }
          if (t < 0) tl = t; else tr = t;
        }
        if (!acc) continue;
      }
      u.set(x, worst * d); o.prior(x, tmp); th.set(tmp, worst * d); ll[worst] = lx;
      if (!(lx > lmin)) return null;
      return { l: lx };
    }
    const total = ellips.reduce((s, e) => s + Math.exp(e.logvol), 0), useCube = !ellips.length || total >= 1;
    const wts = ellips.map((e) => Math.exp(e.logvol) / total);
    for (let tries = 0; tries < maxTry; tries++) {
      if (useCube) { for (let k = 0; k < d; k++) ut[k] = R.u(); }
      else {
        let r = R.u(), e = ellips[ellips.length - 1]; for (let i = 0; i < ellips.length; i++) { r -= wts[i]; if (r <= 0) { e = ellips[i]; break; } }
        let nn = 0; for (let k = 0; k < d; k++) { gauss[k] = R.n(); nn += gauss[k] ** 2; }
        const rad = Math.pow(R.u(), 1 / d) / (Math.sqrt(nn) || 1);
        for (let a = 0; a < d; a++) { let s = 0; for (let b = 0; b <= a; b++) s += e.L[a * d + b] * gauss[b] * rad; ut[a] = e.c[a] + s; }
        let inCube = true; for (let k = 0; k < d; k++) if (!(ut[k] >= 0 && ut[k] <= 1)) { inCube = false; break; }
        if (!inCube) continue;
        if (ellips.length > 1) { let q = 0; for (const e2 of ellips) if (inside(e2, ut, d)) q++; if (q > 1 && R.u() * q > 1) continue; }
      }
      const l = evalAt(ut);
      if (l > lmin) { u.set(ut, worst * d); th.set(tmp, worst * d); ll[worst] = l; return { l }; }
      if (ncall > maxCalls) return null;
    }
    return null;
  };

  const push = (t: ArrayLike<number>, l: number, lv: number, lw: number) => { for (let k = 0; k < d; k++) dead.th.push(t[k]); dead.ll.push(l); dead.lv.push(lv); dead.lw.push(lw); };
  const accumulate = (l: number, lvNew: number, lvOld: number) => {
    // trapezoid weight in prior volume, as dynesty
    const lwt = (prevL === -Infinity ? l : lse2(l, prevL) - LN2) + lvOld + Math.log1p(-Math.exp(lvNew - lvOld));
    const zn = lse2(logz, lwt);
    h = Math.exp(lwt - zn) * l + (logz === -Infinity ? 0 : Math.exp(logz - zn) * (h + logz)) - zn;
    logz = zn; prevL = l; return lwt;
  };
  const dlogzEst = () => { const rem = lmaxLive() + logvol; return lse2(logz, rem) - logz; };

  const finish = (): NSResult => {
    if (finalR) return finalR;
    const order = Array.from({ length: N }, (_, i) => i).sort((a, b) => ll[a] - ll[b]);
    let prevV = logvol;
    order.forEach((i, j) => {
      const lvNew = logvol + Math.log(1 - (j + 1) / (N + 1));
      const lw = accumulate(ll[i], lvNew, prevV);
      push(th.subarray(i * d, i * d + d), ll[i], lvNew, lw); prevV = lvNew;
    });
    const n = dead.ll.length, weight = new Float64Array(n), logwt = Float64Array.from(dead.lw);
    let s2 = 0; for (let i = 0; i < n; i++) { weight[i] = Math.exp(logwt[i] - logz); s2 += weight[i] ** 2; }
    const logzerr = Math.sqrt(Math.max(h, 0) / N);
    finalR = { ndim: d, nlive: N, method: o.method, niter: iter, ncall, logz, logzerr, h, theta: Float64Array.from(dead.th), logl: Float64Array.from(dead.ll), logvol: Float64Array.from(dead.lv), logwt, weight, ess: 1 / s2, efficiency: (iter + N) / ncall, stopped, message: msg };
    return finalR;
  };

  const step = (ms: number): boolean => {
    if (done) return true;
    const t0 = performance.now();
    while (!done) {
      if (stopped) { done = true; break; }
      if (iter >= maxIter) { msg = 'Stopped: the iteration limit was reached.'; done = true; break; }
      let worst = 0; for (let i = 1; i < N; i++) if (ll[i] < ll[worst]) worst = i;
      const lmin = ll[worst];
      if (iter - lastBuild >= every || lastBuild < 0) { rebuild(worst); lastBuild = iter; }
      const lvOld = logvol, lvNew = logvol - 1 / N;
      const lw = accumulate(lmin, lvNew, lvOld);
      push(th.subarray(worst * d, worst * d + d), lmin, lvNew, lw);
      logvol = lvNew; iter++;
      if (dlogzEst() < dlz) { done = true; break; }
      const r = drawNew(worst, lmin);
      if (!r) { msg = ncall > maxCalls ? 'Stopped: too many likelihood calls. Use a smaller prior range or fewer parameters.' : 'Stopped: could not find a point with a higher likelihood (a flat top, or the bound lost the peak). Try more live points or another method.'; done = true; break; }
      if (performance.now() - t0 > ms) break;
    }
    return done;
  };
  return {
    step, stop: () => { stopped = true; msg = 'Stopped early; the evidence is a lower limit.'; },
    progress: () => ({ iter, ncall, logz, dlogz: dlogzEst(), logvol, lmax: lmaxLive(), nell: ellips.length }),
    result: finish,
  };
}

/** Run to the end (for scripts and checks). */
export function runNested(o: NSOptions): NSResult { const n = createNested(o); while (!n.step(1e9)); return n.result(); }

// ---------- results ----------
/** Equal-weight samples by systematic resampling of the weighted points (as dynesty.utils.resample_equal). */
export function resampleEqual(r: NSResult, count: number, seed: number): Float64Array[] {
  const R = rng(seed + 101), n = r.weight.length, out: Float64Array[] = [], d = r.ndim, off = R.u();
  let cum = 0, j = 0;
  for (let i = 0; i < n && out.length < count; i++) {
    cum += r.weight[i] * count;
    while (j < count && off + j < cum) { out.push(r.theta.slice(i * d, i * d + d)); j++; }
  }
  while (out.length < count) out.push(r.theta.slice((n - 1) * d, n * d));
  // shuffle so that duplicates are not neighbours
  for (let i = out.length - 1; i > 0; i--) { const k = Math.floor(R.u() * (i + 1)); [out[i], out[k]] = [out[k], out[i]]; }
  return out;
}
/** Weighted mean, standard deviation and the 16, 50 and 84 percent points of parameter k. */
export function weightedSummary(r: NSResult, k: number) {
  const n = r.weight.length, d = r.ndim; let mean = 0;
  for (let i = 0; i < n; i++) mean += r.weight[i] * r.theta[i * d + k];
  let v = 0; for (let i = 0; i < n; i++) v += r.weight[i] * (r.theta[i * d + k] - mean) ** 2;
  const ord = Array.from({ length: n }, (_, i) => i).sort((a, b) => r.theta[a * d + k] - r.theta[b * d + k]);
  const q = (p: number) => { let c = 0; for (const i of ord) { c += r.weight[i]; if (c >= p) return r.theta[i * d + k]; } return r.theta[ord[n - 1] * d + k]; };
  const med = q(0.5), lo = q(0.16), hi = q(0.84);
  return { mean, std: Math.sqrt(v), median: med, lo, hi, minus: med - lo, plus: hi - med };
}

/** Bayes factor of model A over model B from two runs, and the Jeffreys-scale wording (Jeffreys 1961, with Trotta's 2008 reading in ln B). */
export function compareModels(a: NSResult, b: NSResult) {
  const lnB = a.logz - b.logz, err = Math.hypot(a.logzerr, b.logzerr), m = Math.abs(lnB);
  const strength = m < 1 ? 'inconclusive' : m < 2.5 ? 'weak' : m < 5 ? 'moderate' : 'strong';
  const fav = m < 1 ? 'neither model' : lnB > 0 ? 'model A' : 'model B';
  const odds = Math.exp(Math.min(m, 700));
  return { lnB, err, log10B: lnB / Math.LN10, strength, favours: fav, odds, probA: 1 / (1 + Math.exp(-lnB)) };
}
