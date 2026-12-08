// Checks for src/lib/sci/nuclear-pairing.ts against numpy/scipy: exact diagonalisation of the pairing Hamiltonian in the full Fock space
// (Jordan-Wigner, broken pairs included for odd N), the seniority formula, the BCS gap equations (scipy fsolve) and mass staggering identities.
// Run with `node tests/research2/nuclear-pairing.mjs`.
import * as P from '../../src/lib/sci/nuclear-pairing.ts';
let fails = 0;
const ok = (c, msg) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${msg}`); if (!c) fails++; };
const near = (a, b, tol, msg) => ok(Math.abs(a - b) <= tol, `${msg} (got ${a}, want ${b})`);
const eq6 = P.equalLevels(6, 1), mix = [{ e: 0, om: 2 }, { e: 1.3, om: 1 }, { e: 2.1, om: 2 }];
// exact: full Fock-space ED in python (numpy), same Hamiltonian
near(P.exactN(eq6, 6, 0.5).E, 6.8015279710089, 1e-9, 'six equally spaced levels, 3 pairs, G = 0.5');
near(P.exactN(eq6, 5, 0.5).E, 5.204985512847033, 1e-9, 'odd N = 5 (one blocked level) matches the full Fock-space ground state');
near(P.exactN(mix, 6, 0.4).E, 0.8961657553433646, 1e-9, 'levels with Omega = 2, 1, 2 and N = 6');
near(P.exactN(mix, 5, 0.4).E, 0.31755340297842266, 1e-9, 'Omega = 2, 1, 2 with N = 5');
near(P.exactN(mix, 4, 0.9).E, -4.002030839752647, 1e-9, 'Omega = 2, 1, 2, N = 4, G = 0.9');
near(P.exactN(P.equalLevels(8, 1), 8, 0.1).E, 15.571755416694451, 1e-9, 'eight levels, N = 8, G = 0.1 (internal reference)');
// G = 0 gives the filled levels; one pair on one level of degeneracy Omega gives -G Omega
near(P.exactN(eq6, 6, 0).E, 2 * (0.5 + 1.5 + 2.5), 1e-12, 'G = 0 fills the lowest levels');
near(P.exactN([{ e: 0, om: 5 }], 2, 1).E, -5, 1e-12, 'one pair in a level with Omega = 5 has energy -G Omega');
// seniority: E = -(G/4)(n-v)(2j+3-n-v), checked against the Fock-space spectra
const sen = (j2, n) => P.seniority(j2, n, 1);
near(sen(3, 2).find((x) => x.v === 0).E, -2, 1e-12, 'j = 3/2, n = 2, v = 0 energy -2 G (Fock space)');
near(sen(5, 4).find((x) => x.v === 2).E, -1, 1e-12, 'j = 5/2, n = 4, v = 2 energy -G (Fock space)');
near(sen(5, 4).find((x) => x.v === 0).E, -4, 1e-12, 'j = 5/2, n = 4, v = 0 energy -4 G (Fock space)');
ok(JSON.stringify(sen(9, 2).find((x) => x.v === 2).J2) === '[4,8,12,16]', 'j = 9/2, v = 2 holds J = 2, 4, 6, 8');
{ const s = sen(9, 4); const dim = s.reduce((a, l) => a + l.J2.reduce((b, J2) => b + J2 + 1, 0), 0); ok(dim === 210, `j = 9/2, n = 4: the multiplets hold all C(10,4) = 210 states (got ${dim})`); }
{ const s = sen(15, 6); const dim = s.reduce((a, l) => a + l.J2.reduce((b, J2) => b + J2 + 1, 0), 0); ok(dim === 8008, `j = 15/2, n = 6: all C(16,6) = 8008 states (got ${dim})`); }
// BCS: scipy fsolve of the gap and number equations (no self-energy) for eight levels, N = 8
{ const lv = P.equalLevels(8, 1), b = P.bcs(lv, 8, 0.5, false), c = P.bcs(lv, 8, 0.8, false);
  near(b.delta, 1.10449404, 1e-6, 'BCS gap, G = 0.5 (scipy fsolve)'); near(c.delta, 2.50167097, 1e-6, 'BCS gap, G = 0.8 (scipy fsolve)');
  near(b.lambda, 4, 1e-6, 'BCS chemical potential at half filling is the middle of the spectrum');
  near(b.v2.reduce((a, v, i) => a + 2 * v, 0), 8, 1e-8, 'BCS conserves the average particle number');
  ok(P.bcs(lv, 8, 0.1, false).delta === 0, 'BCS gap is zero below the critical coupling'); }
// variational ordering: exact <= projected BCS <= HF-like value, and PBCS close to exact
{ const lv = P.equalLevels(8, 1), G = 0.5, ex = P.exactN(lv, 8, G).E, b = P.bcs(lv, 8, G), pb = P.pbcs(lv, 4, G, b);
  ok(pb.E >= ex - 1e-9 && pb.E < ex + 0.1, `number-projected BCS lies just above the exact energy (${pb.E} vs ${ex})`); ok(pb.E < b.E, 'projection lowers the BCS energy'); }
// critical coupling exists and the exact gap is nonzero where BCS says zero (finite-size)
{ const lv = P.equalLevels(8, 1), g = P.criticalG(lv, 8, 2); ok(g !== null && g > 0.3 && g < 0.5, `BCS gap turns on near G = ${g}`); }
// odd-even staggering
{ const rows = []; for (let N = 10; N <= 20; N++) rows.push({ Z: 20, N, M: 3.0 * N + 0.1 * N * N - 1.5 * (N % 2 === 0 ? 1 : 0) });
  const s = P.stagger(rows, 'N'); const mid = s.find((x) => x.N === 15), ev = s.find((x) => x.N === 14);
  near(mid.d3, 1.5 - 0.1, 1e-9, 'Delta3 = bonus minus half the smooth curvature (0.2/2) at odd N'); near(ev.d3, 1.5 + 0.1, 1e-9, 'Delta3 = bonus plus half the curvature at even N');
  near(ev.d5, 1.5, 1e-9, 'Delta5 removes the smooth curvature and returns the bonus 1.5'); }
{ const { rows } = P.parseMasses('# Z N B\n50 70 1000\n50 71 1004\n50 72 1010\n', 'binding', 'MeV'); ok(rows.length === 3 && rows[1].M === -1004, 'binding energies become masses M = -B'); }
{ const { rows, skipped } = P.parseMasses('Z N x\n50 70 abc\n', 'excess', 'keV'); ok(rows.length === 0 && skipped === 2, 'bad lines are skipped and counted'); }
try { P.exactN(eq6, 20, 1); ok(false, 'too many particles must throw'); } catch (e) { ok(/hold up to 12/.test(e.message), 'too many particles gives a friendly message'); }
try { P.parseLevels('1.0 0.5'); ok(false, 'bad Omega must throw'); } catch (e) { ok(/Omega/.test(e.message), 'bad pair degeneracy gives a friendly message'); }
process.exit(fails ? 1 : 0);
