// Checks for src/lib/sci/turbulence-2d.ts: exact solutions (Taylor-Green decay, laminar Kolmogorov flow, analytic velocity
// round trip), conservation at nu = 0, the forcing injection rate, and trajectories against numpy (the same IFRK4 scheme
// written with numpy.fft). Run: node tests/research2/turbulence-2d.mjs
import { readFileSync } from 'node:fs';
import * as T from '../../src/lib/sci/turbulence-2d.ts';
const ref = JSON.parse(readFileSync(new URL('./turbulence-2d.ref.json', import.meta.url), 'utf8'));
let fails = 0;
const ok = (c, msg) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${msg}`); if (!c) fails++; };
const near = (a, b, tol, msg) => ok(Math.abs(a - b) <= tol, `${msg} (got ${a}, want ${b})`);
const maxd = (a, b) => { let m = 0; for (let i = 0; i < a.length; i++) m = Math.max(m, Math.abs(a[i] - b[i])); return m; };

// 1 Taylor-Green: exact decay exp(-2 nu k^2 t) of the energy (k^2 = 2) and exp(-2 nu k^2 t) of the enstrophy too
{ const N = 32, nu = 0.05, s = new T.Turbulence2D({ N, nu }); s.setVorticity(T.taylorGreen(N)); const E0 = s.energy(), Z0 = s.enstrophy();
  for (let i = 0; i < 200; i++) s.step(0.01);
  near(s.energy() / E0, Math.exp(-2 * nu * 2 * s.t), 1e-12, 'Taylor-Green energy decays as exp(-2 nu k^2 t), k^2 = 2');
  near(s.enstrophy() / Z0, Math.exp(-2 * nu * 2 * s.t), 1e-12, 'Taylor-Green enstrophy decays at the same rate'); near(E0, 0.25, 1e-14, 'Taylor-Green initial energy is 1/4'); }
// 2 trajectories against numpy (same scheme, fixed dt): viscous, hyperviscous with friction, inviscid, Kolmogorov forced
const N = 32, run = (p, dt, n) => { const s = new T.Turbulence2D({ N, ...p }); s.setVorticity(ref.w0); for (let i = 0; i < n; i++) s.step(dt); return s.vorticity(); };
near(maxd(run({ nu: 0.01 }, 0.01, 60), ref.visc), 0, 1e-11, 'viscous run (60 steps) equals numpy');
near(maxd(run({ nu: 0.002, nuH: 1e-6, pH: 2, mu: 0.05 }, 0.01, 60), ref.hyper), 0, 1e-11, 'hyperviscosity (k^4) plus friction run equals numpy');
near(maxd(run({ nu: 0 }, 0.005, 100), ref.inv), 0, 1e-11, 'inviscid run (100 steps) equals numpy');
near(maxd(run({ nu: 0.01, mu: 0.02, forcing: { kind: 'kolmogorov', amp: 0.3, n: 3 } }, 0.01, 60), ref.kolm), 0, 1e-11, 'Kolmogorov-forced run equals numpy');
// 3 conservation at nu = 0 for a smooth, well-resolved flow (energy and enstrophy are both invariants)
{ const s = new T.Turbulence2D({ N: 64, nu: 0 }); s.setVorticity(T.vortexPair(64, 1.6, 0.5)); const E0 = s.energy(), Z0 = s.enstrophy(); for (let i = 0; i < 100; i++) s.step(0.01);
  ok(Math.abs(s.energy() / E0 - 1) < 1e-8, `inviscid energy conserved (relative drift ${(s.energy() / E0 - 1).toExponential(2)})`);
  ok(Math.abs(s.enstrophy() / Z0 - 1) < 1e-8, `inviscid enstrophy conserved (relative drift ${(s.enstrophy() / Z0 - 1).toExponential(2)})`); }
// 4 velocity: divergence free, and an analytic stream function is reproduced to rounding (spectral accuracy)
{ const s = new T.Turbulence2D({ N: 32, nu: 0 }); s.setVorticity(ref.w0); s.updateVelocity(); ok(s.divergence() < 1e-12, `velocity is divergence free (${s.divergence().toExponential(1)})`);
  const n = 32, h = (2 * Math.PI) / n, u = new Float64Array(n * n), v = new Float64Array(n * n);
  // psi = cos x cos 2y gives u = d psi/dy = -2 cos x sin 2y, v = -d psi/dx = sin x cos 2y
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = i * h, y = j * h; u[j * n + i] = -2 * Math.cos(x) * Math.sin(2 * y); v[j * n + i] = Math.sin(x) * Math.cos(2 * y); }
  s.setVelocity(u, v); s.updateVelocity(); near(maxd(s.u, u), 0, 1e-13, 'u recovered from vorticity equals the analytic field'); near(maxd(s.v, v), 0, 1e-13, 'v recovered equals the analytic field');
  near(maxd(s.vorticity(), Float64Array.from(u, (_, k) => { const i = k % n, j = (k - i) / n, x = i * h, y = j * h; return Math.cos(x) * Math.cos(2 * y) + 4 * Math.cos(x) * Math.cos(2 * y); })), 0, 1e-12, 'w = dv/dx - du/dy = 5 cos x cos 2y'); }
// 5 spectrum adds up to the energy; a single mode lands in its own shell
{ const s = new T.Turbulence2D({ N: 64, nu: 0 }); s.setVorticity(T.randomVorticity(64, 8, 0.7, 3)); near(s.spectrum().reduce((a, b) => a + b, 0), s.energy(), 1e-13, 'sum of E(k) equals the energy'); near(s.energy(), 0.7, 1e-12, 'random initial field has the requested energy');
  const t = new T.Turbulence2D({ N: 64, nu: 0 }); t.setVorticity(Float64Array.from({ length: 64 * 64 }, (_, k) => Math.cos((3 * ((k % 64) * 2 * Math.PI)) / 64))); const sp = t.spectrum(); ok(sp[2] > 0 && sp.every((x, i) => i === 2 || x < 1e-25), 'cos(3x) puts all its energy in the shell k = 3'); near(sp[2], 0.5 / (2 * 9), 1e-14, '... and E(3) = <w^2>/(2 k^2) = 1/36'); }
// 6 laminar Kolmogorov flow is an exact steady solution: w = U n sin(n y), U = F / (nu n^2)
{ const s = new T.Turbulence2D({ N: 32, nu: 0.02, forcing: { kind: 'kolmogorov', amp: 0.2, n: 4 } }); const w0 = T.kolmogorovFlow(32, 0.2, 0.02 * 16, 4, 0); s.setVorticity(w0); for (let i = 0; i < 100; i++) s.step(0.02); near(maxd(s.vorticity(), w0), 0, 1e-12, 'laminar Kolmogorov flow stays steady under its forcing'); }
// 7 random band forcing injects energy at the requested rate (nu = 0, from rest, mean of 10 seeds)
{ let sum = 0; for (let sd = 1; sd <= 10; sd++) { const s = new T.Turbulence2D({ N: 32, nu: 0, seed: sd, forcing: { kind: 'band', eps: 0.5, kf: 6, width: 2 } }); for (let i = 0; i < 100; i++) s.step(0.005); sum += s.energy(); }
  near(sum / 10 / 0.5, 0.5, 0.06, 'band forcing: mean energy after t = 0.5 is eps t'); }
// 8 edge cases
for (const [bad, why] of [[{ N: 100 }, 'N not a power of two'], [{ nu: -1 }, 'negative viscosity'], [{ N: 32, forcing: { kind: 'band', eps: 1, kf: 30, width: 1 } }, 'forcing band outside the resolved modes']]) { let thrown = false; try { new T.Turbulence2D(bad); } catch (e) { thrown = String(e.message).length > 5; } ok(thrown, `friendly error for ${why}`); }
{ const s = new T.Turbulence2D({ N: 32, nu: 0 }); s.setVorticity(new Float64Array(32 * 32)); s.step(0.1); ok(s.energy() === 0 && s.stableDt() > 0, 'a flow at rest stays at rest and still gives a positive time step'); }
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
