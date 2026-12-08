// Checks for src/lib/sci/ginzburg-landau.ts: the 1D wall energy against scipy.solve_bvp (and its exact zero at kappa = 1/sqrt 2),
// the lattice Landau level and the upper critical field against scipy's tridiagonal eigenvalue solver and Hc2 = sqrt(2) kappa Hc,
// gauge invariance of the lattice free energy and of the dynamics, vortex number against flux quanta, the Meissner state,
// and the field-cooled onset of order near Hc2. Run: node tests/research2/ginzburg-landau.mjs
import { readFileSync } from 'node:fs';
import * as G from '../../src/lib/sci/ginzburg-landau.ts';
const ref = JSON.parse(readFileSync(new URL('./ginzburg-landau.ref.json', import.meta.url), 'utf8'));
let fails = 0;
const ok = (c, msg) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${msg}`); if (!c) fails++; };
const near = (a, b, tol, msg) => ok(Math.abs(a - b) <= tol, `${msg} (got ${a}, want ${b})`);

// 1 wall energy (units of Hc^2/8pi xi) against scipy solve_bvp for several kappa
for (const k of ['0.3', '0.5', '1', '2', '5']) near(G.wallSigma(Number(k)), ref[k], 1e-6, `N-S wall energy at kappa = ${k} equals scipy solve_bvp`);
// 2 sign change at kappa = 1/sqrt 2
near(G.wallSigma(1 / Math.SQRT2), 0, 1e-6, 'wall energy is zero at kappa = 1/sqrt(2)');
ok(G.wallSigma(0.5) > 0 && G.wallSigma(1) < 0, 'wall energy is positive (type I) below 1/sqrt(2) and negative (type II) above');
near(G.kappaCritical(), 1 / Math.SQRT2, 1e-5, 'bisection on the wall energy finds kappa_c = 0.70711');
// 3 linearised onset: the lattice lowest Landau level against scipy eigh_tridiagonal, and Hc2 = sqrt(2) kappa Hc
near(G.lowestLandau(0.5, 0.25), ref.landau['0.5_0.25'], 1e-10, 'lattice Landau level (b = 0.5, h = 0.25) equals scipy');
near(G.lowestLandau(2, 0.2), ref.landau['2_0.2'], 1e-10, 'lattice Landau level (b = 2, h = 0.2) equals scipy');
near(G.onsetCurl(0.25), ref.onset['0.25'], 1e-9, 'onset field on the lattice (h = 0.25) equals scipy brentq');
near(G.hc2Linearised(3, 0.05) / (Math.SQRT2 * 3), 1, 5e-4, 'linearised onset gives Hc2 = sqrt(2) kappa Hc (h = 0.05, within 0.05 %)');
ok(Math.abs(G.hc2Linearised(2, 0.1) - 2 * Math.SQRT2) < Math.abs(G.hc2Linearised(2, 0.5) - 2 * Math.SQRT2), 'the onset field converges to sqrt(2) kappa Hc as the grid is refined');
// 4 gauge invariance of the free energy, the vortex count and the dynamics
{ const mk = () => { const s = new G.GinzburgLandau({ kappa: 2, nx: 32, ny: 32, h: 0.5, H: 0.7, seed: 3 }); s.init('cooled'); s.step(600); return s; };
  const a = mk(), b = mk(), chi = new Float64Array(32 * 32); let r = 1; for (let i = 0; i < chi.length; i++) { r = (r * 16807) % 2147483647; chi[i] = (r / 2147483647) * 40 - 20; }
  const G0 = a.freeEnergy(), nv = a.vortices().length, mB = a.meanB(); b.gaugeTransform(chi);
  near(b.freeEnergy() / G0, 1, 1e-12, 'free energy is unchanged by a random gauge transformation'); ok(b.vortices().length === nv, 'vortex count is gauge invariant'); near(b.meanB(), mB, 1e-10, 'mean field is gauge invariant');
  a.step(300); b.step(300); let m = 0; for (let i = 0; i < chi.length; i++) m = Math.max(m, Math.abs(a.pr[i] ** 2 + a.pi[i] ** 2 - b.pr[i] ** 2 - b.pi[i] ** 2)); near(m, 0, 1e-9, 'after 300 more steps |psi|^2 is the same in both gauges'); }
// 5 vortex number against flux quanta: exact identity and the physical match (kappa = 2, field 1.13 Hc)
{ const s = new G.GinzburgLandau({ kappa: 2, nx: 56, ny: 56, h: 0.5, H: 0.8, seed: 2 }); s.init('cooled'); s.step(6000);
  const n = s.vortexCount(), flux = s.fluxQuanta();
  near(n, (s.boundaryPhaseSum() + flux * 2 * Math.PI) / (2 * Math.PI), 1e-6, 'sum of winding numbers = (boundary phase sum + flux) / 2 pi, an exact identity');
  ok(n > 30 && n <= flux && n >= 0.8 * flux, `vortex count (${n}) is 80 to 100 % of the flux quanta (${flux.toFixed(1)}); the rest is the Meissner edge layer`); ok(s.vortices().every((v) => v.n === 1), 'every vortex carries one flux quantum (n = +1)'); }
// 6 Meissner state well below Hc1 keeps the field out
{ const s = new G.GinzburgLandau({ kappa: 2, nx: 48, ny: 48, h: 0.5, H: 0.25 }); s.init('meissner'); s.step(4000); ok(s.vortices().length === 0, 'no vortices at H = 0.35 Hc (kappa = 2)'); ok(s.meanB() < 0.4 * 0.25, `field screened: mean B = ${s.meanB().toFixed(3)} < 40 % of H (edge layer of depth lambda only)`); near(s.meanPsi2(4), 1, 0.01, 'order parameter stays at 1 in the bulk'); }
// 7 field-cooled order near and above Hc2 = kappa (kappa = 2 so Hc2 = 2 H0)
{ const mk = (H) => { const s = new G.GinzburgLandau({ kappa: 2, nx: 48, ny: 48, h: 0.5, H, seed: 1 }); s.init('cooled', 0.3); s.step(5000); return s.meanPsi2(6); };
  const lo = mk(1.6), hi = mk(2.4); ok(lo > 0.02 && lo < 0.2, `below Hc2 the bulk is superconducting (|psi|^2 = ${lo.toFixed(3)} at B = 0.8 Hc2)`); ok(hi < 1e-6, `above Hc2 = sqrt(2) kappa Hc the bulk is normal (|psi|^2 = ${hi.toExponential(1)} at 1.2 Hc2)`); }
// 8 transport current: in the Meissner state the supercurrent through any vertical cut equals kappa J (Ampere's law on the lattice)
{ const s = new G.GinzburgLandau({ kappa: 2, nx: 40, ny: 40, h: 0.5, H: 0, J: 0.1 }); s.init('meissner'); s.step(6000);
  near(s.currentX(20) / (2 * 0.1), 1, 0.01, 'transport current: total supercurrent through a cut equals kappa J'); near(s.currentX(8) / s.currentX(30), 1, 0.01, '... the same at every cut (current conserved)');
  ok(s.vortices().length === 0, 'a small transport current moves no vortices into a Meissner sample'); }
// 9 geometry and edge cases
{ const d = new G.GinzburgLandau({ kappa: 2, nx: 64, ny: 64, h: 0.5, shape: 'disc', H: 0.5 }); const r = (63 * 0.5) / 2; near(d.area() / (Math.PI * r * r), 1, 0.06, 'a disc sample has area close to pi R^2');
  d.init('cooled'); d.step(200); ok(Number.isFinite(d.meanB()) && Number.isFinite(d.freeEnergy()), 'disc runs without non-finite numbers'); }
for (const [bad, why] of [[{ kappa: 0 }, 'kappa too small'], [{ h: 5 }, 'grid spacing too large'], [{ nx: 3 }, 'sample too small']]) { let t = false; try { new G.GinzburgLandau(bad); } catch (e) { t = String(e.message).length > 5; } ok(t, `friendly error for ${why}`); }
ok(Number.isNaN(G.hc1OverHc(0.5)) && G.hc1OverHc(5) > 0 && G.hc1OverHc(5) < 1, 'Hc1 theory is undefined for type I and between 0 and Hc for kappa = 5');
// 9 superheating field of the Meissner state: static 1D fold against scipy solve_bvp continuation, the first integral, and the asymptotes
{ const SH = JSON.parse(readFileSync(new URL('./ginzburg-landau.sh.ref.json', import.meta.url), 'utf8')), Hc = 1 / Math.SQRT2;
  for (const k of ['0.5', '1.0']) { const r = G.superheatingField(Number(k)); near(r.Hsh, SH[k].Hsh, 3e-3, `superheating field (1D fold) at kappa = ${k} equals scipy solve_bvp continuation`);
    for (const hh of ['0.6', '0.9']) { const m = G.meissnerState(Number(k), Number(hh) * Hc); near(m.f[0], SH[k].chk[hh][0], 3e-4, `Meissner order parameter at the surface, kappa = ${k}, H = ${hh} Hc, equals scipy`); near(m.A[0], SH[k].chk[hh][1], 3e-4, `Meissner vector potential at the surface, kappa = ${k}, H = ${hh} Hc, equals scipy`); } }
  { const m = G.meissnerState(2, 0.9 * Hc), f0 = m.f[0], A0 = m.A[0]; near(Math.sqrt(f0 * f0 * A0 * A0 + 0.5 * (1 - f0 * f0) ** 2), 0.9 * Hc, 2e-4, 'first integral H^2 = f0^2 A0^2 + (1 - f0^2)^2 / 2 holds for the computed profile'); }
  { const m = G.meissnerState(5, 0.1 * Hc); const i = m.x.findIndex((v) => v >= 5); near(m.A[i] / m.A[0], Math.exp(-1), 2e-3, 'weak field: the field decays as exp(-x / lambda) with lambda = kappa xi'); ok(m.f.every((v) => v > 0.99), 'weak field barely suppresses the order parameter'); }
  { const k = 0.03, r = G.superheatingField(k, { h: 0.002 }); near(r.Hsh / G.superheatingSmallKappa(k), 1, 0.03, 'kappa << 1: the fold approaches 2^(-1/4) / sqrt(kappa) (within 3% at kappa = 0.03)'); }
  { const r = G.superheatingField(50, { h: 0.1 }); near(r.Hsh, 1, 3e-3, 'kappa >> 1: the 1D fold tends to Hc (derived: the surface layer closes when f0 -> 0 at A0^2 = 1 - 1/sqrt 2)'); ok(r.f0 < 0.25, 'at the fold the surface order parameter is strongly suppressed'); }
  near(G.superheatingLargeKappa(), 0.745356, 1e-5, 'large-kappa value sqrt(5) / 3 = 0.7454 (published asymptote, full GL stability)');
  ok(G.superheatingField(1).Hsh > G.superheatingField(2).Hsh && G.superheatingField(2).Hsh > G.superheatingField(10).Hsh, 'the superheating field falls as kappa rises');
  ok(G.superheatingField(1).Hsh > 1, 'the superheating field is above Hc');
  const bad = G.meissnerState(1, 3); ok(!bad.converged, 'above the fold no Meissner profile exists and the solver says so (no NaN)'); }
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
