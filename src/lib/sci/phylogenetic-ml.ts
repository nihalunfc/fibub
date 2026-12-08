// Maximum likelihood trees for small alignments (tens of taxa): Felsenstein pruning under JC69, K80, HKY85 and GTR
// (DNA) or Poisson (protein), with discrete-gamma rate variation (+G) and invariant sites (+I); branch lengths, model
// numbers and topology (NNI hill climbing from a neighbour-joining start) are optimised numerically. Model choice by
// AIC / AICc / BIC, bootstrap support, per-site likelihoods, Newick and a rooted layout. Plain TypeScript, no DOM.
//
// Likelihood of one edge, with a and b the conditional likelihood vectors of its two sides, uses the eigen-decomposition
// of the reversible rate matrix: L(t) = sum_cat w_c sum_m exp(lambda_m r_c t) alpha_m beta_m, so a branch length can be
// optimised by Newton's method with exact derivatives without touching the tree again.
import { nj } from './treebuild.ts';
import { gammaPQ } from './distributions.ts';
import { rng } from '../ml/core.ts';

// ---------- alignment ----------
export type Aln = { names: string[]; seqs: string[]; type: 'dna' | 'protein'; len: number };
const DNA_SET = new Set('ACGTRYKMSWBDHVN-?.X'.split(''));
export function parseAlignment(text: string): Aln {
  const raw = text.replace(/\r/g, '').split('\n').map((l) => l.trim()).filter((l) => l.length);
  if (!raw.length) throw new Error('Paste an alignment: FASTA (lines starting with >) or PHYLIP.');
  const names: string[] = [], seqs: string[] = [];
  if (raw[0].startsWith('>')) {
    for (const l of raw) { if (l.startsWith('>')) { names.push(l.slice(1).trim().split(/\s+/)[0] || `Seq${names.length + 1}`); seqs.push(''); } else seqs[seqs.length - 1] += l.replace(/[\s\d*]/g, ''); }
  } else {
    const h = raw[0].split(/\s+/);
    if (h.length < 2 || !/^\d+$/.test(h[0]) || !/^\d+$/.test(h[1])) throw new Error('This is not FASTA (no > lines) or PHYLIP (first line: number of taxa and number of sites).');
    const nt = Number(h[0]), ns = Number(h[1]), body = raw.slice(1);
    if (body.length < nt) throw new Error(`The header says ${nt} taxa but only ${body.length} lines follow.`);
    for (let i = 0; i < nt; i++) { const m = body[i].match(/^(\S+)\s+(.*)$/) ?? [body[i], body[i].slice(0, 10), body[i].slice(10)]; names.push(m[1]); seqs.push(m[2].replace(/\s/g, '')); }
    for (let k = nt; k < body.length; k++) seqs[(k - nt) % nt] += body[k].replace(/\s/g, '');
    if (seqs.some((s) => s.length !== ns)) throw new Error(`The PHYLIP header says ${ns} sites but the sequences have ${[...new Set(seqs.map((s) => s.length))].join(' and ')}.`);
  }
  if (names.length < 4) throw new Error(`Found ${names.length} sequence${names.length === 1 ? '' : 's'}. A tree needs at least 4 taxa.`);
  if (new Set(names).size !== names.length) throw new Error(`Taxon names must be different: "${names.find((n, i) => names.indexOf(n) !== i)}" appears twice.`);
  const up = seqs.map((s) => s.toUpperCase().replace(/U/g, 'T'));
  const lens = [...new Set(up.map((s) => s.length))];
  if (lens.length > 1) throw new Error(`The sequences have different lengths (${lens.slice(0, 4).join(', ')}). Align them first, for example with the multiple alignment tool.`);
  const len = lens[0];
  if (len < 10) throw new Error('The alignment has fewer than 10 sites; that is too short for a likelihood tree.');
  const chars = up.join(''), dnaLike = [...chars].filter((c) => DNA_SET.has(c)).length / chars.length;
  const type = dnaLike > 0.9 ? 'dna' : 'protein';
  if (type === 'protein') { const bad = new Set([...chars].filter((c) => !/[A-Z\-?.*]/.test(c))); if (bad.size) throw new Error(`Unexpected characters in the sequences: ${[...bad].slice(0, 5).join(' ')}`); }
  return { names, seqs: up, type, len };
}

const DNA_MASK: Record<string, number> = { A: 1, C: 2, G: 4, T: 8, R: 5, Y: 10, S: 6, W: 9, K: 12, M: 3, B: 14, D: 13, H: 11, V: 7, N: 15, '-': 15, '?': 15, '.': 15, X: 15 };
const AA = 'ACDEFGHIKLMNPQRSTVWY';
/** State sets per character: a bit mask over 4 (DNA) or 20 (protein) states; the full mask means missing. */
function maskOf(type: 'dna' | 'protein', c: string): number {
  if (type === 'dna') return DNA_MASK[c] ?? 15;
  const i = AA.indexOf(c); if (i >= 0) return 1 << i;
  if (c === 'B') return (1 << AA.indexOf('D')) | (1 << AA.indexOf('N'));
  if (c === 'Z') return (1 << AA.indexOf('E')) | (1 << AA.indexOf('Q'));
  return (1 << 20) - 1;
}
export type Patterns = { n: number; S: number; masks: Int32Array[]; w: Float64Array; P: number; siteOf: number[]; freq: number[]; constant: number; variable: number; informative: number };
export function patterns(aln: Aln, cols?: number[]): Patterns {
  const n = aln.names.length, S = aln.type === 'dna' ? 4 : 20, full = (1 << S) - 1, map = new Map<string, number>(), siteOf: number[] = [], seen: Int32Array[] = [], wt: number[] = [];
  const use = cols ?? Array.from({ length: aln.len }, (_, i) => i);
  const counts = new Float64Array(S); let tot = 0;
  for (const c of use) {
    const col = aln.seqs.map((s) => maskOf(aln.type, s[c])); const key = col.join(',');
    let id = map.get(key);
    if (id === undefined) { id = seen.length; map.set(key, id); seen.push(Int32Array.from(col)); wt.push(0); }
    wt[id]++; siteOf.push(id);
    for (const m of col) if (m !== full && (m & (m - 1)) === 0) { counts[31 - Math.clz32(m)]++; tot++; }
  }
  const freq = Array.from(counts, (v) => (tot ? v / tot : 1 / S));
  let constant = 0, variable = 0, informative = 0;
  seen.forEach((col, k) => { const sets = [...col].filter((m) => m !== full); const common = sets.reduce((a, m) => a & m, full); if (sets.length && common) constant += wt[k]; else { variable += wt[k]; const cnt = new Map<number, number>(); sets.forEach((m) => cnt.set(m, (cnt.get(m) ?? 0) + 1)); if ([...cnt.values()].filter((v) => v >= 2).length >= 2) informative += wt[k]; } });
  return { n, S, masks: Array.from({ length: n }, (_, i) => Int32Array.from(seen.map((c) => c[i]))), w: Float64Array.from(wt), P: seen.length, siteOf, freq, constant, variable, informative };
}

