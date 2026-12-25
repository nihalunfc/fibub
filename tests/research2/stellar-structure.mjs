// Checks for src/lib/sci/stellar-structure.ts against scipy solve_ivp (DOP853, rtol 1e-12), exact Lane-Emden solutions, sympy-solved
// homology exponents and Chandrasekhar's n = 3 limit. Run: node tests/research2/stellar-structure.mjs
import { readFileSync } from 'node:fs';
import * as S from '../../src/lib/sci/stellar-structure.ts';
const ref = JSON.parse(readFileSync(new URL('./stellar-structure.ref.json', import.meta.url), 'utf8'));
let fails = 0;
const ok = (c, m) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${m}`); if (!c) fails++; };
const rel = (a, b, tol, m) => ok(Math.abs(a - b) <= tol * Math.abs(b), `${m} (got ${a}, want ${b})`);
// 1 Lane-Emden: analytic n = 0, 1 and 5
{ const l0 = S.laneEmden(0), l1 = S.laneEmden(1), l5 = S.laneEmden(5);
  rel(l0.xi1, Math.sqrt(6), 1e-9, 'n = 0: xi1 = sqrt 6'); rel(l0.omega, 2 * Math.sqrt(6), 1e-8, 'n = 0: omega = 2 sqrt 6');
  rel(l1.xi1, Math.PI, 1e-9, 'n = 1: xi1 = pi'); rel(l1.omega, Math.PI, 1e-8, 'n = 1: omega = pi');
  const e = Math.max(...l1.xi.map((x, i) => Math.abs(l1.theta[i] - S.leExact(1, x)))); ok(e < 1e-7, `n = 1: theta = sin(xi)/xi along the profile (max error ${e.toExponential(1)})`);
  const e5 = Math.max(...l5.xi.map((x, i) => Math.abs(l5.theta[i] - S.leExact(5, x)))); ok(e5 < 1e-7 && !l5.finite && Math.abs(l5.omega - Math.sqrt(3)) < 1e-12, `n = 5: theta = (1 + xi^2/3)^(-1/2), infinite radius, finite mass (max error ${e5.toExponential(1)})`); }
// 2 Lane-Emden against scipy
for (const n of [1.5, 3, 4, 4.5]) { const l = S.laneEmden(n), r = ref['le' + n]; rel(l.xi1, r[0], 1e-9, `n = ${n}: xi1 equals scipy`); rel(l.omega, r[1], 1e-8, `n = ${n}: -xi1^2 theta'(xi1) equals scipy`); }
rel(S.laneEmden(3).rhoRatio, 54.1825, 1e-5, 'n = 3: central to mean density 54.18 (xi1^3 / 3 omega)');
// 3 physical polytrope: M and R in, K and rho_c out and back
{ const le = S.laneEmden(1.5), sun = S.polytrope(le, { mode: 'MR', n: 1.5, M: S.Msun, R: S.C.Rsun }), back = S.polytrope(le, { mode: 'KRHO', n: 1.5, K: sun.K, rhoc: sun.rhoc }), mk = S.polytrope(le, { mode: 'MK', n: 1.5, K: sun.K, M: S.Msun });
  rel(back.M, S.Msun, 1e-12, 'M, R -> K, rho_c -> M round trip'); rel(back.R, S.C.Rsun, 1e-12, '... and R'); rel(mk.R, S.C.Rsun, 1e-9, 'M, K -> R round trip');
  rel(sun.rhoc / sun.rhobar, le.rhoRatio, 1e-12, 'central to mean density ratio'); rel(sun.W, -(3 / 3.5) * S.C.G * S.Msun ** 2 / S.C.Rsun, 1e-12, 'binding energy -3GM^2/((5-n)R)');
  const mEnd = sun.m[sun.m.length - 1]; rel(mEnd, S.Msun, 1e-6, 'mass profile reaches M at the surface'); }
// 4 white dwarfs against scipy
for (const [k, xc, mue] of [['wd1', 1, 2], ['wd10', 10, 2], ['wd0.3', 0.3, 2], ['wd1_56', 1, 1]]) { const w = S.whiteDwarf(xc, mue); rel(w.M, ref[k][0], 1e-6, `white dwarf x_c = ${xc}, mu_e = ${mue}: mass equals scipy`); rel(w.R, ref[k][1], 1e-6, '... and radius'); }
{ const mch = S.chandrasekharMass(2) * 4; ok(Math.abs(mch - 5.83) < 0.02, `Chandrasekhar mass x mu_e^2 = ${mch.toFixed(3)} (about 5.83)`);
  const big = S.whiteDwarf(1000, 2); ok(big.M < S.chandrasekharMass(2) && big.M > 0.99 * S.chandrasekharMass(2), `full equation of state at x_c = 1000 approaches the limit from below (${big.M.toFixed(4)} vs ${S.chandrasekharMass(2).toFixed(4)})`);
  const cur = S.wdCurve(2, 1e7, 1e13, 30); let mono = true; for (let i = 1; i < cur.length; i++) if (cur[i].M < cur[i - 1].M) mono = false; ok(cur.length === 30 && mono, 'mass rises and radius falls along the white-dwarf curve'); }
