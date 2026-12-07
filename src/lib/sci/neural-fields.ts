// Neural fields: reaction-diffusion (Gray-Scott) on a flat torus, a donut surface and a sphere,
// Lenia (continuous cellular automaton) and the Amari neural field. Plain TypeScript, no DOM.

/** Small seeded random numbers (mulberry32), so a run can be repeated exactly. */
export function rng(seed: number): () => number {
  let a = (seed >>> 0) || 1;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export function gauss(r: () => number): number { let u = 0; while (u === 0) u = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * r()); }

/** In-place radix-2 FFT of length n (a power of two). */
export function fft(re: Float64Array, im: Float64Array, inverse = false, off = 0, n = re.length, stride = 1) {
  // gather to contiguous scratch for speed with strides
  const xr = new Float64Array(n), xi = new Float64Array(n);
  for (let i = 0; i < n; i++) { xr[i] = re[off + i * stride]; xi[i] = im[off + i * stride]; }
  for (let i = 1, j = 0; i < n; i++) { let bit = n >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit; if (i < j) { let t = xr[i]; xr[i] = xr[j]; xr[j] = t; t = xi[i]; xi[i] = xi[j]; xi[j] = t; } }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = (2 * Math.PI / len) * (inverse ? 1 : -1), wr = Math.cos(ang), wi = Math.sin(ang), half = len >> 1;
    for (let i = 0; i < n; i += len) {
      let cr = 1, ci = 0;
      for (let k = 0; k < half; k++) {
        const a = i + k, b = a + half; const tr = xr[b] * cr - xi[b] * ci, ti = xr[b] * ci + xi[b] * cr;
        xr[b] = xr[a] - tr; xi[b] = xi[a] - ti; xr[a] += tr; xi[a] += ti;
        const nr = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = nr;
      }
    }
  }
  const s = inverse ? 1 / n : 1;
  for (let i = 0; i < n; i++) { re[off + i * stride] = xr[i] * s; im[off + i * stride] = xi[i] * s; }
}
/** 2D FFT of an n by n grid stored row by row. */
export function fft2(re: Float64Array, im: Float64Array, n: number, inverse = false) {
  for (let y = 0; y < n; y++) fft(re, im, inverse, y * n, n, 1);
  for (let x = 0; x < n; x++) fft(re, im, inverse, x, n, n);
}

// ---------------------------------------------------------------------------------------------
// Surfaces: every surface is a list of points with a few neighbours each and weights, so that
// (L u)_i = sum_j w_ij (u_j - u_i) is a Laplacian measured in "cell units" (one cell = the area of
// one point). The same reaction-diffusion code then runs on a wrap-around square, a donut or a sphere.
/** The flat 9-point stencil used by most Gray-Scott demos equals 0.3 times the true Laplacian in cell units; every surface uses the same factor so the same feed and kill numbers look alike everywhere. */
export const STENCIL = 0.3;
export type Surface = { name: string; n: number; k: number; nbr: Int32Array; w: Float64Array; pos: Float32Array; maxDiag: number; area: number; nx?: number; ny?: number; areaW?: Float64Array };

export function flatTorus(nx: number, ny = nx): Surface {
  const n = nx * ny, k = 8, nbr = new Int32Array(n * k), w = new Float64Array(n * k), pos = new Float32Array(n * 3);
  const o: [number, number, number][] = [[1, 0, 0.2], [-1, 0, 0.2], [0, 1, 0.2], [0, -1, 0.2], [1, 1, 0.05], [-1, 1, 0.05], [1, -1, 0.05], [-1, -1, 0.05]];
  for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) {
    const i = y * nx + x; pos[i * 3] = x; pos[i * 3 + 1] = y;
    for (let m = 0; m < k; m++) { nbr[i * k + m] = ((y + o[m][1] + ny) % ny) * nx + ((x + o[m][0] + nx) % nx); w[i * k + m] = o[m][2]; }
  }
  return { name: 'Flat torus', n, k, nbr, w, pos, maxDiag: 1, area: n, nx, ny };
}

