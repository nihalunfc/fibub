// Multiple sequence alignment in plain TypeScript (no DOM): progressive alignment along a guide tree (UPGMA or
// neighbour joining from k-mer or full-alignment distances), profile-profile alignment with affine gap costs,
// tree-dependent iterative refinement that keeps a change only if the weighted sum-of-pairs score rises, and the
// outputs: Clustal-style conservation line, consensus, percent identity, FASTA, Clustal and Newick text.
// Design follows the progressive scheme of Clustal W (Thompson et al. 1994) and the stages of MUSCLE (Edgar 2004):
// k-mer distances, guide tree, progressive alignment, refinement. It is a simpler program: expect quality close
// to, but not equal to, those programs on easy and moderately hard sets.
import { upgma, nj, edgesNewick } from './treebuild.ts';
import { parseNewick, midpointRoot, toNewick, leaves, type Node, type Tree } from './newick.ts';

export type Kind = 'protein' | 'dna';
export const AA = 'ARNDCQEGHILKMFPSTWYVBZX';
// BLOSUM62 (Henikoff and Henikoff 1992), rows and columns in the order of AA; values as in Biopython's table.
const B62 = [
  '4,-1,-2,-2,0,-1,-1,0,-2,-1,-1,-1,-1,-2,-1,1,0,-3,-2,0,-2,-1,0',
  '-1,5,0,-2,-3,1,0,-2,0,-3,-2,2,-1,-3,-2,-1,-1,-3,-2,-3,-1,0,-1',
  '-2,0,6,1,-3,0,0,0,1,-3,-3,0,-2,-3,-2,1,0,-4,-2,-3,3,0,-1',
  '-2,-2,1,6,-3,0,2,-1,-1,-3,-4,-1,-3,-3,-1,0,-1,-4,-3,-3,4,1,-1',
  '0,-3,-3,-3,9,-3,-4,-3,-3,-1,-1,-3,-1,-2,-3,-1,-1,-2,-2,-1,-3,-3,-2',
  '-1,1,0,0,-3,5,2,-2,0,-3,-2,1,0,-3,-1,0,-1,-2,-1,-2,0,3,-1',
  '-1,0,0,2,-4,2,5,-2,0,-3,-3,1,-2,-3,-1,0,-1,-3,-2,-2,1,4,-1',
  '0,-2,0,-1,-3,-2,-2,6,-2,-4,-4,-2,-3,-3,-2,0,-2,-2,-3,-3,-1,-2,-1',
  '-2,0,1,-1,-3,0,0,-2,8,-3,-3,-1,-2,-1,-2,-1,-2,-2,2,-3,0,0,-1',
  '-1,-3,-3,-3,-1,-3,-3,-4,-3,4,2,-3,1,0,-3,-2,-1,-3,-1,3,-3,-3,-1',
  '-1,-2,-3,-4,-1,-2,-3,-4,-3,2,4,-2,2,0,-3,-2,-1,-2,-1,1,-4,-3,-1',
  '-1,2,0,-1,-3,1,1,-2,-1,-3,-2,5,-1,-3,-1,0,-1,-3,-2,-2,0,1,-1',
  '-1,-1,-2,-3,-1,0,-2,-3,-2,1,2,-1,5,0,-2,-1,-1,-1,-1,1,-3,-1,-1',
  '-2,-3,-3,-3,-2,-3,-3,-3,-1,0,0,-3,0,6,-4,-2,-2,1,3,-1,-3,-3,-1',
  '-1,-2,-2,-1,-3,-1,-1,-2,-2,-3,-3,-1,-2,-4,7,-1,-1,-4,-3,-2,-2,-1,-2',
  '1,-1,1,0,-1,0,0,0,-1,-2,-2,0,-1,-2,-1,4,1,-3,-2,-2,0,0,0',
  '0,-1,0,-1,-1,-1,-1,-2,-2,-1,-1,-1,-1,-2,-1,1,5,-2,-2,0,-1,-1,0',
  '-3,-3,-4,-4,-2,-2,-3,-2,-2,-3,-2,-3,-1,1,-4,-3,-2,11,2,-3,-4,-3,-2',
  '-2,-2,-2,-3,-2,-1,-2,-3,2,-1,-1,-2,-1,3,-3,-2,-2,2,7,-1,-3,-2,-1',
  '0,-3,-3,-3,-1,-2,-2,-3,-3,3,1,-2,1,-1,-2,-2,0,-3,-1,4,-3,-2,-1',
  '-2,-1,3,4,-3,0,1,-1,0,-3,-4,0,-3,-3,-2,0,-1,-4,-3,-3,4,1,-1',
  '-1,0,0,1,-3,3,4,-2,0,-3,-3,1,-1,-3,-1,0,-1,-3,-2,-2,1,4,-1',
  '0,-1,-1,-1,-2,-1,-1,-1,-1,-1,-1,-1,-1,-1,-2,0,0,-2,-1,-1,-1,-1,-1',
].map((r) => r.split(',').map(Number));
export const BLOSUM62 = B62;
const AA_INDEX: Record<string, number> = Object.fromEntries([...AA].map((c, i) => [c, i]));
export const DNA = 'ACGTN';
const DNA_INDEX: Record<string, number> = { A: 0, C: 1, G: 2, T: 3, N: 4 };

