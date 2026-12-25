// Checks for src/lib/sci/schrodinger-2d.ts against numpy (FFT split-operator with a nonlinear term and absorbing edges; dense spectral
// Hamiltonian) and analytic results. Run: node tests/research2/schrodinger-2d.mjs
import { readFileSync } from 'node:fs';
import * as S from '../../src/lib/sci/schrodinger-2d.ts';
const rd = (f) => JSON.parse(readFileSync(new URL(f, import.meta.url), 'utf8'));
const ref = rd('./schrodinger-2d.ref.json'), inp = rd('./schrodinger-2d.in.json');
let fails = 0;
const ok = (c, msg) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${msg}`); if (!c) fails++; };
const near = (a, b, tol, msg) => ok(Math.abs(a - b) <= tol, `${msg} (got ${a}, want ${b})`);
const mk = (n, L, dt, g = 0, absorb = false, pot = 'free', over = {}) => { const sim = new S.Sim({ n, L, dt, g, absorb }); const spec = { ...S.defaultPot(pot), ...over }; const p = S.potentialFn(spec); sim.setPotential(p.f, p.timeDep, p.wall); return sim; };

// 1 split-operator evolution equals numpy (lattice potential, nonlinear term g = 0.8, absorbing edges, 60 steps)
{ const sim = mk(32, 10, 0.02, 0.8, true, 'lattice'); sim.gaussian(-1, 0.5, 0.9, 1.2, -0.4); sim.steps(60);
  let worst = 0; for (let i = 0; i < sim.re.length; i++) worst = Math.max(worst, Math.abs(sim.re[i] - ref.re[i]), Math.abs(sim.im[i] - ref.im[i]));
  ok(worst < 1e-11, `GPE split-operator with absorbing edges: wave function equals numpy after 60 steps (largest difference ${worst.toExponential(2)})`); }
// 2 initial packet matches the one numpy started from
{ const sim = mk(32, 10, 0.02, 0.8, true, 'lattice'); sim.gaussian(-1, 0.5, 0.9, 1.2, -0.4); ok(sim.re.every((v, i) => Math.abs(v - inp.re0[i]) < 1e-15) && sim.V.every((v, i) => Math.abs(v - inp.V[i]) < 1e-15), 'normalised Gaussian packet and lattice potential are as made for numpy'); }
// 3 dense spectral Hamiltonian (numpy eigvalsh) on a 16 x 16 grid
{ const sim = mk(16, 8, 0.02, 0, false, 'harmonic'); const e = S.eigenstates(sim, 8, { tol: 1e-9 });
  ok(e.energies.every((v, i) => Math.abs(v - ref.ev16[i]) < 2e-6), `lowest 8 levels equal numpy's dense Hamiltonian on the same grid (${e.energies.map((v) => v.toFixed(5)).join(' ')})`); }
// 4 harmonic oscillator levels hbar w (nx + ny + 1): 1, 2, 2, 3, 3, 3, 4 x4
{ const sim = mk(64, 14, 0.02, 0, false, 'harmonic'); const e = S.eigenstates(sim, 10); const want = [1, 2, 2, 3, 3, 3, 4, 4, 4, 4];
  ok(e.energies.every((v, i) => Math.abs(v - want[i]) < 1e-4), `harmonic levels w(nx + ny + 1) with their degeneracies (${e.energies.map((v) => v.toFixed(5)).join(' ')})`);
  const sim2 = mk(64, 14, 0.02, 0, false, 'harmonic', { a: 1, b: 2 }); const e2 = S.eigenstates(sim2, 6); const w2 = [1.5, 2.5, 3.5, 3.5, 4.5, 4.5].slice(0, 0);
  const exact = []; for (let nx = 0; nx < 6; nx++) for (let ny = 0; ny < 4; ny++) exact.push((nx + 0.5) * 1 + (ny + 0.5) * 2); exact.sort((a, b) => a - b); void w2;
  ok(e2.energies.every((v, i) => Math.abs(v - exact[i]) < 1e-4), 'anisotropic trap (wx = 1, wy = 2): levels (nx + 1/2) + 2 (ny + 1/2)'); }
// 5 square box with hard walls: E = pi^2 (nx^2 + ny^2) / (2 W^2)
{ const W = 6, sim = mk(64, 8, 0.02, 0, false, 'box', { a: W, b: 5000 }); const e = S.eigenstates(sim, 6); const want = [2, 5, 5, 8, 10, 10].map((v) => (v * Math.PI ** 2) / (2 * W * W));
  ok(e.energies.every((v, i) => Math.abs(v / want[i] - 1) < 0.02), `square box levels within 2 % (${e.energies.map((v) => v.toFixed(4)).join(' ')} vs ${want.map((v) => v.toFixed(4)).join(' ')})`); }
