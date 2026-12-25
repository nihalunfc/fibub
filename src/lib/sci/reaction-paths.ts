// Reaction paths on 2D model surfaces: nudged elastic band (with climbing image), string method, dimer method, saddle refinement,
// Hessian analysis and harmonic transition state theory. Pure TypeScript, no DOM.
import { parse, compile } from './expr.ts';

export type Vec = [number, number];
export type Surface = {
  id: string; name: string; V: (x: number, y: number) => number; grad: (x: number, y: number) => Vec;
  xmin: number; xmax: number; ymin: number; ymax: number; xLabel: string; yLabel: string;
  start: Vec; end: Vec; guess?: Vec; /** a point near the saddle for the dimer */ relaxEnds: boolean; note: string;
};

const numGrad = (V: (x: number, y: number) => number, s = 1) => (x: number, y: number): Vec => { const h = 1e-6 * s; return [(V(x + h, y) - V(x - h, y)) / (2 * h), (V(x, y + h) - V(x, y - h)) / (2 * h)]; };

// Muller and Brown (1979), Theor. Chim. Acta 53, 75. Parameters as listed in the literature (checked against arXiv 1804.10171).
const MB = { A: [-200, -100, -170, 15], a: [-1, -1, -6.5, 0.7], b: [0, 0, 11, 0.6], c: [-10, -10, -6.5, 0.7], x0: [1, 0, -0.5, -1], y0: [0, 0.5, 1.5, 1] };
export function mullerBrown(): Surface {
  const V = (x: number, y: number) => { let s = 0; for (let i = 0; i < 4; i++) { const dx = x - MB.x0[i], dy = y - MB.y0[i]; s += MB.A[i] * Math.exp(MB.a[i] * dx * dx + MB.b[i] * dx * dy + MB.c[i] * dy * dy); } return s; };
  const grad = (x: number, y: number): Vec => { let gx = 0, gy = 0; for (let i = 0; i < 4; i++) { const dx = x - MB.x0[i], dy = y - MB.y0[i], e = MB.A[i] * Math.exp(MB.a[i] * dx * dx + MB.b[i] * dx * dy + MB.c[i] * dy * dy); gx += e * (2 * MB.a[i] * dx + MB.b[i] * dy); gy += e * (MB.b[i] * dx + 2 * MB.c[i] * dy); } return [gx, gy]; };
  return { id: 'mb', name: 'Muller-Brown', V, grad, xmin: -1.5, xmax: 1.2, ymin: -0.4, ymax: 2.0, xLabel: 'x', yLabel: 'y', start: [-0.558, 1.442], end: [0.623, 0.028], guess: [-0.8, 0.65], relaxEnds: true, note: 'Three minima and two saddles, a standard test surface for path methods (Muller and Brown 1979). The deepest minimum is upper left; the path to the lower right passes a shallow middle minimum.' };
}
/** Wolfe-Quapp surface V = x^4 + y^4 - 2x^2 - 4y^2 + xy + 0.3x + 0.1y (Wolfe and Quapp 1990s test surface: two deep minima and a valley-ridge region). */
export function wolfeQuapp(): Surface {
  const V = (x: number, y: number) => x ** 4 + y ** 4 - 2 * x * x - 4 * y * y + x * y + 0.3 * x + 0.1 * y;
  const grad = (x: number, y: number): Vec => [4 * x ** 3 - 4 * x + y + 0.3, 4 * y ** 3 - 8 * y + x + 0.1];
  return { id: 'wq', name: 'Wolfe-Quapp', V, grad, xmin: -2, xmax: 2, ymin: -2.2, ymax: 2.2, xLabel: 'x', yLabel: 'y', start: [-1.174, 1.477], end: [1.124, -1.485], guess: [0.1, 0.0], relaxEnds: true, note: 'A quartic surface with four minima; the path between the two deepest ones passes close to a valley-ridge inflection.' };
}
/** Collinear A-B-C model (London-Eyring-Polanyi-Sato form) in the two distances r_AB and r_BC with H-H-H-like Morse parameters. */
export function leps(): Surface {
  const a = 0.05, b = 0.05, c = 0.05, Dab = 4.746, Dbc = 4.746, Dac = 3.445, r0 = 0.742, al = 1.942;
  const Q = (D: number, r: number) => (D / 2) * (1.5 * Math.exp(-2 * al * (r - r0)) - Math.exp(-al * (r - r0)));
  const J = (D: number, r: number) => (D / 4) * (Math.exp(-2 * al * (r - r0)) - 6 * Math.exp(-al * (r - r0)));
  const V = (rab: number, rbc: number) => {
    const rac = rab + rbc, ja = J(Dab, rab), jb = J(Dbc, rbc), jc = J(Dac, rac);
    const S = (ja / (1 + a)) ** 2 + (jb / (1 + b)) ** 2 + (jc / (1 + c)) ** 2 - (ja * jb) / ((1 + a) * (1 + b)) - (jb * jc) / ((1 + b) * (1 + c)) - (ja * jc) / ((1 + a) * (1 + c));
    return Q(Dab, rab) / (1 + a) + Q(Dbc, rbc) / (1 + b) + Q(Dac, rac) / (1 + c) - Math.sqrt(Math.max(S, 0));
  };
  return { id: 'leps', name: 'LEPS A + BC', V, grad: numGrad(V), xmin: 0.5, xmax: 3.4, ymin: 0.5, ymax: 3.4, xLabel: 'r_AB', yLabel: 'r_BC', start: [0.742, 3.2], end: [3.2, 0.742], guess: [0.95, 0.95], relaxEnds: false, note: 'A + BC to AB + C along a straight line, with Morse-type pair energies mixed by the LEPS rule (Sato parameter 0.05 for all three pairs; H-H-like Morse constants; a model surface, not a fitted H3 surface). The ends sit far out where the surface is flat.' };
}
export function typedSurface(src: string, xmin: number, xmax: number, ymin: number, ymax: number, start: Vec, end: Vec): Surface {
  const f = compile(parse(src), ['x', 'y']);
  const V = (x: number, y: number) => f([x, y]);
  if (!Number.isFinite(V(0.123, 0.456))) throw new Error('The formula gives no number at (0.123, 0.456). Use x and y as the variables.');
  return { id: 'typed', name: 'typed V(x, y)', V, grad: numGrad(V), xmin, xmax, ymin, ymax, xLabel: 'x', yLabel: 'y', start, end, relaxEnds: true, note: 'Your own formula; forces are central differences.' };
}
export const SURFACES: Record<string, () => Surface> = { mb: mullerBrown, wq: wolfeQuapp, leps };

