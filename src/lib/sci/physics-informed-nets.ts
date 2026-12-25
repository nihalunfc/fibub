// PINN playground: a tiny tanh network with hand-written forward and backward passes that carry first and
// second derivatives with respect to the inputs ("jets"), so a differential-equation residual can be trained on.
// Plain TypeScript, no DOM, no dependencies.

export function rng(seed: number): () => number {
  let a = (seed >>> 0) || 1;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export type Net = { sizes: number[]; W: Float64Array[]; b: Float64Array[] };
export function initNet(sizes: number[], rand: () => number): Net {
  const W: Float64Array[] = [], b: Float64Array[] = [];
  for (let l = 0; l < sizes.length - 1; l++) { const nin = sizes[l], nout = sizes[l + 1], a = Math.sqrt(6 / (nin + nout)); const w = new Float64Array(nin * nout); for (let i = 0; i < w.length; i++) w[i] = (2 * rand() - 1) * a; W.push(w); b.push(new Float64Array(nout)); }
  return { sizes, W, b };
}
export const paramCount = (n: Net) => n.W.reduce((a, w) => a + w.length, 0) + n.b.reduce((a, w) => a + w.length, 0);
export function cloneNet(n: Net): Net { return { sizes: n.sizes.slice(), W: n.W.map((w) => Float64Array.from(w)), b: n.b.map((w) => Float64Array.from(w)) }; }

/** Cache for one sample: for each layer l, the value, first and second input-derivatives of its pre-activation and output. */
export type Cache = { d: number; h: Float64Array[][]; z: Float64Array[][] };
// channel 0 = value, 1..d = d/dx_a, d+1..2d = d2/dx_a2
export function makeCache(net: Net): Cache {
  const d = net.sizes[0], C = 1 + 2 * d, h: Float64Array[][] = [], z: Float64Array[][] = [];
  for (let l = 0; l < net.sizes.length; l++) { h.push(Array.from({ length: C }, () => new Float64Array(net.sizes[l]))); z.push(Array.from({ length: C }, () => new Float64Array(net.sizes[l]))); }
  return { d, h, z };
}
export type Jet = { u: number; ua: number[]; uaa: number[] };
export function forwardJet(net: Net, x: ArrayLike<number>, c: Cache): Jet {
  const d = c.d, C = 1 + 2 * d, L = net.sizes.length - 1;
  for (let k = 0; k < C; k++) c.h[0][k].fill(0); for (let i = 0; i < d; i++) { c.h[0][0][i] = x[i]; c.h[0][1 + i][i] = 1; }
  for (let l = 0; l < L; l++) {
    const nin = net.sizes[l], nout = net.sizes[l + 1], W = net.W[l], b = net.b[l];
    for (let k = 0; k < C; k++) { const hin = c.h[l][k], zo = c.z[l + 1][k]; for (let o = 0; o < nout; o++) { let s = k === 0 ? b[o] : 0; const row = o * nin; for (let i = 0; i < nin; i++) s += W[row + i] * hin[i]; zo[o] = s; } }
    const z0 = c.z[l + 1][0];
    if (l < L - 1) {
      for (let o = 0; o < nout; o++) {
        const s = Math.tanh(z0[o]), s1 = 1 - s * s, s2 = -2 * s * s1; c.h[l + 1][0][o] = s;
        for (let a = 0; a < d; a++) { const za = c.z[l + 1][1 + a][o], zaa = c.z[l + 1][1 + d + a][o]; c.h[l + 1][1 + a][o] = s1 * za; c.h[l + 1][1 + d + a][o] = s2 * za * za + s1 * zaa; }
      }
    } else for (let k = 0; k < C; k++) c.h[l + 1][k].set(c.z[l + 1][k]);
  }
  const out = c.h[L]; return { u: out[0][0], ua: Array.from({ length: d }, (_, a) => out[1 + a][0]), uaa: Array.from({ length: d }, (_, a) => out[1 + d + a][0]) };
}
/** Backward pass: cotangents (gu, gua, guaa) of the three outputs; adds to dW, db. */
export function backwardJet(net: Net, c: Cache, gu: number, gua: number[], guaa: number[], dW: Float64Array[], db: Float64Array[]) {
  const d = c.d, C = 1 + 2 * d, L = net.sizes.length - 1;
  let gz: Float64Array[] = Array.from({ length: C }, (_, k) => Float64Array.of(k === 0 ? gu : k <= d ? gua[k - 1] : guaa[k - 1 - d]));
  for (let l = L - 1; l >= 0; l--) {
    const nin = net.sizes[l], nout = net.sizes[l + 1], W = net.W[l];
    for (let o = 0; o < nout; o++) db[l][o] += gz[0][o];
    for (let k = 0; k < C; k++) { const hin = c.h[l][k], g = gz[k]; for (let o = 0; o < nout; o++) { const go = g[o]; if (go === 0) continue; const row = o * nin; for (let i = 0; i < nin; i++) dW[l][row + i] += go * hin[i]; } }
    if (l === 0) break;
    const gh: Float64Array[] = Array.from({ length: C }, () => new Float64Array(nin));
    for (let k = 0; k < C; k++) { const g = gz[k], out = gh[k]; for (let o = 0; o < nout; o++) { const go = g[o]; if (go === 0) continue; const row = o * nin; for (let i = 0; i < nin; i++) out[i] += W[row + i] * go; } }
    // through the tanh of layer l (output index l of the cache)
    const ngz: Float64Array[] = Array.from({ length: C }, () => new Float64Array(nin)); const z0 = c.z[l][0];
    for (let i = 0; i < nin; i++) {
      const s = Math.tanh(z0[i]), s1 = 1 - s * s, s2 = -2 * s * s1, s3 = s1 * (6 * s * s - 2);
      let gzv = gh[0][i] * s1;
      for (let a = 0; a < d; a++) {
        const za = c.z[l][1 + a][i], zaa = c.z[l][1 + d + a][i], gsa = gh[1 + a][i], gsaa = gh[1 + d + a][i];
        gzv += gsa * s2 * za + gsaa * (s3 * za * za + s2 * zaa);
        ngz[1 + a][i] = gsa * s1 + gsaa * 2 * s2 * za; ngz[1 + d + a][i] = gsaa * s1;
      }
      ngz[0][i] = gzv;
    }
    gz = ngz;
  }
}

// ---------------------------------------------------------------------------------------------
// Problems
export type Cond = { x: number[]; kind: 'u' | 'ua'; axis?: number; value: number };
export type Residual = { r: number; du: number; dua: number[]; duaa: number[] };
export type Problem = {
  id: string; name: string; dim: 1 | 2; lo: number[]; hi: number[];
  residual: (x: number[], j: Jet) => Residual; conds: (rand: () => number, n: number) => Cond[]; exact: (x: number[]) => number; text: string;
};
export type ProbParams = { lambda: number; omega: number; gamma: number; D: number; mode: number; T: number };
export const defaultParams: ProbParams = { lambda: 1, omega: 2, gamma: 0, D: 0.1, mode: 1, T: 2 };

export function decayProblem(p: ProbParams): Problem {
  return { id: 'decay', name: "y' = −λ y", dim: 1, lo: [0], hi: [p.T], text: `y′ = −${p.lambda}·y,  y(0) = 1,  0 ≤ t ≤ ${p.T}`,
    residual: (x, j) => ({ r: j.ua[0] + p.lambda * j.u, du: p.lambda, dua: [1], duaa: [0] }),
    conds: () => [{ x: [0], kind: 'u', value: 1 }], exact: (x) => Math.exp(-p.lambda * x[0]) };
}
export function oscillatorProblem(p: ProbParams): Problem {
  const { omega: w, gamma: g } = p; const wd = Math.sqrt(Math.max(w * w - g * g / 4, 0));
  const exact = (x: number[]) => { const t = x[0]; if (g === 0) return Math.cos(w * t); if (wd > 0) return Math.exp(-g * t / 2) * (Math.cos(wd * t) + (g / (2 * wd)) * Math.sin(wd * t)); return (1 + g * t / 2) * Math.exp(-g * t / 2); };
  return { id: 'oscillator', name: 'Harmonic oscillator', dim: 1, lo: [0], hi: [p.T], text: `u″ + ${g}·u′ + ${w}²·u = 0,  u(0) = 1,  u′(0) = 0,  0 ≤ t ≤ ${p.T}`,
    residual: (x, j) => ({ r: j.uaa[0] + g * j.ua[0] + w * w * j.u, du: w * w, dua: [g], duaa: [1] }),
    conds: () => [{ x: [0], kind: 'u', value: 1 }, { x: [0], kind: 'ua', axis: 0, value: 0 }], exact };
}
/** Heat equation u_t = D u_xx on 0 <= x <= 1, u = sin(k pi x) at t = 0, u = 0 at both ends. Inputs are (x, t). */
export function heatProblem(p: ProbParams): Problem {
  const k = p.mode, D = p.D;
  return { id: 'heat', name: '1D heat equation', dim: 2, lo: [0, 0], hi: [1, p.T], text: `u_t = ${D}·u_xx,  u(x,0) = sin(${k === 1 ? '' : k}πx),  u(0,t) = u(1,t) = 0,  0 ≤ t ≤ ${p.T}`,
    residual: (x, j) => ({ r: j.ua[1] - D * j.uaa[0], du: 0, dua: [0, 1], duaa: [-D, 0] }),
    conds: (rand, n) => { const c: Cond[] = []; for (let i = 0; i < n; i++) { const x = rand(); c.push({ x: [x, 0], kind: 'u', value: Math.sin(k * Math.PI * x) }); const t = rand() * p.T; c.push({ x: [0, t], kind: 'u', value: 0 }); c.push({ x: [1, t], kind: 'u', value: 0 }); } return c; },
    exact: (x) => Math.exp(-D * (k * Math.PI) ** 2 * x[1]) * Math.sin(k * Math.PI * x[0]) };
}
export function makeProblem(id: string, p: ProbParams): Problem { return id === 'oscillator' ? oscillatorProblem(p) : id === 'heat' ? heatProblem(p) : decayProblem(p); }

export type Batch = { col: number[][]; conds: Cond[] };
export function sampleBatch(P: Problem, rand: () => number, nCol: number, nCond: number): Batch {
  const col: number[][] = []; for (let i = 0; i < nCol; i++) col.push(P.lo.map((lo, a) => lo + rand() * (P.hi[a] - lo)));
  return { col, conds: P.conds(rand, nCond) };
}
export type Loss = { total: number; pde: number; cond: number };
/** Loss = wPde * mean(residual^2) + wCond * mean(condition error^2), with gradients added into dW, db (if given). */
export function lossAndGrad(net: Net, P: Problem, B: Batch, wPde: number, wCond: number, dW?: Float64Array[], db?: Float64Array[]): Loss {
  const c = makeCache(net); let sp = 0, sc = 0; const nc = Math.max(B.col.length, 1), nk = Math.max(B.conds.length, 1), d = P.dim;
  for (const x of B.col) { const j = forwardJet(net, x, c); const R = P.residual(x, j); sp += R.r * R.r; if (dW && db) { const f = 2 * wPde * R.r / nc; backwardJet(net, c, f * R.du, R.dua.map((v) => f * v), R.duaa.map((v) => f * v), dW, db); } }
  for (const q of B.conds) { const j = forwardJet(net, q.x, c); const e = (q.kind === 'u' ? j.u : j.ua[q.axis ?? 0]) - q.value; sc += e * e; if (dW && db) { const f = 2 * wCond * e / nk; const gua = new Array(d).fill(0); if (q.kind === 'ua') gua[q.axis ?? 0] = f; backwardJet(net, c, q.kind === 'u' ? f : 0, gua, new Array(d).fill(0), dW, db); } }
  const pde = sp / nc, cond = sc / nk; return { total: wPde * pde + wCond * cond, pde, cond };
}
export class Adam {
  m: Float64Array[]; v: Float64Array[]; t = 0; lr: number;
  constructor(net: Net, lr = 0.01) { this.lr = lr; this.m = [...net.W, ...net.b].map((a) => new Float64Array(a.length)); this.v = [...net.W, ...net.b].map((a) => new Float64Array(a.length)); }
  step(net: Net, gW: Float64Array[], gb: Float64Array[]) {
    this.t++; const ps = [...net.W, ...net.b], gs = [...gW, ...gb], b1 = 0.9, b2 = 0.999, c1 = 1 - Math.pow(b1, this.t), c2 = 1 - Math.pow(b2, this.t);
    ps.forEach((p, k) => { const g = gs[k], m = this.m[k], v = this.v[k]; for (let i = 0; i < p.length; i++) { m[i] = b1 * m[i] + (1 - b1) * g[i]; v[i] = b2 * v[i] + (1 - b2) * g[i] * g[i]; p[i] -= this.lr * (m[i] / c1) / (Math.sqrt(v[i] / c2) + 1e-8); } });
  }
}
export function zeroGrads(net: Net) { return { dW: net.W.map((w) => new Float64Array(w.length)), db: net.b.map((b) => new Float64Array(b.length)) }; }
export class Trainer {
  net: Net; opt: Adam; P: Problem; rand: () => number; iter = 0; hist: { it: number; pde: number; cond: number; err: number }[] = [];
  nCol: number; nCond: number; wPde = 1; wCond = 1; cache: Cache;
  constructor(P: Problem, sizes: number[], seed: number, lr = 0.01, nCol = 40, nCond = 10) { this.P = P; this.rand = rng(seed); this.net = initNet([P.dim, ...sizes, 1], this.rand); this.opt = new Adam(this.net, lr); this.nCol = nCol; this.nCond = nCond; this.cache = makeCache(this.net); }
  step(): Loss { const B = sampleBatch(this.P, this.rand, this.nCol, this.nCond); const g = zeroGrads(this.net); const L = lossAndGrad(this.net, this.P, B, this.wPde, this.wCond, g.dW, g.db); this.opt.step(this.net, g.dW, g.db); this.iter++; return L; }
  predict(x: number[]): number { return forwardJet(this.net, x, this.cache).u; }
  /** Relative L2 error against the exact solution on a grid inside the training domain. */
  error(n = 41, ext = 1): number {
    const P = this.P; let num = 0, den = 0;
    if (P.dim === 1) for (let i = 0; i < n; i++) { const t = P.lo[0] + (P.hi[0] * ext - P.lo[0]) * i / (n - 1); const e = this.predict([t]) - P.exact([t]); num += e * e; den += P.exact([t]) ** 2; }
    else for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const x = [P.lo[0] + (P.hi[0] - P.lo[0]) * i / (n - 1), P.lo[1] + (P.hi[1] - P.lo[1]) * j / (n - 1)]; const e = this.predict(x) - P.exact(x); num += e * e; den += P.exact(x) ** 2; }
    return Math.sqrt(num / (den || 1));
  }
}
/** Classical comparison: RK4 error at the end for the ODE problems with a given number of steps. */
export function rk4End(P: Problem, p: ProbParams, steps: number): number {
  const T = p.T, h = T / steps; let f: (s: number[]) => number[], s: number[];
  if (P.id === 'decay') { f = (s) => [-p.lambda * s[0]]; s = [1]; } else { f = (s) => [s[1], -p.gamma * s[1] - p.omega * p.omega * s[0]]; s = [1, 0]; }
  for (let i = 0; i < steps; i++) { const k1 = f(s), k2 = f(s.map((v, j) => v + h / 2 * k1[j])), k3 = f(s.map((v, j) => v + h / 2 * k2[j])), k4 = f(s.map((v, j) => v + h * k3[j])); s = s.map((v, j) => v + h / 6 * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j])); }
  return Math.abs(s[0] - P.exact([T]));
}
