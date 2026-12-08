// NMR shift predictor: a rule-based estimate of 1H and 13C chemical shifts from a structure, written from published
// substituent-increment ideas (additive alkane, alkene and benzene increments, Shoolery-type methylene rules). It is NOT a
// quantum calculation and not a database (HOSE) lookup: typical errors are a few ppm for 13C and a few tenths of a ppm for 1H.
// Also first-order multiplicities from neighbouring protons, estimated J values, a simulated spectrum and a comparison with
// measured shifts. Structures come from molecule-sketcher's SMILES and MOL readers. No DOM.
import { fromSmiles, parseMol, environment, aromaticity, rings, firstMolBlock, describe, type Mol, type Env, type Aro } from './molecule-sketcher.ts';

export class NmrError extends Error {}

type G = { alk?: number[]; ar?: number[]; vin?: number[]; sig?: number; ho?: number[]; hv?: number[] };
const Z4 = [0, 0, 0, 0];
/** Substituent increments per group. alk: 13C alkane alpha, beta, gamma, delta. ar: 13C benzene ipso, ortho, meta, para.
 *  vin: 13C alkene on the same carbon, on the other carbon. sig: Shoolery-type sigma for 1H of CH2. ho: 1H benzene ortho, meta, para.
 *  hv: 1H alkene geminal, cis, trans. */
export const GROUPS: Record<string, G> = {
  Me: { ar: [9.3, 0.7, -0.1, -3.0], vin: [10.6, -7.9], sig: 0, ho: [-0.18, -0.10, -0.20], hv: [0.45, -0.22, -0.28] },
  Et: { ar: [15.6, -0.5, 0, -2.6], vin: [10.6, -7.9], sig: 0, ho: [-0.14, -0.06, -0.17], hv: [0.45, -0.22, -0.28] },
  iPr: { ar: [20.1, -2.0, 0, -2.5], vin: [10.6, -7.9], sig: 0, ho: [-0.13, -0.08, -0.18], hv: [0.45, -0.22, -0.28] },
  tBu: { ar: [22.2, -3.4, -0.4, -3.1], vin: [10.6, -7.9], sig: 0, ho: [0.02, -0.08, -0.21], hv: [0.45, -0.22, -0.28] },
  Ph: { alk: [23, 9, -2, 0], ar: [13, -1.1, 0.5, -1.0], vin: [12.5, -11], sig: 1.85, ho: [0.37, 0.20, 0.10], hv: [1.38, 0.36, -0.07] },
  vinyl: { alk: [20, 7, -2, 0], ar: [8.9, -2.3, -0.1, -0.8], vin: [12.5, -11], sig: 1.32, ho: [0.06, -0.03, -0.10], hv: [1.0, 0.2, -0.1] },
  alkynyl: { alk: [4.5, 5.5, -3.5, 0], ar: [-6.1, 3.8, 0.4, -0.2], vin: [-6, 6], sig: 1.44, ho: [0.15, -0.02, -0.01], hv: [0.5, 0.3, 0.2] },
  F: { alk: [68, 9, -4, 0], ar: [34.8, -12.9, 1.4, -4.5], vin: [24.9, -34.3], sig: 3.0, ho: [-0.26, 0, -0.20], hv: [1.54, -0.4, -1.02] },
  Cl: { alk: [31, 11, -4, 1], ar: [6.2, 0.4, 1.3, -1.9], vin: [2.8, -6.1], sig: 2.53, ho: [0.03, -0.02, -0.09], hv: [1.08, 0.18, 0.13] },
  Br: { alk: [19, 11, -3, 1], ar: [-5.5, 3.4, 1.7, -1.6], vin: [-8.6, -0.9], sig: 2.33, ho: [0.18, -0.08, -0.04], hv: [1.07, 0.45, 0.55] },
  I: { alk: [-7, 11, -1, 1], ar: [-32, 9.9, 2.6, -7.3], vin: [-38.1, 7.0], sig: 1.82, ho: [0.39, -0.21, 0], hv: [1.14, 0.81, 0.88] },
  OH: { alk: [49, 10, -6, 0], ar: [26.9, -12.7, 1.4, -7.3], vin: [28.8, -39.5], sig: 2.56, ho: [-0.56, -0.12, -0.45], hv: [1.22, -1.07, -1.21] },
  OR: { alk: [49, 10, -6, 0], ar: [31.4, -14.4, 1.0, -7.7], vin: [28.8, -39.5], sig: 2.36, ho: [-0.48, -0.09, -0.44], hv: [1.22, -1.07, -1.21] },
  OPh: { alk: [55, 8, -5, 0], ar: [29.0, -9.4, 1.6, -5.1], vin: [28.8, -39.5], sig: 3.23, ho: [-0.29, -0.01, -0.17], hv: [1.22, -1.07, -1.21] },
  OAc: { alk: [54, 7.5, -3, 0], ar: [22.4, -7.1, 1.0, -2.3], vin: [18, -27], sig: 3.4, ho: [-0.25, 0.03, -0.13], hv: [2.11, -0.35, -0.64] },
  NH2: { alk: [29, 11, -5, 0], ar: [18.2, -13.4, 0.8, -10.0], vin: [28, -32], sig: 1.57, ho: [-0.75, -0.25, -0.65], hv: [0.80, -1.26, -0.99] },
  NR2: { alk: [42, 6, -3, 0], ar: [22.4, -15.7, 0.8, -11.8], vin: [28, -32], sig: 1.57, ho: [-0.66, -0.18, -0.67], hv: [0.80, -1.26, -0.99] },
  NHAc: { alk: [31, 6, -3, 0], ar: [11.1, -9.9, 0.2, -5.6], vin: [10, -20], sig: 2.27, ho: [0.12, -0.07, -0.28], hv: [2.08, -0.57, -0.72] },
  NO2: { alk: [63, 4, -4, 0], ar: [20.0, -4.8, 0.9, 5.8], vin: [22.3, -0.9], sig: 3.36, ho: [0.95, 0.26, 0.38], hv: [1.87, 1.30, 0.62] },
  CN: { alk: [4, 3, -3, 0], ar: [-15.7, 3.6, 0.7, 4.3], vin: [-15.1, 14.2], sig: 1.70, ho: [0.36, 0.18, 0.28], hv: [0.27, 0.75, 0.55] },
  CHO: { alk: [31, 0, -2, 0], ar: [8.2, 1.2, 0.5, 5.8], vin: [13.1, 12.7], sig: 1.70, ho: [0.56, 0.22, 0.29], hv: [1.03, 0.97, 1.21] },
  COR: { alk: [30, 1, -3, 0], ar: [9.3, 0.2, 0.2, 4.2], vin: [14.7, 5.9], sig: 1.5, ho: [0.62, 0.14, 0.21], hv: [1.10, 1.12, 0.87] },
  ArCO: { alk: [25, 1, -3, 0], ar: [9.3, 0.2, 0.2, 4.2], vin: [14.7, 5.9], sig: 2.05, ho: [0.62, 0.14, 0.21], hv: [1.10, 1.12, 0.87] },
  COOH: { alk: [21, 3, -2, 0], ar: [2.1, 1.6, -0.1, 5.2], vin: [4.2, 8.9], sig: 1.55, ho: [0.85, 0.18, 0.28], hv: [1.00, 1.35, 0.74] },
  COOR: { alk: [20, 3, -2, 0], ar: [2.0, 1.2, -0.1, 4.3], vin: [6.0, 7.0], sig: 1.55, ho: [0.71, 0.11, 0.21], hv: [0.84, 1.15, 0.56] },
  CONH2: { alk: [22, 3, -3, 0], ar: [5.0, -1.2, 0, 3.4], vin: [6, 7], sig: 1.59, ho: [0.61, 0.10, 0.17], hv: [1.37, 0.98, 0.46] },
  COCl: { alk: [33, 2, -2, 0], ar: [4.7, 2.7, 0.3, 6.6], vin: [8, 8], sig: 2.0, ho: [0.84, 0.2, 0.36], hv: [1.1, 1.1, 0.9] },
  CF3: { alk: [26, 3, -2, 0], ar: [2.6, -3.1, 0.4, 3.4], vin: [6, 0], sig: 1.1, ho: [0.32, 0.14, 0.20], hv: [0.7, 0.3, 0.3] },
  SH: { alk: [11, 12, -4, 0], ar: [2.2, 0.7, 0.4, -3.1], vin: [-0.5, -1], sig: 1.64, ho: [-0.08, -0.16, -0.22], hv: [0.2, 0, 0] },
  SR: { alk: [20, 7, -3, 0], ar: [10, -1.9, 0.2, -3.6], vin: [-0.5, -1], sig: 1.64, ho: [-0.08, -0.10, -0.24], hv: [0.2, 0, 0] },
  other: { alk: Z4, ar: Z4, vin: [0, 0], sig: 0.5, ho: [0, 0, 0], hv: [0, 0, 0] },
};
const grp = (k: string): Required<G> => { const g = GROUPS[k] ?? GROUPS.other; return { alk: g.alk ?? Z4, ar: g.ar ?? Z4, vin: g.vin ?? [0, 0], sig: g.sig ?? 0, ho: g.ho ?? [0, 0, 0], hv: g.hv ?? [0, 0, 0] }; };

