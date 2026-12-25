// Molecule sketcher: formula and mass checks against values computed independently in python (atomic weights and
// isotope masses summed from the hand-written formulas in the .ref.json), SMILES and MOL round trips through the
// repo's own SMILES reader (dbe.ts), stereo handling, clean-up and the ring templates.
import { readFileSync } from 'node:fs';
import * as M from '../../src/lib/sci/molecule-sketcher.ts';
import { parseSmiles as repoParse, smilesFormula } from '../../src/lib/sci/dbe.ts';
const REF = JSON.parse(readFileSync(new URL('./molecule-sketcher.ref.json', import.meta.url), 'utf8'));
let fails = 0, n = 0;
const check = (ok, msg) => { n++; if (!ok) fails++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); };
const counts = (f) => Object.fromEntries([...f.counts].sort());
// 1. formula and masses for 25 molecules
{ let bad = [];
  for (const r of REF) {
    const { mol } = M.fromSmiles(r.smiles), d = M.describe(mol), c = counts(d.formula), want = Object.fromEntries(Object.entries(r.formula).sort());
    if (JSON.stringify(c) !== JSON.stringify(want) || d.formula.charge !== r.charge || Math.abs(d.mw - r.mw) > 0.01 || Math.abs(d.mono - r.mono) > 2e-4) bad.push(`${r.smiles} -> ${JSON.stringify(c)} ${d.mw.toFixed(3)} ${d.mono.toFixed(4)} want ${r.mw} ${r.mono}`);
  }
  check(!bad.length, `formula, molecular weight and exact mass of ${REF.length} molecules match the reference` + (bad.length ? ': ' + bad.slice(0, 3).join(' | ') : '')); }
// 2. SMILES out is readable by the repo's parser and gives the same formula; writing is stable (idempotent)
{ let bad = [];
  for (const r of REF) {
    const { mol } = M.fromSmiles(r.smiles), out = M.toSmiles(mol);
    let f1, f2;
    try { f1 = counts(smilesFormula(repoParse(r.smiles.replace(/@/g, '')))); f2 = counts(smilesFormula(repoParse(out.replace(/@/g, '')))); } catch (e) { bad.push(`${r.smiles} -> ${out}: ${e.message}`); continue; }
    if (JSON.stringify(f1) !== JSON.stringify(f2)) bad.push(`${r.smiles} -> ${out}`);
    const again = M.toSmiles(M.fromSmiles(out).mol); if (again !== out) bad.push(`unstable ${out} -> ${again}`);
  }
  check(!bad.length, 'every SMILES written is read back by the repo parser with the same formula, and is stable on a second pass' + (bad.length ? ': ' + bad.slice(0, 3).join(' | ') : '')); }
// 3. exact strings for simple, unambiguous molecules
{ const cases = { 'c1ccccc1': 'c1ccccc1', 'CC(=O)O': 'CC(=O)O', 'C1CC1': 'C1CC1', 'CCO': 'CCO', 'c1ccncc1': 'c1ccncc1', 'C#CC': 'C#CC', 'c1cc[nH]c1': 'c1cc[nH]c1', 'C[N+](=O)[O-]': 'C[N+]([O-])=O', 'CC(=O)Oc1ccccc1C(=O)O': 'CC(=O)Oc1ccccc1C(=O)O' };
  const bad = Object.entries(cases).filter(([i, o]) => M.toSmiles(M.fromSmiles(i).mol) !== o).map(([i]) => i + ' -> ' + M.toSmiles(M.fromSmiles(i).mol));
  check(!bad.length, 'common molecules are written in the expected form' + (bad.length ? ': ' + bad.join(' | ') : '')); }
// 4. stereo: wedges reproduce the tag, and enantiomers differ
{ const a = 'C[C@H](N)C(=O)O', b = 'C[C@@H](N)C(=O)O';
  const A = M.toSmiles(M.fromSmiles(a).mol), B = M.toSmiles(M.fromSmiles(b).mol);
  check(A === a && B === b && A !== B, `L- and D-alanine keep their handedness through the drawing (${A} / ${B})`);
  const chol = REF[4].smiles, out = M.toSmiles(M.fromSmiles(chol).mol);
  check(out === chol, 'cholesterol with 8 stereo centres comes back unchanged from wedges and hashes');
  const cm = M.fromSmiles(chol).mol, cleaned = M.cleanUp(cm);
  check(M.toSmiles(cleaned) === chol && M.chiralTags(cleaned).length === 8, 'clean-up keeps all 8 stereo centres of cholesterol'); }