// 6 free packet spreading sigma(t) = sigma0 sqrt(1 + (t / 2 sigma0^2)^2), norm and energy conserved
{ const sim = mk(128, 40, 0.01); sim.gaussian(0, 0, 1, 0, 0); const o0 = sim.observables(); sim.steps(300); const o = sim.observables();
  near(o.sx, S.spreadSigma(1, 3), 1e-6, 'free packet: sigma_x(3) = sigma0 sqrt(1 + (t/2 sigma0^2)^2) = 1.8028'); near(o.sy, o.sx, 1e-9, '... equally in y');
  near(o.norm, 1, 1e-12, 'norm stays 1 over 300 steps'); near(o.energy, o0.energy, 1e-10, 'free energy stays 1/(4 sigma0^2) = 0.25'); near(o0.energy, 0.25, 1e-9, '... exactly'); }
// 7 drifting packet: <x> = x0 + p t, <p> = p
{ const sim = mk(128, 40, 0.01); sim.gaussian(-5, 2, 1, 2, -1); sim.steps(200); const o = sim.observables(); near(o.x, -5 + 2 * 2, 1e-6, 'packet with momentum 2 moves to x0 + p t'); near(o.y, 2 - 1 * 2, 1e-6, '... and in y'); near(o.px, 2, 1e-6, '<px> is conserved'); }
// 8 Ehrenfest: harmonic packet <x>(t) = x0 cos t; and d<p>/dt = <force> in an anharmonic lattice
{ const sim = mk(64, 20, 0.005, 0, false, 'harmonic'); sim.gaussian(3, 0, 1, 0, 0); sim.steps(400); const o = sim.observables(); near(o.x, 3 * Math.cos(2), 2e-5, 'harmonic oscillator: <x>(t = 2) = x0 cos(w t)');
  const s2 = mk(64, 16, 0.005, 0, false, 'lattice'); s2.gaussian(0.4, -0.3, 0.8, 0.5, 0.2); const p0 = s2.observables(); let I = 0, f0 = s2.meanForce();
  for (let k = 0; k < 400; k++) { s2.step(); const f1 = s2.meanForce(); I += 0.5 * (f0[0] + f1[0]) * 0.005; f0 = f1; } const p1 = s2.observables();
  near(p1.px - p0.px, I, 2e-3, `Ehrenfest theorem in a lattice: change in <px> equals the time integral of <force> (${(p1.px - p0.px).toFixed(5)})`); }
// 9 Gross-Pitaevskii ground state in a harmonic trap: Thomas-Fermi <r^2> = (2/3) sqrt(g/pi) / w and its g^(1/2) trend
{ const r2 = []; for (const g of [200, 800]) { const sim = mk(128, 20, 0.01, g, false, 'harmonic'); sim.groundState(0.01, 4000); const o = sim.observables(); r2.push(o.sx ** 2 + o.sy ** 2); near(r2[r2.length - 1] / S.tfMeanR2(g), 1, 0.05, `GPE g = ${g}: <r^2> within 5 % of Thomas-Fermi (${r2[r2.length - 1].toFixed(3)} vs ${S.tfMeanR2(g).toFixed(3)})`); }
  near(r2[1] / r2[0], 2, 0.1, 'quadrupling g doubles <r^2> (trend sqrt(g))'); }
// 10 edge cases: bad formula, a grid that is not a power of two, a wall potential
{ let msg = ''; try { S.potentialFn({ ...S.defaultPot('typed'), expr: 'sin(' }); } catch (e) { msg = e.message; } ok(msg.length > 0, 'a bad V(x, y, t) formula gives an error message'); let m2 = ''; try { new S.Sim({ n: 100, L: 10, dt: 0.01, g: 0, absorb: false }); } catch (e) { m2 = e.message; } ok(m2.includes('power of two'), 'a grid that is not a power of two is refused');
  const sl = S.potentialFn(S.defaultPot('slits')); ok(sl.f(-2, 0) === 400 && sl.f(-2, 1.5) === 0 && sl.f(-2, -1.5) === 0 && sl.f(0, 0) === 0, 'double slit: wall everywhere in the wall except the two openings'); }
console.log(fails ? `${fails} FAILED` : 'ALL PASSED'); process.exit(fails ? 1 : 0);
