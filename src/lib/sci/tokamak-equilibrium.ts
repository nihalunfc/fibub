// Tokamak equilibrium: fixed-boundary Grad-Shafranov solver on an (R, Z) grid. Plain TypeScript, no DOM.
//   Delta* psi = psi_RR - psi_R / R + psi_ZZ = -mu0 R^2 p'(psi) - F F'(psi)
// psi is the poloidal flux per radian (B_pol = |grad psi| / R). The boundary is a Miller shape (R0, a, kappa, delta) or any polygon.
// The source is lambda [ beta0 (R^2/R0^2) gp(psi_n) + (1 - beta0) gF(psi_n) ], psi_n = 0 at the axis and 1 at the boundary: gp is the shape of p'(psi),
// gF the shape of FF'(psi). Each is either (1 - psi_n^alpha)^gamma (Freidberg's family; gamma = 0 gives the exact Solov'ev profiles) or a polynomial
// c0 + c1 psi_n + c2 psi_n^2 + ... scaled to peak 1; by default gF = gp. lambda is set by the plasma current; beta0 (the share of the current drive that
// comes from the pressure gradient) by the poloidal beta or directly.
// Dirichlet psi = 0 on the boundary by Shortley-Weller finite differences and SOR; Picard iteration for the profile feedback.
export const MU0 = 4e-7 * Math.PI;

/** Miller boundary: kappa and delta for an up-down symmetric shape; kappaU/deltaU (upper half) and kappaL/deltaL (lower half) override them, e.g. a lower single-null-like shape. */
export type Shape = { R0: number; a: number; kappa: number; delta: number; kappaU?: number; kappaL?: number; deltaU?: number; deltaL?: number };
/** Shape of one source term in psi_n: (1 - x^alpha)^gamma, or the polynomial c0 + c1 x + ... when `poly` is given. */
export type ShapeFn = { alpha: number; gamma: number; poly?: number[] };
/** Shape of p'(psi) (the profile itself) and, when `F` is set, a separate shape for FF'(psi). */
export type Profile = ShapeFn & { F?: ShapeFn };
export type Pt = [number, number];

/** The four shape numbers of a boundary: elongation and triangularity of the upper and lower halves. */
export function shapeHalves(s: Shape) { return { kU: s.kappaU ?? s.kappa, kL: s.kappaL ?? s.kappa, dU: s.deltaU ?? s.delta, dL: s.deltaL ?? s.delta }; }

/** Miller boundary R = R0 + a cos(theta + asin(delta) sin theta), Z = kappa a sin theta, with the upper half (theta 0 to pi) and the lower half (pi to 2 pi) each using their own kappa and delta. */
export function millerBoundary(s: Shape, n = 720): Pt[] {
  const { kU, kL, dU, dL } = shapeHalves(s), asd = (x: number) => Math.asin(Math.max(-0.99, Math.min(0.99, x)));
  const du = asd(dU), dl = asd(dL);
  const out: Pt[] = [];
  for (let i = 0; i < n; i++) { const th = (2 * Math.PI * i) / n, up = th <= Math.PI, d = up ? du : dl, k = up ? kU : kL; out.push([s.R0 + s.a * Math.cos(th + d * Math.sin(th)), k * s.a * Math.sin(th)]); }
  return out;
}

function inPoly(poly: Pt[], x: number, y: number): boolean {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}

export type Grid = {
  nr: number; nz: number; h: number; R: Float64Array; Z: Float64Array; inside: Uint8Array;
  /** fractions (0..1] of a grid step to the east, west, north, south neighbour (1 if the neighbour is inside) */
  fe: Float64Array; fw: Float64Array; fn: Float64Array; fs: Float64Array; poly: Pt[]; count: number;
};

