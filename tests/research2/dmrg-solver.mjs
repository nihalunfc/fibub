// Checks for src/lib/sci/dmrg-solver.ts: exact diagonalisation (src/lib/sci/spin-chains.ts, itself checked against numpy) at small L, the free-fermion
// transverse-field Ising energy, the exact AKLT state, Bethe's Heisenberg energy, the Haldane gap trend, central charges. Run with `node tests/research2/dmrg-solver.mjs`.
import * as D from '../../src/lib/sci/dmrg-solver.ts';
import { analyse, entropyCuts, makeBasis, buildH, lowest } from '../../src/lib/sci/spin-chains.ts';
let fails = 0;
const ok = (c, msg) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${msg}`); if (!c) fails++; };
const near = (a, b, tol, msg) => ok(Math.abs(a - b) <= tol, `${msg} (got ${a}, want ${b}, tol ${tol})`);
const solve = (m, chi, sweeps, sector) => { const dm = new D.Dmrg(m, { chi, sweeps, sector }); dm.run(); return { dm, me: D.measure(dm) }; };
// 1 exact diagonalisation
{ const m = D.dmodel(0.5, 12, { Jx: 1, Jy: 1, Jz: 1 }); const { me, dm } = solve(m, 64, 7); near(me.energy, analyse(m, {}).e0, 1e-8, 'Heisenberg L=12, chi=64 matches exact diagonalisation');
  const ed = analyse({ ...m }, { ent: true }); let dS = 0; for (let i = 0; i < 11; i++) dS = Math.max(dS, Math.abs(me.entropy[i] - ed.ent[i])); near(dS, 0, 1e-6, 'entanglement entropy of every cut matches exact diagonalisation'); }
{ const m = D.dmodel(0.5, 10, { Jx: 1, Jy: 1, Jz: 0.5, J2: 0.3, hz: 0.2 }); const { me } = solve(m, 64, 8); near(me.energy, analyse(m, {}).e0, 1e-8, 'XXZ + J2 + field, L=10 matches exact diagonalisation'); }
{ const m = D.dmodel(1, 8, { Jx: 1, Jy: 1, Jz: 1, D: 0.4 }); const { me } = solve(m, 128, 8); near(me.energy, analyse(m, {}).e0, 1e-8, 'spin-1 chain with D, L=8 matches exact diagonalisation'); }
{ const m = D.dmodel(0.5, 12, { Jx: 0, Jy: 0, Jz: -4, hx: -2 }); const { me } = solve(m, 96, 8); near(me.energy, analyse(m, {}).e0, 1e-7, 'transverse-field Ising (no Sz symmetry), L=12 matches exact diagonalisation'); near(D.tfimOpenExact(12, 1, 1), analyse(m, {}).e0, 1e-9, 'free-fermion formula matches exact diagonalisation at L=12'); }
// 2 free fermions at L = 60
{ const { me } = solve(D.dmodel(0.5, 60, { Jz: -4, hx: -2 }), 32, 6); near(me.energy, D.tfimOpenExact(60, 1, 1), 5e-8, 'critical transverse-field Ising, L=60, chi=32: free-fermion energy'); ok(me.central && Math.abs(me.central.c - 0.5) < 0.06, `central charge of the critical Ising chain is about 1/2 (fit ${me.central?.c.toFixed(3)})`); }
{ const { me } = solve(D.dmodel(0.5, 60, { Jz: -4, hx: -3.2 }), 24, 6); near(me.energy, D.tfimOpenExact(60, 1, 1.6), 1e-9, 'Ising paramagnet g=1.6, L=60: free-fermion energy'); }
// 3 AKLT
{ const { me, dm } = solve(D.dmodel(1, 24, { Jx: 1, Jy: 1, Jz: 1, bq: 1 / 3 }), 8, 5); near(me.energy, -(2 / 3) * 23, 1e-9, 'AKLT chain energy is exactly -2/3 per bond'); }
{ const m = D.dmodel(1, 24, { Jx: 1, Jy: 1, Jz: 1, bq: 1 / 3 }); const { dm } = solve(m, 8, 5); const z = D.correlation(dm.mps, 1, 12, 'zz'), s = D.correlation(dm.mps, 1, 12, 'string');
  near(z[13], -4 / 9, 1e-6, 'AKLT <Sz Sz> at distance 1 is -4/9'); near(z[14], 4 / 27, 1e-6, 'AKLT <Sz Sz> at distance 2 is +4/27'); near(s[17], -4 / 9, 1e-6, 'AKLT string order is -4/9 at distance 5'); near(z[12], 2 / 3, 1e-9, '<Sz^2> = 2/3 for the AKLT state'); }
// 4 Heisenberg bulk energy and entropy
{ const { me } = solve(D.dmodel(0.5, 48, { Jx: 1, Jy: 1, Jz: 1 }), 32, 6); near(me.bulk, 0.25 - Math.log(2), 5e-4, 'Heisenberg bulk bond energy tends to 1/4 - ln 2 = -0.4431'); ok(me.central && Math.abs(me.central.c - 1) < 0.15, `Heisenberg central charge about 1 (fit ${me.central?.c.toFixed(3)})`); near(me.szTot, 0, 1e-9, 'total Sz is 0'); }
// 5 Haldane gap trend (difference of the Sz = 2 and Sz = 1 sectors, which removes the edge spins)
{ const gap = (L) => { const e = (M) => solve(D.dmodel(1, L, { Jx: 1, Jy: 1, Jz: 1 }), 28, 5, M).me; const a = e(1), b = e(2); near(a.szTot, 1, 1e-6, `L=${L}: sector Sz=1 respected`); return b.energy - a.energy; };
  const g16 = gap(16), g24 = gap(24); ok(g24 < g16 && g24 > 0.41, `Haldane gap falls with L: ${g16.toFixed(4)} (L=16), ${g24.toFixed(4)} (L=24), above 0.41`);
  const ext = g24 - ((g16 - g24) / (1 / 256 - 1 / 576)) / 576; near(ext, 0.41, 0.045, `1/L^2 extrapolation of the gap is close to 0.41 (${ext.toFixed(3)})`); }
// 6 string order of the Heisenberg spin-1 chain
{ const { dm } = solve(D.dmodel(1, 32, { Jx: 1, Jy: 1, Jz: 1 }), 24, 6); const s = D.correlation(dm.mps, 1, 8, 'string'); near(s[22], -0.3743, 0.02, 'spin-1 Heisenberg string order tends to -0.3743'); }
// 7 edge cases
ok(D.validate(D.dmodel(0.5, 2, { Jz: 1 }), 16, 4) !== '', 'L=2 gives a message'); ok(D.validate(D.dmodel(0.5, 20, {}), 16, 4).includes('zero'), 'all couplings zero gives a message'); ok(D.validate(D.dmodel(0.5, 20, { Jz: 1 }), 1, 4) !== '', 'chi=1 gives a message');
ok((() => { try { new D.Dmrg(D.dmodel(0.5, 10, { Jx: 1, Jy: 1, Jz: 1 }), { chi: 8, sweeps: 2, sector: 0.5 }); return false; } catch (e) { return /Sz/.test(e.message); } })(), 'an impossible total Sz gives a message');
ok((() => { try { new D.Dmrg(D.dmodel(0.5, 10, { Jx: 1, Jy: 1, Jz: 1, D: 1 }), { chi: 8, sweeps: 2 }); return false; } catch (e) { return /spin 1/.test(e.message); } })(), 'D for spin 1/2 gives a message');
process.exit(fails ? 1 : 0);
