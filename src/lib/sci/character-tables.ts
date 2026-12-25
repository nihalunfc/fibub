// Character tables of finite groups, computed (not typed in): the point groups of chemistry and crystallography (32 crystallographic
// groups, Cn, Cnv, Cnh, Dn, Dnh, Dnd, S2n, T, Th, Td, O, Oh, I, Ih) built from 3x3 matrices, and any group given by a multiplication table.
// Characters come from the Burnside-Dixon class-algebra method with a real symmetric Jacobi eigensolver; complex-conjugate pairs of
// one-dimensional representations (C3, C4, T, ...) are shown as the two-dimensional real representation E, as in chemistry texts.
// Plain TypeScript, no DOM. Methods: Burnside 1911, Dixon 1967 Numer. Math. 10, 446 (class constants); Mulliken 1933 labels (Cotton, Chemical
// Applications of Group Theory, 3rd ed. 1990); Wilson, Decius and Cross 1955 (vibrational analysis from unshifted atoms).
export type Mat = number[]; // row-major 3x3
export type Mul = number[][];
const I3: Mat = [1, 0, 0, 0, 1, 0, 0, 0, 1];
const mm = (a: Mat, b: Mat): Mat => { const o = new Array(9).fill(0); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { let s = 0; for (let k = 0; k < 3; k++) s += a[i * 3 + k] * b[k * 3 + j]; o[i * 3 + j] = s; } return o; };
const mv = (a: Mat, v: number[]) => [0, 1, 2].map((i) => a[i * 3] * v[0] + a[i * 3 + 1] * v[1] + a[i * 3 + 2] * v[2]);
const tr = (a: Mat) => a[0] + a[4] + a[8];
const det = (a: Mat) => a[0] * (a[4] * a[8] - a[5] * a[7]) - a[1] * (a[3] * a[8] - a[5] * a[6]) + a[2] * (a[3] * a[7] - a[4] * a[6]);
const key = (a: Mat) => a.map((x) => { const r = Math.round(x * 1e5); return r === 0 ? 0 : r; }).join(',');
const rot = (axis: number[], th: number): Mat => { const n = Math.hypot(...axis), [x, y, z] = axis.map((v) => v / n), c = Math.cos(th), s = Math.sin(th), t = 1 - c; return [t * x * x + c, t * x * y - s * z, t * x * z + s * y, t * x * y + s * z, t * y * y + c, t * y * z - s * x, t * x * z - s * y, t * y * z + s * x, t * z * z + c]; };
const neg = (a: Mat): Mat => a.map((x) => -x);
const refl = (n: number[]): Mat => { const l = Math.hypot(...n), u = n.map((v) => v / l); return [0, 1, 2].flatMap((i) => [0, 1, 2].map((j) => (i === j ? 1 : 0) - 2 * u[i] * u[j])); };

export type Point = { mats: Mat[]; mul: Mul; inv: number[]; id: number };
function closure(gens: Mat[]): Mat[] {
  const els: Mat[] = [I3], seen = new Map([[key(I3), 0]]);
  for (let i = 0; i < els.length; i++) for (const g of gens) { const p = mm(g, els[i]), k = key(p); if (!seen.has(k)) { seen.set(k, els.length); els.push(p); if (els.length > 400) throw new Error('group too large'); } }
  return els;
}
function tableOf(els: Mat[]): { mul: Mul; inv: number[] } {
  const idx = new Map(els.map((m, i) => [key(m), i])), mul = els.map((a) => els.map((b) => idx.get(key(mm(a, b)))!));
  return { mul, inv: els.map((_, i) => mul[i].indexOf(0)) };
}

