// Polyominoes: enumeration (Redelmeier), symmetry, holes, lattice tilings by translation, and an exact-cover tiling solver (Knuth's Algorithm X with dancing links). No DOM.
export type Cell = [number, number]; // [row, col]

export const A001168 = [1, 2, 6, 19, 63, 216, 760, 2725, 9910, 36446]; // fixed, n = 1..10
export const A000988 = [1, 1, 2, 7, 18, 60, 196, 704, 2500, 9189]; // one-sided
export const A000105 = [1, 1, 2, 5, 12, 35, 108, 369, 1285, 4655]; // free
export const A001419 = [1, 1, 2, 5, 12, 35, 107, 363, 1248, 4460]; // free, no holes
export const PENTOMINO_NAMES = 'FILNPTUVWXYZ';
export const LAMBDA = 4.0626; // growth constant of fixed polyominoes, Jensen (2003)

export function normalize(cells: Cell[]): Cell[] {
  let mr = Infinity, mc = Infinity;
  for (const [r, c] of cells) { if (r < mr) mr = r; if (c < mc) mc = c; }
  return cells.map(([r, c]) => [r - mr, c - mc] as Cell).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
}
export const keyOf = (cells: Cell[]) => cells.map(([r, c]) => r * 64 + c).join(',');
/** t = k + 4 f: mirror (c -> -c) when f = 1, then k quarter turns. */
export function transform(cells: Cell[], t: number): Cell[] {
  const f = t >> 2, k = t & 3;
  let out = cells.map(([r, c]) => (f ? [r, -c] : [r, c]) as Cell);
  for (let i = 0; i < k; i++) out = out.map(([r, c]) => [c, -r] as Cell);
  return normalize(out);
}
export const orientations = (cells: Cell[]): Cell[][] => {
  const seen = new Map<string, Cell[]>();
  for (let t = 0; t < 8; t++) { const o = transform(cells, t); seen.set(keyOf(o), o); }
  return [...seen.values()];
};

/** Redelmeier's algorithm: every fixed polyomino with n cells exactly once. */
export function fixedPolyominoes(n: number, collect = true): { count: number; nodes: number; shapes: Cell[][] } {
  const W = 2 * n + 3, H = n + 2, org = W >> 1, seen = new Uint8Array(W * H), shapes: Cell[][] = [], placed: number[] = new Array(n);
  let count = 0, nodes = 0;
  const allowed = (r: number, c: number) => r >= 0 && r < H && c >= 0 && c < W && (r > 0 || c >= org);
  const rec = (untried: number[], size: number) => {
    while (untried.length) {
      const cell = untried.pop()!; placed[size] = cell; nodes++;
      if (size + 1 === n) { count++; if (collect) shapes.push(normalize(placed.map((p) => [Math.floor(p / W), (p % W)] as Cell))); }
      else {
        const nu = untried.slice(), added: number[] = [], r = Math.floor(cell / W), c = cell % W;
        for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const rr = r + dr, cc = c + dc; if (allowed(rr, cc) && !seen[rr * W + cc]) { seen[rr * W + cc] = 1; nu.push(rr * W + cc); added.push(rr * W + cc); } }
        rec(nu, size + 1);
        for (const a of added) seen[a] = 0;
      }
    }
  };
  seen[org] = 1; rec([org], 0);
  return { count, nodes, shapes };
}

export type FreeShape = { cells: Cell[]; fixed: number; sym: string; stab: number; chiral: boolean; holes: number; w: number; h: number };
export type Census = { n: number; fixed: number; oneSided: number; free: number; holeFree: number; nodes: number; shapes: FreeShape[] };

