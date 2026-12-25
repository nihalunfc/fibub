// Molecule sketcher: the pure part. A 2D structure (atoms with x, y; single, double and triple bonds; wedge and hash
// bonds; charges; isotopes; R-group labels) with its molecular formula and masses, ring finding, simple aromaticity,
// SMILES in (with kekulisation and @ / @@ turned into wedges) and out (canonical-ish: Morgan ranks, tetrahedral
// centres from wedges), MOL V2000 in and out, ring templates and a clean-up that lays bonds out at standard angles.
// Coordinates are in bond lengths (1 = one bond), y grows downwards like a screen. No DOM.
import { hill, molarMass, monoMass, type Formula } from './chem.ts';

export type Atom = { el: string; x: number; y: number; charge: number; iso?: number; label?: string };
/** stereo: 0 plain, 1 wedge (narrow end at `a`, pointing towards the viewer), 6 hash (away from the viewer). */
export type Bond = { a: number; b: number; order: 1 | 2 | 3; stereo: 0 | 1 | 6 };
export type Mol = { atoms: Atom[]; bonds: Bond[] };

export class SketchError extends Error {}

export const emptyMol = (): Mol => ({ atoms: [], bonds: [] });
export const cloneMol = (m: Mol): Mol => ({ atoms: m.atoms.map((a) => ({ ...a })), bonds: m.bonds.map((b) => ({ ...b })) });

/** Neighbour atoms and bond indices of every atom, sorted by neighbour index. */
export function neighbours(m: Mol): { nb: number[][]; bi: number[][] } {
  const nb: number[][] = m.atoms.map(() => []), bi: number[][] = m.atoms.map(() => []);
  const list: [number, number, number][][] = m.atoms.map(() => []);
  m.bonds.forEach((b, i) => { list[b.a].push([b.b, i, 0]); list[b.b].push([b.a, i, 0]); });
  list.forEach((l, k) => { l.sort((p, q) => p[0] - q[0]); l.forEach(([n, i]) => { nb[k].push(n); bi[k].push(i); }); });
  return { nb, bi };
}

// ---------------------------------------------------------------- valence and hydrogens

const BASE: Record<string, number[]> = {
  H: [1], B: [3], C: [4], N: [3, 5], O: [2], F: [1], Si: [4], P: [3, 5], S: [2, 4, 6], Cl: [1, 3, 5, 7], Br: [1, 3, 5], I: [1, 3, 5, 7],
  Se: [2, 4, 6], As: [3, 5], Te: [2, 4, 6], Li: [1], Na: [1], K: [1], Mg: [2], Ca: [2], Zn: [2], Al: [3], Sn: [4], Ge: [4],
};
const METALS = new Set(['Li', 'Na', 'K', 'Mg', 'Ca', 'Zn', 'Al']);
export const ELEMENT_LIST = Object.keys(BASE);
/** Allowed total bond orders for an atom of this element and charge (N+ makes 4, O- makes 1, B- makes 4, C+ and C- make 3). */
export function valences(el: string, charge: number): number[] {
  const b = BASE[el]; if (!b) return [];
  let v: number[];
  if (el === 'C' || el === 'Si' || el === 'Sn' || el === 'Ge') v = b.map((x) => x - Math.abs(charge));
  else if (el === 'B' || METALS.has(el)) v = b.map((x) => x - charge);
  else v = b.map((x) => x + charge);
  return v.filter((x) => x >= 0);
}
export const isRgroup = (a: Atom) => a.el === '*';

export type Env = { nb: number[][]; bi: number[][]; sum: number[]; h: number[]; over: boolean[] };
/** Bond-order sums, implicit hydrogens and over-valent atoms. Explicit H atoms are atoms; implicit ones are only counted. */
export function environment(m: Mol): Env {
  const { nb, bi } = neighbours(m);
  const sum = m.atoms.map((_, i) => bi[i].reduce((t, k) => t + m.bonds[k].order, 0));
  const h: number[] = [], over: boolean[] = [];
  m.atoms.forEach((a, i) => {
    if (isRgroup(a)) { h.push(0); over.push(false); return; }
    const vs = valences(a.el, a.charge);
    if (!vs.length) { h.push(0); over.push(false); return; }
    const v = vs.find((x) => x >= sum[i]);
    if (v === undefined) { h.push(0); over.push(true); } else { h.push(v - sum[i]); over.push(false); }
  });
  return { nb, bi, sum, h, over };
}

export type Info = { formula: Formula; text: string; mw: number; mono: number; heavy: number; atoms: number; charge: number; rGroups: number; problems: string[]; rings: number };
export function describe(m: Mol): Info {
  const env = environment(m), counts = new Map<string, number>();
  const add = (k: string, n: number) => { if (n) counts.set(k, (counts.get(k) ?? 0) + n); };
  let rg = 0, heavy = 0, atoms = 0, charge = 0;
  const problems: string[] = [];
  m.atoms.forEach((a, i) => {
    charge += a.charge;
    if (isRgroup(a)) { rg++; return; }
    add(a.iso ? `${a.iso}${a.el}` : a.el, 1); add('H', env.h[i]);
    atoms += 1 + env.h[i]; if (a.el !== 'H') heavy++;
    if (env.over[i]) problems.push(`Atom ${i + 1} (${a.el}) has more bonds than ${a.el}${a.charge ? ' with that charge' : ''} normally makes.`);
  });
  const formula: Formula = { counts, charge };
  let text = counts.size ? hill(formula) : '';
  if (rg) text += (text ? ' + ' : '') + `${rg} R group${rg > 1 ? 's' : ''}`;
  const mw = counts.size ? molarMass(formula) : 0, mono = counts.size ? monoMass(formula) : 0;
  const nRings = m.bonds.length - m.atoms.length + componentsOf(m).length;
  return { formula, text, mw, mono, heavy, atoms, charge, rGroups: rg, problems, rings: Math.max(0, nRings) };
}

export function componentsOf(m: Mol): number[][] {
  const { nb } = neighbours(m), seen = new Array(m.atoms.length).fill(false), out: number[][] = [];
  for (let s = 0; s < m.atoms.length; s++) {
    if (seen[s]) continue;
    const c = [s]; seen[s] = true;
    for (let q = 0; q < c.length; q++) for (const n of nb[c[q]]) if (!seen[n]) { seen[n] = true; c.push(n); }
    out.push(c.sort((a, b) => a - b));
  }
  return out;
}

// ---------------------------------------------------------------- rings and aromaticity

/** A smallest set of smallest rings, each as an ordered cycle of atom indices. */
export function rings(m: Mol): number[][] {
  const { nb, bi } = neighbours(m), n = m.atoms.length;
  const want = m.bonds.length - n + componentsOf(m).length;
  if (want <= 0) return [];
  const cands = new Map<string, { cyc: number[]; bonds: number[] }>();
  m.bonds.forEach((b, e) => {
    const prev = new Array(n).fill(-1), via = new Array(n).fill(-1), q = [b.a]; prev[b.a] = b.a;
    for (let h = 0; h < q.length && prev[b.b] < 0; h++) {
      const u = q[h];
      nb[u].forEach((w, j) => { if (bi[u][j] === e || prev[w] >= 0) return; prev[w] = u; via[w] = bi[u][j]; q.push(w); });
    }
    if (prev[b.b] < 0) return;
    const cyc: number[] = [], bonds: number[] = [e]; let c = b.b;
    while (c !== b.a) { cyc.push(c); bonds.push(via[c]); c = prev[c]; }
    cyc.push(b.a); cyc.reverse();
    cands.set([...cyc].sort((x, y) => x - y).join(','), { cyc, bonds });
  });
  const sorted = [...cands.values()].sort((p, q) => p.cyc.length - q.cyc.length);
  const basis: bigint[] = [], out: number[][] = [];
  for (const c of sorted) {
    let v = 0n; for (const e of c.bonds) v ^= 1n << BigInt(e);
    for (const bvec of basis) { const hi = bvec; if ((v ^ hi) < v) v ^= hi; }
    if (v === 0n) continue;
    basis.push(v); basis.sort((x, y) => (x > y ? -1 : 1)); out.push(c.cyc);
    if (out.length >= want) break;
  }
  return out;
}

