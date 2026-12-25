// Classical density functional theory of a fluid in one dimension (planar slab geometry), in the browser.
// Units: the hard-core diameter is 1 and kT = 1 (energies in kT). The density profile rho(z) minimises the
// grand potential: rho(z) = exp(mu - V(z) - dF_ex/drho(z)), solved by Picard iteration with Anderson mixing.
// Functionals: exact hard rods (Percus 1976), Rosenfeld's fundamental measure theory (1989) and its White Bear
// versions (Roth et al. 2002; Hansen-Goos and Roth 2006) for hard spheres in planar geometry, plus a
// mean-field (van der Waals style) Lennard-Jones attraction with the hard core as reference.
export type Functional = 'rods' | 'rf' | 'wb' | 'wb2';
export type Right = 'bulk' | 'wall';
export interface Opts {
  functional: Functional;
  /** grid cells per hard-core diameter (even) */
  m: number;
  /** length of the slab, in diameters (distance between the wall plane z = 0 and the right end) */
  L: number;
  /** reservoir (bulk) density, rho d^3 (rods: rho d) */
  rhoB: number;
  /** what the right end is: the bulk reservoir, or a second hard wall (slit pore) */
  right: Right;
  /** attraction: strength of the mean-field Lennard-Jones tail, in units of epsilon/kT (0 = none) */
  attract?: { epsOverKT: number; sigmaOverD: number; rc: number };
  /** wall potential: 9-3 Lennard-Jones, epsW in kT; 0 = purely hard wall */
  epsW?: number;
  /** densities held beyond the left and right ends (free interface); default: left 0 (wall), right rhoB */
  padLeft?: number;
  padRight?: number;
  /** skip the left wall and exclusion (free interface between two bulk phases) */
  noWall?: boolean;
  tol?: number;
  maxIter?: number;
  init?: Float64Array;
}
const PI = Math.PI;

function sumSeries(x: number, coef: (k: number) => number, n = 60) { let s = 0, p = 1; for (let k = 0; k < n; k++) { s += coef(k) * p; p *= x; } return s; }
/** phi2 of White Bear mark II, with a series near n3 = 0 where the closed form loses digits. */
export function phi2(x: number): number {
  if (x < 0.1) return 6 * sumSeries(x, (j) => 1 / ((j + 3) * (j + 2)));
  return (6 * x - 3 * x * x + 6 * (1 - x) * Math.log(1 - x)) / (x * x * x);
}
/** phi3 of White Bear mark II. */
export function phi3(x: number): number {
  if (x < 0.1) {
    // numerator 6x - 9x^2 + 6x^3 + 6 (1 - x)^2 ln(1 - x) = sum c_k x^k, divided by 4 x^3
    const n = 64, c = new Float64Array(n + 3), L = (k: number) => (k >= 1 ? -1 / k : 0);
    for (let k = 0; k < n + 3; k++) c[k] = 6 * (L(k) - 2 * L(k - 1) + L(k - 2)) + (k === 1 ? 6 : k === 2 ? -9 : k === 3 ? 6 : 0);
    let s = 0, p = 1; for (let k = 3; k < n + 3; k++) { s += c[k] * p; p *= x; }
    return s / 4;
  }
  return (6 * x - 9 * x * x + 6 * x ** 3 + 6 * (1 - x) ** 2 * Math.log(1 - x)) / (4 * x ** 3);
}
/** phi3 of the original White Bear functional (gives the Carnahan-Starling pressure). */
export function phi3wb(x: number): number {
  if (x < 0.1) return sumWB(x);
  return (9 * x * x - 6 * x - 6 * (1 - x) ** 2 * Math.log(1 - x)) / (4 * x ** 3);
}
function sumWB(x: number) {
  const n = 64, c = new Float64Array(n + 3), L = (k: number) => (k >= 1 ? -1 / k : 0);
  for (let k = 0; k < n + 3; k++) c[k] = -6 * (L(k) - 2 * L(k - 1) + L(k - 2)) + (k === 1 ? -6 : k === 2 ? 9 : 0);
  let s = 0, p = 1; for (let k = 3; k < n + 3; k++) { s += c[k] * p; p *= x; }
  return s / 4;
}
function F2(f: Functional, x: number) {
  x = Math.min(x, 1 - 1e-7); return f === 'wb2' ? (1 + x * x * phi2(x) / 9) / (1 - x) : 1 / (1 - x); }