export type Seq = { name: string; seq: string };
/** Read FASTA: letters only (gaps, spaces, digits and * dropped), upper case, U becomes T for DNA decided later. */
export function parseFasta(text: string): Seq[] {
  const out: Seq[] = []; let cur: Seq | null = null;
  for (const raw of text.replace(/\r/g, '').split('\n')) {
    const line = raw.trim(); if (!line) continue;
    if (line.startsWith('>')) { cur = { name: line.slice(1).trim() || `Seq${out.length + 1}`, seq: '' }; out.push(cur); continue; }
    if (line.startsWith(';')) continue;
    if (!cur) throw new Error('FASTA starts with a line beginning with >, then the name.');
    cur.seq += line.replace(/[^A-Za-z]/g, '').toUpperCase();
  }
  return out.filter((s) => s.seq.length > 0);
}
export function guessKind(seqs: Seq[]): Kind {
  let n = 0, d = 0; for (const s of seqs) for (const c of s.seq) { n++; if ('ACGTUN'.includes(c)) d++; }
  return n && d / n > 0.9 ? 'dna' : 'protein';
}

export type Scoring = { kind: Kind; sub: Float64Array; size: number; code: (c: string) => number; open: number; ext: number; endFactor: number; match: number; mismatch: number };
export function makeScoring(kind: Kind, o: { open?: number; ext?: number; endFactor?: number; match?: number; mismatch?: number } = {}): Scoring {
  const open = o.open ?? 10, ext = o.ext ?? 0.5, endFactor = o.endFactor ?? 0.5;
  if (kind === 'protein') {
    const size = AA.length, sub = new Float64Array(size * size);
    for (let i = 0; i < size; i++) for (let j = 0; j < size; j++) sub[i * size + j] = B62[i][j];
    return { kind, sub, size, code: (c) => AA_INDEX[c] ?? 22, open, ext, endFactor, match: 0, mismatch: 0 };
  }
  const match = o.match ?? 5, mismatch = o.mismatch ?? -4, size = 5, sub = new Float64Array(25);
  for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) sub[i * 5 + j] = i === 4 || j === 4 ? 0 : i === j ? match : mismatch;
  return { kind, sub, size, code: (c) => DNA_INDEX[c === 'U' ? 'T' : c] ?? 4, open, ext, endFactor, match, mismatch };
}
export const letters = (sc: Scoring) => (sc.kind === 'protein' ? AA : DNA);

// ---------- distances ----------
/** Fraction of shared k-mers (MUSCLE's k-mer measure): sum of min counts over the shorter k-mer total; distance = 1 - F. */
export function kmerDistances(codes: Uint8Array[], k: number, size: number): number[][] {
  const n = codes.length, maps = codes.map((c) => { const m = new Map<number, number>(); for (let i = 0; i + k <= c.length; i++) { let h = 0; for (let j = 0; j < k; j++) h = h * size + c[i + j]; m.set(h, (m.get(h) ?? 0) + 1); } return m; });
  const D = Array.from({ length: n }, () => new Array(n).fill(0));
  for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) {
    const [s, t] = maps[a].size <= maps[b].size ? [maps[a], maps[b]] : [maps[b], maps[a]]; let common = 0;
    for (const [h, c] of s) { const e = t.get(h); if (e) common += Math.min(c, e); }
    const tot = Math.max(1, Math.min(codes[a].length, codes[b].length) - k + 1), d = 1 - Math.min(1, common / tot);
    D[a][b] = D[b][a] = d;
  }
  return D;
}