export type Aro = { atoms: boolean[]; bonds: boolean[]; rings: number[][] };
/** Hückel-style aromatic rings (5 to 7 atoms, 4n+2 electrons, no sp3 atoms and no exocyclic double bonds). */
export function aromaticity(m: Mol, env = environment(m)): Aro {
  const rs = rings(m), n = m.atoms.length, atoms = new Array(n).fill(false), bonds = new Array(m.bonds.length).fill(false), out: number[][] = [];
  const key = (a: number, b: number) => (a < b ? `${a}-${b}` : `${b}-${a}`);
  const idx = new Map<string, number>(); m.bonds.forEach((b, i) => idx.set(key(b.a, b.b), i));
  const ringBond = new Array(m.bonds.length).fill(false);
  rs.forEach((c) => c.forEach((a, k) => { const e = idx.get(key(a, c[(k + 1) % c.length])); if (e !== undefined) ringBond[e] = true; }));
  const ELIG = new Set(['C', 'N', 'O', 'S', 'P', 'Se', 'B']);
  for (const c of rs) {
    if (c.length < 5 || c.length > 7) continue;
    let e = 0, ok = true;
    for (const a of c) {
      const at = m.atoms[a];
      if (!ELIG.has(at.el)) { ok = false; break; }
      const dbl = env.bi[a].filter((k) => m.bonds[k].order === 2), tri = env.bi[a].some((k) => m.bonds[k].order === 3);
      if (tri || dbl.length > 1) { ok = false; break; }
      if (dbl.length === 1) {
        const k = dbl[0];
        if (!ringBond[k]) { ok = false; break; }
        if (!(at.el === 'C' || at.el === 'N' || at.el === 'B')) { ok = false; break; }
        e += 1;
      } else {
        const tot = env.nb[a].length + env.h[a];
        if (at.el === 'C' && at.charge === -1 && tot === 3) e += 2;
        else if (at.el === 'C' && at.charge === 1 && tot === 3) e += 0;
        else if (at.el === 'B' && at.charge === 0 && tot === 3) e += 0;
        else if ((at.el === 'N' || at.el === 'P') && at.charge === 0 && tot === 3) e += 2;
        else if ((at.el === 'O' || at.el === 'S' || at.el === 'Se') && at.charge === 0 && tot === 2) e += 2;
        else { ok = false; break; }
      }
    }
    if (!ok || e % 4 !== 2) continue;
    out.push(c);
    c.forEach((a, k) => { atoms[a] = true; const j = idx.get(key(a, c[(k + 1) % c.length])); if (j !== undefined) bonds[j] = true; });
  }
  return { atoms, bonds, rings: out };
}

// ---------------------------------------------------------------- ranks (Morgan refinement with tie breaking)

export function ranks(m: Mol, aro: Aro = aromaticity(m), env = environment(m)): number[] {
  const n = m.atoms.length;
  const keys = m.atoms.map((a, i) => `${a.el}|${a.charge}|${a.iso ?? 0}|${env.nb[i].length}|${env.h[i]}|${aro.atoms[i] ? 1 : 0}|${a.label ?? ''}`);
  const renumber = (ks: string[]) => { const u = [...new Set(ks)].sort(); const mp = new Map(u.map((k, i) => [k, i])); return ks.map((k) => mp.get(k)!); };
  let cls = renumber(keys), count = new Set(cls).size;
  const refine = () => {
    for (;;) {
      const ks = cls.map((c, i) => `${String(c).padStart(6, '0')}:` + env.nb[i].map((w, j) => { const b = m.bonds[env.bi[i][j]]; return `${aro.bonds[env.bi[i][j]] ? 1.5 : b.order}/${String(cls[w]).padStart(6, '0')}`; }).sort().join(','));
      const next = renumber(ks), c2 = new Set(next).size;
      cls = next; if (c2 === count) break; count = c2;
    }
  };
  refine();
  while (count < n) {
    const seen = new Map<number, number[]>();
    cls.forEach((c, i) => seen.set(c, [...(seen.get(c) ?? []), i]));
    const tie = [...seen.entries()].filter(([, v]) => v.length > 1).sort((a, b) => a[0] - b[0])[0];
    const pick = tie[1][0];
    cls = cls.map((c, i) => c * 2 + (c === tie[0] && i !== pick ? 1 : 0));
    count = new Set(cls).size; refine();
  }
  return cls;
}

// ---------------------------------------------------------------- stereo from wedges

type Vec3 = [number, number, number];
/** Handedness of four substituents listed in order: > 0 means anticlockwise seen from the first one (SMILES @). */
function handed(v: Vec3[]): number {
  const [d, a, b, c] = v;
  const cr = (p: Vec3, q: Vec3): Vec3 => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
  const s = [cr(a, b), cr(b, c), cr(c, a)].reduce((t, x) => [t[0] + x[0], t[1] + x[1], t[2] + x[2]], [0, 0, 0]);
  return s[0] * d[0] + s[1] * d[1] + s[2] * d[2];
}
/** Order used for tags: the implicit hydrogen first (-1), then neighbours by atom index. */
export type Tag = { atom: number; order: number[]; sign: 1 | -1 };

const stereoElements = new Set(['C', 'Si', 'N', 'P', 'B']);
function vectors(m: Mol, i: number, order: number[], z: Map<number, number>): Vec3[] | null {
  const a = m.atoms[i], vs: Vec3[] = [];
  const known = order.filter((k) => k >= 0);
  for (const k of known) vs.push([m.atoms[k].x - a.x, -(m.atoms[k].y - a.y), z.get(k) ?? 0]);
  let h: Vec3 | null = null;
  if (known.length < order.length) { const s = vs.reduce((t, v) => [t[0] + v[0], t[1] + v[1], t[2] + v[2]], [0, 0, 0]); h = [-s[0], -s[1], -s[2]]; if (Math.hypot(...h) < 1e-6) return null; }
  const out: Vec3[] = []; let ki = 0;
  for (const k of order) out.push(k < 0 ? h! : vs[ki++]);
  return out;
}

/** Tetrahedral centres that carry a wedge or hash starting at them, with their handedness. */
export function chiralTags(m: Mol, env = environment(m), rk = ranks(m)): Tag[] {
  const tags: Tag[] = [];
  m.atoms.forEach((a, i) => {
    if (!stereoElements.has(a.el) || env.nb[i].length < 3 || env.nb[i].length > 4) return;
    const wedges = env.bi[i].filter((k) => m.bonds[k].a === i && m.bonds[k].stereo);
    if (!wedges.length) return;
    if (env.bi[i].some((k) => m.bonds[k].order !== 1)) return;
    const h = env.h[i], total = env.nb[i].length + h;
    if (total !== 4 || h > 1) return;
    const rs = env.nb[i].map((k) => rk[k]); if (new Set(rs).size !== rs.length) return;
    const order = h ? [-1, ...env.nb[i]] : [...env.nb[i]];
    const z = new Map<number, number>();
    for (const k of env.bi[i]) if (m.bonds[k].a === i && m.bonds[k].stereo) z.set(m.bonds[k].b, m.bonds[k].stereo === 1 ? 1 : -1);
    const v = vectors(m, i, order, z); if (!v) return;
    const s = handed(v); if (Math.abs(s) < 1e-6) return;
    tags.push({ atom: i, order, sign: s > 0 ? 1 : -1 });
  });
  return tags;
}
export const stripStereo = (m: Mol): Mol => ({ atoms: m.atoms.map((a) => ({ ...a })), bonds: m.bonds.map((b) => ({ ...b, stereo: 0 })) });