export const CRYSTAL32: { name: string; hm: string; system: string }[] = [
  { name: 'C1', hm: '1', system: 'triclinic' }, { name: 'Ci', hm: '-1', system: 'triclinic' }, { name: 'C2', hm: '2', system: 'monoclinic' }, { name: 'Cs', hm: 'm', system: 'monoclinic' }, { name: 'C2h', hm: '2/m', system: 'monoclinic' },
  { name: 'D2', hm: '222', system: 'orthorhombic' }, { name: 'C2v', hm: 'mm2', system: 'orthorhombic' }, { name: 'D2h', hm: 'mmm', system: 'orthorhombic' },
  { name: 'C4', hm: '4', system: 'tetragonal' }, { name: 'S4', hm: '-4', system: 'tetragonal' }, { name: 'C4h', hm: '4/m', system: 'tetragonal' }, { name: 'D4', hm: '422', system: 'tetragonal' }, { name: 'C4v', hm: '4mm', system: 'tetragonal' }, { name: 'D2d', hm: '-42m', system: 'tetragonal' }, { name: 'D4h', hm: '4/mmm', system: 'tetragonal' },
  { name: 'C3', hm: '3', system: 'trigonal' }, { name: 'S6', hm: '-3', system: 'trigonal' }, { name: 'D3', hm: '32', system: 'trigonal' }, { name: 'C3v', hm: '3m', system: 'trigonal' }, { name: 'D3d', hm: '-3m', system: 'trigonal' },
  { name: 'C6', hm: '6', system: 'hexagonal' }, { name: 'C3h', hm: '-6', system: 'hexagonal' }, { name: 'C6h', hm: '6/m', system: 'hexagonal' }, { name: 'D6', hm: '622', system: 'hexagonal' }, { name: 'C6v', hm: '6mm', system: 'hexagonal' }, { name: 'D3h', hm: '-6m2', system: 'hexagonal' }, { name: 'D6h', hm: '6/mmm', system: 'hexagonal' },
  { name: 'T', hm: '23', system: 'cubic' }, { name: 'Th', hm: 'm-3', system: 'cubic' }, { name: 'O', hm: '432', system: 'cubic' }, { name: 'Td', hm: '-43m', system: 'cubic' }, { name: 'Oh', hm: 'm-3m', system: 'cubic' },
];
/** Names accepted: C1 Ci Cs Cn Cnv Cnh Dn Dnh Dnd S2n T Th Td O Oh I Ih (n from 2 to 12). */
export function parsePointGroup(name: string): string | null {
  const s = name.trim().replace(/[₀-₉]/g, (c) => String('₀₁₂₃₄₅₆₇₈₉'.indexOf(c))).replace(/\s+/g, '');
  const m = /^([CDS])(\d+)(v|h|d)?$/i.exec(s);
  if (/^(c1|ci|cs|t|th|td|o|oh|i|ih)$/i.test(s)) return s[0].toUpperCase() + s.slice(1).toLowerCase().replace(/^(.)/, (x) => x);
  if (!m) return null;
  const L = m[1].toUpperCase(), n = +m[2], suf = (m[3] || '').toLowerCase();
  if (!(n >= 1 && n <= 12)) return null;
  if (L === 'S') return suf || n % 2 || n < 4 ? null : `S${n}`;
  if (L === 'C') { if (n === 1) return suf ? null : 'C1'; if (suf === 'd') return null; return `C${n}${suf}`; }
  if (n < 2) return null; return `D${n}${suf}`;
}
export function buildPoint(name: string): Point {
  const p = parsePointGroup(name); if (!p) throw new Error('Unknown point group. Try C2v, D3h, Td, Oh, C5v, D4d, S6, Ih ...');
  const gens: Mat[] = [];
  const phi = (1 + Math.sqrt(5)) / 2;
  const nm = /^([CDS])(\d+)([vhd]?)$/.exec(p);
  if (p === 'C1') {} else if (p === 'Ci') gens.push(neg(I3)); else if (p === 'Cs') gens.push(refl([0, 0, 1]));
  else if (p === 'T' || p === 'Th' || p === 'Td') { gens.push(rot([0, 0, 1], Math.PI), rot([1, 1, 1], (2 * Math.PI) / 3)); if (p === 'Th') gens.push(neg(I3)); if (p === 'Td') gens.push(refl([1, -1, 0])); }
  else if (p === 'O' || p === 'Oh') { gens.push(rot([0, 0, 1], Math.PI / 2), rot([1, 1, 1], (2 * Math.PI) / 3)); if (p === 'Oh') gens.push(neg(I3)); }
  else if (p === 'I' || p === 'Ih') { gens.push(rot([0, 1, phi], (2 * Math.PI) / 5), rot([0, 0, 1], Math.PI)); if (p === 'Ih') gens.push(neg(I3)); }
  else if (nm) {
    const L = nm[1], n = +nm[2], s = nm[3], Cn = rot([0, 0, 1], (2 * Math.PI) / n), sh = refl([0, 0, 1]), C2x = rot([1, 0, 0], Math.PI);
    if (L === 'C') { gens.push(Cn); if (s === 'v') gens.push(refl([0, 1, 0])); if (s === 'h') gens.push(sh); }
    else if (L === 'D') { gens.push(Cn, C2x); if (s === 'h') gens.push(sh); if (s === 'd') gens.push(mm(sh, rot([0, 0, 1], Math.PI / n))); }
    else gens.push(mm(sh, rot([0, 0, 1], (2 * Math.PI) / n)));
  }
  const mats = closure(gens), { mul, inv } = tableOf(mats); return { mats, mul, inv, id: 0 };
}