// ---------- models ----------
export type Family = 'JC' | 'K80' | 'HKY' | 'GTR' | 'POISSON' | 'POISSON+F';
export type Spec = { family: Family; gamma: boolean; inv: boolean };
export type Params = { kappa: number; rates: number[]; alpha: number; pinv: number };
export const NCAT = 4;
export const specName = (s: Spec) => `${s.family === 'POISSON+F' ? 'Poisson+F' : s.family === 'POISSON' ? 'Poisson' : s.family}${s.inv ? '+I' : ''}${s.gamma ? '+G4' : ''}`;
export const DNA_FAMILIES: Family[] = ['JC', 'K80', 'HKY', 'GTR'], PROTEIN_FAMILIES: Family[] = ['POISSON', 'POISSON+F'];
export const defaultParams = (): Params => ({ kappa: 2, rates: [1, 2, 1, 1, 2], alpha: 1, pinv: 0.2 });
/** Free numbers of the substitution model, counting estimated base frequencies as IQ-TREE does. */
export function modelParamCount(s: Spec, S: number): number {
  const fam = s.family === 'JC' ? 0 : s.family === 'K80' ? 1 : s.family === 'HKY' ? 4 : s.family === 'GTR' ? 8 : s.family === 'POISSON' ? 0 : S - 1;
  return fam + (s.gamma ? 1 : 0) + (s.inv ? 1 : 0);
}

function jacobi(A: number[][]): { vals: number[]; vecs: number[][] } {
  const n = A.length, a = A.map((r) => r.slice()), v = A.map((_, i) => A.map((__, j) => (i === j ? 1 : 0)));
  for (let sweep = 0; sweep < 60; sweep++) {
    let off = 0; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) off += a[i][j] * a[i][j];
    if (off < 1e-30) break;
    for (let p = 0; p < n - 1; p++) for (let q = p + 1; q < n; q++) {
      if (Math.abs(a[p][q]) < 1e-300) continue;
      const th = (a[q][q] - a[p][p]) / (2 * a[p][q]), t = Math.sign(th || 1) / (Math.abs(th) + Math.sqrt(th * th + 1)), c = 1 / Math.sqrt(t * t + 1), s = t * c;
      for (let k = 0; k < n; k++) { const x = a[k][p], y = a[k][q]; a[k][p] = c * x - s * y; a[k][q] = s * x + c * y; }
      for (let k = 0; k < n; k++) { const x = a[p][k], y = a[q][k]; a[p][k] = c * x - s * y; a[q][k] = s * x + c * y; }
      for (let k = 0; k < n; k++) { const x = v[k][p], y = v[k][q]; v[k][p] = c * x - s * y; v[k][q] = s * x + c * y; }
    }
  }
  return { vals: a.map((r, i) => r[i]), vecs: v };
}
function gammaQuantile(a: number, p: number): number { // quantile of Gamma(shape a, rate a), by bisection
  let lo = 0, hi = 1; while (gammaPQ(a, a * hi)[0] < p) hi *= 2;
  for (let i = 0; i < 100; i++) { const m = (lo + hi) / 2; if (gammaPQ(a, a * m)[0] < p) lo = m; else hi = m; }
  return (lo + hi) / 2;
}
/** Mean rates of the K equal-probability categories of a Gamma(alpha, alpha) distribution (Yang 1994). */
export function gammaRates(alpha: number, K = NCAT): number[] {
  const cut = Array.from({ length: K - 1 }, (_, i) => gammaQuantile(alpha, (i + 1) / K)), cdf = [0, ...cut.map((x) => gammaPQ(alpha + 1, alpha * x)[0]), 1];
  return Array.from({ length: K }, (_, k) => K * (cdf[k + 1] - cdf[k]));
}

/** The reversible rate matrix of a model, its eigen-decomposition and the rate categories. */
export class Model {
  S: number; pi: number[]; lam: number[] = []; U: number[][] = []; sq: number[] = []; catRate: number[] = []; catW: number[] = []; K = 1; spec: Spec; par: Params;
  constructor(spec: Spec, par: Params, empirical: number[], type: 'dna' | 'protein') {
    this.spec = spec; this.par = par; this.S = type === 'dna' ? 4 : 20;
    const equal = spec.family === 'JC' || spec.family === 'K80' || spec.family === 'POISSON';
    this.pi = equal ? new Array(this.S).fill(1 / this.S) : empirical.map((v) => Math.max(v, 1e-4)); const sp = this.pi.reduce((s, v) => s + v, 0); this.pi = this.pi.map((v) => v / sp);
    this.build();
  }
  private exch(i: number, j: number): number {
    const f = this.spec.family, p = this.par;
    if (f === 'POISSON' || f === 'POISSON+F' || f === 'JC') return 1;
    const a = Math.min(i, j), b = Math.max(i, j), ts = (a === 0 && b === 2) || (a === 1 && b === 3); // A<->G and C<->T
    if (f === 'K80' || f === 'HKY') return ts ? p.kappa : 1;
    const R = [p.rates[0], p.rates[1], p.rates[2], p.rates[3], p.rates[4], 1]; // AC AG AT CG CT GT
    const idx = a === 0 ? b - 1 : a === 1 ? b + 1 : 5; return R[idx];
  }
  build() {
    const S = this.S, Q = Array.from({ length: S }, () => new Array(S).fill(0));
    for (let i = 0; i < S; i++) for (let j = 0; j < S; j++) if (i !== j) Q[i][j] = this.exch(i, j) * this.pi[j];
    let mean = 0; for (let i = 0; i < S; i++) { Q[i][i] = -Q[i].reduce((s, v, j) => (j === i ? s : s + v), 0); mean -= this.pi[i] * Q[i][i]; }
    this.sq = this.pi.map(Math.sqrt);
    const sym = Q.map((r, i) => r.map((v, j) => (this.sq[i] * v) / (mean * this.sq[j])));
    for (let i = 0; i < S; i++) for (let j = i + 1; j < S; j++) { const m = (sym[i][j] + sym[j][i]) / 2; sym[i][j] = sym[j][i] = m; }
    const e = jacobi(sym); this.lam = e.vals; this.U = e.vecs;
    const s = this.spec, pinv = s.inv ? this.par.pinv : 0, gr = s.gamma ? gammaRates(this.par.alpha) : [1], K = gr.length;
    this.catRate = []; this.catW = [];
    if (s.inv) { this.catRate.push(0); this.catW.push(pinv); }
    gr.forEach((r) => { this.catRate.push(r / (1 - pinv)); this.catW.push((1 - pinv) / K); });
    this.K = this.catRate.length;
  }
  /** Transition probabilities P[i][j] after time t at rate r. */
  pmat(t: number, r: number): number[][] {
    const S = this.S, ex = this.lam.map((l) => Math.exp(l * r * t)), P = Array.from({ length: S }, () => new Array(S).fill(0));
    for (let i = 0; i < S; i++) for (let j = 0; j < S; j++) { let s = 0; for (let m = 0; m < S; m++) s += this.U[i][m] * ex[m] * this.U[j][m]; P[i][j] = (s * this.sq[j]) / this.sq[i]; }
    return P;
  }
}