// Steric corrections for branching (Grant and Paul style): rows are the carbon's own class 1 to 4, columns the neighbour's class 1 to 4.
const STERIC = [[0, 0, -1.1, -3.4], [0, 0, -2.5, -7.5], [0, -3.7, -9.5, -15], [-1.5, -8.4, -15, -25]];
const ALK_C = [9.1, 9.4, -2.5, 0.3];
const RING_CORR: Record<number, number> = { 3: -18.7, 4: -2.9, 5: -8.9, 6: -5.1, 7: -1.0 };

export type Confidence = 'good' | 'rough' | 'none';
export type CShift = { atoms: number[]; delta: number; err: number; kind: string; note: string; conf: Confidence };
export type JInfo = { n: number; J: number; lo: number; hi: number; type: string };
export type HShift = { atoms: number[]; delta: number; n: number; err: number; kind: string; note: string; exch: boolean; mult: string; J: JInfo[]; conf: Confidence };
export type Prediction = { formula: string; nC: number; nH: number; c: CShift[]; h: HShift[]; warnings: string[]; classes: number[] };

class Ctx {
  m: Mol; env: Env; aro: Aro; nb: number[][]; ord: Map<string, number>; ringOf: number[][];
  constructor(m: Mol) {
    this.m = m; this.env = environment(m); this.aro = aromaticity(m, this.env); this.nb = this.env.nb;
    this.ord = new Map(); m.bonds.forEach((b) => { this.ord.set(`${b.a}-${b.b}`, b.order); this.ord.set(`${b.b}-${b.a}`, b.order); });
    this.ringOf = m.atoms.map(() => []); rings(m).forEach((r, i) => r.forEach((a) => this.ringOf[a].push(i)));
    this.rs = rings(m);
  }
  rs: number[][];
  el = (i: number) => this.m.atoms[i].el;
  bo = (a: number, b: number) => this.ord.get(`${a}-${b}`) ?? 0;
  isC = (i: number) => this.el(i) === 'C';
  isAr = (i: number) => this.aro.atoms[i];
  hasMulti = (i: number) => this.nb[i].some((n) => this.bo(i, n) > 1) && !this.isAr(i);
  isSp3C = (i: number) => this.isC(i) && !this.isAr(i) && this.nb[i].every((n) => this.bo(i, n) === 1);
  /** doubly bonded oxygen neighbour of i, if any */
  carbonylO = (i: number) => this.nb[i].find((n) => this.el(n) === 'O' && this.bo(i, n) === 2);
  isCarbonyl = (i: number) => this.isC(i) && this.carbonylO(i) !== undefined;
  hs = (i: number) => this.env.h[i];
  inRingSize = (i: number) => (this.ringOf[i].length ? Math.min(...this.ringOf[i].map((r) => this.rs[r].length)) : 0);
}

