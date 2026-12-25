// Checks for src/lib/sci/zeeman-stark.ts: Wigner 3j symbols against sympy, hydrogen radial integrals against scipy quad with the exact Laguerre
// wavefunctions, Stark eigenvalues against a numpy diagonalisation of the same basis, the exact first and second-order Stark formulas, the Breit-Rabi
// levels against a full-basis numpy diagonalisation, the Breit-Rabi closed form for J = 1/2, the Lande g-factors and weak-field patterns (tests/research2/zeeman-stark.ref.json).
import { readFileSync } from 'node:fs';
import * as Z from '../../src/lib/sci/zeeman-stark.ts';
const REF = JSON.parse(readFileSync(new URL('./zeeman-stark.ref.json', import.meta.url), 'utf8'));
let fails = 0, n = 0;
const check = (ok, msg) => { n++; if (!ok) fails++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); };
const near = (a, b, t) => Math.abs(a - b) <= t * Math.max(1e-300, Math.abs(b));
// 1. Wigner 3j against sympy
{ let w = 0; for (const [a, v] of REF.w3j) w = Math.max(w, Math.abs(Z.wigner3j(...a) - v)); check(w < 1e-13, `Wigner 3j: ${REF.w3j.length} symbols (integer and half-integer) agree with sympy to ${w.toExponential(1)}`); }
// 2. radial integrals
{ let w = 0; for (const [k, v] of Object.entries(REF.radial)) { const [a, b, c, d] = k.split(',').map(Number); w = Math.max(w, Math.abs(Z.radialR(a, b, c, d, 8) / v - 1)); }
  check(w < 1e-6, `hydrogen radial integrals <n l|r|n' l'> (7 pairs up to n = 6) agree with scipy quad to ${w.toExponential(1)}; <1s|r|2p> = ${Z.radialR(1, 0, 2, 1, 8).toFixed(6)} = 128 sqrt(6)/243`);
  check(near(Z.radialR(1, 0, 2, 1, 8), 128 * Math.sqrt(6) / 243, 1e-6) && near(Z.radialR(3, 1, 3, 2, 8), -1.5 * 3 * Math.sqrt(9 - 4), 1e-6) || near(Z.radialR(3, 1, 3, 2, 8), 1.5 * 3 * Math.sqrt(9 - 4), 1e-6), 'the same-n integral <n l|r|n l+1> = (3/2) n sqrt(n^2 - (l+1)^2)'); }
// 3. Stark eigenvalues against numpy
for (const [k, ev] of Object.entries(REF.stark)) {
  const [nmax, m, F] = k.split(',').map(Number), b = Z.starkBasis(nmax, m), e = Array.from(Z.starkSolve(b, F).values);
  const w = Math.max(...ev.map((v, i) => Math.abs(e[i] - v)));
  check(e.length === ev.length && w < 1e-9, `Stark, n <= ${nmax}, |m| = ${m}, F = ${F} a.u.: all ${ev.length} eigenvalues agree with numpy (worst ${w.toExponential(1)})`);
}
// 4. linear Stark splitting of n = 2 and exact formula at tiny field
{ const b = Z.starkBasis(8, 0), F = 1e-6, e = Array.from(Z.starkSolve(b, F).values), n2 = e.slice(1, 3).map((v) => v + 0.125);
  check(near(n2[0], -3 * F, 2e-3) && near(n2[1], 3 * F, 2e-3), `n = 2, m = 0: the two levels shift by -3F and +3F (a.u.): ${n2.map((v) => (v / F).toFixed(4)).join(', ')} F`); }
{ const b = Z.starkBasis(10, 0), F = 1e-4, e = Array.from(Z.starkSolve(b, F).values), k = Z.parabolicK(3, 0);
  // n = 3, m = 0 manifold: three levels, k = -2, 0, 2
  const lev = e.filter((v) => v > -0.0556 - 0.01 && v < -0.0556 + 0.01).slice(0, 3), E0 = -1 / 18;
  const lin = k.map((kk) => Z.starkLinear(3, kk, F) + Z.starkQuadratic(3, kk, 0, F));
  const w = Math.max(...lev.map((v, i) => Math.abs((v - E0) - lin[i]) / Math.abs(lin[i])));
  check(lev.length === 3 && w < 0.03, `n = 3, m = 0 at F = 1e-4: numerical shifts within ${(100 * w).toFixed(2)}% of linear + quadratic perturbation theory (a bound-state basis misses a little of the continuum)`); }
