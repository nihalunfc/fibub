// The 17 wallpaper groups and 7 frieze groups: general positions (International Tables for Crystallography, vol. A, plane groups), symmetry elements, checks. Plain maths, no DOM.
export type P2 = [number, number];
export type Op = { a: number; b: number; c: number; d: number; tx: number; ty: number };
export type Lattice = 'oblique' | 'rect' | 'square' | 'hex' | 'frieze';
export type Group = { id: string; hm: string; conway: string; lattice: Lattice; kind: 'wallpaper' | 'frieze'; ops: Op[]; desc: string };

/** "-x+1/2,y+1/2" or "-y,x-y" to an affine map in lattice coordinates. */
export function parseOp(s: string): Op {
  const out: number[] = [];
  for (const term of s.split(',')) {
    let cx = 0, cy = 0, rest = term.replace(/\s+/g, '');
    rest = rest.replace(/([+-]?)([xy])/g, (_m, sg, v) => { const k = sg === '-' ? -1 : 1; if (v === 'x') cx += k; else cy += k; return ''; });
    let c = 0; if (rest) { const m = rest.match(/^([+-]?)(\d+)(?:\/(\d+))?$/); if (!m) throw new Error('bad term ' + term); c = (m[1] === '-' ? -1 : 1) * Number(m[2]) / Number(m[3] ?? 1); }
    out.push(cx, cy, c);
  }
  return { a: out[0], b: out[1], tx: out[2], c: out[3], d: out[4], ty: out[5] };
}
const O = (list: string[]) => list.map(parseOp);
const withCentring = (ops: Op[]) => [...ops, ...ops.map((o) => ({ ...o, tx: o.tx + 0.5, ty: o.ty + 0.5 }))];
const P4 = ['x,y', '-x,-y', '-y,x', 'y,-x'], P3 = ['x,y', '-y,x-y', '-x+y,-x'], P6 = [...P3, '-x,-y', 'y,-x+y', 'x-y,x'];
const PMM = ['x,y', '-x,y', 'x,-y', '-x,-y'];