/** Put wedges and hashes on a laid-out molecule so that it has the given handedness at each centre. */
export function applyTags(m: Mol, tags: Tag[]): void {
  const ringBond = new Set<number>(), env = environment(m);
  const rs = rings(m); const idx = new Map<string, number>(); m.bonds.forEach((b, i) => idx.set(b.a < b.b ? `${b.a}-${b.b}` : `${b.b}-${b.a}`, i));
  rs.forEach((c) => c.forEach((a, k) => { const b = c[(k + 1) % c.length]; const e = idx.get(a < b ? `${a}-${b}` : `${b}-${a}`); if (e !== undefined) ringBond.add(e); }));
  for (const t of tags) {
    const i = t.atom;
    const cand = env.bi[i].map((k) => ({ k, n: m.bonds[k].a === i ? m.bonds[k].b : m.bonds[k].a }))
      .filter((c) => m.bonds[c.k].stereo === 0)
      .sort((p, q) => (Number(ringBond.has(p.k)) - Number(ringBond.has(q.k))) || (env.nb[p.n].length - env.nb[q.n].length) || (p.n - q.n));
    let done = false;
    for (const c of cand) {
      for (const zv of [1, -1]) {
        const v = vectors(m, i, t.order, new Map([[c.n, zv]])); if (!v) continue;
        const s = handed(v);
        if (Math.abs(s) > 1e-6 && (s > 0 ? 1 : -1) === t.sign) {
          const b = m.bonds[c.k]; if (b.a !== i) { b.b = b.a; b.a = i; }
          b.stereo = zv === 1 ? 1 : 6; done = true; break;
        }
      }
      if (done) break;
    }
  }
}

// ---------------------------------------------------------------- SMILES out

const ORGANIC = new Set(['B', 'C', 'N', 'O', 'P', 'S', 'F', 'Cl', 'Br', 'I']);
const PARSER_VAL: Record<string, number[]> = { B: [3], C: [4], N: [3, 5], O: [2], P: [3, 5], S: [2, 4, 6], F: [1], Cl: [1], Br: [1], I: [1] };
const AROMATIC_LOWER = new Set(['B', 'C', 'N', 'O', 'P', 'S', 'Se']);

function permParity(from: number[], to: number[]): 1 | -1 {
  const pos = new Map(to.map((v, i) => [v, i])), seq = from.map((v) => pos.get(v)!);
  let inv = 0; for (let i = 0; i < seq.length; i++) for (let j = i + 1; j < seq.length; j++) if (seq[i] > seq[j]) inv++;
  return inv % 2 ? -1 : 1;
}

/** SMILES for the drawn structure. Aromatic rings are written in lower case; wedges become @ / @@. */
export function toSmiles(m: Mol, opts: { aromatic?: boolean } = {}): string {
  if (!m.atoms.length) return '';
  const env = environment(m), aro = opts.aromatic === false ? { atoms: m.atoms.map(() => false), bonds: m.bonds.map(() => false), rings: [] } : aromaticity(m, env);
  const rk = ranks(m, aro, env), tags = new Map(chiralTags(m, env, rk).map((t) => [t.atom, t]));
  const comps = componentsOf(m), pieces: string[] = [];
  for (const comp of comps) pieces.push(writeComponent(m, comp, env, aro, rk, tags));
  return pieces.sort().join('.');
}

function writeComponent(m: Mol, comp: number[], env: Env, aro: Aro, rk: number[], tags: Map<number, Tag>): string {
  const deg1 = comp.filter((i) => env.nb[i].length === 1), pool = deg1.length ? deg1 : comp;
  const start = pool.reduce((b, i) => (rk[i] < rk[b] ? i : b), pool[0]);
  const visited = new Map<number, boolean>(), kids = new Map<number, { n: number; bi: number }[]>(), closeAt = new Map<number, { partner: number; bi: number }[]>(), openAt = new Map<number, { partner: number; bi: number }[]>(), done = new Set<number>();
  const order = (i: number) => env.nb[i].map((n, j) => ({ n, bi: env.bi[i][j] })).sort((p, q) => rk[p.n] - rk[q.n]);
  const dfs = (a: number, via: number) => {
    visited.set(a, true); kids.set(a, []);
    for (const { n, bi } of order(a)) {
      if (bi === via || done.has(bi)) continue;
      if (visited.get(n)) { done.add(bi); (openAt.get(n) ?? openAt.set(n, []).get(n)!).push({ partner: a, bi }); (closeAt.get(a) ?? closeAt.set(a, []).get(a)!).push({ partner: n, bi }); }
      else { done.add(bi); kids.get(a)!.push({ n, bi }); dfs(n, bi); }
    }
  };
  dfs(start, -1);
  const sub = new Map<number, number>();
  const count = (a: number): number => { let t = 1; for (const k of kids.get(a)!) t += count(k.n); sub.set(a, t); return t; };
  count(start);
  kids.forEach((l) => l.sort((p, q) => sub.get(p.n)! - sub.get(q.n)!));
  const digits = new Map<number, number>(); // bond index -> ring digit
  const free: number[] = [];
  let next = 1;
  const takeDigit = () => { free.sort((p, q) => p - q); return free.length ? free.shift()! : next++; };
  const dtxt = (d: number) => (d < 10 ? String(d) : `%${d}`);
  const bondSym = (bi: number) => {
    const b = m.bonds[bi];
    if (aro.bonds[bi]) return '';
    if (b.order === 2) return '='; if (b.order === 3) return '#';
    return aro.atoms[b.a] && aro.atoms[b.b] ? '-' : '';
  };
  const sumP = (i: number) => env.bi[i].reduce((t, k) => t + (aro.bonds[k] ? 1 : m.bonds[k].order), 0);
  const token = (i: number, chir: string): string => {
    const a = m.atoms[i], h = env.h[i], isAro = aro.atoms[i] && AROMATIC_LOWER.has(a.el);
    if (isRgroup(a)) return a.charge ? `[*${a.charge > 0 ? '+' : '-'}${Math.abs(a.charge) > 1 ? Math.abs(a.charge) : ''}]` : '*';
    let plain = ORGANIC.has(a.el) && a.charge === 0 && !a.iso && !chir && (!aro.atoms[i] || AROMATIC_LOWER.has(a.el));
    if (plain) {
      const vals = PARSER_VAL[a.el], s = sumP(i);
      if (s > vals[vals.length - 1]) plain = false;
      else {
        const dh = isAro ? Math.max(0, vals[0] - s - 1) : vals.find((x) => x >= s)! - s;
        if (dh !== h) plain = false;
      }
    }
    const sym = isAro ? a.el.toLowerCase() : a.el;
    if (plain) return sym;
    const chg = a.charge ? (a.charge > 0 ? '+' : '-') + (Math.abs(a.charge) > 1 ? String(Math.abs(a.charge)) : '') : '';
    return `[${a.iso ?? ''}${sym}${chir}${h ? 'H' + (h > 1 ? h : '') : ''}${chg}]`;
  };
  const emit = (a: number, prev: number, via: number): string => {
    const closes = (closeAt.get(a) ?? []).map((c) => ({ ...c, d: digits.get(c.bi)! })).sort((p, q) => p.d - q.d);
    const opens = (openAt.get(a) ?? []).slice().sort((p, q) => rk[p.partner] - rk[q.partner]);
    const ks = kids.get(a)!;
    let chir = '';
    const tg = tags.get(a);
    if (tg) {
      const ord: number[] = [];
      if (prev >= 0) ord.push(prev);
      if (env.h[a]) ord.push(-1);
      closes.forEach((c) => ord.push(c.partner)); opens.forEach((o) => ord.push(o.partner)); ks.forEach((k) => ord.push(k.n));
      chir = tg.sign * permParity(ord, tg.order) > 0 ? '@' : '@@';
    }
    let s = (via >= 0 ? bondSym(via) : '') + token(a, chir);
    for (const c of closes) { s += dtxt(c.d); free.push(c.d); }
    for (const o of opens) { const d = takeDigit(); digits.set(o.bi, d); s += bondSymClosure(o.bi) + dtxt(d); }
    ks.forEach((k, j) => { const sub = emit(k.n, a, k.bi); s += j < ks.length - 1 ? `(${sub})` : sub; });
    return s;
  };
  const bondSymClosure = (bi: number) => bondSym(bi);
  // Closure digits are fixed when the opening atom is written, which always comes before the closing atom.
  return emit(start, -1, -1);
}

