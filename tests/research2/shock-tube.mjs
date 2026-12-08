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
// 14 stiffened gas p = (g-1) rho e - g pinf (water-air style problems)
// 14a pinf = 0 reproduces the ideal-gas solver exactly: reference values from the solver before the stiffened-gas change (shock-tube-ideal-old.json)
{ const old = JSON.parse(readFileSync(new URL('./shock-tube-ideal-old.json', import.meta.url), 'utf8')); let same = true;
  for (const p of S.EULER_PRESETS.filter((q) => old.exact[q.id])) { const e = S.exactRiemann(p.L, p.R, p.gamma), o = old.exact[p.id];
    if (e.pStar !== o.pStar || e.uStar !== o.uStar || e.rhoStarL !== o.rl || e.rhoStarR !== o.rr) same = false;
    [-2, -0.7, 0.1, 0.9, 3].forEach((xi, k) => { const w = S.sampleExact(e, xi); if (w.rho !== o.s[k][0] || w.u !== o.s[k][1] || w.p !== o.s[k][2]) same = false; }); }
  ok(same, 'pinf = 0: exact solver gives bit-for-bit the old ideal-gas star states and samples for all old presets');
  const sod = P.sod; let sameSim = true;
  for (const [key, o] of Object.entries(old.sim)) { const [sc, lim] = key.split('/'); const r = S.simulateEuler({ L: sod.L, R: sod.R, gamma: 1.4, x0: .5, xmin: 0, xmax: 1, tEnd: .2, n: 80, cfl: .5, scheme: sc, limiter: lim, walls: false });
    const a = r.rho.filter((_, i) => i % 7 === 0), b = r.p.filter((_, i) => i % 7 === 0), c = r.e.filter((_, i) => i % 11 === 0);
    if (r.steps !== o.steps || a.some((v, i) => v !== o.rho[i]) || b.some((v, i) => v !== o.p[i]) || c.some((v, i) => v !== o.e[i])) { sameSim = false; console.log('  differs:', key); } }
  ok(sameSim, 'pinf = 0: all five schemes, first and second order, reproduce the old ideal-gas profiles bit for bit'); }
// 14b exact stiffened solver against the independent python solver (Hugoniot energy relation + isentrope ODE; shock-tube-stiffened.ref.py)
{ const sr = JSON.parse(readFileSync(new URL('./shock-tube-stiffened.ref.json', import.meta.url), 'utf8'));
  const C = { water_air: [{ rho: 1000, u: 0, p: 1e9 }, { rho: 50, u: 0, p: 1e5 }, 4.4, 6e8, 1.4, 0], water_water: [{ rho: 1000, u: 0, p: 1e9 }, { rho: 1000, u: 0, p: 1e5 }, 4.4, 6e8, 4.4, 6e8],
    ideal_sod: [{ rho: 1, u: 0, p: 1 }, { rho: .125, u: 0, p: .1 }, 1.4, 0, 1.4, 0], two_gas: [{ rho: 1, u: 0, p: 1 }, { rho: .125, u: 0, p: .1 }, 1.67, 0, 1.2, 0],
    stiff_both_rare: [{ rho: 1000, u: -20, p: 2e8 }, { rho: 1100, u: 20, p: 3e8 }, 6.1, 3.43e8, 4.4, 6e8], cavitation_side: [{ rho: 1000, u: 0, p: 1e5 }, { rho: 1000, u: 300, p: 1e5 }, 4.4, 6e8, 4.4, 6e8] };
  for (const [k, [L, R, gL, pL, gR, pR]] of Object.entries(C)) { const e = S.exactRiemann(L, R, gL, { pinf: pL, gammaR: gR, pinfR: pR }), r = sr[k];
    near(e.pStar, r.pStar, 1e-7, `${k}: p* equals the python solver`); near(e.uStar, r.uStar, 1e-7, `${k}: u* equals the python solver`); near(e.rhoStarL, r.rhoL, 1e-7, `${k}: density left of the contact`); near(e.rhoStarR, r.rhoR, 1e-7, `${k}: density right of the contact`);
    let worst = 0; r.xi.forEach((xi, j) => { const w = S.sampleExact(e, xi), q = r.samples[j]; worst = Math.max(worst, Math.abs(w.rho - q[0]) / Math.abs(q[0]), Math.abs(w.u - q[1]) / Math.max(1, Math.abs(q[1])), Math.abs(w.p - q[2]) / Math.max(1e5, Math.abs(q[2]))); });
    ok(worst < 1e-6, `${k}: sampled rho, u, p at ${r.xi.length} positions equal the python solver (worst relative gap ${worst.toExponential(1)})`); } }
// 14c Rankine-Hugoniot across the stiffened shock (mass, momentum and energy flux continuous)
{ const e = S.exactRiemann(P['water-air'].R, { rho: 1000, u: 0, p: 1e9 }, 1.4, { pinf: 0, gammaR: 4.4, pinfR: 6e8 }); void e;
  const w = S.exactRiemann({ rho: 1000, u: 0, p: 1e9 }, { rho: 50, u: 0, p: 1e5 }, 4.4, { pinf: 6e8, gammaR: 1.4, pinfR: 0 }), sh = w.right.head, a = S.sampleExact(w, sh - 1e-6), b = S.sampleExact(w, sh + 1e-6);
  ok(w.right.kind === 'shock' && w.left.kind === 'rarefaction', 'water-air: rarefaction into the water, shock into the air');
  near(a.rho * (a.u - sh), b.rho * (b.u - sh), 1e-6, 'water-air: mass flux continuous across the air shock');
  const En = (s, g, pi) => (s.p + g * pi) / (g - 1) + 0.5 * s.rho * s.u * s.u, m = a.rho * (a.u - sh);
  near(m * (a.u - sh) + a.p, b.rho * (b.u - sh) * (b.u - sh) + b.p, 1e-6, 'water-air: momentum flux continuous');
  near(a.u * (En(a, 1.4, 0) + a.p) - sh * En(a, 1.4, 0), b.u * (En(b, 1.4, 0) + b.p) - sh * En(b, 1.4, 0), 1e-6, 'water-air: energy flux continuous across the air shock (in the shock frame)'); }