// ---------- trees ----------
export type Tree = { n: number; adj: number[][]; len: Float64Array };
export const nodeCount = (n: number) => 2 * n - 2;
export function cloneTree(t: Tree): Tree { return { n: t.n, adj: t.adj.map((a) => a.slice()), len: Float64Array.from(t.len) }; }
function link(t: Tree, a: number, b: number, l: number) { const N = nodeCount(t.n); t.adj[a].push(b); t.adj[b].push(a); t.len[a * N + b] = t.len[b * N + a] = l; }
function unlink(t: Tree, a: number, b: number) { t.adj[a] = t.adj[a].filter((x) => x !== b); t.adj[b] = t.adj[b].filter((x) => x !== a); }
const getLen = (t: Tree, a: number, b: number) => t.len[a * nodeCount(t.n) + b];
const setLen = (t: Tree, a: number, b: number, l: number) => { const N = nodeCount(t.n); t.len[a * N + b] = t.len[b * N + a] = l; };
export function treeFromEdges(n: number, edges: { a: number; b: number; len: number }[]): Tree {
  const N = nodeCount(n), t: Tree = { n, adj: Array.from({ length: N }, () => []), len: new Float64Array(N * N) };
  for (const e of edges) link(t, e.a, e.b, Math.max(e.len, 1e-6));
  return t;
}
export function treeEdges(t: Tree): [number, number][] { const out: [number, number][] = []; t.adj.forEach((nb, a) => nb.forEach((b) => { if (a < b) out.push([a, b]); })); return out; }

/** Pairwise distances (JC, or Poisson for protein) from the patterns; saturated pairs get a large value. */
export function distanceMatrix(P: Patterns, type: 'dna' | 'protein', k2p = false): number[][] {
  const n = P.n, S = P.S, full = (1 << S) - 1, D = Array.from({ length: n }, () => new Array(n).fill(0));
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
    let sites = 0, diff = 0, ts = 0, tv = 0;
    for (let p = 0; p < P.P; p++) { const a = P.masks[i][p], b = P.masks[j][p]; if (a === full || b === full || (a & (a - 1)) || (b & (b - 1))) continue; sites += P.w[p]; if (a !== b) { diff += P.w[p]; if (type === 'dna' && ((a | b) === 5 || (a | b) === 10)) ts += P.w[p]; else tv += P.w[p]; } }
    let d = 3;
    if (sites > 0) {
      const p = diff / sites;
      if (type === 'dna' && k2p) { const Pp = ts / sites, Qq = tv / sites, x = 1 - 2 * Pp - Qq, y = 1 - 2 * Qq; d = x > 0 && y > 0 ? -0.5 * Math.log(x) - 0.25 * Math.log(y) : 3; }
      else { const b = type === 'dna' ? 0.75 : 0.95; d = p < b ? -b * Math.log(1 - p / b) : 3; }
    }
    D[i][j] = D[j][i] = Math.min(d, 5);
  }
  return D;
}
export const njTree = (D: number[][]): Tree => treeFromEdges(D.length, nj(D));