// ---------------------------------------------------------------- SMILES in

type PAtom = { el: string; aromatic: boolean; charge: number; iso?: number; h: number | null; tag: '' | '@' | '@@'; label?: string };
const BRACKET = /^(\d+)?([A-Z][a-z]?|se|as|[bcnops]|\*)(@@|@)?(H\d*)?((?:\+\d+|-\d+|\++|-+))?(?::\d+)?$/;
const ORG2 = ['Cl', 'Br', 'B', 'C', 'N', 'O', 'P', 'S', 'F', 'I'];

export type Parsed = { mol: Mol; tags: Tag[]; warnings: string[] };
/** Read a SMILES string into a molecule (no coordinates yet: pass it through layout). */
export function parseSmiles(input: string): Parsed {
  const s0 = input.trim().split(/\s+/)[0] ?? '';
  if (!s0) throw new SketchError('Type or paste a SMILES string, such as c1ccccc1 for benzene.');
  const s = s0;
  const atoms: PAtom[] = [], bonds: { a: number; b: number; order: number; arom: boolean }[] = [], ord: number[][] = [];
  const stack: number[] = [], open = new Map<number, { atom: number; order?: number; slot: number }>();
  let prev = -1, pending: number | undefined, dot = false, i = 0;
  const err = (msg: string): never => { throw new SketchError(`${msg} (at position ${i + 1}).`); };
  const addBond = (a: number, b: number, order?: number, explicit = false) => {
    if (a === b) err('An atom cannot bond to itself');
    if (bonds.some((x) => (x.a === a && x.b === b) || (x.a === b && x.b === a))) err('Two bonds join the same pair of atoms');
    const arom = order === undefined && !explicit && atoms[a].aromatic && atoms[b].aromatic || order === 4;
    bonds.push({ a, b, order: arom ? 1 : order ?? 1, arom });
  };
  const place = (atom: PAtom) => {
    atoms.push(atom); ord.push([]);
    const k = atoms.length - 1;
    if (prev >= 0 && !dot) { addBond(prev, k, pending); ord[prev].push(k); ord[k].push(prev); }
    else if (pending !== undefined) err('A bond symbol has no atom before it');
    prev = k; pending = undefined; dot = false;
    if (atom.tag && atom.h) ord[k].push(-1);
  };
  const BOND: Record<string, number> = { '-': 1, '=': 2, '#': 3, ':': 4, '/': 1, '\\': 1 };
  while (i < s.length) {
    const c = s[i];
    if (c === '[') {
      const end = s.indexOf(']', i); if (end < 0) err('A "[" is never closed');
      const m = BRACKET.exec(s.slice(i + 1, end));
      if (!m) err(`"[${s.slice(i + 1, end)}]" is not a bracket atom this reader understands`);
      const aromatic = /^[a-z]/.test(m![2]);
      const el = m![2] === '*' ? '*' : aromatic ? m![2][0].toUpperCase() + m![2].slice(1) : m![2];
      if (el !== '*' && !BASE[el]) err(`"${el}" is not an element the sketcher can draw`);
      let charge = 0; const cs = m![5];
      if (cs) charge = /^[+-]\d+$/.test(cs) ? Number(cs) : (cs[0] === '+' ? 1 : -1) * cs.length;
      place({ el, aromatic, iso: m![1] ? Number(m![1]) : undefined, h: m![4] ? (m![4].length > 1 ? Number(m![4].slice(1)) : 1) : 0, charge, tag: (m![3] as '@' | '@@') ?? '', label: el === '*' ? 'R' : undefined });
      i = end + 1; continue;
    }
    if (c === '*') { place({ el: '*', aromatic: false, charge: 0, h: null, tag: '', label: 'R' }); i++; continue; }
    const org = ORG2.find((o) => s.startsWith(o, i));
    if (org) { place({ el: org, aromatic: false, charge: 0, h: null, tag: '' }); i += org.length; continue; }
    if ('bcnops'.includes(c)) { place({ el: c.toUpperCase(), aromatic: true, charge: 0, h: null, tag: '' }); i++; continue; }
    if (c in BOND) { if (pending !== undefined) err('Two bond symbols in a row'); pending = BOND[c]; i++; continue; }
    if (c === '(') { if (prev < 0) err('A branch "(" needs an atom before it'); stack.push(prev); i++; continue; }
    if (c === ')') { if (!stack.length) err('A ")" has no matching "("'); if (pending !== undefined) err('A bond symbol before ")" has no atom after it'); prev = stack.pop()!; i++; continue; }
    if (c === '.') { if (pending !== undefined) err('A bond symbol before "." has no atom after it'); dot = true; i++; continue; }
    if (/\d|%/.test(c)) {
      let n: number;
      if (c === '%') { const m = /^%(\d\d)/.exec(s.slice(i)); if (!m) err('A "%" ring number needs two digits, such as %10'); n = Number(m![1]); i += 3; } else { n = Number(c); i++; }
      if (prev < 0) err('A ring number needs an atom before it');
      const o = open.get(n);
      if (o) {
        addBond(o.atom, prev, pending ?? o.order, pending !== undefined || o.order !== undefined);
        const slot = ord[o.atom].indexOf(-1000 - n); ord[o.atom][slot] = prev; ord[prev].push(o.atom); open.delete(n);
      } else { open.set(n, { atom: prev, order: pending, slot: ord[prev].length }); ord[prev].push(-1000 - n); }
      pending = undefined; continue;
    }
    if (c === 'H') err('Write hydrogens inside brackets, such as [H] or [CH4]');
    err(`"${c}" is not allowed in SMILES here`);
  }
  if (pending !== undefined) err('The string ends with a bond symbol');
  if (stack.length) err('A "(" branch is never closed');
  if (open.size) throw new SketchError(`Ring number${open.size > 1 ? 's' : ''} ${[...open.keys()].join(', ')} ${open.size > 1 ? 'are' : 'is'} opened but never closed.`);
  const warnings: string[] = [];
  kekulise(atoms, bonds, warnings);
  const mol: Mol = { atoms: atoms.map((a) => ({ el: a.el, x: 0, y: 0, charge: a.charge, iso: a.iso, label: a.label })), bonds: bonds.map((b) => ({ a: b.a, b: b.b, order: (b.order >= 3 ? 3 : b.order === 2 ? 2 : 1) as 1 | 2 | 3, stereo: 0 as const })) };
  const tags: Tag[] = [];
  atoms.forEach((a, k) => {
    if (!a.tag) return;
    const order = ord[k];
    if (order.length < 3) { warnings.push(`Atom ${k + 1} has a chirality mark but fewer than three neighbours; it was ignored.`); return; }
    tags.push({ atom: k, order, sign: a.tag === '@' ? 1 : -1 });
  });
  return { mol, tags: tags.map((t) => normaliseTag(t, mol)), warnings };
}