const dot = (a: Vec, b: Vec) => a[0] * b[0] + a[1] * b[1];
const norm = (a: Vec) => Math.hypot(a[0], a[1]);
const clampTo = (S: Surface, p: Vec): Vec => [Math.min(S.xmax, Math.max(S.xmin, p[0])), Math.min(S.ymax, Math.max(S.ymin, p[1]))];

/** Second derivatives from central differences of the gradient. Returns [Vxx, Vxy, Vyy]. */
export function hessian(S: Surface, p: Vec, h = 1e-4): [number, number, number] {
  const gx1 = S.grad(p[0] + h, p[1]), gx0 = S.grad(p[0] - h, p[1]), gy1 = S.grad(p[0], p[1] + h), gy0 = S.grad(p[0], p[1] - h);
  return [(gx1[0] - gx0[0]) / (2 * h), ((gx1[1] - gx0[1]) / (2 * h) + (gy1[0] - gy0[0]) / (2 * h)) / 2, (gy1[1] - gy0[1]) / (2 * h)];
}
/** Eigenvalues (ascending) and unit eigenvectors of a symmetric 2x2 matrix. */
export function eig2(H: [number, number, number]) {
  const [a, b, c] = H, m = (a + c) / 2, d = Math.hypot((a - c) / 2, b), l1 = m - d, l2 = m + d;
  const th = 0.5 * Math.atan2(2 * b, a - c); // direction of the larger eigenvalue
  const v2: Vec = [Math.cos(th), Math.sin(th)], v1: Vec = [-Math.sin(th), Math.cos(th)];
  return { values: [l1, l2] as [number, number], vectors: [v1, v2] as [Vec, Vec] };
}

