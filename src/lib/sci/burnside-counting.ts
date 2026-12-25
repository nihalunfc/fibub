// Counting patterns up to symmetry: Burnside's lemma and Polya's cycle index. Pure maths, no DOM.
// A symmetry is a permutation of positions; a colouring c of the positions is moved to c' with c'[p[i]] = c[i].
export type Perm = number[];

export type Layout = { x: number; y: number; w: number }[]; // positions in a unit box; w = 0 draws a bead, w > 0 a square of that side
export type Shape = {
  id: string; kind: 'ring' | 'net' | 'grid' | 'cube'; n: number; perms: Perm[]; names: string[]; mirror: Perm | null;
  layout: Layout; lines: [number, number, number, number][]; symbols?: string[]; group: string;
};

const big = (v: number) => BigInt(v);
export const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));

export function cycleLengths(p: Perm): number[] {
  const seen = new Array(p.length).fill(false), out: number[] = [];
  for (let i = 0; i < p.length; i++) { if (seen[i]) continue; let j = i, len = 0; while (!seen[j]) { seen[j] = true; j = p[j]; len++; } out.push(len); }
  return out.sort((a, b) => a - b);
}
/** "x1^2 x4" style label for the cycle type */
export function cycleLabel(c: number[]): string {
  const m = new Map<number, number>(); for (const l of c) m.set(l, (m.get(l) || 0) + 1);
  return Array.from(m.entries()).sort((a, b) => a[0] - b[0]).map(([l, e]) => `x${l}${e > 1 ? '^' + e : ''}`).join(' ');
}
export const powBig = (k: number, e: number): bigint => BigInt(k) ** BigInt(e);

export type Cls = { type: string; cycles: number[]; count: number; names: string[]; fixed: bigint };
/** Group the symmetries by cycle type; fixed = number of colourings each one leaves unchanged = k^(cycles) */
export function classes(perms: Perm[], names: string[], k: number): Cls[] {
  const map = new Map<string, Cls>();
  perms.forEach((p, i) => {
    const cy = cycleLengths(p), key = cycleLabel(cy);
    let c = map.get(key); if (!c) { c = { type: key, cycles: cy, count: 0, names: [], fixed: powBig(k, cy.length) }; map.set(key, c); }
    c.count++; c.names.push(names[i] || '');
  });
  return Array.from(map.values()).sort((a, b) => b.cycles.length - a.cycles.length || a.type.localeCompare(b.type));
}
/** Burnside: number of patterns = average number of colourings fixed by a symmetry */
export function burnside(perms: Perm[], k: number): bigint {
  let s = 0n; for (const p of perms) s += powBig(k, cycleLengths(p).length); return s / big(perms.length);
}
export function burnsideSum(perms: Perm[], k: number): bigint { let s = 0n; for (const p of perms) s += powBig(k, cycleLengths(p).length); return s; }

/** Polya cycle index as text: Z = (1/|G|)(x1^6 + 3 x1^2 x2^2 + ...) */
export function cycleIndexText(perms: Perm[]): string {
  const m = new Map<string, { c: number; k: number }>();
  for (const p of perms) { const cy = cycleLengths(p), key = cycleLabel(cy); const e = m.get(key); if (e) e.c++; else m.set(key, { c: 1, k: cy.length }); }
  const terms = Array.from(m.entries()).sort((a, b) => b[1].k - a[1].k || a[0].localeCompare(b[0])).map(([t, e]) => (e.c > 1 ? e.c + ' ' : '') + t);
  return `Z = (1/${perms.length}) (${terms.join(' + ')})`;
}

/** Number of compositions of n into k parts: how many terms the colour-count polynomial has */
export function compositions(n: number, k: number): number { let r = 1; for (let i = 1; i < k; i++) r = (r * (n + i)) / i; return Math.round(r); }

