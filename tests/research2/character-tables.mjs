// Checks for src/lib/sci/character-tables.ts against an independent numpy implementation (tests/research2/character-tables.ref.json: complex eigenvectors of the
// class-multiplication matrices, abelianisation order and class counts by direct group computation), the orthogonality relations, and textbook results
// (CH4 = A1 + E + 2T2, SF6, C60 = 2Ag + 8Hg Raman and 4T1u IR). Run: node tests/research2/character-tables.mjs
import * as C from '../../src/lib/sci/character-tables.ts';
import { readFileSync } from 'node:fs';
const ref = JSON.parse(readFileSync(new URL('./character-tables.ref.json', import.meta.url), 'utf8'));
let fails = 0;
const ok = (c, m) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${m}`); if (!c) fails++; };
const key = (m) => m.map((x) => { const r = Math.round(x * 1e5); return r === 0 ? 0 : r; }).join(',');
for (const [name, R] of Object.entries(ref)) {
  const pt = C.pointTable(name), t = pt.table;
  ok(pt.order === R.order && t.classes.length === R.nclass, `${name}: order ${R.order} and ${R.nclass} classes`);
  // map our classes to the numpy classes through a representative matrix
  const ourKeys = t.classes.map((c) => c.map((g) => key(pt.mats[g])));
  const mapped = ourKeys.map((ks) => R.rep.findIndex((r) => ks.includes(r.join(','))));
  const good = mapped.every((m) => m >= 0) && new Set(mapped).size === mapped.length;
  ok(good, `${name}: classes agree with the independent computation`);
  let match = 0;
  for (const ir of t.irreps) {
    const found = R.re.some((re, i) => {
      if (ir.mult === 1) return re.every((x, k) => Math.abs(R.im[i][k]) < 1e-6 && Math.abs(x - ir.chars[mapped.indexOf(k)]) < 1e-6);
      return re.every((x, k) => Math.abs(2 * x - ir.chars[mapped.indexOf(k)]) < 1e-6);
    }); if (found) match++;
  }
  ok(match === t.irreps.length, `${name}: all ${t.irreps.length} irreducible characters equal the numpy ones (${match})`);
  const nOne = t.irreps.reduce((s, ir) => s + (ir.d === 1 ? ir.mult : 0), 0);
  ok(nOne === R.abel, `${name}: number of one-dimensional representations equals |G/G'| = ${R.abel}`);
  ok(t.irreps.reduce((s, ir) => s + ir.mult * ir.d * ir.d, 0) === R.order, `${name}: sum of squared dimensions equals the order`);
}
const L = (n) => C.pointTable(n).labels.join(' ');
const sameSet = (a, b) => a.split(' ').sort().join() === b.split(' ').sort().join();
ok(sameSet(L('C2v'), 'A₁ A₂ B₁ B₂'), 'C2v labels'); ok(sameSet(L('C3v'), 'A₁ A₂ E'), 'C3v labels'); ok(sameSet(L('Td'), 'A₁ A₂ E T₁ T₂'), 'Td labels');
ok(sameSet(L('D3h'), 'A₁′ A₂′ E′ A₁″ A₂″ E″'), 'D3h labels'); ok(sameSet(L('D4h'), 'A₁g A₂g B₁g B₂g Eg A₁u A₂u B₁u B₂u Eu'), 'D4h labels'); ok(sameSet(L('Ih'), 'Ag T₁g T₂g Gg Hg Au T₁u T₂u Gu Hu'), 'Ih labels');
ok(sameSet(L('D5h'), 'A₁′ A₂′ E₁′ E₂′ A₁″ A₂″ E₁″ E₂″'), 'D5h labels'); ok(sameSet(L('D4d'), 'A₁ A₂ B₁ B₂ E₁ E₂ E₃'), 'D4d labels'); ok(sameSet(L('S6'), 'Ag Eg Au Eu'), 'S6 labels'); ok(sameSet(L('Oh'), 'A₁g A₂g Eg T₁g T₂g A₁u A₂u Eu T₁u T₂u'), 'Oh labels');
// textbook facts for the functions
{ const pt = C.pointTable('C2v'), f = C.functionsByIrrep(pt), i = (l) => pt.labels.indexOf(l); ok(f.linear[i('A₁')].join() === 'z' && f.linear[i('B₁')].join() === 'x' && f.linear[i('B₂')].join() === 'y' && f.rotations[i('A₂')].join() === 'Rz', 'C2v: z in A1, x in B1, y in B2, Rz in A2');
  const d = C.pointTable('D4h'), fd = C.functionsByIrrep(d); ok(fd.quadratic[d.labels.indexOf('B₁g')].join() === 'x²−y²' && fd.quadratic[d.labels.indexOf('B₂g')].join() === 'xy' && fd.linear[d.labels.indexOf('A₂u')].join() === 'z' && fd.linear[d.labels.indexOf('Eu')].length === 2, 'D4h: x2-y2 in B1g, xy in B2g, z in A2u, (x,y) in Eu'); }
