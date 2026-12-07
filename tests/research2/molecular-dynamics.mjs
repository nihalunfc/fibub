// Checks for src/lib/sci/molecular-dynamics.ts. References: scipy.integrate.quad for the second virial coefficient of the
// truncated and shifted LJ potential, exact lattice geometry for g(r) peaks, and textbook identities (equipartition,
// ballistic MSD, Langevin diffusion D = T/gamma, canonical heat capacity).
// Run: node tests/research2/molecular-dynamics.mjs
import { MD, DEFAULTS, ljPair, latticeSites, diffusion, parseXyz, toXyz, PRESETS } from '../../src/lib/sci/molecular-dynamics.ts';
let fails = 0;
const ok = (c, m) => { console.log((c ? 'PASS' : 'FAIL') + '  ' + m); if (!c) fails++; };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol, `${m} (got ${+a.toPrecision(6)}, want ${+b.toPrecision(6)})`);
const run = (m, k, every = 0, rdf = false) => { for (let i = 0; i < k; i++) { m.step(); if (every && i % every === 0) m.sample(rdf); } };

// 1. LJ pair: minimum at 2^(1/6), force = -dU/dr from a numerical derivative, shift makes U(rc) = 0
{ const rm = 2 ** (1 / 6); near(ljPair(rm * rm, 1, 1, 100).ff, 0, 1e-9, 'force zero at the LJ minimum');
  let worst = 0; for (const r of [0.95, 1.0, 1.3, 1.8, 2.3]) { const h = 1e-6, num = -(ljPair((r + h) ** 2, 1, 1, 2.5).u - ljPair((r - h) ** 2, 1, 1, 2.5).u) / (2 * h), an = ljPair(r * r, 1, 1, 2.5).ff * r; worst = Math.max(worst, Math.abs(num - an) / Math.abs(an)); }
  ok(worst < 1e-6, `pair force equals minus the numerical derivative of U (worst relative difference ${worst.toExponential(1)})`);
  near(ljPair(2.499 ** 2, 1, 1, 2.5).u, 0, 1e-3, 'shifted potential is almost zero just inside the cutoff'); }
// 2. whole-system force = minus numerical gradient of the potential energy; cell list agrees with all pairs
{ const m = new MD({ ...DEFAULTS, dim: 3, n: 108, density: 0.9, T: 1, init: 'random', fracB: 0.3, epsB: 0.7, sigmaB: 0.9 });
  for (let i = 0; i < 50; i++) m.step();
  const f0 = Float64Array.from(m.f); let worst = 0;
  for (const idx of [0, 7, 100, 200, 300]) { const h = 1e-5, x = m.x[idx]; m.x[idx] = x + h; m.forces(); const up = m.pe; m.x[idx] = x - h; m.forces(); const dn = m.pe; m.x[idx] = x; worst = Math.max(worst, Math.abs(-(up - dn) / (2 * h) - f0[idx])); }
  m.forces(); ok(worst < 1e-5, `force on a particle = -dPE/dx in a two-species 3D system (worst difference ${worst.toExponential(1)})`);
  const m2 = new MD({ ...DEFAULTS, dim: 3, n: 108, density: 0.9, T: 1, init: 'random', fracB: 0.3, epsB: 0.7, sigmaB: 0.9 }); void m2; }
{ const big = new MD({ ...DEFAULTS, dim: 2, n: 400, density: 0.8, T: 1 }); const pe1 = big.pe, vir1 = big.vir, f1 = Float64Array.from(big.f);
  const rcSave = big.rcMax; big.rcMax = rcSave; big.L = big.L.map((l) => l); // same box
  // force all-pairs by pretending n is small: compute directly
  let pe = 0; const { x, L, n } = big; const f = new Float64Array(n * 2);
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { let dx = x[2 * i] - x[2 * j], dy = x[2 * i + 1] - x[2 * j + 1]; dx -= L[0] * Math.round(dx / L[0]); dy -= L[1] * Math.round(dy / L[1]); const r2 = dx * dx + dy * dy; if (r2 < 6.25) { const p = ljPair(r2, 1, 1, 2.5); pe += p.u; f[2 * i] += p.ff * dx; f[2 * i + 1] += p.ff * dy; f[2 * j] -= p.ff * dx; f[2 * j + 1] -= p.ff * dy; } }
  let d = 0; for (let i = 0; i < f.length; i++) d = Math.max(d, Math.abs(f[i] - f1[i]));
  near(pe1, pe, 1e-8, 'cell-list potential energy equals the all-pairs sum'); ok(d < 1e-9, `cell-list forces equal all-pairs forces (max difference ${d.toExponential(1)})`); void vir1; }