/** Patterns by how many beads/faces have each colour: replace x_i by r1^i + r2^i + ... and expand. Returns rows sorted from "all colour 0". */
export function inventory(perms: Perm[], k: number): { counts: number[]; n: bigint }[] | null {
  const n = perms[0].length; if (compositions(n, k) > 4000) return null;
  const total = new Map<string, bigint>();
  const byType = new Map<string, { cy: number[]; c: number }>();
  for (const p of perms) { const cy = cycleLengths(p), key = cycleLabel(cy); const e = byType.get(key); if (e) e.c++; else byType.set(key, { cy, c: 1 }); }
  for (const { cy, c } of byType.values()) {
    let poly = new Map<string, bigint>([[new Array(k).fill(0).join(','), 1n]]);
    for (const L of cy) {
      const next = new Map<string, bigint>();
      for (const [key, v] of poly) { const e = key.split(',').map(Number); for (let col = 0; col < k; col++) { e[col] += L; const kk = e.join(','); next.set(kk, (next.get(kk) || 0n) + v); e[col] -= L; } }
      poly = next;
    }
    for (const [key, v] of poly) total.set(key, (total.get(key) || 0n) + v * big(c));
  }
  const g = big(perms.length);
  return Array.from(total.entries()).map(([key, v]) => ({ counts: key.split(',').map(Number), n: v / g })).sort((a, b) => { for (let i = 0; i < k; i++) if (a.counts[i] !== b.counts[i]) return b.counts[i] - a.counts[i]; return 0; });
}

export type Pattern = { col: number[]; orbit: number; chiral: boolean };
/** List one pattern per orbit (the smallest colouring in lexicographic order). Returns null if k^n is above `limit`. */
export function enumerate(perms: Perm[], k: number, limit = 150000, mirror: Perm | null = null, keep?: (c: number[]) => boolean): Pattern[] | null {
  const n = perms[0].length; if (n * Math.log(k) > Math.log(limit) + 1e-9) return null;
  const total = Math.round(Math.pow(k, n)), out: Pattern[] = [], c = new Array(n).fill(0), img = new Array(n);
  const inv = perms.map((p) => { const q = new Array(n); for (let i = 0; i < n; i++) q[p[i]] = i; return q; }); // image[j] = c[inv[j]]
  for (let t = 0; t < total; t++) {
    let x = t; for (let i = n - 1; i >= 0; i--) { c[i] = x % k; x = (x - c[i]) / k; }
    if (keep && !keep(c)) continue;
    let canon = true, stab = 0;
    for (const q of inv) {
      let cmp = 0; for (let j = 0; j < n; j++) { const v = c[q[j]]; if (v !== c[j]) { cmp = v < c[j] ? -1 : 1; break; } }
      if (cmp < 0) { canon = false; break; } if (cmp === 0) stab++;
    }
    if (!canon) continue;
    let chiral = false;
    if (mirror) { for (let j = 0; j < n; j++) img[mirror[j]] = c[j]; chiral = true; for (const q of inv) { let same = true; for (let j = 0; j < n; j++) if (img[q[j]] !== c[j]) { same = false; break; } if (same) { chiral = false; break; } } }
    out.push({ col: c.slice(), orbit: perms.length / stab, chiral });
  }
  return out;
}

// ---------- the objects ----------
const rot = (n: number, r: number): Perm => Array.from({ length: n }, (_, i) => (i + r) % n);
const refl = (n: number, s: number): Perm => Array.from({ length: n }, (_, i) => (((s - i) % n) + n) % n); // i -> s - i

export function ring(n: number, flips: boolean): Shape {
  const perms: Perm[] = [], names: string[] = [];
  for (let r = 0; r < n; r++) { perms.push(rot(n, r)); names.push(r === 0 ? 'do nothing' : `turn ${r}/${n}`); }
  let mirror: Perm | null = refl(n, 0);
  if (flips) for (let s = 0; s < n; s++) { perms.push(refl(n, s)); names.push(`flip (axis ${s})`); }
  const layout: Layout = Array.from({ length: n }, (_, i) => ({ x: 0.5 + 0.38 * Math.sin((2 * Math.PI * i) / n), y: 0.5 - 0.38 * Math.cos((2 * Math.PI * i) / n), w: 0 }));
  return { id: 'ring', kind: 'ring', n, perms, names, mirror, layout, lines: [], group: flips ? `dihedral group D${n} (${2 * n} symmetries: ${n} turns and ${n} flips)` : `cyclic group C${n} (${n} turns)` };
}

