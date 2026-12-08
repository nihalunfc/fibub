// Checks for src/lib/sci/phase-field.ts against scipy (RK45 on the same Fourier-collocation equations, quad for the
// interface tension, brentq for the regular-solution binodal) and exact identities. Run: node tests/research2/phase-field.mjs
import { readFileSync } from 'node:fs';
import * as P from '../../src/lib/sci/phase-field.ts';
const ref = JSON.parse(readFileSync(new URL('./phase-field.ref.json', import.meta.url), 'utf8'));
let fails = 0;
const ok = (c, msg) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${msg}`); if (!c) fails++; };
const near = (a, b, tol, msg) => ok(Math.abs(a - b) <= tol, `${msg} (got ${a}, want ${b})`);

// 1-2 time accuracy: a striped field (varies along x only) against scipy RK45 of the same equations, n = 32
for (const [m, T, dt, tol] of [['ch', 40, 0.002, 4e-3], ['ac', 3, 0.0005, 2e-3]]) {
  const n = 32, s = new P.PhaseField({ n, dx: 1, eps: 1, phi0: 0, dt, model: m, noise: 0, seed: 1 });
  const f = new Float64Array(n * n); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) f[j * n + i] = ref.u0[i];
  s.setField(f); while (s.t < T - 1e-9) s.step();
  let err = 0, ey = 0; for (let i = 0; i < n; i++) err = Math.max(err, Math.abs(s.phi[i] - ref[m][i])); for (let j = 1; j < n; j++) ey = Math.max(ey, Math.abs(s.phi[j * n + 3] - s.phi[3]));
  ok(err < tol, `${m === 'ch' ? 'Cahn-Hilliard' : 'Allen-Cahn'} to t = ${T} equals scipy RK45 (max error ${err.toExponential(2)})`);
  ok(ey < 1e-12, `${m}: a field that does not vary in y stays so`);
}
// 3 mass conservation (CH) and its absence (AC)
{ const s = new P.PhaseField({ n: 64, dx: 1, eps: 1, phi0: 0.2, dt: 0.5, model: 'ch', noise: 0.05, seed: 3 }); const m0 = s.mean(); for (let i = 0; i < 300; i++) s.step(); near(s.mean(), m0, 1e-12, 'Cahn-Hilliard conserves the mean of phi'); }
{ const s = new P.PhaseField({ n: 64, dx: 1, eps: 1, phi0: 0.2, dt: 0.1, model: 'ac', noise: 0.05, seed: 3 }); const m0 = s.mean(); for (let i = 0; i < 300; i++) s.step(); ok(Math.abs(s.mean() - m0) > 0.05, 'Allen-Cahn does not conserve it (it goes to the nearest well)'); }
// 4 energy only falls (stabilised scheme)
{ const s = new P.PhaseField({ n: 64, dx: 1, eps: 1, phi0: 0, dt: 0.5, model: 'ch', noise: 0.05, seed: 5 }); let prev = s.energy(), up = 0; for (let i = 0; i < 400; i++) { s.step(); const e = s.energy(); if (e > prev + 1e-12) up++; prev = e; } ok(up === 0, 'the free energy never rises over 400 steps'); }
// 5 interface tension and width
{ const n = 128, eps = 1, s = new P.PhaseField({ n, dx: 0.5, eps, phi0: 0, dt: 0.05, model: 'ac', noise: 0, seed: 1 });
  const f = new Float64Array(n * n); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = (i + 0.5) * 0.5, L = n * 0.5; const d1 = x - L / 4, d2 = x - 3 * L / 4; f[j * n + i] = Math.tanh(d1 / (Math.SQRT2 * eps)) * -Math.tanh(d2 / (Math.SQRT2 * eps)) * 1; }
  s.setField(f); const F = s.energy() * n * 0.5 * n * 0.5 / (n * 0.5); // energy per unit length of both walls
  near(F / 2, ref.sigma, 2e-3, 'tanh wall energy equals the quadrature value 2 sqrt2 eps / 3'); near(P.surfaceTension(1), ref.sigma, 1e-12, 'surfaceTension = 2 sqrt(2)/3 eps'); }
// 6 linear theory
near(P.fastestK(0, 1), Math.SQRT1_2, 1e-12, 'fastest wave number at phi0 = 0 is 1/sqrt 2');
near(P.growthRate('ch', 0, 1, Math.SQRT1_2), 0.25, 1e-12, 'its growth rate is 1/4');
ok(P.fastestK(0.6, 1) === 0 && P.growthRate('ch', 0.6, 1, 0.5) < 0, 'outside the spinodal (|phi0| > 1/sqrt 3) nothing grows');
{ // measured growth of a small mode
  const n = 64, k = (2 * Math.PI * 5) / n, s = new P.PhaseField({ n, dx: 1, eps: 1, phi0: 0, dt: 0.002, model: 'ch', noise: 0, seed: 1 }); const f = new Float64Array(n * n); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) f[j * n + i] = 1e-4 * Math.cos(k * i); s.setField(f);
  const amp = () => { let m = 0; for (let i = 0; i < n; i++) m = Math.max(m, Math.abs(s.phi[i])); return m; }; const a0 = amp(); while (s.t < 10 - 1e-9) s.step();
  near(Math.log(amp() / a0) / 10, P.growthRate('ch', 0, 1, k), 3e-3, 'measured growth rate of a cosine mode equals -k^2 (f\'\' + eps^2 k^2)'); }
// 7 regular-solution curves against scipy brentq
{ const b = P.regularBinodal(0.5); near(b[0], ref['bin0.5'], 1e-9, 'regular solution binodal at T/Tc = 0.5'); near(P.regularBinodal(0.8)[0], ref['bin0.8'], 1e-9, 'and at T/Tc = 0.8'); near(P.regularSpinodal(0.5)[0], ref['sp0.5'], 1e-12, 'spinodal at T/Tc = 0.5');
  near(P.regularFpp(P.regularSpinodal(0.5)[0], 0.5), 0, 1e-9, 'f\'\' vanishes at the spinodal'); near(P.regularFp(b[0], 0.5), 0, 1e-9, 'f\' vanishes at the binodal (symmetric tangent)'); ok(P.regularBinodal(1.2) === null, 'no binodal above Tc'); }
// 8 coarsening exponents
{ const run = (m, dt, T, phi0) => { const s = new P.PhaseField({ n: 128, dx: 1, eps: 1, phi0, dt, model: m, noise: 0.05, seed: 11 }); const t = [], L = []; let nxt = 1; while (s.t < T) { s.step(); if (s.t >= nxt) { t.push(s.t); L.push(s.lengthEnergy()); nxt *= 1.25; } } return P.exponent(t, L, T / 30); };
  const t0 = Date.now(); const a = run('ch', 0.5, 4000, 0); console.log('   (CH fit', a, ((Date.now() - t0) / 1000).toFixed(1), 's)');
  ok(a && Math.abs(a.slope - 1 / 3) < 0.08, `Cahn-Hilliard coarsening L ~ t^${a && a.slope.toFixed(2)} (theory 1/3)`);
  const b = run('ac', 0.2, 800, 0); console.log('   (AC fit', b, ')'); ok(b && Math.abs(b.slope - 0.5) < 0.15, `Allen-Cahn coarsening L ~ t^${b && b.slope.toFixed(2)} (theory 1/2)`); }
// edge: exponent with too few points
ok(P.exponent([1, 2], [1, 2], 0) === null, 'exponent needs 3 points');
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