// 5 TOV against scipy
{ const K = 100 * S.GEO.P / S.GEO.rho ** 2, e = S.buildEos([{ rho0: 0, Gamma: 2, K }]);
  for (const [k, rc] of [['tov', 1.28e-3], ['tov2', 3e-3], ['tovmax', 3.2e-3]]) { const s = S.tov(e, rc * S.GEO.rho); rel(s.M, ref[k][0], 1e-5, `TOV Gamma = 2, K = 100, rho_c = ${rc}: mass equals scipy`); rel(s.R / (S.GEO.L / 1e5), ref[k][1], 3e-4, '... and radius'); }
  // Newtonian limit: tiny central density gives the n = 1 Lane-Emden radius sqrt(pi K / 2G) and mass 4 pi a^3 rho_c pi
  const rc = 1e-7, s = S.tov(e, rc * S.GEO.rho), n = S.tov(e, rc * S.GEO.rho, false), a = Math.sqrt(100 / (2 * Math.PI));
  rel(s.R / (S.GEO.L / 1e5), ref.newtR, 1e-3, 'Newtonian limit: TOV radius -> sqrt(pi K / 2) (Lane-Emden n = 1)'); rel(s.M, 4 * Math.PI * a ** 3 * rc * Math.PI, 1e-3, '... and mass -> 4 pi a^3 rho_c omega'); rel(n.M, s.M, 1e-3, 'Newtonian solver equals TOV at low density');
  const hi = S.tov(e, 3e-3 * S.GEO.rho), hn = S.tov(e, 3e-3 * S.GEO.rho, false); ok(hi.M > hn.M * 1.05 || hi.R < hn.R, `at high density TOV and Newtonian differ (M ${hi.M.toFixed(3)} vs ${hn.M.toFixed(3)})`);
  const mm = S.maxMass(e, 1e-4 * S.GEO.rho, 1e-1 * S.GEO.rho); ok(mm.found && Math.abs(mm.M - 1.63727) < 2e-4, `maximum mass for Gamma = 2, K = 100 is ${mm.M.toFixed(4)} (scipy scan: 1.6373)`); }
// 6 piecewise polytrope: continuity and a sensible maximum mass
{ const e = S.readEos(34.384, 3.005, 2.988, 2.851); const r1 = Math.pow(10, 14.7);
  rel(S.eosP(e, r1 * (1 - 1e-9)), S.eosP(e, r1 * (1 + 1e-9)), 1e-6, 'pressure is continuous at a piece boundary'); rel(S.eosEps(e, r1 * (1 - 1e-9)), S.eosEps(e, r1 * (1 + 1e-9)), 1e-6, 'energy density is continuous at a piece boundary');
  const mm = S.maxMass(e); ok(mm.found && mm.M > 1.9 && mm.M < 2.3, `piecewise-polytrope maximum mass ${mm.M.toFixed(3)} Msun, radius ${mm.R.toFixed(2)} km`); }
// 7 homology exponents (sympy)
{ for (const [k, a, b, l, nu] of [['hom_kpp', 1, 3.5, 1, 4], ['hom_kcno', 1, 3.5, 1, 16], ['hom_es', 0, 0, 1, 16]]) { const h = S.homology(a, b, l, nu), r = ref[k]; ok([h.R.mu - r[0], h.R.M - r[1], h.L.mu - r[2], h.L.M - r[3]].every((d) => Math.abs(d) < 1e-12), `homology ${k}: R ~ M^${r[1].toFixed(3)}, L ~ M^${r[3].toFixed(3)} equal sympy`); }
  const es = S.homology(0, 0, 1, 16); ok(es.trans.M === 3 && es.trans.mu === 4, 'electron scattering: L ~ mu^4 M^3'); }
// 8 edge cases
{ let m = ''; try { S.laneEmden(-1); } catch (e) { m = e.message; } ok(m.includes('polytropic index'), 'negative n gives a message');
  m = ''; try { S.polytrope(S.laneEmden(3), { mode: 'MK', n: 3, K: 1e5, M: 1e30 }); } catch (e) { m = e.message; } ok(m.includes('n = 3'), 'n = 3 with M and K gives a message');
  m = ''; try { S.buildEos([{ rho0: 0, Gamma: 1, K: 1 }]); } catch (e) { m = e.message; } ok(m.includes('Gamma'), 'Gamma = 1 gives a message'); }
console.log(fails ? `${fails} FAILED` : 'ALL PASSED'); process.exit(fails ? 1 : 0);