/** Global pairwise alignment (Gotoh, affine gaps) of two code arrays; returns the score and the two aligned rows (-1 = gap). */
export function pairAlign(a: Uint8Array, b: Uint8Array, sc: Scoring): { score: number; ra: number[]; rb: number[] } {
  const p = profileOf([Int16Array.from(a)], [1], sc), q = profileOf([Int16Array.from(b)], [1], sc), r = alignProfiles(p, q, sc);
  const ra: number[] = [], rb: number[] = [];
  for (let c = 0; c < r.cols.length; c++) { const [i, j] = r.cols[c]; ra.push(i >= 0 ? a[i] : -1); rb.push(j >= 0 ? b[j] : -1); }
  return { score: r.score, ra, rb };
}
/** Distances from full pairwise alignments: 1 - identity over aligned residue pairs. */
export function fullDistances(codes: Uint8Array[], sc: Scoring, budget = 4e8): { D: number[][]; used: boolean } {
  const n = codes.length; let cells = 0; for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) cells += codes[a].length * codes[b].length;
  if (cells > budget) return { D: [], used: false };
  const D = Array.from({ length: n }, () => new Array(n).fill(0));
  for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) { const r = pairAlign(codes[a], codes[b], sc); let id = 0, al = 0; for (let c = 0; c < r.ra.length; c++) if (r.ra[c] >= 0 && r.rb[c] >= 0) { al++; if (r.ra[c] === r.rb[c]) id++; } D[a][b] = D[b][a] = al ? 1 - id / al : 1; }
  return { D, used: true };
}

// ---------- guide tree ----------
export type GNode = { leaf: number; left?: GNode; right?: GNode; len: number; id: number };
export type Guide = { root: GNode; newick: string; weights: number[] };

/** Build a rooted binary guide tree (UPGMA, or neighbour joining rooted at the midpoint) with the existing tree-builder code. */
export function guideTree(D: number[][], names: string[], method: 'upgma' | 'nj'): Guide {
  const n = names.length;
  const safe = names.map((_, i) => `s${i}`);
  let newick: string;
  if (method === 'upgma' || n < 3) newick = upgma(D, safe);
  else newick = toNewick(midpointRoot(parseNewick(edgesNewick(nj(D), safe, true))));
  const t = parseNewick(newick);
  let id = 0;
  const conv = (x: Node): GNode => {
    if (!x.children.length) return { leaf: Number(x.name.slice(1)), len: Math.max(0, x.length ?? 0), id: id++ };
    let kids = x.children.map(conv);
    while (kids.length > 2) { const a = kids.shift()!, b = kids.shift()!; kids.unshift({ leaf: -1, left: a, right: b, len: 0, id: id++ }); }
    return { leaf: -1, left: kids[0], right: kids[1], len: Math.max(0, x.length ?? 0), id: id++ };
  };
  const root = conv(t.root);
  // sequence weights: each branch length shared among the leaves below it (Thompson et al. 1994)
  const w = new Array(n).fill(0), size = (g: GNode): number => (g.leaf >= 0 ? 1 : size(g.left!) + size(g.right!));
  const walk = (g: GNode, acc: number) => { const a = acc + g.len / size(g); if (g.leaf >= 0) w[g.leaf] = a; else { walk(g.left!, a); walk(g.right!, a); } };
  walk(root, 0);
  let sw = w.reduce((x, y) => x + y, 0); if (!(sw > 0)) { w.fill(1); sw = n; }
  const named = (x: Node): void => { if (!x.children.length) x.name = names[Number(x.name.slice(1))]; else x.children.forEach(named); };
  named(t.root);
  return { root, newick: toNewick(t as Tree), weights: w.map((v) => v / sw) };
}
export const leafList = (g: GNode): number[] => (g.leaf >= 0 ? [g.leaf] : [...leafList(g.left!), ...leafList(g.right!)]);

// ---------- profiles ----------
export type Profile = { n: number; idx: Int16Array[]; frq: Float64Array[]; gapFrac: Float64Array };
/** Profile of rows (codes, -1 = gap) with weights that sum to 1. */
export function profileOf(rows: Int16Array[], weights: number[], sc: Scoring): Profile {
  const L = rows[0].length, sw = weights.reduce((a, b) => a + b, 0) || 1, idx: Int16Array[] = [], frq: Float64Array[] = [], gapFrac = new Float64Array(L), acc = new Float64Array(sc.size);
  for (let c = 0; c < L; c++) {
    acc.fill(0); let g = 0;
    for (let r = 0; r < rows.length; r++) { const v = rows[r][c], w = weights[r] / sw; if (v < 0) g += w; else acc[v] += w; }
    const ii: number[] = [], ff: number[] = []; for (let a = 0; a < sc.size; a++) if (acc[a] > 0) { ii.push(a); ff.push(acc[a]); }
    idx.push(Int16Array.from(ii)); frq.push(Float64Array.from(ff)); gapFrac[c] = g;
  }
  return { n: L, idx, frq, gapFrac };
}

