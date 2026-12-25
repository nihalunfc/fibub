// Checks for src/lib/sci/hubbard-model.ts against numpy (independent Jordan-Wigner construction in the full Fock space), the exact dimer,
// free fermions, the Lieb-Wu integral (scipy quad) and the Heisenberg limit. Run with `node tests/research2/hubbard-model.mjs`.
import * as H from '../../src/lib/sci/hubbard-model.ts';
import { readFileSync } from 'node:fs';
const ref = JSON.parse(readFileSync(new URL('./hubbard-model.ref.json', import.meta.url)));
let fails = 0;
const ok = (c, msg) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${msg}`); if (!c) fails++; };
const near = (a, b, tol, msg) => ok(Math.abs(a - b) <= tol, `${msg} (got ${a}, want ${b})`);
const mk = (Lx, Ly, periodic, t, tp, U, nUp, nDn) => ({ Lx, Ly, periodic, t, tp, U, nUp, nDn });
// 1 dense numpy references: levels, double occupancy, Sz-Sz correlations
for (const [name, r] of Object.entries(ref)) {
  if (!r.case) continue;
  const [Lx, Ly, per, t, tp, U, Nu, Nd] = r.case, m = mk(Lx, Ly, per, t, tp, U, Nu, Nd), a = H.analyse(m, { k: 3 });
  near(a.levels[0], r.levels[0], 1e-9, `${name}: ground energy (numpy, ${r.dim} states)`);
  if (a.levels.length > 1 && r.levels.length > 1) near(a.levels[1], r.levels[1], 1e-8, `${name}: first excited level`);
  near(a.doubleAvg, r.double, 1e-9, `${name}: double occupancy per site`);
  if (!(r.levels.length > 1 && Math.abs(r.levels[1] - r.levels[0]) < 1e-9)) near(Math.max(...a.obs.szsz[0].map((v, j) => Math.abs(v - r.szsz0[j]))), 0, 1e-8, `${name}: <Sz_0 Sz_j> for every j`); else ok(true, `${name}: degenerate ground level (both give ${a.levels[0].toFixed(6)}), correlations skipped`);
}
// 2 exact results
near(H.analyse(mk(2, 1, false, 1, 0, 4, 1, 1)).e0, ref.dimer_exact, 1e-12, 'dimer: E0 = (U - sqrt(U^2 + 16 t^2))/2');
near(H.analyse(mk(2, 1, false, 1, 0, 4, 1, 1)).obs.spin, 0, 1e-9, 'dimer: ground state is a singlet (S = 0)');
near(H.analyse(mk(8, 1, true, 1, 0, 0, 4, 4)).e0, ref.free8, 1e-9, 'U = 0 ring of 8: E0 = twice the sum of the four lowest -2t cos k');
near(H.analyse(mk(6, 1, true, 1, 0, 0, 3, 3)).doubleAvg, 0.25, 1e-10, 'U = 0 closed-shell ring of 6: double occupancy 1/4');
near(H.analyse(mk(3, 3, false, 1, 0, 6, 5, 4)).obs.spin, 0.5, 1e-6, '3x3 open cluster with 9 electrons: total spin 1/2');
{ const a = H.analyse(mk(4, 1, true, 1, 0, 20, 2, 2)); near(a.obs.spin, 0, 1e-6, 'ring of 4, U = 20: singlet'); 
  const h = H.analyse(mk(8, 1, true, 1, 0, 40, 4, 4)); const eh = h.e0; // E0 = -(4t^2/U) * 1.5 ... ring of 8 Heisenberg J=4t^2/U: E = J * (-3.6511 ... per S.S convention)
  near(eh / (4 / 40), -3.6510934089 - 2, 0.03, 'strong coupling ring of 8: E0 / J equals the Heisenberg ring value -3.651 minus L/4 (J = 4t^2/U)'); }
// 3 Lieb-Wu and mean field
for (const U of [2, 4, 8]) near(H.liebWu(U), ref.liebwu[String(U)], 2e-6, `Lieb-Wu energy per site at U = ${U}`);
near(H.liebWu(0), -4 / Math.PI, 1e-12, 'Lieb-Wu at U = 0 equals -4/pi');
{ const e = H.analyse(mk(10, 1, true, 1, 0, 4, 5, 5), { k: 1, mf: false }).ePerSite; ok(Math.abs(e - ref.liebwu['4']) < 0.03 && e < ref.liebwu['4'] + 0.01, `ring of 10 at U = 4: ${e.toFixed(4)} per site is within finite-size error of Lieb-Wu ${ref.liebwu['4'].toFixed(4)}`); }
{ const mf = H.meanField(mk(8, 1, true, 1, 0, 4, 4, 4)), ed = H.analyse(mk(8, 1, true, 1, 0, 4, 4, 4), { k: 1, mf: false }); ok(mf.converged && mf.ePerSite > ed.ePerSite && mf.moment > 0.2, `mean field: variational (E_HF ${mf.ePerSite.toFixed(4)} above exact ${ed.ePerSite.toFixed(4)}), converges to a Neel state (moment ${mf.moment.toFixed(3)})`); }
{ const mf = H.meanField(mk(8, 1, true, 1, 0, 0, 4, 4)); near(mf.ePerSite, ref.free8 / 8, 1e-9, 'mean field at U = 0 reproduces the free ring'); }
{ const mf = H.meanField(mk(2, 1, false, 1, 0, 4, 1, 1)), exact = H.analyse(mk(2, 1, false, 1, 0, 4, 1, 1)); ok(mf.e >= exact.e0 - 1e-9, 'mean field energy of the dimer is not below the exact one'); }
// 4 gaps
{ const a = H.analyse(mk(4, 1, true, 1, 0, 4, 2, 2), { gaps: true, k: 1 }); ok(a.chargeGap > 1.5 && a.chargeGap < 4, `charge gap of the 4-ring at U = 4 is ${a.chargeGap.toFixed(4)}`); ok(a.spinGap > 0 && a.spinGap < a.chargeGap, 'spin gap is positive and smaller than the charge gap'); }
{ const a0 = H.analyse(mk(4, 1, true, 1, 0, 0, 2, 2), { gaps: true, k: 1, mf: false }); near(a0.chargeGap, 0, 1e-9, 'U = 0 ring of 4 has a degenerate Fermi level: charge gap 0'); }
// 5 edge cases
for (const [m, want] of [[mk(7, 2, false, 1, 0, 4, 7, 7), 'limited to 12'], [mk(10, 1, true, 1, 0, 4, 11, 5), 'whole numbers from 0 to 10'], [mk(12, 1, true, 1, 0, 4, 6, 6), 'states; the limit'], [mk(1, 1, false, 1, 0, 4, 1, 0), 'at least 2 sites']]) { const msg = H.validate(m); ok(msg.includes(want), `validate: "${msg}"`); }
near(H.analyse(mk(4, 1, true, 1, 0, 4, 0, 0)).e0, 0, 1e-12, 'empty cluster has energy 0');
near(H.analyse(mk(4, 1, true, 1, 0, 4, 4, 4)).e0, 4 * 4, 1e-12, 'completely full cluster has energy U per site');
if (fails) { console.log(`${fails} FAILED`); process.exit(1); } console.log('all passed');