export function makeGrid(poly: Pt[], cells: number): Grid {
  let rmin = Infinity, rmax = -Infinity, zmin = Infinity, zmax = -Infinity;
  for (const [r, z] of poly) { rmin = Math.min(rmin, r); rmax = Math.max(rmax, r); zmin = Math.min(zmin, z); zmax = Math.max(zmax, z); }
  const h = (rmax - rmin) / cells, nr = cells + 3, nz = Math.ceil((zmax - zmin) / h) + 3;
  const R = new Float64Array(nr), Z = new Float64Array(nz);
  for (let i = 0; i < nr; i++) R[i] = rmin + (i - 1) * h;
  const zc = 0.5 * (zmin + zmax); for (let j = 0; j < nz; j++) Z[j] = zc + (j - (nz - 1) / 2) * h;
  const inside = new Uint8Array(nr * nz); let count = 0;
  for (let j = 0; j < nz; j++) for (let i = 0; i < nr; i++) if (inPoly(poly, R[i], Z[j])) { inside[j * nr + i] = 1; count++; }
  const fe = new Float64Array(nr * nz).fill(1), fw = new Float64Array(nr * nz).fill(1), fn = new Float64Array(nr * nz).fill(1), fs = new Float64Array(nr * nz).fill(1);
  const cut = (r: number, z: number, dr: number, dz: number): number => { // fraction along (dr, dz) (one step) where the boundary is
    let lo = 0, hi = 1; for (let k = 0; k < 30; k++) { const m = 0.5 * (lo + hi); if (inPoly(poly, r + m * dr, z + m * dz)) lo = m; else hi = m; } return Math.max(0.02, 0.5 * (lo + hi));
  };
  for (let j = 0; j < nz; j++) for (let i = 0; i < nr; i++) {
    const id = j * nr + i; if (!inside[id]) continue;
    if (!inside[id + 1]) fe[id] = cut(R[i], Z[j], h, 0);
    if (!inside[id - 1]) fw[id] = cut(R[i], Z[j], -h, 0);
    if (!inside[id + nr]) fn[id] = cut(R[i], Z[j], 0, h);
    if (!inside[id - nr]) fs[id] = cut(R[i], Z[j], 0, -h);
  }
  return { nr, nz, h, R, Z, inside, fe, fw, fn, fs, poly, count };
}

/** Solve Delta* psi = S with psi = 0 on the boundary by SOR. psi is updated in place; returns the iterations used. */
export function solvePoisson(G: Grid, S: Float64Array, psi: Float64Array, tol = 1e-9, maxIter = 4000): number {
  const { nr, nz, h, R, inside, fe, fw, fn, fs } = G;
  // coefficients once
  const n = nr * nz, cE = new Float64Array(n), cW = new Float64Array(n), cN = new Float64Array(n), cS = new Float64Array(n), c0 = new Float64Array(n);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nr; i++) {
    const id = j * nr + i; if (!inside[id]) continue;
    const he = fe[id] * h, hw = fw[id] * h, hn = fn[id] * h, hs = fs[id] * h, r = R[i];
    cE[id] = 2 / (he * (he + hw)) - (1 / r) * hw / (he * (he + hw));
    cW[id] = 2 / (hw * (he + hw)) + (1 / r) * he / (hw * (he + hw));
    cN[id] = 2 / (hn * (hn + hs)); cS[id] = 2 / (hs * (hn + hs));
    c0[id] = -2 / (he * hw) - ((1 / r) * (he - hw)) / (he * hw) - 2 / (hn * hs);
  }
  // spectral radius estimate for the Dirichlet problem on this box: omega from the grid size
  const m = Math.min(nr, nz), omega = 2 / (1 + Math.sin(Math.PI / (m + 1)) * 0.95);
  let it = 0, scale = 0; for (let k = 0; k < n; k++) if (inside[k]) scale = Math.max(scale, Math.abs(S[k]));
  for (; it < maxIter; it++) {
    let dmax = 0, pmax = 0;
    for (let j = 1; j < nz - 1; j++) for (let i = 1; i < nr - 1; i++) {
      const id = j * nr + i; if (!inside[id]) continue;
      const pe = inside[id + 1] ? psi[id + 1] : 0, pw = inside[id - 1] ? psi[id - 1] : 0, pn = inside[id + nr] ? psi[id + nr] : 0, ps = inside[id - nr] ? psi[id - nr] : 0;
      const gs = (S[id] - cE[id] * pe - cW[id] * pw - cN[id] * pn - cS[id] * ps) / c0[id];
      const d = omega * (gs - psi[id]); psi[id] += d; if (Math.abs(d) > dmax) dmax = Math.abs(d); if (Math.abs(psi[id]) > pmax) pmax = Math.abs(psi[id]);
    }
    if (dmax <= tol * Math.max(pmax, 1e-300)) { it++; break; }
  }
  return it;
}