export type PathResult = { score: number; cols: [number, number][] };
/**
 * Profile-profile global alignment, Gotoh affine gaps. A column pair scores sum_ab f_a g_b S(a,b); a gap column opposite
 * a profile column costs open (first column of a run) or ext, each scaled by 1 minus that column's gap fraction, so
 * gaps next to gaps are cheap. End gaps cost endFactor times the opening cost. Returns the column pairing (-1 = gap).
 */
export function alignProfiles(P: Profile, Q: Profile, sc: Scoring): PathResult {
  const n = P.n, m = Q.n, A = sc.size, W = m + 1, NEG = -1e30;
  // T[j][a] = sum_b g_jb S(a,b)
  const T = new Float64Array(m * A);
  for (let j = 0; j < m; j++) { const ii = Q.idx[j], ff = Q.frq[j]; for (let k = 0; k < ii.length; k++) { const b = ii[k], f = ff[k]; for (let a = 0; a < A; a++) T[j * A + a] += f * sc.sub[a * A + b]; } }
  const tb = new Uint8Array((n + 1) * W); // bits 0-1: pred of M, 2-3: pred of X, 4-5: pred of Y (0 = M, 1 = X, 2 = Y)
  let Mp = new Float64Array(W).fill(NEG), Xp = new Float64Array(W).fill(NEG), Yp = new Float64Array(W).fill(NEG);
  let Mc = new Float64Array(W), Xc = new Float64Array(W), Yc = new Float64Array(W);
  Mp[0] = 0;
  const gpP = (i: number, last: boolean) => (1 - P.gapFrac[i]) * (last ? sc.endFactor : 1), gpQ = (j: number, last: boolean) => (1 - Q.gapFrac[j]) * (last ? sc.endFactor : 1);
  // first row (i = 0): only Y moves
  for (let j = 1; j <= m; j++) { const s = 1 - Q.gapFrac[j - 1]; Yp[j] = Math.max(j === 1 ? -sc.open * sc.endFactor * s : NEG, Yp[j - 1] - sc.ext * s * 1); if (j === 1) Yp[j] = -sc.open * sc.endFactor * s; else Yp[j] = Yp[j - 1] - sc.ext * s; tb[j] = (2 << 4) | (2 << 4 & 0); tb[j] = 2 << 4 | (j === 1 ? 0 : 2 << 4) & 0x30; tb[j] = (j === 1 ? 0 : 2) << 4; }
  let last = 0;
  for (let i = 1; i <= n; i++) {
    const fi = P.idx[i - 1], ff = P.frq[i - 1], gx = 1 - P.gapFrac[i - 1];
    Mc[0] = NEG; Yc[0] = NEG; Xc[0] = i === 1 ? -sc.open * sc.endFactor * gx : Xp[0] - sc.ext * gx; tb[i * W] = (i === 1 ? 0 : 1) << 2;
    for (let j = 1; j <= m; j++) {
      let cs = 0; for (let k = 0; k < fi.length; k++) cs += ff[k] * T[(j - 1) * A + fi[k]];
      // M from diagonal
      let b = Mp[j - 1], pm = 0; if (Xp[j - 1] > b) { b = Xp[j - 1]; pm = 1; } if (Yp[j - 1] > b) { b = Yp[j - 1]; pm = 2; }
      Mc[j] = b + cs;
      // X: consume P column i against a gap (move down). End gap if j is 0 or m.
      const endX = j === m, ox = sc.open * gx * (endX ? sc.endFactor : 1), ex = sc.ext * gx;
      let bx = Mp[j] - ox, px = 0; if (Xp[j] - ex > bx) { bx = Xp[j] - ex; px = 1; } if (Yp[j] - ox > bx) { bx = Yp[j] - ox; px = 2; }
      Xc[j] = bx;
      // Y: consume Q column j against a gap (move right). End gap if i is n.
      const gy = 1 - Q.gapFrac[j - 1], endY = i === n, oy = sc.open * gy * (endY ? sc.endFactor : 1), ey = sc.ext * gy;
      let by = Mc[j - 1] - oy, py = 0; if (Yc[j - 1] - ey > by) { by = Yc[j - 1] - ey; py = 2; } if (Xc[j - 1] - oy > by) { by = Xc[j - 1] - oy; py = 1; }
      Yc[j] = by;
      tb[i * W + j] = pm | (px << 2) | (py << 4);
    }
    [Mp, Mc] = [Mc, Mp]; [Xp, Xc] = [Xc, Xp]; [Yp, Yc] = [Yc, Yp];
    last = i;
  }
  void gpP; void gpQ; void last;
  let st = 0, best = Mp[m]; if (Xp[m] > best) { best = Xp[m]; st = 1; } if (Yp[m] > best) { best = Yp[m]; st = 2; }
  const cols: [number, number][] = []; let i = n, j = m;
  while (i > 0 || j > 0) {
    const t = tb[i * W + j];
    if (st === 0) { cols.push([i - 1, j - 1]); st = t & 3; i--; j--; }
    else if (st === 1) { cols.push([i - 1, -1]); st = (t >> 2) & 3; i--; }
    else { cols.push([-1, j - 1]); st = (t >> 4) & 3; j--; }
  }
  return { score: best, cols: cols.reverse() };
}