export function holeCount(cells: Cell[]): number {
  const H = Math.max(...cells.map((c) => c[0])) + 3, W = Math.max(...cells.map((c) => c[1])) + 3, g = new Uint8Array(H * W);
  for (const [r, c] of cells) g[(r + 1) * W + c + 1] = 1;
  const st = [0]; g[0] = 2;
  while (st.length) { const p = st.pop()!, r = Math.floor(p / W), c = p % W; for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const rr = r + dr, cc = c + dc; if (rr >= 0 && rr < H && cc >= 0 && cc < W && !g[rr * W + cc]) { g[rr * W + cc] = 2; st.push(rr * W + cc); } } }
  let holes = 0;
  for (let p = 0; p < g.length; p++) if (g[p] === 0) { holes++; const s = [p]; g[p] = 3; while (s.length) { const q = s.pop()!, r = Math.floor(q / W), c = q % W; for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const rr = r + dr, cc = c + dc; if (rr >= 0 && rr < H && cc >= 0 && cc < W && g[rr * W + cc] === 0) { g[rr * W + cc] = 3; s.push(rr * W + cc); } } } }
  return holes; // number of separate holes
}

export function symmetryOf(cells: Cell[]): { stab: number; name: string; chiral: boolean; fixed: number } {
  const k0 = keyOf(normalize(cells)), same: number[] = [], keys = new Set<string>();
  for (let t = 0; t < 8; t++) { const k = keyOf(transform(cells, t)); keys.add(k); if (k === k0) same.push(t); }
  const stab = same.length, hasRot90 = same.includes(1), hasRot180 = same.includes(2), mirrors = same.filter((t) => t >= 4);
  let name = 'none';
  if (stab === 8) name = 'all of them: four mirror lines and quarter turns';
  else if (stab === 4) name = hasRot90 ? 'quarter turns, no mirror line' : (mirrors.some((t) => (t & 3) % 2 === 1) ? 'two diagonal mirror lines' : 'two mirror lines');
  else if (stab === 2) name = hasRot180 ? 'half turn, no mirror line' : (mirrors.some((t) => (t & 3) % 2 === 1) ? 'one diagonal mirror line' : 'one mirror line');
  return { stab, name, chiral: !same.some((t) => t >= 4), fixed: keys.size };
}

const memo = new Map<number, Census>();
export function census(n: number): Census {
  const hit = memo.get(n); if (hit) return hit;
  const fx = fixedPolyominoes(n, true), canon = new Map<string, Cell[]>();
  for (const s of fx.shapes) { let best = '', bc = s; for (let t = 0; t < 8; t++) { const o = t === 0 ? s : transform(s, t), k = keyOf(o); if (!best || k < best) { best = k; bc = o; } } canon.set(best, bc); }
  const shapes: FreeShape[] = []; let oneSided = 0, holeFree = 0;
  for (const cells of canon.values()) {
    const sy = symmetryOf(cells), holes = holeCount(cells);
    oneSided += sy.chiral ? 2 : 1; if (!holes) holeFree++;
    shapes.push({ cells, fixed: sy.fixed, sym: sy.name, stab: sy.stab, chiral: sy.chiral, holes, w: Math.max(...cells.map((c) => c[1])) + 1, h: Math.max(...cells.map((c) => c[0])) + 1 });
  }
  shapes.sort((a, b) => (a.holes - b.holes) || (a.w * a.h - b.w * b.h) || keyOf(a.cells).localeCompare(keyOf(b.cells)));
  const out = { n, fixed: fx.count, oneSided, free: canon.size, holeFree, nodes: fx.nodes, shapes }; memo.set(n, out); return out;
}

// ---------- tiling the plane by sliding copies (lattice tilings) ----------
export type Lattice = { a: number; d: number; b: number }; // basis u = (0, a), w = (d, b)
const mod = (x: number, m: number) => ((x % m) + m) % m;
export function latticeTilings(cells: Cell[]): Lattice[] {
  const n = cells.length, out: Lattice[] = [];
  for (let d = 1; d <= n; d++) {
    if (n % d) continue; const a = n / d;
    for (let b = 0; b < a; b++) {
      const seen = new Set<number>(); let ok = true;
      for (const [r, c] of cells) { const q = Math.floor(r / d), res = mod(r, d) * a + mod(c - q * b, a); if (seen.has(res)) { ok = false; break; } seen.add(res); }
      if (ok) out.push({ a, d, b });
    }
  }
  return out;
}
/** Which copy covers (r, c): returns [i, j] lattice coordinates of the copy's translation. */
export function tileAt(cells: Cell[], L: Lattice, r: number, c: number): [number, number] {
  const { a, d, b } = L, q = Math.floor(r / d), res = mod(r, d) * a + mod(c - q * b, a);
  for (const [tr, tc] of cells) { const qq = Math.floor(tr / d); if (mod(tr, d) * a + mod(tc - qq * b, a) === res) { const i = (r - tr) / d, j = (c - tc - i * b) / a; return [i, j]; } }
  return [0, 0];
}
export const tilesByTranslation = (cells: Cell[]) => latticeTilings(cells).length > 0;