/** Donut surface (major radius R, minor radius r), finite-volume Laplace-Beltrami operator. */
export function donut(nth: number, nph: number, R = 2, r = 1): Surface {
  const n = nth * nph, k = 4, nbr = new Int32Array(n * k), w = new Float64Array(n * k), pos = new Float32Array(n * 3), areaW = new Float64Array(n);
  const dth = 2 * Math.PI / nth, dph = 2 * Math.PI / nph, area = 4 * Math.PI * Math.PI * R * r, h2 = STENCIL * area / n;
  let maxDiag = 0;
  for (let a = 0; a < nth; a++) {
    const th = a * dth, rho = R + r * Math.cos(th), rp = R + r * Math.cos(th + dth / 2), rm = R + r * Math.cos(th - dth / 2);
    for (let b = 0; b < nph; b++) {
      const i = a * nph + b, ph = b * dph;
      pos[i * 3] = rho * Math.cos(ph); pos[i * 3 + 1] = rho * Math.sin(ph); pos[i * 3 + 2] = r * Math.sin(th);
      areaW[i] = r * rho * dth * dph;
      const cth = h2 / (r * r * rho * dth * dth), cph = h2 / (rho * rho * dph * dph);
      const ids = [((a + 1) % nth) * nph + b, ((a - 1 + nth) % nth) * nph + b, a * nph + (b + 1) % nph, a * nph + (b - 1 + nph) % nph];
      const ws = [cth * rp, cth * rm, cph, cph];
      for (let m = 0; m < 4; m++) { nbr[i * k + m] = ids[m]; w[i * k + m] = ws[m]; }
      maxDiag = Math.max(maxDiag, ws[0] + ws[1] + ws[2] + ws[3]);
    }
  }
  return { name: 'Donut', n, k, nbr, w, pos, maxDiag, area, nx: nph, ny: nth, areaW };
}

/** Sphere: Fibonacci points joined to their nearest neighbours (Gaussian weights), scaled so the Laplacian of l = 1 harmonics comes out right. */
export function sphere(n: number, k = 12, bw = 0.5): Surface {
  const pos = new Float32Array(n * 3), ga = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) { const z = 1 - 2 * (i + 0.5) / n, rr = Math.sqrt(1 - z * z), ph = i * ga; pos[i * 3] = rr * Math.cos(ph); pos[i * 3 + 1] = rr * Math.sin(ph); pos[i * 3 + 2] = z; }
  const nbr = new Int32Array(n * k), w = new Float64Array(n * k), h2 = 4 * Math.PI / n;
  // neighbours by z-sorted window search (points are ordered by z already)
  const win = Math.ceil(8 * Math.sqrt(n)) + 20;
  const dist = new Float64Array(2 * win + 1), idx = new Int32Array(2 * win + 1);
  for (let i = 0; i < n; i++) {
    let m = 0;
    for (let j = Math.max(0, i - win); j <= Math.min(n - 1, i + win); j++) { if (j === i) continue; const dx = pos[i * 3] - pos[j * 3], dy = pos[i * 3 + 1] - pos[j * 3 + 1], dz = pos[i * 3 + 2] - pos[j * 3 + 2]; dist[m] = dx * dx + dy * dy + dz * dz; idx[m] = j; m++; }
    // partial selection of the k smallest
    for (let a = 0; a < k; a++) { let b = a; for (let c = a + 1; c < m; c++) if (dist[c] < dist[b]) b = c; let t = dist[a]; dist[a] = dist[b]; dist[b] = t; const u = idx[a]; idx[a] = idx[b]; idx[b] = u; }
    let s = 0; const sg2 = bw * h2;
    for (let a = 0; a < k; a++) { nbr[i * k + a] = idx[a]; const g = Math.exp(-dist[a] / (2 * sg2)); w[i * k + a] = g; s += g; }
    for (let a = 0; a < k; a++) w[i * k + a] /= s;
  }
  const S: Surface = { name: 'Sphere', n, k, nbr, w, pos, maxDiag: 1, area: 4 * Math.PI };
  // calibrate with u = z (l = 1): exact Laplacian is -2 z; in cell units that is -2 h2 z
  const z = new Float64Array(n), out = new Float64Array(n); for (let i = 0; i < n; i++) z[i] = pos[i * 3 + 2];
  applyLap(S, z, out); let num = 0, den = 0; for (let i = 0; i < n; i++) { num += out[i] * z[i]; den += z[i] * z[i]; }
  const kappa = (-2 * STENCIL * h2 * den) / num; for (let i = 0; i < n * k; i++) w[i] *= kappa;
  let md = 0; for (let i = 0; i < n; i++) { let d = 0; for (let a = 0; a < k; a++) d += w[i * k + a]; md = Math.max(md, d); } S.maxDiag = md;
  return S;
}
export function applyLap(S: Surface, u: ArrayLike<number>, out: Float64Array | Float32Array) {
  const { n, k, nbr, w } = S;
  for (let i = 0; i < n; i++) { let s = 0; const ui = u[i], b = i * k; for (let m = 0; m < k; m++) s += w[b + m] * (u[nbr[b + m]] - ui); out[i] = s; }
}

