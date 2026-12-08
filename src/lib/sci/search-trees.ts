// Search trees (no DOM): plain BST, AVL, red-black, treap, splay and B-tree, with step logs, invariant checkers and height studies.
export type Kind = 'bst' | 'avl' | 'rb' | 'treap' | 'splay' | 'btree';
export const KINDS: Kind[] = ['bst', 'avl', 'rb', 'treap', 'splay', 'btree'];
export const NAMES: Record<Kind, string> = { bst: 'Plain BST', avl: 'AVL', rb: 'Red-black', treap: 'Treap', splay: 'Splay', btree: 'B-tree' };
export type Op = { log: string[]; hot: number[]; changed: boolean };
export type View = { keys: number[]; kids: (View | null)[]; red?: boolean; hot?: boolean; tag?: string; leaf?: boolean };
export interface Tree {
  kind: Kind; readonly size: number;
  insert(k: number): Op; remove(k: number): Op; search(k: number): { found: boolean; cmp: number; log: string[]; hot: number[] };
  view(): View | null; levels(): number; avgHit(): number; check(): string[]; keys(): number[];
}
/** Deterministic pseudo-random priority in [0, 1) for a key (treaps). */
export function prio(k: number, seed = 1): number { let h = (Math.imul(k + 0x9e3779b9, 0x85ebca6b) ^ Math.imul(seed, 0xc2b2ae35)) >>> 0; h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d) >>> 0; h ^= h >>> 12; h = Math.imul(h, 0x297a2d39) >>> 0; h ^= h >>> 15; return (h >>> 0) / 4294967296; }
export function mulberry32(seed: number) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const op = (): Op => ({ log: [], hot: [], changed: false });

// ---------- binary nodes (BST, AVL, treap, splay) ----------
class N { k: number; l: N | null = null; r: N | null = null; h = 1; pri = 0; constructor(k: number) { this.k = k; } }
const H = (n: N | null) => (n ? n.h : 0);
const upd = (n: N) => { n.h = 1 + Math.max(H(n.l), H(n.r)); };
const bf = (n: N) => H(n.l) - H(n.r);
function rotR(y: N): N { const x = y.l!; y.l = x.r; x.r = y; upd(y); upd(x); return x; }
function rotL(x: N): N { const y = x.r!; x.r = y.l; y.l = x; upd(x); upd(y); return y; }
function levelsOf(n: N | null): number { let m = 0; const st: [N, number][] = n ? [[n, 1]] : []; while (st.length) { const [a, d] = st.pop()!; if (d > m) m = d; if (a.l) st.push([a.l, d + 1]); if (a.r) st.push([a.r, d + 1]); } return m; }
function sumLevels(n: N | null): number { let s = 0; const st: [N, number][] = n ? [[n, 1]] : []; while (st.length) { const [a, d] = st.pop()!; s += d; if (a.l) st.push([a.l, d + 1]); if (a.r) st.push([a.r, d + 1]); } return s; }
function inorder(n: N | null): number[] { const o: number[] = [], st: N[] = []; let c = n; while (c || st.length) { while (c) { st.push(c); c = c.l; } c = st.pop()!; o.push(c.k); c = c.r; } return o; }
function bview(n: N | null, fn: (n: N, v: View) => void, hot: Set<number>): View | null { if (!n) return null; const v: View = { keys: [n.k], kids: [bview(n.l, fn, hot), bview(n.r, fn, hot)], hot: hot.has(n.k) }; fn(n, v); return v; }

abstract class Bin implements Tree {
  root: N | null = null; size = 0; hotSet = new Set<number>(); kind: Kind;
  constructor(kind: Kind) { this.kind = kind; }
  abstract insert(k: number): Op; abstract remove(k: number): Op; abstract tag(n: N): string | undefined;
  search(k: number) { let c = this.root, cmp = 0; const hot: number[] = []; while (c) { cmp++; hot.push(c.k); if (k === c.k) return { found: true, cmp, log: [`Found ${k} after ${cmp} comparison${cmp > 1 ? 's' : ''}.`], hot }; c = k < c.k ? c.l : c.r; } return { found: false, cmp, log: [`${k} is not in the tree (${cmp} comparison${cmp === 1 ? '' : 's'}).`], hot }; }
  view() { return bview(this.root, (n, v) => { v.tag = this.tag(n); }, this.hotSet); }
  levels() { return levelsOf(this.root); }
  avgHit() { return this.size ? sumLevels(this.root) / this.size : 0; }
  keys() { return inorder(this.root); }
  check(): string[] { const bad: string[] = []; const ks = inorder(this.root); for (let i = 1; i < ks.length; i++) if (ks[i] <= ks[i - 1]) { bad.push(`keys out of order near ${ks[i]}`); break; } return bad; }
}