export const GROUPS: Group[] = [
  { id: 'p1', hm: 'p1', conway: 'o', lattice: 'oblique', kind: 'wallpaper', ops: O(['x,y']), desc: 'Only slides: no turns, no mirrors.' },
  { id: 'p2', hm: 'p2', conway: '2222', lattice: 'oblique', kind: 'wallpaper', ops: O(['x,y', '-x,-y']), desc: 'Half-turns (180°) about four kinds of centre; no mirrors.' },
  { id: 'pm', hm: 'pm', conway: '**', lattice: 'rect', kind: 'wallpaper', ops: O(['x,y', '-x,y']), desc: 'Parallel mirror lines and nothing else.' },
  { id: 'pg', hm: 'pg', conway: 'xx', lattice: 'rect', kind: 'wallpaper', ops: O(['x,y', '-x,y+1/2']), desc: 'Glide reflections (mirror plus a half-step slide) in one direction; no mirror lines, no turns.' },
  { id: 'cm', hm: 'cm', conway: '*x', lattice: 'rect', kind: 'wallpaper', ops: withCentring(O(['x,y', '-x,y'])), desc: 'Parallel mirror lines with glide lines half-way between them.' },
  { id: 'pmm', hm: 'pmm', conway: '*2222', lattice: 'rect', kind: 'wallpaper', ops: O(PMM), desc: 'Mirrors in two perpendicular directions, with half-turn centres where they cross.' },
  { id: 'pmg', hm: 'pmg', conway: '22*', lattice: 'rect', kind: 'wallpaper', ops: O(['x,y', '-x,-y', '-x+1/2,y', 'x+1/2,-y']), desc: 'Mirrors in one direction, glides in the other, half-turn centres off the mirrors.' },
  { id: 'pgg', hm: 'pgg', conway: '22x', lattice: 'rect', kind: 'wallpaper', ops: O(['x,y', '-x,-y', '-x+1/2,y+1/2', 'x+1/2,-y+1/2']), desc: 'Glides in two perpendicular directions and half-turns; no mirror lines.' },
  { id: 'cmm', hm: 'cmm', conway: '2*22', lattice: 'rect', kind: 'wallpaper', ops: withCentring(O(PMM)), desc: 'Mirrors in two directions, with half-turn centres both on and off the mirrors.' },
  { id: 'p4', hm: 'p4', conway: '442', lattice: 'square', kind: 'wallpaper', ops: O(P4), desc: 'Quarter-turns (90°) and half-turns; no mirrors.' },
  { id: 'p4m', hm: 'p4m', conway: '*442', lattice: 'square', kind: 'wallpaper', ops: O([...P4, '-x,y', 'x,-y', 'y,x', '-y,-x']), desc: 'Quarter-turns with mirrors along the sides and the diagonals.' },
  { id: 'p4g', hm: 'p4g', conway: '4*2', lattice: 'square', kind: 'wallpaper', ops: O([...P4, '-x+1/2,y+1/2', 'x+1/2,-y+1/2', 'y+1/2,x+1/2', '-y+1/2,-x+1/2']), desc: 'Quarter-turns, with mirrors only along the diagonals and glides along the sides.' },
  { id: 'p3', hm: 'p3', conway: '333', lattice: 'hex', kind: 'wallpaper', ops: O(P3), desc: 'Third-turns (120°) about three kinds of centre; no mirrors.' },
  { id: 'p3m1', hm: 'p3m1', conway: '*333', lattice: 'hex', kind: 'wallpaper', ops: O([...P3, '-y,-x', '-x+y,y', 'x,x-y']), desc: 'Third-turns with mirrors, and every turn centre sits on a mirror.' },
  { id: 'p31m', hm: 'p31m', conway: '3*3', lattice: 'hex', kind: 'wallpaper', ops: O([...P3, 'y,x', 'x-y,-y', '-x,-x+y']), desc: 'Third-turns with mirrors, but some turn centres are off the mirrors.' },
  { id: 'p6', hm: 'p6', conway: '632', lattice: 'hex', kind: 'wallpaper', ops: O(P6), desc: 'Sixth-turns (60°), third-turns and half-turns; no mirrors.' },
  { id: 'p6m', hm: 'p6m', conway: '*632', lattice: 'hex', kind: 'wallpaper', ops: O([...P6, '-y,-x', '-x+y,y', 'x,x-y', 'y,x', 'x-y,-y', '-x,-x+y']), desc: 'The most symmetric: sixth-turns and six mirror directions.' },
  { id: 'f1', hm: 'p1', conway: '∞∞', lattice: 'frieze', kind: 'frieze', ops: O(['x,y']), desc: 'Just a repeat along the strip.' },
  { id: 'f11g', hm: 'p11g', conway: '∞x', lattice: 'frieze', kind: 'frieze', ops: O(['x,y', 'x+1/2,-y']), desc: 'A glide: flip over and slide half a step (footprints).' },
  { id: 'f11m', hm: 'p11m', conway: '∞*', lattice: 'frieze', kind: 'frieze', ops: O(['x,y', 'x,-y']), desc: 'A mirror along the middle line of the strip.' },
  { id: 'f1m1', hm: 'p1m1', conway: '*∞∞', lattice: 'frieze', kind: 'frieze', ops: O(['x,y', '-x,y']), desc: 'Vertical mirrors across the strip.' },
  { id: 'f2', hm: 'p2', conway: '22∞', lattice: 'frieze', kind: 'frieze', ops: O(['x,y', '-x,-y']), desc: 'Half-turn centres along the strip.' },
  { id: 'f2mg', hm: 'p2mg', conway: '2*∞', lattice: 'frieze', kind: 'frieze', ops: O(['x,y', '-x,-y', '-x+1/2,y', 'x+1/2,-y']), desc: 'Vertical mirrors, half-turns and a glide.' },
  { id: 'f2mm', hm: 'p2mm', conway: '*22∞', lattice: 'frieze', kind: 'frieze', ops: O(['x,y', '-x,-y', '-x,y', 'x,-y']), desc: 'Vertical mirrors, a horizontal mirror and half-turns: the most symmetric frieze.' },
];
export const WALLPAPER = GROUPS.filter((g) => g.kind === 'wallpaper'), FRIEZE = GROUPS.filter((g) => g.kind === 'frieze');
export const groupById = (id: string) => GROUPS.find((g) => g.id === id)!;

