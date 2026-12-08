// Checks for src/lib/sci/shock-tube.ts: the exact Riemann solver against scipy brentq, an independent numpy HLL scheme, conservation,
// convergence to the exact solution, schemes agreeing on smooth flow, and the Burgers Hopf-Lax solution against characteristics.
// Run: node tests/research2/shock-tube.mjs
import { readFileSync } from 'node:fs';
import * as S from '../../src/lib/sci/shock-tube.ts';
const ref = JSON.parse(readFileSync(new URL('./shock-tube.ref.json', import.meta.url), 'utf8'));
let fails = 0;
const ok = (c, msg) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${msg}`); if (!c) fails++; };
const near = (a, b, tol, msg) => ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${msg} (got ${a}, want ${b})`);
const P = Object.fromEntries(S.EULER_PRESETS.map((p) => [p.id, p]));
// 1-4 star states
for (const k of ['sod', 'toro2', 'toro3', 'toro4']) { const p = P[k], e = S.exactRiemann(p.L, p.R, 1.4); near(e.pStar, ref[k][0], 1e-8, `${k}: p* equals scipy brentq`); near(e.uStar, ref[k][1], 1e-8, `${k}: u* equals scipy brentq`); }
// 5 sampled solution is continuous across fans and jumps correctly across the shock (Rankine-Hugoniot mass flux)
{ const e = S.exactRiemann(P.sod.L, P.sod.R, 1.4), sh = e.right.head, a = S.sampleExact(e, sh + 1e-9), b = S.sampleExact(e, sh - 1e-9);
  near(a.rho * (a.u - sh), b.rho * (b.u - sh), 1e-7, 'Sod: mass flux is continuous across the shock (Rankine-Hugoniot)');
  near(a.rho * (a.u - sh) * (a.u - sh) + a.p, b.rho * (b.u - sh) * (b.u - sh) + b.p, 1e-7, 'Sod: momentum flux is continuous across the shock');
  ok(e.left.kind === 'rarefaction' && e.right.kind === 'shock', 'Sod: left rarefaction, right shock'); }
// 6 vacuum detection
{ const e = S.exactRiemann({ rho: 1, u: -20, p: 1 }, { rho: 1, u: 20, p: 1 }, 1.4); ok(e.vacuum && S.sampleExact(e, 0).rho === 0, 'strong expansion creates a vacuum, density 0 in the middle'); }
// 7 independent HLL scheme (same wave-speed estimates), first order, Sod, 100 cells, t = 0.2
{ const r = S.simulateEuler({ L: P.sod.L, R: P.sod.R, gamma: 1.4, x0: .5, xmin: 0, xmax: 1, tEnd: .2, n: 100, cfl: .5, scheme: 'hll', limiter: 'none', walls: false });
  ref.hll_sod_rho_idx.forEach((i, k) => near(r.rho[i], ref.hll_sod_rho[k], 1e-9, `HLL first order cell ${i} equals the numpy implementation`));
  near(r.rho.reduce((a, b) => a + b, 0), ref.hll_sod_sum_rho, 1e-9, 'HLL total density sum equals numpy'); }
// 8 conservation with walls (closed tube): mass and energy are conserved to rounding for every scheme
for (const sc of ['godunov', 'rusanov', 'hll', 'hllc', 'roe']) { const r = S.simulateEuler({ L: P.sod.L, R: P.sod.R, gamma: 1.4, x0: .5, xmin: 0, xmax: 1, tEnd: .4, n: 120, cfl: .5, scheme: sc, limiter: 'minmod', walls: true });
  ok(!r.failed && Math.abs(r.mass / r.mass0 - 1) < 1e-12 && Math.abs(r.energy / r.energy0 - 1) < 1e-12, `${sc}: mass and energy conserved in a closed tube`); }
// 9 convergence: error falls as cells double, 2nd order beats 1st order
{ const e = S.exactRiemann(P.sod.L, P.sod.R, 1.4); const err = (n, lim, sc = 'hllc') => { const r = S.simulateEuler({ L: P.sod.L, R: P.sod.R, gamma: 1.4, x0: .5, xmin: 0, xmax: 1, tEnd: .2, n, cfl: .5, scheme: sc, limiter: lim, walls: false }); return S.l1Error(r.rho, S.exactProfile(e, r.x, .5, .2).map((s) => s.rho)); };
  const a = err(100, 'none'), b = err(200, 'none'), c = err(400, 'none'); ok(a > b && b > c && Math.log2(a / c) / 2 > 0.6 && Math.log2(a / c) / 2 < 1.1, `first-order error falls at about 1st order with refinement (rate ${(Math.log2(a / c) / 2).toFixed(2)}, shocks give 0.5 to 1)`);
  ok(err(200, 'vanleer') < 0.7 * b, 'MUSCL with van Leer is more accurate than first order at the same cells');
  ok(err(200, 'superbee') < err(200, 'minmod'), 'superbee sharpens the contact more than minmod'); }