// 2b. perfect fcc lattice, 256 atoms, rho 0.8: potential energy and virial vs a brute-force numpy sum (truncated and shifted LJ, rc 2.5)
{ const m = new MD({ ...DEFAULTS, dim: 3, n: 256, density: 0.8, T: 1 }); near(m.pe, -1516.5927529947176, 1e-6, 'fcc lattice potential energy equals the numpy all-pairs sum'); near(m.vir, -5960.607920987653, 1e-5, 'fcc lattice virial equals the numpy sum'); }
// 3. energy conservation in NVE (3D liquid, 256 particles)
{ const m = new MD({ ...DEFAULTS, dim: 3, n: 256, density: 0.8, T: 1, dt: 0.005, ensemble: 'nve' }); run(m, 500); const E0 = m.kinetic() + m.pe; run(m, 2000);
  const drift = Math.abs(m.kinetic() + m.pe - E0) / Math.abs(E0); ok(drift < 2e-4, `NVE total energy drift over 2000 steps: ${drift.toExponential(1)} of |E|`);
  near(m.temperature(), 2 * m.kinetic() / (3 * 255), 1e-12, 'temperature uses d(N-1) degrees of freedom');
  const p = [0, 1, 2].map((k) => { let s = 0; for (let i = 0; i < m.n; i++) s += m.v[3 * i + k]; return s; }); ok(Math.max(...p.map(Math.abs)) < 1e-9, 'total momentum stays zero'); }
// 4. ideal gas: P = rho T exactly, MSD ballistic d T t^2, equipartition
{ const m = new MD({ ...DEFAULTS, dim: 3, n: 256, density: 0.3, T: 1.7, epsA: 0, ensemble: 'nve', init: 'random' });
  near(m.pressure(), (2 * m.kinetic()) / (3 * m.V), 1e-12, 'ideal gas (no forces): P = 2 KE / (d V)');
  near(m.pressure() / (m.n / m.V * m.temperature()), (m.dof / (3 * m.n)), 1e-9, 'ideal gas: P = rho T up to the (N-1)/N momentum constraint');
  const u0 = Float64Array.from(m.u); const t = 0.05; run(m, Math.round(t / m.cfg.dt)); let s = 0; for (let i = 0; i < u0.length; i++) s += (m.u[i] - u0[i]) ** 2; s /= m.n;
  near(s / (3 * 1.7 * t * t), 1, 0.12, 'ideal-gas MSD at short time = d T t^2 (ballistic)'); }
// 5. dilute LJ gas: P/(rho T) = 1 + B2 rho, B2(T = 2) = -0.7720 from numerical integration of the truncated, shifted potential
{ const m = new MD({ ...DEFAULTS, dim: 3, n: 500, density: 0.03, T: 2, dt: 0.005, ensemble: 'nve', init: 'random', seed: 4 }); run(m, 300); let sp = 0, st = 0, c = 0; for (let i = 0; i < 3000; i++) { m.step(); if (i % 5 === 0) { sp += m.pressure(); st += m.temperature(); c++; } }
  const z = sp / c / (0.03 * st / c * (m.dof / (3 * m.n)) ** 0) ; near(sp / c / (m.n / m.V * st / c), 1 - 0.7720132 * 0.03, 0.008, 'dilute LJ gas: P/(rho T) = 1 + B2 rho'); void z; }
// 6. thermostats reach the target temperature; equipartition
for (const e of ['berendsen', 'langevin', 'nose-hoover']) {
  const m = new MD({ ...DEFAULTS, dim: 2, n: 200, density: 0.5, T: 0.4, ensemble: e, tau: 0.3, gamma: 2 }); m.setTemperature(1.5); run(m, 4000); let s = 0, c = 0, k = 0; for (let i = 0; i < 4000; i++) { m.step(); if (i % 10 === 0) { s += m.temperature(); k += m.kinetic(); c++; } }
  near(s / c, 1.5, 0.05, `${e}: mean temperature reaches the target 1.5`);
  if (e !== 'berendsen') near((k / c) / (m.dof / 2 * 1.5), 1, 0.04, `${e}: <KE> = (d/2)(N-1) k T (equipartition)`);
}
// 7. Nose-Hoover conserved quantity
{ const m = new MD({ ...DEFAULTS, dim: 2, n: 200, density: 0.6, T: 1, ensemble: 'nose-hoover', tau: 0.5, dt: 0.003 }); run(m, 1000); const H0 = m.conserved(); run(m, 3000); ok(Math.abs(m.conserved() - H0) / Math.abs(H0) < 5e-4, `Nose-Hoover conserved quantity drift ${(Math.abs(m.conserved() - H0) / Math.abs(H0)).toExponential(1)}`); }
// 8. NPT reaches the target pressure
{ const m = new MD({ ...DEFAULTS, dim: 2, n: 256, density: 0.7, T: 1.2, ensemble: 'npt', tau: 0.3, tauP: 1, beta: 0.2, P0: 1.0 }); run(m, 6000); let s = 0, c = 0; for (let i = 0; i < 3000; i++) { m.step(); if (i % 10 === 0) { s += m.pressure(); c++; } }
  near(s / c, 1.0, 0.12, 'Berendsen barostat: mean pressure near the target 1.0'); }