/** Cell vectors a and b for each lattice (the cell the strokes are drawn in). */
export function basis(l: Lattice): [P2, P2] {
  switch (l) {
    case 'oblique': return [[1, 0], [0.28, 1.04]];
    case 'rect': return [[1.2, 0], [0, 1]];
    case 'square': return [[1, 0], [0, 1]];
    case 'hex': return [[1, 0], [-0.5, Math.sqrt(3) / 2]];
    default: return [[1, 0], [0, 1]];
  }
}
const metric = (l: Lattice) => { const [a, b] = basis(l); return [a[0] * a[0] + a[1] * a[1], a[0] * b[0] + a[1] * b[1], b[0] * b[0] + b[1] * b[1]]; };
export const apply = (o: Op, p: P2): P2 => [o.a * p[0] + o.b * p[1] + o.tx, o.c * p[0] + o.d * p[1] + o.ty];
/** The product f after g (apply g first). */
export const compose = (f: Op, g: Op): Op => ({ a: f.a * g.a + f.b * g.c, b: f.a * g.b + f.b * g.d, c: f.c * g.a + f.d * g.c, d: f.c * g.b + f.d * g.d, tx: f.a * g.tx + f.b * g.ty + f.tx, ty: f.c * g.tx + f.d * g.ty + f.ty });
const frac = (x: number) => { const f = x - Math.floor(x + 1e-9); return f > 1 - 1e-9 ? 0 : f < 1e-9 ? 0 : f; };
/** Does the linear part keep lengths and angles of the cell (M^T G M = G)? */
export function isIsometry(o: Op, l: Lattice): boolean {
  const [g11, g12, g22] = metric(l), M = [[o.a, o.b], [o.c, o.d]];
  const q = (i: number, j: number) => { const gi = (k: number, m: number) => (k === m ? (k === 0 ? g11 : g22) : g12); let s = 0; for (let k = 0; k < 2; k++) for (let m = 0; m < 2; m++) s += M[k][i] * gi(k, m) * M[m][j]; return s; };
  return Math.abs(q(0, 0) - g11) < 1e-9 && Math.abs(q(0, 1) - g12) < 1e-9 && Math.abs(q(1, 1) - g22) < 1e-9;
}
const sameOp = (p: Op, q: Op, l: Lattice) => p.a === q.a && p.b === q.b && p.c === q.c && p.d === q.d && Math.abs(frac(p.tx - q.tx)) < 1e-9 && (l === 'frieze' ? Math.abs(p.ty - q.ty) < 1e-9 : Math.abs(frac(p.ty - q.ty)) < 1e-9);
/** Is the list of maps closed under composition (mod whole cell steps), and does every one keep distances? */
export function isGroup(g: Group): boolean {
  if (!g.ops.every((o) => isIsometry(o, g.lattice))) return false;
  for (const p of g.ops) for (const q of g.ops) { const r = compose(p, q); if (!g.ops.some((s) => sameOp(s, r, g.lattice))) return false; }
  // inverses
  for (const p of g.ops) { const det = p.a * p.d - p.b * p.c, ia = p.d / det, ib = -p.b / det, ic = -p.c / det, id = p.a / det; const inv: Op = { a: ia, b: ib, c: ic, d: id, tx: -(ia * p.tx + ib * p.ty), ty: -(ic * p.tx + id * p.ty) }; if (!g.ops.some((s) => sameOp(s, inv, g.lattice))) return false; }
  return true;
}