// ---------------------------------------------------------------------------------------------
// Gray-Scott
export type GSParams = { F: number; k: number; Du: number; Dv: number; dt: number };
export const GS_PRESETS: Record<string, { F: number; k: number; label: string }> = {
  spots: { F: 0.03, k: 0.062, label: 'Solitons (steady spots)' },
  mitosis: { F: 0.0367, k: 0.0649, label: 'Mitosis (spots that split)' },
  coral: { F: 0.0545, k: 0.062, label: 'Coral (branching)' },
  maze: { F: 0.029, k: 0.057, label: 'Maze' },
  worms: { F: 0.04, k: 0.06, label: 'Worms and stripes' },
};
export class GrayScott {
  U: Float64Array; V: Float64Array; Lu: Float64Array; Lv: Float64Array; t = 0; steps = 0; blown = false;
  S: Surface; p: GSParams;
  constructor(S: Surface, p: GSParams = { F: 0.0367, k: 0.0649, Du: 1, Dv: 0.5, dt: 1 }) {
    this.S = S; this.p = p;
    this.U = new Float64Array(S.n).fill(1); this.V = new Float64Array(S.n); this.Lu = new Float64Array(S.n); this.Lv = new Float64Array(S.n);
  }
  /** The biggest time step that keeps plain diffusion stable on this surface. */
  stableDt() { return Math.min(...[this.p.Du, this.p.Dv].map((d) => (d > 0 ? 1.95 / (2 * this.S.maxDiag * d) : Infinity)), Infinity); }
  seed(seed = 1, blobs = 6, depth = 3, noise = 0.02) {
    const r = rng(seed), { S } = this; this.U.fill(1); this.V.fill(0); this.t = 0; this.steps = 0; this.blown = false;
    const mark = new Int32Array(S.n);
    for (let b = 0; b < blobs; b++) {
      const c = Math.floor(r() * S.n); let front = [c]; mark.fill(-1); mark[c] = 0; const seen = [c];
      for (let d = 0; d < depth; d++) { const nx: number[] = []; for (const i of front) for (let m = 0; m < S.k; m++) { const j = S.nbr[i * S.k + m]; if (mark[j] < 0) { mark[j] = d + 1; nx.push(j); seen.push(j); } } front = nx; }
      for (const i of seen) { this.U[i] = 0.5; this.V[i] = 0.25; }
    }
    for (let i = 0; i < S.n; i++) { this.U[i] = Math.max(0, Math.min(1, this.U[i] + noise * (r() - 0.5))); this.V[i] = Math.max(0, Math.min(1, this.V[i] + noise * (r() - 0.5) * (this.V[i] > 0 ? 1 : 0))); }
  }
  /** Advance by about `time` units of time using as many safe sub-steps as needed. Returns the number of steps taken. */
  advance(time: number): number {
    const h = this.forceBig ? this.p.dt : Math.min(this.p.dt, this.stableDt()); const ns = Math.max(1, Math.round(time / h));
    for (let s = 0; s < ns; s++) this.step(h);
    return ns;
  }
  forceBig = false;
  step(dt: number) {
    const { S, p, U, V, Lu, Lv } = this; applyLap(S, U, Lu); applyLap(S, V, Lv);
    const { F, k, Du, Dv } = p; let bad = false;
    for (let i = 0; i < S.n; i++) {
      const u = U[i], v = V[i], uvv = u * v * v;
      const nu = u + dt * (Du * Lu[i] - uvv + F * (1 - u)), nv = v + dt * (Dv * Lv[i] + uvv - (F + k) * v);
      U[i] = nu; V[i] = nv; if (!(Math.abs(nu) < 1e6 && Math.abs(nv) < 1e6)) bad = true;
    }
    this.t += dt; this.steps++; if (bad) this.blown = true;
  }
  sums() { let su = 0, sv = 0; for (let i = 0; i < this.S.n; i++) { su += this.U[i]; sv += this.V[i]; } return { u: su, v: sv }; }
  range() { let lo = Infinity, hi = -Infinity; for (let i = 0; i < this.S.n; i++) { const v = this.V[i]; if (v < lo) lo = v; if (v > hi) hi = v; } return { lo, hi }; }
  /** The uniform "reacting" steady states (u*, v*) with v* > 0 (they exist when 4 (F+k)^2 < F). */
  static fixedPoints(F: number, k: number): { u: number; v: number }[] {
    const out: { u: number; v: number }[] = [];
    // u v^2 = (F+k) v and F (1-u) = u v^2  ->  u = (F+k)/v,  v^2 (F+k)/v ... : F(1 - (F+k)/v) = (F+k) v  ->  (F+k) v^2 - F v + F (F+k) = 0
    const a = F + k, b = -F, c = F * (F + k), disc = b * b - 4 * a * c; if (disc < 0) return [];
    for (const s of [1, -1]) { const v = (-b + s * Math.sqrt(disc)) / (2 * a); out.push({ u: (F + k) / v, v }); }
    return out;
  }
  /** Number of separate blobs where v is above a level (spots, stripes) - counted on the surface graph. */
  blobs(level = 0.15): number {
    const { S, V } = this; const seen = new Uint8Array(S.n); let count = 0; const stack: number[] = [];
    for (let i = 0; i < S.n; i++) { if (seen[i] || V[i] <= level) continue; count++; seen[i] = 1; stack.push(i); while (stack.length) { const a = stack.pop()!; for (let m = 0; m < S.k; m++) { const j = S.nbr[a * S.k + m]; if (!seen[j] && V[j] > level) { seen[j] = 1; stack.push(j); } } } }
    return count;
  }
}