/** Growth ratios a(n+1)/a(n) for the fixed counts, and a corrected estimate lambda ~ ratio / (1 - 1/n). */
export function growth(counts: number[]) { return counts.slice(1).map((v, i) => { const n = i + 1, ratio = v / counts[i]; return { n, ratio, corrected: ratio / (1 - 1 / (n + 1)) }; }); }

// ---------- pieces and the exact-cover solver ----------
export type Board = { w: number; h: number; hole: boolean[] }; // hole[r*w+c] true = not part of the board
export type Piece = { id: string; name: string; cells: Cell[] };
export function piecesOfSize(n: number): Piece[] {
  const c = census(n);
  if (n === 5) {
    const byName: Record<string, string> = { F: '1,2,64,65,129', I: '0,64,128,192,256', L: '0,64,128,192,193', N: '1,65,128,129,192', P: '0,1,64,65,128', T: '0,1,2,65,129', U: '0,2,64,65,66', V: '0,64,128,129,130', W: '0,64,65,129,130', X: '1,64,65,66,129', Y: '1,64,65,129,193', Z: '0,1,65,129,130' };
    const idx = new Map<string, string>();
    for (const [nm, k] of Object.entries(byName)) { const cells = k.split(',').map(Number).map((v) => [Math.floor(v / 64), v % 64] as Cell); let best = ''; for (let t = 0; t < 8; t++) { const kk = keyOf(transform(cells, t)); if (!best || kk < best) best = kk; } idx.set(best, nm); }
    return c.shapes.map((s) => { let best = ''; for (let t = 0; t < 8; t++) { const kk = keyOf(transform(s.cells, t)); if (!best || kk < best) best = kk; } return { id: idx.get(best) || '?', name: idx.get(best) || '?', cells: s.cells }; }).sort((a, b) => PENTOMINO_NAMES.indexOf(a.id) - PENTOMINO_NAMES.indexOf(b.id));
  }
  const pieces: Piece[] = c.shapes.map((s, i) => ({ id: `${n}-${i + 1}`, name: '', cells: s.cells }));
  const nameOf = (p: Piece) => {
    const h = Math.max(...p.cells.map((x) => x[0])) + 1, w = Math.max(...p.cells.map((x) => x[1])) + 1, big = Math.max(h, w);
    if (n === 1) return 'monomino'; if (n === 2) return 'domino';
    if (n === 3) return big === 3 ? 'I-tromino' : 'L-tromino';
    if (n === 4) { if (big === 4) return 'I-tetromino'; if (big === 2) return 'O-tetromino'; const mid = h === 3 ? p.cells.filter((x) => x[0] === 1).length : p.cells.filter((x) => x[1] === 1).length; if (mid === 1) return 'L-tetromino'; return symmetryOf(p.cells).chiral ? 'S-tetromino' : 'T-tetromino'; }
    return '';
  };
  pieces.forEach((p, i) => { p.name = nameOf(p) || `${n}-${i + 1}`; });
  if (n === 4) { const order4 = ['I-tetromino', 'O-tetromino', 'L-tetromino', 'T-tetromino', 'S-tetromino']; pieces.sort((a, b) => order4.indexOf(a.name) - order4.indexOf(b.name)); }
  if (n === 3) pieces.sort((a, b) => (a.name < b.name ? -1 : 1));
  return pieces;
}