const vibOf = (group, atomsText) => { const pt = C.pointTable(group), a = C.parseAtoms(atomsText).atoms, p = C.atomPermutations(pt, a); if (p.error) throw new Error(p.error); const v = C.vibrations(pt, C.unshiftedCounts(pt, p.perms), a.length); return { pt, v, text: pt.labels.map((l, i) => (v.mult[i] ? `${v.mult[i]}${l}` : '')).filter(Boolean).join(' '), ir: pt.labels.filter((l, i) => v.mult[i] && v.activity[i].ir).join(' '), raman: pt.labels.filter((l, i) => v.mult[i] && v.activity[i].raman).join(' ') }; };
{ const r = vibOf('C2v', 'O 0 0 0\nH 0 0.757 0.586\nH 0 -0.757 0.586'); ok(r.v.ok && r.text === '2A₁ 1B₂', `water: ${r.text} (2A1 + B2)`); }
{ const r = vibOf('C3v', 'N 0 0 0.12\nH 0.94 0 -0.28\nH -0.47 0.8140 -0.28\nH -0.47 -0.8140 -0.28'); ok(r.v.ok && r.text === '2A₁ 2E', `ammonia: ${r.text} (2A1 + 2E)`); }
{ const r = vibOf('Td', 'C 0 0 0\nH 0.629 0.629 0.629\nH 0.629 -0.629 -0.629\nH -0.629 0.629 -0.629\nH -0.629 -0.629 0.629'); ok(r.v.ok && r.text === '1A₁ 1E 2T₂' && r.ir === 'T₂' && r.raman === 'A₁ E T₂', `methane: ${r.text}, IR ${r.ir}, Raman ${r.raman}`); }
{ const r = vibOf('Oh', 'S 0 0 0\nF 1.56 0 0\nF -1.56 0 0\nF 0 1.56 0\nF 0 -1.56 0\nF 0 0 1.56\nF 0 0 -1.56'); ok(r.v.ok && r.text === '1A₁g 1Eg 1T₂g 2T₁u 1T₂u' && r.ir === 'T₁u' && r.raman === 'A₁g Eg T₂g', `SF6: ${r.text}`); }
{ let s = ''; for (let k = 0; k < 6; k++) { const a = (k * Math.PI) / 3; s += `C ${(1.397 * Math.cos(a)).toFixed(5)} ${(1.397 * Math.sin(a)).toFixed(5)} 0\nH ${(2.48 * Math.cos(a)).toFixed(5)} ${(2.48 * Math.sin(a)).toFixed(5)} 0\n`; }
  const r = vibOf('D6h', s); ok(r.v.ok && r.v.modes === 30 && /2A₁g/.test(r.text) && /1A₂g/.test(r.text) && /1A₂u/.test(r.text) && /3E₁u/.test(r.text) && /4E₂g/.test(r.text) && /2E₂u/.test(r.text) && /1E₁g/.test(r.text), `benzene: ${r.text}`);
  ok(r.ir === 'A₂u E₁u' && r.raman === 'A₁g E₁g E₂g', 'benzene: IR active A2u + 3E1u (4 bands), Raman A1g, E1g, E2g (7 bands)'); }
{ const f = (1 + Math.sqrt(5)) / 2, base = [[0, 1, 3 * f], [1, 2 + f, 2 * f], [f, 2, 2 * f + 1]], pts = new Map();
  for (const b of base) for (const sx of [1, -1]) for (const sy of [1, -1]) for (const sz of [1, -1]) { const v = [b[0] * sx, b[1] * sy, b[2] * sz]; for (const p of [[0, 1, 2], [1, 2, 0], [2, 0, 1]]) { const q = p.map((i) => v[i]); pts.set(q.map((x) => x.toFixed(4)).join(), q); } }
  ok(pts.size === 60, 'C60 coordinates: 60 vertices'); const text = [...pts.values()].map((q) => `C ${q.join(' ')}`).join('\n');
  const r = vibOf('Ih', text); ok(r.v.ok && r.v.modes === 174 && r.text === '2Ag 3T₁g 4T₂g 6Gg 8Hg 1Au 4T₁u 5T₂u 6Gu 7Hu' && r.ir === 'T₁u' && r.raman === 'Ag Hg', `C60: ${r.text}; IR ${r.ir}; Raman ${r.raman}`); }
// reduction, products, squares
{ const pt = C.pointTable('C3v'), t = pt.table, E = t.irreps[pt.labels.indexOf('E')].chars, A2 = t.irreps[pt.labels.indexOf('A₂')].chars;
  ok(C.reduce(t, C.product(E, E)).join() === [1, 1, 1].join(), 'C3v: E x E = A1 + A2 + E'); ok(C.reduce(t, C.symSquare(t, E)).join() === [1, 0, 1].join() && C.reduce(t, C.antiSquare(t, E)).join() === [0, 1, 0].join(), 'C3v: symmetric square of E is A1 + E, antisymmetric is A2');
  ok(C.reduce(t, [1.5, 0, 0]) === null, 'a character that is not a representation is rejected'); void A2; }
{ const pt = C.pointTable('Oh'), t = pt.table, T1u = t.irreps[pt.labels.indexOf('T₁u')].chars; ok(C.reduce(t, C.product(T1u, T1u)).map((m, i) => (m ? pt.labels[i] : '')).filter(Boolean).join(' ') === 'A₁g Eg T₁g T₂g', 'Oh: T1u x T1u = A1g + Eg + T1g + T2g'); }
// abstract groups
{ const mul = (n) => Array.from({ length: n }, (_, a) => Array.from({ length: n }, (_, b) => (a + b) % n)); const a = C.abstractTable(mul(5)); ok(a.table.irreps.length === 3 && a.irrepDims.join() === '1,2,2', 'Z5: the trivial representation and two real pairs'); }
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