// ---------------------------------------------------------------- the equilibrium
export type Eq = {
  grid: Grid; psi: Float64Array; psiAxis: number; Raxis: number; Zaxis: number; Ip: number; lambda: number; beta0: number; prof: Profile; R0: number; B0: number;
  psiN: Float64Array; iterations: number; converged: boolean; shape: Shape | null;
};
const polyAt = (c: number[], x: number) => { let v = 0; for (let k = c.length - 1; k >= 0; k--) v = v * x + c[k]; return v; };
const polyPeak = new WeakMap<number[], number>();
const peakOf = (c: number[]) => { let m = polyPeak.get(c); if (m === undefined) { m = 0; for (let k = 0; k <= 200; k++) m = Math.max(m, polyAt(c, k / 200)); polyPeak.set(c, m); } return m; };
const gOf = (x: number, p: ShapeFn) => (p.poly ? polyAt(p.poly, Math.min(1, Math.max(0, x))) / peakOf(p.poly) : x >= 1 ? (p.gamma === 0 ? 1 : 0) : x <= 0 ? 1 : Math.pow(1 - Math.pow(x, p.alpha), p.gamma));
/** The shape of FF' (the same as that of p' unless a separate one is given). */
export const profF = (p: Profile): ShapeFn => p.F ?? p;
/** A friendly message if a profile cannot be used (empty text if it can): polynomials must be finite, at most 8 terms and not negative anywhere in 0 to 1. */
export function profileError(p: Profile): string {
  for (const [name, f] of [['p\u2032', p], ['FF\u2032', profF(p)]] as [string, ShapeFn][]) {
    if (!f.poly) { if (!(f.alpha >= 0.5 && f.alpha <= 8) || !(f.gamma >= 0 && f.gamma <= 6)) return `${name}: the exponents must have α from 0.5 to 8 and γ from 0 to 6.`; continue; }
    if (!f.poly.length || f.poly.length > 8 || !f.poly.every(Number.isFinite)) return `${name}: give 1 to 8 polynomial coefficients c0, c1, c2, ... as numbers.`;
    let mn = Infinity, mx = -Infinity; for (let k = 0; k <= 200; k++) { const v = polyAt(f.poly, k / 200); mn = Math.min(mn, v); mx = Math.max(mx, v); }
    if (!(mx > 0)) return `${name}: the polynomial must be above 0 somewhere between ψₙ = 0 and 1.`;
    if (mn < -1e-9 * mx) return `${name}: the polynomial goes below 0 inside the plasma (the source must keep one sign); change the coefficients.`;
  }
  return '';
}
/** integral of g from x to 1 (composite Simpson, 200 panels) */
export function gTail(x: number, p: Profile): number {
  if (x >= 1) return 0; const N = 200, h = (1 - x) / N; let s = gOf(x, p) + gOf(1, p);
  for (let k = 1; k < N; k++) s += (k % 2 ? 4 : 2) * gOf(x + k * h, p); return (s * h) / 3;
}
export { gOf };

function axisOf(G: Grid, psi: Float64Array): { i: number; j: number; psi0: number; R: number; Z: number } {
  let best = Infinity, bi = 0, bj = 0;
  for (let j = 1; j < G.nz - 1; j++) for (let i = 1; i < G.nr - 1; i++) { const id = j * G.nr + i; if (G.inside[id] && psi[id] < best) { best = psi[id]; bi = i; bj = j; } }
  // parabolic refinement
  const id = bj * G.nr + bi, h = G.h;
  const pr = (psi[id - 1] - psi[id + 1]) / (2 * (psi[id - 1] - 2 * psi[id] + psi[id + 1]) || 1), pz = (psi[id - G.nr] - psi[id + G.nr]) / (2 * (psi[id - G.nr] - 2 * psi[id] + psi[id + G.nr]) || 1);
  const dr = Math.abs(pr) < 1 ? pr : 0, dz = Math.abs(pz) < 1 ? pz : 0;
  const p0 = best - 0.25 * ((psi[id + 1] - psi[id - 1]) * dr + (psi[id + G.nr] - psi[id - G.nr]) * dz);
  return { i: bi, j: bj, psi0: Math.min(best, p0), R: G.R[bi] + dr * h, Z: G.Z[bj] + dz * h };
}

export type SolveOpts = { Ip: number; B0: number; R0: number; prof: Profile; beta0: number; cells?: number; tol?: number; maxPicard?: number };