/** FIRE minimiser (Bitzek et al. 2006) with a cap on the step length. */
export function relax(S: Surface, p0: Vec, fmax = 1e-7, maxIter = 20000, maxStep = 0.02): { p: Vec; iter: number; converged: boolean } {
  let p: Vec = [...p0] as Vec, v: Vec = [0, 0], dt = 0.01, alpha = 0.1, npos = 0;
  for (let it = 0; it < maxIter; it++) {
    const g = S.grad(p[0], p[1]), F: Vec = [-g[0], -g[1]];
    if (norm(F) < fmax) return { p, iter: it, converged: true };
    const P = dot(F, v);
    if (P > 0) { const fn = norm(F), vn = norm(v); v = [(1 - alpha) * v[0] + alpha * (F[0] / fn) * vn, (1 - alpha) * v[1] + alpha * (F[1] / fn) * vn]; if (++npos > 5) { dt = Math.min(dt * 1.1, 0.2); alpha *= 0.99; } }
    else { v = [0, 0]; dt *= 0.5; alpha = 0.1; npos = 0; }
    v = [v[0] + dt * F[0], v[1] + dt * F[1]];
    let d: Vec = [dt * v[0], dt * v[1]]; const dn = norm(d); if (dn > maxStep) d = [(d[0] * maxStep) / dn, (d[1] * maxStep) / dn];
    p = clampTo(S, [p[0] + d[0], p[1] + d[1]]);
  }
  return { p, iter: maxIter, converged: false };
}

/** Newton refinement of a stationary point (a minimum or a saddle) from a nearby start. */
export function refineStationary(S: Surface, p0: Vec, tol = 1e-10, maxIter = 60): { p: Vec; converged: boolean; iter: number } {
  let p: Vec = [...p0] as Vec;
  for (let it = 0; it < maxIter; it++) {
    const g = S.grad(p[0], p[1]); if (norm(g) < tol) return { p, converged: true, iter: it };
    const [a, b, c] = hessian(S, p), det = a * c - b * b; if (Math.abs(det) < 1e-14) return { p, converged: false, iter: it };
    let dx = -(c * g[0] - b * g[1]) / det, dy = -(-b * g[0] + a * g[1]) / det; const n = Math.hypot(dx, dy); if (n > 0.1) { dx *= 0.1 / n; dy *= 0.1 / n; }
    p = clampTo(S, [p[0] + dx, p[1] + dy]);
  }
  return { p, converged: norm(S.grad(p[0], p[1])) < tol * 100, iter: maxIter };
}

// ------------------------------------------------------------------ path runners
export type Runner = { method: string; iter: number; fmax: number; done: boolean; step(n: number): void; images(): Vec[]; history: { iter: number; fmax: number }[]; snapshots: { iter: number; images: Vec[] }[]; climbing: boolean };

export function interpolatePath(a: Vec, b: Vec, n: number, via?: Vec): Vec[] {
  const pts: Vec[] = via ? [a, via, b] : [a, b], lens = [0]; for (let i = 1; i < pts.length; i++) lens.push(lens[i - 1] + norm([pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]]));
  const out: Vec[] = []; for (let k = 0; k < n; k++) { const s = (lens[lens.length - 1] * k) / (n - 1); let j = 1; while (j < pts.length - 1 && lens[j] < s) j++; const t = (s - lens[j - 1]) / (lens[j] - lens[j - 1] || 1); out.push([pts[j - 1][0] + t * (pts[j][0] - pts[j - 1][0]), pts[j - 1][1] + t * (pts[j][1] - pts[j - 1][1])]); }
  return out;
}
export const pathEnergies = (S: Surface, im: Vec[]) => im.map((p) => S.V(p[0], p[1]));
export function arcLengths(im: Vec[]) { const s = [0]; for (let i = 1; i < im.length; i++) s.push(s[i - 1] + norm([im[i][0] - im[i - 1][0], im[i][1] - im[i - 1][1]])); return s; }