/** The substituent group an atom x forms when seen from atom `from`. */
function groupOf(c: Ctx, x: number, from: number): string {
  const el = c.el(x), others = c.nb[x].filter((n) => n !== from);
  if (el === 'F' || el === 'Cl' || el === 'Br' || el === 'I') return el;
  if (el === 'O') {
    if (!others.length) return 'OH';
    const o = others[0];
    if (c.isAr(o)) return 'OPh'; if (c.isCarbonyl(o)) return 'OAc'; return 'OR';
  }
  if (el === 'N') {
    const nO = others.filter((n) => c.el(n) === 'O').length; if (nO >= 2 || (nO === 1 && c.m.atoms[x].charge > 0)) return 'NO2';
    if (others.some((n) => c.isCarbonyl(n))) return 'NHAc';
    return c.hs(x) === 2 ? 'NH2' : 'NR2';
  }
  if (el === 'S') return c.hs(x) > 0 && !others.length ? 'SH' : 'SR';
  if (el === 'C') {
    if (c.isAr(x)) return 'Ph';
    if (c.isCarbonyl(x)) {
      const rest = others.filter((n) => n !== c.carbonylO(x));
      if (rest.some((n) => c.el(n) === 'N')) return 'CONH2';
      if (rest.some((n) => c.el(n) === 'O')) return rest.some((n) => c.el(n) === 'O' && c.hs(n) > 0) ? 'COOH' : 'COOR';
      if (rest.some((n) => c.el(n) === 'Cl')) return 'COCl';
      if (!rest.length) return 'CHO';
      return rest.some((n) => c.isAr(n)) ? 'ArCO' : 'COR';
    }
    if (others.some((n) => c.el(n) === 'N' && c.bo(x, n) === 3)) return 'CN';
    if (others.some((n) => c.bo(x, n) === 3)) return 'alkynyl';
    if (others.some((n) => c.bo(x, n) === 2 && c.isC(n))) return 'vinyl';
    if (others.filter((n) => c.el(n) === 'F').length >= 3) return 'CF3';
    if (c.isSp3C(x)) return ['Me', 'Et', 'iPr', 'tBu'][Math.min(3, others.length)];
    return 'other';
  }
  return 'other';
}

/** Morgan-style symmetry classes (atoms with the same class are topologically equivalent). */
export function classes(c: Ctx): number[] {
  const n = c.m.atoms.length;
  const renum = (ks: string[]) => { const u = [...new Set(ks)].sort(); const mp = new Map(u.map((k, i) => [k, i])); return ks.map((k) => mp.get(k)!); };
  let cls = renum(c.m.atoms.map((a, i) => `${a.el}|${a.charge}|${a.iso ?? 0}|${c.nb[i].length}|${c.env.h[i]}|${c.isAr(i) ? 1 : 0}`)), count = new Set(cls).size;
  for (let it = 0; it < n + 2; it++) {
    const next = renum(cls.map((k, i) => `${String(k).padStart(5, '0')}:${c.nb[i].map((w) => `${c.isAr(i) && c.isAr(w) ? 1.5 : c.bo(i, w)}/${String(cls[w]).padStart(5, '0')}`).sort().join(',')}`));
    const k2 = new Set(next).size; cls = next; if (k2 === count) break; count = k2;
  }
  return cls;
}

// ------------------------------------------------------------------ carbon-13

function carbonylShift(c: Ctx, i: number): { d: number; err: number; note: string } {
  const o = c.carbonylO(i)!, rest = c.nb[i].filter((n) => n !== o);
  const conj = rest.some((n) => c.isAr(n) || (c.isC(n) && c.hasMulti(n) && !c.isCarbonyl(n)));
  const nAr = rest.filter((n) => c.isAr(n) || (c.isC(n) && c.hasMulti(n) && !c.isCarbonyl(n))).length;
  const hetN = rest.some((n) => c.el(n) === 'N'), hetO = rest.filter((n) => c.el(n) === 'O'), hal = rest.some((n) => c.el(n) === 'Cl');
  const ring = c.inRingSize(i);
  if (hetN && hetO.length) return { d: 156, err: 4, note: 'carbamate' };
  if (hetN && rest.filter((n) => c.el(n) === 'N').length > 1) return { d: 160, err: 4, note: 'urea' };
  if (hetN) return { d: conj ? 168 : ring === 5 ? 177 : 173, err: 4, note: 'amide' };
  if (hetO.length === 2) return { d: 155, err: 4, note: 'carbonate' };
  if (hetO.length) { const acid = hetO.some((n) => c.hs(n) > 0); const anh = hetO.some((n) => c.nb[n].some((w) => w !== i && c.isCarbonyl(w))); return { d: (anh ? 167 : acid ? 178 : 172) - (conj ? (acid ? 7 : 6) : 0), err: 4, note: anh ? 'anhydride' : acid ? 'carboxylic acid' : 'ester' }; }
  if (hal) return { d: conj ? 168 : 171, err: 4, note: 'acid chloride' };
  if (!rest.length) return { d: conj ? 192 : 201, err: 4, note: 'aldehyde' };
  const ringAdj = ring === 5 ? 11 : ring === 4 ? 4 : ring === 6 ? 3 : 0;
  return { d: 208 - (nAr >= 2 ? 12 : conj ? 10 : 0) + ringAdj, err: 5, note: 'ketone' };
}