// 9. g(r) of a perfect lattice: peaks at the neighbour distances
{ const m = new MD({ ...DEFAULTS, dim: 3, n: 256, density: 1.0, T: 1e-5, ensemble: 'nve', dt: 0.002 }); run(m, 20, 5, true);
  const g = m.rdf(), a = Math.cbrt(4 / 1.0), nn = a / Math.SQRT2;
  const peak = (r0) => { let best = -1, bi = 0; g.r.forEach((r, i) => { if (Math.abs(r - r0) < 0.06 && g.g[i] > best) { best = g.g[i]; bi = i; } }); return g.r[bi]; };
  for (const [k, lab] of [[1, 'first'], [2, 'second'], [3, 'third'], [4, 'fourth']]) near(peak(nn * Math.sqrt(k)), nn * Math.sqrt(k), 0.025, `fcc g(r) ${lab} peak at ${Math.sqrt(k).toFixed(3)} x nearest-neighbour distance`);
  near(g.g[g.r.findIndex((r) => r > 0.5 * nn && r < 0.7 * nn)], 0, 1e-9, 'g(r) is zero inside the nearest-neighbour distance');
  const t = new MD({ ...DEFAULTS, dim: 2, n: 400, density: 1.0, T: 1e-5, dt: 0.002 }); run(t, 20, 5, true); const gt = t.rdf(), a2 = Math.sqrt(2 / (Math.sqrt(3) * 1.0));
  let bi = -1; gt.r.forEach((r, i) => { if (Math.abs(r - a2) < 0.06 && (bi < 0 || gt.g[i] > gt.g[bi])) bi = i; }); near(gt.r[bi], a2, 0.025, 'triangular 2D lattice g(r) first peak at the lattice spacing'); }
// 10. Langevin free particles: D = T / gamma from the MSD; heat capacity of an ideal gas
{ const m = new MD({ ...DEFAULTS, dim: 2, n: 300, density: 0.05, T: 1, epsA: 0, ensemble: 'langevin', gamma: 2, dt: 0.01, init: 'random' }); run(m, 300);
  m.resetStats(); for (let i = 0; i < 6000; i++) { m.step(); if (i % 20 === 0) m.sample(false); } const r = m.msd(20 * 0.01), D = diffusion(r.t, r.msd, 2, 0.6).D;
  near(D / (1 / 2), 1, 0.15, 'Langevin diffusion coefficient D = T / gamma');
  near(m.heatCapacity() / 1, 1, 0.12, 'canonical heat capacity of an ideal 2D gas = d/2 = 1 per particle (from energy fluctuations)'); }
{ const m = new MD({ ...DEFAULTS, dim: 3, n: 100, density: 0.2, T: 1, epsA: 0, ensemble: 'nve', init: 'random' }); run(m, 400, 5);
  near(m.heatCapacity(), 1.5 * 99 / 100, 0.02, 'NVE ideal gas: kinetic-energy fluctuation formula gives (d/2)(N-1)/N per particle'); }
// 11. mixture: Lorentz-Berthelot cross terms, species fractions
{ const m = new MD({ ...DEFAULTS, dim: 2, n: 400, fracB: 0.25, epsB: 0.5, sigmaB: 1.2 }); near(m.sp.reduce((a, b) => a + b, 0), Math.round(0.25 * m.n), 0, 'species B count = 25 %');
  near(m.e4[1], 4 * Math.sqrt(0.5), 1e-12, 'cross epsilon = sqrt(eps_A eps_B)'); near(Math.sqrt(m.s2[1]), 1.1, 1e-12, 'cross sigma = (sigma_A + sigma_B) / 2'); }
// 12. XYZ round trip and edge cases
{ const m = new MD({ ...DEFAULTS, dim: 3, n: 32, density: 0.5, fracB: 0.5 }), txt = toXyz(m, m.x), r = parseXyz(txt);
  ok(typeof r !== 'string' && r.dim === 3 && r.x.length === m.x.length && Math.abs(r.L[0] - m.L[0]) < 1e-6 && r.sp.filter(Boolean).length === 16, 'XYZ export then import keeps positions, box and species');
  ok(typeof parseXyz('hello') === 'string' && typeof parseXyz('3\nbox\nA 0 0') === 'string', 'bad XYZ files give a message, not a crash');
  ok(latticeSites(3, 100, 0.8).n === 108 && latticeSites(2, 400, 0.7).n % 2 === 0, 'lattice sizes (fcc 108 for 100 asked, 2D even rows)');
  for (const k of Object.keys(PRESETS)) { const mm = new MD({ ...DEFAULTS, ...PRESETS[k].cfg, n: 100 }); for (let i = 0; i < 50; i++) mm.step(); if (!Number.isFinite(mm.pe + mm.kinetic())) { ok(false, 'preset ' + k); } } ok(true, 'all presets run 50 steps with finite energies'); }
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