export type NebCfg = { S: Surface; start: Vec; end: Vec; n: number; k: number; climb: boolean; climbAfter: number; fmax: number; maxIter: number; via?: Vec; maxStep?: number };
/** Nudged elastic band with the improved tangent (Henkelman and Jonsson 2000) and the climbing image (Henkelman, Uberuaga and Jonsson 2000). The images move with FIRE. */
export function createNEB(c: NebCfg): Runner {
  const S = c.S, n = c.n, R = interpolatePath(c.start, c.end, n, c.via), maxStep = c.maxStep ?? 0.02;
  const vel: Vec[] = R.map(() => [0, 0]); let dt = 0.01, alpha = 0.1, npos = 0, it = 0, ci = -1;
  const run: Runner = { method: c.climb ? 'CI-NEB' : 'NEB', iter: 0, fmax: Infinity, done: false, step: () => {}, images: () => R.map((p) => [...p] as Vec), history: [], snapshots: [], climbing: false };
  const forces = () => {
    const E = R.map((p) => S.V(p[0], p[1])), G = R.map((p) => S.grad(p[0], p[1])), F: Vec[] = R.map(() => [0, 0]);
    let maxF = 0;
    if (c.climb && it >= c.climbAfter && ci < 0) { let m = -Infinity; for (let i = 1; i < n - 1; i++) if (E[i] > m) { m = E[i]; ci = i; } }
    else if (c.climb && ci >= 0) { let m = -Infinity, j = ci; for (let i = 1; i < n - 1; i++) if (E[i] > m) { m = E[i]; j = i; } if (j !== ci && Math.abs(E[j] - E[ci]) > 1e-9 * Math.max(1, Math.abs(E[ci]))) ci = j; }
    for (let i = 1; i < n - 1; i++) {
      const dP: Vec = [R[i + 1][0] - R[i][0], R[i + 1][1] - R[i][1]], dM: Vec = [R[i][0] - R[i - 1][0], R[i][1] - R[i - 1][1]];
      let t: Vec;
      const up = E[i + 1] > E[i], dn = E[i - 1] > E[i];
      if (E[i + 1] > E[i] && E[i] > E[i - 1]) t = dP; else if (E[i + 1] < E[i] && E[i] < E[i - 1]) t = dM;
      else { const dmax = Math.max(Math.abs(E[i + 1] - E[i]), Math.abs(E[i - 1] - E[i])), dmin = Math.min(Math.abs(E[i + 1] - E[i]), Math.abs(E[i - 1] - E[i])); t = E[i + 1] > E[i - 1] ? [dP[0] * dmax + dM[0] * dmin, dP[1] * dmax + dM[1] * dmin] : [dP[0] * dmin + dM[0] * dmax, dP[1] * dmin + dM[1] * dmax]; }
      void up; void dn;
      const tn = norm(t) || 1, tau: Vec = [t[0] / tn, t[1] / tn], gt = dot(G[i], tau);
      let f: Vec;
      if (i === ci) f = [-G[i][0] + 2 * gt * tau[0], -G[i][1] + 2 * gt * tau[1]];
      else { const sp = c.k * (norm(dP) - norm(dM)); f = [-(G[i][0] - gt * tau[0]) + sp * tau[0], -(G[i][1] - gt * tau[1]) + sp * tau[1]]; }
      F[i] = f;
      // convergence is judged on the force without the spring along the path (perpendicular part, or the climbing force)
      const fc = i === ci ? norm(f) : norm([-(G[i][0] - gt * tau[0]), -(G[i][1] - gt * tau[1])]); maxF = Math.max(maxF, fc);
    }
    return { F, maxF };
  };
  run.step = (count: number) => {
    for (let s = 0; s < count && !run.done; s++) {
      const { F, maxF } = forces(); run.fmax = maxF; run.climbing = ci >= 0;
      if (it % 5 === 0 || maxF < c.fmax) run.history.push({ iter: it, fmax: maxF });
      if (it % Math.max(1, Math.floor(c.maxIter / 40)) === 0 && run.snapshots.length < 60) run.snapshots.push({ iter: it, images: run.images() });
      if (maxF < c.fmax && (!c.climb || ci >= 0)) { run.done = true; break; }
      if (it >= c.maxIter) { run.done = true; break; }
      let P = 0, fn2 = 0, vn2 = 0; for (let i = 1; i < n - 1; i++) { P += dot(F[i], vel[i]); fn2 += dot(F[i], F[i]); vn2 += dot(vel[i], vel[i]); }
      if (P > 0) { const fn = Math.sqrt(fn2) || 1, vn = Math.sqrt(vn2); for (let i = 1; i < n - 1; i++) vel[i] = [(1 - alpha) * vel[i][0] + alpha * (F[i][0] / fn) * vn, (1 - alpha) * vel[i][1] + alpha * (F[i][1] / fn) * vn]; if (++npos > 5) { dt = Math.min(dt * 1.1, 0.2); alpha *= 0.99; } }
      else { for (let i = 0; i < n; i++) vel[i] = [0, 0]; dt *= 0.5; alpha = 0.1; npos = 0; if (dt < 1e-8) dt = 1e-8; }
      for (let i = 1; i < n - 1; i++) { vel[i] = [vel[i][0] + dt * F[i][0], vel[i][1] + dt * F[i][1]]; let d: Vec = [dt * vel[i][0], dt * vel[i][1]]; const dn = norm(d); if (dn > maxStep) d = [(d[0] * maxStep) / dn, (d[1] * maxStep) / dn]; R[i] = clampTo(S, [R[i][0] + d[0], R[i][1] + d[1]]); }
      it++; run.iter = it;
    }
  };
  return run;
}