// 5. Stark map: levels tracked through the exact crossings of hydrogen keep their identity; n = 2 states stay on straight lines
{ const b = Z.starkBasis(6, 0), Fs = Array.from({ length: 41 }, (_, i) => i * 1e-5), mp = Z.starkMap(b, Fs, 2, 2), i0 = mp.E.length;
  const lin = mp.E.map((c) => (c[40] - c[0]) / Fs[40]);
  check(i0 === 2 && lin.every((s) => Math.abs(Math.abs(s) - 3) < 0.05), `Stark map n = 2, m = 0 over 0 to 4e-4 a.u.: 2 tracked levels with slopes ${lin.map((s) => s.toFixed(3)).join(', ')} (3 and -3)`); }
// 6. Inglis-Teller and units
{ check(near(Z.inglisTeller(20), 1 / (3 * 20 ** 5), 1e-12) && near(Z.auToVcm(1), 5.14220674763e9, 1e-9), `Inglis-Teller field n = 20: ${Z.auToVcm(Z.inglisTeller(20)).toFixed(2)} V/cm`); }
// 7. Lande g
{ check(near(Z.landeJ(1, 0.5, 1.5, 2), 4 / 3, 1e-12) && near(Z.landeJ(1, 0.5, 0.5, 2), 2 / 3, 1e-12) && near(Z.landeJ(0, 0.5, 0.5), Z.GS, 1e-12) && near(Z.landeJ(2, 1, 3, 2), 4 / 3, 1e-12), 'Lande g_J: 2P3/2 = 4/3, 2P1/2 = 2/3, 2S1/2 = g_s, 3D3 = 4/3 (g_s = 2)');
  check(near(Z.landeJ(1, 0.5, 1.5), 1.33410643478752, 1e-12), 'Lande g_J of 2P3/2 with g_s = 2.0023193 is 1.334106');
  // g_F of 87Rb F = 2 is +1/2 and F = 1 is -1/2 (with g_J = 2, g_I ~ 0)
  check(near(Z.landeF(0.5, 1.5, 2, 2, 0), 0.5, 1e-12) && near(Z.landeF(0.5, 1.5, 1, 2, 0), -0.5, 1e-12), 'g_F of 87Rb: +1/2 for F = 2 and -1/2 for F = 1'); }
// 8. Breit-Rabi levels against full-basis numpy diagonalisation
for (const [id, byB] of Object.entries(REF.zeeman)) {
  const P = [...Z.COUPLED_PRESETS].find((p) => p.id === id) ?? ({ sp1: { j1: 1, j2: 1, a: 0.37, g1: 0.8, g2: 1.3, unit: 'GHz' }, j32: { j1: 1.5, j2: 0.5, a: -250, g1: 1.2, g2: -0.4, unit: 'MHz' } })[id];
  const c = { j1: P.j1, j2: P.j2, a: P.a, g1: P.g1, g2: P.g2 }; let w = 0;
  for (const [B, ev] of Object.entries(byB)) { const sec = Z.breitRabi(c, [Number(B)], P.unit), all = sec.flatMap((s) => s.E[0]).sort((x, y) => x - y); w = Math.max(w, ...all.map((v, i) => Math.abs(v - ev[i]) / (1 + Math.abs(ev[i])))); }
  check(w < 1e-11, `${id}: all levels at ${Object.keys(byB).length} fields agree with a full-basis numpy diagonalisation (worst relative ${w.toExponential(1)})`);
}
// 9. closed-form Breit-Rabi for J = 1/2
{ const P = Z.COUPLED_PRESETS.find((p) => p.id === 'rb87'), c = { j1: P.j1, j2: P.j2, a: P.a, g1: P.g1, g2: P.g2 }; let w = 0;
  for (const B of [0.1, 0.5]) for (const s of Z.breitRabi(c, [B], 'MHz')) s.E[0].forEach((E, k) => { const F = Z.fOfLevel(c, s.M, k), sign = F > 1.75 ? 1 : -1; w = Math.max(w, Math.abs(E - Z.breitRabiClosed(P.a, 1.5, P.g1, P.g2, B, 'MHz', s.M, sign))); });
  check(w < 1e-8, `87Rb 5S1/2 at 0.1 T and 0.5 T (past x = 1, where the stretched M = -2 state changes branch): matrix levels equal the Breit-Rabi formula to ${w.toExponential(1)} MHz`);
  const sec0 = Z.breitRabi(c, [0], 'MHz'), E = sec0.flatMap((s) => s.E[0]).sort((x, y) => x - y);
  check(near(E[E.length - 1] - E[0], 3417.34130545215 * 2, 1e-12), `87Rb zero-field splitting ${(E[E.length - 1] - E[0]).toFixed(6)} MHz = A (I + 1/2) = 6834.682611 MHz`); }