// The original White Bear third term is (n2^3 - 3 n2 nv2^2) * phi_WB / (24 pi (1-n3)^2) with phi_WB = 1 - 4 n3 phi3wb / 9 as well
function F3b(f: Functional, x: number) {
  x = Math.min(x, 1 - 1e-7);
  if (f === 'rf') return 1 / ((1 - x) * (1 - x));
  const p = f === 'wb' ? phi3wb(x) : phi3(x);
  return (1 - 4 * x * p / 9) / ((1 - x) * (1 - x));
}

export interface Grid { N: number; pad: number; dz: number; h: number; Kc: number }

/** Planar kernels for hard spheres of radius 1/2 on a grid with m cells per diameter. */
function kernels(m: number) {
  const h = m / 2, dz = 1 / m, R = 0.5, K = 2 * h + 1;
  const w3 = new Float64Array(K), w2 = new Float64Array(K), wv = new Float64Array(K), wb = new Float64Array(K);
  for (let k = -h; k <= h; k++) {
    const u = k * dz, t = Math.abs(k) === h ? 0.5 : 1;
    w3[k + h] = PI * (R * R - u * u) * dz * t; w2[k + h] = 2 * PI * R * dz * t; wv[k + h] = 2 * PI * u * dz * t; wb[k + h] = dz * t;
  }
  const s3 = w3.reduce((a, b) => a + b, 0), s2 = w2.reduce((a, b) => a + b, 0);
  for (let i = 0; i < K; i++) { w3[i] *= (4 * PI * R ** 3 / 3) / s3; w2[i] *= (4 * PI * R * R) / s2; }
  return { h, dz, R, K, w3, w2, wv, wb };
}

/** Mean-field Lennard-Jones tail integrated over the plane: phi(u) = 2 pi int_|u|^rc r u_att(r) dr, u_att = -eps for r < 2^(1/6) sigma (WCA split). */
export function attractionKernel(m: number, eps: number, sigma: number, rc: number): Float64Array {
  const dz = 1 / m, Kc = Math.round(rc / dz), out = new Float64Array(2 * Kc + 1), rmin = 2 ** (1 / 6) * sigma;
  const lj = (a: number, b: number) => 4 * eps * (sigma ** 12 * (a ** -10 - b ** -10) / 10 - sigma ** 6 * (a ** -4 - b ** -4) / 4);
  for (let k = -Kc; k <= Kc; k++) {
    const u = Math.max(Math.abs(k) * dz, 1e-9), t = Math.abs(k) === Kc ? 0.5 : 1;
    let v = 0;
    if (u < rc) {
      if (u < rmin) v = -eps * (rmin * rmin - u * u) / 2 + (rc > rmin ? lj(rmin, rc) : 0);
      else v = lj(u, rc);
    }
    out[k + Kc] = 2 * PI * v * dz * t;
  }
  return out;
}

export interface Ctx {
  o: Opts; N: number; pad: number; Ne: number; dz: number; h: number; Kc: number; K: ReturnType<typeof kernels>; att: Float64Array | null;
  V: Float64Array; allowed: Uint8Array; edge: number[];
  /** reference (reservoir) values */
  mu: number; P: number; rhoRef: number;
}

export function makeCtx(o: Opts): Ctx {
  const m = o.m % 2 ? o.m + 1 : o.m, K = kernels(m), dz = 1 / m, h = m / 2;
  const att = o.attract && o.attract.epsOverKT > 0 ? attractionKernel(m, o.attract.epsOverKT, o.attract.sigmaOverD, o.attract.rc) : null;
  const Kc = att ? (att.length - 1) / 2 : 0, pad = 2 * h + Kc + 2, N = Math.round(o.L * m) + 1;
  const V = new Float64Array(N), allowed = new Uint8Array(N).fill(1);
  for (let i = 0; i < N; i++) {
    const z = i * dz;
    if (!o.noWall) {
      if (z < 0.5 - 1e-9) allowed[i] = 0;
      else if (o.epsW && o.epsW > 0) { const s = 0.8 / z; V[i] += o.epsW * ((2 / 15) * s ** 9 - s ** 3); }
    }
    if (o.right === 'wall' && z > o.L - 0.5 + 1e-9) allowed[i] = 0;
    if (o.right === 'wall' && o.epsW && o.epsW > 0 && allowed[i]) { const s = 0.8 / Math.max(o.L - z, 0.5); V[i] += o.epsW * ((2 / 15) * s ** 9 - s ** 3); }
  }
  const edge: number[] = [];
  for (let i = 0; i < N; i++) if (allowed[i] && ((i > 0 && !allowed[i - 1]) || (i < N - 1 && !allowed[i + 1]))) edge.push(i);
  const ctx: Ctx = { o: { ...o, m }, N, pad, Ne: N + 2 * pad, dz, h, Kc, K, att, V, allowed, edge, mu: 0, P: 0, rhoRef: o.rhoB };
  const b = bulk(ctx, o.rhoB); ctx.mu = b.mu; ctx.P = b.P;
  return ctx;
}