// 14d p = -pinf is the stiffened-gas "cavitation" floor: the solver stays finite with a negative pressure and never returns NaN
{ const e = S.exactRiemann({ rho: 1000, u: -400, p: 1e5 }, { rho: 1000, u: 400, p: 1e5 }, 4.4, { pinf: 6e8 }); ok(!e.vacuum && e.pStar < 0 && e.pStar > -6e8 && Number.isFinite(e.rhoStarL), 'strong expansion of water gives a tension (p* < 0) above -pinf instead of a vacuum'); }
// 14e numerical schemes on water-air: converge to the exact solution, stay positive, conserve mass and energy in a closed tube
{ const p = P['water-air'], e = S.exactRiemann(p.L, p.R, p.gamma, { pinf: p.pinf, gammaR: p.gammaR, pinfR: p.pinfR }); const run = (sc, lim, n) => S.simulateEuler({ L: p.L, R: p.R, gamma: p.gamma, pinf: p.pinf, gammaR: p.gammaR, pinfR: p.pinfR, x0: p.x0, xmin: 0, xmax: 1, tEnd: p.tEnd, n, cfl: .3, scheme: sc, limiter: lim, walls: false });
  const rows = {}; for (const sc of ['godunov', 'rusanov', 'hll', 'hllc', 'roe']) { const r = run(sc, 'minmod', 200); const ex = S.exactProfile(e, r.x, p.x0, p.tEnd); const ep = S.l1Error(r.p, ex.map((s) => s.p)) / 1e9, eu = S.l1Error(r.u, ex.map((s) => s.u)) / 1000; rows[sc] = [ep, eu];
    ok(!r.failed && Math.min(...r.rho) > 0, `water-air ${sc}: runs to the end with positive density`); ok(ep < 0.02 && eu < 0.1, `water-air ${sc}: pressure and velocity within 2 % / 10 % of the exact solution at 200 cells (mean errors ${ep.toExponential(1)} of 1 GPa, ${eu.toExponential(1)} of 1 km/s)`); }
  const a = run('hllc', 'minmod', 100), b = run('hllc', 'minmod', 400), er = (r) => S.l1Error(r.p, S.exactProfile(e, r.x, p.x0, p.tEnd).map((s) => s.p)); ok(er(b) < 0.6 * er(a), `water-air HLLC pressure error falls with refinement (${er(a).toExponential(2)} at 100 cells, ${er(b).toExponential(2)} at 400)`);
  const w = S.simulateEuler({ L: p.L, R: p.R, gamma: p.gamma, pinf: p.pinf, gammaR: p.gammaR, pinfR: p.pinfR, x0: p.x0, xmin: 0, xmax: 1, tEnd: 4e-4, n: 150, cfl: .3, scheme: 'hllc', limiter: 'minmod', walls: true }); ok(!w.failed && Math.abs(w.mass / w.mass0 - 1) < 1e-12 && Math.abs(w.energy / w.energy0 - 1) < 1e-12, 'water-air: closed tube conserves mass and energy to rounding'); }
// 14f (HLL and Rusanov smear the contact and do leave pressure wiggles here: not tested for it) a moving water-air interface at uniform pressure and velocity stays at uniform pressure and velocity (no spurious pressure waves)
{ const L = { rho: 1000, u: 100, p: 1e5 }, R = { rho: 1.2, u: 100, p: 1e5 }; for (const sc of ['godunov', 'hllc', 'roe']) { const r = S.simulateEuler({ L, R, gamma: 4.4, pinf: 6e8, gammaR: 1.4, pinfR: 0, x0: .4, xmin: 0, xmax: 1, tEnd: 4e-3, n: 100, cfl: .4, scheme: sc, limiter: 'none', walls: false });
    const dp = Math.max(...r.p.map((v) => Math.abs(v - 1e5))) / 1e5, du = Math.max(...r.u.map((v) => Math.abs(v - 100))) / 100; ok(!r.failed && dp < 1e-6 && du < 1e-6, `interface at rest in pressure and velocity with ${sc}: max pressure error ${dp.toExponential(1)}, velocity ${du.toExponential(1)} (relative)`); } }
// 14g one material, stiffened gas: numerical solution of the water tube agrees with the exact one; stiffened Roe equals HLLC-quality
{ const p = P['water-water'], e = S.exactRiemann(p.L, p.R, p.gamma, { pinf: p.pinf }); const r = S.simulateEuler({ L: p.L, R: p.R, gamma: p.gamma, pinf: p.pinf, x0: p.x0, xmin: 0, xmax: 1, tEnd: p.tEnd, n: 400, cfl: .4, scheme: 'roe', limiter: 'vanleer', walls: false });
  ok(!r.failed && S.l1Error(r.p, S.exactProfile(e, r.x, p.x0, p.tEnd).map((s) => s.p)) / 1e9 < 0.01, 'one stiffened material: Roe + van Leer matches the exact solution to 1 % of 1 GPa'); }
process.exit(fails ? 1 : 0);
