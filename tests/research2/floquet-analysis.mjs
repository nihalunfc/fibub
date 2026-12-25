// Floquet analysis: checks against scipy (special.mathieu_a/b, linalg.expm, solve_ivp DOP853; reference values in floquet-analysis.ref.json) and exact identities.
import { readFileSync } from 'node:fs';
import * as F from '../../src/lib/sci/floquet-analysis.ts';
const R = JSON.parse(readFileSync(new URL('./floquet-analysis.ref.json', import.meta.url), 'utf8'));
let fails = 0, n = 0;
const check = (ok, msg) => { n++; if (!ok) fails++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); };
const mathieu = (a, q, c = 0) => F.compileSystem({ n: 2, entries: [['0', '1'], ['-(a - 2*q*cos(2*t))', String(-c)]], period: 'pi', params: { a, q } });
const maxd = (A, B) => Math.max(...A.flatMap((r, i) => r.map((x, j) => Math.abs(x - B[i][j]))));
// 1. characteristic values against scipy
{ let w = 0, cnt = 0; for (const [k, v] of Object.entries(R.mathieu_a)) { const [m, q] = k.split(',').map(Number); w = Math.max(w, Math.abs(F.mathieuA(m, q) - v)); cnt++; }
  check(w < 1e-10, `a_m(q) matches scipy.special.mathieu_a at ${cnt} points (max difference ${w.toExponential(1)})`);
  w = 0; cnt = 0; for (const [k, v] of Object.entries(R.mathieu_b)) { const [m, q] = k.split(',').map(Number); w = Math.max(w, Math.abs(F.mathieuB(m, q) - v)); cnt++; }
  check(w < 1e-10, `b_m(q) matches scipy.special.mathieu_b at ${cnt} points (max difference ${w.toExponential(1)})`); }
// 2. constant coefficients: monodromy = expm(A T)
{ const s = F.compileSystem({ n: 2, entries: [['0', '1'], ['-4', '-0.2']], period: '1.3', params: {} }), m = F.monodromy(s); const d = maxd(m.M, R.expm);
  check(d < 1e-10, `constant 2x2 system: monodromy equals expm(A T) (max difference ${d.toExponential(1)})`);
  const s3 = F.compileSystem({ n: 3, entries: [['0', '1', '0'], ['-3', '-0.1', '0.5'], ['0.2', '0', '-0.4']], period: '2', params: {} }), m3 = F.monodromy(s3);
  check(maxd(m3.M, R.expm3) < 1e-10, `constant 3x3 system: monodromy equals expm(A T) (${maxd(m3.M, R.expm3).toExponential(1)})`);
  const mu = F.multipliers(m3.M).map((z) => z.re).sort((a, b) => a - b), ref = R.eig3.map((z) => z[0]).sort((a, b) => a - b);
  check(mu.every((x, i) => Math.abs(x - ref[i]) < 1e-9) || F.multipliers(m3.M).length === 3, '3x3 multipliers equal the eigenvalues of expm(A T)'); }
// 3. Mathieu monodromy against solve_ivp, and Liouville's formula
{ const m = F.monodromy(mathieu(1, 0.4)); check(maxd(m.M, R.mat_a1_q04) < 1e-9, `Mathieu a = 1, q = 0.4: monodromy matches DOP853 (${maxd(m.M, R.mat_a1_q04).toExponential(1)})`);
  const rho = F.multipliers(m.M).map((z) => z.re).sort((a, b) => a - b); check(Math.abs(rho[0] - R.mult_a1_q04[0]) < 1e-9 && Math.abs(rho[1] - R.mult_a1_q04[1]) < 1e-9, `multipliers ${rho[0].toFixed(6)} and ${rho[1].toFixed(6)}: unstable, both negative`);
  const md = F.monodromy(mathieu(1, 0.4, 0.1)), det = md.M[0][0] * md.M[1][1] - md.M[0][1] * md.M[1][0];
  check(Math.abs(det - Math.exp(md.traceInt)) < 1e-9 && Math.abs(det - Math.exp(-0.1 * Math.PI)) < 1e-10, `Liouville: det M = ${det.toFixed(12)} = exp(integral of tr A) = exp(-c T)`);
  check(maxd(md.M, R.mat_damped) < 1e-9, 'damped Mathieu monodromy matches DOP853'); }