// cube: positions are points, symmetries are signed permutation matrices
type Mat = { s: number[]; sg: number[]; det: number };
function cubeMats(): Mat[] {
  const out: Mat[] = []; const sig = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]]; const par = [1, -1, -1, 1, 1, -1];
  sig.forEach((s, a) => { for (let m = 0; m < 8; m++) { const sg = [m & 1 ? -1 : 1, m & 2 ? -1 : 1, m & 4 ? -1 : 1]; out.push({ s, sg, det: par[a] * sg[0] * sg[1] * sg[2] }); } });
  return out;
}
const apply = (M: Mat, v: number[]) => [M.sg[0] * v[M.s[0]], M.sg[1] * v[M.s[1]], M.sg[2] * v[M.s[2]]];
function matName(M: Mat): string {
  const R: Mat = M.det > 0 ? M : { s: M.s, sg: M.sg.map((x) => -x), det: 1 };
  const tr = R.s.reduce((a, s, j) => a + (s === j ? R.sg[j] : 0), 0), diag = R.s.every((s, j) => s === j);
  const rotName = tr === 3 ? 'none' : tr === 1 ? 'quarter' : tr === 0 ? 'third' : diag ? 'half-face' : 'half-edge';
  if (M.det > 0) return { none: 'do nothing', quarter: 'quarter turn about a face axis', third: 'third turn about a corner axis', 'half-face': 'half turn about a face axis', 'half-edge': 'half turn about an edge axis' }[rotName]!;
  return { none: 'inversion through the centre', quarter: 'quarter turn plus mirror', third: 'sixth turn plus mirror', 'half-face': 'mirror in a face plane', 'half-edge': 'mirror in a diagonal plane' }[rotName]!;
}
export function cube(what: 'faces' | 'vertices' | 'edges', flips: boolean): Shape {
  let pts: number[][] = [];
  if (what === 'faces') pts = [[0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1], [-1, 0, 0], [1, 0, 0]]; // up, down, front, back, left, right
  else if (what === 'vertices') for (let m = 0; m < 8; m++) pts.push([m & 1 ? 1 : -1, m & 2 ? 1 : -1, m & 4 ? 1 : -1]);
  else for (let a = 0; a < 3; a++) for (const u of [-1, 1]) for (const v of [-1, 1]) { const p = [0, 0, 0]; p[(a + 1) % 3] = u; p[(a + 2) % 3] = v; pts.push(p); }
  const idx = new Map(pts.map((p, i) => [p.join(','), i]));
  const perms: Perm[] = [], names: string[] = []; let mirror: Perm | null = null;
  for (const M of cubeMats()) {
    const p = pts.map((v) => idx.get(apply(M, v).join(',')) as number);
    if (M.det > 0) { perms.push(p); names.push(matName(M)); } else { if (!mirror && matName(M).startsWith('mirror in a face')) mirror = p; if (flips) { perms.push(p); names.push(matName(M)); } }
  }
  // order: do nothing first
  const ord = perms.map((_, i) => i).sort((a, b) => (names[a] === 'do nothing' ? -1 : names[b] === 'do nothing' ? 1 : 0));
  const P = ord.map((i) => perms[i]), N = ord.map((i) => names[i]);
  let layout: Layout, lines: Shape['lines'] = [];
  const proj = (v: number[]) => ({ x: 0.5 + 0.25 * v[0] + 0.13 * v[2], y: 0.55 - 0.25 * v[1] - 0.13 * v[2] });
  if (what === 'faces') {
    const cell = 0.25, at = (c: number, r: number) => ({ x: 0.5 - 2 * cell + c * cell + cell / 2 + 0.0, y: 0.5 - 1.5 * cell + r * cell + cell / 2, w: cell * 0.92 });
    layout = [at(1, 0), at(1, 2), at(1, 1), at(3, 1), at(0, 1), at(2, 1)];
    return { id: 'cube-faces', kind: 'net', n: 6, perms: P, names: N, mirror, layout, lines, group: flips ? 'all 48 symmetries of the cube (24 turns and 24 mirror-type)' : 'the 24 turns of the cube' };
  }
  layout = pts.map((v) => ({ ...proj(v), w: 0 }));
  const corners = Array.from({ length: 8 }, (_, m) => [m & 1 ? 1 : -1, m & 2 ? 1 : -1, m & 4 ? 1 : -1]);
  for (let i = 0; i < 8; i++) for (let j = i + 1; j < 8; j++) { const d = corners[i].reduce((a, x, t) => a + (x !== corners[j][t] ? 1 : 0), 0); if (d === 1) { const a = proj(corners[i]), b = proj(corners[j]); lines.push([a.x, a.y, b.x, b.y]); } }
  return { id: 'cube-' + what, kind: 'cube', n: pts.length, perms: P, names: N, mirror, layout, lines, group: flips ? 'all 48 symmetries of the cube (24 turns and 24 mirror-type)' : 'the 24 turns of the cube' };
}