/** Free-energy density and its three partial derivatives for one-component hard spheres of radius 1/2 (planar geometry, vector part nv = n_v2 z-component). */
function fmtPoint(f: Functional, n2: number, nv: number, n3: number) {
  n3 = Math.min(n3, 1 - 1e-6);
  const a = 1 - n3, ln = Math.log(a), f2 = F2(f, n3), f3 = F3b(f, n3);
  const A = (n2 * n2 - nv * nv) / (2 * PI), B = n2 ** 3 - 3 * n2 * nv * nv; // 4 pi R = 2 pi
  const ee = 1e-6, lo = Math.max(n3 - ee, 0), f2p = (F2(f, n3 + ee) - F2(f, lo)) / (n3 + ee - lo), f3p = (F3b(f, n3 + ee) - F3b(f, lo)) / (n3 + ee - lo);
  const n0 = n2 / PI; // n2 / (4 pi R^2)
  return {
    phi: -n0 * ln + f2 * A + f3 * B / (24 * PI),
    d2: -ln / PI + f2 * 2 * n2 / (2 * PI) + f3 * (3 * n2 * n2 - 3 * nv * nv) / (24 * PI),
    dv: -f2 * 2 * nv / (2 * PI) - f3 * 6 * n2 * nv / (24 * PI),
    d3: n0 / a + f2p * A + f3p * B / (24 * PI),
  };
}

/** Excess functional on an extended density array e (length Ne): returns the gradient g (length N) and optionally the free-energy density per cell. */
function excess(c: Ctx, e: Float64Array, g: Float64Array, phiOut?: Float64Array, attOut?: Float64Array, noEdge = false) {
  const { N, pad, h, dz, K, Kc, att, o } = c, f = o.functional;
  g.fill(0);
  // a wall edge is a jump in the density: its node counts half in every integral (trapezoid rule)
  const ew = c.edge.length && !noEdge ? e.slice() : e;
  if (!noEdge) for (const i of c.edge) ew[pad + i] *= 0.5;
  if (f === 'rods') {
    const M = N + 2 * h; // points whose weighted densities are needed: -h..N+h-1 relative to inner
    const dn0 = new Float64Array(M), dn1 = new Float64Array(M);
    for (let j = 0; j < M; j++) {
      const i = pad - h + j; // extended index
      let n1 = 0; for (let k = -h; k <= h; k++) n1 += ew[i + k] * K.wb[k + h];
      const n0 = 0.5 * (e[i + h] + e[i - h]);
      const q = Math.min(n1, 1 - 1e-12);
      dn0[j] = -Math.log(1 - q); dn1[j] = n0 / (1 - q);
      const inner = j - h; if (phiOut && inner >= 0 && inner < N) phiOut[inner] = -n0 * Math.log(1 - q);
    }
    for (let i = 0; i < N; i++) {
      const j = i + h; let s = 0.5 * (dn0[j - h] + dn0[j + h]);
      for (let k = -h; k <= h; k++) s += dn1[j - k] * K.wb[k + h];
      g[i] = s;
    }
  } else {
    const M = N + 2 * h;
    const d2 = new Float64Array(M), d3 = new Float64Array(M), dv = new Float64Array(M);
    for (let j = 0; j < M; j++) {
      const i = pad - h + j;
      let n3 = 0, n2 = 0, nv = 0;
      for (let k = -h; k <= h; k++) { const r = ew[i + k], q = k + h; n3 += r * K.w3[q]; n2 += r * K.w2[q]; nv += r * K.wv[q]; }
      const q = fmtPoint(f, n2, nv, n3);
      d2[j] = q.d2; dv[j] = q.dv; d3[j] = q.d3;
      const inner = j - h; if (phiOut && inner >= 0 && inner < N) phiOut[inner] = q.phi;
    }
    for (let i = 0; i < N; i++) {
      const j = i + h; let s = 0;
      for (let k = -h; k <= h; k++) { const q = k + h; s += d2[j - k] * K.w2[q] + d3[j - k] * K.w3[q] + dv[j - k] * K.wv[q]; }
      g[i] = s;
    }
  }
  if (att) {
    for (let i = 0; i < N; i++) {
      const ei = pad + i; let s = 0;
      for (let k = -Kc; k <= Kc; k++) s += ew[ei + k] * att[k + Kc];
      g[i] += s; if (attOut) attOut[i] = 0.5 * e[ei] * s; // free energy per unit length (the kernel already carries dz)
    }
  }
}

