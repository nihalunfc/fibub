// Checks for src/lib/sci/rg-flows.ts: the four-loop QCD beta coefficients, alpha_s running against scipy solve_ivp (DOP853, rtol 1e-12) with thresholds,
// the exact one-loop and implicit two-loop solutions, QED running, one-loop gauge unification against the analytic crossing scales, fixed points of
// beta functions (Banks-Zaks, Wilson-Fisher), the epsilon expansion (sympy), and the real-space maps against scipy brentq (rg-flows.ref.json).
import { readFileSync } from 'node:fs';
import * as R from '../../src/lib/sci/rg-flows.ts';
const REF = JSON.parse(readFileSync(new URL('./rg-flows.ref.json', import.meta.url), 'utf8'));
let fails = 0, n = 0;
const check = (ok, msg) => { n++; if (!ok) fails++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); };
const near = (a, b, t) => Math.abs(a - b) <= t * Math.max(1e-300, Math.abs(b));
// 1. beta coefficients (nf = 5 and 3)
{ const b = R.qcdBeta(5); check(near(b[0], 23 / 3, 1e-14) && near(b[1], 116 / 3, 1e-14) && near(b[2], 2857 / 2 - 5033 * 5 / 18 + 325 * 25 / 54, 1e-14) && near(b[3], 4826.156, 1e-6), `QCD beta for nf = 5: ${b.map((v) => v.toFixed(3)).join(', ')} (four-loop 4826.16)`);
  const c = R.qcdBeta(3); check(c[0] === 9 && near(c[1], 64, 1e-14) && near(c[2], 643.8333333, 1e-9), 'QCD beta for nf = 3: 9, 64, 643.83'); }
// 2. alpha_s running at 1 to 4 loops against scipy
for (const L of [1, 2, 3, 4]) { let w = 0; for (const [m, v] of REF.alphas[L]) w = Math.max(w, Math.abs(R.runAlphaS(0.118, 91.1876, m, L) / v - 1)); check(w < 2e-7, `alpha_s at ${L} loop(s), 1 GeV to 10 TeV through the b, c and t thresholds agrees with scipy solve_ivp to ${w.toExponential(1)}`); }
// 3. exact solutions at fixed nf
{ const th = { mc: 0.01, mb: 0.02, mt: 1e9 }; let w = 0; for (const mu of [5, 30, 200, 3000]) w = Math.max(w, Math.abs(R.runAlphaS(0.118, 91.1876, mu, 1, th) / R.alphaSOneLoop(0.118, 91.1876, mu, 5) - 1));
  check(w < 1e-9, `one loop, nf = 5: the numerical flow equals alpha0 / (1 + b0 alpha0 ln(mu^2/mu0^2) / 4 pi) to ${w.toExponential(1)}`);
  w = 0; for (const [mu, v] of REF.twoloop_nf5) w = Math.max(w, Math.abs(R.runAlphaS(0.118, 91.1876, mu, 2, th) / v - 1));
  check(w < 1e-8, `two loops, nf = 5: agrees with the implicit exact solution found with scipy brentq (worst ${w.toExponential(1)})`); }
// 4. asymptotic freedom and back-running
{ const a = [1, 10, 100, 1e4, 1e8].map((m) => R.runAlphaS(0.118, 91.1876, m, 4)); check(a.every((v, i) => i === 0 || v < a[i - 1]), `alpha_s falls with scale: ${a.map((v) => v.toFixed(4)).join(' > ')}`);
  const up = R.runAlphaS(0.118, 91.1876, 1e4, 3), down = R.runAlphaS(up, 1e4, 91.1876, 3); check(near(down, 0.118, 1e-9), 'running up to 10 TeV and back returns alpha_s(MZ) = 0.118'); }