/**
 * An m x m x m box of cells (m >= 1), each cell one position to colour: m^3 positions in all.
 * Group used: the 24 ROTATIONS of the cube (the proper rotations only: turns you can do with your hands), acting on the cells. With `flips` true the
 * 24 mirror-type symmetries are added (inversion, face mirrors, diagonal mirrors, ...), making all 48 symmetries of the cube.
 * Rotations only is the default because a solid object cannot be reflected. Cells are numbered with x running fastest, then y, then z.
 */
export function box(m: number, flips: boolean): Shape {
  if (!Number.isInteger(m) || m < 1) throw new Error('box(): m must be a whole number, 1 or more');
  const c = (i: number) => 2 * i - (m - 1); // centred coordinates, so every symmetry is a signed permutation of (x, y, z)
  const pts: number[][] = []; for (let z = 0; z < m; z++) for (let y = 0; y < m; y++) for (let x = 0; x < m; x++) pts.push([c(x), c(y), c(z)]);
  const idx = new Map(pts.map((p, i) => [p.join(','), i]));
  const perms: Perm[] = [], names: string[] = []; let mirror: Perm | null = null;
  for (const M of cubeMats()) {
    const p = pts.map((v) => idx.get(apply(M, v).join(',')) as number);
    if (M.det > 0) { perms.push(p); names.push(matName(M)); } else { if (!mirror && matName(M).startsWith('mirror in a face')) mirror = p; if (flips) { perms.push(p); names.push(matName(M)); } }
  }
  const ord = perms.map((_, i) => i).sort((a, b) => (names[a] === 'do nothing' ? -1 : names[b] === 'do nothing' ? 1 : 0));
  const P = ord.map((i) => perms[i]), N = ord.map((i) => names[i]);
  const sc = 1 / Math.max(2, m), proj = (v: number[]) => ({ x: 0.5 + 0.3 * sc * v[0] + 0.15 * sc * v[2], y: 0.55 - 0.3 * sc * v[1] - 0.15 * sc * v[2] });
  const layout: Layout = pts.map((v) => ({ ...proj(v), w: 0 })), lines: Shape['lines'] = [];
  for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) if (Math.abs(pts[i][0] - pts[j][0]) + Math.abs(pts[i][1] - pts[j][1]) + Math.abs(pts[i][2] - pts[j][2]) === 2) lines.push([layout[i].x, layout[i].y, layout[j].x, layout[j].y]);
  return { id: 'cube-box', kind: 'cube', n: pts.length, perms: P, names: N, mirror, layout, lines, group: flips ? `all 48 symmetries of the cube acting on a ${m} x ${m} x ${m} box (24 turns and 24 mirror-type)` : `the 24 turns of the cube acting on a ${m} x ${m} x ${m} box` };
}
/**
 * Closed form for the cycle index of the 24 rotations of the cube on the m^3 cells of a box: the number of cycles of each kind of turn.
 *  identity (1): m^3 cycles of length 1.   Face quarter turns (6): m times the cycles of a quarter turn of an m x m grid.
 *  Face half turns (3): m times the cycles of a half turn of an m x m grid.   Corner third turns (8): m cells on the diagonal stay, the rest form (m^3 - m)/3 triples.
 *  Edge half turns (6): m cells stay when m is odd (0 when even), the rest pair up.
 * Returns the number of cycles for [identity, face quarter, face half, corner third, edge half] and the multiplicities [1, 6, 3, 8, 6].
 */
