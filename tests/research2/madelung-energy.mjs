// Madelung energy: checks against an independent numpy/scipy Ewald sum (madelung-energy.ref.json, made by a scratch script with different splitting parameters and cutoffs) and the known Madelung constants.
import { readFileSync } from 'node:fs';
import * as M from '../../src/lib/sci/madelung-energy.ts';
const R = JSON.parse(readFileSync(new URL('./madelung-energy.ref.json', import.meta.url), 'utf8'));
let fails = 0;
const check = (ok, msg) => { if (!ok) fails++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); };
const P = (id) => M.PRESETS.find((p) => p.id === id).structure;
for (const id of ['nacl', 'cscl', 'zns', 'caf2', 'rutile', 'wurtzite']) {
  const a = M.analyse(P(id)); const rel = Math.abs(a.eFu / R[id] - 1);
  check(rel < 1e-10, `${id}: energy per formula unit ${a.eFu.toFixed(6)} eV equals the independent Ewald sum ${R[id].toFixed(6)} (relative difference ${rel.toExponential(1)})`);
}
{ const a = M.analyse(P('nacl')); check(Math.abs(a.M - 1.7475645946) < 1e-9, `NaCl Madelung constant ${a.M.toFixed(10)} = 1.7475645946`); }
{ const a = M.analyse(P('cscl')); check(Math.abs(a.M - 1.762675) < 1e-6, `CsCl Madelung constant ${a.M.toFixed(6)} = 1.762675`); }
{ const a = M.analyse(P('zns')); check(Math.abs(a.M - 1.6381) < 1e-4, `zinc blende Madelung constant ${a.M.toFixed(5)} = 1.6381`); }
{ const a = M.analyse(P('caf2')); check(Math.abs(a.M - 2.51939) < 1e-5, `fluorite Madelung constant ${a.M.toFixed(5)} = 2.51939`); }
{ // ideal wurtzite c/a = sqrt(8/3), u = 3/8 has M = 1.6413
  const a0 = 3.8, c0 = a0 * Math.sqrt(8 / 3);
  const st = { cell: { a: a0, b: a0, c: c0, alpha: 90, beta: 90, gamma: 120 }, sites: [{ label: 'Zn', q: 2, frac: [1 / 3, 2 / 3, 0] }, { label: 'Zn', q: 2, frac: [2 / 3, 1 / 3, 0.5] }, { label: 'S', q: -2, frac: [1 / 3, 2 / 3, 0.375] }, { label: 'S', q: -2, frac: [2 / 3, 1 / 3, 0.875] }] };
  const a = M.analyse(st); check(Math.abs(a.M - 1.6413) < 2e-4, `ideal wurtzite Madelung constant ${a.M.toFixed(5)} = 1.6413 (tabulated)`); }
{ const e1 = M.ewald(P('rutile'), { alpha: 0.5 }), e2 = M.ewald(P('rutile'), { alpha: 1.1 }); check(Math.abs(e1.energy / e2.energy - 1) < 1e-10, 'rutile energy does not depend on the Ewald splitting parameter'); }
{ // scaling: energy goes as 1/length, and as charge squared
  const s = P('nacl'); const e1 = M.ewald(s).energy; const big = { cell: { ...s.cell, a: 2 * s.cell.a, b: 2 * s.cell.b, c: 2 * s.cell.c }, sites: s.sites };
  check(Math.abs(M.ewald(big).energy * 2 / e1 - 1) < 1e-10, 'doubling the cell halves the energy');
  const q2 = { cell: s.cell, sites: s.sites.map((x) => ({ ...x, q: 2 * x.q })) }; check(Math.abs(M.ewald(q2).energy / e1 - 4) < 1e-9, 'doubling every charge quadruples the energy'); }
{ const c = M.ewald({ cell: { a: 3, b: 3, c: 3, alpha: 90, beta: 90, gamma: 90 }, sites: [{ label: 'X', q: 1, frac: [0, 0, 0] }] }); check(Math.abs(c.eV / R.charged - 1) < 1e-9 && Math.abs(c.energy * 3 + 1.4186487) < 1e-6, `one point charge per cubic cell (jellium): ${(c.energy * 3).toFixed(6)} q^2/a = -1.418649 (half the Wigner constant 2.837297)`); }
{ const a = M.analyse(P('nacl')), uEl = M.electrostaticKJ(a.eFu);
  check(Math.abs(M.bornLande(uEl, 8) - uEl * 0.875) < 1e-9 && Math.abs(M.bornMayer(uEl, a.r0) / uEl - (1 - 0.345 / 2.82)) < 1e-12, 'Born-Lande and Born-Mayer factors');
  check(Math.abs(M.kapustinskii(2, 1, 1, 2.83) + 746.2) < 1.0, `Kapustinskii for NaCl ${M.kapustinskii(2, 1, 1, 2.83).toFixed(1)} kJ/mol`);
  check(M.bornExponent(['Ne', 'Ar']) === 8, 'Born exponent of Na+ (Ne core) and Cl- (Ar core) is 8');
  const b = M.PRESETS[0].cycle; check(Math.abs(M.latticeFromCycle(b) + 787.6) < 1e-9 && Math.abs(M.formationFromLattice(b, M.latticeFromCycle(b)) - b.dHf) < 1e-9, 'Born-Haber cycle closes: NaCl lattice enthalpy -787.6 kJ/mol'); }
// edge cases
{ let msg = ''; try { M.analyse({ cell: { a: 3, b: 3, c: 3, alpha: 10, beta: 170, gamma: 90 }, sites: [] }); } catch (e) { msg = e.message; } check(msg.includes('parallelepiped'), 'impossible cell gives a friendly error'); }
{ const r = M.parseSites('Na 1 0 0 0\nCl -1 1/2 0.5 1/2\nbad line'); check(r.error.startsWith('Line 3'), 'bad site line is reported with its number'); const ok = M.parseSites('Na 1 0 0 0\nCl -1 1/3 2/3 1/2'); check(!ok.error && Math.abs(ok.sites[1].frac[0] - 1 / 3) < 1e-15, 'fractions such as 1/3 are read'); }
{ const a = M.analyse({ cell: { a: 4, b: 4, c: 4, alpha: 90, beta: 90, gamma: 90 }, sites: [{ label: 'A', q: 1, frac: [0, 0, 0] }, { label: 'B', q: 1, frac: [0.5, 0.5, 0.5] }] }); check(a.warnings.some((w) => w.includes('net charge')), 'a charged cell warns about the background'); }
if (fails) { console.log(`${fails} FAILED`); process.exit(1); } else console.log('ALL PASS');
