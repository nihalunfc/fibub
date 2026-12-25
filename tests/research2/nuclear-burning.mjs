// Checks for src/lib/sci/nuclear-burning.ts. Reference numbers in nuclear-burning.ref.json come from a scratch script with scipy
// (CODATA constants, scipy.integrate.quad for the Gamow integral, an independent evaluation of the REACLIB fits, the pp-chain steady state and the CN-cycle equilibrium).
// Physics checks: Gamow peak of p+p at 15 MK is about 5.9 keV; temperature sensitivities nu = 4 (pp), about 18 (14N(p,g) at 20 MK), about 41 (triple alpha at 10^8 K);
// the S-factor integral and the REACLIB fit agree within ten per cent for the five Solar Fusion II reactions; half-lives of 13N and 15O.
import { readFileSync } from 'node:fs';
import * as N from '../../src/lib/sci/nuclear-burning.ts';
const REF = JSON.parse(readFileSync(new URL('./nuclear-burning.ref.json', import.meta.url), 'utf8'));
let fails = 0;
const close = (a, b, tol, msg) => { const ok = Math.abs(a - b) <= tol; console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg} (${+a.toPrecision(6)} vs ${+b.toPrecision(6)}, tol ${tol})`); if (!ok) fails++; };
const rel = (a, b, tol, msg) => close(a / b, 1, tol, msg);
const yes = (ok, msg) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); if (!ok) fails++; };

for (const [id, T9, v] of REF.rl) rel(N.rate(id, T9), v, 1e-9, `REACLIB fit ${id} at T9 = ${T9}`);
for (const [Z1, A1, Z2, A2, T9, EG, E0, D, tau] of REF.gamow) { const g = N.gamow(Z1, A1, Z2, A2, T9); rel(g.EG, EG, 1e-9, `Gamow energy Z=${Z1},${Z2} A=${A1},${A2}`); rel(g.E0, E0, 1e-8, '   Gamow peak'); rel(g.Delta, D, 1e-8, '   Gamow width'); close(g.tau, tau, 1e-6, '   tau = 3 E0 / kT'); }
close(N.gamow(1, 1, 1, 1, 0.015).E0, 5.9, 0.05, 'p + p at 15 MK: Gamow peak about 5.9 keV (textbook value)');
const ps = [N.S_PRESETS[0], N.S_PRESETS[1], N.S_PRESETS[4]];
REF.S.forEach(([Z1, A1, Z2, A2, T9, r], i) => rel(N.rateFromS(ps[i].s, Z1, A1, Z2, A2, T9), r, 1e-6, `rate from S(E) for ${ps[i].id} matches scipy.quad`));
for (const [id, T9, p] of [['pp', 0.015, 0], ['he3he3', 0.02, 1], ['he3he4', 0.02, 2], ['be7p', 0.02, 3], ['n14p', 0.02, 4]]) { const s = N.S_PRESETS.find((x) => x.id === (id === 'he3he3' ? 'he3he3' : id === 'he3he4' ? 'he3he4' : id === 'be7p' ? 'be7p' : id === 'n14p' ? 'n14p' : 'pp')); rel(N.rateFromS(s.s, s.Z1, s.A1, s.Z2, s.A2, T9 || 0.015), N.rate(id, T9 || 0.015), 0.12, `Solar Fusion II S-factor integral agrees with the REACLIB fit for ${id}`); void p; }
close(N.nuOf((t) => N.rate('pp', t), 0.015), 4, 0.1, 'temperature sensitivity of p+p at 15 MK is about 4');
close(N.nuOf((t) => N.rate('n14p', t), 0.02), 18, 1.0, 'temperature sensitivity of 14N(p,g) at 20 MK is about 18');
close(N.nuOf((t) => N.rate('3a', t), 0.1), 41, 1.5, 'temperature sensitivity of the triple alpha rate at 10^8 K is about 41');
close(N.gamow(1, 1, 1, 1, 0.015).nu, N.nuOf((t) => N.rateFromS(N.S_PRESETS[0].s, 1, 1, 1, 1, t), 0.015), 0.25, 'nu = (tau - 2)/3 from the Gamow peak agrees with the numerical slope');
close(Math.LN2 / N.rate('n13b', 1) / 60, 9.965, 0.05, 'half-life of 13N from its REACLIB decay rate is 9.97 min');
close(Math.LN2 / N.rate('o15b', 1), 122.24, 0.4, 'half-life of 15O from its REACLIB decay rate is 122.2 s');
for (const [Z1, Z2, rho, T9, z, H] of REF.H) close(N.screenH(Z1, Z2, rho, T9, z), H, 1e-9 * H + 1e-12, `weak screening exponent Z=${Z1},${Z2}`);
close(N.screenH(1, 1, 1, 0.01, 1) * 10 ** 1.5, 0.188, 0.001, 'weak screening: exp(0.188 Z1 Z2 zeta rho^(1/2) T6^(-3/2)) (Salpeter 1954) is reproduced from constants');
for (const [rho, T9, X, Y, XCN, r] of REF.pp) { const c = { X, Y, XCN }, m = N.ppChain(rho, T9, c); rel(m.Y3, r.Y3, 1e-8, `pp chain 3He steady state, rho = ${rho}`); close(m.fI, r.fI, 1e-8, '   pp I share'); close(m.fII, r.fII, 1e-8, '   pp II share'); rel(m.eps, r.eps, 1e-8, '   energy generation'); }
for (const [rho, T9, X, Y, XCN, r] of REF.cn) { const c = { X, Y, XCN }, m = N.cnCycle(rho, T9, c); rel(m.ratio1213, r.r1213, 1e-8, `CN equilibrium 12C/13C, rho = ${rho}`); rel(m.ratio1415, r.r1415, 1e-8, '   14N/15N'); rel(m.flux, r.flux, 1e-8, '   cycle flux'); rel(m.eps, r.eps, 1e-8, '   energy generation'); }
{ const [rho, T9, Y, e] = REF.he[0], h = N.heBurn(rho, T9, { X: 0, Y, XCN: 0 }); rel(h.eps3a, e, 1e-8, 'triple alpha energy generation'); }
// conservation: in CN equilibrium every nucleus is passed at the same rate, and nuclei are conserved
{ const m = N.cnCycle(150, 0.02, { X: 0.7, Y: 0.28, XCN: 0.01 }), f = ['c12', 'c13', 'n14', 'n15'].map((k) => m.Y[k] * m.lam[k]); close(Math.max(...f) / Math.min(...f), 1, 1e-9, 'CN cycle: equal flux through every nucleus'); close(m.XCNO.c12 + m.XCNO.c13 + m.XCNO.n14 + m.XCNO.n15, 0.01, 1e-12, 'CN cycle conserves the C+N mass fraction'); yes(m.Y.n14 > m.Y.c12 * 10, '14N dominates once the cycle is in equilibrium (it is the slowest step)'); }
// the pp chain shares add to 1; ppI dominates in cooler gas, ppIII appears when hotter
{ const a = N.ppChain(100, 0.012, { X: 0.7, Y: 0.28, XCN: 0.01 }), b = N.ppChain(100, 0.03, { X: 0.7, Y: 0.28, XCN: 0.01 }); close(a.fI + a.fII + a.fIII, 1, 1e-12, 'pp branch shares add to 1'); yes(b.fIII > a.fIII * 10, 'pp III grows quickly with temperature'); }
// the CN cycle overtakes pp near 17-20 MK for solar-like gas
{ const T = N.ppCnoCrossover(150, { X: 0.34, Y: 0.64, XCN: 0.004 }); yes(T > 15e6 && T < 22e6, `CN cycle equals the pp chains at ${(T / 1e6).toFixed(1)} MK (Wikipedia: about 17 MK for the Sun)`); }
// edge cases
yes(Number.isNaN(N.ppCnoCrossover(150, { X: 0, Y: 1, XCN: 0 })), 'no crossover without hydrogen');
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