// plain BST
class Bst extends Bin {
  constructor() { super('bst'); }
  tag() { return undefined; }
  insert(k: number) { const o = op(); if (!this.root) { this.root = new N(k); this.size = 1; o.log.push(`${k} becomes the root.`); o.hot.push(k); o.changed = true; return o; } let c = this.root; for (;;) { if (k === c.k) { o.log.push(`${k} is already there; nothing to do.`); return o; } const nx = k < c.k ? c.l : c.r; if (!nx) { if (k < c.k) c.l = new N(k); else c.r = new N(k); break; } c = nx; } this.size++; o.changed = true; o.hot.push(k); o.log.push(`${k} added as a leaf; the tree never rearranges itself.`); return o; }
  remove(k: number) { const o = op(); let par: N | null = null, c = this.root; while (c && c.k !== k) { par = c; c = k < c.k ? c.l : c.r; } if (!c) { o.log.push(`${k} is not in the tree.`); return o; } if (c.l && c.r) { let sp = c, s = c.r; while (s.l) { sp = s; s = s.l; } o.log.push(`${k} has two children: it takes the key of its successor ${s.k}.`); c.k = s.k; par = sp; c = s; } const kid = c.l || c.r; if (!par) this.root = kid; else if (par.l === c) par.l = kid; else par.r = kid; this.size--; o.changed = true; if (c.k === k) o.log.push(`${k} removed.`); else o.log.push('The successor leaf is cut off.'); return o; }
}

// AVL
class Avl extends Bin {
  constructor() { super('avl'); }
  tag(n: N) { const b = bf(n); return (b > 0 ? '+' : '') + b; }
  private fix(n: N, o: Op): N {
    upd(n); const b = bf(n);
    if (b > 1) { if (bf(n.l!) < 0) { o.log.push(`Balance factor ${b} at ${n.k} with a right-heavy left child ${n.l!.k}: double rotation (left at ${n.l!.k}, then right at ${n.k}).`); o.hot.push(n.l!.k, n.k); n.l = rotL(n.l!); } else { o.log.push(`Balance factor ${b} at ${n.k}: single rotation right at ${n.k}.`); o.hot.push(n.k); } return rotR(n); }
    if (b < -1) { if (bf(n.r!) > 0) { o.log.push(`Balance factor ${b} at ${n.k} with a left-heavy right child ${n.r!.k}: double rotation (right at ${n.r!.k}, then left at ${n.k}).`); o.hot.push(n.r!.k, n.k); n.r = rotR(n.r!); } else { o.log.push(`Balance factor ${b} at ${n.k}: single rotation left at ${n.k}.`); o.hot.push(n.k); } return rotL(n); }
    return n;
  }
  insert(k: number) { const o = op(); let dup = false; const go = (n: N | null): N => { if (!n) return new N(k); if (k === n.k) { dup = true; return n; } if (k < n.k) n.l = go(n.l); else n.r = go(n.r); return dup ? n : this.fix(n, o); }; this.root = go(this.root); if (dup) o.log.push(`${k} is already there; nothing to do.`); else { this.size++; o.changed = true; o.hot.push(k); if (!o.log.length) o.log.push(`${k} added; every balance factor stays within -1 to +1.`); } return o; }
  remove(k: number) { const o = op(); let hit = false; const minN = (n: N): N => (n.l ? minN(n.l) : n); const go = (n: N | null, key: number): N | null => { if (!n) return null; if (key < n.k) n.l = go(n.l, key); else if (key > n.k) n.r = go(n.r, key); else { if (key === k) hit = true; if (!n.l || !n.r) return n.l || n.r; const s = minN(n.r); if (key === k) o.log.push(`${k} has two children: it takes the key of its successor ${s.k}.`); n.k = s.k; n.r = go(n.r, s.k); } return this.fix(n, o); }; this.root = go(this.root, k); if (!hit) o.log.push(`${k} is not in the tree.`); else { this.size--; o.changed = true; o.log.unshift(`${k} removed.`); } return o; }
  check() { const bad = super.check(); const go = (n: N | null): number => { if (!n) return 0; const a = go(n.l), b = go(n.r); if (Math.abs(a - b) > 1 && bad.length < 3) bad.push(`balance factor ${a - b} at ${n.k}`); return 1 + Math.max(a, b); }; go(this.root); return bad; }
}