// ---- character table engine -------------------------------------------------------------------------------------------------
export type Table = { n: number; classes: number[][]; classOf: number[]; size: number[]; irreps: { chars: number[]; d: number; mult: number }[]; power2: number[] };
function jacobi(A: number[][]): { vals: number[]; vecs: number[][] } {
  const n = A.length, a = A.map((r) => [...r]), v = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)));
  for (let sweep = 0; sweep < 100; sweep++) {
    let off = 0; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) off += a[i][j] ** 2; if (off < 1e-26) break;
    for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) {
      if (Math.abs(a[p][q]) < 1e-300) continue;
      const th = (a[q][q] - a[p][p]) / (2 * a[p][q]), t = Math.sign(th || 1) / (Math.abs(th) + Math.sqrt(th * th + 1)), c = 1 / Math.sqrt(t * t + 1), s = t * c;
      for (let k = 0; k < n; k++) { const kp = a[k][p], kq = a[k][q]; a[k][p] = c * kp - s * kq; a[k][q] = s * kp + c * kq; }
      for (let k = 0; k < n; k++) { const pk = a[p][k], qk = a[q][k]; a[p][k] = c * pk - s * qk; a[q][k] = s * pk + c * qk; }
      for (let k = 0; k < n; k++) { const kp = v[k][p], kq = v[k][q]; v[k][p] = c * kp - s * kq; v[k][q] = s * kp + c * kq; }
    }
  }
  return { vals: a.map((r, i) => r[i]), vecs: v };
}
export function classesOf(mul: Mul, inv: number[]): { classes: number[][]; classOf: number[] } {
  const n = mul.length, classOf = new Array(n).fill(-1), classes: number[][] = [];
  for (let a = 0; a < n; a++) { if (classOf[a] >= 0) continue; const s = new Set<number>(); for (let x = 0; x < n; x++) s.add(mul[mul[x][a]][inv[x]]); const c = [...s].sort((p, q) => p - q); c.forEach((e) => (classOf[e] = classes.length)); classes.push(c); }
  return { classes, classOf };
}
export function characterTable(mul: Mul): Table {
  const n = mul.length, inv = mul.map((r) => r.indexOf(0)), { classes, classOf } = classesOf(mul, inv), N = classes.length, size = classes.map((c) => c.length);
  const cnt = Array.from({ length: N }, () => Array.from({ length: N }, () => new Array(N).fill(0)));
  for (let x = 0; x < n; x++) for (let y = 0; y < n; y++) cnt[classOf[x]][classOf[y]][classOf[mul[x][y]]]++;
  const Lt = (j: number) => Array.from({ length: N }, (_, l) => Array.from({ length: N }, (_, k) => (Math.sqrt(size[l]) * cnt[j][k][l]) / size[l] / Math.sqrt(size[k])));
  const Ls = Array.from({ length: N }, (_, j) => Lt(j)), idc = classOf[0];
  for (let attempt = 0; attempt < 12; attempt++) {
    let seed = 12345 + attempt * 7919; const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648 + 0.1; };
    const r = Array.from({ length: N }, rnd), S = Array.from({ length: N }, () => new Array(N).fill(0));
    for (let j = 0; j < N; j++) for (let l = 0; l < N; l++) for (let k = 0; k < N; k++) S[l][k] += r[j] * (Ls[j][l][k] + Ls[j][k][l]);
    const { vals, vecs } = jacobi(S), order = vals.map((_, i) => i).sort((a, b) => vals[a] - vals[b]);
    const groups: number[][] = []; for (const i of order) { const g = groups[groups.length - 1]; if (g && Math.abs(vals[i] - vals[g[0]]) < 1e-6 * (1 + Math.abs(vals[i]))) g.push(i); else groups.push([i]); }
    if (groups.some((g) => g.length > 2)) continue;
    const irreps: Table['irreps'] = []; let ok = true;
    for (const g of groups) {
      const P = (k: number) => g.reduce((s, c) => s + vecs[k][c] * vecs[idc][c], 0), Sk = classes.map((_, k) => (n * P(k)) / Math.sqrt(size[k]));
      const mult = g.length, d = Math.sqrt(Sk[idc] / mult); if (!(d > 0.5)) { ok = false; break; }
      irreps.push({ chars: Sk.map((s) => Math.round((s / d) * 1e9) / 1e9), d: Math.round(d), mult });
    }
    if (!ok || irreps.reduce((s, x) => s + x.mult * x.d * x.d, 0) !== n) continue;
    const ip = (a: number[], b: number[]) => a.reduce((s, x, k) => s + size[k] * x * b[k], 0) / n;
    if (irreps.some((a, i) => irreps.some((b, j) => Math.abs(ip(a.chars, b.chars) - (i === j ? a.mult : 0)) > 1e-6))) continue;
    const power2 = classes.map((c) => classOf[mul[c[0]][c[0]]]);
    return { n, classes, classOf, size, irreps, power2 };
  }
  throw new Error('Could not split this group into irreducible representations.');
}
export const dot = (t: Table, a: number[], b: number[]) => a.reduce((s, x, k) => s + t.size[k] * x * b[k], 0) / t.n;
/** Multiplicities of the irreducible representations in a reducible one (real characters per class); null if they are not whole non-negative numbers. */
export function reduce(t: Table, chars: number[]): number[] | null {
  const m = t.irreps.map((ir) => dot(t, chars, ir.chars) / ir.mult);
  if (m.some((x) => Math.abs(x - Math.round(x)) > 1e-6 || x < -1e-6)) return null;
  return m.map((x) => Math.round(x) + 0);
}
export const product = (a: number[], b: number[]) => a.map((x, k) => x * b[k]);
export const symSquare = (t: Table, a: number[]) => a.map((x, k) => (x * x + a[t.power2[k]]) / 2);
export const antiSquare = (t: Table, a: number[]) => a.map((x, k) => (x * x - a[t.power2[k]]) / 2);