/** Points of the orbit of p inside one cell (coordinates wrapped to [0,1)), without repeats. */
export function orbitInCell(g: Group, p: P2): P2[] {
  const out: P2[] = [];
  for (const o of g.ops) { const q = apply(o, p), w: P2 = [frac(q[0]), g.lattice === 'frieze' ? q[1] : frac(q[1])]; if (!out.some((r) => Math.abs(r[0] - w[0]) < 1e-9 && Math.abs(r[1] - w[1]) < 1e-9)) out.push(w); }
  return out;
}
/** The number of distance-keeping maps (mod whole cells) that carry a pattern of labelled generic points onto itself: the true size of the pattern's symmetry group. Each point of the motif has its own label and must go to a point with the same label. */
export function symmetryOrder(g: Group, motif: P2[]): number {
  const sets = motif.map((p) => orbitInCell(g, p)), fr = g.lattice === 'frieze';
  const has = (S: P2[], q: P2) => S.some((r) => Math.abs(frac(r[0] - q[0])) < 1e-7 && (fr ? Math.abs(r[1] - q[1]) < 1e-7 : Math.abs(frac(r[1] - q[1])) < 1e-7));
  let count = 0;
  for (const a of [-1, 0, 1]) for (const b of [-1, 0, 1]) for (const c of [-1, 0, 1]) for (const d of [-1, 0, 1]) {
    const lin: Op = { a, b, c, d, tx: 0, ty: 0 }; if (a * d - b * c === 0 || !isIsometry(lin, g.lattice)) continue;
    const m0 = apply(lin, motif[0]);
    for (const s of sets[0]) {
      const tx = s[0] - m0[0], ty = s[1] - m0[1];
      if (fr && Math.abs(ty) > 1e-9) continue;
      const f: Op = { ...lin, tx, ty };
      if (sets.every((S) => S.every((q) => has(S, apply(f, q))))) count++;
    }
  }
  return count;
}

// ---------- symmetry elements ----------
export type Rotation = { x: number; y: number; order: number };
export type MirrorLine = { x: number; y: number; ux: number; uy: number; glide: number; mirror: boolean };
const toCart = (g: Group) => { const [A, B] = basis(g.lattice); return { A, B }; };
/** Rotation centres and mirror or glide lines (Cartesian), for cell steps i0..i1 and j0..j1. */
export function elements(g: Group, i0 = -2, i1 = 3, j0 = -2, j1 = 3): { rotations: Rotation[]; lines: MirrorLine[] } {
  const { A, B } = toCart(g), det = A[0] * B[1] - A[1] * B[0];
  const toC = (x: number, y: number): P2 => [A[0] * x + B[0] * y, A[1] * x + B[1] * y];
  const rots = new Map<string, Rotation>(), lines = new Map<string, MirrorLine>();
  const jr = g.lattice === 'frieze' ? [0, 0] : [j0, j1];
  for (const o of g.ops) for (let i = i0; i <= i1; i++) for (let j = jr[0]; j <= jr[1]; j++) {
    const tx = o.tx + i, ty = o.ty + j;
    // Cartesian linear part R = B M B^-1
    const Bm = [[A[0], B[0]], [A[1], B[1]]], Bi = [[B[1] / det, -B[0] / det], [-A[1] / det, A[0] / det]], M = [[o.a, o.b], [o.c, o.d]];
    const mul = (X: number[][], Y: number[][]) => [[X[0][0] * Y[0][0] + X[0][1] * Y[1][0], X[0][0] * Y[0][1] + X[0][1] * Y[1][1]], [X[1][0] * Y[0][0] + X[1][1] * Y[1][0], X[1][0] * Y[0][1] + X[1][1] * Y[1][1]]];
    const R = mul(mul(Bm, M), Bi), T = toC(tx, ty), dt = R[0][0] * R[1][1] - R[0][1] * R[1][0];
    if (dt > 0) {
      if (Math.abs(R[0][0] - 1) < 1e-9 && Math.abs(R[1][0]) < 1e-9) continue;
      const th = Math.atan2(R[1][0], R[0][0]), order = Math.round((2 * Math.PI) / Math.abs(th));
      const m00 = 1 - R[0][0], m01 = -R[0][1], m10 = -R[1][0], m11 = 1 - R[1][1], dd = m00 * m11 - m01 * m10;
      const px = (T[0] * m11 - m01 * T[1]) / dd, py = (m00 * T[1] - m10 * T[0]) / dd;
      const key = Math.round(px * 1e5) + ',' + Math.round(py * 1e5), old = rots.get(key);
      if (!old || old.order < order) rots.set(key, { x: px, y: py, order });
    } else {
      // reflection: R = 2uu^T - I
      let ux = (R[0][0] + 1) / 2, uy = R[1][0] / 2, uu = Math.hypot(ux, uy);
      if (uu < 1e-9) { ux = R[0][1] / 2; uy = (R[1][1] + 1) / 2; uu = Math.hypot(ux, uy); }
      ux /= uu; uy /= uu; if (ux < -1e-9 || (Math.abs(ux) < 1e-9 && uy < 0)) { ux = -ux; uy = -uy; }
      const nx = -uy, ny = ux, c = (T[0] * nx + T[1] * ny) / 2, glide = T[0] * ux + T[1] * uy;
      // a point on the line: c n
      const key = Math.round(Math.atan2(uy, ux) * 1e5) + ',' + Math.round(c * 1e5), px = c * nx, py = c * ny, old = lines.get(key);
      if (!old) lines.set(key, { x: px, y: py, ux, uy, glide: Math.abs(glide), mirror: Math.abs(glide) < 1e-9 });
      else if (Math.abs(glide) < Math.abs(old.glide)) { old.glide = Math.abs(glide); old.mirror = Math.abs(glide) < 1e-9; }
    }
  }
  return { rotations: [...rots.values()], lines: [...lines.values()] };
}
/** Summary used for hints and the quiz: highest turn order, whether there are mirror lines, whether there are glide lines that are not mirrors. */
export function features(g: Group) {
  const e = elements(g, -1, 2, -1, 2);
  return { maxOrder: e.rotations.reduce((m, r) => Math.max(m, r.order), 1), mirrors: e.lines.some((l) => l.mirror), glides: e.lines.some((l) => !l.mirror) };
}
export const onLine = (l: MirrorLine, x: number, y: number) => Math.abs((x - l.x) * -l.uy + (y - l.y) * l.ux) < 1e-7;