// ---------- alignment object ----------
export type Alignment = { rows: Int16Array[]; names: string[] };
/** Merge two alignments (rows of codes) along a column pairing. */
function mergeRows(A: Int16Array[], B: Int16Array[], cols: [number, number][]): Int16Array[] {
  const L = cols.length, out: Int16Array[] = [...A, ...B].map(() => new Int16Array(L).fill(-1));
  cols.forEach(([i, j], c) => { if (i >= 0) for (let r = 0; r < A.length; r++) out[r][c] = A[r][i]; if (j >= 0) for (let r = 0; r < B.length; r++) out[A.length + r][c] = B[r][j]; });
  return out;
}
const dropGapCols = (rows: Int16Array[]): Int16Array[] => { const L = rows[0].length, keep: number[] = []; for (let c = 0; c < L; c++) if (rows.some((r) => r[c] >= 0)) keep.push(c); return rows.map((r) => Int16Array.from(keep, (c) => r[c])); };

export type Opts = { kind?: Kind; distance?: 'kmer' | 'full'; tree?: 'upgma' | 'nj'; refine?: number; open?: number; ext?: number; endFactor?: number; match?: number; mismatch?: number; onProgress?: (s: string) => void };
export type Result = { names: string[]; aligned: string[]; kind: Kind; D: number[][]; guide: Guide; sp: number; spBefore: number; refinedRounds: number; improved: number; notes: string[]; ms: number };