function alkeneC(c: Ctx, i: number): { d: number; err: number; note: string } {
  const p = c.nb[i].find((n) => c.bo(i, n) === 2 && c.isC(n))!;
  let d = 123.3;
  const sub = (from: number, other: number, ix: number) => {
    for (const n of c.nb[from]) {
      if (n === other) continue;
      const g = groupOf(c, n, from), z = grp(g).vin[ix]; if (g === 'Me' || g === 'Et' || g === 'iPr' || g === 'tBu') {
        d += ix === 0 ? 10.6 : -7.9;
        for (const b of c.nb[n]) if (b !== from && c.isC(b) && c.isSp3C(b)) { d += ix === 0 ? 7.2 : -1.8; for (const g2 of c.nb[b]) if (g2 !== n && c.isSp3C(g2)) d += ix === 0 ? -1.5 : 1.5; }
      } else d += z;
    }
  };
  sub(i, p, 0); sub(p, i, 1);
  const rg = c.inRingSize(i); if (rg === 6) d -= 3.5; if (rg === 5) d += 1; if (rg === 3) d -= 12;
  return { d, err: 5, note: 'alkene' };
}

function aromaticC(c: Ctx, i: number): { d: number; err: number; note: string; conf: Confidence } {
  const ar = c.aro.rings.find((r) => r.includes(i)) ?? [i];
  const sys = new Set<number>(); const st = [i]; while (st.length) { const a = st.pop()!; if (sys.has(a)) continue; sys.add(a); c.nb[a].forEach((n) => { if (c.isAr(n) && c.aro.bonds.length && c.aro.atoms[n]) st.push(n); }); }
  // base value
  let base = 128.5, conf: Confidence = 'good', note = 'aromatic';
  const hetero = ar.filter((a) => c.el(a) !== 'C'), ringNb = c.nb[i].filter((n) => ar.includes(n));
  const fusion = c.aro.rings.filter((r) => r.includes(i)).length > 1;
  const dist = (a: number, b: number) => { const q = [a], d = new Map([[a, 0]]); while (q.length) { const u = q.shift()!; if (u === b) return d.get(u)!; c.nb[u].forEach((w) => { if (ar.includes(w) && !d.has(w)) { d.set(w, d.get(u)! + 1); q.push(w); } }); } return 9; };
  if (hetero.length === 1 && ar.length === 6 && c.el(hetero[0]) === 'N') { const dd = dist(i, hetero[0]); base = dd === 1 ? 149.9 : dd === 2 ? 123.8 : 135.9; note = 'pyridine ring'; conf = 'good'; }
  else if (hetero.length === 1 && ar.length === 5) { const dd = dist(i, hetero[0]), e = c.el(hetero[0]); base = e === 'O' ? (dd === 1 ? 142.8 : 109.8) : e === 'S' ? (dd === 1 ? 125.6 : 127.3) : (dd === 1 ? 118.1 : 108.0); note = `${e === 'O' ? 'furan' : e === 'S' ? 'thiophene' : 'pyrrole'} ring`; conf = 'rough'; }
  else if (hetero.length > 1) { base = 140; conf = 'rough'; note = 'ring with several heteroatoms: very rough'; }
  else if (fusion) { base = 133.6; conf = 'rough'; note = 'ring-fusion carbon'; }
  else if (sys.size > ar.length) { base = ringNb.some((n) => c.aro.rings.filter((r) => r.includes(n)).length > 1) ? 128.0 : 125.9; conf = 'rough'; note = 'fused ring'; }
  let d = base;
  // substituents: every non-ring neighbour of a ring atom
  for (const a of ar) for (const s of c.nb[a]) {
    if (ar.includes(s) || c.aro.rings.some((r) => r.includes(a) && r.includes(s))) continue;
    const k = a === i ? 0 : dist(i, a), g = grp(groupOf(c, s, a)); if (k > 3) continue;
    const idx = k === 0 ? 0 : k === 1 ? 1 : k === 2 ? 2 : 3; if (hetero.length === 1 || !hetero.length || true) d += g.ar[idx];
  }
  return { d, err: 3.5, note, conf };
}

function sp3C(c: Ctx, i: number): { d: number; err: number; note: string } {
  const dist = new Array(c.m.atoms.length).fill(-1), par = new Array(c.m.atoms.length).fill(-1), kind = new Array<string>(c.m.atoms.length).fill(''), q = [i]; dist[i] = 0; kind[i] = 'sp3';
  let d = -2.3;
  while (q.length) {
    const u = q.shift()!; if (dist[u] >= 4) continue;
    for (const w of c.nb[u]) {
      if (dist[w] >= 0) continue; dist[w] = dist[u] + 1; par[w] = u; q.push(w); const dd = dist[w];
      const pk = kind[u];
      if (c.isSp3C(w)) { if (pk === 'sp3' || pk === 'hetero') { kind[w] = 'sp3'; d += ALK_C[dd - 1]; } else kind[w] = 'internal'; }
      else if (pk === 'sp3') { kind[w] = c.isC(w) ? 'cgroup' : 'hetero'; if (dd <= 4) d += grp(groupOf(c, w, u)).alk[dd - 1] ?? 0; }
      else kind[w] = 'internal';
    }
  }
  // branching corrections
  const nbC = (a: number) => c.nb[a].filter((n) => c.isC(n)).length, cls = (a: number) => Math.min(4, Math.max(1, nbC(a)));
  for (const n of c.nb[i]) if (c.isSp3C(n)) d += STERIC[cls(i) - 1][cls(n) - 1];
  for (const r of c.ringOf[i]) d += RING_CORR[c.rs[r].length] ?? 0;
  return { d, err: 3.5, note: 'sp3 carbon' };
}