export type Placement = { piece: number; cells: number[] }; // cells = board indices r*w+c
export function placements(board: Board, pieces: Piece[]): Placement[] {
  const { w, h, hole } = board, out: Placement[] = [];
  pieces.forEach((p, pi) => {
    for (const o of orientations(p.cells)) {
      const oh = Math.max(...o.map((x) => x[0])) + 1, ow = Math.max(...o.map((x) => x[1])) + 1;
      for (let r = 0; r + oh <= h; r++) for (let c = 0; c + ow <= w; c++) {
        const idx = o.map(([a, b]) => (r + a) * w + c + b);
        if (idx.every((i) => !hole[i])) out.push({ piece: pi, cells: idx });
      }
    }
  });
  return out;
}

/** Algorithm X with dancing links, iterative so it can be run in slices. Items 1..nItems are all primary. */
export class Dlx {
  L: Int32Array; R: Int32Array; U: Int32Array; D: Int32Array; C: Int32Array; S: Int32Array; row: Int32Array;
  chosen: number[] = []; k = 0; state: 'down' | 'up' | 'done' = 'down'; nodes = 0; solutions = 0; started = false; limit = Infinity;
  onSolution: (rows: number[]) => void = () => {};
  nItems: number; options: number[][];
  constructor(nItems: number, options: number[][]) {
    this.nItems = nItems; this.options = options;
    let total = nItems + 1; for (const o of options) total += o.length;
    this.L = new Int32Array(total); this.R = new Int32Array(total); this.U = new Int32Array(total); this.D = new Int32Array(total); this.C = new Int32Array(total); this.S = new Int32Array(nItems + 1); this.row = new Int32Array(total).fill(-1);
    for (let i = 0; i <= nItems; i++) { this.L[i] = i === 0 ? nItems : i - 1; this.R[i] = i === nItems ? 0 : i + 1; this.U[i] = this.D[i] = this.C[i] = i; }
    let p = nItems + 1;
    options.forEach((o, ri) => {
      let first = -1;
      for (const item of o) {
        const c = item + 1; this.C[p] = c; this.row[p] = ri; this.S[c]++;
        this.U[p] = this.U[c]; this.D[p] = c; this.D[this.U[c]] = p; this.U[c] = p;
        if (first < 0) { first = p; this.L[p] = this.R[p] = p; } else { this.L[p] = this.L[first]; this.R[p] = first; this.R[this.L[first]] = p; this.L[first] = p; }
        p++;
      }
    });
  }
  cover(c: number) { const { L, R, U, D, C, S } = this; L[R[c]] = L[c]; R[L[c]] = R[c]; for (let i = D[c]; i !== c; i = D[i]) for (let j = R[i]; j !== i; j = R[j]) { U[D[j]] = U[j]; D[U[j]] = D[j]; S[C[j]]--; } }
  uncover(c: number) { const { L, R, U, D, C, S } = this; for (let i = U[c]; i !== c; i = U[i]) for (let j = L[i]; j !== i; j = L[j]) { S[C[j]]++; U[D[j]] = j; D[U[j]] = j; } L[R[c]] = c; R[L[c]] = c; }
  private take(node: number) { this.chosen[this.k++] = node; for (let j = this.R[node]; j !== node; j = this.R[j]) this.cover(this.C[j]); }
  /** Run up to `budget` search nodes. Returns true while more work remains; false when finished (state 'done') or paused at the solution limit (state stays 'up'; raise `limit` and call again). */
  run(budget: number): boolean {
    if (this.state === 'done') return false;
    const { R, D, C, S, L } = this; let used = 0;
    while (used < budget) {
      used++; this.nodes++;
      if (this.state === 'down') {
        if (R[0] === 0) { this.solutions++; this.onSolution(this.chosen.slice(0, this.k).map((n) => this.row[n])); this.state = 'up'; if (this.solutions >= this.limit) return false; continue; }
        let c = R[0], best = S[c]; for (let j = R[c]; j !== 0; j = R[j]) if (S[j] < best) { best = S[j]; c = j; }
        if (best === 0) { this.state = 'up'; continue; }
        this.cover(c); const node = D[c]; this.take(node);
      } else {
        if (this.k === 0) { this.state = 'done'; return false; }
        const node = this.chosen[--this.k]; for (let j = L[node]; j !== node; j = L[j]) this.uncover(C[j]);
        const c = C[node], nx = D[node];
        if (nx === c) { this.uncover(c); } else { this.take(nx); this.chosen[this.k - 1] = nx; this.state = 'down'; }
      }
    }
    return true;
  }
}