// treap (max-heap on priority)
class Treap extends Bin {
  seed: number;
  constructor(seed = 1) { super('treap'); this.seed = seed; }
  tag(n: N) { return n.pri.toFixed(2).slice(1); }
  private p(k: number) { return prio(k, this.seed); }
  insert(k: number) { const o = op(); let dup = false; const go = (n: N | null): N => { if (!n) { const m = new N(k); m.pri = this.p(k); return m; } if (k === n.k) { dup = true; return n; } if (k < n.k) { n.l = go(n.l); if (!dup && n.l.pri > n.pri) { o.log.push(`${k}'s priority ${this.p(n.l.k).toFixed(2)} beats its parent ${n.k} (${n.pri.toFixed(2)}): rotate right at ${n.k}.`); o.hot.push(n.k); return rotR(n); } } else { n.r = go(n.r); if (!dup && n.r.pri > n.pri) { o.log.push(`${n.r.k} has priority ${n.r.pri.toFixed(2)}, more than its parent ${n.k} (${n.pri.toFixed(2)}): rotate left at ${n.k}.`); o.hot.push(n.k); return rotL(n); } } return n; }; this.root = go(this.root); if (dup) o.log.push(`${k} is already there; nothing to do.`); else { this.size++; o.changed = true; o.hot.push(k); o.log.unshift(`${k} gets random priority ${this.p(k).toFixed(2)} and is added as a leaf.`); } return o; }
  remove(k: number) { const o = op(); let hit = false; const go = (n: N | null): N | null => { if (!n) return null; if (k < n.k) n.l = go(n.l); else if (k > n.k) n.r = go(n.r); else { hit = true; if (!n.l) return n.r; if (!n.r) return n.l; if (n.l.pri > n.r.pri) { o.log.push(`Rotate ${k} down (right) past its higher-priority child ${n.l.k}.`); o.hot.push(k); const t = rotR(n); t.r = go(t.r); return t; } o.log.push(`Rotate ${k} down (left) past its higher-priority child ${n.r.k}.`); o.hot.push(k); const t = rotL(n); t.l = go(t.l); return t; } return n; }; this.root = go(this.root); if (!hit) o.log.push(`${k} is not in the tree.`); else { this.size--; o.changed = true; o.log.unshift(`${k} removed.`); } return o; }
  check() { const bad = super.check(); const go = (n: N | null) => { if (!n) return; for (const c of [n.l, n.r]) if (c && c.pri > n.pri && bad.length < 3) bad.push(`priority of ${c.k} is above its parent ${n.k}`); go(n.l); go(n.r); }; go(this.root); return bad; }
}

// splay tree
class Splay extends Bin {
  constructor() { super('splay'); }
  tag() { return undefined; }
  private splay(path: N[], o: Op) {
    while (path.length > 1) {
      const x = path.pop()!, p = path.pop()!, g = path.length ? path.pop()! : null; let t: N;
      if (!g) { o.log.push(`zig: rotate ${x.k} above its parent ${p.k}.`); t = p.l === x ? rotR(p) : rotL(p); }
      else if ((g.l === p) === (p.l === x)) { o.log.push(`zig-zig: ${x.k}, its parent ${p.k} and grandparent ${g.k} lie on one side; rotate the grandparent first, then the parent.`); if (p.l === x) { t = rotR(rotR(g)); } else t = rotL(rotL(g)); }
      else { o.log.push(`zig-zag: ${x.k} is on the opposite side to its parent ${p.k}; rotate the parent, then the grandparent.`); if (g.l === p) { g.l = rotL(p); t = rotR(g); } else { g.r = rotR(p); t = rotL(g); } }
      o.hot.push(x.k);
      const gg = path.length ? path[path.length - 1] : null;
      if (gg) { if (gg.l === (g || p)) gg.l = t; else gg.r = t; } else this.root = t;
      path.push(t);
    }
    if (path.length) this.root = path[0];
  }
  private down(k: number): { path: N[]; hit: boolean } { const path: N[] = []; let c = this.root; while (c) { path.push(c); if (k === c.k) return { path, hit: true }; const nx = k < c.k ? c.l : c.r; if (!nx) break; c = nx; } return { path, hit: false }; }
  insert(k: number) {
    const o = op(); if (!this.root) { this.root = new N(k); this.size = 1; o.changed = true; o.hot.push(k); o.log.push(`${k} becomes the root.`); return o; }
    const { path, hit } = this.down(k);
    if (hit) { o.log.push(`${k} is already there; it is splayed to the root.`); this.splay(path, o); return o; }
    const last = path[path.length - 1], m = new N(k); if (k < last.k) last.l = m; else last.r = m; path.push(m); this.size++; o.changed = true; o.log.push(`${k} added as a leaf, then splayed to the root.`); this.splay(path, o); return o;
  }
  search(k: number) { const o = op(); if (!this.root) return { found: false, cmp: 0, log: ['The tree is empty.'], hot: [] }; const { path, hit } = this.down(k), cmp = path.length, hot = path.map((n) => n.k); o.log.push(hit ? `Found ${k} after ${cmp} comparison${cmp > 1 ? 's' : ''}; splaying it to the root.` : `${k} is not in the tree; the last node touched (${path[path.length - 1].k}) is splayed to the root.`); this.splay(path, o); return { found: hit, cmp, log: o.log, hot }; }
  remove(k: number) {
    const o = op(); if (!this.root) { o.log.push('The tree is empty.'); return o; }
    const { path, hit } = this.down(k); this.splay(path, o); if (!hit) { o.log.unshift(`${k} is not in the tree; the last node touched was splayed to the root.`); return o; }
    const L = this.root!.l, R = this.root!.r; o.log.unshift(`${k} splayed to the root, then removed.`); this.size--; o.changed = true;
    if (!L) this.root = R; else { const p: N[] = []; let c: N = L; p.push(c); while (c.r) { c = c.r; p.push(c); } const keep = this.root; this.root = L; o.log.push(`The largest key ${c.k} of the left part is splayed up and the right part hangs below it.`); this.splay(p, o); this.root!.r = R; void keep; }
    return o;
  }
}