/** Bulk properties of the functional at a uniform density, computed with the same discretisation. */
export function bulk(c: Ctx, rho: number): { mu: number; P: number; phi: number; muEx: number } {
  const f = c.o.functional;
  let phi = 0, muEx = 0;
  if (f === 'rods') { const q = Math.min(rho, 1 - 1e-12); phi = -rho * Math.log(1 - q); muEx = -Math.log(1 - q) + rho / (1 - q); }
  else {
    const s3 = 4 * PI * 0.125 / 3, s2 = PI, q = fmtPoint(f, s2 * rho, 0, s3 * rho); // sums of the (normalised) kernels
    phi = q.phi; muEx = q.d2 * s2 + q.d3 * s3;
  }
  if (c.att) { let al = 0; for (let k = 0; k < c.att.length; k++) al += c.att[k]; phi += 0.5 * al * rho * rho; muEx += al * rho; }
  const mu = Math.log(rho) + muEx, P = rho * mu - (rho * (Math.log(rho) - 1) + phi);
  return { mu, P, phi, muEx };
}

export interface Result {
  z: Float64Array; rho: Float64Array; allowed: Uint8Array; iterations: number; residual: number; converged: boolean;
  mu: number; P: number; rhoB: number; omega: Float64Array;
  gamma: number; tension: number; contact: number; contactIdx: number; sumRule: number; contactTheory: number;
  Vz: Float64Array; pinShift: number;
}

