// Checks for src/lib/sci/liquid-crystals.ts: Maier-Saupe numbers from scipy fsolve/brentq with 200-point Gauss-Legendre, the Freedericksz profile
// against a scipy solve_bvp solution of the Euler-Lagrange equation (tests/research2/liquid-crystals.ref.json), the Gooch-Tarry formula, and topology of the director relaxation.
import { readFileSync } from 'node:fs';
import * as L from '../../src/lib/sci/liquid-crystals.ts';
const ref = JSON.parse(readFileSync(new URL('./liquid-crystals.ref.json', import.meta.url), 'utf8'));
let bad = 0; const ok = (c, m) => { console.log(`${c ? 'PASS' : 'FAIL'}  liquid-crystals: ${m}`); if (!c) bad++; };
const ms = L.maierSaupe();
ok(Math.abs(ms.tNI - ref.tNI) < 1e-9 && Math.abs(ms.sNI - ref.SNI) < 1e-8, `Maier-Saupe transition kT/U = ${ref.tNI.toFixed(5)}, S = ${ref.SNI.toFixed(4)}`);
ok(Math.abs(L.msOrder(0.15) - ref['S_0.15']) < 1e-9 && Math.abs(L.msOrder(0.2) - ref['S_0.2']) < 1e-9, 'Maier-Saupe order S(0.15) and S(0.2) match scipy');
ok(Math.abs(ms.entropyJump - ref.dS) < 1e-8 && Math.abs(ms.tUpper - 0.2228) < 5e-4, 'entropy jump 0.418 k_B and nematic limit 0.2228');
ok(!Number.isFinite(L.msOrder(0.25)), 'no nematic solution above the limit (NaN, not a number)');
// Landau-de Gennes: at T_NI the nematic and isotropic free energies are equal and S is a minimum
{ const p = { a: 0.13e6, B: 1.6e6, C: 3.9e6, Tstar: 307.5 }, t = L.ldgTransition(p), f = (S) => L.ldgFree(p, S, t.TNI);
  ok(Math.abs(f(t.SNI)) < 1e-6 * 0.5 * p.a * 1 && Math.abs((f(t.SNI + 1e-6) - f(t.SNI - 1e-6)) / 2e-6) < 1, 'Landau-de Gennes: f(S_NI) = 0 and df/dS = 0 at T_NI');
  ok(Math.abs(L.ldgOrder(p, t.TNI) - t.SNI) < 1e-12 && !Number.isFinite(L.ldgOrder(p, t.Tss + 0.01)) && Number.isFinite(L.ldgOrder(p, t.Tss - 0.01)), 'order branch ends at T** = T* + B^2/(4aC)'); }
// Freedericksz
{ const c = { K11: 6.4e-12, K33: 10e-12, epsPerp: 7, dEps: 11.5, d: 5e-6 };
  ok(Math.abs(L.thresholdSplay(c.K11, c.dEps) - ref.Vth) < 1e-12, 'splay threshold pi sqrt(K11/(eps0 d_eps)) = 0.78762 V');
  for (const b of ref.bvp) { const r = L.freedericksz(c, ref.Vth * b.r); ok(Math.abs(r.thm - b.thm) < 3e-4 && Math.abs(r.theta[120] - b.thm) < 3e-4, `midplane tilt at ${b.r} x threshold matches solve_bvp (${b.thm.toFixed(4)} rad)`); }
  const below = L.freedericksz(c, ref.Vth * 0.9); ok(!below.distorted && below.thm === 0 && Math.max(...below.theta) === 0, 'no distortion below threshold');
  const r = L.freedericksz(c, ref.Vth * 2); ok(r.theta[0] === 0 || Math.abs(r.theta[0]) < 0.02, 'strong anchoring: tilt vanishes at the surfaces'); }
ok(L.freedericksz({ K11: 6.4e-12, K33: 10e-12, epsPerp: 7, dEps: -2, d: 5e-6 }, 5).message.length > 10, 'negative dielectric anisotropy gives a message');
// Jones calculus
ok(Math.abs(L.twistedNematic(5e-6, 0.1, 1.53, 550e-9, Math.PI / 2, true, 600) - ref.GT) < 2e-5 && Math.abs(L.goochTarry(5e-6, 0.1, 550e-9) - ref.GT) < 1e-12, `twisted nematic by Jones calculus equals Gooch-Tarry (${ref.GT.toFixed(6)})`);
ok(Math.abs(L.twistedNematic(5e-6, 0.1, 1.53, 550e-9, Math.PI / 2, true, 400) + L.twistedNematic(5e-6, 0.1, 1.53, 550e-9, Math.PI / 2, false, 400) - 1) < 1e-9, 'parallel and crossed transmissions add to 1 (no absorption)');
{ const d = (Math.sqrt(3) / 2) * 550e-9 / 0.1; ok(L.twistedNematic(d, 0.1, 1.53, 550e-9, Math.PI / 2, true, 600) < 1e-4, 'first Gooch-Tarry minimum at d Delta n = (sqrt 3 / 2) lambda'); }
ok(Math.abs(L.transmission(Array.from({ length: 50 }, () => ({ phi: 0, theta: 0 })), 1e-6, 1.5, 1.7, 500e-9, Math.PI / 4, -Math.PI / 4) - Math.sin(Math.PI * 0.2 * 1e-6 / 500e-9) ** 2) < 1e-12, 'a uniform plate between crossed polarisers gives sin^2(pi d Delta n / lambda)');
// director relaxation: topology
{ const f = L.createDirector(61, 1, 0, []); L.relaxDirector(f, 2500); const df = L.findDefects(f);
  ok(Math.abs(L.boundaryCharge(f) - 1) < 1e-9 && Math.abs(df.reduce((s, d) => s + d.charge, 0) - 1) < 1e-9, 'rim charge +1: the defect charges inside add up to +1'); }
{ const f = L.createDirector(61, 0.5, 0, []); L.relaxDirector(f, 2500); const df = L.findDefects(f); ok(df.length === 1 && df[0].charge === 0.5, 'rim charge +1/2 gives one +1/2 defect'); }
{ const f = L.createDirector(61, -1, 0, []); L.relaxDirector(f, 2500); const df = L.findDefects(f); ok(Math.abs(df.reduce((s, d) => s + d.charge, 0) + 1) < 1e-9, 'rim charge -1: defects add up to -1'); }
{ const f = L.createDirector(61, 0, 0.3, [{ x: -0.35, y: 0, s: 0.5 }, { x: 0.35, y: 0, s: -0.5 }]); L.relaxDirector(f, 500); const pinned = L.findDefects(f).length; L.annealDirector(f, 400, 1.2); L.relaxDirector(f, 2000); ok(pinned >= 2 && L.findDefects(f).length === 0 && Math.abs(L.boundaryCharge(f)) < 1e-9, `a +1/2 and -1/2 pair annihilate after annealing (${pinned} defects stay pinned on the lattice without it)`); }
{ const f = L.createDirector(41, 0, 0.7, []); L.relaxDirector(f, 200); ok(L.directorEnergy(f) < 1e-9 && L.findDefects(f).length === 0, 'uniform director has zero energy'); }
process.exit(bad ? 1 : 0);