// 10. clock transition second-order shift of caesium: 427.45 Hz / G^2 (the first-order term vanishes for M = 0)
{ const P = Z.COUPLED_PRESETS.find((p) => p.id === 'cs133'), c = { j1: P.j1, j2: P.j2, a: P.a, g1: P.g1, g2: P.g2 };
  const f = (B) => { const s = Z.breitRabi(c, [B], 'MHz').find((x) => x.M === 0); return (s.E[0][s.E[0].length - 1] - s.E[0][0]); };
  const B = 1e-4, shift = (f(B) - f(0)) * 1e6, perG2 = shift / (B * 1e4) ** 2; check(near(perG2, 427.45, 5e-3), `Cs clock transition: ${perG2.toFixed(2)} Hz per G^2 (427.45)`); }
// 11. weak-field patterns
{ const d2 = Z.zeemanPattern({ L: 1, S: 0.5, J: 1.5 }, { L: 0, S: 0.5, J: 0.5 }, 1, 'GHz', 2), d1 = Z.zeemanPattern({ L: 1, S: 0.5, J: 0.5 }, { L: 0, S: 0.5, J: 0.5 }, 1, 'GHz', 2), cd = Z.zeemanPattern({ L: 2, S: 0, J: 2 }, { L: 1, S: 0, J: 1 }, 1, 'GHz'), hg = Z.zeemanPattern({ L: 0, S: 1, J: 1 }, { L: 1, S: 1, J: 2 }, 1, 'GHz');
  check(d2.comps.length === 6 && d1.comps.length === 4 && hg.comps.length === 9, `component counts: Na D2 ${d2.comps.length}, Na D1 ${d1.comps.length}, Hg 546 nm ${hg.comps.length}`);
  const sh = d2.comps.map((c) => c.shiftMuB).sort((a, b) => a - b); check(near(sh[5], 5 / 3, 1e-12) && near(sh[3], 1 / 3, 1e-12) && near(sh[0], -5 / 3, 1e-12), `Na D2 shifts in units of muB B: ${sh.map((v) => v.toFixed(3)).join(', ')} (+-1/3, +-1, +-5/3)`);
  const sd1 = d1.comps.map((c) => c.shiftMuB).sort((a, b) => a - b); check(near(sd1[3], 4 / 3, 1e-12) && near(sd1[2], 2 / 3, 1e-12), `Na D1 shifts: ${sd1.map((v) => v.toFixed(3)).join(', ')} (+-2/3, +-4/3)`);
  const cs = new Set(cd.comps.map((c) => Math.round(c.shiftMuB * 1e6) / 1e6)); check(cs.size === 3 && cs.has(-1) && cs.has(0) && cs.has(1), 'Cd 643.8 nm: only three distinct shifts, -1, 0 and +1 muB B (normal Zeeman effect)');
  // relative strengths of the Na D2 components, sorted by shift: 1 : 3 : 2 : 2 : 3 : 1 (the textbook pattern)
  const st = d2.comps.map((c) => Math.round(c.strength * 3)); check(st.join(':') === '1:3:2:2:3:1', `Na D2 relative strengths ${st.join(':')} = 1:3:2:2:3:1`);
  const dd = hg.comps.reduce((s, c) => s + c.strength, 0); check(hg.comps.filter((c) => c.q === 0).length === 3 && hg.comps.filter((c) => c.q !== 0).length === 6 && dd > 0, 'Hg 546 nm: 3 pi and 6 sigma components'); }