/** The whole pipeline. */
export function align(seqs: Seq[], o: Opts = {}): Result {
  const t0 = Date.now();
  if (seqs.length < 2) throw new Error('Need at least 2 sequences.');
  const kind = o.kind ?? guessKind(seqs), sc = makeScoring(kind, o), notes: string[] = [];
  const codes = seqs.map((s) => Uint8Array.from(s.seq, (c) => sc.code(c)));
  if (codes.some((c) => c.length === 0)) throw new Error('A sequence is empty.');
  const k = kind === 'protein' ? 3 : 6;
  let D: number[][];
  if (o.distance === 'full') { const r = fullDistances(codes, sc); if (r.used) D = r.D; else { notes.push('Full pairwise alignment would take too long for this set; k-mer distances were used instead.'); D = kmerDistances(codes, k, sc.size); } }
  else D = kmerDistances(codes, k, sc.size);
  const guide = guideTree(D, seqs.map((s) => s.name), o.tree ?? 'upgma');
  // progressive alignment
  const ali = (g: GNode): { ids: number[]; rows: Int16Array[] } => {
    if (g.leaf >= 0) return { ids: [g.leaf], rows: [Int16Array.from(codes[g.leaf])] };
    const a = ali(g.left!), b = ali(g.right!);
    const wa = a.ids.map((i) => guide.weights[i]), wb = b.ids.map((i) => guide.weights[i]);
    const r = alignProfiles(profileOf(a.rows, wa, sc), profileOf(b.rows, wb, sc), sc);
    return { ids: [...a.ids, ...b.ids], rows: mergeRows(a.rows, b.rows, r.cols) };
  };
  const first = ali(guide.root);
  let rows = new Array<Int16Array>(seqs.length); first.ids.forEach((id, k2) => (rows[id] = first.rows[k2]));
  const spBefore = spScore(rows, guide.weights, sc);
  let improved = 0, rounds = 0;
  const maxRounds = Math.max(0, Math.min(5, Math.round(o.refine ?? 0)));
  if (maxRounds && seqs.length >= 3) {
    // every internal edge: split the sequences into the subtree below it and the rest, realign the two halves
    const splits: number[][] = []; const collect = (g: GNode) => { if (g.leaf < 0) { splits.push(leafList(g)); collect(g.left!); collect(g.right!); } };
    collect(guide.root.left!); collect(guide.root.right!);
    let cur = spScore(rows, guide.weights, sc);
    for (let r = 0; r < maxRounds; r++) {
      let any = false; rounds++;
      for (const grp of splits) {
        const inG = new Set(grp), rest = seqs.map((_, i) => i).filter((i) => !inG.has(i)); if (!rest.length || !grp.length) continue;
        const A = dropGapCols(grp.map((i) => rows[i])), B = dropGapCols(rest.map((i) => rows[i]));
        const res = alignProfiles(profileOf(A, grp.map((i) => guide.weights[i]), sc), profileOf(B, rest.map((i) => guide.weights[i]), sc), sc);
        const merged = mergeRows(A, B, res.cols), cand = new Array<Int16Array>(seqs.length); [...grp, ...rest].forEach((id, k2) => (cand[id] = merged[k2]));
        const s2 = spScore(cand, guide.weights, sc);
        if (s2 > cur + 1e-6) { rows = cand; cur = s2; any = true; improved++; }
      }
      if (!any) break;
    }
  }
  const sp = spScore(rows, guide.weights, sc), L = letters(sc);
  const aligned = rows.map((r) => Array.from(r, (v) => (v < 0 ? '-' : L[v])).join(''));
  // keep the original letters for unknown symbols
  seqs.forEach((s, i) => { let p = 0; aligned[i] = Array.from(aligned[i], (ch) => (ch === '-' ? '-' : s.seq[p++] === 'U' && kind === 'dna' ? 'U' : s.seq[p - 1])).join(''); });
  return { names: seqs.map((s) => s.name), aligned, kind, D, guide, sp, spBefore, refinedRounds: rounds, improved, notes, ms: Date.now() - t0 };
}

/** Weighted sum-of-pairs score: substitution scores for residue pairs, affine gap costs per pair (gap-gap columns ignored). */
export function spScore(rows: Int16Array[], weights: number[], sc: Scoring): number {
  const n = rows.length, L = rows[0].length; let total = 0;
  for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) {
    const ra = rows[a], rb = rows[b]; let s = 0, state = 0, first = true, lastCol = -1;
    for (let c = 0; c < L; c++) {
      const x = ra[c], y = rb[c]; if (x < 0 && y < 0) continue;
      if (x >= 0 && y >= 0) { s += sc.sub[x * sc.size + y]; state = 0; }
      else { const st = x < 0 ? 1 : 2; s -= state === st ? sc.ext : sc.open; state = st; }
      void first; void lastCol;
    }
    total += weights[a] * weights[b] * s;
  }
  return total;
}
/** Same but with unit weights and the plain score (for comparisons with other programs: end gaps are charged like inner gaps). */
export function spScorePlain(aligned: string[], sc: Scoring): number {
  const rows = aligned.map((s) => Int16Array.from(s, (c) => (c === '-' ? -1 : sc.code(c))));
  return spScore(rows, new Array(rows.length).fill(1), sc);
}