// ---------------------------------------------------------------------------------------------
// Lenia
export type LeniaParams = { R: number; mu: number; sigma: number; dt: number; beta: number[] };
export const LENIA_PRESETS: Record<string, { label: string; p: LeniaParams; note: string }> = {
  glider: { label: 'Drifting creature (μ 0.10, σ 0.015)', p: { R: 10, mu: 0.1, sigma: 0.015, dt: 0.1, beta: [1] }, note: 'A noisy blob settles into a lump that holds its mass and slowly wanders around the wrap-around world. Different seeds give different creatures.' },
  bubble: { label: 'Steady bubble (μ 0.15, σ 0.025)', p: { R: 10, mu: 0.15, sigma: 0.025, dt: 0.1, beta: [1] }, note: 'A wider growth window gives a calm bubble that keeps its size.' },
  rings: { label: 'Two-ring kernel (μ 0.10, σ 0.02)', p: { R: 12, mu: 0.1, sigma: 0.02, dt: 0.1, beta: [0.5, 1] }, note: 'A kernel with two rings, the inner one weaker, changes which shapes can survive.' },
  narrow: { label: 'Broken: μ too high (dies out)', p: { R: 10, mu: 0.4, sigma: 0.015, dt: 0.1, beta: [1] }, note: 'Cells only grow when about 40% of their neighbourhood is full, which a blob never reaches, so everything decays to zero.' },
  tight: { label: 'Broken: σ too narrow (dies out)', p: { R: 10, mu: 0.15, sigma: 0.002, dt: 0.1, beta: [1] }, note: 'The "happy" window is so thin that almost no cell lands in it, so the pattern fades.' },
  wide: { label: 'Broken: σ too wide (blurs)', p: { R: 10, mu: 0.15, sigma: 0.1, dt: 0.1, beta: [1] }, note: 'A very forgiving growth window lets every cell near any activity grow, so the blob swells into a big blurry disc with no fine structure.' },
  bigstep: { label: 'Broken: time step too big', p: { R: 10, mu: 0.1, sigma: 0.015, dt: 1, beta: [1] }, note: 'Time step 1 instead of 0.1: each update jumps over the narrow growth window, so the pattern flickers and dies.' },
};
export class Lenia {
  n: number; A: Float64Array; kre: Float64Array; kim: Float64Array; re: Float64Array; im: Float64Array; G: Float64Array; t = 0;
  p: LeniaParams;
  constructor(n: number, p: LeniaParams) { this.p = p; this.n = n; this.A = new Float64Array(n * n); this.kre = new Float64Array(n * n); this.kim = new Float64Array(n * n); this.re = new Float64Array(n * n); this.im = new Float64Array(n * n); this.G = new Float64Array(n * n); this.setKernel(); }
  static kernelValue(r: number, beta: number[]): number {
    if (r <= 0 || r >= 1) return 0; const B = beta.length, br = r * B, i = Math.min(B - 1, Math.floor(br)), f = br - i;
    if (f <= 0 || f >= 1) return 0; return beta[i] * Math.exp(4 - 4 / (4 * f * (1 - f)));
  }
  setKernel() {
    const { n, p } = this; const K = new Float64Array(n * n); let sum = 0;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const dx = x > n / 2 ? x - n : x, dy = y > n / 2 ? y - n : y; const v = Lenia.kernelValue(Math.hypot(dx, dy) / p.R, p.beta); K[y * n + x] = v; sum += v; }
    for (let i = 0; i < n * n; i++) { this.kre[i] = K[i] / (sum || 1); this.kim[i] = 0; }
    fft2(this.kre, this.kim, n, false);
  }
  static growth(u: number, mu: number, sigma: number) { return 2 * Math.exp(-((u - mu) * (u - mu)) / (2 * sigma * sigma)) - 1; }
  /** Neighbourhood sums K*A. */
  potential(): Float64Array {
    const { n, re, im, kre, kim } = this; re.set(this.A); im.fill(0); fft2(re, im, n, false);
    for (let i = 0; i < n * n; i++) { const a = re[i], b = im[i]; re[i] = a * kre[i] - b * kim[i]; im[i] = a * kim[i] + b * kre[i]; }
    fft2(re, im, n, true); return re;
  }
  step() {
    const P = this.potential(), { A, p } = this;
    for (let i = 0; i < A.length; i++) { const v = A[i] + p.dt * Lenia.growth(P[i], p.mu, p.sigma); A[i] = v < 0 ? 0 : v > 1 ? 1 : v; }
    this.t += p.dt;
  }
  /** A soft cone of noisy blobs in the middle (radius in cells, default 1.4 kernel radii): the usual way to start. */
  seed(seed = 1, radius = 1.4 * this.p.R) {
    const r = rng(seed), { n, A } = this; A.fill(0); this.t = 0; const c = n / 2;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const d = Math.hypot(x - c, y - c); A[y * n + x] = Math.max(0, 1 - d / radius) * (0.5 + 0.5 * r()); }
  }
  blob(cx: number, cy: number, rad: number, seed = 1) { const r = rng(seed + Math.floor(cx * 7 + cy * 13)), { n, A } = this; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const dx = Math.min(Math.abs(x - cx), n - Math.abs(x - cx)), dy = Math.min(Math.abs(y - cy), n - Math.abs(y - cy)); if (dx * dx + dy * dy < rad * rad) A[y * n + x] = r(); } }
  mass() { let s = 0; for (let i = 0; i < this.A.length; i++) s += this.A[i]; return s; }
}