function predictC(c: Ctx, i: number): { d: number; err: number; note: string; kind: string; conf: Confidence } {
  if (c.isAr(i)) { const r = aromaticC(c, i); return { ...r, kind: 'aromatic' }; }
  if (c.isCarbonyl(i)) { const r = carbonylShift(c, i); return { ...r, kind: 'carbonyl', conf: 'good' }; }
  if (c.nb[i].some((n) => c.bo(i, n) === 3)) {
    const t = c.nb[i].find((n) => c.bo(i, n) === 3)!;
    if (c.el(t) === 'N') return { d: c.nb[i].some((n) => c.isAr(n)) ? 118.5 : 119, err: 4, note: 'nitrile carbon', kind: 'nitrile', conf: 'good' };
    const h = c.hs(i), ar = c.nb[i].some((n) => c.isAr(n)) || c.nb[t].some((n) => c.isAr(n));
    return { d: h ? (ar ? 77 : 68) : c.nb[t].filter((n) => n !== i).length === 0 ? (ar ? 83.5 : 84.5) : ar ? 83 : 80, err: 5, note: h ? 'terminal alkyne CH' : 'alkyne carbon', kind: 'alkyne', conf: 'rough' };
  }
  if (c.nb[i].some((n) => c.bo(i, n) === 2)) {
    if (c.nb[i].some((n) => c.bo(i, n) === 2 && c.isC(n))) { const r = alkeneC(c, i); return { ...r, kind: 'alkene', conf: 'good' }; }
    return { d: 155, err: 15, note: 'C=N or other double bond: no rule, rough guess', kind: 'other', conf: 'none' };
  }
  if (!c.isSp3C(i)) return { d: 100, err: 40, note: 'no rule for this carbon', kind: 'other', conf: 'none' };
  const r = sp3C(c, i); return { ...r, kind: 'sp3', conf: 'good' };
}

// ------------------------------------------------------------------ proton

type HRaw = { atom: number; delta: number; n: number; err: number; kind: string; note: string; exch: boolean; conf: Confidence; tag?: string };
function betaSig(c: Ctx, i: number): number {
  let s = 0; for (const n of c.nb[i]) if (c.isSp3C(n)) for (const x of c.nb[n]) if (x !== i && !c.isSp3C(x)) s += 0.12 * grp(groupOf(c, x, n)).sig; else if (x !== i && c.isSp3C(x)) { /* alkyl */ }
  return s;
}
function predictH(c: Ctx, i: number): HRaw[] {
  const out: HRaw[] = [], h = c.hs(i), el = c.el(i);
  if (!h) return out;
  if (el !== 'C') {
    const others = c.nb[i];
    let d = 2, note = '', kind = 'OH/NH/SH';
    if (el === 'O') { if (others.some((n) => c.isCarbonyl(n))) { d = 11.5; note = 'carboxylic acid OH: broad, 10-13'; } else if (others.some((n) => c.isAr(n))) { d = 5.0; note = 'phenol OH: broad, 4-8'; } else { d = 2.5; note = 'alcohol OH: variable (1-5)'; } }
    else if (el === 'N') { if (others.some((n) => c.isCarbonyl(n))) { d = 6.5; note = 'amide NH: broad, 5-9'; } else if (others.some((n) => c.isAr(n))) { d = 3.6; note = 'aryl amine NH: broad, 3-5'; } else { d = 1.5; note = 'amine NH: variable (0.5-3)'; } }
    else if (el === 'S') { d = 1.5; note = 'thiol SH: variable (1-2.5)'; }
    else return out;
    out.push({ atom: i, delta: d, n: h, err: 1.5, kind, note, exch: true, conf: 'rough' }); return out;
  }
  if (c.isAr(i)) {
    const ar = c.aro.rings.find((r) => r.includes(i)) ?? [i], hetero = ar.filter((a) => c.el(a) !== 'C');
    const dist = (a: number, b: number) => { const q = [a], d = new Map([[a, 0]]); while (q.length) { const u = q.shift()!; if (u === b) return d.get(u)!; c.nb[u].forEach((w) => { if (ar.includes(w) && !d.has(w)) { d.set(w, d.get(u)! + 1); q.push(w); } }); } return 9; };
    let d = 7.26, conf: Confidence = 'good', note = 'aromatic H';
    if (hetero.length === 1 && ar.length === 6 && c.el(hetero[0]) === 'N') { const k = dist(i, hetero[0]); d = k === 1 ? 8.6 : k === 2 ? 7.25 : 7.64; note = 'pyridine ring H'; }
    else if (hetero.length === 1 && ar.length === 5) { const k = dist(i, hetero[0]), e = c.el(hetero[0]); d = e === 'O' ? (k === 1 ? 7.4 : 6.3) : e === 'S' ? (k === 1 ? 7.2 : 7.0) : (k === 1 ? 6.7 : 6.2); conf = 'rough'; note = 'five-ring heteroaromatic H'; }
    else if (hetero.length > 1) { d = 7.8; conf = 'rough'; note = 'ring with several heteroatoms: very rough'; }
    else if (c.aro.rings.length > 1 && c.aro.rings.some((r) => r !== ar && r.some((a) => c.nb[i].includes(a) || c.nb[i].some((nn) => c.nb[nn].includes(a))))) { d = c.nb[i].some((n) => c.aro.rings.filter((r) => r.includes(n)).length > 1) ? 7.8 : 7.45; conf = 'rough'; note = 'fused ring H'; }
    for (const a of ar) for (const s of c.nb[a]) { if (ar.includes(s) || c.aro.rings.some((r) => r.includes(a) && r.includes(s))) continue; const k = dist(i, a); if (k < 1 || k > 3) continue; d += grp(groupOf(c, s, a)).ho[k - 1]; }
    out.push({ atom: i, delta: d, n: h, err: 0.3, kind: 'aromatic', note, exch: false, conf }); return out;
  }
  if (c.isCarbonyl(i)) { const ar = c.nb[i].some((n) => c.isAr(n)); out.push({ atom: i, delta: ar ? 10.0 : 9.7, n: h, err: 0.4, kind: 'aldehyde', note: 'aldehyde H', exch: false, conf: 'good' }); return out; }
  if (c.nb[i].some((n) => c.bo(i, n) === 3)) { const ar = c.nb[i].some((n) => c.isAr(n)) || c.nb[c.nb[i][0]].some((n) => c.isAr(n)); out.push({ atom: i, delta: ar ? 3.05 : 2.4, n: h, err: 0.4, kind: 'alkyne', note: 'alkyne CH', exch: false, conf: 'good' }); return out; }
  if (c.nb[i].some((n) => c.bo(i, n) === 2 && c.isC(n))) {
    const p = c.nb[i].find((n) => c.bo(i, n) === 2 && c.isC(n))!;
    const own = c.nb[i].filter((n) => n !== p), other = c.nb[p].filter((n) => n !== i);
    const inRing = c.ringOf[i].some((r) => c.ringOf[p].includes(r));
    const gem = own.reduce((s, n) => s + grp(groupOf(c, n, i)).hv[0], 0);
    const hOther = c.hs(p), terminalCH2 = c.hs(i) === 2;
    const mk = (cisFrac: number, tag: string, n: number) => {
      let d = 5.25 + gem;
      if (other.length === 1) { const g = grp(groupOf(c, other[0], p)); d += (inRing ? g.hv[2] : g.hv[1]) ; }
      else if (other.length === 2) { const g1 = grp(groupOf(c, other[0], p)), g2 = grp(groupOf(c, other[1], p)); d += g1.hv[1] + g2.hv[2]; }
      void cisFrac;
      out.push({ atom: i, delta: d, n, err: 0.4, kind: 'vinyl', note: 'vinyl H' + (terminalCH2 ? ` (${tag})` : ''), exch: false, conf: 'good', tag });
    };
    if (terminalCH2) {
      const ds = other.map((n) => grp(groupOf(c, n, p)));
      const base = 5.25 + gem * 0; const cisD = base + ds.reduce((s, g) => s + g.hv[1], 0) * (other.length === 1 ? 1 : 0.5) + 0, transD = base + ds.reduce((s, g) => s + g.hv[2], 0) * (other.length === 1 ? 1 : 0.5);
      void hOther; const gemOwn = 0;
      out.push({ atom: i, delta: cisD + gemOwn, n: 1, err: 0.4, kind: 'vinyl', note: 'vinyl H (cis to the substituent)', exch: false, conf: 'good', tag: 'cis' }, { atom: i, delta: transD + gemOwn, n: 1, err: 0.4, kind: 'vinyl', note: 'vinyl H (trans to the substituent)', exch: false, conf: 'good', tag: 'trans' });
    } else mk(0, '', h);
    return out;
  }
  if (!c.isSp3C(i)) return out;
  const subs = c.nb[i].filter((n) => !c.isSp3C(n) || false), groupsNon = subs.map((n) => groupOf(c, n, i)), sigs = groupsNon.map((g) => grp(g).sig);
  const nonAlkyl = groupsNon.filter((g) => !['Me', 'Et', 'iPr', 'tBu'].includes(g));
  const ss = nonAlkyl.map((g) => grp(g).sig), tot = ss.reduce((a, b) => a + b, 0);
  void sigs;
  let d: number; const ring = c.inRingSize(i);
  const rbase: Record<number, number> = { 3: 0.3, 4: 1.96, 5: 1.5, 6: 1.35 };
  if (nonAlkyl.length >= 2) d = 0.23 + tot; else d = (h === 3 ? 0.86 : h === 2 ? (rbase[c.inRingSize(i)] ?? 1.20) : 1.50) + 0.85 * tot;
  d += betaSig(c, i);
  void ring;
  out.push({ atom: i, delta: d, n: h, err: 0.35, kind: 'sp3', note: h === 3 ? 'CH3' : h === 2 ? 'CH2' : 'CH', exch: false, conf: 'good' });
  return out;
}

