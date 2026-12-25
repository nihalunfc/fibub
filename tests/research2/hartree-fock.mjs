// Checks for src/lib/sci/hartree-fock.ts against an independent numpy/scipy implementation (recursive McMurchie-Davidson with scipy's incomplete gamma
// function for the Boys function, plain damped SCF), plus textbook values and invariances. Run with `node tests/research2/hartree-fock.mjs`.
import * as F from '../../src/lib/sci/hartree-fock.ts';
import { readFileSync } from 'node:fs';
const ref = JSON.parse(readFileSync(new URL('./hartree-fock.ref.json', import.meta.url)));
let fails = 0;
const ok = (c, msg) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${msg}`); if (!c) fails++; };
const near = (a, b, tol, msg) => ok(Math.abs(a - b) <= tol, `${msg} (got ${a}, want ${b})`);
const run = (xyz, ch, m, method, o = {}) => F.calculate(F.parseXYZ(xyz), ch, m, { method, mp2: true, frozenCore: false, breakSymmetry: false, ...o });
// 1 every reference molecule: energy, MP2, dipole, Mulliken charges, orbital energies, <S^2>
for (const [name, r] of Object.entries(ref)) {
  const c = r.case, res = run(c.xyz, c.charge, c.mult, c.uhf ? 'UHF' : 'RHF', { breakSymmetry: c.brk });
  near(res.scf.energy, r.E, 5e-8, `${name}: ${res.method} energy (${r.nbf} basis functions)`);
  near(res.e2, r.e2, 5e-7, `${name}: MP2 correlation energy`);
  near(res.props.dipoleDebye, r.dipole_debye, 5e-5, `${name}: dipole moment (debye)`);
  near(Math.max(...res.props.mulliken.map((q, i) => Math.abs(q - r.mulliken[i]))), 0, 2e-7, `${name}: Mulliken charges`);
  near(Math.max(...r.eps_a.map((e, i) => Math.abs(e - res.scf.epsA[i]))), 0, 2e-6, `${name}: orbital energies`);
  if (r.s2 !== undefined) near(res.scf.s2, r.s2, 5e-6, `${name}: <S^2>`);
  near(res.scf.enuc, r.enuc, 1e-10, `${name}: nuclear repulsion`);
}
// 2 textbook values
near(F.calculate(F.parseXYZ('H 0 0 0\nH 0 0 1.4', 'bohr'), 0, 1, { method: 'RHF', mp2: false, frozenCore: false, breakSymmetry: false }).scf.energy, -1.1167143, 2e-7, 'H2 at 1.4 bohr: -1.1167143');
near(F.calculate(F.parseXYZ('He 0 0 0\nH 0 0 1.4632', 'bohr'), 1, 1, { method: 'RHF', mp2: false, frozenCore: false, breakSymmetry: false }).scf.energy, -2.841836, 5e-6, 'HeH+ at 1.4632 bohr: -2.84184');
near(run('H 0 0 0', 0, 2, 'UHF').scf.energy, -0.4665819, 1e-7, 'hydrogen atom in STO-3G: -0.46658');
near(run('He 0 0 0', 0, 1, 'RHF').scf.energy, -2.8077840, 1e-6, 'helium atom in STO-3G: -2.80778');
// 3 invariances: translation, rotation (tests the p-function integrals), atom order
{ const A = run('O 0 0 0.1173\nH 0 0.7572 -0.4764\nH 0 -0.7572 -0.4764', 0, 1, 'RHF'), e0 = A.scf.energy;
  const th = 0.7, c = Math.cos(th), s = Math.sin(th), rot = (x, y, z) => [x * c - z * s + 0.4, y + 0.3, x * s + z * c - 0.2].map((v) => v.toFixed(6)).join(' ');
  const B = run(`O ${rot(0, 0, 0.1173)}\nH ${rot(0, 0.7572, -0.4764)}\nH ${rot(0, -0.7572, -0.4764)}`, 0, 1, 'RHF');
  near(B.scf.energy, e0, 1e-7, 'rotating and translating water leaves the energy unchanged'); near(B.props.dipoleDebye, A.props.dipoleDebye, 1e-5, 'and the dipole length');
  const C = run('H 0 -0.7572 -0.4764\nO 0 0 0.1173\nH 0 0.7572 -0.4764', 0, 1, 'RHF'); near(C.scf.energy, e0, 1e-8, 'atom order does not matter'); near(A.e2, C.e2, 1e-8, 'MP2 does not depend on atom order'); }
// 4 properties and methods
{ const r = run('H 0 0 0\nH 0 0 0.74', 0, 1, 'RHF'), u = run('H 0 0 0\nH 0 0 0.74', 0, 1, 'UHF'); near(u.scf.energy, r.scf.energy, 1e-8, 'UHF equals RHF for a closed-shell molecule near equilibrium'); near(u.scf.s2, 0, 1e-6, 'and has <S^2> = 0'); near(u.e2, r.e2, 1e-8, 'UMP2 equals RMP2 for the same closed-shell case'); }
{ const r = run('H 0 0 0\nH 0 0 3.0', 0, 1, 'RHF'), u = run('H 0 0 0\nH 0 0 3.0', 0, 1, 'UHF', { breakSymmetry: true }); ok(u.scf.energy < r.scf.energy - 0.05, `stretched H2: broken-symmetry UHF (${u.scf.energy.toFixed(4)}) is far below RHF (${r.scf.energy.toFixed(4)})`); near(u.scf.energy, 2 * -0.4665819, 2e-3, 'stretched UHF approaches two hydrogen atoms'); }
{ const w = run('O 0 0 0.1173\nH 0 0.7572 -0.4764\nH 0 -0.7572 -0.4764', 0, 1, 'RHF'), fc = run('O 0 0 0.1173\nH 0 0.7572 -0.4764\nH 0 -0.7572 -0.4764', 0, 1, 'RHF', { frozenCore: true }); ok(fc.e2 > w.e2 && fc.e2 < 0, `frozen-core MP2 (${fc.e2.toFixed(6)}) is smaller in size than all-electron (${w.e2.toFixed(6)})`); near(w.props.mulliken.reduce((a, b) => a + b, 0), 0, 1e-9, 'Mulliken charges add up to the net charge'); }
{ const sc = F.scan(F.parseXYZ('H 0 0 0\nH 0 0 0.74'), 0, 1, { method: 'RHF', mp2: false, frozenCore: false, breakSymmetry: false }, 0, 1, 0.5, 1.1, 13), m = F.scanMinimum(sc); ok(m && Math.abs(m.R - 0.712) < 0.02, `H2 scan minimum near 0.712 A (got ${m && m.R.toFixed(4)})`); }
// 5 errors
for (const [xyz, ch, mu, want] of [['H 0 0 0\nH 0 0 0.74', 0, 2, 'cannot have spin multiplicity'], ['Na 0 0 0', 0, 1, 'not an element'], ['H 0 0 0\nH 0 0 0', 0, 1, 'on top of each other'], ['H 0 0', 0, 1, 'symbol x y z'], ['H 0 0 0', 1, 1, 'no electrons'], ['H 0 0 0\nH 0 0 abc', 0, 1, 'numbers']]) {
  let msg = ''; try { run(xyz, ch, mu, 'RHF'); } catch (e) { msg = e.message; } ok(msg.includes(want), `error "${msg}"`); }
{ let msg = ''; try { run('C 0 0 0\nC 0 0 1.3\nC 0 0 2.6\nC 0 0 3.9\nC 0 0 5.2\nC 0 0 6.5\nC 0 0 7.8', 0, 1, 'RHF'); } catch (e) { msg = e.message; } ok(msg.includes('limited to'), `too many basis functions: ${msg}`); }
if (fails) { console.log(`${fails} FAILED`); process.exit(1); } console.log('all passed');