// ---------- red-black (CLRS) ----------
class RN { k: number; l: RN; r: RN; p: RN; red = true; constructor(k: number, nil?: RN) { this.k = k; this.l = this.r = this.p = nil as RN; } }
class Rb implements Tree {
  kind: Kind = 'rb'; size = 0; nil: RN; root: RN; hotSet = new Set<number>();
  fixDelete: boolean;
  constructor(fixDelete = true) { this.fixDelete = fixDelete; this.nil = new RN(-1); this.nil.red = false; this.nil.l = this.nil.r = this.nil.p = this.nil; this.root = this.nil; }
  private rl(x: RN, o: Op) { const y = x.r; o.hot.push(x.k); x.r = y.l; if (y.l !== this.nil) y.l.p = x; y.p = x.p; if (x.p === this.nil) this.root = y; else if (x === x.p.l) x.p.l = y; else x.p.r = y; y.l = x; x.p = y; }
  private rr(x: RN, o: Op) { const y = x.l; o.hot.push(x.k); x.l = y.r; if (y.r !== this.nil) y.r.p = x; y.p = x.p; if (x.p === this.nil) this.root = y; else if (x === x.p.r) x.p.r = y; else x.p.l = y; y.r = x; x.p = y; }
  insert(k: number) {
    const o = op(); let y = this.nil, x = this.root; while (x !== this.nil) { y = x; if (k === x.k) { o.log.push(`${k} is already there; nothing to do.`); return o; } x = k < x.k ? x.l : x.r; }
    const z = new RN(k, this.nil); z.p = y; if (y === this.nil) this.root = z; else if (k < y.k) y.l = z; else y.r = z; z.red = true; this.size++; o.changed = true; o.hot.push(k); o.log.push(`${k} added as a red leaf.`);
    return this.insFix(z, o);
  }
  private insFix(z0: RN, o: Op): Op {
    let z = z0;
    while (z.p.red) {
      const left = z.p === z.p.p.l, u = left ? z.p.p.r : z.p.p.l;
      if (u.red) { o.log.push(`Red parent ${z.p.k} and red uncle ${u.k}: recolour them black and the grandparent ${z.p.p.k} red.`); z.p.red = false; u.red = false; z.p.p.red = true; z = z.p.p; continue; }
      if (left) { if (z === z.p.r) { o.log.push(`Red parent ${z.p.k}, black uncle, ${z.k} is an inner child (a bent line): rotate left at ${z.p.k} to straighten it.`); z = z.p; this.rl(z, o); } o.log.push(`Red parent, black uncle, straight line: recolour and rotate right at ${z.p.p.k}.`); z.p.red = false; z.p.p.red = true; this.rr(z.p.p, o); }
      else { if (z === z.p.l) { o.log.push(`Red parent ${z.p.k}, black uncle, ${z.k} is an inner child (a bent line): rotate right at ${z.p.k} to straighten it.`); z = z.p; this.rr(z, o); } o.log.push(`Red parent, black uncle, straight line: recolour and rotate left at ${z.p.p.k}.`); z.p.red = false; z.p.p.red = true; this.rl(z.p.p, o); }
    }
    this.root.red = false; return o;
  }
  private tp(u: RN, v: RN) { if (u.p === this.nil) this.root = v; else if (u === u.p.l) u.p.l = v; else u.p.r = v; v.p = u.p; }
  private min(x: RN) { while (x.l !== this.nil) x = x.l; return x; }
  remove(k: number) {
    const o = op(); let z = this.root; while (z !== this.nil && z.k !== k) z = k < z.k ? z.l : z.r; if (z === this.nil) { o.log.push(`${k} is not in the tree.`); return o; }
    let y = z, yRed = y.red, x: RN; this.size--; o.changed = true; o.log.push(`${k} removed.`);
    if (z.l === this.nil) { x = z.r; this.tp(z, z.r); } else if (z.r === this.nil) { x = z.l; this.tp(z, z.l); }
    else { y = this.min(z.r); yRed = y.red; o.log.push(`${k} has two children: its successor ${y.k} takes its place and colour.`); x = y.r; if (y.p === z) x.p = y; else { this.tp(y, y.r); y.r = z.r; y.r.p = y; } this.tp(z, y); y.l = z.l; y.l.p = y; y.red = z.red; }
    if (!yRed) { if (this.fixDelete) this.delFix(x, o); else o.log.push('A black node left the tree and the fix-up is switched OFF, so paths through here now have one black node fewer. The checker will flag it.'); }
    this.nil.p = this.nil; return o;
  }
  private delFix(x0: RN, o: Op) {
    let x = x0;
    while (x !== this.root && !x.red) {
      const left = x === x.p.l; let w = left ? x.p.r : x.p.l;
      if (w.red) { o.log.push(`Sibling ${w.k} is red: recolour and rotate ${left ? 'left' : 'right'} at ${x.p.k} so the sibling becomes black.`); w.red = false; x.p.red = true; if (left) this.rl(x.p, o); else this.rr(x.p, o); w = left ? x.p.r : x.p.l; }
      const near = left ? w.l : w.r, far = left ? w.r : w.l;
      if (!w.l.red && !w.r.red) { o.log.push(`Sibling ${w.k} and both its children are black: recolour the sibling red and move the problem up.`); w.red = true; x = x.p; continue; }
      if (!far.red) { o.log.push(`Sibling ${w.k} is black with a red near child: rotate ${left ? 'right' : 'left'} at ${w.k} to bring it to the far side.`); near.red = false; w.red = true; if (left) this.rr(w, o); else this.rl(w, o); w = left ? x.p.r : x.p.l; }
      o.log.push(`Sibling black with a red far child: recolour and rotate ${left ? 'left' : 'right'} at ${x.p.k}; the missing black node is restored.`);
      w.red = x.p.red; x.p.red = false; (left ? w.r : w.l).red = false; if (left) this.rl(x.p, o); else this.rr(x.p, o); x = this.root;
    }
    x.red = false;
  }
  search(k: number) { let c = this.root, cmp = 0; const hot: number[] = []; while (c !== this.nil) { cmp++; hot.push(c.k); if (k === c.k) return { found: true, cmp, log: [`Found ${k} after ${cmp} comparison${cmp > 1 ? 's' : ''}.`], hot }; c = k < c.k ? c.l : c.r; } return { found: false, cmp, log: [`${k} is not in the tree (${cmp} comparison${cmp === 1 ? '' : 's'}).`], hot }; }
  view(): View | null { const go = (n: RN): View | null => (n === this.nil ? null : { keys: [n.k], kids: [go(n.l), go(n.r)], red: n.red, hot: this.hotSet.has(n.k) }); return go(this.root); }
  private each(f: (n: RN, d: number) => void) { const st: [RN, number][] = this.root !== this.nil ? [[this.root, 1]] : []; while (st.length) { const [n, d] = st.pop()!; f(n, d); if (n.l !== this.nil) st.push([n.l, d + 1]); if (n.r !== this.nil) st.push([n.r, d + 1]); } }
  levels() { let m = 0; this.each((_, d) => { if (d > m) m = d; }); return m; }
  avgHit() { let s = 0; this.each((_, d) => { s += d; }); return this.size ? s / this.size : 0; }
  keys() { const o: number[] = [], st: RN[] = []; let c = this.root; while (c !== this.nil || st.length) { while (c !== this.nil) { st.push(c); c = c.l; } c = st.pop()!; o.push(c.k); c = c.r; } return o; }
  /** Red-black rules: root black; no red node has a red child; every path to a missing child has the same number of black nodes. */
  check(): string[] {
    const bad: string[] = []; const ks = this.keys(); for (let i = 1; i < ks.length; i++) if (ks[i] <= ks[i - 1]) { bad.push('keys out of order'); break; }
    if (this.root !== this.nil && this.root.red) bad.push('the root is red');
    const go = (n: RN): number => { if (n === this.nil) return 1; if (n.red && (n.l.red || n.r.red)) bad.push(`red node ${n.k} has a red child`); const a = go(n.l), b = go(n.r); if (a !== b) { bad.push(`black height differs below ${n.k}: ${a} on the left, ${b} on the right`); return Math.max(a, b); } return a + (n.red ? 0 : 1); };
    go(this.root); return bad.slice(0, 4);
  }
  blackHeight(): number { let n = this.root, b = 0; while (n !== this.nil) { if (!n.red) b++; n = n.l; } return b; }
}