/** Solve for a given beta0 (fraction of the current drive that comes from pressure) and the plasma current Ip (amperes). */
export function solveEquilibrium(poly: Pt[], o: SolveOpts, warm?: { grid: Grid; psi: Float64Array }, shape: Shape | null = null): Eq {
  const G = warm?.grid ?? makeGrid(poly, o.cells ?? 60), n = G.nr * G.nz;
  const psi = warm ? Float64Array.from(warm.psi) : new Float64Array(n);
  const S = new Float64Array(n), psiN = new Float64Array(n);
  let ax = { i: 0, j: 0, psi0: -1, R: o.R0, Z: 0 };
  if (!warm) { // start from a bowl
    for (let id = 0; id < n; id++) if (G.inside[id]) { psi[id] = -1; }
  }
  const tol = o.tol ?? 1e-6, maxP = o.maxPicard ?? 80;
  let iter = 0, conv = false, lambda = 1, prevN: Float64Array | null = null, sorTotal = 0;
  const b0 = o.beta0;
  // initial guess ψ_n from a first linear solve with g = 1 on a flat bowl
  for (let id = 0; id < n; id++) if (G.inside[id]) S[id] = 1;
  if (!warm) { solvePoisson(G, S, psi, 1e-7); }
  for (; iter < maxP; iter++) {
    ax = axisOf(G, psi);
    for (let id = 0; id < n; id++) psiN[id] = G.inside[id] ? Math.min(1, Math.max(0, 1 - psi[id] / ax.psi0)) : 1;
    if (prevN) { let d = 0; for (let id = 0; id < n; id++) if (G.inside[id]) d = Math.max(d, Math.abs(psiN[id] - prevN[id])); if (d < tol && iter > 1) { conv = true; break; } }
    prevN = Float64Array.from(psiN);
    // source with lambda = 1
    let cur = 0;
    for (let j = 0; j < G.nz; j++) for (let i = 0; i < G.nr; i++) { const id = j * G.nr + i; if (!G.inside[id]) continue; const r = G.R[i]; S[id] = o.prof.F ? b0 * ((r * r) / (o.R0 * o.R0)) * gOf(psiN[id], o.prof) + (1 - b0) * gOf(psiN[id], o.prof.F) : (b0 * (r * r) / (o.R0 * o.R0) + (1 - b0)) * gOf(psiN[id], o.prof); cur += (S[id] / r) * G.h * G.h; }
    lambda = (MU0 * o.Ip) / cur;
    // solve for psi' (lambda = 1) then scale: warm start from the previous psi / lambda_prev is not needed since psi is scaled afterwards
    const work = psi.map((v) => v / lambda);
    sorTotal += solvePoisson(G, S, work, 1e-10);
    for (let id = 0; id < n; id++) psi[id] = work[id] * lambda;
  }
  ax = axisOf(G, psi);
  for (let id = 0; id < n; id++) psiN[id] = G.inside[id] ? Math.min(1, Math.max(0, 1 - psi[id] / ax.psi0)) : 1;
  return { grid: G, psi, psiAxis: ax.psi0, Raxis: ax.R, Zaxis: ax.Z, Ip: o.Ip, lambda, beta0: b0, prof: o.prof, R0: o.R0, B0: o.B0, psiN, iterations: iter, converged: conv, shape };
}

// ---------------------------------------------------------------- flux-surface quantities
export function bilinear(G: Grid, f: Float64Array, R: number, Z: number): number {
  const x = (R - G.R[0]) / G.h, y = (Z - G.Z[0]) / G.h, i = Math.floor(x), j = Math.floor(y);
  if (i < 0 || j < 0 || i >= G.nr - 1 || j >= G.nz - 1) return NaN;
  const fx = x - i, fy = y - j, id = j * G.nr + i;
  return (1 - fx) * (1 - fy) * f[id] + fx * (1 - fy) * f[id + 1] + (1 - fx) * fy * f[id + G.nr] + fx * fy * f[id + G.nr + 1];
}

export type Surfaces = {
  x: number[]; // psi_n at bin centres
  q: number[]; p: number[]; F: number[]; jphi: number[]; dVdx: number[]; V: number[]; area: number[];
  q0: number; q95: number; qa: number; Vtot: number; Atot: number; perimeter: number;
};

export function pressureAt(eq: Eq, x: number, b0 = eq.beta0): number { return ((eq.lambda * b0 * Math.abs(eq.psiAxis)) / (MU0 * eq.R0 * eq.R0)) * gTail(x, eq.prof); }
export function F2At(eq: Eq, x: number): number { const Fb = eq.B0 * eq.R0; return Fb * Fb + 2 * eq.lambda * (1 - eq.beta0) * Math.abs(eq.psiAxis) * gTail(x, profF(eq.prof)); }