/** Equal-arc-length re-spacing of a polyline along its Catmull-Rom spline. */
export function respace(T: Vec[]): Vec[] {
  const n = T.length, per = 24, dense: Vec[] = [];
  const P = (i: number) => T[Math.max(0, Math.min(n - 1, i))];
  for (let i = 0; i < n - 1; i++) for (let k = 0; k < per; k++) {
    const t = k / per, t2 = t * t, t3 = t2 * t; const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
    dense.push([0, 1].map((d) => 0.5 * (2 * p1[d] + (-p0[d] + p2[d]) * t + (2 * p0[d] - 5 * p1[d] + 4 * p2[d] - p3[d]) * t2 + (-p0[d] + 3 * p1[d] - 3 * p2[d] + p3[d]) * t3)) as Vec);
  }
  dense.push(T[n - 1]); const L = arcLengths(dense), tot = L[L.length - 1] || 1, out: Vec[] = [T[0]]; let j = 1;
  for (let k = 1; k < n - 1; k++) { const sk = (tot * k) / (n - 1); while (j < dense.length - 1 && L[j] < sk) j++; const t = (sk - L[j - 1]) / (L[j] - L[j - 1] || 1); out.push([dense[j - 1][0] + t * (dense[j][0] - dense[j - 1][0]), dense[j - 1][1] + t * (dense[j][1] - dense[j - 1][1])]); }
  out.push(T[n - 1]); return out;
}