// ---------- B-tree (order m: at most m children) ----------
class BN { keys: number[] = []; kids: BN[] = []; }
class Bt implements Tree {
  kind: Kind = 'btree'; size = 0; root = new BN(); hotSet = new Set<number>();
  m: number;
  constructor(m = 4) { this.m = m; }
  get maxKeys() { return this.m - 1; } get minKeys() { return Math.ceil(this.m / 2) - 1; }
  private leaf(n: BN) { return n.kids.length === 0; }
  insert(k: number) {
    const o = op(); if (this.has(k)) { o.log.push(`${k} is already there; nothing to do.`); return o; }
    const up = this.ins(this.root, k, o); if (up) { const r = new BN(); r.keys = [up.key]; r.kids = [this.root, up.right]; this.root = r; o.log.push(`The root split: the median ${up.key} moves up into a new root, so the tree grows one level taller.`); }
    this.size++; o.changed = true; o.hot.push(k); return o;
  }
  private has(k: number) { let n = this.root; for (;;) { const i = n.keys.findIndex((x) => x >= k); if (i >= 0 && n.keys[i] === k) return true; if (this.leaf(n)) return false; n = n.kids[i < 0 ? n.keys.length : i]; } }
  private ins(n: BN, k: number, o: Op): { key: number; right: BN } | null {
    let i = 0; while (i < n.keys.length && n.keys[i] < k) i++;
    if (this.leaf(n)) n.keys.splice(i, 0, k);
    else { const up = this.ins(n.kids[i], k, o); if (up) { n.keys.splice(i, 0, up.key); n.kids.splice(i + 1, 0, up.right); } }
    if (n.keys.length > this.maxKeys) { const mid = Math.floor(n.keys.length / 2), right = new BN(), key = n.keys[mid]; right.keys = n.keys.slice(mid + 1); right.kids = n.kids.slice(mid + 1); const before = n.keys.slice(); n.keys = n.keys.slice(0, mid); n.kids = n.kids.slice(0, mid + 1); o.log.push(`Node [${before.join(' ')}] has more than ${this.maxKeys} keys: split at the median ${key}; it moves up to the parent.`); o.hot.push(key); return { key, right }; }
    return null;
  }
  remove(k: number) {
    const o = op(); if (!this.has(k)) { o.log.push(`${k} is not in the tree.`); return o; }
    this.del(this.root, k, o); if (this.root.keys.length === 0 && this.root.kids.length) { this.root = this.root.kids[0]; o.log.push('The old root is empty; its only child becomes the root (the tree is one level shorter).'); }
    this.size--; o.changed = true; o.log.unshift(`${k} removed.`); return o;
  }
  private del(n: BN, k: number, o: Op) {
    let i = 0; while (i < n.keys.length && n.keys[i] < k) i++;
    if (i < n.keys.length && n.keys[i] === k) {
      if (this.leaf(n)) { n.keys.splice(i, 1); return; }
      let p = n.kids[i]; while (!this.leaf(p)) p = p.kids[p.kids.length - 1]; const pk = p.keys[p.keys.length - 1]; o.log.push(`${k} sits in an inner node: it is replaced by its predecessor ${pk}, which is then removed from a leaf.`); n.keys[i] = pk; this.del(n.kids[i], pk, o); this.fix(n, i, o); return;
    }
    this.del(n.kids[i], k, o); this.fix(n, i, o);
  }
  private fix(n: BN, i: number, o: Op) {
    const c = n.kids[i]; if (c.keys.length >= this.minKeys) return;
    const L = i > 0 ? n.kids[i - 1] : null, R = i < n.kids.length - 1 ? n.kids[i + 1] : null;
    if (L && L.keys.length > this.minKeys) { o.log.push(`A node has too few keys: borrow through the parent from its left sibling.`); c.keys.unshift(n.keys[i - 1]); n.keys[i - 1] = L.keys.pop()!; if (L.kids.length) c.kids.unshift(L.kids.pop()!); return; }
    if (R && R.keys.length > this.minKeys) { o.log.push(`A node has too few keys: borrow through the parent from its right sibling.`); c.keys.push(n.keys[i]); n.keys[i] = R.keys.shift()!; if (R.kids.length) c.kids.push(R.kids.shift()!); return; }
    const j = L ? i - 1 : i, a = n.kids[j], b = n.kids[j + 1]; o.log.push(`A node has too few keys and its sibling cannot spare a key: merge the two with the parent's key ${n.keys[j]}.`); a.keys.push(n.keys[j], ...b.keys); a.kids.push(...b.kids); n.keys.splice(j, 1); n.kids.splice(j + 1, 1);
  }
  search(k: number) { let n = this.root, cmp = 0, nodes = 0; const hot: number[] = []; for (;;) { nodes++; let i = 0; while (i < n.keys.length && n.keys[i] < k) { i++; cmp++; } if (i < n.keys.length) cmp++; if (i < n.keys.length && n.keys[i] === k) { hot.push(k); return { found: true, cmp, log: [`Found ${k}: read ${nodes} node${nodes > 1 ? 's' : ''} (${cmp} key comparisons).`], hot }; } if (this.leaf(n)) return { found: false, cmp, log: [`${k} is not in the tree (read ${nodes} node${nodes > 1 ? 's' : ''}).`], hot }; n = n.kids[i]; } }
  view(): View | null { if (!this.size) return null; const go = (n: BN): View => ({ keys: n.keys.slice(), kids: n.kids.map(go), leaf: !n.kids.length }); return go(this.root); }
  levels() { if (!this.size) return 0; let d = 1, n = this.root; while (n.kids.length) { n = n.kids[0]; d++; } return d; }
  avgHit() { if (!this.size) return 0; let s = 0; const go = (n: BN, d: number) => { s += d * n.keys.length; n.kids.forEach((c) => go(c, d + 1)); }; go(this.root, 1); return s / this.size; }
  keys() { const o: number[] = []; const go = (n: BN) => { n.keys.forEach((k, i) => { if (n.kids.length) go(n.kids[i]); o.push(k); }); if (n.kids.length) go(n.kids[n.kids.length - 1]); }; go(this.root); return o; }
  check(): string[] {
    const bad: string[] = [], ks = this.keys(); for (let i = 1; i < ks.length; i++) if (ks[i] <= ks[i - 1]) { bad.push('keys out of order'); break; }
    const depths = new Set<number>(); const go = (n: BN, d: number, root: boolean) => { if (n.keys.length > this.maxKeys) bad.push(`a node has ${n.keys.length} keys (max ${this.maxKeys})`); if (!root && n.keys.length < this.minKeys) bad.push(`a node has only ${n.keys.length} keys (min ${this.minKeys})`); if (n.kids.length && n.kids.length !== n.keys.length + 1) bad.push('children count is not keys + 1'); if (!n.kids.length) depths.add(d); n.kids.forEach((c) => go(c, d + 1, false)); };
    if (this.size) go(this.root, 1, true); if (depths.size > 1) bad.push('leaves are at different depths'); return bad.slice(0, 4);
  }
}