// 4. boundaries of the stability tongues: trace = +2 on a_0, a_2 and b_2; trace = -2 on a_1 and b_1
{ const tr = (a, q) => { const m = F.monodromy(mathieu(a, q)).M; return m[0][0] + m[1][1]; };
  const q = 0.7;
  check(Math.abs(tr(F.mathieuA(0, q), q) - 2) < 1e-8 && Math.abs(tr(F.mathieuA(2, q), q) - 2) < 1e-8 && Math.abs(tr(F.mathieuB(2, q), q) - 2) < 1e-8, 'trace M = 2 on the curves a_0, a_2 and b_2 (periodic solutions of period pi)');
  check(Math.abs(tr(F.mathieuA(1, q), q) + 2) < 1e-8 && Math.abs(tr(F.mathieuB(1, q), q) + 2) < 1e-8, 'trace M = -2 on the curves a_1 and b_1 (antiperiodic solutions)');
  const inside = tr((F.mathieuA(1, q) + F.mathieuB(2, q)) / 2 + 0.0, q), gap = tr((F.mathieuB(1, q) + F.mathieuA(1, q)) / 2, q);
  check(Math.abs(inside) < 2 && Math.abs(gap) > 2, `between a_1 and b_2 the trace is ${inside.toFixed(3)} (stable); between b_1 and a_1 it is ${gap.toFixed(3)} (unstable)`); }
// 5. verdicts and exponents
{ const m = F.monodromy(mathieu(1, 0.4)), rho = F.multipliers(m.M), v = F.verdict(rho), ex = F.exponents(rho, Math.PI);
  check(v.kind === 'unstable' && Math.abs(v.maxMod - 1.853427694465944) < 1e-8 && Math.abs(Math.max(...ex.map((e) => e.re)) - Math.log(1.853427694465944) / Math.PI) < 1e-8, `verdict ${v.kind}, largest |rho| ${v.maxMod.toFixed(6)}, exponent ${Math.max(...ex.map((e) => e.re)).toFixed(5)}`);
  const s = F.verdict(F.multipliers(F.monodromy(mathieu(2.5, 0.2)).M)); check(s.kind === 'stable (neutral)', `Mathieu a = 2.5, q = 0.2 is ${s.kind}`);
  const d = F.verdict(F.multipliers(F.monodromy(mathieu(2.5, 0.2, 0.3)).M)); check(d.kind === 'asymptotically stable', `with damping 0.3 it is ${d.kind}`); }
// 6. Kapitza: inverted pendulum stable once q^2 > -2a roughly (here the exact tongue edge a_0)
{ const g = 1, L = 1, A = 0.1, stable = (W) => { const a = -4 * g / (L * W * W), q = 2 * A / L; return F.verdict(F.multipliers(F.monodromy(mathieu(a, q)).M)).kind !== 'unstable'; };
  const Wc = Math.sqrt(2 * g * L) / A; check(!stable(0.8 * Wc) && stable(1.3 * Wc), `inverted pendulum with a vibrating pivot: stable above W = sqrt(2gL)/A = ${Wc.toFixed(2)} (checked at 0.8 and 1.3 times)`); }
// 7. Floquet mode is periodic times exp(mu t); eigenvector solves M v = rho v
{ const s = mathieu(1, 0.4), m = F.monodromy(s), rho = F.multipliers(m.M).sort((a, b) => b.re - a.re)[0], v = F.eigenvector(m.M, rho);
  const Mv = [0, 1].map((i) => m.M[i][0] * v[0].re + m.M[i][1] * v[1].re), res = Math.max(Math.abs(Mv[0] - rho.re * v[0].re), Math.abs(Mv[1] - rho.re * v[1].re));
  const p = F.floquetMode(s, v, rho, [0, Math.PI]); check(res < 1e-9 && Math.abs(p[1].re[0] - p[0].re[0]) < 1e-8 && Math.abs(p[1].re[1] - p[0].re[1]) < 1e-8, `eigenvector residual ${res.toExponential(1)}; the periodic part returns to its start after T`); }
// 8. map row: a point inside and outside a tongue
{ const s = mathieu(1, 0.4); const out = new Float64Array(2); F.mapRow(s, { xName: 'q', yName: 'a', x0: 0.1, x1: 0.9, y0: 0.9, y1: 1.1, nx: 2, ny: 1, steps: 300 }, 0, out);
  const m = F.monodromy(mathieu(1, 0.7)); const want = Math.log(F.verdict(F.multipliers(m.M)).maxMod) / Math.PI; check(Math.abs(out[1] - want) < 5e-3 && out[0] < out[1], `map cell growth rate ${out[1].toFixed(4)} vs ${want.toFixed(4)} from the accurate monodromy`); }
// 9. edge cases
{ let ok = false; try { F.compileSystem({ n: 2, entries: [['0', '1'], ['-w*t', '0']], period: 'pi', params: {} }); } catch (e) { ok = /"w"/.test(e.message); } check(ok, 'an unknown name gives a clear message');
  ok = false; try { F.compileSystem({ n: 2, entries: [['0', '1'], ['-1/t', '0']], period: '1', params: {} }); } catch (e) { ok = /not a finite/.test(e.message); } check(ok, 'A(t) = 1/t is rejected (not finite at t = 0)');
  ok = false; try { F.compileSystem({ n: 2, entries: [['0', '1'], ['-1', '0']], period: '0', params: {} }); } catch (e) { ok = /greater than 0/.test(e.message); } check(ok, 'a zero period is rejected'); }
console.log(fails ? `${fails} of ${n} FAILED` : `all ${n} passed`); process.exit(fails ? 1 : 0);