// ------------------------------------------------------------------ couplings and multiplicity

const NAMES: Record<number, string> = { 1: 's', 2: 'd', 3: 't', 4: 'q', 5: 'quint', 6: 'sext', 7: 'sept' };
function coupling(c: Ctx, a: number, b: number, ta?: string, tb?: string): JInfo | null {
  const type = (x: number) => (c.isAr(x) ? 'ar' : c.isCarbonyl(x) ? 'cho' : c.nb[x].some((n) => c.bo(x, n) === 2 && c.isC(n)) ? 'vin' : c.nb[x].some((n) => c.bo(x, n) === 3) ? 'yne' : c.isSp3C(x) ? 'sp3' : 'x');
  const A = type(a), B = type(b);
  if (A === 'sp3' && B === 'sp3') return { n: 0, J: 7.0, lo: 6, hi: 8, type: '3J H-C-C-H (open chain)' };
  if (A === 'ar' && B === 'ar') {
    const ring = c.aro.rings.find((r) => r.includes(a) && r.includes(b)) ?? [];
    if (ring.length === 5) return { n: 0, J: 3.5, lo: 1.5, hi: 5, type: '3J five-ring aromatic' };
    const het = ring.find((x) => c.el(x) === 'N');
    if (het !== undefined && (c.nb[a].includes(het) || c.nb[b].includes(het))) return { n: 0, J: 5, lo: 4, hi: 6, type: '3J pyridine H2-H3' };
    return { n: 0, J: 8, lo: 7, hi: 9, type: '3J ortho aromatic' };
  }
  if ((A === 'sp3' && B === 'vin') || (A === 'vin' && B === 'sp3')) return { n: 0, J: 6.5, lo: 5, hi: 8, type: '3J allylic CH-CH=' };
  if ((A === 'cho' || B === 'cho') && (A === 'sp3' || B === 'sp3')) return { n: 0, J: 2, lo: 1, hi: 3, type: '3J CHO-CH' };
  if (A === 'vin' && B === 'vin') {
    const ring = c.ringOf[a].some((r) => c.ringOf[b].includes(r));
    if (ring || (ta && tb && ta !== tb) === false && (ta === 'cis' || tb === 'cis')) return { n: 0, J: 10, lo: 6, hi: 12, type: '3J cis vinyl' };
    return { n: 0, J: 15.5, lo: 12, hi: 18, type: '3J trans vinyl (E assumed)' };
  }
  return null;
}
/** n-th order multiplicity from groups of equivalent neighbours. */
function multiplet(gs: JInfo[]): string {
  if (!gs.length) return 's';
  const sorted = [...gs].sort((p, q) => q.J - p.J), merged: JInfo[] = [];
  for (const g of sorted) { const m = merged.find((x) => Math.abs(x.J - g.J) < 0.8); if (m) m.n += g.n; else merged.push({ ...g }); }
  const lines = merged.reduce((p, g) => p * (g.n + 1), 1);
  if (merged.length > 3 || lines > 16) return 'm';
  if (merged.length === 1) return merged[0].n + 1 <= 7 ? NAMES[merged[0].n + 1] : 'm';
  return merged.map((g) => (g.n === 1 ? 'd' : g.n === 2 ? 't' : g.n === 3 ? 'q' : 'm')).join('');
}
export function lineList(delta: number, n: number, gs: JInfo[], mhz: number): { x: number; y: number }[] {
  let lines = [{ hz: 0, w: 1 }];
  const merged: JInfo[] = []; for (const g of gs) { const m = merged.find((x) => Math.abs(x.J - g.J) < 0.8); if (m) m.n += g.n; else merged.push({ ...g }); }
  for (const g of merged) {
    const nxt: { hz: number; w: number }[] = [];
    for (let k = 0; k <= g.n; k++) { const w = binom(g.n, k); for (const l of lines) nxt.push({ hz: l.hz + (k - g.n / 2) * g.J, w: l.w * w }); }
    lines = nxt;
  }
  const tot = lines.reduce((s, l) => s + l.w, 0);
  return lines.map((l) => ({ x: delta + l.hz / mhz, y: (n * l.w) / tot }));
}
const binom = (n: number, k: number) => { let r = 1; for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i; return r; };

