// Checks for src/lib/sci/bethe-ansatz.ts: Lieb and Yang-Gaudin integral equations against an independent numpy/scipy solver
// (values in bethe-ansatz.ref.json), exact diagonalisation against numpy, Bethe states against exact diagonalisation,
// and exact textbook limits. Run with `node tests/research2/bethe-ansatz.mjs`.
import { readFileSync } from 'node:fs';
import * as B from '../../src/lib/sci/bethe-ansatz.ts';
const REF = JSON.parse(readFileSync(new URL('./bethe-ansatz.ref.json', import.meta.url), 'utf8'));
let fails = 0;
const ok = (c, msg) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${msg}`); if (!c) fails++; };
const near = (a, b, tol, msg) => ok(Math.abs(a - b) <= tol, `${msg} (got ${a}, want ${b})`);
// 1-3 Lieb equation vs numpy (300 Gauss nodes)
for (const [lam, gam, e] of REF.ll.slice(1, 4)) { const r = B.liebLambda(lam); near(r.gamma, gam, 1e-8 * gam, `Lieb: gamma at lambda = ${lam}`); near(r.e, e, 1e-7 * e, `Lieb: e(gamma = ${gam.toFixed(4)})`); }
// 4 limits: Bogoliubov and Tonks
near(B.liebLiniger(0.01).e, B.bogoliubovE(0.01), 2e-6, 'Lieb-Liniger e(0.01) follows the Bogoliubov series');
near(B.liebLiniger(1000).e, Math.PI ** 2 / 3 * (1000 / 1002) ** 2, 2e-3, 'Lieb-Liniger e(1000) tends to the Tonks value');
// 5 root finding: gamma comes back
near(B.liebLiniger(2.5).gamma, 2.5, 1e-8, 'liebLiniger returns the requested gamma');
// 6-8 Yang-Gaudin repulsive and attractive vs numpy with scipy digamma
for (const [Q, gam, e] of REF.ygr) { const r = B.ygAt(Q, 'repulsive'); near(r.gamma, gam, 1e-8 * gam, `Yang-Gaudin repulsive: gamma at Q = ${Q}`); near(r.e, e, 1e-8 * e, `Yang-Gaudin repulsive: e at Q = ${Q}`); }
for (const [Q, gam, e] of REF.yga) { const r = B.ygAt(Q, 'attractive'); near(r.gamma, gam, 1e-8 * gam, `Yang-Gaudin attractive: gamma at Q = ${Q}`); near(r.e, e, 1e-8 * Math.abs(e), `Yang-Gaudin attractive: e at Q = ${Q}`); }
// strong coupling: e = pi^2/3 (1 - 4 ln 2 / gamma + ...) and the weak-coupling mean field
{ const g = 200, r = B.yangGaudin(g, 'repulsive'); near((1 - (3 * r.e) / Math.PI ** 2) * g, 4 * Math.LN2, 0.1, 'repulsive Yang-Gaudin: first strong-coupling coefficient 4 ln 2'); }
{ const g = 0.1, a = B.yangGaudin(g, 'repulsive'), b = B.yangGaudin(g, 'attractive'); near(a.e, Math.PI ** 2 / 12 + g / 2, 0.01, 'weak repulsion: pi^2/12 + gamma/2'); near(b.eNoBinding, Math.PI ** 2 / 12 - g / 2, 0.01, 'weak attraction: pi^2/12 - gamma/2'); }
{ const r = B.yangGaudin(100, 'attractive'); near(r.eNoBinding, Math.PI ** 2 / 48, 0.01, 'strong attraction: hard-core pairs, pi^2/48'); }
near(B.ygKernel(0), Math.LN2 / Math.PI, 1e-12, 'Yang-Gaudin kernel at 0 is ln 2 / pi');
// XXZ: exact diagonalisation vs numpy
for (const [key, want] of Object.entries(REF.ed)) { const [N, M, D] = key.split(',').map(Number); const e = B.xxzED(N, M, D).slice(0, 6); near(Math.max(...e.map((v, i) => Math.abs(v - want[i]))), 0, 1e-10, `XXZ exact diagonalisation N=${N} M=${M} Delta=${D} matches numpy`); }
// Bethe ground state = ED ground state
for (const [N, M, D] of [[8, 4, 1], [10, 5, 0.5], [10, 5, 2], [8, 3, -0.5], [9, 3, 0]]) { const s = B.betheState(N, D, B.groundI(M, N)) ?? (D > 1 ? B.xxzGround(N, D).state : null); near(s ? s.E : NaN, REF.ed[`${N},${M},${Number.isInteger(D) ? D.toFixed(1) : D}`][0], 1e-8, `Bethe ground state N=${N} M=${M} Delta=${D} equals exact diagonalisation`); }
// every real-root two-magnon state is an ED eigenvalue
{ const st = B.enumerateStates(12, 2, 0.5), ed = B.xxzED(12, 2, 0.5); ok(st.length > 20 && st.every((s) => ed.some((e) => Math.abs(e - s.E) < 1e-8)), `12 sites, 2 magnons: all ${st.length} Bethe states are exact eigenvalues`); }
// textbook limits
near(B.xxzLimit(100, 1) + 0.25, 0.25 - Math.LN2, 2e-6, 'Heisenberg chain: E0/N tends to 1/4 - ln 2 (S.S convention)');
near(B.xxzLimit(100, 0) + 0, -1 / Math.PI, 2e-6, 'XX chain: E0/N tends to -1/pi');
near(B.xxzLimit(100, 0.5) + 0.125, -0.375, 1e-5, 'Delta = 1/2: E0/N tends to -3/8 (S.S convention)');
near(B.yangYangSS(0), -1 / Math.PI, 1e-8, 'Yang-Yang integral at Delta = 0 is -1/pi');
// one magnon: E = J (cos k - Delta) with k = 2 pi m / N
{ const s = B.betheState(10, 0.7, [1]); near(s.E, Math.cos(0.8 * Math.PI) - 0.7, 1e-10, 'one magnon: k = pi - 2 pi I / N gives E = cos k - Delta'); }
// edge cases
{ let bad = false; try { B.liebLiniger(-1); } catch { bad = true; } ok(bad, 'edge: negative gamma is refused'); }
{ let bad = false; try { B.betheState(10, -1.5, [0.5]); } catch { bad = true; } ok(bad, 'edge: Delta below -1 is refused'); }
if (fails) { console.log(`${fails} FAILED`); process.exit(1); } else console.log('ALL PASS');
