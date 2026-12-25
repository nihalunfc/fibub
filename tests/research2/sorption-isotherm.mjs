// Sorption isotherm: checks against independent numpy/scipy computations (linregress for BET, t-plot and Dubinin fits,
// a plain loop for the BJH steps, scipy curve_fit for the liquid-phase models) stored in sorption-isotherm.ref.json,
// plus identities (the BET area of an ideal BET isotherm, Langmuir recovery) and edge cases.
import { readFileSync } from 'node:fs';
import * as S from '../../src/lib/sci/sorption-isotherm.ts';
const REF = JSON.parse(readFileSync(new URL('./sorption-isotherm.ref.json', import.meta.url), 'utf8'));
let fails = 0, n = 0;
const check = (ok, msg) => { n++; if (!ok) fails++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); };
const near = (a, b, t) => Math.abs(a - b) <= t * (1 + Math.abs(b));
const rows = S.EXAMPLE_GAS.trim().split('\n').slice(1).map((l) => l.split('\t').map(Number));
const d = S.readIsotherm(rows), b = S.splitBranches(d.x, d.n), N2 = S.adsorbate('N2');
check(b.ads.x.length === 34 && b.des.x.length === 20, 'adsorption (34 points) and desorption (20 points) branches are split at the highest pressure');
{ const r = S.bet(b.ads, N2, [0.05, 0.3]), w = REF.bet_fixed;
  check(near(r.slope, w.slope, 1e-9) && near(r.intercept, w.intercept, 1e-8) && near(r.nm, w.nm, 1e-9) && near(r.C, w.C, 1e-8) && near(r.area, w.area, 1e-9) && r.points === w.points, `BET on 0.05-0.30: nm ${r.nm.toFixed(2)}, C ${r.C.toFixed(1)}, area ${r.area.toFixed(1)} m2/g equal numpy linregress`); }
{ const r = S.bet(b.ads, N2), w = REF.bet_auto;
  check(r.i0 === w.i0 && r.i1 === w.i1 && near(r.area, w.area, 1e-9) && near(r.C, w.C, 1e-8) && r.criteria.every((c) => c.ok), `Rouquerol range chosen automatically (points ${r.i0 + 1} to ${r.i1 + 1}, area ${r.area.toFixed(1)}) equals a brute-force search`); }
{ const r = S.tPlot(b.ads, N2, [3.5, 5.0]), w = REF.tplot;
  check(near(r.slope, w.slope, 1e-8) && near(r.intercept, w.intercept, 1e-6) && near(r.sExt, w.sext, 1e-8) && r.points === w.points, `t-plot slope ${r.slope.toFixed(3)}, external area ${r.sExt.toFixed(1)} m2/g equal numpy polyfit`); }
{ const r = S.dubininRadushkevich(b.ads, N2, [0.005, 0.1]), w = REF.dr;
  check(near(r.W0, w.W0, 1e-8) && near(r.D, w.D, 1e-8) && near(r.E0, w.E0, 1e-8), `Dubinin-Radushkevich W0 ${r.W0.toFixed(4)} cm3/g, E0 ${r.E0.toFixed(2)} kJ/mol equal numpy`); }
{ const r = S.bjh(b.des, N2, 'des', 0.35), w = REF.bjh;
  check(near(r.totalV, w.totalV, 1e-9) && near(r.totalA, w.totalA, 1e-9) && r.dia.every((v, i) => near(v, w.dia[i], 1e-9)) && r.dV.every((v, i) => near(v, w.dV[i], 1e-9)), `BJH cumulative volume ${r.totalV.toFixed(3)} cm3/g and area ${r.totalA.toFixed(0)} m2/g equal an independent loop (step by step)`);
  check(r.peak > 4 && r.peak < 9, `BJH desorption peak at ${r.peak.toFixed(1)} nm sits where the capillary evaporation step is (about 6 nm)`); }
for (const k of ['langmuir', 'freundlich', 'temkin', 'sips']) {
  const c = [2, 5, 10, 20, 40, 60, 80, 100, 150], q = [9.6, 21.4, 38.9, 63.1, 92.6, 106.8, 116.9, 120.6, 131.7], f = S.fitLiquid(c, q, S.LIQUID_MODELS.find((m) => m.id === k)), w = REF.liquid[k];
  check(f.ok && f.p.every((v, i) => near(v, w.p[i], 2e-4)) && near(f.sse, w.sse, 1e-5) && near(f.r2, w.r2, 1e-6) && near(f.aicc, w.aicc, 1e-5) && f.se.every((v, i) => near(v, w.se[i], 2e-3)), `${k} fit: parameters, standard errors, R2 and AICc equal scipy curve_fit`);
}
// identities
{ // an exact BET isotherm returns its own nm and C
  const nm = 50, C = 80, xs = [0.05, 0.08, 0.1, 0.13, 0.16, 0.2, 0.25, 0.3, 0.35], ns = xs.map((x) => (nm * C * x) / ((1 - x) * (1 + (C - 1) * x)));
  const r = S.bet({ x: xs, n: ns }, N2, [0.05, 0.35]);
  check(near(r.nm, nm, 1e-9) && near(r.C, C, 1e-8) && near(r.area, (nm / 22414) * 6.02214076e23 * 0.162e-18, 1e-9), 'an exact BET isotherm gives back nm = 50 and C = 80 and the area nm/22414 x N_A x 0.162 nm2');
  const L = S.langmuirGas({ x: xs, n: xs.map((x) => (60 * 15 * x) / (1 + 15 * x)) }, N2, [0.05, 0.35]);
  check(near(L.nm, 60, 1e-9) && near(L.K, 15, 1e-8), 'an exact Langmuir isotherm gives back nm = 60 and K = 15'); }
check(near(S.thickness(0.4, 'hj'), Math.sqrt(13.99 / (0.034 - Math.log10(0.4))), 1e-9) && near(S.areaFromMonolayer(22414, N2), 6.02214076e23 * 0.162e-18, 1e-12), 'Harkins-Jura thickness at 0.4 and the area of one mole of monolayer N2 equal the closed forms');
// edge cases
{ let m = ''; try { S.readIsotherm([[0.1, 5], [0.2, 6]]); } catch (e) { m = e.message; } check(/at least 5/.test(m), 'fewer than 5 points gives a friendly message');
  m = ''; try { S.bet(b.ads, N2, [0.9, 0.95]); } catch (e) { m = e.message; } check(/Fewer than 3/.test(m), 'an empty BET range gives a friendly message');
  const bad = S.readIsotherm([[0.1, 5], [0.2, 6], [1.5, 7], [0.3, 7], [0.4, 8], [0.5, 9], [0.6, 10], [0.7, NaN]]); check(bad.dropped === 2 && bad.x.length === 6, 'rows with pressure outside 0 to 1 or a non-number are dropped and counted');
  m = ''; try { S.bjh(b.des, S.adsorbate('Kr'), 'des'); } catch (e) { m = e.message; } check(/nitrogen and argon/.test(m), 'BJH for krypton explains why it is not available'); }
console.log(`${n - fails}/${n} checks passed`);
process.exit(fails ? 1 : 0);