// ------------------------------------------------------------------ main

export function parseStructure(text: string): Mol {
  const t = text.trim(); if (!t) throw new NmrError('Type or paste a SMILES, for example CCO for ethanol.');
  try {
    if (/M\s+END/.test(t)) return parseMol(firstMolBlock(t));
    const r = fromSmiles(t.split(/\s+/)[0]); return r.mol;
  } catch (e) { throw new NmrError(e instanceof Error && e.message ? `I could not read that structure: ${e.message}` : 'I could not read that structure. Check the SMILES.'); }
}

export function predict(m: Mol): Prediction {
  if (!m.atoms.length) throw new NmrError('The structure is empty.');
  const c = new Ctx(m), cls = classes(c), warnings: string[] = [];
  if (c.env.over.some(Boolean)) warnings.push('An atom has more bonds than its valence allows, so the hydrogen count may be wrong.');
  const unsupported = new Set<string>(); m.atoms.forEach((a) => { if (!['C', 'H', 'N', 'O', 'F', 'Cl', 'Br', 'I', 'S'].includes(a.el)) unsupported.add(a.el); });
  if (unsupported.size) warnings.push(`No rules for ${[...unsupported].join(', ')}: carbons next to these atoms are rough guesses.`);
  // carbon
  const cRaw = m.atoms.map((_, i) => (c.isC(i) ? { i, ...predictC(c, i) } : null)).filter(Boolean) as ({ i: number } & ReturnType<typeof predictC>)[];
  const cMap = new Map<number, CShift>();
  for (const r of cRaw) {
    const key = cls[r.i]; const ex = cMap.get(key);
    if (ex) ex.atoms.push(r.i); else cMap.set(key, { atoms: [r.i], delta: r.d, err: r.err, kind: r.kind, note: r.note, conf: r.conf });
  }
  const cs = [...cMap.values()].sort((a, b) => b.delta - a.delta);
  // hydrogen
  const hRaw: HRaw[] = []; m.atoms.forEach((_, i) => hRaw.push(...predictH(c, i)));
  const hMap = new Map<string, { raws: HRaw[] }>();
  for (const r of hRaw) { const k = `${cls[r.atom]}|${r.tag ?? ''}`; const e = hMap.get(k); if (e) e.raws.push(r); else hMap.set(k, { raws: [r] }); }
  const hs: HShift[] = [];
  for (const { raws } of hMap.values()) {
    const first = raws[0], atoms = raws.map((r) => r.atom), n = raws.reduce((s, r) => s + r.n, 0);
    // couplings seen from the first atom
    const J: JInfo[] = [];
    if (!first.exch) {
      const a = first.atom, seen = new Map<string, JInfo>();
      const addPartner = (b: number, tb: string | undefined, jType: JInfo | null) => { if (!jType || !c.hs(b)) return; const k = `${cls[b]}|${tb ?? ''}|${jType.type}`; const e = seen.get(k); const nh = tb ? 1 : c.hs(b); if (e) e.n += nh; else seen.set(k, { ...jType, n: nh }); };
      for (const b of c.nb[a]) { if (!c.isC(b) || (c.hs(b) === 0)) continue; if (cls[b] === cls[a] && !c.isAr(a)) { /* equivalent neighbour: no visible coupling */ if (cls[b] === cls[a]) continue; } if (c.nb[a].some((x) => c.bo(a, x) === 2 && c.isC(x)) && c.nb[b].some((x) => c.bo(b, x) === 2 && c.isC(x)) && c.bo(a, b) === 2) continue; addPartner(b, undefined, coupling(c, a, b, first.tag)); }
      // aromatic meta coupling
      if (c.isAr(a)) for (const b of c.nb[a]) for (const d2 of c.nb[b]) if (d2 !== a && c.isAr(d2) && !c.nb[a].includes(d2) && c.hs(d2) && c.aro.rings.some((r) => r.includes(a) && r.includes(d2)) && c.aro.rings.find((r) => r.includes(a))!.length === 6 && cls[d2] !== cls[a]) { const k = `${cls[d2]}|meta`; const e = seen.get(k); if (e) e.n = Math.max(e.n, c.hs(d2)); else seen.set(k, { n: c.hs(d2), J: 2.0, lo: 1, hi: 3, type: '4J meta aromatic' }); }
      // geminal vinyl pair
      if (first.tag) { seen.set('gem', { n: 1, J: 1.5, lo: 0, hi: 3, type: '2J geminal vinyl' }); const p = c.nb[a].find((x) => c.bo(a, x) === 2 && c.isC(x))!; if (c.hs(p)) { const jj = first.tag === 'cis' ? { J: 10, lo: 6, hi: 12, type: '3J cis vinyl' } : { J: 16, lo: 12, hi: 18, type: '3J trans vinyl' }; seen.set('vic', { n: c.hs(p), ...jj }); } }
      // vinyl CH next to CH2= : couplings from the CH side
      const pv = c.nb[a].find((x) => c.bo(a, x) === 2 && c.isC(x));
      if (pv !== undefined && !first.tag && c.hs(pv) === 2) { seen.delete([...seen.keys()].find((k) => k.includes('vinyl')) ?? ''); seen.set('c', { n: 1, J: 10, lo: 6, hi: 12, type: '3J cis vinyl' }); seen.set('t', { n: 1, J: 16, lo: 12, hi: 18, type: '3J trans vinyl' }); }
      J.push(...seen.values());
    }
    // remove duplicate vinyl partner entries when the partner is a tagged CH2 (handled above)
    const mult = first.exch ? (first.note.includes('broad') ? 'br s' : 's') : multiplet(J);
    hs.push({ atoms, delta: first.delta, n, err: first.err, kind: first.kind, note: first.note, exch: first.exch, mult, J, conf: first.conf });
  }
  hs.sort((a, b) => b.delta - a.delta);
  const nH = c.env.h.reduce((s, v) => s + v, 0);
  return { formula: describe(m).text, nC: cRaw.length, nH, c: cs, h: hs, warnings, classes: cls };
}