export function solve(o: Opts, onProgress?: (it: number, res: number) => void): Result {
  const c = makeCtx(o), { N, pad, Ne } = c;
  const e = new Float64Array(Ne);
  const left = o.padLeft ?? 0, right = o.padRight ?? (o.right === 'bulk' ? o.rhoB : 0);
  for (let i = 0; i < pad; i++) e[i] = left;
  for (let i = pad + N; i < Ne; i++) e[i] = right;
  const x = new Float64Array(N);
  for (let i = 0; i < N; i++) x[i] = c.allowed[i] ? (o.init ? o.init[i] : (o.noWall ? left + (right - left) * 0.5 * (1 + Math.tanh((i / (N - 1) - 0.5) * o.L / 1.5)) : o.rhoB)) : 0;
  let pinShift = 0;
  const g = new Float64Array(N), T = (r: Float64Array, out: Float64Array) => {
    for (let i = 0; i < N; i++) e[pad + i] = r[i];
    excess(c, e, g);
    // a free interface can slide along z: pin its middle node to the mean of the two bulk densities by adjusting mu
    let shift = 0;
    if (o.noWall) { const mid = N >> 1, target = 0.5 * (left + right); shift = Math.log(target) - (c.mu - c.V[mid] - g[mid]); pinShift = shift; }
    for (let i = 0; i < N; i++) out[i] = c.allowed[i] ? Math.exp(Math.min(50, c.mu + shift - c.V[i] - g[i])) : 0;
  };
  const tol = o.tol ?? 1e-9, maxIter = o.maxIter ?? 3000, depth = 6; let beta = 0.1, best = Infinity, sinceBest = 0;
  const hx: Float64Array[] = [], hf: Float64Array[] = [];
  let x0 = x.slice(), fx = new Float64Array(N), tx = new Float64Array(N), res = 1, it = 0;
  for (; it < maxIter; it++) {
    T(x0, tx);
    let mx = 0; for (let i = 0; i < N; i++) { fx[i] = tx[i] - x0[i]; mx = Math.max(mx, Math.abs(fx[i]) / (o.rhoB || 1)); }
    res = mx; if (onProgress && it % 50 === 0) onProgress(it, res);
    if (!(res === res)) break;
    if (res < tol) break;
    if (res < best * 0.98) { best = res; sinceBest = 0; } else if (++sinceBest > 40 && beta > 0.004) { beta *= 0.5; sinceBest = 0; best = res; hx.length = 0; hf.length = 0; }
    hx.push(x0.slice()); hf.push(fx.slice());
    if (hx.length > depth + 1) { hx.shift(); hf.shift(); }
    const mk = hx.length - 1;
    let xn: Float64Array;
    if (mk === 0) { xn = x0.map((v, i) => v + beta * fx[i]); }
    else {
      // least squares for the mixing coefficients: minimise |f_k - sum gamma_j (f_k - f_j)|
      const dF: Float64Array[] = [], dX: Float64Array[] = [];
      for (let j = 0; j < mk; j++) { dF.push(hf[mk].map((v, i) => v - hf[j][i])); dX.push(hx[mk].map((v, i) => v - hx[j][i])); }
      const A = dF.map((a) => dF.map((b) => { let s = 0; for (let i = 0; i < N; i++) s += a[i] * b[i]; return s; }));
      const rhs = dF.map((a) => { let s = 0; for (let i = 0; i < N; i++) s += a[i] * hf[mk][i]; return s; });
      for (let i = 0; i < mk; i++) A[i][i] += 1e-14 * (A[i][i] + 1e-30);
      const gam = solveSmall(A, rhs);
      xn = hx[mk].map((v, i) => v + beta * hf[mk][i]);
      for (let j = 0; j < mk; j++) for (let i = 0; i < N; i++) xn[i] -= gam[j] * (dX[j][i] + beta * dF[j][i]);
    }
    for (let i = 0; i < N; i++) { if (!c.allowed[i]) xn[i] = 0; else if (!(xn[i] > 1e-300)) xn[i] = 1e-300; else if (xn[i] > 40) xn[i] = 40; }
    x0 = xn;
  }
  const rho = x0, z = new Float64Array(N), omega = new Float64Array(N);
  for (let i = 0; i < N; i++) z[i] = i * c.dz;
  // grand potential density and integrals
  for (let i = 0; i < N; i++) e[pad + i] = rho[i];
  const gg = new Float64Array(N), ph = new Float64Array(N), at = new Float64Array(N);
  excess(c, e, gg, ph, at);
  let gamma = 0, tension = 0;
  for (let i = 0; i < N; i++) {
    const r = rho[i], w = (i === 0 || i === N - 1 || c.edge.includes(i)) ? 0.5 : 1;
    omega[i] = (r > 0 ? r * (Math.log(r) - 1) : 0) + ph[i] + at[i] + r * (c.V[i] - c.mu);
    gamma += w * (r - (o.noWall ? 0 : o.rhoB)) * c.dz;
    tension += w * (omega[i] + c.P) * c.dz;
  }
  // contact value at the wall and the contact theorem
  let ci = 0; while (ci < N && !c.allowed[ci]) ci++;
  const contact = rho[ci];
  // sum rule check for hard walls: rho(contact) = beta P (one wall + bulk)
  const sumRule = contact / c.P;
  return { pinShift, z, rho, allowed: c.allowed, iterations: it, residual: res, converged: res < tol, mu: c.mu, P: c.P, rhoB: o.rhoB, omega, gamma, tension, contact, contactIdx: ci, sumRule, contactTheory: c.P, Vz: c.V };
}

function solveSmall(A: number[][], b: Float64Array | number[]): number[] {
  const n = b.length, M = A.map((r, i) => [...r, b[i]]);
  for (let i = 0; i < n; i++) {
    let p = i; for (let r = i + 1; r < n; r++) if (Math.abs(M[r][i]) > Math.abs(M[p][i])) p = r;
    [M[i], M[p]] = [M[p], M[i]];
    if (Math.abs(M[i][i]) < 1e-300) { M[i][i] = 1e-300; }
    for (let r = i + 1; r < n; r++) { const f = M[r][i] / M[i][i]; for (let k = i; k <= n; k++) M[r][k] -= f * M[i][k]; }
  }
  const x = new Array(n).fill(0);
  for (let i = n - 1; i >= 0; i--) { let s = M[i][n]; for (let k = i + 1; k < n; k++) s -= M[i][k] * x[k]; x[i] = s / M[i][i]; }
  return x;
}

/** Continuum bulk equations of state (for comparison). Packing fraction eta = pi rho / 6 for spheres. */
export function pressureHS(f: Functional, rho: number): number {
  if (f === 'rods') return rho / (1 - rho);
  const eta = PI * rho / 6;
  if (f === 'rf') return rho * (1 + eta + eta * eta) / (1 - eta) ** 3;
  return rho * (1 + eta + eta * eta - eta ** 3) / (1 - eta) ** 3;
}
export function muExHS(f: Functional, rho: number): number {
  if (f === 'rods') return -Math.log(1 - rho) + rho / (1 - rho);
  const eta = PI * rho / 6, a = 1 - eta;
  if (f === 'rf') return -Math.log(a) + (eta * (14 - 13 * eta + 5 * eta * eta)) / (2 * a ** 3);
  return eta * (8 - 9 * eta + 3 * eta * eta) / (a ** 3);
}