/** Re-express a tag's neighbour order in the canonical one (hydrogen first, then neighbours by index). */
function normaliseTag(t: Tag, m: Mol): Tag {
  const { nb } = neighbours(m), canon = nb[t.atom].length < t.order.length ? [-1, ...nb[t.atom]] : [...nb[t.atom]];
  return { atom: t.atom, order: canon, sign: (t.sign * permParity(t.order, canon)) as 1 | -1 };
}

function kekulise(atoms: PAtom[], bonds: { a: number; b: number; order: number; arom: boolean }[], warnings: string[]) {
  const abonds = bonds.filter((b) => b.arom);
  if (!abonds.length) return;
  const needs = new Map<number, number>();
  const involved = new Set<number>(); abonds.forEach((b) => { involved.add(b.a); involved.add(b.b); });
  for (const k of involved) {
    const a = atoms[k]; const vs = valences(a.el, a.charge);
    let base = 0;
    for (const b of bonds) if (b.a === k || b.b === k) base += b.arom ? 1 : b.order;
    const h = a.h ?? 0;
    const v = vs.length ? vs.find((x) => x >= base + h) ?? vs[vs.length - 1] : base + h;
    // Unbracketed atoms: lowest valence that fits; carbon and nitrogen then take one double bond if they can.
    const lo = vs[0] ?? v;
    needs.set(k, Math.max(0, Math.min(1, lo - base - h)));
  }
  const adj = new Map<number, { b: number; o: number }[]>();
  abonds.forEach((b, j) => { (adj.get(b.a) ?? adj.set(b.a, []).get(b.a)!).push({ b: j, o: b.b }); (adj.get(b.b) ?? adj.set(b.b, []).get(b.b)!).push({ b: j, o: b.a }); });
  const need = [...needs.entries()].filter(([, v]) => v === 1).map(([k]) => k);
  const matched = new Map<number, number>(), dbl = new Set<number>();
  const solve = (): boolean => {
    let best = -1, bc = 99;
    for (const k of need) {
      if (matched.has(k)) continue;
      const c = (adj.get(k) ?? []).filter((e) => !matched.has(e.o) && needs.get(e.o) === 1).length;
      if (c < bc) { bc = c; best = k; }
    }
    if (best < 0) return true;
    if (bc === 0) return false;
    for (const e of adj.get(best)!) {
      if (matched.has(e.o) || needs.get(e.o) !== 1) continue;
      matched.set(best, e.o); matched.set(e.o, best); dbl.add(e.b);
      if (solve()) return true;
      matched.delete(best); matched.delete(e.o); dbl.delete(e.b);
    }
    return false;
  };
  if (!solve()) { warnings.push('The aromatic rings could not be turned into alternating double bonds; they are drawn with single bonds.'); }
  abonds.forEach((b, j) => { b.order = dbl.has(j) ? 2 : 1; });
}

// ---------------------------------------------------------------- MOL V2000

const f4 = (v: number) => v.toFixed(4).padStart(10);
export function toMol(m: Mol, name = 'fibub sketch'): string {
  const out: string[] = [name.slice(0, 80), '  fibub.com 2D', ''];
  out.push(`${String(m.atoms.length).padStart(3)}${String(m.bonds.length).padStart(3)}  0  0  0  0  0  0  0  0999 V2000`);
  const S = 1.5, chg: string[] = [], iso: string[] = [], rgp: string[] = [];
  m.atoms.forEach((a, i) => {
    const sym = isRgroup(a) ? 'R#' : a.el;
    const cc = ({ 3: 1, 2: 2, 1: 3, '-1': 5, '-2': 6, '-3': 7 } as Record<string, number>)[String(-a.charge)] ?? 0;
    out.push(`${f4(a.x * S)}${f4(-a.y * S)}${f4(0)} ${sym.padEnd(3)} 0${String(cc).padStart(3)}  0  0  0  0  0  0  0  0  0  0`);
    if (a.charge) chg.push(`${String(i + 1).padStart(4)}${String(a.charge).padStart(4)}`);
    if (a.iso) iso.push(`${String(i + 1).padStart(4)}${String(a.iso).padStart(4)}`);
    if (isRgroup(a)) { const mm = /^R(\d+)$/.exec(a.label ?? ''); if (mm) rgp.push(`${String(i + 1).padStart(4)}${mm[1].padStart(4)}`); }
  });
  for (const b of m.bonds) out.push(`${String(b.a + 1).padStart(3)}${String(b.b + 1).padStart(3)}${String(b.order).padStart(3)}${String(b.stereo).padStart(3)}`);
  const chunk = (tag: string, l: string[]) => { for (let i = 0; i < l.length; i += 8) { const p = l.slice(i, i + 8); out.push(`M  ${tag}${String(p.length).padStart(3)}${p.join('')}`); } };
  chunk('CHG', chg); chunk('ISO', iso); chunk('RGP', rgp);
  out.push('M  END');
  return out.join('\n') + '\n';
}