// ---------------------------------------------------------------------------------------------
// Amari neural field:  tau u_t = -u + w * f(u) + h + I   with a "Mexican hat" kernel w (excite near, inhibit far)
export type AmariParams = { Ae: number; se: number; Ai: number; si: number; h: number; beta: number; theta: number; tau: number; dt: number };
export const AMARI_PRESETS: Record<string, { label: string; p: AmariParams; L1: number; note: string }> = {
  bump: { label: 'A bump that remembers', p: { Ae: 2, se: 1, Ai: 1.5, si: 2, h: -0.35, beta: 0, theta: 0, tau: 1, dt: 0.05 }, L1: 40, note: 'Press the field to give it a short push; a bump of activity forms and stays after the push is gone: a working memory.' },
  stripes: { label: 'Stripes (strong inhibition)', p: { Ae: 2.5, se: 1, Ai: 2.2, si: 1.6, h: 0.13, beta: 10, theta: 0.2, tau: 1, dt: 0.05 }, L1: 60, note: 'Excitation and inhibition almost cancel for a flat field, but not for a wiggle of the right width, so a regular row of bumps grows out of tiny noise (a Turing-type instability).' },
  weak: { label: 'Broken: too weak (dies away)', p: { Ae: 1, se: 1, Ai: 0.7, si: 2, h: -0.35, beta: 0, theta: 0, tau: 1, dt: 0.05 }, L1: 40, note: 'The self-excitation cannot beat the resting level, so every push fades away.' },
  runaway: { label: 'Broken: runaway (whole field fires)', p: { Ae: 2, se: 1, Ai: 0.7, si: 2, h: -0.35, beta: 0, theta: 0, tau: 1, dt: 0.05 }, L1: 40, note: 'With too little inhibition the active region grows until the whole field is on (like a seizure).' },
};
const sigmoid = (u: number, beta: number, th: number) => beta <= 0 ? (u > th ? 1 : 0) : 1 / (1 + Math.exp(-beta * (u - th)));
export class Amari {
  /** dim 1: n points on a ring of length L; dim 2: n by n square of side L. */
  u: Float64Array; I: Float64Array; wre: Float64Array; wim: Float64Array; re: Float64Array; im: Float64Array; t = 0; dx: number; dim: 1 | 2;
  n: number; L: number; p: AmariParams;
  constructor(n: number, L: number, p: AmariParams, dim: 1 | 2 = 1) {
    this.n = n; this.L = L; this.p = p; this.dim = dim; const N = dim === 1 ? n : n * n; this.dx = L / n;
    this.u = new Float64Array(N).fill(p.h); this.I = new Float64Array(N); this.wre = new Float64Array(N); this.wim = new Float64Array(N); this.re = new Float64Array(N); this.im = new Float64Array(N);
    this.setKernel();
  }
  w(d2: number) { const { Ae, se, Ai, si } = this.p; const c1 = this.dim === 1 ? 1 / (se * Math.sqrt(2 * Math.PI)) : 1 / (2 * Math.PI * se * se), c2 = this.dim === 1 ? 1 / (si * Math.sqrt(2 * Math.PI)) : 1 / (2 * Math.PI * si * si); return Ae * c1 * Math.exp(-d2 / (2 * se * se)) - Ai * c2 * Math.exp(-d2 / (2 * si * si)); }
  setKernel() {
    const { n, dx, dim } = this; this.wre.fill(0); this.wim.fill(0);
    if (dim === 1) { for (let x = 0; x < n; x++) { const d = (x > n / 2 ? x - n : x) * dx; this.wre[x] = this.w(d * d) * dx; } fft(this.wre, this.wim, false); }
    else { for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const a = (x > n / 2 ? x - n : x) * dx, b = (y > n / 2 ? y - n : y) * dx; this.wre[y * n + x] = this.w(a * a + b * b) * dx * dx; } fft2(this.wre, this.wim, n, false); }
  }
  step() {
    const { u, I, re, im, wre, wim, p, n, dim } = this; const N = u.length;
    for (let i = 0; i < N; i++) { re[i] = sigmoid(u[i], p.beta, p.theta); im[i] = 0; }
    if (dim === 1) fft(re, im, false); else fft2(re, im, n, false);
    for (let i = 0; i < N; i++) { const a = re[i], b = im[i]; re[i] = a * wre[i] - b * wim[i]; im[i] = a * wim[i] + b * wre[i]; }
    if (dim === 1) fft(re, im, true); else fft2(re, im, n, true);
    const k = p.dt / p.tau;
    for (let i = 0; i < N; i++) u[i] += k * (-u[i] + re[i] + p.h + I[i]);
    this.t += p.dt;
  }
  /** Width of the region where u > theta in a 1D field (the bump), in length units. */
  bumpWidth(): number { let c = 0; for (let i = 0; i < this.u.length; i++) if (this.u[i] > this.p.theta) c++; return c * this.dx; }
  /** Amari's bump-width equation W(a) = integral of w from 0 to a for the 1D Mexican hat (Heaviside rate): the bump of width a needs W(a) = -h. */
  static W(a: number, p: AmariParams): number { const e = (s: number, A: number) => A * 0.5 * erf(a / (Math.SQRT2 * s)); return e(p.se, p.Ae) - e(p.si, p.Ai); }
  /** Widths a > 0 with W(a) = -h, and whether each one is stable (W'(a) < 0). */
  static bumpSolutions(p: AmariParams, amax = 20): { a: number; stable: boolean }[] {
    const f = (a: number) => Amari.W(a, p) + p.h, out: { a: number; stable: boolean }[] = []; let prev = f(1e-6), pa = 1e-6;
    for (let a = 0.01; a <= amax; a += 0.01) { const v = f(a); if (prev * v < 0) { let lo = pa, hi = a; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (f(lo) * f(m) <= 0) hi = m; else lo = m; } const r = (lo + hi) / 2; const d = (f(r + 1e-5) - f(r - 1e-5)); out.push({ a: r, stable: d < 0 }); } prev = v; pa = a; }
    return out;
  }
}
/** Error function (Abramowitz-Stegun 7.1.26 refined by a series for small x). */
export function erf(x: number): number {
  const s = Math.sign(x), a = Math.abs(x); if (a < 3) { let t = a, sum = a; for (let n = 1; n < 80; n++) { t *= -a * a / n; const term = t / (2 * n + 1); sum += term; if (Math.abs(term) < 1e-17) break; } return s * 2 / Math.sqrt(Math.PI) * sum; }
  let t = 1 / (1 + 0.3275911 * a); const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-a * a); return s * y;
}