// 12. edge cases
{ check(Z.zeemanPattern({ L: 0, S: 0.5, J: 0.5 }, { L: 3, S: 0.5, J: 2.5 }, 1).error !== '' && Z.validTerm({ L: 1, S: 0.5, J: 2.5 }) !== '' && Z.validTerm({ L: 1, S: 0.5, J: 1.5 }) === '' && Z.validCoupled({ j1: 0.3, j2: 1, a: 1, g1: 1, g2: 1 }) !== '', 'forbidden lines, impossible J and bad spins give plain messages (no NaN)'); }
// 13. audit items 193-195 (2026-12-08). Reference: beta = (gJ - gI)^2 (muB/h)^2 / (2 nu_hfs) with muB/h from scipy.constants (13 996 244 917.1 Hz/T, CODATA 2022; the lib keeps its older 13 996 244 937, 1.4e-9 apart)
{ const A = 9192.63177 / 4, I = 3.5, gJ = 2.00254032, gI = -0.00039885395;
  const pos = (B, M, sg) => Z.breitRabiClosed(A, I, gJ, gI, B, 'MHz', M, sg), named = (B, M, br) => Z.breitRabiClosed({ A, I, gJ, gI, B, unit: 'MHz', M, branch: br });
  check(pos(3e-4, 0, 1) === named(3e-4, 0, 'upper') && pos(3e-4, 0, -1) === named(3e-4, 0, 'lower') && pos(0.2, 2, 1) === named(0.2, 2, 'upper'), 'breitRabiClosed: the options-object call gives exactly the same energies as the eight positional arguments (upper = +1, lower = -1)');
  check(near(named(0, 0, 'upper') - named(0, 0, 'lower'), 9192.63177, 1e-12), 'breitRabiClosed with A in MHz: zero-field splitting A (I + 1/2) = 9192.63177 MHz');
  const beta = Z.secondOrderZeemanHzPerT2(9192631770, gJ, gI);
  check(near(beta, 42745335366.54614, 1e-7), `secondOrderZeemanHzPerT2(Cs-133) = ${beta.toExponential(6)} Hz/T^2 (python from scipy.constants: 4.274533537e10)`);
  check(near(Z.secondOrderZeemanHzPerG2(9192631770, gJ, gI), 427.4533536654614, 1e-7) && near(Z.secondOrderZeemanHzPerG2(9192631770, gJ, gI) * 1e8, beta, 1e-14), 'the Hz/G^2 version is the Hz/T^2 value times 1e-8 (427.4534 Hz/G^2)');
  const clock = (B) => (named(B, 0, 'upper') - named(B, 0, 'lower')) * 1e6, num = clock(1e-4) - clock(0);
  check(near(num, beta * 1e-8, 1e-6), `the exact Breit-Rabi clock shift at 1 G (${num.toFixed(4)} Hz) equals beta B^2 (${(beta * 1e-8).toFixed(4)} Hz)`);
  check(near(Z.secondOrderZeemanHzPerT2(6834682610.904, 2.00233113, -0.0009951414), 57514598505.12668, 1e-7), 'secondOrderZeemanHzPerT2(Rb-87 values): 5.75146e10 Hz/T^2 (5.751 Hz/mG^2 order, python from scipy.constants)');
  check(near(Z.secondOrderZeemanHzPerT2(9192631770), (Z.GS * Z.MUB_HZ_T) ** 2 / (2 * 9192631770), 1e-12), 'default g_J is the free-electron g_S and g_I = 0'); }
console.log(fails ? `${fails} of ${n} FAILED` : `all ${n} passed`);
process.exit(fails ? 1 : 0);