export type StringCfg = { S: Surface; start: Vec; end: Vec; n: number; fmax: number; maxIter: number; via?: Vec };
/** String method (E, Ren and Vanden-Eijnden 2002): steepest descent of every image followed by re-spacing at equal arc length. */
export function createString(c: StringCfg): Runner {
  const S = c.S; let R = interpolatePath(c.start, c.end, c.n, c.via), it = 0;
  const lmax = () => { let m = 1e-9; for (const p of R) { const e = eig2(hessian(S, p)); m = Math.max(m, Math.abs(e.values[1]), Math.abs(e.values[0])); } return m; };
  let eta = 0.4 / lmax();
  const run: Runner = { method: 'String', iter: 0, fmax: Infinity, done: false, step: () => {}, images: () => R.map((p) => [...p] as Vec), history: [], snapshots: [], climbing: false };
  const perpForce = () => {
    let m = 0; for (let i = 1; i < R.length - 1; i++) { const t: Vec = [R[i + 1][0] - R[i - 1][0], R[i + 1][1] - R[i - 1][1]], tn = norm(t) || 1, tau: Vec = [t[0] / tn, t[1] / tn], g = S.grad(R[i][0], R[i][1]), gt = dot(g, tau); m = Math.max(m, norm([g[0] - gt * tau[0], g[1] - gt * tau[1]])); }
    return m;
  };
  run.step = (count: number) => {
    for (let s = 0; s < count && !run.done; s++) {
      run.fmax = perpForce(); if (it % 5 === 0 || run.fmax < c.fmax) run.history.push({ iter: it, fmax: run.fmax });
      if (it % Math.max(1, Math.floor(c.maxIter / 40)) === 0 && run.snapshots.length < 60) run.snapshots.push({ iter: it, images: run.images() });
      if (run.fmax < c.fmax || it >= c.maxIter) { run.done = true; break; }
      const T = R.map((p) => [...p] as Vec);
      for (let i = 1; i < R.length - 1; i++) { const g = S.grad(R[i][0], R[i][1]), d: Vec = [-eta * g[0], -eta * g[1]], dn = norm(d); const f = dn > 0.03 ? 0.03 / dn : 1; T[i] = clampTo(S, [R[i][0] + d[0] * f, R[i][1] + d[1] * f]); }
      // re-space at equal arc length along a smooth (Catmull-Rom) curve through the images
      const N = respace(T);
      let mv = 0; for (let i = 0; i < N.length; i++) mv = Math.max(mv, norm([N[i][0] - R[i][0], N[i][1] - R[i][1]]));
      R = N; it++; run.iter = it; if (mv < 1e-9) run.done = true; if (it % 100 === 0) eta = 0.4 / lmax();
    }
  };
  return run;
}

export type DimerCfg = { S: Surface; start: Vec; direction: Vec; fmax: number; maxIter: number; delta?: number; maxStep?: number };
/** Dimer-style saddle search (Henkelman and Jonsson 1999). Two images a small distance apart give the curvature along the dimer axis from their forces; in two dimensions three
 *  axis angles fix the curvature along every direction, so the axis is turned to the lowest-curvature mode exactly. The dimer then climbs along that mode and descends in the others. */