// ---------- likelihood engine ----------
type Clv = { v: Float64Array; s: Float64Array };
export class Fit {
  S: number; K = 1; P: number; w: Float64Array; tips: Clv[] = []; model!: Model; cache = new Map<number, Clv>(); N: number; pat: Patterns; type: 'dna' | 'protein'; spec: Spec; par: Params; tree: Tree;
  constructor(pat: Patterns, type: 'dna' | 'protein', spec: Spec, par: Params, tree: Tree) {
    this.pat = pat; this.type = type; this.spec = spec; this.par = { ...par, rates: par.rates.slice() }; this.tree = tree;
    this.S = pat.S; this.P = pat.P; this.w = pat.w; this.N = nodeCount(tree.n);
    this.setModel(this.par);
  }
  private buildTips() {
    const S = this.S, K = this.K;
    this.tips = Array.from({ length: this.pat.n }, (_, i) => { const v = new Float64Array(this.P * K * S); for (let p = 0; p < this.P; p++) { const m = this.pat.masks[i][p]; for (let k = 0; k < K; k++) for (let s = 0; s < S; s++) v[(p * K + k) * S + s] = (m >> s) & 1; } return { v, s: new Float64Array(this.P) }; });
  }
  setModel(par: Params) {
    this.par = par; const prevK = this.K;
    this.model = new Model(this.spec, this.par, this.pat.freq, this.type); this.K = this.model.K; this.cache.clear();
    if (!this.tips.length || prevK !== this.K) this.buildTips();
  }
  private push(c: Clv, t: number): Float64Array {
    const { S, K, P } = this, out = new Float64Array(P * K * S), Pm = this.model.catRate.map((r) => this.model.pmat(t, r));
    for (let p = 0; p < P; p++) for (let k = 0; k < K; k++) { const o = (p * K + k) * S, M = Pm[k]; for (let i = 0; i < S; i++) { let s = 0; const row = M[i]; for (let j = 0; j < S; j++) s += row[j] * c.v[o + j]; out[o + i] = s; } }
    return out;
  }
  private combine(parts: { c: Clv; t: number }[]): Clv {
    const { S, K, P } = this, pushed = parts.map((x) => this.push(x.c, x.t)), v = pushed[0], s = new Float64Array(P);
    for (let q = 1; q < pushed.length; q++) { const u = pushed[q]; for (let i = 0; i < v.length; i++) v[i] *= u[i]; }
    for (let p = 0; p < P; p++) { let sc = 0; for (const x of parts) sc += x.c.s[p]; let mx = 0; const o = p * K * S; for (let i = 0; i < K * S; i++) if (v[o + i] > mx) mx = v[o + i]; if (mx < 1e-60 && mx > 0) { for (let i = 0; i < K * S; i++) v[o + i] *= 1e60; sc -= Math.log(1e60); } s[p] = sc; }
    return { v, s };
  }
  clv(node: number, from: number): Clv {
    if (node < this.tree.n) return this.tips[node];
    const key = node * this.N + from, hit = this.cache.get(key); if (hit) return hit;
    const kids = this.tree.adj[node].filter((x) => x !== from), c = this.combine(kids.map((k) => ({ c: this.clv(k, node), t: getLen(this.tree, node, k) })));
    this.cache.set(key, c); return c;
  }
  private invalidate(x: number, parent: number) { for (const w of this.tree.adj[x]) if (w !== parent) { this.cache.delete(x * this.N + w); this.invalidate(w, x); } }
  /** Call after the length of edge (u, v) changed. */
  touched(u: number, v: number) { this.invalidate(u, v); this.invalidate(v, u); }
  /** Per-pattern log-likelihoods for edge (u, v) at length t. */
  edgeSite(u: number, v: number, t: number): Float64Array {
    const a = this.clv(u, v), b = this.clv(v, u), { S, K, P } = this, m = this.model, out = new Float64Array(P), Pm = m.catRate.map((r) => m.pmat(t, r));
    for (let p = 0; p < P; p++) { let L = 0; for (let k = 0; k < K; k++) { const o = (p * K + k) * S; let c = 0; for (let i = 0; i < S; i++) { let s = 0; for (let j = 0; j < S; j++) s += Pm[k][i][j] * b.v[o + j]; c += m.pi[i] * a.v[o + i] * s; } L += m.catW[k] * c; } out[p] = Math.log(Math.max(L, 1e-300)) + a.s[p] + b.s[p]; }
    return out;
  }
  logLik(): number {
    const u = 0, v = this.tree.adj[0][0], t = getLen(this.tree, u, v), s = this.edgeSite(u, v, t); let L = 0; for (let p = 0; p < this.P; p++) L += this.w[p] * s[p]; return L;
  }
  siteLogLik(): Float64Array { return this.edgeSite(0, this.tree.adj[0][0], getLen(this.tree, 0, this.tree.adj[0][0])); }
  /** Newton ascent on one branch length given the two conditional likelihood vectors. */
  private branchOpt(a: Clv, b: Clv, t0: number): { t: number; lnl: number } {
    const { S, K, P } = this, m = this.model, AB = new Float64Array(P * K * S), sc = new Float64Array(P);
    const sa = new Float64Array(S), sb = new Float64Array(S);
    for (let p = 0; p < P; p++) { sc[p] = a.s[p] + b.s[p]; for (let k = 0; k < K; k++) { const o = (p * K + k) * S; for (let mm = 0; mm < S; mm++) { let x = 0, y = 0; for (let i = 0; i < S; i++) { const u = m.U[i][mm] * m.sq[i]; x += u * a.v[o + i]; y += u * b.v[o + i]; } sa[mm] = x; sb[mm] = y; } for (let mm = 0; mm < S; mm++) AB[o + mm] = sa[mm] * sb[mm]; } }
    const ev = (t: number): [number, number, number] => {
      const E = new Float64Array(K * S), E1 = new Float64Array(K * S), E2 = new Float64Array(K * S);
      for (let k = 0; k < K; k++) for (let mm = 0; mm < S; mm++) { const r = m.catRate[k] * m.lam[mm], e = Math.exp(r * t) * m.catW[k]; E[k * S + mm] = e; E1[k * S + mm] = e * r; E2[k * S + mm] = e * r * r; }
      let f = 0, d1 = 0, d2 = 0;
      for (let p = 0; p < P; p++) { let L = 0, L1 = 0, L2 = 0; const o = p * K * S; for (let i = 0; i < K * S; i++) { const x = AB[o + i]; L += x * E[i]; L1 += x * E1[i]; L2 += x * E2[i]; } if (L < 1e-300) L = 1e-300; const w = this.w[p], r1 = L1 / L; f += w * (Math.log(L) + sc[p]); d1 += w * r1; d2 += w * (L2 / L - r1 * r1); }
      return [f, d1, d2];
    };
    const lo0 = 1e-8, hi0 = 10; let lo = lo0, hi = hi0, t = Math.min(Math.max(t0, 1e-6), 5);
    const [, g0] = ev(lo0); if (g0 <= 0) { return { t: lo0, lnl: ev(lo0)[0] }; }
    const [, g1] = ev(hi0); if (g1 >= 0) return { t: hi0, lnl: ev(hi0)[0] };
    for (let it = 0; it < 60; it++) {
      const [, d1, d2] = ev(t); if (d1 > 0) lo = t; else hi = t;
      let nt = d2 < 0 ? t - d1 / d2 : (lo + hi) / 2; if (!(nt > lo && nt < hi)) nt = (lo + hi) / 2;
      if (Math.abs(nt - t) < 1e-9 + 1e-7 * t) { t = nt; break; } t = nt;
    }
    return { t, lnl: ev(t)[0] };
  }
  optEdge(u: number, v: number): number {
    const r = this.branchOpt(this.clv(u, v), this.clv(v, u), getLen(this.tree, u, v));
    setLen(this.tree, u, v, r.t); this.touched(u, v); return r.lnl;
  }
  /** Optimise every branch length in turn until the log-likelihood stops improving. */
  smooth(maxRounds = 8, tol = 0.001): number {
    let last = -Infinity;
    for (let r = 0; r < maxRounds; r++) { let l = last; for (const [a, b] of treeEdges(this.tree)) l = this.optEdge(a, b); if (Math.abs(l - last) < tol) { last = l; break; } last = l; }
    return this.logLik();
  }
  /** Fit one model number at a time (Brent search), then branch lengths, until nothing moves. */
  optimiseModel(maxCycles = 6, tol = 0.01): number {
    const s = this.spec, items: { get: () => number; set: (v: number) => void; lo: number; hi: number; log: boolean }[] = [], par = this.par;
    if (s.family === 'K80' || s.family === 'HKY') items.push({ get: () => par.kappa, set: (v) => { par.kappa = v; }, lo: 0.05, hi: 200, log: true });
    if (s.family === 'GTR') for (let i = 0; i < 5; i++) items.push({ get: () => par.rates[i], set: (v) => { par.rates[i] = v; }, lo: 0.01, hi: 200, log: true });
    if (s.gamma) items.push({ get: () => par.alpha, set: (v) => { par.alpha = v; }, lo: 0.02, hi: 200, log: true });
    if (s.inv) items.push({ get: () => par.pinv, set: (v) => { par.pinv = v; }, lo: 1e-4, hi: 0.95, log: false });
    let cur = this.smooth(4, 0.01);
    if (!items.length) return this.smooth(10, 0.0005);
    for (let c = 0; c < maxCycles; c++) {
      const before = cur;
      const ridge = s.gamma && s.inv ? items.slice(-2) : [];
      for (const it of [...items, ...ridge, ...ridge, ...ridge, ...ridge]) {
        const f = (x: number) => { const v = it.log ? Math.exp(x) : x; const old = it.get(); it.set(v); this.setModel(this.par); const l = -this.logLik(); it.set(old); return l; };
        const lo = it.log ? Math.log(it.lo) : it.lo, hi = it.log ? Math.log(it.hi) : it.hi, x0 = it.log ? Math.log(it.get()) : it.get();
        const xb = brent(f, lo, hi, Math.min(Math.max(x0, lo), hi), 1e-4); it.set(it.log ? Math.exp(xb) : xb); this.setModel(this.par);
      }
      cur = this.smooth(4, 0.005);
      if (cur - before < tol) break;
    }
    return this.smooth(10, 0.0005);
  }
  /** NNI hill climbing: swap the subtrees across each inner edge when that raises the likelihood. */
  nniSearch(maxRounds = 20, onStep?: (round: number, lnl: number) => void): { lnl: number; moves: number } {
    let moves = 0, lnl = this.smooth(6, 0.005);
    for (let round = 0; round < maxRounds; round++) {
      let improved = false;
      for (const [u, v] of treeEdges(this.tree)) {
        if (u < this.tree.n || v < this.tree.n) continue;
        if (!this.tree.adj[u].includes(v)) continue;
        const base = this.optEdge(u, v), [a1, a2] = this.tree.adj[u].filter((x) => x !== v), [b1, b2] = this.tree.adj[v].filter((x) => x !== u);
        const la1 = getLen(this.tree, u, a1), la2 = getLen(this.tree, u, a2), lb1 = getLen(this.tree, v, b1), lb2 = getLen(this.tree, v, b2), t0 = getLen(this.tree, u, v);
        const A1 = this.clv(a1, u), A2 = this.clv(a2, u), B1 = this.clv(b1, v), B2 = this.clv(b2, v);
        const alts = [
          { u: [{ c: A1, t: la1 }, { c: B1, t: lb1 }], v: [{ c: A2, t: la2 }, { c: B2, t: lb2 }], swap: [a2, b1] },
          { u: [{ c: A1, t: la1 }, { c: B2, t: lb2 }], v: [{ c: A2, t: la2 }, { c: B1, t: lb1 }], swap: [a2, b2] },
        ];
        let best = { lnl: base + 0.01, i: -1, t: t0 };
        alts.forEach((alt, i) => { const cu = this.combine(alt.u), cv = this.combine(alt.v), r = this.branchOpt(cu, cv, t0); if (r.lnl > best.lnl) best = { lnl: r.lnl, i, t: r.t }; });
        if (best.i >= 0) {
          const [x, y] = alts[best.i].swap, lx = getLen(this.tree, u, x), ly = getLen(this.tree, v, y);
          unlink(this.tree, u, x); unlink(this.tree, v, y); link(this.tree, v, x, lx); link(this.tree, u, y, ly); setLen(this.tree, u, v, best.t);
          this.cache.clear(); moves++; improved = true; lnl = best.lnl;
        }
      }
      lnl = this.smooth(6, 0.002); onStep?.(round, lnl);
      if (!improved) break;
    }
    return { lnl, moves };
  }
}
/** Brent's minimiser of f on [lo, hi]. */
function brent(f: (x: number) => number, lo: number, hi: number, x0: number, tol: number): number {
  const g = 0.3819660112501051; let a = lo, b = hi, x = x0, w = x, v = x, fx = f(x), fw = fx, fv = fx, d = 0, e = 0;
  for (let i = 0; i < 60; i++) {
    const m = (a + b) / 2, tol1 = tol * Math.abs(x) + 1e-9, tol2 = 2 * tol1;
    if (Math.abs(x - m) <= tol2 - (b - a) / 2) break;
    let u: number, golden = true;
    if (Math.abs(e) > tol1) { const r = (x - w) * (fx - fv), q0 = (x - v) * (fx - fw); let p = (x - v) * q0 - (x - w) * r, q = 2 * (q0 - r); if (q > 0) p = -p; q = Math.abs(q); if (Math.abs(p) < Math.abs(0.5 * q * e) && p > q * (a - x) && p < q * (b - x)) { e = d; d = p / q; u = x + d; if (u - a < tol2 || b - u < tol2) d = x < m ? tol1 : -tol1; golden = false; } }
    if (golden) { e = x < m ? b - x : a - x; d = g * e; }
    u = x + (Math.abs(d) >= tol1 ? d : d > 0 ? tol1 : -tol1);
    const fu = f(u);
    if (fu <= fx) { if (u < x) b = x; else a = x; v = w; fv = fw; w = x; fw = fx; x = u; fx = fu; }
    else { if (u < x) a = u; else b = u; if (fu <= fw || w === x) { v = w; fv = fw; w = u; fw = fu; } else if (fu <= fv || v === x || v === w) { v = u; fv = fu; } }
  }
  return x;
}