export function parseMol(text: string): Mol {
  const lines = text.replace(/\r/g, '').split('\n');
  const at = lines.findIndex((l) => /V2000/.test(l));
  if (lines.some((l) => /V3000/.test(l))) throw new SketchError('This is a V3000 MOL file. Save it as V2000 (the usual MOL format) and try again.');
  if (at < 0) throw new SketchError('That does not look like a MOL file (no counts line ending in V2000).');
  const na = Number(lines[at].slice(0, 3)), nb = Number(lines[at].slice(3, 6));
  if (!Number.isFinite(na) || !Number.isFinite(nb) || na < 0) throw new SketchError('The counts line of the MOL file is not readable.');
  const atoms: Atom[] = [], bonds: PBondIn[] = [];
  type PBondIn = { a: number; b: number; order: number; stereo: number };
  for (let k = 0; k < na; k++) {
    const l = lines[at + 1 + k]; if (!l) throw new SketchError('The MOL file ends before all its atoms.');
    const x = parseFloat(l.slice(0, 10)), y = parseFloat(l.slice(10, 20)); let sym = l.slice(31, 34).trim();
    if (!Number.isFinite(x) || !Number.isFinite(y)) throw new SketchError(`Atom ${k + 1} has no readable coordinates.`);
    const cc = parseInt(l.slice(36, 39)) || 0, charge = ({ 1: 3, 2: 2, 3: 1, 5: -1, 6: -2, 7: -3 } as Record<number, number>)[cc] ?? 0;
    const label = ['R#', 'R', 'A', 'Q', '*', 'X', 'L'].includes(sym) ? (sym === 'R#' ? 'R' : sym) : undefined;
    if (label) sym = '*';
    else if (!BASE[sym]) { if (sym === 'D' || sym === 'T') sym = 'H'; else throw new SketchError(`Atom ${k + 1} is ${sym}, an element the sketcher cannot draw.`); }
    atoms.push({ el: sym, x, y: -y, charge, label });
  }
  for (let k = 0; k < nb; k++) {
    const l = lines[at + 1 + na + k]; if (!l) throw new SketchError('The MOL file ends before all its bonds.');
    const a = Number(l.slice(0, 3)) - 1, b = Number(l.slice(3, 6)) - 1, t = Number(l.slice(6, 9)), st = Number(l.slice(9, 12)) || 0;
    if (!(a >= 0 && a < na && b >= 0 && b < na)) throw new SketchError(`Bond ${k + 1} refers to an atom that does not exist.`);
    bonds.push({ a, b, order: t, stereo: st });
  }
  for (let k = at + 1 + na + nb; k < lines.length; k++) {
    const l = lines[k];
    if (/^M {2}END/.test(l)) break;
    const tag = l.slice(3, 6), cnt = Number(l.slice(6, 9));
    if (tag === 'CHG' || tag === 'ISO' || tag === 'RGP') {
      for (let j = 0; j < cnt; j++) {
        const i = Number(l.slice(9 + j * 8, 13 + j * 8)) - 1, v = Number(l.slice(13 + j * 8, 17 + j * 8));
        if (!(i >= 0 && i < na)) continue;
        if (tag === 'CHG') atoms[i].charge = v; else if (tag === 'ISO') atoms[i].iso = v || undefined; else atoms[i].label = v ? `R${v}` : 'R';
      }
    }
  }
  const pb = bonds.map((b) => ({ a: b.a, b: b.b, order: b.order === 4 ? 1 : Math.min(3, Math.max(1, b.order)), arom: b.order === 4 }));
  const pa: PAtom[] = atoms.map((a) => ({ el: a.el, aromatic: false, charge: a.charge, h: 0, tag: '' }));
  const env0 = environment({ atoms, bonds: pb.map((b) => ({ a: b.a, b: b.b, order: 1 as const, stereo: 0 as const })) });
  // Aromatic MOL bonds (type 4): atoms keep the hydrogens they would have with one double bond each.
  pa.forEach((a, k) => { a.h = env0.nb[k].length === 0 ? 0 : 0; });
  const ar = new Set<number>(); pb.forEach((b) => { if (b.arom) { ar.add(b.a); ar.add(b.b); } });
  ar.forEach((k) => { pa[k].aromatic = true; });
  const warnings: string[] = [];
  kekulise(pa, pb, warnings);
  // Normalise the drawing scale to one bond = 1.
  const len = pb.map((b) => Math.hypot(atoms[b.a].x - atoms[b.b].x, atoms[b.a].y - atoms[b.b].y)).filter((v) => v > 1e-6).sort((p, q) => p - q);
  const scale = len.length ? len[Math.floor(len.length / 2)] : 1.5;
  atoms.forEach((a) => { a.x /= scale; a.y /= scale; });
  return { atoms, bonds: pb.map((b, k) => ({ a: b.a, b: b.b, order: b.order as 1 | 2 | 3, stereo: bonds[k].stereo === 1 ? 1 : bonds[k].stereo === 6 ? 6 : 0 })) };
}

/** First molecule of a MOL or SDF text. */
export const firstMolBlock = (t: string) => t.split('$$$$')[0];

// ---------------------------------------------------------------- layout and clean-up

const TAU = Math.PI * 2;
export const ringRadius = (n: number) => 1 / (2 * Math.sin(Math.PI / n));
export const apothem = (n: number) => 1 / (2 * Math.tan(Math.PI / n));
const wrap = (a: number) => { a %= TAU; return a < 0 ? a + TAU : a; };
const dist = (a: { x: number; y: number }, x: number, y: number) => Math.hypot(a.x - x, a.y - y);

/** Middle of the largest empty angle among the given directions (0 when there are none). */
function gapMiddle(angles: number[]): { mid: number; gap: number; start: number } {
  if (!angles.length) return { mid: 0, gap: TAU, start: 0 };
  const s = angles.map(wrap).sort((p, q) => p - q);
  let best = -1, start = 0;
  for (let i = 0; i < s.length; i++) { const g = (i + 1 < s.length ? s[i + 1] : s[0] + TAU) - s[i]; if (g > best + 1e-9) { best = g; start = s[i]; } }
  return { mid: start + best / 2, gap: best, start };
}

const isLinear = (m: Mol, env: Env, i: number) => env.bi[i].some((k) => m.bonds[k].order === 3) || env.bi[i].filter((k) => m.bonds[k].order === 2).length >= 2;

/** Direction (radians) for a new bond from atom i in a drawing that already has coordinates. */
export function freeDirection(m: Mol, i: number, env = environment(m)): number {
  const a = m.atoms[i], dirs = env.nb[i].map((n) => Math.atan2(m.atoms[n].y - a.y, m.atoms[n].x - a.x));
  const score = (t: number) => { const x = a.x + Math.cos(t), y = a.y + Math.sin(t); let d = 1.5; m.atoms.forEach((o, k) => { if (k !== i) d = Math.min(d, dist(o, x, y)); }); return d; };
  const pick = (c: number[]) => c.reduce((b, t) => (score(t) > score(b) + 1e-6 ? t : b), c[0]);
  if (!dirs.length) return -Math.PI / 6;
  if (dirs.length === 1) return isLinear(m, env, i) ? dirs[0] + Math.PI : pick([dirs[0] + (2 * Math.PI) / 3, dirs[0] - (2 * Math.PI) / 3]);
  const s = dirs.map(wrap).sort((p, q) => p - q), c: number[] = [];
  for (let k = 0; k < s.length; k++) { const g = (k + 1 < s.length ? s[k + 1] : s[0] + TAU) - s[k]; if (g > 0.5) c.push(s[k] + g / 2); }
  return pick(c.length ? c : [gapMiddle(dirs).mid]);
}