export const label = (atoms: number[]) => atoms.map((a) => a + 1).join(',');

// ------------------------------------------------------------------ spectrum and comparison

export function simulate(sig: { delta: number; n: number; J: JInfo[] }[], opts: { mhz: number; lw: number; lo: number; hi: number; points?: number; decoupled?: boolean }): { x: number[]; y: number[]; lines: number } {
  const N = opts.points ?? 6000, x: number[] = [], y = new Array<number>(N).fill(0), w = Math.max(opts.lw, 0.01) / opts.mhz / 2;
  for (let i = 0; i < N; i++) x.push(opts.hi - ((opts.hi - opts.lo) * i) / (N - 1));
  const step = (opts.hi - opts.lo) / (N - 1); let nl = 0;
  for (const s of sig) {
    const ls = opts.decoupled ? [{ x: s.delta, y: s.n }] : lineList(s.delta, s.n, s.J, opts.mhz); nl += ls.length;
    for (const l of ls) { const i0 = Math.max(0, Math.floor((opts.hi - (l.x + 40 * w)) / step)), i1 = Math.min(N - 1, Math.ceil((opts.hi - (l.x - 40 * w)) / step)); for (let i = i0; i <= i1; i++) { const dx = x[i] - l.x; y[i] += l.y * (w * w) / (dx * dx + w * w); } }
  }
  return { x, y, lines: nl };
}

export function parseShifts(text: string): number[] { return (text.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number).filter((v) => Number.isFinite(v)); }
export type Pair = { pred: number | null; meas: number | null; diff: number | null };
/** Matches predicted and measured shifts in order along the ppm axis (dynamic programming: the pairing with the smallest total difference, unmatched peaks allowed at a penalty). */
export function compare(pred: number[], meas: number[], skip: number): { pairs: Pair[]; mae: number; rmsd: number; max: number; n: number } {
  const P = [...pred].sort((a, b) => b - a), M = [...meas].sort((a, b) => b - a), n = P.length, m = M.length;
  const D = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(Infinity)), B = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0));
  D[0][0] = 0; for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) {
    if (i < n && D[i][j] + skip < D[i + 1][j]) { D[i + 1][j] = D[i][j] + skip; B[i + 1][j] = 1; }
    if (j < m && D[i][j] + skip < D[i][j + 1]) { D[i][j + 1] = D[i][j] + skip; B[i][j + 1] = 2; }
    if (i < n && j < m) { const v = D[i][j] + Math.abs(P[i] - M[j]); if (v < D[i + 1][j + 1]) { D[i + 1][j + 1] = v; B[i + 1][j + 1] = 3; } }
  }
  const pairs: Pair[] = []; let i = n, j = m;
  while (i > 0 || j > 0) { const b = B[i][j]; if (b === 3) { pairs.push({ pred: P[i - 1], meas: M[j - 1], diff: P[i - 1] - M[j - 1] }); i--; j--; } else if (b === 1) { pairs.push({ pred: P[i - 1], meas: null, diff: null }); i--; } else { pairs.push({ pred: null, meas: M[j - 1], diff: null }); j--; } }
  pairs.reverse();
  const d = pairs.filter((p) => p.diff !== null).map((p) => p.diff as number);
  return { pairs, mae: d.length ? d.reduce((s, v) => s + Math.abs(v), 0) / d.length : NaN, rmsd: d.length ? Math.sqrt(d.reduce((s, v) => s + v * v, 0) / d.length) : NaN, max: d.length ? Math.max(...d.map(Math.abs)) : NaN, n: d.length };
}

export const EXAMPLES: { name: string; smiles: string }[] = [
  { name: 'Ethanol', smiles: 'CCO' }, { name: 'Toluene', smiles: 'Cc1ccccc1' }, { name: 'Ethyl acetate', smiles: 'CCOC(C)=O' }, { name: 'Acetophenone', smiles: 'CC(=O)c1ccccc1' },
  { name: 'Isopropanol', smiles: 'CC(C)O' }, { name: 'Anisole', smiles: 'COc1ccccc1' }, { name: 'Styrene', smiles: 'C=Cc1ccccc1' }, { name: 'Benzaldehyde', smiles: 'O=Cc1ccccc1' },
  { name: 'Cyclohexanone', smiles: 'O=C1CCCCC1' }, { name: 'Propanoic acid', smiles: 'CCC(=O)O' }, { name: 'p-Nitrotoluene', smiles: 'Cc1ccc(cc1)[N+](=O)[O-]' }, { name: 'Aspirin', smiles: 'CC(=O)Oc1ccccc1C(=O)O' },
];