// ---------- outputs ----------
const STRONG = ['STA', 'NEQK', 'NHQK', 'NDEQ', 'QHRK', 'MILV', 'MILF', 'HY', 'FYW'], WEAK = ['CSA', 'ATV', 'SAG', 'STNK', 'STPA', 'SGND', 'SNDEQK', 'NDEQHK', 'NEQHRK', 'FVLIM', 'HFY'];
/** Clustal conservation line: * identical, : strongly similar (all residues in one strong group), . weakly similar, space otherwise. */
export function conservationLine(aligned: string[], kind: Kind): string {
  const L = aligned[0].length; let out = '';
  for (let c = 0; c < L; c++) {
    const set = new Set<string>(); let gap = false;
    for (const s of aligned) { if (s[c] === '-') gap = true; else set.add(s[c]); }
    if (gap || !set.size) { out += ' '; continue; }
    if (set.size === 1) { out += '*'; continue; }
    if (kind === 'dna') { out += ' '; continue; }
    const inAll = (groups: string[]) => groups.some((g) => [...set].every((x) => g.includes(x)));
    out += inAll(STRONG) ? ':' : inAll(WEAK) ? '.' : ' ';
  }
  return out;
}
/** Per-column share of the commonest residue among all sequences (gaps count against), 0 to 1. */
export function columnIdentity(aligned: string[]): number[] {
  const L = aligned[0].length, n = aligned.length, out: number[] = [];
  for (let c = 0; c < L; c++) { const m = new Map<string, number>(); for (const s of aligned) if (s[c] !== '-') m.set(s[c], (m.get(s[c]) ?? 0) + 1); out.push(Math.max(0, ...m.values()) / n); }
  return out;
}
/** Consensus: the commonest residue where its share of all sequences reaches `min` (default 0.5), else '.'; columns that are mostly gaps give '-'. */
export function consensus(aligned: string[], min = 0.5): string {
  const L = aligned[0].length, n = aligned.length; let out = '';
  for (let c = 0; c < L; c++) {
    const m = new Map<string, number>(); let g = 0; for (const s of aligned) { if (s[c] === '-') g++; else m.set(s[c], (m.get(s[c]) ?? 0) + 1); }
    if (g > n / 2) { out += '-'; continue; }
    let best = '', bc = 0; for (const [k, v] of m) if (v > bc) { bc = v; best = k; }
    out += bc / n >= min ? best : '.';
  }
  return out;
}
/** Percent identity of every pair: identical residues over columns where both have a residue. */
export function identityMatrix(aligned: string[]): number[][] {
  const n = aligned.length, M = Array.from({ length: n }, () => new Array(n).fill(100));
  for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) { let id = 0, al = 0; for (let c = 0; c < aligned[a].length; c++) { const x = aligned[a][c], y = aligned[b][c]; if (x !== '-' && y !== '-') { al++; if (x === y) id++; } } M[a][b] = M[b][a] = al ? (100 * id) / al : 0; }
  return M;
}
export const toFasta = (names: string[], aligned: string[], width = 60) => aligned.map((s, i) => `>${names[i]}\n${s.match(new RegExp(`.{1,${width}}`, 'g'))!.join('\n')}`).join('\n') + '\n';
export function toClustal(names: string[], aligned: string[], kind: Kind, width = 60): string {
  const nm = names.map((n) => n.replace(/\s+/g, '_').slice(0, 30)), pad = Math.max(...nm.map((n) => n.length)) + 2, cons = conservationLine(aligned, kind), L = aligned[0].length;
  let out = 'CLUSTAL multiple sequence alignment (written by fibub)\n\n\n';
  for (let s = 0; s < L; s += width) {
    nm.forEach((n, i) => { out += n.padEnd(pad) + aligned[i].slice(s, s + width) + '\n'; });
    out += ' '.repeat(pad) + cons.slice(s, s + width) + '\n\n';
  }
  return out;
}
/** Read an aligned FASTA back (gaps kept). */
export function parseAlignedFasta(text: string): Seq[] {
  const out: Seq[] = []; let cur: Seq | null = null;
  for (const raw of text.replace(/\r/g, '').split('\n')) { const l = raw.trim(); if (!l) continue; if (l.startsWith('>')) { cur = { name: l.slice(1).trim(), seq: '' }; out.push(cur); } else if (cur) cur.seq += l.replace(/[^A-Za-z\-.]/g, '').toUpperCase().replace(/\./g, '-'); }
  return out;
}

/** Clustal colours of a residue (protein: by residue class; DNA: by base). */
export function residueColour(c: string, kind: Kind): string {
  if (c === '-') return 'transparent';
  if (kind === 'dna') return ({ A: '#7fd37f', C: '#7fa8f0', G: '#f0b070', T: '#f08080', U: '#f08080' } as Record<string, string>)[c] ?? 'transparent';
  if ('AILMFWV'.includes(c)) return '#80a0f0';
  if ('KR'.includes(c)) return '#f01505';
  if ('DE'.includes(c)) return '#c048c0';
  if ('NQST'.includes(c)) return '#15c015';
  if (c === 'C') return '#f08080';
  if (c === 'G') return '#f09048';
  if (c === 'P') return '#c0c000';
  if ('HY'.includes(c)) return '#15a4a4';
  return 'transparent';
}

