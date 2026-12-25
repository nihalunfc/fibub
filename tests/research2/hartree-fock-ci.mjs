// Checks for src/lib/sci/hartree-fock-ci.ts (FCI and CISD on RHF orbitals) against PySCF 2.15 (hartree-fock-ci.ref.json: RHF/STO-3G, MP2, CISD, FCI,
// all with the same Hartree-Fock geometry; frozen core = the 1s orbitals of Li to Ne). Run with `node tests/research2/hartree-fock-ci.mjs`.
import * as F from '../../src/lib/sci/hartree-fock.ts';
import { ciSize } from '../../src/lib/sci/hartree-fock-ci.ts';
import { readFileSync } from 'node:fs';
const ref = JSON.parse(readFileSync(new URL('./hartree-fock-ci.ref.json', import.meta.url)));
let fails = 0, n = 0;
const ok = (c, msg) => { n++; console.log(`${c ? 'PASS' : 'FAIL'}  ${msg}`); if (!c) fails++; };
const near = (a, b, tol, msg) => ok(Math.abs(a - b) <= tol, `${msg} (got ${a}, want ${b})`);
const S = (ci, fc = false) => ({ method: 'RHF', mp2: true, frozenCore: fc, breakSymmetry: false, ci });
for (const [name, r] of Object.entries(ref)) {
  const atoms = F.parseXYZ(r.xyz, r.unit), fc = !!r.fc;
  const c = F.calculate(atoms, r.charge, 1, S('cisd', fc)); near(c.scf.energy, r.E, 2e-6, `${name}: RHF energy (PySCF tabulates the STO-3G exponents to 7 digits, the tool scales them exactly: up to 1e-6 apart for O and N)`); near(c.e2, r.e2, 5e-7, `${name}: MP2 correlation energy (PySCF)`);
  ok(c.ci?.ok, `${name}: CISD ran (${c.ci?.ndet} determinants)`); near(c.ci.energy, r.cisd, 2e-6, `${name}: CISD total energy`); near(c.ci.corr, r.cisd - r.E, 3e-7, `${name}: CISD correlation energy`);
  if (r.fci !== undefined) { const f = F.calculate(atoms, r.charge, 1, S('fci', fc)); ok(f.ci.ok, `${name}: FCI ran (${f.ci.ndet} determinants)`); near(f.ci.energy, r.fci, 2e-6, `${name}: FCI total energy`); near(f.ci.corr, r.fci - r.E, 3e-7, `${name}: FCI correlation energy`); ok(f.ci.corr < f.e2 + 1e-9, `${name}: FCI correlation (${f.ci.corr.toFixed(5)}) is at least as large as MP2 (${f.e2.toFixed(5)})`); }
}
near(F.calculate(F.parseXYZ('H 0 0 0\nH 0 0 1.4', 'bohr'), 0, 1, S('fci')).ci.energy, -1.1372759436, 1e-8, 'H2 at R = 1.4 bohr: FCI = -1.1373');
// H2 is a two-electron system: CISD is exact (equals FCI)
{ const a = F.parseXYZ('H 0 0 0\nH 0 0 1.1'), x = F.calculate(a, 0, 1, S('cisd')).ci.energy, y = F.calculate(a, 0, 1, S('fci')).ci.energy; near(x, y, 1e-10, 'two electrons: CISD equals FCI'); }
// dissociation: RHF fails, FCI goes to two hydrogen atoms (2 x -0.4665819) and stays below RHF at every distance
{ const sc = F.scan(F.parseXYZ('H 0 0 0\nH 0 0 0.74'), 0, 1, { ...S('fci'), method: 'UHF', breakSymmetry: true }, 0, 1, 0.5, 6, 56);
  ok(sc.every((p) => p.ci !== null && p.ci <= p.e + 1e-9), 'H2 scan: FCI is below the Hartree-Fock energy at every distance');
  near(sc[sc.length - 1].ci, -0.9331638, 2e-3, 'H2 at 6 A: FCI approaches two hydrogen atoms');
  ok(sc[sc.length - 1].ci < F.scan(F.parseXYZ('H 0 0 0\nH 0 0 0.74'), 0, 1, { ...S('fci'), breakSymmetry: false }, 0, 1, 6, 6.001, 3)[0].e - 0.2, 'RHF at 6 A is more than 0.2 Eh above the FCI curve');
  const m = F.scanMinimum(sc.map((p) => ({ ...p })), 'ci'); ok(m && Math.abs(m.R - 0.74) < 0.05, `FCI curve minimum near 0.74 A (got ${m && m.R.toFixed(3)})`); }
// limits are explained, not thrown
{ const r = F.calculate(F.parseXYZ('C 0 0 0\nC 0 0 1.2\nH 0 0 -1.06\nH 0 0 2.26'), 0, 1, S('fci')); ok(!r.ci.ok && /limited to 10 active/.test(r.ci.reason), 'acetylene full CI (12 orbitals) is refused with the reason: ' + (r.ci.reason ?? ''));
  const b = F.calculate(F.parseXYZ('C 0 0 0\nC 0 0 1.2\nH 0 0 -1.06\nH 0 0 2.26'), 0, 1, S('cisd', true)); ok(b.ci.ok && b.ci.energy < b.scf.energy, 'acetylene CISD with frozen core runs (' + b.ci.ndet + ' determinants)');
  const o = F.calculate(F.parseXYZ('H 0 0 0'), 0, 2, { ...S('fci'), method: 'UHF' }); ok(!o.ci.ok && /closed-shell/.test(o.ci.reason), 'open shell is refused with a message');
  ok(ciSize(7, 5, Infinity) === 441 && ciSize(2, 1, Infinity) === 4, 'determinant counts: water STO-3G 441, H2 4'); }
console.log(fails ? `${fails} of ${n} FAILED` : `all ${n} passed`); process.exit(fails ? 1 : 0);