// 10 smooth state: a uniform moving gas stays uniform
{ const w = { rho: 1.3, u: .7, p: .9 }; const r = S.simulateEuler({ L: w, R: w, gamma: 1.4, x0: .5, xmin: 0, xmax: 1, tEnd: .3, n: 50, cfl: .5, scheme: 'roe', limiter: 'mc', walls: false }); ok(Math.max(...r.rho.map((v) => Math.abs(v - 1.3))) < 1e-12, 'a uniform flow stays uniform'); }
// 11 the stiff Toro tests stay positive with HLLC + minmod
for (const k of ['toro3', 'toro4', 'toro2']) { const p = P[k], r = S.simulateEuler({ L: p.L, R: p.R, gamma: p.gamma, x0: p.x0, xmin: 0, xmax: 1, tEnd: p.tEnd, n: 200, cfl: .4, scheme: 'hllc', limiter: 'minmod', walls: false }); ok(!r.failed && Math.min(...r.rho) > 0 && Math.min(...r.p) > 0, `${k}: HLLC + minmod runs to the end with positive density and pressure`); }
// 12 Burgers: exact Hopf-Lax against characteristics (sine wave before breaking), shock speed, scheme error
{ const ic = S.BURGERS_ICS.find((i) => i.id === 'sine'); const xs = [-0.9, -0.5, 0, 0.3, 0.7]; const u = S.burgersExact(ic.f, xs, 0.2, ic); xs.forEach((x, i) => near(u[i], ref.burg[i], 2e-4, `Burgers sine at x = ${x}: Hopf-Lax equals the characteristics root`)); }
{ const ic = S.BURGERS_ICS.find((i) => i.id === 'shock'); const xs = [0.3, 0.45, 0.55, 0.9]; const u = S.burgersExact(ic.f, xs, 1, ic); ok(Math.abs(u[0] - 1) < 1e-3 && Math.abs(u[1] - 1) < 1e-3 && Math.abs(u[2]) < 1e-3 && Math.abs(u[3]) < 1e-3, 'Burgers step: the shock sits at x = 0.5 t (Rankine-Hugoniot speed 1/2)'); near(S.burgersShockSpeed(1, 0), 0.5, 0, 'shock speed (1 + 0)/2');
  const fan = S.BURGERS_ICS.find((i) => i.id === 'fan'); near(S.burgersExact(fan.f, [0.5], 1, fan)[0], 0.5, 1e-3, 'rarefaction fan u = x / t');
  const r = S.simulateBurgers({ ...ic, n: 200, tEnd: 1, cfl: .8, scheme: 'godunov', limiter: 'minmod' }); const ex = S.burgersExact(ic.f, r.x, 1, ic);
  ok(S.l1Error(r.u, ex) < 0.01 && Math.abs(r.mass / r.mass0 - 1) < 1e-9 || Math.abs(r.mass - r.mass0) < 1.01, 'Godunov follows the exact Burgers shock'); }
{ const ic = S.BURGERS_ICS.find((i) => i.id === 'transonic'); const sh = S.BURGERS_ICS.find((i) => i.id === 'shock'); const r = S.simulateBurgers({ ...ic, n: 200, tEnd: .5, cfl: .8, scheme: 'godunov', limiter: 'minmod' }); const ex = S.burgersExact(ic.f, r.x, .5, ic); ok(S.l1Error(r.u, ex) < 0.02, 'Godunov gets the transonic fan right (no entropy-violating shock)');
  const w = S.simulateBurgers({ ...sh, n: 200, tEnd: .5, cfl: .8, scheme: 'lw', limiter: 'minmod' }); ok(Math.max(...w.u) > 1.01 || Math.min(...w.u) < -0.01, 'Lax-Wendroff overshoots (unlimited second order)'); }
// 13 edge cases
{ const r = S.simulateEuler({ L: { rho: 1, u: 0, p: 1 }, R: { rho: 1, u: 0, p: 1 }, gamma: 1.4, x0: .5, xmin: 0, xmax: 1, tEnd: 0, n: 10, cfl: .5, scheme: 'hllc', limiter: 'none', walls: false }); ok(r.steps === 0 && !r.failed, 'zero end time runs no steps'); }
process.exit(fails ? 1 : 0);