/** Flux-surface averages by ray sampling from the magnetic axis. Bins of psi_n (nb bins). */
/** psi_n continued a little way outside the boundary (linear through each boundary-adjacent inside node and the boundary) so that interpolation near the edge is accurate. */
export function extendedPsiN(eq: Eq): Float64Array {
  const G = eq.grid, out = Float64Array.from(eq.psiN), sum = new Float64Array(out.length), cnt = new Float64Array(out.length);
  const add = (id: number, f: number, from: number) => { const v = eq.psi[from] * (1 - 1 / f); sum[id] += v; cnt[id]++; };
  for (let j = 1; j < G.nz - 1; j++) for (let i = 1; i < G.nr - 1; i++) {
    const id = j * G.nr + i; if (!G.inside[id]) continue;
    if (!G.inside[id + 1]) add(id + 1, G.fe[id], id); if (!G.inside[id - 1]) add(id - 1, G.fw[id], id);
    if (!G.inside[id + G.nr]) add(id + G.nr, G.fn[id], id); if (!G.inside[id - G.nr]) add(id - G.nr, G.fs[id], id);
  }
  for (let id = 0; id < out.length; id++) if (cnt[id] > 0) out[id] = 1 - sum[id] / cnt[id] / eq.psiAxis;
  return out;
}

export function surfaces(eq: Eq, nb = 40): Surfaces {
  const G = eq.grid, nth = 240, dth = (2 * Math.PI) / nth, xe = extendedPsiN(eq);
  const NT = 1000, Ft = new Float64Array(NT + 1), gt = new Float64Array(NT + 1), gtF = new Float64Array(NT + 1);
  for (let k = 0; k <= NT; k++) { Ft[k] = Math.sqrt(Math.max(0, F2At(eq, k / NT))); gt[k] = gOf(k / NT, eq.prof); gtF[k] = gOf(k / NT, profF(eq.prof)); }
  const dVb = new Float64Array(nb), dPhi = new Float64Array(nb), dA = new Float64Array(nb), dI = new Float64Array(nb);
  const poly = G.poly;
  // boundary distance along each ray by intersecting with the polygon is replaced by marching until outside
  const rmax = Math.max(...poly.map(([r, z]) => Math.hypot(r - eq.Raxis, z - eq.Zaxis))) * 1.05, nr = 2000, dr = rmax / nr;
  for (let k = 0; k < nth; k++) {
    const th = (k + 0.5) * dth, c = Math.cos(th), s = Math.sin(th);
    for (let m = 0; m < nr; m++) {
      const r = (m + 0.5) * dr, R = eq.Raxis + r * c, Z = eq.Zaxis + r * s;
      const x = bilinear(G, xe, R, Z); if (!(x <= 1)) break;
      const b = Math.min(nb - 1, Math.floor(x * nb)), da = r * dr * dth;
      const kt = Math.min(NT, Math.max(0, Math.round(x * NT))), Fv = Ft[kt];
      dA[b] += da; dVb[b] += 2 * Math.PI * R * da; dPhi[b] += (Fv / R) * da;
      const S = eq.prof.F ? eq.beta0 * (R * R / (eq.R0 * eq.R0)) * gt[kt] + (1 - eq.beta0) * gtF[kt] : (eq.beta0 * R * R / (eq.R0 * eq.R0) + (1 - eq.beta0)) * gt[kt];
      dI[b] += (eq.lambda * S) / (MU0 * R) * da;
    }
  }
  const dpsi = Math.abs(eq.psiAxis) / nb; // psi difference across one bin
  const x = Array.from({ length: nb }, (_, i) => (i + 0.5) / nb);
  const q = x.map((_, i) => dPhi[i] / (2 * Math.PI * dpsi));
  const p = x.map((xx) => pressureAt(eq, xx)), F = x.map((xx) => Math.sqrt(Math.max(0, F2At(eq, xx))));
  const jphi = x.map((_, i) => (dA[i] > 0 ? dI[i] / dA[i] : 0));
  const V: number[] = []; let acc = 0; const Ac: number[] = []; let aa = 0;
  for (let i = 0; i < nb; i++) { acc += dVb[i]; aa += dA[i]; V.push(acc); Ac.push(aa); }
  const interp = (xs: number[], ys: number[], t: number) => { if (t <= xs[0]) return ys[0] + ((ys[1] - ys[0]) * (t - xs[0])) / (xs[1] - xs[0]); for (let i = 1; i < xs.length; i++) if (t <= xs[i]) return ys[i - 1] + ((ys[i] - ys[i - 1]) * (t - xs[i - 1])) / (xs[i] - xs[i - 1]); const n = xs.length; return ys[n - 1] + ((ys[n - 1] - ys[n - 2]) * (t - xs[n - 1])) / (xs[n - 1] - xs[n - 2]); };
  // perimeter of the boundary
  let L = 0; for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length]; L += Math.hypot(a[0] - b[0], a[1] - b[1]); }
  return { x, q, p, F, jphi, dVdx: dVb.map((v) => v * nb), V, area: Ac, q0: interp(x, q, 0), q95: interp(x, q, 0.95), qa: q[nb - 1], Vtot: acc, Atot: aa, perimeter: L };
}