export type Problem = { board: Board; pieces: Piece[]; reuse: boolean; fixedCells?: boolean[] };
export type Prepared = { dlx: Dlx; places: Placement[]; area: number; options: number[][]; pieces: Piece[]; board: Board };
/** Build the exact-cover instance; cells blocked or already covered are marked in board.hole. */
export function canBreakSymmetry(board: Board, pieces: Piece[], reuse: boolean): number {
  // With an even-by-even board that is mirror-symmetric both ways and one X pentomino, fixing the X's centre to one quarter counts each turned or flipped board once.
  if (reuse || board.w % 2 || board.h % 2) return -1;
  const xi = pieces.findIndex((p) => p.name === 'X' && p.cells.length === 5); if (xi < 0) return -1;
  for (let r = 0; r < board.h; r++) for (let c = 0; c < board.w; c++) { const h = board.hole[r * board.w + c]; if (h !== board.hole[r * board.w + board.w - 1 - c] || h !== board.hole[(board.h - 1 - r) * board.w + c]) return -1; }
  return xi;
}
export function prepare(board: Board, pieces: Piece[], reuse: boolean, breakX = false): Prepared {
  const cellId = new Map<number, number>(); let area = 0;
  for (let i = 0; i < board.w * board.h; i++) if (!board.hole[i]) cellId.set(i, area++);
  let places = placements(board, pieces); const np = reuse ? 0 : pieces.length;
  const xi = breakX ? canBreakSymmetry(board, pieces, reuse) : -1;
  if (xi >= 0) places = places.filter((p) => p.piece !== xi || (() => { const mr = p.cells.reduce((a, c) => a + Math.floor(c / board.w), 0) / 5, mc = p.cells.reduce((a, c) => a + (c % board.w), 0) / 5; return mr <= board.h / 2 - 1 && mc <= board.w / 2 - 1; })());
  const options = places.map((p) => { const o = p.cells.map((c) => cellId.get(c)!); if (!reuse) o.push(area + p.piece); return o; });
  // in "each once" mode the piece columns are primary too: pieces must all be used (areas must match)
  const dlx = new Dlx(area + np, options);
  return { dlx, places, area, options, pieces, board };
}
/** Turn a solution (list of option rows) into a cell -> copy-number grid (-1 = empty). */
export function gridOf(P: Prepared, rows: number[]): { piece: number[]; copy: number[] } {
  const n = P.board.w * P.board.h, piece = new Array(n).fill(-1), copy = new Array(n).fill(-1);
  rows.forEach((r, k) => { for (const c of P.places[r].cells) { piece[c] = P.places[r].piece; copy[c] = k; } });
  return { piece, copy };
}
/** Whole-board symmetries (of the 8) that map the open cells onto themselves, as index maps. */
export function boardSymmetries(board: Board): number[][] {
  const { w, h, hole } = board, maps: number[][] = [];
  for (let t = 0; t < 8; t++) {
    const f = t >> 2, k = t & 3; let ok = true; const m: number[] = [];
    for (let r = 0; r < h && ok; r++) for (let c = 0; c < w; c++) {
      let rr = r, cc = f ? -c : c;
      for (let i = 0; i < k; i++) { const nr = cc, nc = -rr; rr = nr; cc = nc; }
      m.push(rr * 1000 + cc); // placeholder, normalised below
    }
    // normalise: find bounding box of transformed cells
    const rs = m.map((v) => Math.round(v / 1000)), cs = m.map((v, i) => v - rs[i] * 1000);
    const r0 = Math.min(...rs), c0 = Math.min(...cs), nh = Math.max(...rs) - r0 + 1, nw = Math.max(...cs) - c0 + 1;
    if (nh !== h || nw !== w) continue;
    const idx = m.map((_, i) => (rs[i] - r0) * w + (cs[i] - c0));
    for (let i = 0; i < idx.length; i++) if (hole[i] !== hole[idx[i]]) { ok = false; break; }
    if (ok) maps.push(idx);
  }
  return maps;
}
/** Signature of a solution that ignores how pieces are numbered: cells labelled by order of first appearance. */
export function signature(copy: number[], map?: number[]): string {
  const n = copy.length, lab = new Map<number, number>(); let out = '';
  const inv = map ? (() => { const v = new Array(n); map.forEach((to, from) => (v[to] = from)); return v; })() : null;
  for (let i = 0; i < n; i++) { const c = copy[inv ? inv[i] : i]; if (c < 0) { out += '.'; continue; } if (!lab.has(c)) lab.set(c, lab.size); out += String.fromCharCode(48 + lab.get(c)!); }
  return out;
}
export function canonicalSignature(copy: number[], syms: number[][]): string { let best = ''; for (const m of syms) { const s = signature(copy, m); if (!best || s < best) best = s; } return best || signature(copy); }