// ---------- naming ----------
/** Conway's orbifold cost: a group's name adds up to 2 exactly for the plane (wallpaper) and the strip. */
export function orbifoldCost(name: string): number {
  if (name === 'o') return 2;
  let cost = 0, star = false;
  for (const ch of name) {
    if (ch === '*') { cost += 1; star = true; } else if (ch === 'x') cost += 1;
    else { const n = ch === '∞' ? Infinity : Number(ch); const t = n === Infinity ? 1 : (n - 1) / n; cost += star ? t / 2 : t; }
  }
  return cost;
}
/** The crystallographic restriction: a turn by 360/n maps a cell onto itself only if 2cos(360/n) is a whole number (the trace of an integer matrix). */
export function restriction(n: number) { const tr = 2 * Math.cos((2 * Math.PI) / n), isInt = Math.abs(tr - Math.round(tr)) < 1e-9; return { n, trace: tr, allowed: isInt, shorter: isInt ? null : Math.abs(tr) }; }
export const ALLOWED_ORDERS = [1, 2, 3, 4, 6];

// ---------- pictures ----------
export function rng(seed: number) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
/** A random lopsided motif (strokes in cell coordinates) so no pattern symmetry comes from the motif itself. */
export function randomMotif(seed: number): { pts: P2[]; ci: number }[] {
  const r = rng(seed), strokes: { pts: P2[]; ci: number }[] = [];
  const cx = 0.3 + 0.4 * r(), cy = 0.3 + 0.4 * r(); let a = r() * 6.28;
  const pts: P2[] = []; for (let k = 0; k < 5; k++) { a += 0.9 + 0.8 * r(); const rad = 0.06 + 0.12 * r(); pts.push([cx + rad * Math.cos(a), cy + rad * Math.sin(a)]); }
  strokes.push({ pts, ci: 0 });
  strokes.push({ pts: [[cx + 0.05 + 0.05 * r(), cy + 0.2 + 0.05 * r()], [cx + 0.1 + 0.05 * r(), cy + 0.28 + 0.04 * r()]], ci: 1 });
  return strokes;
}
/** Cartesian point to cell coordinates (fractions of a and b) and back. */
export function toCell(l: Lattice, x: number, y: number): P2 { const [A, B] = basis(l), det = A[0] * B[1] - A[1] * B[0]; return [(x * B[1] - y * B[0]) / det, (A[0] * y - A[1] * x) / det]; }
export function fromCell(l: Lattice, u: number, v: number): P2 { const [A, B] = basis(l); return [A[0] * u + B[0] * v, A[1] * u + B[1] * v]; }