export type Summary = {
  Ip: number; Vtot: number; Atot: number; perimeter: number; Raxis: number; Zaxis: number; shift: number; q0: number; q95: number; qa: number;
  pAvg: number; p0: number; betaP: number; betaT: number; betaN: number; li: number; Bpa: number; Bt0: number; psiAxis: number; Rin: number; Rout: number; Zmax: number; Zmin: number; kappa: number; delta: number; kappaU: number; kappaL: number; deltaU: number; deltaL: number; Wth: number;
};

export function summarize(eq: Eq, s: Surfaces): Summary {
  const G = eq.grid;
  // volume-averaged pressure: weight pressure by dV in the bins
  let pv = 0, vv = 0; for (let i = 0; i < s.x.length; i++) { const dv = i === 0 ? s.V[0] : s.V[i] - s.V[i - 1]; pv += s.p[i] * dv; vv += dv; }
  const pAvg = pv / vv, Bpa = (MU0 * eq.Ip) / s.perimeter;
  // internal inductance (li(1) = <Bp^2>_V / Bpa^2) from |grad psi|^2 / R^2 on the grid
  let bp2 = 0, vol = 0;
  for (let j = 1; j < G.nz - 1; j++) for (let i = 1; i < G.nr - 1; i++) {
    const id = j * G.nr + i; if (!G.inside[id]) continue;
    const e = G.inside[id + 1] ? eq.psi[id + 1] : 0, w = G.inside[id - 1] ? eq.psi[id - 1] : 0, nn = G.inside[id + G.nr] ? eq.psi[id + G.nr] : 0, ss = G.inside[id - G.nr] ? eq.psi[id - G.nr] : 0;
    const he = G.fe[id] * G.h, hw = G.fw[id] * G.h, hn = G.fn[id] * G.h, hs = G.fs[id] * G.h, p = eq.psi[id];
    // one-sided/non-uniform first derivatives
    const dpr = (hw * hw * (e - p) - he * he * (w - p)) / (he * hw * (he + hw)), dpz = (hs * hs * (nn - p) - hn * hn * (ss - p)) / (hn * hs * (hn + hs));
    const R = G.R[i], dv = 2 * Math.PI * R * G.h * G.h; bp2 += ((dpr * dpr + dpz * dpz) / (R * R)) * dv; vol += dv;
  }
  const li = bp2 / vol / (Bpa * Bpa);
  const Bt0 = Math.sqrt(F2At(eq, 0)) / eq.Raxis;
  const betaP = (2 * MU0 * pAvg) / (Bpa * Bpa), betaT = (2 * MU0 * pAvg) / (eq.B0 * eq.B0);
  const poly = G.poly; let Rin = Infinity, Rout = -Infinity, Zmax = -Infinity, Zmin = Infinity, Rtop = 0, Rbot = 0;
  for (const [r, z] of poly) { Rin = Math.min(Rin, r); Rout = Math.max(Rout, r); if (z > Zmax) { Zmax = z; Rtop = r; } if (z < Zmin) { Zmin = z; Rbot = r; } }
  const Rg = 0.5 * (Rin + Rout), a = 0.5 * (Rout - Rin);
  const delta = (Rg - 0.5 * (Rtop + Rbot)) / a;
  const aMinor = a;
  return { Ip: eq.Ip, Vtot: s.Vtot, Atot: s.Atot, perimeter: s.perimeter, Raxis: eq.Raxis, Zaxis: eq.Zaxis, shift: eq.Raxis - Rg, q0: s.q0, q95: s.q95, qa: s.qa, pAvg, p0: s.p[0] + 0, betaP, betaT, betaN: (100 * betaT * aMinor * eq.B0) / (eq.Ip / 1e6), li, Bpa, Bt0, psiAxis: eq.psiAxis, Rin, Rout, Zmax, Zmin, kappa: (Zmax - Zmin) / (2 * a), delta, kappaU: Zmax / a, kappaL: -Zmin / a, deltaU: (Rg - Rtop) / a, deltaL: (Rg - Rbot) / a, Wth: 1.5 * pAvg * s.Vtot };
}