/** Read a Newick tree over the alignment's taxon names (a rooted pair at the base is merged into one branch). */
export function parseNewick(text: string, names: string[]): Tree {
  const s = text.trim().replace(/\s+/g, ' '); let i = 0;
  type P = { name?: string; len: number; kids: P[] };
  const tok = (): P => {
    const node: P = { len: 0, kids: [] };
    if (s[i] === '(') { i++; do { node.kids.push(tok()); } while (s[i] === ',' && ++i); if (s[i] !== ')') throw new Error('The Newick text has an unbalanced bracket.'); i++; }
    let nm = ''; if (s[i] === "'") { i++; while (i < s.length && s[i] !== "'") nm += s[i++]; i++; } else while (i < s.length && !/[,():;]/.test(s[i])) nm += s[i++];
    if (nm) node.name = nm.trim();
    if (s[i] === ':') { i++; let d = ''; while (i < s.length && /[0-9eE.+-]/.test(s[i])) d += s[i++]; node.len = Number(d) || 0; }
    return node;
  };
  const root = tok(), n = names.length, N = nodeCount(n), t: Tree = { n, adj: Array.from({ length: N }, () => []), len: new Float64Array(N * N) };
  let next = n; const seen = new Set<string>();
  const place = (x: P): number => {
    if (!x.kids.length) { const id = names.indexOf(x.name ?? ''); if (id < 0) throw new Error(`The tree has a taxon "${x.name}" that is not in the alignment.`); seen.add(x.name!); return id; }
    const id = next++; if (id >= N) throw new Error('The tree has too many branches for this alignment (it must be a binary tree).'); return id;
  };
  const walk = (x: P, id: number) => { for (const k of x.kids) { const c = place(k); link(t, id, c, Math.max(k.len, 1e-6)); walk(k, c); } };
  if (root.kids.length === 2) { const [a, b] = root.kids, ia = place(a), ib = place(b); link(t, ia, ib, Math.max(a.len + b.len, 1e-6)); walk(a, ia); walk(b, ib); }
  else { const id = next++; walk(root, id); }
  if (seen.size !== n || next !== N) throw new Error('The tree must be a fully resolved (binary) tree containing every taxon in the alignment exactly once.');
  return t;
}