// 5. QED
{ const L = R.LEPTONS, Lq = [...R.LEPTONS, ...R.QUARKS]; let w = 0; for (const [mu, a, b] of REF.qed) w = Math.max(w, Math.abs(R.invAlphaQED(mu, L) - a), Math.abs(R.invAlphaQED(mu, Lq) - b));
  check(w < 1e-9, `QED 1/alpha(mu) with leptons, and with leptons plus quarks, agrees with the independent formula (worst ${w.toExponential(1)}): 1/alpha(MZ) = ${R.invAlphaQED(91.1876, L).toFixed(3)} (leptons), ${R.invAlphaQED(91.1876, Lq).toFixed(3)} (all)`);
  check(R.invAlphaQED(0.0001, L) === 1 / R.ALPHA0 && Number.isFinite(R.landauPoleQED(91.1876, Lq)), 'QED: below the electron mass alpha stays at 1/137.036; the Landau pole is finite'); }
// 6. gauge unification
{ const g = R.gaugeAtMZ(127.955, 0.23122, 0.1179); check(g.every((v, i) => near(v, REF.gauge.inv[i], 1e-12)), `1/alpha_1, 1/alpha_2, 1/alpha_3 at MZ: ${g.map((v) => v.toFixed(2)).join(', ')}`);
  const sm = [R.crossing(g, 91.1876, 0, 1, null), R.crossing(g, 91.1876, 1, 2, null), R.crossing(g, 91.1876, 0, 2, null)];
  check(sm.every((v, i) => near(v, REF.gauge.sm[i], 1e-8)) && Math.max(...sm) / Math.min(...sm) > 1e3, `Standard Model crossings ${sm.map((v) => v.toExponential(2)).join(', ')} GeV match the analytic result and do not meet at one point`);
  const ss = [R.crossing(g, 91.1876, 0, 1, 1000), R.crossing(g, 91.1876, 1, 2, 1000), R.crossing(g, 91.1876, 0, 2, 1000)];
  check(ss.every((v, i) => near(v, REF.gauge.mssm[i], 1e-8)) && Math.max(...ss) / Math.min(...ss) < 3, `with the supersymmetric slopes above 1 TeV the crossings ${ss.map((v) => v.toExponential(2)).join(', ')} GeV lie within a factor ${(Math.max(...ss) / Math.min(...ss)).toFixed(2)} of each other`); }
// 7. fixed points of beta functions
{ const bz = R.compileBeta('-(11 - 2*nf/3)/(2*pi)*g^2 - (102 - 38*nf/3)/(8*pi^2)*g^3', 'nf = 16'), fp = R.fixedPoints(bz.f, 0.001, 1);
  check(bz.error === '' && fp.length === 1 && near(fp[0].g, REF.bz, 1e-9) && fp[0].kind === 'IR-stable', `Banks-Zaks: two-loop QCD with nf = 16 has a fixed point at alpha = ${fp[0] && fp[0].g.toFixed(5)} = -4 pi b0/b1 = ${REF.bz.toFixed(5)}, infrared stable`);
  const wf = R.compileBeta('-eps*g + (n+8)/6*g^2 - (3*n+14)/12*g^3', 'eps = 0.2, n = 1'), fw = R.fixedPoints(wf.f, -0.5, 2);
  check(fw.length === 3 && near(fw[1].g, REF.u2[0], 1e-9) && near(fw[2].g, REF.u2[1], 1e-9) && fw[1].kind === 'IR-stable', `Wilson-Fisher beta at eps = 0.2: zeros ${fw.map((p) => p.g.toFixed(5)).join(', ')} agree with sympy (${REF.u2.map((v) => v.toFixed(5)).join(', ')}); the Wilson-Fisher point is IR stable`);
  const run = R.integrateFlow(wf.f, 0.05, -150, 15000); check(near(run.g[run.g.length - 1], REF.u2[0], 1e-6), `flow from g = 0.05 towards the infrared (ln mu falling by 150) runs to the fixed point ${run.g[run.g.length - 1].toFixed(6)}`);
  const pole = R.integrateFlow(R.compileBeta('g^2', '').f, 1, 5, 500); check(pole.blowUp !== null && pole.blowUp > 0.9 && pole.blowUp < 1.1, `dg/dl = g^2 from g = 1 blows up at l = 1 (found at ${pole.blowUp && pole.blowUp.toFixed(3)})`); }
