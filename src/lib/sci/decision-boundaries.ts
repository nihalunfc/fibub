// Pure maths for the decision-boundaries tool (#T1954): toy datasets and six classifiers on two features (logistic regression with
// polynomial features, k nearest neighbours, SVM with SMO, a CART decision tree, Gaussian naive Bayes, a small neural net), plus a grid
// evaluator and marching-squares contours. No DOM. Checked in tests/eqviz2/decision-boundaries.mjs.

export type Pt = { x: number; y: number; c: number };
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const gauss = (r: () => number) => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
export const LIM = 1.5;
export type Kind = 'blobs2' | 'blobs3' | 'moons' | 'circles' | 'xor' | 'spiral' | 'mine';
export function dataset(kind: Kind, n: number, noise: number, seed: number): Pt[] {
  const r = rng(seed), out: Pt[] = [], ok = (p: Pt) => Math.abs(p.x) <= 1.45 && Math.abs(p.y) <= 1.45;
  const one = (i: number): Pt => {
    if (kind === 'blobs2') { const c = i % 2, s = 0.14 + 0.5 * noise; return { x: (c ? 0.55 : -0.55) + s * gauss(r), y: (c ? 0.45 : -0.4) + s * gauss(r), c }; }
    if (kind === 'blobs3') { const c = i % 3, s = 0.14 + 0.45 * noise, C = [[-0.65, -0.5], [0.7, -0.4], [0, 0.75]][c]; return { x: C[0] + s * gauss(r), y: C[1] + s * gauss(r), c }; }
    if (kind === 'moons') { const c = i % 2, t = Math.PI * r(), s = 0.05 + 0.28 * noise; return { x: (c ? 0.5 - 0.9 * Math.cos(t) + 0.2 : 0.9 * Math.cos(t) - 0.2) + s * gauss(r), y: (c ? 0.25 - 0.9 * Math.sin(t) : 0.9 * Math.sin(t) - 0.25) + s * gauss(r), c }; }
    if (kind === 'circles') { const c = i % 2, t = 2 * Math.PI * r(), rad = c ? 0.45 : 1.0, s = 0.04 + 0.2 * noise; return { x: rad * Math.cos(t) + s * gauss(r), y: rad * Math.sin(t) + s * gauss(r), c }; }
    if (kind === 'xor') { const q = i % 4, sx = q & 1 ? 1 : -1, sy = q & 2 ? 1 : -1, s = 0.13 + 0.4 * noise; return { x: sx * 0.6 + s * gauss(r), y: sy * 0.6 + s * gauss(r), c: sx * sy > 0 ? 1 : 0 }; }
    const c = i % 2, t = 0.15 + 0.85 * r(), a = t * 3.2 * Math.PI + c * Math.PI, s = 0.02 + 0.12 * noise; return { x: 1.15 * t * Math.cos(a) + s * gauss(r), y: 1.15 * t * Math.sin(a) + s * gauss(r), c };
  };
  // points that land outside the view are drawn again, so no two points pile up on the border
  for (let i = 0; i < n && kind !== 'mine'; i++) { let p = one(i); for (let t = 0; t < 40 && !ok(p); t++) p = one(i); out.push({ x: Math.max(-1.45, Math.min(1.45, p.x)), y: Math.max(-1.45, Math.min(1.45, p.y)), c: p.c }); }
  return out;
}
/** Random train/test split. testFrac of the points go to the test set. */
export function split(pts: Pt[], testFrac: number, seed: number): { train: Pt[]; test: Pt[] } {
  const r = rng(seed), idx = pts.map((_, i) => i); for (let i = idx.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
  const nt = Math.round(pts.length * testFrac), test = idx.slice(0, nt).map((i) => pts[i]), train = idx.slice(nt).map((i) => pts[i]); return { train, test };
}

export type Model = { predict: (x: number, y: number) => number[]; score?: (x: number, y: number) => number; sv?: number[]; splits?: { axis: 0 | 1; v: number; x0: number; x1: number; y0: number; y1: number }[]; loss?: number; info?: string };
export const classesOf = (pts: Pt[]) => Math.max(2, ...pts.map((p) => p.c + 1));
const softmaxInto = (z: number[]) => { const m = Math.max(...z); let s = 0; for (let i = 0; i < z.length; i++) { z[i] = Math.exp(z[i] - m); s += z[i]; } for (let i = 0; i < z.length; i++) z[i] /= s; return z; };
export function accuracy(m: Model, pts: Pt[]): number { if (!pts.length) return NaN; let ok = 0; for (const p of pts) { const q = m.predict(p.x, p.y); let b = 0; for (let k = 1; k < q.length; k++) if (q[k] > q[b]) b = k; if (b === p.c) ok++; } return ok / pts.length; }

// ---------- logistic regression with polynomial features ----------
export function polyFeatures(x: number, y: number, d: number): number[] { const f: number[] = []; for (let t = 1; t <= d; t++) for (let i = t; i >= 0; i--) f.push(x ** i * y ** (t - i)); return f; }
export function fitLogistic(pts: Pt[], K: number, degree: number, lambda: number, iters = 800): Model {
  const F = polyFeatures(0, 0, degree).length + 1, N = pts.length, X = pts.map((p) => [1, ...polyFeatures(p.x, p.y, degree)]);
  const W = Array.from({ length: K }, () => new Float64Array(F)), m = Array.from({ length: K }, () => new Float64Array(F)), v = Array.from({ length: K }, () => new Float64Array(F));
  const lr = 0.1; let loss = 0;
  for (let it = 1; it <= iters && N; it++) {
    const G = Array.from({ length: K }, () => new Float64Array(F)); loss = 0;
    for (let n = 0; n < N; n++) { const z: number[] = []; for (let k = 0; k < K; k++) { let s = 0; for (let j = 0; j < F; j++) s += W[k][j] * X[n][j]; z.push(s); } softmaxInto(z); loss -= Math.log(Math.max(1e-12, z[pts[n].c])); for (let k = 0; k < K; k++) { const e = z[k] - (k === pts[n].c ? 1 : 0); for (let j = 0; j < F; j++) G[k][j] += (e * X[n][j]) / N; } }
    loss /= N;
    for (let k = 0; k < K; k++) for (let j = 0; j < F; j++) { const g = G[k][j] + (j ? lambda * W[k][j] : 0); m[k][j] = 0.9 * m[k][j] + 0.1 * g; v[k][j] = 0.999 * v[k][j] + 0.001 * g * g; W[k][j] -= (lr * (m[k][j] / (1 - 0.9 ** it))) / (Math.sqrt(v[k][j] / (1 - 0.999 ** it)) + 1e-8); }
  }
  const predict = (x: number, y: number) => { const f = [1, ...polyFeatures(x, y, degree)], z: number[] = []; for (let k = 0; k < K; k++) { let s = 0; for (let j = 0; j < F; j++) s += W[k][j] * f[j]; z.push(s); } return softmaxInto(z); };
  return { predict, loss, score: K === 2 ? (x, y) => { const p = predict(x, y); return Math.log(Math.max(1e-12, p[1]) / Math.max(1e-12, p[0])); } : undefined, info: `${F - 1} features (all x^i y^j with i + j up to ${degree})` };
}

// ---------- k nearest neighbours ----------
export function fitKnn(pts: Pt[], K: number, k: number): Model {
  const kk = Math.max(1, Math.min(k, pts.length));
  return { predict: (x, y) => {
    const bd = new Array(kk).fill(Infinity), bc = new Array(kk).fill(-1);
    for (const p of pts) { const d = (p.x - x) ** 2 + (p.y - y) ** 2; if (d < bd[kk - 1]) { let i = kk - 1; while (i > 0 && bd[i - 1] > d) { bd[i] = bd[i - 1]; bc[i] = bc[i - 1]; i--; } bd[i] = d; bc[i] = p.c; } }
    const q = new Array(K).fill(0); for (const c of bc) if (c >= 0) q[c] += 1 / kk; return q; } };
}

// ---------- support vector machine (simplified SMO, one-vs-rest) ----------
type Bin = { alpha: Float64Array; b: number; ys: number[]; pts: Pt[] };
function smo(pts: Pt[], ys: number[], kernel: (a: Pt, b: Pt) => number, C: number, seed: number): Bin {
  const n = pts.length, Kmat = new Float64Array(n * n); for (let i = 0; i < n; i++) for (let j = i; j < n; j++) { const v = kernel(pts[i], pts[j]); Kmat[i * n + j] = v; Kmat[j * n + i] = v; }
  const alpha = new Float64Array(n); let b = 0; const r = rng(seed), tol = 1e-3;
  const f = (i: number) => { let s = b; for (let j = 0; j < n; j++) if (alpha[j] !== 0) s += alpha[j] * ys[j] * Kmat[j * n + i]; return s; };
  let passes = 0, total = 0;
  while (passes < 8 && total < 400) {
    let changed = 0; total++;
    for (let i = 0; i < n; i++) {
      const Ei = f(i) - ys[i];
      if ((ys[i] * Ei < -tol && alpha[i] < C) || (ys[i] * Ei > tol && alpha[i] > 0)) {
        let j = Math.floor(r() * (n - 1)); if (j >= i) j++; const Ej = f(j) - ys[j], ai = alpha[i], aj = alpha[j];
        let L: number, H: number; if (ys[i] !== ys[j]) { L = Math.max(0, aj - ai); H = Math.min(C, C + aj - ai); } else { L = Math.max(0, ai + aj - C); H = Math.min(C, ai + aj); }
        if (L === H) continue; const eta = 2 * Kmat[i * n + j] - Kmat[i * n + i] - Kmat[j * n + j]; if (eta >= 0) continue;
        let nj = aj - (ys[j] * (Ei - Ej)) / eta; nj = Math.min(H, Math.max(L, nj)); if (Math.abs(nj - aj) < 1e-6) continue;
        const ni = ai + ys[i] * ys[j] * (aj - nj);
        const b1 = b - Ei - ys[i] * (ni - ai) * Kmat[i * n + i] - ys[j] * (nj - aj) * Kmat[i * n + j], b2 = b - Ej - ys[i] * (ni - ai) * Kmat[i * n + j] - ys[j] * (nj - aj) * Kmat[j * n + j];
        alpha[i] = ni; alpha[j] = nj; b = ni > 0 && ni < C ? b1 : nj > 0 && nj < C ? b2 : (b1 + b2) / 2; changed++;
      }
    }
    passes = changed === 0 ? passes + 1 : 0;
  }
  return { alpha, b, ys, pts };
}
export function fitSvm(pts: Pt[], K: number, kind: 'linear' | 'rbf', C: number, gamma: number, seed = 1): Model {
  const kernel = kind === 'linear' ? (a: Pt, b: Pt) => a.x * b.x + a.y * b.y : (a: Pt, b: Pt) => Math.exp(-gamma * ((a.x - b.x) ** 2 + (a.y - b.y) ** 2));
  const machines: Bin[] = []; const classes = K === 2 ? [1] : Array.from({ length: K }, (_, k) => k);
  for (const c of classes) machines.push(smo(pts, pts.map((p) => (p.c === c ? 1 : -1)), kernel, C, seed + c));
  const dec = (m: Bin, x: number, y: number) => { let s = m.b; const q = { x, y, c: 0 }; for (let j = 0; j < m.pts.length; j++) if (m.alpha[j] > 0) s += m.alpha[j] * m.ys[j] * kernel(m.pts[j], q); return s; };
  const sv = new Set<number>(); for (const m of machines) m.alpha.forEach((a, i) => { if (a > 1e-6) sv.add(i); });
  const predict = (x: number, y: number) => { if (K === 2) { const f = dec(machines[0], x, y), p1 = 1 / (1 + Math.exp(-2 * f)); return [1 - p1, p1]; } const s = machines.map((m) => 1 / (1 + Math.exp(-2 * dec(m, x, y)))), t = s.reduce((a, b) => a + b, 0) || 1; return s.map((v) => v / t); };
  return { predict, score: K === 2 ? (x, y) => dec(machines[0], x, y) : undefined, sv: [...sv].sort((a, b) => a - b), info: `${sv.size} support vectors` };
}
export const svmDecision = (m: Model, x: number, y: number) => m.score!(x, y);

// ---------- decision tree (CART, Gini) ----------
export const gini = (counts: number[]) => { const n = counts.reduce((a, b) => a + b, 0); return n ? 1 - counts.reduce((s, c) => s + (c / n) ** 2, 0) : 0; };
type Node = { leaf: true; q: number[] } | { leaf: false; axis: 0 | 1; v: number; l: Node; r: Node };
export function fitTree(pts: Pt[], K: number, depth: number, minLeaf = 1): Model {
  const splits: NonNullable<Model['splits']> = []; let leaves = 0;
  const counts = (ps: Pt[]) => { const c = new Array(K).fill(0); for (const p of ps) c[p.c]++; return c; };
  function grow(ps: Pt[], d: number, b: [number, number, number, number]): Node {
    const c = counts(ps), g = gini(c), mk = (): Node => { leaves++; const n = ps.length || 1; return { leaf: true, q: c.map((v) => v / n) }; };
    if (d >= depth || g === 0 || ps.length < 2 * minLeaf) return mk();
    let best = { gain: 1e-12, axis: 0 as 0 | 1, v: 0 };
    for (const axis of [0, 1] as const) { const s = [...ps].sort((p, q) => (axis ? p.y - q.y : p.x - q.x)), lc = new Array(K).fill(0), rc = c.slice();
      for (let i = 0; i < s.length - 1; i++) { lc[s[i].c]++; rc[s[i].c]--; const a = axis ? s[i].y : s[i].x, bb = axis ? s[i + 1].y : s[i + 1].x; if (bb - a < 1e-12 || i + 1 < minLeaf || s.length - i - 1 < minLeaf) continue;
        const gain = g - ((i + 1) / s.length) * gini(lc) - ((s.length - i - 1) / s.length) * gini(rc); if (gain > best.gain) best = { gain, axis, v: (a + bb) / 2 }; } }
    if (best.gain <= 1e-12) return mk();
    const L = ps.filter((p) => (best.axis ? p.y : p.x) <= best.v), R = ps.filter((p) => (best.axis ? p.y : p.x) > best.v);
    splits.push({ axis: best.axis, v: best.v, x0: b[0], x1: b[1], y0: b[2], y1: b[3] });
    const bl: [number, number, number, number] = best.axis ? [b[0], b[1], b[2], best.v] : [b[0], best.v, b[2], b[3]], br: [number, number, number, number] = best.axis ? [b[0], b[1], best.v, b[3]] : [best.v, b[1], b[2], b[3]];
    return { leaf: false, axis: best.axis, v: best.v, l: grow(L, d + 1, bl), r: grow(R, d + 1, br) };
  }
  const root = grow(pts, 0, [-LIM, LIM, -LIM, LIM]);
  const predict = (x: number, y: number) => { let n = root; while (!n.leaf) n = (n.axis ? y : x) <= n.v ? n.l : n.r; return n.q; };
  return { predict, splits, info: `${leaves} leaves` };
}

// ---------- Gaussian naive Bayes ----------
export function fitNB(pts: Pt[], K: number): Model {
  const st = Array.from({ length: K }, () => ({ n: 0, mx: 0, my: 0, vx: 0, vy: 0 }));
  for (const p of pts) { const s = st[p.c]; s.n++; s.mx += p.x; s.my += p.y; } for (const s of st) if (s.n) { s.mx /= s.n; s.my /= s.n; }
  for (const p of pts) { const s = st[p.c]; s.vx += (p.x - s.mx) ** 2; s.vy += (p.y - s.my) ** 2; } for (const s of st) { s.vx = Math.max(1e-3, s.n ? s.vx / s.n : 1); s.vy = Math.max(1e-3, s.n ? s.vy / s.n : 1); }
  return { predict: (x, y) => { const z = st.map((s) => (s.n ? Math.log(s.n / pts.length) - 0.5 * Math.log(s.vx * s.vy) - ((x - s.mx) ** 2) / (2 * s.vx) - ((y - s.my) ** 2) / (2 * s.vy) : -1e9)); return softmaxInto(z); },
    info: st.map((s, k) => `class ${k + 1}: centre (${s.mx.toFixed(2)}, ${s.my.toFixed(2)})`).join('; ') };
}

// ---------- small neural network ----------
export class Net {
  K: number; sizes: number[]; W: Float64Array[]; b: Float64Array[]; mW: Float64Array[]; vW: Float64Array[]; mb: Float64Array[]; vb: Float64Array[]; t = 0; loss = NaN;
  constructor(K: number, hidden: number[], seed: number) {
    this.K = K; this.sizes = [2, ...hidden, K]; const r = rng(seed); this.W = []; this.b = []; this.mW = []; this.vW = []; this.mb = []; this.vb = [];
    for (let l = 0; l + 1 < this.sizes.length; l++) { const a = this.sizes[l], c = this.sizes[l + 1], w = new Float64Array(a * c); for (let i = 0; i < w.length; i++) w[i] = gauss(r) * Math.sqrt(1.6 / a); this.W.push(w); this.b.push(new Float64Array(c)); this.mW.push(new Float64Array(a * c)); this.vW.push(new Float64Array(a * c)); this.mb.push(new Float64Array(c)); this.vb.push(new Float64Array(c)); }
  }
  forward(x: number, y: number, keep?: number[][]): number[] {
    let h = [x, y]; if (keep) keep.push(h);
    for (let l = 0; l < this.W.length; l++) { const a = this.sizes[l], c = this.sizes[l + 1], o: number[] = []; for (let j = 0; j < c; j++) { let s = this.b[l][j]; for (let i = 0; i < a; i++) s += h[i] * this.W[l][i * c + j]; o.push(l + 1 < this.W.length ? Math.tanh(s) : s); } h = o; if (keep && l + 1 < this.W.length) keep.push(h); }
    return softmaxInto(h);
  }
  step(pts: Pt[], lr: number, epochs = 1) {
    const N = pts.length; if (!N) return;
    for (let e = 0; e < epochs; e++) {
      const gW = this.W.map((w) => new Float64Array(w.length)), gb = this.b.map((b) => new Float64Array(b.length)); let loss = 0;
      for (const p of pts) {
        const act: number[][] = []; const q = this.forward(p.x, p.y, act); loss -= Math.log(Math.max(1e-12, q[p.c]));
        let d = q.map((v, k) => v - (k === p.c ? 1 : 0));
        for (let l = this.W.length - 1; l >= 0; l--) { const a = this.sizes[l], c = this.sizes[l + 1], inp = act[l], nd = new Array(a).fill(0);
          for (let j = 0; j < c; j++) { gb[l][j] += d[j] / N; for (let i = 0; i < a; i++) { gW[l][i * c + j] += (d[j] * inp[i]) / N; nd[i] += d[j] * this.W[l][i * c + j]; } }
          if (l > 0) d = nd.map((v, i) => v * (1 - inp[i] * inp[i])); }
      }
      this.loss = loss / N; this.t++;
      const upd = (w: Float64Array, g: Float64Array, m: Float64Array, v: Float64Array) => { for (let i = 0; i < w.length; i++) { m[i] = 0.9 * m[i] + 0.1 * g[i]; v[i] = 0.999 * v[i] + 0.001 * g[i] * g[i]; w[i] -= (lr * (m[i] / (1 - 0.9 ** this.t))) / (Math.sqrt(v[i] / (1 - 0.999 ** this.t)) + 1e-8); } };
      for (let l = 0; l < this.W.length; l++) { upd(this.W[l], gW[l], this.mW[l], this.vW[l]); upd(this.b[l], gb[l], this.mb[l], this.vb[l]); }
    }
  }
  model(): Model { return { predict: (x, y) => this.forward(x, y), loss: this.loss, score: this.K === 2 ? (x, y) => { const p = this.forward(x, y); return Math.log(Math.max(1e-12, p[1]) / Math.max(1e-12, p[0])); } : undefined, info: `${this.W.reduce((s, w, l) => s + w.length + this.b[l].length, 0)} weights` }; }
}

// ---------- grid evaluation and contours ----------
export function predictGrid(m: Model, G: number, K: number, lim = LIM): Float32Array {
  const out = new Float32Array(G * G * K); for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) { const q = m.predict(-lim + ((i + 0.5) / G) * 2 * lim, lim - ((j + 0.5) / G) * 2 * lim); for (let k = 0; k < K; k++) out[(j * G + i) * K + k] = q[k]; } return out;
}
/** Marching squares for a G x G grid of cell-centre samples (row 0 = top). Returns segments in data coordinates. */
export function contour(vals: ArrayLike<number>, G: number, level: number, lim = LIM): number[][] {
  const seg: number[][] = [], X = (i: number) => -lim + ((i + 0.5) / G) * 2 * lim, Y = (j: number) => lim - ((j + 0.5) / G) * 2 * lim;
  for (let j = 0; j + 1 < G; j++) for (let i = 0; i + 1 < G; i++) {
    const v = [vals[j * G + i], vals[j * G + i + 1], vals[(j + 1) * G + i + 1], vals[(j + 1) * G + i]], px = [X(i), X(i + 1), X(i + 1), X(i)], py = [Y(j), Y(j), Y(j + 1), Y(j + 1)], pts: number[][] = [];
    for (let e = 0; e < 4; e++) { const a = e, b = (e + 1) % 4; if ((v[a] - level) * (v[b] - level) < 0) { const t = (level - v[a]) / (v[b] - v[a]); pts.push([px[a] + t * (px[b] - px[a]), py[a] + t * (py[b] - py[a])]); } }
    if (pts.length === 2) seg.push([pts[0][0], pts[0][1], pts[1][0], pts[1][1]]); else if (pts.length === 4) { seg.push([pts[0][0], pts[0][1], pts[1][0], pts[1][1]]); seg.push([pts[2][0], pts[2][1], pts[3][0], pts[3][1]]); }
  }
  return seg;
}