export function makeTree(kind: Kind, o: { m?: number; seed?: number; fixDelete?: boolean } = {}): Tree {
  switch (kind) { case 'bst': return new Bst(); case 'avl': return new Avl(); case 'rb': return new Rb(o.fixDelete !== false); case 'treap': return new Treap(o.seed ?? 1); case 'splay': return new Splay(); default: return new Bt(o.m ?? 4); }
}
export function blackHeight(t: Tree): number { return t instanceof Rb ? t.blackHeight() : 0; }
export function setHot(t: Tree, keys: number[]) { const s = (t as any).hotSet as Set<number> | undefined; if (s) { s.clear(); keys.forEach((k) => s.add(k)); } }

// ---------- operation history ----------
export type Step = { op: 'i' | 'd' | 'f'; k: number };
export function replay(kind: Kind, steps: Step[], o: { m?: number; seed?: number; fixDelete?: boolean } = {}): Tree { const t = makeTree(kind, o); for (const s of steps) { if (s.op === 'i') t.insert(s.k); else if (s.op === 'd') t.remove(s.k); else t.search(s.k); } return t; }

// ---------- layout ----------
export type Placed = { v: View; x: number; y: number; d: number; w: number; idx: number };
/** Tidy layout: leaves take consecutive slots (a B-tree leaf takes one slot per key), parents sit over their children; binary nodes with one child sit over that child's side. */
export function layout(root: View | null): { nodes: Placed[]; edges: [Placed, Placed][]; width: number; depth: number } {
  const nodes: Placed[] = [], edges: [Placed, Placed][] = []; if (!root) return { nodes, edges, width: 0, depth: 0 };
  let slot = 0, depth = 0; const binary = root.keys.length === 1 && root.kids.length === 2 && root.leaf === undefined;
  const go = (v: View, d: number): Placed => {
    depth = Math.max(depth, d + 1); const kids = v.kids.filter((c): c is View => !!c); let x: number; const w = binary ? 1 : v.keys.length;
    if (binary) {
      const l = v.kids[0] ? go(v.kids[0], d + 1) : null; x = slot++; const r = v.kids[1] ? go(v.kids[1], d + 1) : null;
      const me: Placed = { v, x, y: d, d, w, idx: nodes.length }; nodes.push(me); if (l) edges.push([me, l]); if (r) edges.push([me, r]); return me;
    }
    if (!kids.length) { x = slot + (w - 1) / 2; slot += w + 0.5; } else { const ps = kids.map((c) => go(c, d + 1)); x = (ps[0].x + ps[ps.length - 1].x) / 2; const me: Placed = { v, x, y: d, d, w, idx: nodes.length }; nodes.push(me); ps.forEach((p) => edges.push([me, p])); return me; }
    const me: Placed = { v, x, y: d, d, w, idx: nodes.length }; nodes.push(me); return me;
  };
  go(root, 0); return { nodes, edges, width: Math.max(1, slot), depth };
}