// 5. clean-up: bond lengths and ring geometry
{ const { mol } = M.fromSmiles('c1ccc2ccccc2c1CCO'), L = mol.bonds.map((b) => Math.hypot(mol.atoms[b.a].x - mol.atoms[b.b].x, mol.atoms[b.a].y - mol.atoms[b.b].y));
  check(L.every((l) => Math.abs(l - 1) < 1e-9), 'after layout every bond has length 1 (ring bonds of a fused system included)');
  const d = []; for (let i = 0; i < mol.atoms.length; i++) for (let j = i + 1; j < mol.atoms.length; j++) d.push(Math.hypot(mol.atoms[i].x - mol.atoms[j].x, mol.atoms[i].y - mol.atoms[j].y));
  check(Math.min(...d) > 0.9, 'no two atoms overlap after layout (closest pair ' + Math.min(...d).toFixed(2) + ')'); }
// 6. MOL V2000 round trip and charge, isotope and R-group records
{ const { mol } = M.fromSmiles('C[N+](=O)[O-]'), txt = M.toMol(mol), back = M.parseMol(txt);
  check(/V2000/.test(txt) && /M {2}CHG/.test(txt) && M.toSmiles(back) === 'C[N+]([O-])=O', 'MOL V2000 round trip keeps charges (M  CHG lines)');
  const iso = M.fromSmiles('[13CH3]O').mol, ti = M.toMol(iso);
  check(/M {2}ISO/.test(ti) && M.toSmiles(M.parseMol(ti)) === '[13CH3]O' && Math.abs(M.describe(iso).mono - (13.00335484 + 4 * 1.00782503207 + 15.99491461956 - 0.00054857990946 * 0)) < 2e-3, 'isotope label 13C survives SMILES and MOL and counts in the exact mass');
  const r = M.fromSmiles('*c1ccccc1').mol, tr = M.toMol(r);
  check(/R#/.test(tr) && M.describe(r).rGroups === 1 && M.describe(r).text.includes('C6H5'), 'an R group is written as R# in MOL and left out of the formula'); }
// 7. aromatic MOL bonds (type 4) are kekulised
{ const txt = M.toMol(M.fromSmiles('c1ccccc1').mol).split('\n').map((l) => (/^\s{0,2}\d+\s{0,2}\d+\s{0,2}[12]\s{0,2}0$/.test(l) && l.length < 14 ? l.slice(0, 6) + '  4  0' : l)).join('\n');
  check(M.toSmiles(M.parseMol(txt)) === 'c1ccccc1', 'a MOL file with aromatic bonds (type 4) is turned into alternating double bonds'); }
// 8. ring templates
{ let m = M.addRing(M.emptyMol(), 'benzene', { x: 0, y: 0 });
  check(m.atoms.length === 6 && m.bonds.filter((b) => b.order === 2).length === 3 && M.toSmiles(m) === 'c1ccccc1', 'a benzene template has 6 atoms and 3 double bonds');
  m = M.addRing(m, 'benzene', { bond: 0 });
  check(m.atoms.length === 10 && M.toSmiles(m) === 'c1ccc2ccccc2c1' && !M.describe(m).problems.length, 'a second benzene fused on a bond gives naphthalene with no valence problems');
  m = M.addRing(M.emptyMol(), 'cyclohexane', { x: 0, y: 0 }); m = M.addRing(m, 'cyclopentane', { atom: 0 });
  check(m.atoms.length === 10 && M.describe(m).text === 'C10H18', 'a cyclopentane grown from a ring atom gives C10H18 (spiro-like attachment)'); }
// 9. valence problems and friendly errors
{ const m = M.emptyMol(); m.atoms.push({ el: 'C', x: 0, y: 0, charge: 0 }, { el: 'C', x: 1, y: 0, charge: 0 }, { el: 'C', x: 2, y: 0, charge: 0 }, { el: 'C', x: 3, y: 0, charge: 0 }, { el: 'C', x: 1, y: 1, charge: 0 }, { el: 'C', x: 1, y: -1, charge: 0 });
  m.bonds.push({ a: 0, b: 1, order: 1, stereo: 0 }, { a: 1, b: 2, order: 1, stereo: 0 }, { a: 1, b: 4, order: 1, stereo: 0 }, { a: 1, b: 5, order: 1, stereo: 0 }, { a: 2, b: 3, order: 1, stereo: 0 }, { a: 1, b: 3, order: 2, stereo: 0 });
  check(M.describe(m).problems.length >= 1, 'a carbon with six bonds is reported as over-valent');
  const bad = ['C(C', 'C1CC', 'XYZ', '', 'C=', '[Xx]'].map((s) => { try { M.parseSmiles(s); return ''; } catch (e) { return e.message; } });
  check(bad.every((x) => x.length > 8), 'bad SMILES strings all give a readable message');
  let msg = ''; try { M.parseMol('hello\nworld'); } catch (e) { msg = e.message; }
  check(/MOL file/.test(msg), 'text that is not a MOL file gives a readable message'); }
console.log(`${n - fails}/${n} checks passed`);
process.exit(fails ? 1 : 0);