/** Lay out every atom: rings as regular polygons (fused ones sharing an edge), chains at 120 degrees in a zigzag. */
export function layout(m: Mol): Mol {
  const out = cloneMol(m), env = environment(m), n = m.atoms.length;
  const pos: ({ x: number; y: number } | null)[] = new Array(n).fill(null);
  const rs = rings(m), placedRing = rs.map(() => false);
  const ringsOf: number[][] = m.atoms.map(() => []); rs.forEach((c, r) => c.forEach((a) => ringsOf[a].push(r)));
  const anglesOf = (a: number) => env.nb[a].filter((k) => pos[k]).map((k) => Math.atan2(pos[k]!.y - pos[a]!.y, pos[k]!.x - pos[a]!.x));
  const queue: number[] = [];
  const setPos = (a: number, x: number, y: number) => { if (!pos[a]) { pos[a] = { x, y }; queue.push(a); } };
  const placeRing = (r: number) => {
    const cyc = rs[r], k = cyc.length;
    const have = cyc.map((a) => !!pos[a]);
    if (have.every(Boolean)) { placedRing[r] = true; return; }
    let j = -1;
    for (let t = 0; t < k; t++) if (have[t] && have[(t + 1) % k]) { j = t; break; }
    if (!have.some(Boolean)) {
      const R = ringRadius(k); cyc.forEach((a, t) => setPos(a, R * Math.cos(-Math.PI / 2 + (TAU * t) / k), R * Math.sin(-Math.PI / 2 + (TAU * t) / k)));
    } else if (j >= 0) {
      const u = pos[cyc[j]]!, v = pos[cyc[(j + 1) % k]]!, mx = (u.x + v.x) / 2, my = (u.y + v.y) / 2;
      const ex = v.x - u.x, ey = v.y - u.y, el = Math.hypot(ex, ey) || 1, px = -ey / el, py = ex / el, ap = apothem(k);
      const placed = pos.map((p, a) => (p && !cyc.includes(a) ? p : null)).filter(Boolean) as { x: number; y: number }[];
      const clear = (cx: number, cy: number) => placed.reduce((t, p) => Math.min(t, Math.hypot(p.x - cx, p.y - cy)), 99);
      const c1 = { x: mx + px * ap, y: my + py * ap }, c2 = { x: mx - px * ap, y: my - py * ap };
      const c = clear(c1.x, c1.y) >= clear(c2.x, c2.y) ? c1 : c2, R = ringRadius(k);
      const au = Math.atan2(u.y - c.y, u.x - c.x), av = Math.atan2(v.y - c.y, v.x - c.x);
      let step = av - au; while (step > Math.PI) step -= TAU; while (step < -Math.PI) step += TAU;
      step = step > 0 ? TAU / k : -TAU / k;
      for (let t = 2; t < k; t++) { const ang = au + step * t; setPos(cyc[(j + t) % k], c.x + R * Math.cos(ang), c.y + R * Math.sin(ang)); }
    } else {
      const t0 = have.indexOf(true), a0 = cyc[t0], dir = gapMiddle(anglesOf(a0)).mid, R = ringRadius(k), p0 = pos[a0]!;
      const cx = p0.x + R * Math.cos(dir), cy = p0.y + R * Math.sin(dir), a00 = dir + Math.PI;
      for (let t = 1; t < k; t++) { const ang = a00 + (TAU * t) / k; setPos(cyc[(t0 + t) % k], cx + R * Math.cos(ang), cy + R * Math.sin(ang)); }
    }
    placedRing[r] = true;
  };
  const placeRings = () => { let again = true; while (again) { again = false; rs.forEach((c, r) => { if (!placedRing[r] && c.some((a) => pos[a])) { placeRing(r); again = true; } }); } };
  const size = (a: number, from: number): number => { const seen = new Set([from, a]); const q = [a]; for (let h = 0; h < q.length; h++) for (const w of env.nb[q[h]]) if (!seen.has(w)) { seen.add(w); q.push(w); } return q.length; };
  const comps = componentsOf(m);
  const ringBond = new Set<number>(), bidx = new Map<string, number>();
  m.bonds.forEach((b, i) => bidx.set(b.a < b.b ? `${b.a}-${b.b}` : `${b.b}-${b.a}`, i));
  rs.forEach((c) => c.forEach((a, k) => { const b = c[(k + 1) % c.length], e = bidx.get(a < b ? `${a}-${b}` : `${b}-${a}`); if (e !== undefined) ringBond.add(e); }));
  const bonded = new Set(bidx.keys());
  /** Where branches collide, flip a branch to the other side of the bond that carries it. */
  const relieve = (comp: number[]) => {
    const score = () => { let t = 0; for (let i = 0; i < comp.length; i++) for (let j = i + 1; j < comp.length; j++) { const a = comp[i], b = comp[j]; if (bonded.has(a < b ? `${a}-${b}` : `${b}-${a}`)) continue; const d = Math.hypot(pos[a]!.x - pos[b]!.x, pos[a]!.y - pos[b]!.y); if (d < 1) t += (1 - d) * (1 - d); } return t; };
    if (score() < 1e-9) return;
    for (let pass = 0; pass < 4; pass++) {
      let better = false;
      m.bonds.forEach((bd, e) => {
        if (ringBond.has(e) || !pos[bd.a] || !comp.includes(bd.a)) return;
        const side = new Set<number>([bd.b]); const q = [bd.b];
        for (let h = 0; h < q.length; h++) for (const w of env.nb[q[h]]) if (w !== bd.a && !side.has(w)) { side.add(w); q.push(w); }
        let anchor = bd.a, move = side;
        if (side.size * 2 > comp.length) { anchor = bd.b; move = new Set(comp.filter((x) => !side.has(x))); }
        if (move.size < 1) return;
        const A = pos[anchor]!, B = pos[anchor === bd.a ? bd.b : bd.a]!, ux = B.x - A.x, uy = B.y - A.y, l2 = ux * ux + uy * uy || 1;
        const old = score(), saved = [...move].map((x) => ({ x: pos[x]!.x, y: pos[x]!.y }));
        [...move].forEach((x) => { const p = pos[x]!, t = ((p.x - A.x) * ux + (p.y - A.y) * uy) / l2, fx = A.x + t * ux, fy = A.y + t * uy; p.x = 2 * fx - p.x; p.y = 2 * fy - p.y; });
        if (score() < old - 1e-6) better = true; else [...move].forEach((x, i) => { pos[x]!.x = saved[i].x; pos[x]!.y = saved[i].y; });
      });
      if (!better) break;
    }
  };
  let ox = 0;
  for (const comp of comps) {
    queue.length = 0;
    const r0 = rs.findIndex((c, r) => !placedRing[r] && comp.includes(c[0]));
    if (r0 >= 0) { const big = rs.map((c, r) => ({ c, r })).filter((x) => !placedRing[x.r] && comp.includes(x.c[0])).sort((p, q) => q.c.length - p.c.length || p.r - q.r)[0]; placeRing(big.r); placeRings(); }
    else { const s = comp.find((a) => env.nb[a].length === 1) ?? comp[0]; setPos(s, 0, 0); }
    for (let h = 0; h < queue.length; h++) {
      const a = queue[h], pa = pos[a]!;
      const kids = env.nb[a].filter((k) => !pos[k]);
      if (!kids.length) continue;
      kids.sort((p, q) => size(q, a) - size(p, a) || p - q);
      const occ = anglesOf(a);
      let angs: number[];
      if (!occ.length) angs = kids.map((_, t) => (t * TAU) / kids.length + Math.PI / 6);
      else if (occ.length === 1 && kids.length === 1) {
        if (isLinear(m, env, a)) angs = [occ[0] + Math.PI];
        else {
          const cands = [occ[0] + TAU / 3, occ[0] - TAU / 3];
          const sc = (t: number) => { const x = pa.x + Math.cos(t), y = pa.y + Math.sin(t); let d = 9; pos.forEach((p, k) => { if (p && k !== a) d = Math.min(d, Math.hypot(p.x - x, p.y - y)); }); return d; };
          angs = [sc(cands[0]) >= sc(cands[1]) - 1e-6 ? cands[0] : cands[1]];
        }
      } else {
        const g = gapMiddle(occ); angs = kids.map((_, t) => g.start + (g.gap * (t + 1)) / (kids.length + 1));
        if (occ.length === 1) angs = kids.map((_, t) => occ[0] + (TAU * (t + 1)) / (kids.length + 1));
      }
      kids.forEach((k, t) => { if (!pos[k]) { setPos(k, pa.x + Math.cos(angs[t]), pa.y + Math.sin(angs[t])); placeRings(); } });
    }
    relieve(comp);
    // shift this part to the right of the previous ones
    const mine = comp.filter((a) => pos[a]);
    const minX = Math.min(...mine.map((a) => pos[a]!.x)), maxX = Math.max(...mine.map((a) => pos[a]!.x)), minY = Math.min(...mine.map((a) => pos[a]!.y)), maxY = Math.max(...mine.map((a) => pos[a]!.y));
    const dx = ox - minX, dy = -(minY + maxY) / 2;
    mine.forEach((a) => { pos[a]!.x += dx; pos[a]!.y += dy; });
    ox += maxX - minX + 1.6;
  }
  out.atoms.forEach((a, i) => { if (pos[i]) { a.x = pos[i]!.x; a.y = pos[i]!.y; } });
  return out;
}

/** Clean-up: new coordinates, but the same handedness at every drawn stereocentre. */
export function cleanUp(m: Mol): Mol {
  const tags = chiralTags(m), out = layout(stripStereo(m));
  applyTags(out, tags);
  return out;
}