// 8. epsilon expansion
{ const e = R.epsExpansion(1, 1); check(near(e.eta, 3 / 162, 1e-12) && near(e.invNu, 2 - 1 / 3 - 3 * 57 / (2 * 729), 1e-12) && near(e.nuSeries, 0.5 + 3 / 36 + 3 * 84 / (8 * 729), 1e-12), `epsilon expansion, Ising in d = 3: eta ${e.eta.toFixed(5)}, 1/nu ${e.invNu.toFixed(5)}, nu ${e.nuSeries.toFixed(5)}`);
  const a = R.epsExpansion(3, 0.3), b = 1 / a.invNu; check(Math.abs(b - a.nuSeries) < 0.3 ** 3 * 2 && Math.abs(REF.eps_diff) < 1e-12, `1/nu series and nu series agree through order eps^2 (sympy difference ${REF.eps_diff.toExponential(0)})`); }
// 9. real-space maps
{ const mk = R.rsFixed(R.SCHEMES.find((s) => s.id === 'mk')), c = mk.find((f) => f.lambda > 1 && f.x > 0.01), s = R.SCHEMES.find((s) => s.id === 'mk');
  check(c && near(c.x, REF.mk.Kc, 1e-9) && near(R.nuOf(s, c.lambda), REF.mk.nu, 1e-6), `Migdal-Kadanoff d = 2: Kc = ${c.x.toFixed(5)}, nu = ${R.nuOf(s, c.lambda).toFixed(4)} agree with scipy brentq (${REF.mk.Kc.toFixed(5)}, ${REF.mk.nu.toFixed(4)})`);
  const m3 = R.mkMK(3, 2), c3 = R.rsFixed(m3).find((f) => f.lambda > 1 && f.x > 0.01); check(c3 && near(c3.x, REF.mk3.Kc, 1e-9) && near(R.nuOf(m3, c3.lambda), REF.mk3.nu, 1e-6), `Migdal-Kadanoff d = 3: Kc = ${c3.x.toFixed(5)}, nu = ${R.nuOf(m3, c3.lambda).toFixed(4)}`);
  const nv = R.SCHEMES.find((s) => s.id === 'nvl'), cn = R.rsFixed(nv).find((f) => f.lambda > 1 && f.x > 0.01); check(cn && near(cn.x, REF.nvl.Kc, 1e-9) && near(R.nuOf(nv, cn.lambda), REF.nvl.nu, 1e-6), `Niemeijer-van Leeuwen: Kc = ${cn.x.toFixed(5)} (exact 0.27465), nu = ${R.nuOf(nv, cn.lambda).toFixed(4)} (exact 1)`);
  const pt = R.SCHEMES.find((s) => s.id === 'perc-tri'), cp = R.rsFixed(pt).find((f) => f.lambda > 1), ps = R.SCHEMES.find((s) => s.id === 'perc-sq'), cq = R.rsFixed(ps).find((f) => f.lambda > 1);
  check(near(cp.x, 0.5, 1e-9) && near(R.nuOf(pt, cp.lambda), Math.log(Math.sqrt(3)) / Math.log(1.5), 1e-9) && near(cq.x, 0.5, 1e-9) && near(cq.lambda, 13 / 8, 1e-6) && near(R.nuOf(ps, cq.lambda), Math.log(2) / Math.log(13 / 8), 1e-6), `percolation cells: p* = 1/2 for both, nu = ${R.nuOf(pt, cp.lambda).toFixed(4)} (triangular sites) and ${R.nuOf(ps, cq.lambda).toFixed(4)} (square bonds) against the exact 4/3`);
  const one = R.SCHEMES.find((s) => s.id === '1d'), f1 = R.rsFixed(one), it = R.iterate(one, 1.5, 12); check(f1.length === 1 && f1[0].x === 0 && f1[0].stable && it[12] < 1e-3 && it.every((v, i) => i === 0 || v < it[i - 1]), 'Ising chain: only the K = 0 fixed point in (0, 3], and every coupling flows to it (no transition)'); }
// 10. edge cases
{ check(R.compileBeta('g^2 + x', '').error !== '' && R.compileBeta('g^2', 'eps 1').error !== '' && R.compileBeta('g^', '').error.startsWith('Formula'), 'an unknown name, a malformed parameter and a malformed formula all give plain messages');
  check(Number.isNaN(R.epsExpansion(1, 1).uStar2) && R.epsExpansion(1, 0.2).uStar2 > 0, 'the two-loop fixed point is reported as absent at eps = 1 (n = 1) and present at 0.2'); }