export function createDimer(c: DimerCfg): Runner & { curvature: number; axis: Vec; pos: () => Vec } {
  const S = c.S, d = c.delta ?? 1e-3, maxStep = c.maxStep ?? 0.05; let x: Vec = [...c.start] as Vec, it = 0; let N: Vec = (() => { const n = norm(c.direction) || 1; return [c.direction[0] / n, c.direction[1] / n] as Vec; })();
  const curv = (n: Vec) => { const g1 = S.grad(x[0] + d * n[0], x[1] + d * n[1]), g0 = S.grad(x[0] - d * n[0], x[1] - d * n[1]); return dot([g1[0] - g0[0], g1[1] - g0[1]], n) / (2 * d); };
  const trail: Vec[] = [[...x] as Vec];
  const run = { method: 'Dimer', iter: 0, fmax: Infinity, done: false, curvature: 0, axis: N, step: (_n: number) => {}, images: () => trail.map((p) => [...p] as Vec), history: [] as { iter: number; fmax: number }[], snapshots: [] as { iter: number; images: Vec[] }[], climbing: false, pos: () => [...x] as Vec };
  run.step = (count: number) => {
    for (let s = 0; s < count && !run.done; s++) {
      // rotate to the lowest-curvature mode: C(phi) = a0/2 + a1 cos 2phi + b1 sin 2phi, from three trial axes 60 degrees apart
      const th0 = Math.atan2(N[1], N[0]), ang = [0, Math.PI / 3, (2 * Math.PI) / 3], C = ang.map((a) => curv([Math.cos(th0 + a), Math.sin(th0 + a)]));
      // solve for a0, a1, b1
      const M = ang.map((a) => [0.5, Math.cos(2 * a), Math.sin(2 * a)]);
      const det = (m: number[][]) => m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
      const D = det(M), sol = [0, 1, 2].map((k) => det(M.map((row, r) => row.map((v, cI) => (cI === k ? C[r] : v)))) / D), [a0, a1, b1] = sol;
      const phi0 = 0.5 * Math.atan2(b1, a1), phiMin = th0 + phi0 + Math.PI / 2; N = [Math.cos(phiMin), Math.sin(phiMin)];
      const Cn = a0 / 2 + Math.hypot(a1, b1) * Math.cos(Math.PI), Cperp = a0 - Cn; run.curvature = Cn; run.axis = N;
      const g = S.grad(x[0], x[1]), gN = dot(g, N), gP: Vec = [g[0] - gN * N[0], g[1] - gN * N[1]];
      const fm = norm(g); run.fmax = fm; if (it % 2 === 0 || fm < c.fmax) run.history.push({ iter: it, fmax: fm });
      if (it % Math.max(1, Math.floor(c.maxIter / 40)) === 0 && run.snapshots.length < 60) run.snapshots.push({ iter: it, images: run.images() });
      if ((fm < c.fmax && Cn < 0) || it >= c.maxIter) { run.done = true; break; }
      // translation: along N climb when the curvature is negative (Newton step), otherwise push uphill; across N descend with a Newton-like step
      const stepN = Cn < 0 ? -gN / Cn : (gN >= 0 ? 1 : -1) * Math.max(Math.abs(gN) / Math.max(Math.abs(Cn), 1e-3), 0.01);
      const stepP = 1 / Math.max(Math.abs(Cperp), 1e-6);
      let dx: Vec = [stepN * N[0] - gP[0] * stepP, stepN * N[1] - gP[1] * stepP]; const dn = norm(dx); if (dn > maxStep) dx = [(dx[0] * maxStep) / dn, (dx[1] * maxStep) / dn];
      x = clampTo(S, [x[0] + dx[0], x[1] + dx[1]]); trail.push([...x] as Vec); it++; run.iter = it; run.climbing = Cn < 0;
    }
  };
  return run;
}

// ------------------------------------------------------------------ analysis of a finished path
export type PathResult = { images: Vec[]; E: number[]; s: number[]; iMax: number; saddle: Vec; Esaddle: number; barrierF: number; barrierB: number; EmaxImage: number };
/** Interpolate the energy profile (cubic Hermite with the projected force) and locate its highest point; refine to the true saddle by Newton from there. */
export function analysePath(S: Surface, im: Vec[]): PathResult {
  const E = pathEnergies(S, im), s = arcLengths(im); let iMax = 0; E.forEach((e, i) => { if (e > E[iMax]) iMax = i; });
  const ref = refineStationary(S, im[iMax]), sp = ref.converged ? ref.p : im[iMax], Es = S.V(sp[0], sp[1]);
  const e0 = E[0], e1 = E[E.length - 1], ee = Math.max(Es, E[iMax]);
  return { images: im, E, s, iMax, saddle: sp, Esaddle: ee, barrierF: ee - e0, barrierB: ee - e1, EmaxImage: E[iMax] };
}
/** Hermite-interpolated energy along the path for a smooth plot (uses the tangent component of the gradient). */
export function smoothProfile(S: Surface, im: Vec[], per = 8) {
  const s = arcLengths(im), xs: number[] = [], ys: number[] = [];
  for (let i = 0; i < im.length - 1; i++) {
    const h = s[i + 1] - s[i] || 1e-12, t0: Vec = i === 0 ? [im[1][0] - im[0][0], im[1][1] - im[0][1]] : [im[i + 1][0] - im[i - 1][0], im[i + 1][1] - im[i - 1][1]], t1: Vec = i + 2 >= im.length ? [im[i + 1][0] - im[i][0], im[i + 1][1] - im[i][1]] : [im[i + 2][0] - im[i][0], im[i + 2][1] - im[i][1]];
    const u0: Vec = [t0[0] / (norm(t0) || 1), t0[1] / (norm(t0) || 1)], u1: Vec = [t1[0] / (norm(t1) || 1), t1[1] / (norm(t1) || 1)];
    const g0 = S.grad(im[i][0], im[i][1]), g1 = S.grad(im[i + 1][0], im[i + 1][1]), m0 = dot(g0, u0) * h, m1 = dot(g1, u1) * h, y0 = S.V(im[i][0], im[i][1]), y1 = S.V(im[i + 1][0], im[i + 1][1]);
    for (let k = 0; k < per; k++) { const t = k / per, h00 = 2 * t ** 3 - 3 * t * t + 1, h10 = t ** 3 - 2 * t * t + t, h01 = -2 * t ** 3 + 3 * t * t, h11 = t ** 3 - t * t; xs.push(s[i] + t * h); ys.push(h00 * y0 + h10 * m0 + h01 * y1 + h11 * m1); }
  }
  xs.push(s[s.length - 1]); ys.push(S.V(im[im.length - 1][0], im[im.length - 1][1])); return { s: xs, E: ys };
}

