// Checks for src/lib/sci/kondo-impurity.ts against numpy (independent Jordan-Wigner Fock-space diagonalisation of the Anderson impurity
// on a Wilson chain, with and without the impurity interaction), a numerical saddle point of the slave-boson energy (scipy quad + fsolve),
// and exact analytic limits (Anderson's U = pi Gamma boundary, Schrieffer-Wolff and Haldane at the symmetric point, Hamann's formula).
// Run with `node tests/research2/kondo-impurity.mjs`.
import * as K from '../../src/lib/sci/kondo-impurity.ts';
let fails = 0;
const ok = (c, msg) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${msg}`); if (!c) fails++; };
const near = (a, b, tol, msg) => ok(Math.abs(a - b) <= tol, `${msg} (got ${a}, want ${b})`);
// ED, 4 sites (impurity + 3 bath), eps_d = -0.5, U = 1, Gamma = 0.1, D = 5, Lambda = 2
{ const c = K.makeChain(-0.5, 1, 0.1, 5, 2, 3), g = K.groundState(c);
  near(g.E0, -8.155875310391147, 1e-9, 'ED ground-state energy of the 4-site Anderson chain'); near(g.nd, 1, 1e-9, 'impurity occupation is 1 at the symmetric point');
  near(g.double, 0.16702935748288716, 1e-9, 'double occupancy'); near(g.szCorr[1], -0.07559367155255368, 1e-9, '<Sz_d Sz_1> (antiferromagnetic screening)');
  near(g.szCorr[0], 0.1664853212585568, 1e-9, '<Sz_d Sz_d>'); near(g.gapS, 0.4781485147726876, 1e-9, 'singlet-triplet gap'); ok(g.singlet, 'ground state is a singlet');
  const th = K.thermo(c, [0.05, 0.5]);
  near(th.chiImp[0], 0.025985753423067724, 1e-9, 'impurity susceptibility chi_imp at T = 0.05 (full spectrum)'); near(th.chiImp[1], 0.09421227936166171, 1e-9, 'chi_imp at T = 0.5');
  near(th.sImp[0], 0.03179365617569211, 1e-9, 'impurity entropy at T = 0.05'); near(th.sImp[1], -0.06543789578792492, 1e-9, 'impurity entropy at T = 0.5'); }
// Wilson hoppings approach the asymptote (1/2)(1 + 1/Lambda) Lambda^(-n/2) D (Bulla, Costi and Pruschke 2008, Eq. 32)
{ const t = K.wilsonHoppings(1, 2, 30); near(t[29] / (0.5 * 1.5 * 2 ** (-29 / 2)), 1, 1e-6, 'Wilson hopping tends to its asymptote'); near(t[0], 1.5 * 0.5 / (2 * Math.sqrt(0.5) * Math.sqrt(0.875)), 1e-12, 'first hopping from the closed form'); }
// Anderson's boundary: x = U / (pi Gamma) = 1 at eps_d = -U/2; points on the closed-form curve switch the numerical Hartree-Fock moment on and off
{ const y = -0.3, x = K.hfBoundary(y); ok(!K.hartreeFock(y * x * Math.PI * 0.97, x * Math.PI * 0.97, 1).magnetic && K.hartreeFock(y * x * Math.PI * 1.05, x * Math.PI * 1.05, 1).magnetic, `moment appears across x = ${x} at y = -0.3`); }
near(K.hfBoundary(-0.5), 1, 1e-9, 'Hartree-Fock moment appears at U = pi Gamma at the symmetric point');
ok(K.hartreeFock(-0.5, 5, 0.1).magnetic && !K.hartreeFock(-0.5, 0.1, 0.1).magnetic, 'moment for U >> Gamma, none for U << Gamma');
near(K.hartreeFock(-0.5, 1, 0.1).nd, 1, 1e-9, 'half-filled impurity at the symmetric point');
// Schrieffer-Wolff and Haldane at the symmetric point: rho J = 8 Gamma / (pi U) and the exponent is -1/(rho J) = -pi U / (8 Gamma)
{ const rj = K.rhoJ(-0.5, 1, 0.1), h = K.haldaneTK(-0.5, 1, 0.1); near(rj, 8 * 0.1 / (Math.PI * 1), 1e-12, 'rho J at the symmetric point'); near(h.exponent, -1 / rj, 1e-12, 'Haldane exponent equals -1/(rho J)'); near(h.haldane, Math.sqrt(0.05) * Math.exp(-Math.PI / 0.8), 1e-12, 'Haldane T_K value');
  ok(K.rhoJ(0.5, 1, 0.1) === null && K.haldaneTK(0.5, 1, 0.1) === null, 'no local-moment formulas for a level above the Fermi energy'); }
// slave bosons: numerical saddle point of the band energy (D = 100) agrees to the size of the 1/D corrections
{ const s = K.slaveBoson(-3, 1, 100, 2); near(s.epsF, 0.32976484, 2e-3, 'slave-boson resonance position'); near(s.width, 0.42371621, 2e-3, 'slave-boson resonance width'); near(s.nf + s.r2, 1, 1e-12, 'constraint n_f + r^2 = 1'); near(s.width, 1 * s.r2, 1e-9, 'width = Gamma r^2');
  const a = K.slaveBoson(-6, 1, 100, 2), b = K.slaveBoson(-4, 1, 100, 2); ok(a && b && a.TK < b.TK, 'T_K falls as the level goes deeper'); }
// resistivity
{ near(K.hamann(1, 1, 2, 0.5), 1, 1e-12, 'Hamann: half the unitary value at T = T_K'); ok(K.hamann(1e-6, 1, 2, 0.5) > 1.9 && K.hamann(1e6, 1, 2, 0.5) < 0.1, 'Hamann falls from the unitary limit to zero');
  const p = { rho0: 1, rhoM: 0.3, TK: 1, a: 1e-6, S: 0.5 }, m = K.resistivityMinimum(p); ok(m && m.T > 1 && m.T < 100, `resistivity minimum at T = ${m && m.T}`); ok(K.resistivityMinimum({ ...p, rhoM: 0 }) === null, 'no minimum without the Kondo term'); }
// errors
ok(K.validateChain(-0.5, 1, 0.1, 5, 2, 12) !== '' && K.validateChain(-0.5, 1, 0.1, 5, 1, 4) !== '', 'bad chain length and Lambda give friendly messages');
try { K.thermo(K.makeChain(-0.5, 1, 0.1, 5, 2, 7), [0.1]); ok(false, 'thermo on 8 sites must throw'); } catch (e) { ok(/full spectrum/.test(e.message), 'temperature curve on a long chain gives a friendly message'); }
process.exit(fails ? 1 : 0);