/** Exact hard-rod profile at a hard wall (Percus; Tonks gas): sum of gamma densities. rho_b d < 1. */
export function rodWallExact(z: number, rhoB: number): number {
  const lam = rhoB / (1 - rhoB); // beta P
  let s = 0;
  for (let n = 1; n < 400; n++) {
    const x = z - 0.5 - (n - 1);
    if (x < 0) break;
    // gamma(n, rate lam) pdf
    let lg = 0; for (let k = 2; k < n; k++) lg += Math.log(k);
    s += Math.exp(n * Math.log(lam) + (n - 1) * Math.log(Math.max(x, 1e-300)) - lam * x - lg);
  }
  return s;
}

/** Mean-field bulk equation of state of the hard-core + LJ-tail fluid: finds the vapour-liquid coexistence by a Maxwell construction. */
export function coexistence(c: Ctx, rhoMax = 0.9): { rhoV: number; rhoL: number; P: number; mu: number } | null {
  const n = 600, rs: number[] = [], Ps: number[] = [];
  for (let i = 1; i <= n; i++) { const r = rhoMax * i / n; rs.push(r); Ps.push(bulk(c, r).P); }
  // spinodals: where P(rho) stops increasing
  let i1 = -1, i2 = -1;
  for (let i = 1; i < n - 1; i++) {
    if (i1 < 0 && Ps[i + 1] < Ps[i] && Ps[i] > Ps[i - 1]) i1 = i;
    else if (i1 >= 0 && i2 < 0 && Ps[i + 1] > Ps[i] && Ps[i] < Ps[i - 1]) { i2 = i; break; }
  }
  if (i1 < 0 || i2 < 0) return null;
  const branch = (p: number, lo: number, hi: number, rising: boolean) => {
    let a = lo, b = hi;
    for (let k = 0; k < 60; k++) { const mid = (a + b) / 2, v = bulk(c, mid).P; if ((v < p) === rising) a = mid; else b = mid; }
    return (a + b) / 2;
  };
  let pa = Ps[i2] + 1e-12, pb = Ps[i1] - 1e-12;
  if (pa < 0) pa = 1e-12;
  const dmu = (p: number) => { const v = branch(p, 1e-9, rs[i1], true), l = branch(p, rs[i2], rhoMax, true); return { v, l, d: bulk(c, v).mu - bulk(c, l).mu }; };
  let lo = pa, hi = pb;
  if (lo >= hi) return null;
  for (let k = 0; k < 60; k++) { const mid = (lo + hi) / 2, d = dmu(mid).d; if (d > 0) hi = mid; else lo = mid; }
  const r = dmu((lo + hi) / 2);
  return { rhoV: r.v, rhoL: r.l, P: bulk(c, r.v).P, mu: bulk(c, r.v).mu };
}

/** Test hook: total excess free energy (per area) and its gradient for a given inner density. */
export function _excessTest(o: Opts, rho: Float64Array, pad: number[]) {
  const c = makeCtx(o), e = new Float64Array(c.Ne), g = new Float64Array(c.N), ph = new Float64Array(c.N), at = new Float64Array(c.N);
  for (let i = 0; i < c.pad; i++) e[i] = pad[0];
  for (let i = c.pad + c.N; i < c.Ne; i++) e[i] = pad[1];
  for (let i = 0; i < c.N; i++) e[c.pad + i] = rho[i];
  excess(c, e, g, ph, at);
  let F = 0; for (let i = 0; i < c.N; i++) F += (ph[i] + at[i]) * c.dz;
  return { F, g, N: c.N, dz: c.dz };
}

/** Vapour density whose pressure is P (the low-density branch). */
export function vapourAt(c: Ctx, P: number): number | null {
  let lo = 1e-9, hi = 0.5;
  // first density where the pressure stops rising
  let prev = bulk(c, hi / 600).P, top = hi;
  for (let i = 2; i <= 600; i++) { const r = hi * i / 600, p = bulk(c, r).P; if (p < prev) { top = r - hi / 600; break; } prev = p; }
  hi = top; if (bulk(c, hi).P < P) return null;
  for (let k = 0; k < 60; k++) { const mid = (lo + hi) / 2; if (bulk(c, mid).P < P) lo = mid; else hi = mid; }
  return (lo + hi) / 2;
}