// ------------------------------------------------------------------ harmonic transition state theory
export const KB_EV = 8.617333262e-5; // eV/K, exact from the SI values of k_B and e
export const H_EVS = 4.135667696e-15; // eV s, exact from h and e
const EV = 1.602176634e-19, AMU = 1.66053906892e-27, ANG = 1e-10, HJ = 6.62607015e-34, KBJ = 1.380649e-23;
export type Units = { eV: number; angstrom: number; mass: number; T: number };
export type TST = { nuR: [number, number]; nuTS: number; nuImag: number; dE: number; kForward: number; kWigner: number; kEyring: number; prefactor: number; ok: boolean; reason?: string; wigner: number };
/** Frequencies (Hz) from Hessian eigenvalues in energy-unit per length-unit squared, with the energy unit in eV and length unit in Angstrom, mass in amu. */
export const freq = (lambda: number, u: Units) => Math.sqrt(Math.abs((lambda * u.eV * EV) / (u.angstrom * ANG) ** 2 / (u.mass * AMU))) / (2 * Math.PI);
/** Vineyard's harmonic TST rate for a minimum R and a first-order saddle TS: k = (nu1 nu2 / nu_TS) exp(-dE / kT). */
export function harmonicTST(S: Surface, R: Vec, TS: Vec, u: Units): TST {
  const hR = eig2(hessian(S, R)), hT = eig2(hessian(S, TS)), dE = (S.V(TS[0], TS[1]) - S.V(R[0], R[1])) * u.eV, kT = KB_EV * u.T;
  const bad = (reason: string): TST => ({ nuR: [NaN, NaN], nuTS: NaN, nuImag: NaN, dE, kForward: NaN, kWigner: NaN, kEyring: NaN, prefactor: NaN, ok: false, reason, wigner: NaN });
  if (!(u.T > 0)) return bad('The temperature must be above 0.'); if (!(u.mass > 0) || !(u.eV > 0) || !(u.angstrom > 0)) return bad('Mass and the energy and length scales must be above 0.');
  if (hR.values[0] <= 0) return bad('The start is not a minimum (a Hessian eigenvalue is not positive). Relax the end points first.');
  if (!(hT.values[0] < 0 && hT.values[1] > 0)) return bad('The saddle does not have exactly one negative direction.');
  const L = (l: number) => freq(l, u);
  const nuR: [number, number] = [L(hR.values[0]), L(hR.values[1])], nuTS = L(hT.values[1]), nuIm = L(hT.values[0]), pre = (nuR[0] * nuR[1]) / nuTS;
  const wig = 1 + (1 / 24) * ((HJ * nuIm) / (KBJ * u.T)) ** 2, ey = (KBJ * u.T / HJ) * 1; // Eyring prefactor kT/h
  return { nuR, nuTS, nuImag: nuIm, dE, kForward: pre * Math.exp(-dE / kT), kWigner: pre * Math.exp(-dE / kT) * wig, kEyring: ey * Math.exp(-dE / kT), prefactor: pre, ok: true, wigner: wig };
}