// ---------- studies ----------
export function minLevels(n: number) { return n <= 0 ? 0 : Math.ceil(Math.log2(n + 1)); }
/** Most levels an AVL tree with n nodes can have (exact, from the smallest AVL tree of each height: F(L+2) - 1 nodes). */
export function avlMaxLevels(n: number) { let a = 1, b = 2, L = 1; /* min nodes for 1, 2 levels */ if (n < 1) return 0; while (true) { const next = a + b + 1; if (L === 1 && b <= n) { L = 2; } if (next <= n) { const t = next; a = b; b = t; L++; } else break; } return L; }
export function avlBoundFormula(n: number) { return 1.4405 * Math.log2(n + 2) - 0.3277 + 1; }
export type HeightRow = { n: number; bstRandom: number; bstSorted: number; avl: number; rb: number; treap: number; splay: number; btree: number };
export function heightStudy(ns: number[], seed = 1): HeightRow[] {
  return ns.map((n) => {
    const r = mulberry32(seed + n), keys = Array.from({ length: n }, (_, i) => i + 1), rnd = keys.slice(); for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [rnd[i], rnd[j]] = [rnd[j], rnd[i]]; }
    const lv = (kind: Kind, ks: number[], o: { m?: number } = {}) => { const t = makeTree(kind, { seed, ...o }); ks.forEach((k) => t.insert(k)); return t.levels(); };
    return { n, bstRandom: lv('bst', rnd), bstSorted: lv('bst', keys), avl: lv('avl', keys), rb: lv('rb', keys), treap: lv('treap', keys), splay: lv('splay', keys), btree: lv('btree', keys, { m: 5 }) };
  });
}
/** Average comparisons of a successful search over random insertion orders (mean over trials). */
export function avgCostStudy(kind: Kind, n: number, trials = 5, seed = 1) { let s = 0; for (let t = 0; t < trials; t++) { const r = mulberry32(seed + t * 31 + n), ks = Array.from({ length: n }, (_, i) => i + 1); for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [ks[i], ks[j]] = [ks[j], ks[i]]; } const tr = makeTree(kind, { seed }); ks.forEach((k) => tr.insert(k)); s += tr.avgHit(); } return s / trials; }
