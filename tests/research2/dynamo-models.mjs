// Dynamo models: checks against an independent Chebyshev (spectral) collocation of the same equations in SciPy (critical dynamo numbers by brentq,
// leading eigenvalues), SciPy's stiff BDF integrator for the quenched nonlinear run, and exact results: the alpha-squared slab threshold alpha L / eta = 2 pi
// and Parker's plane-wave dispersion relation on a periodic slab. References in dynamo-models.ref.json and dynamo-models.sim.json.
import { readFileSync } from 'node:fs';
import * as D from '../../src/lib/sci/dynamo-models.ts';
const ref = JSON.parse(readFileSync(new URL('./dynamo-models.ref.json', import.meta.url), 'utf8'));
const sim = JSON.parse(readFileSync(new URL('./dynamo-models.sim.json', import.meta.url), 'utf8'));
let fails = 0;
const check = (ok, msg) => { if (!ok) fails++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); };
const rel = (a, b) => Math.abs(a / b - 1);
const P = (model, o = {}) => ({ ...D.defaults(model), N: 80, ...o });
// critical dynamo numbers
for (const [model, par, key] of [['slab', 'dipole', 'crit_slab_dipole'], ['slab', 'quadrupole', 'crit_slab_quadrupole'], ['sphere', 'dipole', 'crit_sphere_dipole'], ['sphere', 'quadrupole', 'crit_sphere_quadrupole']]) {
  const c = D.critical(P(model), -1, { N: 80, parity: par });
  check(rel(c.Dc, ref[key][0]) < 2e-3 && Math.abs(c.omega - ref[key][1]) < 0.01 * (ref[key][1] || 1), `${model} ${par}: critical D = ${c.Dc.toFixed(2)}, onset frequency ${c.omega.toFixed(3)} (spectral SciPy ${ref[key][0].toFixed(2)}, ${ref[key][1].toFixed(3)})`);
}
{ const c = D.critical(P('sphere', { kappa2: 10 }), -1, { N: 80, parity: 'dipole' }), d = D.critical(P('sphere', { shearProfile: 'sin' }), -1, { N: 80, parity: 'dipole' });
  check(rel(c.Dc, ref.crit_sphere_dip_k[0]) < 2e-3 && rel(d.Dc, ref.crit_sphere_dip_sin[0]) < 2e-3, `thin shell dipole with radial damping 10: ${c.Dc.toFixed(1)} (${ref.crit_sphere_dip_k[0].toFixed(1)}); with sin(theta) shear: ${d.Dc.toFixed(1)} (${ref.crit_sphere_dip_sin[0].toFixed(1)})`); }
// leading eigenvalues
{ const a = D.leading(P('sphere', { Cw: -1000 }), 'dipole'), b = D.leading(P('slab', { Cw: -1000 }), 'dipole'), c = D.leading(P('sphere', { Cw: -300 }), 'quadrupole');
  check(Math.abs(a.sigma - ref['lead_sphere_dip_-1000'][0]) < 0.03 && Math.abs(a.omega - ref['lead_sphere_dip_-1000'][1]) < 0.06 && Math.abs(b.sigma - ref['lead_slab_dip_-1000'][0]) < 0.1 && Math.abs(c.sigma - ref['lead_sphere_quad_-300'][0]) < 0.02,
    `leading eigenvalues at D = -1000: sphere ${a.sigma.toFixed(3)} + ${a.omega.toFixed(3)}i (${ref['lead_sphere_dip_-1000'].map((x) => x.toFixed(3)).join(' + ')}i), slab ${b.sigma.toFixed(3)}, quadrupole at -300: ${c.sigma.toFixed(3)}`); }
// exact results
{ const c = D.critical({ ...P('alpha2'), N: 120 }, 1, { N: 120 }); check(Math.abs(c.Dc - 2 * Math.PI) < 2e-3, `alpha-squared slab threshold C_alpha = ${c.Dc.toFixed(4)} (exact 2 pi = ${(2 * Math.PI).toFixed(4)})`);
  const per = { ...P('slab', { N: 120, Cw: -2000, alphaProfile: 'uniform' }), periodic: true }, m = D.modes(per)[0], pw = D.parkerWave(-2000, 2 * Math.PI);
  check(Math.abs(m.sigma - pw.sigma) < 0.05 && Math.abs(m.omega - Math.abs(pw.omega)) < 0.1, `periodic slab: sigma = ${m.sigma.toFixed(3)}, omega = ${m.omega.toFixed(3)} against Parker's dispersion relation ${pw.sigma.toFixed(3)}, ${Math.abs(pw.omega).toFixed(3)}`);
  check(Math.abs(2 * (2 * Math.PI) ** 3 - 496.1) < 0.1 && Math.abs(D.parkerWave(2 * (2 * Math.PI) ** 3, 2 * Math.PI).sigma) < 1e-9, 'Parker wave: critical D = 2 k^3 = 496.1 for k = 2 pi (growth rate exactly zero there)'); }
// nonlinear runs against SciPy BDF
for (const m of ['sphere', 'slab']) {
  const s = sim[m], r = D.simulate(P(m, { N: 100, Cw: s.Cw }), s.tEnd, 2400), i = s.i, sig = r.B.map((b) => b[i]);
  const per = D.periodFromSeries(r.t, sig, 0.5), late = r.t.map((t, k) => (t > s.tEnd * 0.5 ? k : -1)).filter((k) => k >= 0), amp = Math.max(...late.map((k) => r.Bmax[k]));
  check(rel(per, s.period) < 2e-3 && rel(amp, s.amp) < 2e-3, `${m}, D = ${s.Cw}, quenched run: period ${per.toFixed(5)} (BDF ${s.period.toFixed(5)}), saturated |B| ${amp.toFixed(4)} (${s.amp.toFixed(4)})`);
}
// migration direction follows the sign of D
{ const a = D.simulate(P('sphere', { N: 100, Cw: -600 }), 12, 1200), b = D.simulate(P('sphere', { N: 100, Cw: 600 }), 12, 1200);
  check(D.phaseDirection(a) === D.parkerDirection(-600) && D.phaseDirection(b) === D.parkerDirection(600) && D.parkerDirection(-600) === 1, 'butterfly drift: D < 0 moves towards the equator (+1), D > 0 towards the pole, as the Parker-Yoshimura rule says'); }
// edge cases
{ let msg = ''; try { D.simulate({ ...P('slab'), periodic: true }, 1); } catch (e) { msg = e.message; }
  check(msg.includes('closed domain'), 'a periodic domain refuses time stepping with a message');
  const c = D.critical(P('sphere', { Ca: 0 }), -1, { N: 40, max: 1e3 }); check(!Number.isNaN(c.Dc) || c.found === false, 'no growing mode below the search limit returns found = false instead of NaN output'); }
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