export function boxCycleCounts(m: number): { cycles: number[]; mult: number[] } {
  const g4 = m % 2 === 0 ? (m * m) / 4 : 1 + (m * m - 1) / 4, g2 = m % 2 === 0 ? (m * m) / 2 : 1 + (m * m - 1) / 2;
  const edgeFixed = m % 2 === 1 ? m : 0;
  return { cycles: [m ** 3, m * g4, m * g2, m + (m ** 3 - m) / 3, edgeFixed + (m ** 3 - edgeFixed) / 2], mult: [1, 6, 3, 8, 6] };
}
/** Number of k-colourings of an m x m x m box up to the 24 rotations of the cube, from the closed-form cycle index (Burnside). */
export function boxCount(m: number, k: number): bigint {
  const { cycles, mult } = boxCycleCounts(m); let s = 0n; cycles.forEach((c, i) => { s += BigInt(mult[i]) * BigInt(k) ** BigInt(c); }); return s / 24n;
}

/** m x m board; symmetries: 4 turns, plus 4 flips if flips */
export function square(m: number, flips: boolean, symbols?: string[]): Shape {
  const n = m * m, id = (r: number, c: number) => r * m + c, perms: Perm[] = [], names: string[] = [];
  const mk = (f: (r: number, c: number) => [number, number]) => { const p: Perm = new Array(n); for (let r = 0; r < m; r++) for (let c = 0; c < m; c++) { const [a, b] = f(r, c); p[id(r, c)] = id(a, b); } return p; };
  const turn = (r: number, c: number): [number, number] => [c, m - 1 - r];
  perms.push(mk((r, c) => [r, c])); names.push('do nothing');
  perms.push(mk((r, c) => turn(r, c))); names.push('quarter turn');
  perms.push(mk((r, c) => { const [a, b] = turn(r, c); return turn(a, b); })); names.push('half turn');
  perms.push(mk((r, c) => { let [a, b] = turn(r, c); [a, b] = turn(a, b); return turn(a, b); })); names.push('three-quarter turn');
  const mirror = mk((r, c) => [r, m - 1 - c]);
  if (flips) {
    perms.push(mirror); names.push('flip left-right');
    perms.push(mk((r, c) => [m - 1 - r, c])); names.push('flip up-down');
    perms.push(mk((r, c) => [c, r])); names.push('flip along a diagonal');
    perms.push(mk((r, c) => [m - 1 - c, m - 1 - r])); names.push('flip along the other diagonal');
  }
  const cell = Math.min(0.9 / m, 0.3), layout: Layout = Array.from({ length: n }, (_, i) => ({ x: 0.5 + (((i % m) - (m - 1) / 2) * cell), y: 0.5 + ((Math.floor(i / m) - (m - 1) / 2) * cell), w: cell * 0.92 }));
  return { id: 'grid', kind: 'grid', n, perms, names, mirror, layout, lines: [], symbols, group: flips ? 'the 8 symmetries of the square (4 turns and 4 flips)' : 'the 4 turns of the square' };
}

// ---------- tic-tac-toe ----------
const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
export const ttWinner = (b: number[]): number => { for (const l of LINES) if (b[l[0]] && b[l[0]] === b[l[1]] && b[l[0]] === b[l[2]]) return b[l[0]]; return 0; };
/** every board a real game can reach (X = 1 moves first, play stops at a win) */
export function ttLegal(): number[][] {
  const seen = new Set<string>(), out: number[][] = [];
  const go = (b: number[], who: number) => {
    const key = b.join(''); if (seen.has(key)) return; seen.add(key); out.push(b.slice());
    if (ttWinner(b) || b.every((x) => x)) return;
    for (let i = 0; i < 9; i++) if (!b[i]) { b[i] = who; go(b, 3 - who); b[i] = 0; }
  };
  go(new Array(9).fill(0), 1); return out;
}
/** orbits (patterns) in an arbitrary symmetric set of colourings, by direct counting */
export function orbitsOf(boards: number[][], perms: Perm[], k: number): number {
  const seen = new Set<string>(); let orbits = 0;
  for (const b of boards) { const key = b.join(''); if (seen.has(key)) continue; orbits++; for (const p of perms) { const q = new Array(b.length); for (let i = 0; i < b.length; i++) q[p[i]] = b[i]; seen.add(q.join('')); } }
  return orbits;
}

/** ways to colour with exactly the given counts, by plain brute force check helper used in tests */
export const naive = (n: number, k: number, g: number) => Math.pow(k, n) / g;