/** Find beta0 for a target poloidal beta (secant on [0, 1]); returns the equilibrium and the reached beta_p. */
export function solveForBetaP(poly: Pt[], o: Omit<SolveOpts, 'beta0'>, betaPTarget: number, shape: Shape | null = null): { eq: Eq; sum: Summary; surf: Surfaces; note: string } {
  let eq = solveEquilibrium(poly, { ...o, beta0: 0 }, undefined, shape), surf = surfaces(eq), sum = summarize(eq, surf);
  const betaAt = (b0: number) => { eq = solveEquilibrium(poly, { ...o, beta0: b0 }, { grid: eq.grid, psi: eq.psi }, shape); surf = surfaces(eq); sum = summarize(eq, surf); return sum.betaP; };
  if (betaPTarget <= 1e-9) return { eq, sum, surf, note: '' };
  let lo = 0, hi = 1, fhi = betaAt(1);
  if (betaPTarget >= fhi) return { eq, sum, surf, note: `The largest poloidal beta for this shape and profile is ${fhi.toPrecision(3)} (all the current driven by pressure); showing that case.` };
  let b0 = Math.min(1, Math.max(0, betaPTarget / fhi)); let f = 0;
  for (let k = 0; k < 14; k++) { f = betaAt(b0); if (Math.abs(f - betaPTarget) < 2e-4 * Math.max(1, betaPTarget)) break; if (f < betaPTarget) lo = b0; else hi = b0; const sl = (f - 0) / Math.max(b0, 1e-9); const nb = b0 + (betaPTarget - f) / (sl || 1); b0 = nb > lo && nb < hi ? nb : 0.5 * (lo + hi); }
  return { eq, sum, surf, note: '' };
}

/** Solve with the pressure share beta0 (0 to 1) given directly instead of a target poloidal beta. */
export function solveForBeta0(poly: Pt[], o: Omit<SolveOpts, 'beta0'>, beta0: number, shape: Shape | null = null): { eq: Eq; sum: Summary; surf: Surfaces; note: string } {
  const eq = solveEquilibrium(poly, { ...o, beta0 }, undefined, shape), surf = surfaces(eq);
  return { eq, sum: summarize(eq, surf), surf, note: '' };
}

// ---------------------------------------------------------------- Solov'ev analytic solution (for checks and the preset)
/** psi = c1/8 ((R^2 - R0^2)^2 - d^2) + c2/2 Z^2 with Delta* psi = c1 R^2 + c2; boundary is psi = 0 (d^2 = (Rout^2 - R0^2)^2). */
export function solovev(R0: number, d: number, c1: number, c2: number) {
  const psi = (R: number, Z: number) => (c1 / 8) * ((R * R - R0 * R0) ** 2 - d * d) + (c2 / 2) * Z * Z;
  const boundary = (n = 720): Pt[] => {
    const out: Pt[] = [];
    for (let k = 0; k < n; k++) {
      const th = (2 * Math.PI * k) / n, c = Math.cos(th), s = Math.sin(th); let lo = 0, hi = R0 * 2;
      for (let it = 0; it < 80; it++) { const m = 0.5 * (lo + hi); if (psi(R0 + m * c, m * s) < 0) lo = m; else hi = m; }
      out.push([R0 + lo * c, lo * s]);
    }
    return out;
  };
  return { psi, boundary };
}