/** From SMILES to a drawing. */
export function fromSmiles(smiles: string): { mol: Mol; warnings: string[] } {
  const p = parseSmiles(smiles), mol = layout(p.mol);
  applyTags(mol, p.tags);
  return { mol, warnings: p.warnings };
}

// ---------------------------------------------------------------- ring templates

export const RING_KINDS: Record<string, { n: number; aromatic: boolean; name: string }> = {
  benzene: { n: 6, aromatic: true, name: 'Benzene' }, cyclohexane: { n: 6, aromatic: false, name: 'Cyclohexane' }, cyclopentane: { n: 5, aromatic: false, name: 'Cyclopentane' },
  cyclopropane: { n: 3, aromatic: false, name: 'Cyclopropane' }, cyclobutane: { n: 4, aromatic: false, name: 'Cyclobutane' }, cycloheptane: { n: 7, aromatic: false, name: 'Cycloheptane' },
};
const findNear = (m: Mol, x: number, y: number, r = 0.3) => m.atoms.findIndex((a) => Math.hypot(a.x - x, a.y - y) < r);

/** Add a ring: on empty paper (centre x, y), on an atom (a new substituent ring) or on a bond (fused). Returns the new molecule. */
export function addRing(m: Mol, kind: string, target: { x: number; y: number } | { atom: number } | { bond: number }): Mol {
  const spec = RING_KINDS[kind]; if (!spec) throw new SketchError('Unknown ring');
  const out = cloneMol(m), k = spec.n, R = ringRadius(k);
  const ids: number[] = new Array(k).fill(-1);
  let pts: { x: number; y: number }[] = [];
  const fresh = !('atom' in target) && !('bond' in target);
  if ('bond' in target) {
    const b = m.bonds[target.bond], u = m.atoms[b.a], v = m.atoms[b.b];
    const mx = (u.x + v.x) / 2, my = (u.y + v.y) / 2, ex = v.x - u.x, ey = v.y - u.y, el = Math.hypot(ex, ey) || 1, px = -ey / el, py = ex / el, ap = apothem(k) * el;
    const clear = (cx: number, cy: number) => m.atoms.reduce((t, a, i) => (i === b.a || i === b.b ? t : Math.min(t, Math.hypot(a.x - cx, a.y - cy))), 99);
    const c1 = { x: mx + px * ap, y: my + py * ap }, c2 = { x: mx - px * ap, y: my - py * ap };
    const c = clear(c1.x, c1.y) >= clear(c2.x, c2.y) ? c1 : c2;
    const au = Math.atan2(u.y - c.y, u.x - c.x), av = Math.atan2(v.y - c.y, v.x - c.x);
    let step = av - au; while (step > Math.PI) step -= TAU; while (step < -Math.PI) step += TAU; step = step > 0 ? TAU / k : -TAU / k;
    const RR = R * el;
    pts = [{ x: u.x, y: u.y }, { x: v.x, y: v.y }];
    for (let t = 2; t < k; t++) pts.push({ x: c.x + RR * Math.cos(au + step * t), y: c.y + RR * Math.sin(au + step * t) });
    ids[0] = b.a; ids[1] = b.b;
  } else if ('atom' in target) {
    const a = m.atoms[target.atom], dir = freeDirection(m, target.atom), c = { x: a.x + R * Math.cos(dir), y: a.y + R * Math.sin(dir) };
    pts = Array.from({ length: k }, (_, t) => ({ x: c.x + R * Math.cos(dir + Math.PI + (TAU * t) / k), y: c.y + R * Math.sin(dir + Math.PI + (TAU * t) / k) }));
    ids[0] = target.atom;
  } else {
    pts = Array.from({ length: k }, (_, t) => ({ x: target.x + R * Math.cos(-Math.PI / 2 + (TAU * t) / k), y: target.y + R * Math.sin(-Math.PI / 2 + (TAU * t) / k) }));
  }
  void fresh;
  for (let t = 0; t < k; t++) {
    if (ids[t] >= 0) continue;
    const near = findNear(out, pts[t].x, pts[t].y, 0.25);
    if (near >= 0) ids[t] = near; else { out.atoms.push({ el: 'C', x: pts[t].x, y: pts[t].y, charge: 0 }); ids[t] = out.atoms.length - 1; }
  }
  const has = (a: number, b: number) => out.bonds.findIndex((x) => (x.a === a && x.b === b) || (x.a === b && x.b === a));
  const ringBonds: number[] = [];
  for (let t = 0; t < k; t++) {
    const a = ids[t], b = ids[(t + 1) % k];
    let e = has(a, b);
    if (e < 0) { out.bonds.push({ a, b, order: 1, stereo: 0 }); e = out.bonds.length - 1; }
    ringBonds.push(e);
  }
  if (spec.aromatic) {
    const env = environment(out);
    const trial = (phase: number) => {
      const t = cloneMol(out); let bad = 0;
      ringBonds.forEach((e, j) => { if (j % 2 === phase && t.bonds[e].order === 1 && !(out.bonds[e] && m.bonds.includes(out.bonds[e] as Bond))) t.bonds[e].order = 2; });
      const en = environment(t); ids.forEach((a) => { if (en.over[a]) bad++; });
      return { t, bad };
    };
    void env;
    const p0 = trial(0), p1 = trial(1), pick = p1.bad < p0.bad ? p1 : p0;
    return pick.t;
  }
  return out;
}

// ---------------------------------------------------------------- editing helpers

/** Remove atoms (and their bonds); indices are renumbered. */
export function removeAtoms(m: Mol, drop: Set<number>): Mol {
  const map = new Map<number, number>(); const atoms: Atom[] = [];
  m.atoms.forEach((a, i) => { if (!drop.has(i)) { map.set(i, atoms.length); atoms.push({ ...a }); } });
  const bonds = m.bonds.filter((b) => map.has(b.a) && map.has(b.b)).map((b) => ({ ...b, a: map.get(b.a)!, b: map.get(b.b)! }));
  return { atoms, bonds };
}

/** Bounding box of the atoms, or a default square for an empty drawing. */
export function bounds(m: Mol): { x0: number; y0: number; x1: number; y1: number } {
  if (!m.atoms.length) return { x0: -2, y0: -1.5, x1: 2, y1: 1.5 };
  return { x0: Math.min(...m.atoms.map((a) => a.x)), y0: Math.min(...m.atoms.map((a) => a.y)), x1: Math.max(...m.atoms.map((a) => a.x)), y1: Math.max(...m.atoms.map((a) => a.y)) };
}

export const EXAMPLES: { id: string; name: string; smiles: string }[] = [
  { id: 'aspirin', name: 'Aspirin', smiles: 'CC(=O)Oc1ccccc1C(=O)O' },
  { id: 'caffeine', name: 'Caffeine', smiles: 'Cn1cnc2c1c(=O)n(C)c(=O)n2C' },
  { id: 'ibuprofen', name: 'S-ibuprofen', smiles: 'CC(C)Cc1ccc(cc1)[C@H](C)C(=O)O' },
  { id: 'alanine', name: 'L-alanine', smiles: 'C[C@H](N)C(=O)O' },
  { id: 'cholesterol', name: 'Cholesterol', smiles: 'CC(C)CCC[C@@H](C)[C@H]1CC[C@H]2[C@@H]3CC=C4C[C@@H](O)CC[C@]4(C)[C@H]3CC[C@]12C' },
  { id: 'glucose', name: 'D-glucose', smiles: 'OC[C@H]1OC(O)[C@H](O)[C@@H](O)[C@@H]1O' },
];