// 7. wishlist 2026-12-08: fixed nf, beta coefficients per nf, and decoupling at the thresholds, against /tmp-free python (rg-flows.decoupling.ref.json: scipy DOP853 with the
//    RunDec-style MS-bar decoupling of Chetyrkin, Kniehl and Steinhauser 1997, written separately in python)
{ const D = JSON.parse(readFileSync(new URL('./rg-flows.decoupling.ref.json', import.meta.url), 'utf8')); let w = 0;
  for (const c of D.cases) { const v = R.runAlphaS(c.a0, c.mu0, c.mu, c.loops, R.DEFAULT_TH, { match: c.match, k: c.k }); w = Math.max(w, Math.abs(v / c.v - 1)); }
  check(w < 1e-7, `decoupling: ${D.cases.length} runs (3 and 4 loops, no, one-loop and two-loop matching, matching scale m_h and 2 m_h, down from M_Z and up from the tau scale) agree with python to ${w.toExponential(1)}`);
  w = 0; for (const c of D.fixed) w = Math.max(w, Math.abs(R.runAlphaS(0.118, 91.1876, c.mu, c.loops, R.DEFAULT_TH, { nf: c.nf }) / c.v - 1));
  check(w < 1e-8, `fixed nf = 3, 4, 5, 6 four-loop running agrees with python to ${w.toExponential(1)}`);
  w = 0; for (const [nf, b] of Object.entries(D.beta)) R.qcdBeta(Number(nf)).forEach((x, i) => { w = Math.max(w, Math.abs(x / b[i] - 1)); }); check(w < 1e-12, `beta coefficients b0..b3 for nf = 3 to 6 agree with python (worst ${w.toExponential(1)})`);
  const t = D.tau_1180, a = R.runAlphaS(0.118, 91.1876, 1.77686, 4, R.DEFAULT_TH, { match: 2 });
  check(near(a, t[4][2], 1e-7) && a > 0.31 && a < 0.33, `alpha_s(m_tau) from alpha_s(MZ) = 0.1180: four loops with two-loop matching ${a.toFixed(4)} (python ${t[4][2].toFixed(4)}), continuous ${R.runAlphaS(0.118, 91.1876, 1.77686, 4).toFixed(4)}; the known value is 0.32 to 0.33`);
  const k1 = R.runAlphaS(0.118, 91.1876, 3.0, 4, R.DEFAULT_TH, { match: 2, k: 1 }), k2 = R.runAlphaS(0.118, 91.1876, 3.0, 4, R.DEFAULT_TH, { match: 2, k: 2 }), o1 = R.runAlphaS(0.118, 91.1876, 3.0, 4, R.DEFAULT_TH, { match: 1, k: 2 }), o0 = R.runAlphaS(0.118, 91.1876, 3.0, 4, R.DEFAULT_TH, { match: 1, k: 1 });
  check(Math.abs(k1 - k2) < Math.abs(o1 - o0) + 1e-9 && Math.abs(k1 / k2 - 1) < 1e-2, `matching scale m_h versus 2 m_h at 3 GeV: two-loop matching differs by ${Math.abs(k1 / k2 - 1).toExponential(1)}, one-loop matching by ${Math.abs(o1 / o0 - 1).toExponential(1)} (the scale dependence shrinks with the order)`);
  const up = R.runAlphaS(0.1, 91.1876, 1.5, 4, R.DEFAULT_TH, { match: 2, k: 1.5 }), back = R.runAlphaS(up, 1.5, 91.1876, 4, R.DEFAULT_TH, { match: 2, k: 1.5 }); check(near(back, 0.1, 1e-9), 'with matching, running down and back up returns the starting coupling');
  check(R.runAlphaS(0.118, 91.1876, 1.0, 4, R.DEFAULT_TH, { match: 0 }) === R.runAlphaS(0.118, 91.1876, 1.0, 4), 'matching 0 equals the old continuous running'); }

console.log(fails ? `${fails} of ${n} FAILED` : `all ${n} passed`);
process.exit(fails ? 1 : 0);