// ---------------------------------------------------------------- presets
export type Preset = { id: string; name: string; shape: Shape; Ip: number; B0: number; alpha: number; gamma: number; betaP: number; note: string; poly?: number[]; F?: ShapeFn };
export const PRESETS: Preset[] = [
  { id: 'iter', name: 'ITER-like (15 MA, D-shaped)', shape: { R0: 6.2, a: 2.0, kappa: 1.7, delta: 0.33 }, Ip: 15, B0: 5.3, alpha: 2, gamma: 1.5, betaP: 0.65, note: 'Large D-shaped tokamak with a safety factor near 3 at the 95 % surface.' },
  { id: 'diiid', name: 'DIII-D-like (1.5 MA, strongly shaped)', shape: { R0: 1.67, a: 0.67, kappa: 1.8, delta: 0.45 }, Ip: 1.5, B0: 2.0, alpha: 2, gamma: 1.2, betaP: 1.0, note: 'Elongated, triangular plasma of a medium-size tokamak.' },
  { id: 'circular', name: 'Circular, large aspect ratio', shape: { R0: 3.0, a: 0.6, kappa: 1, delta: 0 }, Ip: 1.0, B0: 2.5, alpha: 2, gamma: 1, betaP: 0.3, note: 'Round cross-section; compare q with the cylinder formula 2 pi a^2 B / (mu0 Ip R0).' },
  { id: 'st', name: 'Spherical tokamak (low aspect ratio)', shape: { R0: 0.85, a: 0.6, kappa: 2.0, delta: 0.45 }, Ip: 1.2, B0: 0.5, alpha: 2, gamma: 1.2, betaP: 0.5, note: 'Fat doughnut: strong Shafranov shift and a large poloidal field.' },
  { id: 'negd', name: 'Negative triangularity', shape: { R0: 1.67, a: 0.6, kappa: 1.4, delta: -0.4 }, Ip: 1.0, B0: 2.0, alpha: 2, gamma: 1.2, betaP: 0.8, note: 'The D is flipped: a reversed triangular shape.' },
  { id: 'solovev', name: "Solov'ev (flat profiles, exact solution)", shape: { R0: 1.7, a: 0.6, kappa: 1.6, delta: 0.3 }, Ip: 1.0, B0: 2.0, alpha: 2, gamma: 0, betaP: 0.5, note: "Both p' and FF' constant in psi: the analytic Solov'ev family, the classic check of Grad-Shafranov codes." },
  { id: 'lsn', name: 'Lower single-null-like (up-down asymmetric)', shape: { R0: 1.7, a: 0.6, kappa: 1.75, delta: 0.45, kappaU: 1.6, kappaL: 1.9, deltaU: 0.3, deltaL: 0.6 }, Ip: 1.2, B0: 2.0, alpha: 2, gamma: 1.2, betaP: 0.8, note: 'The lower half is taller and more pointed than the upper half, as in a plasma with its X-point at the bottom (here a closed shape with no X-point); the magnetic axis sits a little below the midplane.' },
  { id: 'indep', name: 'Peaked pressure, flat-ish FF\u2032 (separate profiles)', shape: { R0: 1.67, a: 0.67, kappa: 1.6, delta: 0.35 }, Ip: 1.5, B0: 2.0, alpha: 2, gamma: 2, betaP: 0.8, F: { alpha: 2, gamma: 1, poly: [1, -0.4] }, note: 'p\u2032 follows (1 \u2212 \u03c8\u2099\u00b2)\u00b2 while FF\u2032 is the straight line 1 \u2212 0.4 \u03c8\u2099: the pressure is peaked and the current is broader than in the one-profile examples.' },
];

/** Flux-surface outlines: for each level of psi_n, one closed curve found by marching along rays from the magnetic axis. */
export function contours(eq: Eq, levels: number[], nth = 180): { level: number; pts: Pt[] }[] {
  const G = eq.grid, xe = extendedPsiN(eq), rmax = Math.max(...G.poly.map(([r, z]) => Math.hypot(r - eq.Raxis, z - eq.Zaxis))) * 1.05, nr = 700, dr = rmax / nr;
  const out = levels.map((level) => ({ level, pts: [] as Pt[] }));
  for (let k = 0; k < nth; k++) {
    const th = (2 * Math.PI * k) / nth, c = Math.cos(th), s = Math.sin(th); let prev = 0, li = 0;
    for (let m = 1; m <= nr && li < levels.length; m++) {
      const r = m * dr, x = bilinear(G, xe, eq.Raxis + r * c, eq.Zaxis + r * s); if (!Number.isFinite(x)) break;
      while (li < levels.length && x >= levels[li]) { const t = x > prev ? (levels[li] - prev) / (x - prev) : 1, rr = r - dr + t * dr; out[li].pts.push([eq.Raxis + rr * c, eq.Zaxis + rr * s]); li++; }
      prev = x;
    }
  }
  return out;
}
