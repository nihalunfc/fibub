// Checks for src/lib/sci/symplectic-maps.ts against independent numpy/scipy code (symplectic-maps.ref.json): standard map and Henon orbits,
// Lyapunov exponent, Greene residues and K_c, Bessel J, integrators, and the symplectic identities. Run with `node tests/research2/symplectic-maps.mjs`.
import { readFileSync } from 'node:fs';
import * as S from '../../src/lib/sci/symplectic-maps.ts';
const REF = JSON.parse(readFileSync(new URL('./symplectic-maps.ref.json', import.meta.url), 'utf8'));
let fails = 0;
const ok = (c, msg) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${msg}`); if (!c) fails++; };
const near = (a, b, tol, msg) => ok(Math.abs(a - b) <= tol, `${msg} (got ${a}, want ${b})`);
for (const [K, q, p, n, wq, wp] of REF.std) { const s = [q, p]; for (let i = 0; i < n; i++) S.step('standard', { K, alpha: 0, beta: 0 }, s); near(s[0], wq, 1e-8, `standard map K=${K}, ${n} steps: q`); near(s[1], wp, 1e-8, `standard map K=${K}: p`); }
for (const [c, x, y, n, wx, wy] of REF.henon) { const s = [x, y]; for (let i = 0; i < n; i++) S.step('henon', { K: 0, alpha: Math.acos(c), beta: 0 }, s); near(s[0], wx, 1e-9, `Henon map cos a=${c}, ${n} steps: x`); near(s[1], wy, 1e-9, `Henon map: y`); }
for (const [K, q, p, n, w] of REF.lyap) { const l = S.lyapunov('standard', { K, alpha: 0, beta: 0 }, [q, p], n); near(l, w, K > 3 ? 0.06 : 0.01, `Lyapunov exponent of the standard map at K=${K}`); }
for (const [K, q0, p0, n, w] of REF.rot) near(S.rotationNumber(K, q0, p0, n), w, 1e-9, `rotation number K=${K}`);
for (const [K, p, q, q0, roots] of REF.resid) {
  const got = S.periodicOrbits(K, p, q).filter((o) => Math.abs(o.q0 - q0) < 1e-9);
  for (const [p0, R] of roots) ok(got.some((o) => Math.abs(o.residue - R) < 1e-6 && Math.abs(o.p0 - p0) < 1e-6), `Greene residue ${p}/${q} K=${K} from q0=${q0.toFixed(2)}: ${R.toFixed(6)} found (${got.map((o) => o.residue.toFixed(6)).join(', ')})`);
}
near(S.stableResidue(0.8, 0, 1), 0.2, 1e-9, 'fixed point at (pi, 0) has residue K/4');
ok(Number.isNaN(S.stableResidue(4.5, 0, 1)), 'fixed point (pi, 0) is unstable for K > 4: no stable residue (friendly NaN)');
for (const [p, q, w] of REF.kc) near(S.greeneK(p, q), w, 2e-6, `K where residue = 1/4 for ${p}/${q}`);
{ const g = S.goldenApproximants(12); const last = g[g.length - 1]; ok(g[2].p === 2 && g[2].q === 3 && Math.abs(last.p / last.q - 0.6180339887) < 2e-3, 'golden approximants 1/1, 1/2, 2/3, 3/5 ...'); }
near(S.greeneK(89, 144, 0.95, 0.99), 0.9716349, 2e-4, 'Greene K_c from 89/144 is close to the accepted 0.971635');
for (const [K, w] of REF.j2) near(S.besselJ(K === 3 ? 0 : 2, K), w, 1e-10, `Bessel J at ${K}`);
near(S.dQuasilinear(10), 25, 1e-12, 'quasilinear D = K^2/4');
{ const d = S.diffusion(20, 2000, 100, 3); near(d.ratio, S.dRechesterWhite(20) / S.dQuasilinear(20), 0.1, 'measured D/D_ql at K=20 matches the Rechester-White factor'); }
{ const d = S.diffusion(0.5, 200, 200, 3); ok(d.ratio < 0.2, 'D is far below quasilinear for K = 0.5 (tori block diffusion)'); }
for (const [m, h, n, q, p, wq, wp] of REF.integ) { const id = { euler: 'euler', se: 'symplectic-euler', verlet: 'verlet' }[m]; const s = [q, p]; for (let i = 0; i < n; i++) S.integrateStep(id, s, h); near(s[0], wq, 1e-9, `${m} integrator q`); near(s[1], wp, 1e-9, `${m} integrator p`); }
{ const r = S.integratorRun('euler', 0.1, 1000, 1, 0); ok(Math.abs(r.err[r.err.length - 1] - REF.eulerHdrift) < 1e-8 && r.err[r.err.length - 1] > 1, 'explicit Euler energy error grows (matches numpy)'); }
{ const v = S.integratorRun('verlet', 0.1, 100000, 1, 0, 400), mx = Math.max(...v.err.map(Math.abs)); ok(mx < 5e-3, `Verlet energy error stays bounded over 10^5 steps (max ${mx.toExponential(2)})`);
  const y = S.integratorRun('yoshida4', 0.1, 100000, 1, 0, 400); ok(Math.max(...y.err.map(Math.abs)) < mx, 'Yoshida 4th order has a smaller bounded error than Verlet');
  const e = S.integratorRun('euler', 0.1, 1, 1, 0, 1); near(e.area[1], 1 + 0.01 * Math.cos(1), 1e-7, 'explicit Euler one step has det J = 1 + h^2 cos q, not 1 (area is not kept)'); const w = S.integratorRun('symplectic-euler', 0.05, 2000, 1, 0, 100); near(w.area[w.area.length - 1], 1, 1e-4, 'symplectic Euler keeps det J = 1 after 2000 steps'); const yy = S.integratorRun('yoshida4', 0.1, 5000, 2, 0, 50); near(yy.area[yy.area.length - 1], 1, 1e-4, 'Yoshida keeps det J = 1'); }
{ const s = [1, 0]; for (let i = 0; i < 1000; i++) S.integrateStep('rk4', s, 0.1); near(s[0], REF.exact100[0], 1e-3, 'RK4 vs scipy solve_ivp at t = 100 (q)'); near(s[1], REF.exact100[1], 1e-3, 'RK4 p'); }
near(S.symplecticDefect('standard', { K: 3, alpha: 0, beta: 0 }, [1, 2]), 0, 1e-12, 'standard map has det J = 1');
near(S.symplecticDefect('henon', { K: 0, alpha: 1.3, beta: 0 }, [0.4, -0.2]), 0, 1e-12, 'Henon map has det J = 1');
near(S.symplecticDefect('froeschle', { K: 1.2, alpha: 0, beta: 0.3 }, [0.1, 0.4, 0.7, 0.2]), 0, 1e-12, 'Froeschle map: J^T Omega J = Omega');
{ // tangent map matches finite differences in 4D
  const P = { K: 0.9, alpha: 0, beta: 0.4 }, s0 = [0.12, 0.33, 0.51, 0.77], J = S.jac('froeschle', P, s0); let md = 0;
  for (let j = 0; j < 4; j++) { const a = s0.slice(), b = s0.slice(); a[j] += 1e-6; b[j] -= 1e-6; S.step('froeschle', P, a); S.step('froeschle', P, b); for (let i = 0; i < 4; i++) { let d = (a[i] - b[i]) / 2e-6; md = Math.max(md, Math.abs(d - J[i][j])); } }
  ok(md < 1e-5, `Froeschle Jacobian matches finite differences (${md.toExponential(1)})`); }
{ const o = S.orbit('henon', { K: 0, alpha: Math.acos(0.24), beta: 0 }, [2, 2], 100); ok(o.escaped && o.count < 100, 'Henon orbit outside the stable region escapes and is reported'); }
{ const P = { K: 0, alpha: 0, beta: 0 }; ok(Number.isFinite(S.lyapunov('standard', { K: 0.1, alpha: 0, beta: 0 }, [1, 1], 1000)), 'Lyapunov exponent is finite for small K'); void P; }
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