// ---------- scoring against a reference alignment ----------
/** Q (sum-of-pairs) and TC (total column) scores of a test alignment against a reference one (BAliBASE style). Gap characters are '-'. */
export function compareAlignments(ref: string[], test: string[]): { q: number; tc: number } {
  const pairs = (al: string[]) => { const n = al.length, pos = al.map(() => 0), cols: Map<string, number>[] = [], set = new Set<string>(); const colIds: string[] = [];
    for (let c = 0; c < al[0].length; c++) { const here: number[] = []; for (let r = 0; r < n; r++) if (al[r][c] !== '-') { here.push(r); pos[r]++; } const id = here.map((r) => `${r}:${pos[r]}`); colIds.push(id.join('|'));
      for (let a = 0; a < here.length; a++) for (let b = a + 1; b < here.length; b++) set.add(`${here[a]}:${pos[here[a]]}~${here[b]}:${pos[here[b]]}`); }
    void cols; return { set, colIds }; };
  const R = pairs(ref), T = pairs(test); let hit = 0; for (const p of R.set) if (T.set.has(p)) hit++;
  const tcols = new Set(T.colIds), refCols = R.colIds.filter((c) => c.includes('|')); let tcHit = 0; for (const c of refCols) if (tcols.has(c)) tcHit++;
  return { q: R.set.size ? hit / R.set.size : 1, tc: refCols.length ? tcHit / refCols.length : 1 };
}

// ---------- made-up example ----------
/** Evolve a made-up protein family: a random ancestor, substitutions and short indels along a tree, with the true alignment. */
export function simulateFamily(n: number, len: number, o: { sub?: number; indel?: number; seed?: number; kind?: Kind } = {}): { seqs: Seq[]; truth: string[] } {
  let seed = o.seed ?? 1; const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
  const alpha = o.kind === 'dna' ? 'ACGT' : 'ARNDCQEGHILKMFPSTWYV', pick = () => alpha[Math.floor(rnd() * alpha.length)];
  // each sequence: array of column states in a growing master alignment; represent as list of {col, ch}
  type Site = { id: number; ch: string };
  let nextId = 0; const anc: Site[] = Array.from({ length: len }, () => ({ id: nextId++, ch: pick() }));
  const leavesL: Site[][] = []; const sub = o.sub ?? 0.15, indel = o.indel ?? 0.02;
  const evolve = (s: Site[], depth: number, left: number) => {
    if (left === 1) { leavesL.push(s); return; }
    const mk = (): Site[] => { const out: Site[] = []; for (const x of s) { const r = rnd(); if (r < indel / 2) continue; out.push(rnd() < sub ? { id: x.id, ch: pick() } : x); if (rnd() < indel / 2) { const k = 1 + Math.floor(rnd() * 3); for (let q = 0; q < k; q++) out.push({ id: nextId++, ch: pick() }); } } return out; };
    const l = Math.ceil(left / 2); evolve(mk(), depth + 1, l); evolve(mk(), depth + 1, left - l);
  };
  evolve(anc, 0, n);
  // true alignment: order sites by their position in the ancestor-ordered master list; inserted ids placed after their left neighbour
  const order = new Map<number, number>(); const master: number[] = [];
  const all = new Set<number>(); leavesL.forEach((l) => l.forEach((x) => all.add(x.id)));
  // build a global order by merging each sequence's id order (insertions are unique to one lineage subtree)
  const pos = new Map<number, number>(); anc.forEach((x, i) => pos.set(x.id, i));
  const keyOf = new Map<number, number>();
  for (const l of leavesL) { let prev = -1; for (const x of l) { if (pos.has(x.id)) { prev = pos.get(x.id)!; keyOf.set(x.id, prev); } else if (!keyOf.has(x.id)) keyOf.set(x.id, prev + 0.5 + (x.id % 1000) * 1e-6); } }
  const ids = [...all].sort((a, b) => keyOf.get(a)! - keyOf.get(b)! || a - b); ids.forEach((id, i) => order.set(id, i)); void master;
  const truth = leavesL.map((l) => { const row = new Array(ids.length).fill('-'); for (const x of l) row[order.get(x.id)!] = x.ch; return row.join(''); });
  const seqs = truth.map((t, i) => ({ name: `seq${i + 1}`, seq: t.replace(/-/g, '') }));
  const keep: number[] = []; for (let c = 0; c < truth[0].length; c++) if (truth.some((t) => t[c] !== '-')) keep.push(c);
  return { seqs, truth: truth.map((t) => keep.map((c) => t[c]).join('')) };
}