// ---- point-group names for classes and irreps --------------------------------------------------------------------------------
export type Kind = { type: 'E' | 'C' | 'i' | 'S' | 'sigma'; q: number; p: number; axis: number[] };
function describe(m: Mat): Kind {
  const d = det(m), R = d > 0 ? m : neg(m), c = Math.max(-1, Math.min(1, (tr(R) - 1) / 2));
  const th = Math.acos(c); let axis = [R[7] - R[5], R[2] - R[6], R[3] - R[1]];
  if (Math.hypot(...axis) < 1e-6) { // identity or half turn: axis from (R + I)
    const B = R.map((x, i) => x + (i % 4 === 0 ? 1 : 0)); const col = [0, 1, 2].map((j) => [B[j], B[3 + j], B[6 + j]]).sort((a, b) => Math.hypot(...b) - Math.hypot(...a))[0]; axis = Math.hypot(...col) > 1e-6 ? col : [0, 0, 1];
  }
  const l = Math.hypot(...axis); axis = axis.map((x) => x / l); const f = Array.from(axis).find((x) => Math.abs(x) > 1e-6)!; if (f < 0) axis = axis.map((x) => -x);
  const sgn = (R[7] - R[5]) * axis[0] + (R[2] - R[6]) * axis[1] + (R[3] - R[1]) * axis[2]; let ang = sgn < -1e-9 ? 2 * Math.PI - th : th; if (Math.abs(ang - 2 * Math.PI) < 1e-9) ang = 0;
  const frac = (a: number) => { for (let q = 1; q <= 24; q++) { const p = Math.round((a / (2 * Math.PI)) * q); if (Math.abs(a - (2 * Math.PI * p) / q) < 1e-6) { const g = (x: number, y: number): number => (y ? g(y, x % y) : x); const gg = g(p, q) || q; return [p / gg, q / gg]; } } return [1, 99]; };
  if (d > 0) { if (ang < 1e-9) return { type: 'E', q: 1, p: 0, axis }; const [p, q] = frac(ang); return { type: 'C', q, p, axis }; }
  if (Math.abs(tr(m) + 3) < 1e-9) return { type: 'i', q: 2, p: 1, axis };
  if (Math.abs(tr(m) - 1) < 1e-9) return { type: 'sigma', q: 1, p: 0, axis: [m[0] - 1, m[3], m[6]].some((x) => Math.abs(x) > 1e-6) ? normal(m) : normal(m) };
  const phi = ang + Math.PI, [p, q] = frac(((phi % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)); return { type: 'S', q, p, axis };
}
function normal(m: Mat): number[] { // normal of a reflection: -1 eigenvector, from (I - m)/2
  const B = m.map((x, i) => ((i % 4 === 0 ? 1 : 0) - x) / 2), col = [0, 1, 2].map((j) => [B[j], B[3 + j], B[6 + j]]).sort((a, b) => Math.hypot(...b) - Math.hypot(...a))[0], l = Math.hypot(...col); const u = col.map((x) => x / l), f = u.find((x) => Math.abs(x) > 1e-6)!; return f < 0 ? u.map((x) => -x) : u;
}
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹', SUBN = '₀₁₂₃₄₅₆₇₈₉';
const sup = (n: number) => String(n).split('').map((c) => SUP[+c]).join(''), subn = (n: number) => String(n).split('').map((c) => SUBN[+c]).join('');

export type PointTable = { name: string; order: number; mats: Mat[]; table: Table; classNames: string[]; labels: string[]; irrepDims: number[]; pairs: boolean[]; hasInversion: boolean; principal: number[] | null; nPrincipal: number };
export function pointTable(name: string): PointTable {
  const P = buildPoint(name), pn = parsePointGroup(name)!, table = characterTable(P.mul), { classes } = table, N = classes.length;
  const kinds = P.mats.map(describe), cubic = /^(T|Th|Td|O|Oh|I|Ih)$/.test(pn), hasInv = kinds.some((k) => k.type === 'i');
  const nm = /^([CDS])(\d+)([vhd]?)$/.exec(pn); const fam = nm ? nm[1] : '', nn = nm ? +nm[2] : 1, suf = nm ? nm[3] : '';
  // principal axis: along z for non-cubic groups
  const principal = cubic ? null : [0, 0, 1];
  const onZ = (k: Kind) => Math.abs(Math.abs(k.axis[2]) - 1) < 1e-6;
  // class descriptors
  const rep = (c: number[]) => kinds[c[0]];
  const isSelfInv = (c: number[]) => c.includes(P.inv[c[0]]);
  const order = classes.map((_, i) => i).sort((a, b) => { const A = rep(classes[a]), B = rep(classes[b]); const rank = (k: Kind) => ({ E: 0, C: 1, i: 2, S: 3, sigma: 4 }[k.type]); return rank(A) - rank(B) || (A.type === 'C' || A.type === 'S' ? B.q - A.q || A.p - B.p : 0) || a - b; });
  const nameOf = (ci: number, perpIndex: Map<number, string>, sigIndex: Map<number, string>): string => {
    const c = classes[ci], k = rep(c), sz = c.length, pre = sz > 1 ? String(sz) : '';
    if (k.type === 'E') return 'E'; if (k.type === 'i') return 'i';
    if (k.type === 'sigma') return pre + (sigIndex.get(ci) ?? (pn === 'Td' ? 'σd' : pn === 'Th' ? 'σh' : pn === 'Oh' ? (sz === 3 ? 'σh' : 'σd') : 'σ'));
    const base = k.type === 'C' ? 'C' : 'S';
    if (k.type === 'C' && k.q === 2 && perpIndex.has(ci)) return pre + 'C₂' + perpIndex.get(ci);
    const pe = isSelfInv(c) ? Math.min(k.p, k.q - k.p) : k.p, pp = pe > 1 ? sup(pe) : '';
    return pre + base + subn(k.q) + pp;
  };
  // perpendicular C2 and sigma naming
  const perp = new Map<number, string>(), sig = new Map<number, string>();
  if (!cubic) {
    const perpC2 = classes.map((c, i) => ({ c, i })).filter(({ c }) => { const k = rep(c); return k.type === 'C' && k.q === 2 && !onZ(k); });
    const main = fam === 'D' ? nn : 1;
    if (fam === 'D' && !(nn === 2 && suf !== 'd')) { perpC2.forEach(({ i }, j) => { perp.set(i, perpC2.length === 1 ? (nn % 2 === 1 ? '' : '′') : "′".repeat(j + 1).replace('′′', '″')); }); }
    void main;
    const sigmas = classes.map((c, i) => ({ c, i })).filter(({ c }) => rep(c).type === 'sigma');
    for (const { c, i } of sigmas) {
      const k = rep(c); if (onZ(k)) { sig.set(i, 'σh'); continue; }
      sig.set(i, sigmas.filter(({ c: cc }) => !onZ(rep(cc))).length > 1 ? (sig.size === 0 || ![...sig.values()].some((v) => v === 'σv') ? 'σv' : 'σd') : (suf === 'd' ? 'σd' : 'σv'));
    }
    if (suf === 'd' || (fam === 'D' && suf === 'd')) for (const { c, i } of sigmas) if (!onZ(rep(c))) sig.set(i, 'σd');
    if (fam === 'C' && suf === '' && pn === 'Cs') sig.set(classes.findIndex((c) => rep(c).type === 'sigma'), 'σh');
    if (nn === 2 && fam !== 'D' && sigmas.length === 2) { sigmas.forEach(({ i, c }) => { const k = rep(c); sig.set(i, Math.abs(k.axis[1]) > 0.99 ? 'σv(xz)' : 'σv′(yz)'); }); }
    if (pn === 'D2h') sigmas.forEach(({ i, c }) => { const k = rep(c); sig.set(i, Math.abs(k.axis[2]) > 0.99 ? 'σ(xy)' : Math.abs(k.axis[1]) > 0.99 ? 'σ(xz)' : 'σ(yz)'); });
    if (pn === 'D2' || pn === 'D2h') perpC2.concat(classes.map((c, i) => ({ c, i })).filter(({ c }) => { const k = rep(c); return k.type === 'C' && k.q === 2 && onZ(k); })).forEach(({ i, c }) => { const k = rep(c); perp.set(i, Math.abs(k.axis[2]) > 0.99 ? '(z)' : Math.abs(k.axis[1]) > 0.99 ? '(y)' : '(x)'); });
  }
  const classNames = classes.map((_, ci) => nameOf(ci, perp, sig));
  if (cubic) { // rename the C2 that is the square of a C4 or S4
    classes.forEach((c, ci) => { const k = rep(c); if (k.type === 'C' && k.q === 2 && /^(O|Oh|Td|T|Th)$/.test(pn)) { const sq = table.classOf.findIndex((_, g) => g >= 0 && kinds[g].type !== 'E' && table.classOf[P.mul[g][g]] === ci && (kinds[g].q === 4)); classNames[ci] = (c.length > 1 ? c.length : '') + 'C₂' + (sq >= 0 && pn !== 'Td' ? ' (=C₄²)' : sq >= 0 ? ' (=S₄²)' : pn === 'O' || pn === 'Oh' ? '′' : ''); } });
  }
  // text for non-self-inverse partner classes of the same order in cubic T/Th (C3 / C3^2)
  // ---- irrep labels
  const ch = (ir: { chars: number[] }, pred: (k: Kind, ci: number) => boolean) => { const ci = classes.findIndex((c, i) => pred(rep(c), i)); return ci < 0 ? null : ir.chars[ci]; };
  const sgnOf = (v: number | null) => (v === null ? 0 : v > 0 ? 1 : -1);
  const ic = classOfIdx(table, kinds, (k) => k.type === 'i'), shc = classes.findIndex((c) => rep(c).type === 'sigma' && onZ(rep(c)));
  const Rv = classes.map((c) => det(P.mats[c[0]]) * tr(P.mats[c[0]])), Xv = classes.map((c) => tr(P.mats[c[0]]));
  const raw = table.irreps.map((ir, idx) => {
    const d = ir.d * ir.mult, parity = ic >= 0 ? (ir.chars[ic] > 0 ? 'g' : 'u') : shc >= 0 ? (ir.chars[shc] > 0 ? '′' : '″') : '';
    let letter = 'A', subs = 0; const sameVec = (a: number[], b: number[]) => a.every((x, i) => Math.abs(x - b[i]) < 1e-6);
    if (d === 1) {
      const rotC = classes.findIndex((c) => { const k = rep(c); return k.type === 'C' && k.q === nn && k.p === 1 && onZ(k) && (fam !== 'S'); });
      const s2 = classes.findIndex((c) => { const k = rep(c); return k.type === 'S' && k.q === 2 * nn / (fam === 'S' ? 1 : 1) && onZ(k); });
      let lead = !cubic && fam !== 'S' && nn > 1 ? sgnOf(rotC >= 0 ? ir.chars[rotC] : null) : 1;
      if (fam === 'S') { const sc = classes.findIndex((c) => { const k = rep(c); return k.type === 'S' && k.q === nn && k.p === 1; }); lead = hasInv ? 1 : sc >= 0 ? sgnOf(ir.chars[sc]) : 1; void s2; }
      if (suf === 'd') { const sc = classes.findIndex((c) => { const k = rep(c); return k.type === 'S' && k.q === 2 * nn && k.p === 1 && onZ(k); }); lead = sc >= 0 ? sgnOf(ir.chars[sc]) : 1; }
      if (pn === 'D2' || pn === 'D2h') { letter = ir.chars.every((x) => x > 0) || pn === 'D2h' && false ? 'A' : 'B'; }
      letter = lead < 0 ? 'B' : 'A';
      if ((pn === 'D2' || pn === 'D2h')) { const cz = ch(ir, (k) => k.type === 'C' && k.q === 2 && onZ(k)), cy = ch(ir, (k) => k.type === 'C' && k.q === 2 && Math.abs(k.axis[1]) > 0.99), cx = ch(ir, (k) => k.type === 'C' && k.q === 2 && Math.abs(k.axis[0]) > 0.99); const t = [cz, cy, cx].map(sgnOf); if (t.every((x) => x > 0)) { letter = 'A'; subs = 0; } else { letter = 'B'; subs = t[0] > 0 ? 1 : t[1] > 0 ? 2 : 3; } }
      else if (pn === 'C2v') { const a = sgnOf(ch(ir, (k) => k.type === 'sigma' && Math.abs(k.axis[1]) > 0.99)), b = sgnOf(ch(ir, (k) => k.type === 'sigma' && Math.abs(k.axis[0]) > 0.99)); letter = a > 0 && b > 0 ? 'A' : a < 0 && b < 0 ? 'A' : 'B'; subs = a > 0 && b > 0 ? 1 : a < 0 && b < 0 ? 2 : a > 0 ? 1 : 2; }
      else if (!cubic && fam !== 'S' && nn > 1 && !/^C\d+(h)?$/.test(pn)) {
        const pc = classes.findIndex((c) => { const k = rep(c); return k.type === 'C' && k.q === 2 && !onZ(k); }), sv = classes.findIndex((c) => { const k = rep(c); return k.type === 'sigma' && !onZ(k); });
        const v = fam === 'D' ? (pc >= 0 ? ir.chars[pc] : null) : (sv >= 0 ? ir.chars[sv] : null); const lw = sgnOf(v); if (lw !== 0 && !(letter === 'A' && false)) subs = lw > 0 ? 1 : 2;
        // for D with many perp classes use the first listed class
        if (fam === 'D' && pc >= 0) { const firstPerp = [...perp.keys()].sort((a, b) => a - b)[0] ?? pc; subs = ir.chars[firstPerp ?? pc] > 0 ? 1 : 2; }
        if (fam === 'C' && sv >= 0) { const firstSig = classes.findIndex((c) => { const k = rep(c); return k.type === 'sigma' && !onZ(k) && Math.abs(k.axis[1]) > 0.99 || false; }); const use = firstSig >= 0 ? firstSig : sv; subs = ir.chars[use] > 0 ? 1 : 2; }
      } else if (cubic) { const c2 = classes.findIndex((c) => { const k = rep(c); return k.type === (pn === 'Td' ? 'sigma' : 'C') && (pn === 'Td' ? true : k.q === 2) && c.length === (pn === 'Td' ? 6 : pn.startsWith('O') ? 6 : 3); }); letter = 'A'; if (/^(O|Oh|Td)$/.test(pn)) subs = c2 >= 0 && ir.chars[c2] > 0 ? 1 : 2; }
    } else if (d === 2) letter = 'E';
    else if (d === 3) { letter = 'T'; if (/^(O|Oh|Td|I|Ih)$/.test(pn)) subs = sameVec(ir.chars, Rv) || sameVec(ir.chars, Xv) || (ic >= 0 && sameVec(ir.chars, Rv.map((x, k) => x * (kinds[classes[k][0]].type === 'i' || false ? 1 : 1)))) ? 1 : 2; if (/^(O|Oh|Td|I|Ih)$/.test(pn) && subs === 0) subs = 2; }
    else if (d === 4) letter = 'G'; else if (d === 5) letter = 'H'; else letter = 'Γ';
    return { idx, d, letter, subs, parity, ir };
  });
  // cubic T1/T2: compare with rotation and translation characters up to parity
  if (/^(O|Oh|Td|I|Ih)$/.test(pn)) raw.filter((r) => r.letter === 'T').forEach((r) => { const eq = (a: number[]) => a.every((x, k) => Math.abs(x - r.ir.chars[k]) < 1e-6); r.subs = eq(Rv) || (hasInv && eq(Xv)) ? 1 : 2; });
  // E subscripts for 2-dimensional representations of the same parity, ordered by the character under the main rotation
  const mainOp = classes.findIndex((c) => { const k = rep(c); return (fam === 'S' || suf === 'd') ? k.type === 'S' && k.q === (fam === 'S' ? nn : 2 * nn) && k.p === 1 && onZ(k) : k.type === 'C' && k.q === nn && k.p === 1 && onZ(k); });
  if (!cubic) { const es = raw.filter((r) => r.letter === 'E'); const byPar = new Map<string, typeof es>(); es.forEach((r) => { const a = byPar.get(r.parity) ?? []; a.push(r); byPar.set(r.parity, a); });
    byPar.forEach((arr) => { if (arr.length > 1 && mainOp >= 0) { arr.sort((a, b) => b.ir.chars[mainOp] - a.ir.chars[mainOp] || a.idx - b.idx); arr.forEach((r, i) => { r.subs = i + 1; }); } }); }
  const lettersOrder = 'ABETGH'; const ord = raw.slice().sort((a, b) => (a.parity === 'u' || a.parity === '″' ? 1 : 0) - (b.parity === 'u' || b.parity === '″' ? 1 : 0) || lettersOrder.indexOf(a.letter) - lettersOrder.indexOf(b.letter) || a.subs - b.subs || a.idx - b.idx);
  const fixOrder = order; const labels = ord.map((r) => r.letter + (r.subs ? subn(r.subs) : '') + r.parity);
  const reord = ord.map((r) => r.idx);
  const t2: Table = { ...table, irreps: reord.map((i) => table.irreps[i]), classes: fixOrder.map((i) => classes[i]), size: fixOrder.map((i) => table.size[i]), classOf: table.classOf.map((c) => fixOrder.indexOf(c)), power2: fixOrder.map((i) => fixOrder.indexOf(table.power2[i])) };
  t2.irreps = t2.irreps.map((ir) => ({ ...ir, chars: fixOrder.map((i) => ir.chars[i]) }));
  return { name: pn, order: P.mats.length, mats: P.mats, table: t2, classNames: fixOrder.map((i) => classNames[i]), labels, irrepDims: t2.irreps.map((x) => x.d * x.mult), pairs: t2.irreps.map((x) => x.mult === 2), hasInversion: hasInv, principal, nPrincipal: nn };
}
function classOfIdx(t: Table, kinds: Kind[], pred: (k: Kind) => boolean) { return t.classes.findIndex((c) => pred(kinds[c[0]])); }

// ---- abstract groups -----------------------------------------------------------------------------------------------------------
export type Abstract = { table: Table; classNames: string[]; labels: string[]; irrepDims: number[]; pairs: boolean[] };
/** Character table of any group given by a multiplication table (identity = element 0). Classes are named by element order and size, irreps by dimension. */
export function abstractTable(mul: Mul): Abstract {
  const t = characterTable(mul), n = mul.length, ord = (a: number) => { let x = a, k = 1; while (x !== 0) { x = mul[x][a]; k++; } return k; };
  const idx = t.classes.map((_, i) => i).sort((a, b) => ord(t.classes[a][0]) - ord(t.classes[b][0]) || t.size[a] - t.size[b] || a - b);
  const classes = idx.map((i) => t.classes[i]), size = idx.map((i) => t.size[i]);
  const irs = t.irreps.map((ir) => ({ ...ir, chars: idx.map((i) => ir.chars[i]) })).sort((a, b) => a.d * a.mult - b.d * b.mult || b.chars.reduce((s, x) => s + x, 0) - a.chars.reduce((s, x) => s + x, 0));
  const t2: Table = { ...t, classes, size, irreps: irs, classOf: t.classOf.map((c) => idx.indexOf(c)), power2: idx.map((i) => idx.indexOf(t.power2[i])) };
  const seen = new Map<number, number>();
  const labels = irs.map((ir) => { const d = ir.d * ir.mult; const k = (seen.get(d) ?? 0) + 1; seen.set(d, k); return `Γ${d}${irs.filter((x) => x.d * x.mult === d).length > 1 ? String.fromCharCode(96 + k) : ''}`; });
  void n;
  return { table: t2, classNames: classes.map((c, i) => { const o = ord(c[0]); return (size[i] > 1 ? size[i] : '') + (o === 1 ? 'e' : `[order ${o}]`); }), labels, irrepDims: irs.map((x) => x.d * x.mult), pairs: irs.map((x) => x.mult === 2) };
}

// ---- basis functions and projections ------------------------------------------------------------------------------------------
const QUAD: [string, number[][]][] = [['x²', [[1, 0, 0], [0, 0, 0], [0, 0, 0]]], ['y²', [[0, 0, 0], [0, 1, 0], [0, 0, 0]]], ['z²', [[0, 0, 0], [0, 0, 0], [0, 0, 1]]], ['xy', [[0, 1, 0], [1, 0, 0], [0, 0, 0]]], ['xz', [[0, 0, 1], [0, 0, 0], [1, 0, 0]]], ['yz', [[0, 0, 0], [0, 0, 1], [0, 1, 0]]]];
const quadVec = (M: number[][]) => [M[0][0], M[1][1], M[2][2], M[0][1] * 2, M[0][2] * 2, M[1][2] * 2]; // coefficients of x2 y2 z2 xy xz yz
const fromQuad = (v: number[]) => [[v[0], v[3] / 2, v[4] / 2], [v[3] / 2, v[1], v[5] / 2], [v[4] / 2, v[5] / 2, v[2]]];
const gMg = (g: Mat, M: number[][]) => { const G = [[g[0], g[1], g[2]], [g[3], g[4], g[5]], [g[6], g[7], g[8]]]; const GM = G.map((r) => [0, 1, 2].map((j) => r[0] * M[0][j] + r[1] * M[1][j] + r[2] * M[2][j])); return GM.map((r) => [0, 1, 2].map((j) => r[0] * G[j][0] + r[1] * G[j][1] + r[2] * G[j][2])); };
/** Project vectors (any representation given by one matrix per group element) onto each irrep: P = (d / |G|) sum chi(g) D(g). */
function projectAll(pt: PointTable, rep: (g: Mat) => number[][], basis: number[][]): number[][][] {
  const t = pt.table, n = pt.order;
  return t.irreps.map((ir) => { const acc = basis.map((b) => new Array(b.length).fill(0)); pt.mats.forEach((g, gi) => { const D = rep(g), c = ir.chars[t.classOf[gi]]; basis.forEach((b, bi) => { const img = D.map((row) => row.reduce((s, x, j) => s + x * b[j], 0)); img.forEach((x, j) => { acc[bi][j] += (c * x * ir.d * ir.mult) / n; }); }); }); return acc; });
}
const small = (v: number[]) => Math.hypot(...v) < 1e-8;
function independent(vs: number[][]): number[][] { const out: number[][] = []; const ortho: number[][] = []; for (const v of vs) { let w = [...v]; for (const o of ortho) { const d = w.reduce((s, x, i) => s + x * o[i], 0); w = w.map((x, i) => x - d * o[i]); } const l = Math.hypot(...w); if (l > 1e-8) { ortho.push(w.map((x) => x / l)); out.push(v); } } return out; }
const nice = (v: number[], names: string[]) => { const nz = v.filter((x) => Math.abs(x) > 1e-8), m = Math.min(...nz.map(Math.abs)); let sc = 1 / m; for (const mult of [1, 2, 3, 4, 6]) { const w = nz.map((x) => x * sc * mult); if (w.every((x) => Math.abs(x - Math.round(x)) < 1e-6)) { sc *= mult; break; } } const first = v.find((x) => Math.abs(x) > 1e-8)!; if (first < 0) sc = -sc; return v.map((x, i) => ({ c: Math.round(x * sc), n: names[i] })).filter((x) => x.c !== 0).map((x, k) => (x.c === 1 ? (k ? '+' : '') : x.c === -1 ? '−' : (x.c > 0 && k ? '+' : x.c < 0 ? '−' : '') + Math.abs(x.c)) + x.n).join(''); };
export type Functions = { linear: string[][]; rotations: string[][]; quadratic: string[][] };
export function functionsByIrrep(pt: PointTable): Functions {
  const e3 = [[1, 0, 0], [0, 1, 0], [0, 0, 1]], lin = projectAll(pt, (g) => [[g[0], g[1], g[2]], [g[3], g[4], g[5]], [g[6], g[7], g[8]]], e3);
  const rotD = (g: Mat) => { const d = det(g); return [[d * g[0], d * g[1], d * g[2]], [d * g[3], d * g[4], d * g[5]], [d * g[6], d * g[7], d * g[8]]]; }, rotp = projectAll(pt, rotD, e3);
  const qb = QUAD.map(([, M]) => quadVec(M)), Dq = (g: Mat) => { const cols = qb.map((b) => quadVec(gMg(g, fromQuad(b)))); return [0, 1, 2, 3, 4, 5].map((i) => cols.map((c) => c[i])); }, quad = projectAll(pt, Dq, qb);
  const pick = (res: number[][], names: string[]) => res.map((vs) => independent(vs.filter((v) => !small(v))).map((v) => nice(v, names)));
  return { linear: pick(lin, ['x', 'y', 'z']), rotations: pick(rotp, ['Rx', 'Ry', 'Rz']), quadratic: pick(quad, ['x²', 'y²', 'z²', 'xy', 'xz', 'yz']) };
}
export const joinFns = (l: string[]) => l.join(', ');

// ---- molecules ----------------------------------------------------------------------------------------------------------------
export type Atom = { el: string; p: number[] };
export function parseAtoms(text: string): { atoms: Atom[]; error: string } {
  const atoms: Atom[] = [];
  for (const [i, l] of text.split('\n').map((x) => x.trim()).filter((x) => x && !x.startsWith('#')).entries()) {
    const w = l.split(/[\s,;]+/); if (w.length === 4 && /^[A-Za-z]/.test(w[0])) { const p = w.slice(1).map(Number); if (p.some((x) => !Number.isFinite(x))) return { atoms: [], error: `Line ${i + 1}: the coordinates must be numbers.` }; atoms.push({ el: w[0], p }); } else return { atoms: [], error: `Line ${i + 1}: write an element and x y z, for example "O 0 0 0.12".` };
  }
  if (atoms.length < 2) return { atoms: [], error: 'Add at least two atoms (element, then x y z).' };
  if (atoms.length > 200) return { atoms: [], error: 'Up to 200 atoms, please.' };
  return { atoms, error: '' };
}
/** For each group element, where each atom goes; null with a message when the atoms are not symmetric under the group in this orientation. */
export function atomPermutations(pt: PointTable, atoms: Atom[], tol = 0.02): { perms: number[][]; error: string } {
  const perms: number[][] = [];
  for (const [gi, g] of pt.mats.entries()) {
    const perm: number[] = [];
    for (const [ai, a] of atoms.entries()) { const q = mv(g, a.p), j = atoms.findIndex((b) => b.el === a.el && Math.hypot(b.p[0] - q[0], b.p[1] - q[1], b.p[2] - q[2]) < tol); if (j < 0) return { perms: [], error: `Atom ${ai + 1} (${a.el}) does not map onto an atom of the same element under the ${pt.classNames[pt.table.classOf[gi]]} operation of ${pt.name}. Set the molecule in the group's standard orientation (main axis along z, centre at the origin) or choose another group.` }; perm.push(j); }
    perms.push(perm);
  }
  return { perms, error: '' };
}
export type Vibration = { unshifted: number[]; gamma3N: number[]; trans: number[]; rot: number[]; vib: number[]; mult: number[]; transMult: number[]; rotMult: number[]; modes: number; ok: boolean; message: string; activity: { ir: boolean; raman: boolean }[] };
/** Vibrational analysis from the number of atoms left in place by one operation of each class. */
export function vibrations(pt: PointTable, unshifted: number[], nAtoms: number): Vibration {
  const t = pt.table, N = t.classes.length, chi = t.classes.map((c) => tr(pt.mats[c[0]])), xyz = chi, rotc = t.classes.map((c) => det(pt.mats[c[0]]) * tr(pt.mats[c[0]]));
  const g3 = unshifted.map((u, k) => u * xyz[k]), vib = g3.map((x, k) => x - xyz[k] - rotc[k]);
  const mult = reduce(t, vib), tm = reduce(t, xyz)!, rm = reduce(t, rotc)!, all = reduce(t, g3);
  const f = functionsByIrrep(pt); const activity = t.irreps.map((_, i) => ({ ir: f.linear[i].length > 0, raman: f.quadratic[i].length > 0 }));
  const modes = vib[0];
  let message = '', ok = true;
  if (!all) { ok = false; message = 'These counts are not a valid atom arrangement for this group (the characters do not split into whole irreps).'; }
  else if (!mult) { ok = false; message = 'Subtracting translations and rotations gives a negative number: the molecule may be linear (use C2v or D2h for a linear molecule, which is not exact), or the counts are wrong.'; }
  else if (modes !== 3 * nAtoms - 6) { ok = false; message = `Expected ${3 * nAtoms - 6} vibrations for ${nAtoms} atoms but the characters give ${modes}.`; }
  void N;
  return { unshifted, gamma3N: g3, trans: xyz, rot: rotc, vib, mult: mult ?? [], transMult: tm, rotMult: rm, modes, ok, message, activity };
}
/** Number of atoms that stay where they are under one operation of each class. */
export function unshiftedCounts(pt: PointTable, perms: number[][]): number[] { return pt.table.classes.map((c) => perms[c[0]].filter((j, i) => j === i).length); }
/** Real symmetry-adapted combinations of one s-type function on every atom, for each irrep: the projection of each atom's function, reduced to independent vectors. */
export function salcs(pt: PointTable, perms: number[][]): { label: string; vectors: number[][] }[] {
  const n = perms[0].length, t = pt.table;
  return t.irreps.map((ir, i) => {
    const vs: number[][] = [];
    for (let a = 0; a < n; a++) { const v = new Array(n).fill(0); pt.mats.forEach((_, gi) => { v[perms[gi][a]] += (ir.chars[t.classOf[gi]] * ir.d * ir.mult) / pt.order; }); vs.push(v); }
    return { label: pt.labels[i], vectors: independent(vs.filter((v) => !small(v))) };
  });
}
export const permutationCharacter = (pt: PointTable, perms: number[][]) => unshiftedCounts(pt, perms);