// ---------- quick necessary conditions ----------
export function colourCheck(board: Board, pieces: Piece[], reuse: boolean): { black: number; white: number; message: string; impossible: boolean } {
  let black = 0, white = 0; for (let r = 0; r < board.h; r++) for (let c = 0; c < board.w; c++) if (!board.hole[r * board.w + c]) ((r + c) % 2 ? white++ : black++);
  const need = Math.abs(black - white), ds = pieces.map((p) => { let b = 0, wh = 0; for (const [r, c] of p.cells) ((r + c) % 2 ? wh++ : b++); return Math.abs(b - wh); });
  if (reuse) {
    const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a), g = ds.reduce((a, d) => gcd(a, d), 0);
    const bad = g === 0 ? need !== 0 : need % g !== 0;
    if (bad) return { black, white, impossible: true, message: g === 0 ? `Every piece covers equally many black and white squares, but the board has ${black} black and ${white} white, so no tiling exists.` : `Each piece changes the black-white balance by a multiple of ${g}, but the board has ${black} black and ${white} white (difference ${need}), so no tiling exists.` };
    return { black, white, impossible: false, message: `Colouring check passed: the board has ${black} black and ${white} white squares (difference ${need}), which these pieces can balance. (Passing proves nothing: tilings may still be impossible.)` };
  }
  let reach = new Set<number>([0]); for (const d of ds) { const nx = new Set<number>(); for (const v of reach) { nx.add(v + d); nx.add(v - d); } reach = nx; }
  const ok = reach.has(need) || reach.has(-need), mx = Math.max(0, ...reach);
  return { black, white, impossible: !ok, message: ok ? `Colouring check passed: the board has ${black} black and ${white} white squares (difference ${need}), and the pieces can make that difference.` : `Colouring check fails: the board has ${black} black and ${white} white squares (difference ${need}), but the chosen pieces can only make differences with the same parity as ${mx}. No tiling exists.` };
}
export function canMakeArea(sizes: number[], area: number): boolean { const ok = new Array(area + 1).fill(false); ok[0] = true; for (let a = 1; a <= area; a++) for (const s of sizes) if (a >= s && ok[a - s]) { ok[a] = true; break; } return ok[area]; }

/** Count all solutions synchronously (for tests and small boards). */
export function solveAll(board: Board, pieces: Piece[], reuse: boolean, maxSolutions = Infinity, breakX = false) {
  const P = prepare(board, pieces, reuse, breakX), syms = boardSymmetries(board), sigs = new Set<string>(); let first: number[] | null = null;
  P.dlx.limit = maxSolutions;
  P.dlx.onSolution = (rows) => { if (!first) first = rows; sigs.add(canonicalSignature(gridOf(P, rows).copy, syms)); };
  while (P.dlx.run(1e6));
  const broke = breakX && canBreakSymmetry(board, pieces, reuse) >= 0; return { total: broke ? 4 * P.dlx.solutions : P.dlx.solutions, distinct: sigs.size, first, nodes: P.dlx.nodes, P };
}
export const rect = (w: number, h: number): Board => ({ w, h, hole: new Array(w * h).fill(false) });