// ---------- splits, support, Newick, rooting ----------
/** Canonical split key of every inner edge: the tips on the side away from tip 0. */
export function splitsOf(t: Tree): Map<string, [number, number]> {
  const out = new Map<string, [number, number]>(), n = t.n;
  const tipsBeyond = (x: number, from: number): number[] => (x < n ? [x] : t.adj[x].filter((y) => y !== from).flatMap((y) => tipsBeyond(y, x)));
  for (const [a, b] of treeEdges(t)) { if (a < n || b < n) continue; const side = tipsBeyond(b, a), other = side.includes(0) ? tipsBeyond(a, b) : side; out.set(other.slice().sort((x, y) => x - y).join(','), [a, b]); }
  return out;
}
export type RNode = { id: number; name?: string; len: number; kids: RNode[]; support?: number };
/** Root the tree at the midpoint of the longest tip-to-tip path, or on the branch to one tip (the outgroup). */
export function rootTree(t: Tree, names: string[], root: 'midpoint' | number, support?: Map<string, number>): RNode {
  const n = t.n;
  const sp = support ? new Map([...splitsOf(t)].map(([k, e]) => [`${Math.min(...e)}-${Math.max(...e)}`, support.get(k)])) : null;
  const dists = (s: number) => { const d = new Map<number, number>([[s, 0]]), st = [s]; while (st.length) { const x = st.pop()!; for (const y of t.adj[x]) if (!d.has(y)) { d.set(y, d.get(x)! + getLen(t, x, y)); st.push(y); } } return d; };
  let ea: number, eb: number, frac = 0.5;
  if (root === 'midpoint') {
    let best = -1, ta = 0, tb = 1; for (let i = 0; i < n; i++) { const d = dists(i); for (let j = i + 1; j < n; j++) if (d.get(j)! > best) { best = d.get(j)!; ta = i; tb = j; } }
    const path: number[] = []; const find = (x: number, from: number, goal: number): boolean => { if (x === goal) { path.push(x); return true; } for (const y of t.adj[x]) if (y !== from && find(y, x, goal)) { path.push(x); return true; } return false; };
    find(ta, -1, tb); path.reverse(); // from ta to tb
    let acc = 0; ea = path[0]; eb = path[1]; frac = 0.5;
    for (let i = 0; i + 1 < path.length; i++) { const l = getLen(t, path[i], path[i + 1]); if (acc + l >= best / 2 - 1e-12) { ea = path[i]; eb = path[i + 1]; frac = l > 0 ? (best / 2 - acc) / l : 0.5; break; } acc += l; }
  } else { ea = root; eb = t.adj[root][0]; frac = 0.5; }
  const build = (x: number, from: number, l: number): RNode => {
    const key = `${Math.min(x, from)}-${Math.max(x, from)}`;
    const node: RNode = { id: x, len: l, kids: [], name: x < n ? names[x] : undefined, support: from >= 0 && x >= n && from >= n ? sp?.get(key) : undefined };
    if (x >= n) node.kids = t.adj[x].filter((y) => y !== from).map((y) => build(y, x, getLen(t, x, y)));
    return node;
  };
  const L = getLen(t, ea, eb), a = build(ea, eb, L * frac), b = build(eb, ea, L * (1 - frac));
  const key = `${Math.min(ea, eb)}-${Math.max(ea, eb)}`, s = sp?.get(key); if (ea >= n && eb >= n && s !== undefined) { a.support = s; b.support = s; }
  return { id: -1, len: 0, kids: [a, b] };
}
const q = (s: string) => (/[\s(),:;'\[\]]/.test(s) ? `'${s.replace(/'/g, "''")}'` : s);
export function newick(r: RNode, digits = 6, lengths = true): string {
  const w = (x: RNode, top: boolean): string => (x.kids.length ? `(${x.kids.map((k) => w(k, false)).join(',')})` : q(x.name ?? '')) + (x.kids.length && x.support !== undefined ? String(Math.round(x.support)) : '') + (lengths && !top ? `:${Number(x.len.toFixed(digits))}` : '');
  return w(r, true) + ';';
}
export type Placed = { x: number; y: number; node: RNode; parentX: number | null; parentY: number | null };
export function layout(r: RNode): { items: Placed[]; maxX: number; leaves: number } {
  const items: Placed[] = []; let leaf = 0, maxX = 0;
  const go = (x: RNode, depth: number, px: number | null, py: number | null): number => {
    const X = depth + x.len; maxX = Math.max(maxX, X);
    const it: Placed = { x: X, y: 0, node: x, parentX: px, parentY: py }; items.push(it);
    if (!x.kids.length) { it.y = leaf++; return it.y; }
    const ys = x.kids.map((k) => go(k, X, X, 0)); it.y = (Math.min(...ys) + Math.max(...ys)) / 2;
    return it.y;
  };
  go(r, 0, null, null);
  const byNode = new Map(items.map((i) => [i.node, i]));
  for (const it of items) for (const k of it.node.kids) { const c = byNode.get(k)!; c.parentY = it.y; c.parentX = it.x; }
  return { items, maxX, leaves: leaf };
}

// ---------- the whole analysis ----------
export type Fitted = { spec: Spec; par: Params; lnl: number; k: number; aic: number; aicc: number; bic: number; tree: Tree };
const kOf = (spec: Spec, S: number, n: number) => modelParamCount(spec, S) + 2 * n - 3;
export function scoreOf(lnl: number, k: number, sites: number) { return { aic: -2 * lnl + 2 * k, aicc: -2 * lnl + 2 * k + (2 * k * (k + 1)) / Math.max(1, sites - k - 1), bic: -2 * lnl + k * Math.log(sites) }; }
export function startTree(pat: Patterns, type: 'dna' | 'protein', spec: Spec): Tree { return njTree(distanceMatrix(pat, type, type === 'dna' && spec.family !== 'JC')); }

/** Fit one model on a given tree (branch lengths and model numbers optimised; topology kept). */
export function fitModel(pat: Patterns, type: 'dna' | 'protein', spec: Spec, tree: Tree, start?: Params, precise = false): Fitted {
  const f = new Fit(pat, type, spec, start ?? defaultParams(), cloneTree(tree)), lnl = f.optimiseModel(precise ? 20 : 8, precise ? 0.0005 : 0.002), k = kOf(spec, pat.S, pat.n), sites = pat.w.reduce((s, v) => s + v, 0);
  return { spec, par: f.par, lnl, k, ...scoreOf(lnl, k, sites), tree: f.tree };
}
export function candidateSpecs(type: 'dna' | 'protein'): Spec[] {
  const fam = type === 'dna' ? DNA_FAMILIES : PROTEIN_FAMILIES, out: Spec[] = [];
  for (const family of fam) for (const inv of [false, true]) for (const gamma of [false, true]) out.push({ family, inv, gamma });
  return out;
}
/** ML tree search under one model: NJ start, model numbers and branch lengths, NNI moves, final polish. */
export function searchTree(pat: Patterns, type: 'dna' | 'protein', spec: Spec, start?: Params, startTreeIn?: Tree, onStep?: (msg: string) => void): Fitted {
  const t0 = startTreeIn ?? startTree(pat, type, spec);
  let f = new Fit(pat, type, spec, start ?? defaultParams(), cloneTree(t0));
  onStep?.('Fitting the model on the starting tree');
  f.optimiseModel(3, 0.05);
  onStep?.('Looking for a better tree (NNI moves)');
  const r = f.nniSearch(20, (round, l) => onStep?.(`Tree search, round ${round + 1}: ln L = ${l.toFixed(2)}`));
  if (r.moves) { onStep?.('Polishing the model numbers'); f.optimiseModel(4, 0.005); } else f.optimiseModel(2, 0.005);
  const lnl = f.logLik(), k = kOf(spec, pat.S, pat.n), sites = pat.w.reduce((s, v) => s + v, 0);
  return { spec, par: f.par, lnl, k, ...scoreOf(lnl, k, sites), tree: f.tree };
}
/** One bootstrap replicate: resample sites, rebuild the tree with the model numbers kept; returns the split keys. */
export function bootstrapReplicate(aln: Aln, spec: Spec, par: Params, seed: number, mode: 'nj' | 'ml'): string[] {
  const r = rng(seed), cols = Array.from({ length: aln.len }, () => r.int(0, aln.len - 1)), pat = patterns(aln, cols);
  let tree = startTree(pat, aln.type, spec);
  if (mode === 'ml') { const f = new Fit(pat, aln.type, spec, par, tree); f.smooth(3, 0.01); f.nniSearch(10); tree = f.tree; }
  return [...splitsOf(tree).keys()];
}
/** Support (percent of replicates) for each split of the ML tree. */
export function supportFrom(tree: Tree, reps: string[][]): Map<string, number> {
  const out = new Map<string, number>(); const have = reps.length || 1;
  for (const k of splitsOf(tree).keys()) out.set(k, (100 * reps.filter((r) => r.includes(k)).length) / have);
  return out;
}

// ---------- example data (made up: simulated with HKY85 + gamma on a fixed tree; see tests) ----------
export const EXAMPLE_FASTA = `>Tax_A
TTAGAACATGAAGCTAATTCTTTCTTCCGCGAGAAATGTGTGAAGCTGGGTTCATAGAACATGCTGTATATCAGGACGCAATCTGGACATTAAGTAAATG
TAAGCGCCACGCGCGTGGCTACAAGATTATGCACGGGATCATCTCGGCCCTTCACCTGACAACTGCCTGTCTCAACGAAAAGCCTAGAATTGGATACGGG
GTCCGAAAAACGAAAATCCCAAACTGGACAGAATATCAGGGGATAAGGAGGATTTGACGAGGGTGATAAAGACTCCTACTGCGGAAATCGAATTCATCAG
TCTCGAGTTAATAAAGGAAATACTACGCAGTCTGGACAACTTAACTAGAGAATTAAGAAATGATTTGGTTCATACCTGATACGGGAATTTATGAAAGATT
>Tax_B
TTAGAACATGAAGCTAATTCTTTCTTCCGCGAGAAATGTGTGAAGCTGGGTTCATAGAACATGCTGTATATCAGGAAGCAATCTGGGCATCAAGTAAACG
GAAGCGCCACGCGCGTGGCTACAAGATTATGCACGTGATCATCTTGGCCTTTGACCTGACAACTGCCTGTCTCACCGAAAAGCCTGGAATAGGATATGGG
GTCCCAAAAACGAAAATCCCAAACTGGACAGAATATCGGAGGATGAGAAGGAATTGACGAGGGTGATAAAGGATCCTACTGCGGAAATCGAATTCATCAG
TCTCGAGTTTATAAGGGGAATACTACGCGGTCTGGACAACTTAACTAGACAATCAAGAAATGATTTTGTTCGTGTCTGATACGGGGATTTATGAAGGATT
>Tax_C
TTAAAACGTGAAGATAATACTTTTTTCCGCGAGAAATGCGTGAAGCTGGGTTCATAGAACATACTGTATATCAAGTAGCAATCTGGACATTAAGTAAATG
GAAGCGCCACGCGCGCGGCTACAGGATTATGTATGGGAACACCTTGACCCTCCACCTGACCGCTACCTGTCTCAACGAAAAGCCTAGAATAGGGTACGGA
GTCCGAAAAACGAAGATCCCAAACTGGACAGAATATCCGAGGATGAGGAGGAGGTGACGAGGCTGATAAAGGATCCTACTGCGGAAAACGAATTCATCAG
TCTCGAGTTCATAAGGGGAATACTACGCGTTCTGAACAACTTAACTAGACAATAAAGGAATGATTTTGTTCTTACCCGATACAGGAATCTATGGAGGGTT
>Tax_D
TTAAAACATGAAGACAATTCTTTTTTCCGCGAGAAATGCATGAAGCTGGGTTCATAGAACATGCTGTATACCAGGAAGCAATGTGGACATCAAGTAAATG
GAAGCACCACGCGCGTGGCTACAAGATTATGCACGGGAACACCTTGGCCCTTTAGCTGACAACTGCCTGTCTCAGCGAAAAGCCTAGAATAGGATACGGG
GTCCTGAAAACGAAAATCCCAAACGGGACAGAATATCAGGGGAGAAGAAGGATGTGTCGGGGGCGACAAAGGATCCTATTTCGGAAATCGAATTCATCAG
TCTCGAGTTCATAAGCGGAATACTTCGCAATTTGGACAACTTAATTAAAAGATTAAGGATTGATTTTGTTCGTACCCGATACAGGAATCTATGAAGAATT
>Tax_E
TTAAAACATGCAGACAATTCTTTATTCCGCGAGAATTGCATGAAGCTGGGTTCATAGAACATACTGTATACCAGGAAGCAATCTGGACATCAAGGAAATG
GAAGCACCAAGTGCGTGGCTACAAGATTATGCACGGGAACACCTTGGCCCTTTAGCTGACAGCTGCTAGTCTCAACGAAAAGCCTGGAACAGGATACAGG
GTCCCAAAAACGAAAATCCCAAACGGGACAGAATATCAGGGGAGAAGAAGGATGTGTCGAGGGTGATAAAGGATCCTATTTCGGAAATCGAATTCATCAG
TCTCGAGTTTATAACGGAAATACTACGCGATTTGAACAACTTAAATAGAAGATTAAGGAATGATTTTGTTCGTACCCAATACAGGAATCTATGAAGAATT
>Tax_F
TTAAAACATGAAGATAATTCTTGTTTCCGTGAGAAGTGCATGAAGCTGGGTTCGTAGAAAATACTGTATATTAGGAGGCAATCTGGGCAACAAGGAAATA
TAAGCACCACGCGTGTGGCTACGAGATTCTGCACTAGAACACCATGGTCTTTCATCTGGCTAGTGGCTGTCTCAACGGAAAGCCTGGAATAGGATACGGG
GTCCCTAAAACGAAAATCCCAAACGGGACAGAATATCAGGGGAAAAGAAGGACATGTCGAGGGTGATAAAGAATCCTACTGCGGAAATCGAATTCATCAC
TCTCGAGTTGATAAGGGAAATACTACGCAGTTTGGACAACTTAACTAGAAGATTAACGAACGATTTTGTTCCTGCCCGATACAGGAATTTATGAAAAGTC
>Tax_G
TTAAAACATGAAGATAACTCTTTTTTCCGCGAGAAATGCGTGAAGCTGGATTCATAGAAAATACTGTATATTAGGAGGCAATCTGGGCAACAAGAAAATG
CAGGCGCCACGCGTGTGGCTACGAGATTCTGCACAGGAACACCCTGGTCCTTCACCTGGCGACTGTCTGTCTCAACGAAAAGCCTAGAATAGGGTACGGG
GTCCCTAAAACGAAAATCCCAAACGGGACAGAATATCAGGGGAAAAGAAGGACATGTCGGGGGTGATAAAGGATCCTATTGCGGAAATCGAATTCATCAC
TCTCGAGTTGATAAGGGGAATACTACGCAGTTTGGACAACTTAACTAGAAGATTAAGGAACAATTTTGTTCGTACCCGATACAGGAATCTATGAAAAATT
>Tax_H
ATAAAACATGAAGACAATGCTTTATTCCGAGAGAATTGCGTGAAGCTGGGTTCATAGAAAATACTGTATATTAAGAAGAAATCTGGGCAACAAGTAAATG
TAAACACCACGCGTGTGGCTACGTGATTATGCATGGGAACACCCTGGCCATTCTCCTCACAGTTGCGTGTCTTAACGAAAAGCCTATAATAGGGTATGGA
GTCCCTAAAACAAAAATCCCAAATGGGACAGTATATCGGGGGAAAAGAAGGACGTGTCGAGGGTGTTAAGGGATCCTATTACGGAAACCGAATTCATCAC
TATCGAGTAGATAACGGGAATACTACGCAGTTTGGACAACTTAATTAGAAAAATAAAGAATGATTTTGGTCATACCCGATACAGGAATCTATGAAAAGTT
>Tax_I
TTAAAACACGAAGACAATGCTTTGTTCCGGGAGAACTGCATGAAACTGGATTCATAGAAAATTCTGGATATTAAGAAGAAATCTGAACAACAAGCAAAGG
AAAGCTTCACGCGTGTGGCTACAAGATTATGTACAGGAACACCCTGGCCCTTCACCTCACACTTGCCAGTCTCAACGAAAAGCCTGTAACAGGATACGGG
GTCCCTAAAACGAAAATCCCAAACGGGACAAAATATCAGGGGAAAAGAAGGACATGTCGGGGGTGTTAAGGGATTTTATTACGGAAATCGAATTCATCAC
TCTCGAGTTAACAAAAGGAATACCACGCAATTTGGACAACTTAACTAGAAATGTAAGGAATGATTTTGTTCGTACCCGATACAGGAATATATGAAAAGTA
>Tax_J
TTAAAACATGAAGACAATGCTTTGTTCCGGGAGAACTGCATGAAGCTGGATTCATAGAAAATTCTGTATATTAAGAAGAAATCTGGGCAACAAGGAAAGG
AAAGCTTCACGCGTGTGGCTACCAGATTATGTACAGGAACAACCTGGTCCTTCACCTCACAGCTGCCTCTCTCAACGAAAAGCCTGTAATAGGATACGGG
GTGCCTAAAACGAAAATCCCAAATGGGACAGAATATCAGGGGAAAAGAAGGACATGACGAGGGTGTTAAGGGATATTATTACGGAAATCGAATTCATCAC
TCTCGAGTTGACAAGAGGAATACTACGCCATTTGGACAACTTAACTAGTAATGTAAGGAATGATTTTGATCATCCCCGATACAGGAATCTATGGAAAGTA
`;
