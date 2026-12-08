// SPH simulator: checks against scipy/numpy (sph-simulator.ref.json: kernel values and normalisation by quadrature, a brute-force density sum, a brute-force
// dam-break force evaluation, spline-softened gravity by quadrature, the Lane-Emden constants from scipy's DOP853), plus the exact Sod solution, the virial theorem
// and the Lane-Emden profile for the self-gravitating star, and hydrostatic balance for the dam-break tank.
import { readFileSync } from 'node:fs';
import * as S from '../../src/lib/sci/sph-simulator.ts';
import * as ST from '../../src/lib/sci/shock-tube.ts';
const R = JSON.parse(readFileSync(new URL('./sph-simulator.ref.json', import.meta.url), 'utf8'));
let fails = 0;
const check = (ok, msg) => { if (!ok) fails++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); };
// kernels
for (const id of Object.keys(S.KERNELS)) {
  const k = S.KERNELS[id], ref = R.kern[id]; let nm = 0, vm = 0;
  for (const d of [1, 2, 3]) {
    const area = [0, 2, 2 * Math.PI, 4 * Math.PI][d]; let I = 0; const M = 20000, qmax = k.kappa;
    for (let i = 0; i < M; i++) { const q = (i + 0.5) * qmax / M; I += k.sigma(d) * k.f(q) * Math.pow(q, d - 1) * area * qmax / M; }
    nm = Math.max(nm, Math.abs(I - 1)); [0.3, 1.2, 2.4].forEach((q) => { vm = Math.max(vm, Math.abs(k.sigma(d) * k.f(q) / ref.vals[q][d - 1] - 1) || 0); });
    // derivative against a central difference
    for (const q of [0.4, 1.3, 2.2]) { const e = 1e-6, num = (k.f(q + e) - k.f(q - e)) / (2 * e); if (Math.abs(k.df(q) - num) > 1e-6) vm = 1; }
  }
  check(nm < (id === 'gaussian' ? 2e-3 : 1e-6) && vm < 1e-12, `${id} kernel integrates to 1 in 1D, 2D and 3D (error ${nm.toExponential(1)}) and matches scipy values`);
}
// density sum
{ const d = R.dens, rho = S.densitySum(Float64Array.from(d.pos), d.h.length, 2, d.m, d.h, S.KERNELS.cubic); let w = 0; rho.forEach((v, i) => { w = Math.max(w, Math.abs(v / d.rho[i] - 1)); }); check(w < 1e-12, `neighbour grid and density sum equal a brute-force numpy sum for 150 random particles with variable h (${w.toExponential(1)})`); }
// dam break forces
{ const db = new S.DamBreak({ nw: 5, heightRatio: 2, tankRatio: 2, alpha: 0.1, kernel: 'cubic' }), d = R.dam; db.rates(Float64Array.from(d.pos), Float64Array.from(d.vel), Float64Array.from(d.rho));
  let wa = 0, wr = 0, sa = 0; d.acc.forEach((v, i) => { wa = Math.max(wa, Math.abs(db.acc[i] - v)); sa = Math.max(sa, Math.abs(v)); }); d.drho.forEach((v, i) => { wr = Math.max(wr, Math.abs(db.drho[i] - v)); });
  check(wa < 1e-9 * sa && wr < 1e-9 * Math.max(...d.drho.map(Math.abs)), `dam-break accelerations and density rates equal the brute-force numpy evaluation (${wa.toExponential(1)}, ${wr.toExponential(1)}; ${db.n} particles)`); }
// softened gravity
{ let w = 0; for (const [q, [a, b]] of Object.entries(R.grav)) w = Math.max(w, Math.abs(S.gravityPsi(+q) - b), Math.abs(S.gravityPsi(+q) - a));
  let dd = 0; for (const q of [0.4, 0.9, 1.5, 1.9, 2.5]) { const e = 1e-6, num = -(S.gravityPsi(q + e) - S.gravityPsi(q - e)) / (2 * e); dd = Math.max(dd, Math.abs(num - S.gravityF(q))); }
  check(w < 1e-6 && dd < 1e-6 && Math.abs(S.gravityF(2) - 0.25) < 1e-12, `spline-softened potential equals the quadrature of the kernel (${w.toExponential(1)}), the force is its derivative (${dd.toExponential(1)}) and is 1/r^2 beyond 2h`); }
// Lane-Emden
for (const [n, xi1, om, rr] of [[1, 3.14159265358977, 3.141592653589979, 3.2898681336961855], [1.5, 3.653753736219058, 2.7140551201111798, 5.990704516297624], [3, 6.896848619376018, 2.0182359509743866, 54.18248110709954]]) {
  const le = S.laneEmden(n); check(Math.abs(le.xi1 / xi1 - 1) < 1e-6 && Math.abs(le.omega / om - 1) < 1e-6 && Math.abs(le.rhoRatio / rr - 1) < 1e-6, `Lane-Emden n = ${n}: xi1 ${le.xi1.toFixed(6)}, omega ${le.omega.toFixed(6)}, rho_c/mean ${le.rhoRatio.toFixed(5)} equal scipy`); }
{ const sc = S.polytropeScale(S.laneEmden(1), 1, 1, 1); check(Math.abs(sc.K - 2 / Math.PI) < 1e-6 && Math.abs(sc.rhoc - Math.PI / 4) < 1e-6 && Math.abs(sc.W + 0.75) < 1e-12, 'n = 1 polytrope of M = R = G = 1: K = 2/pi, central density pi/4, W = -3/4 (closed forms)'); }
// Sod by SPH
{ const sod = new S.SodSph({ nLeft: 200, gamma: 1.4, alpha: 1, conduction: 1, eta: 1.2, kernel: 'cubic', tEnd: 0.2 }); while (!sod.done) sod.step();
  const pr = sod.profile(), ex = ST.exactRiemann({ rho: 1, u: 0, p: 1 }, { rho: 0.125, u: 0, p: 0.1 }, 1.4), pe = ST.exactProfile(ex, pr.x, 0.5, 0.2);
  const er = ST.l1Error(pr.rho, pe.map((s) => s.rho)), ev = ST.l1Error(pr.v, pe.map((s) => s.u));
  check(er < 0.01 && ev < 0.02, `SPH Sod tube (200 + 25 particles): mean density error ${er.toFixed(4)}, velocity error ${ev.toFixed(4)} against the exact Riemann solution`);
  let mom = 0; for (let i = 0; i < sod.n; i++) if (!sod.fixed[i]) mom += sod.v[i] * sod.m; check(Math.abs(mom) < 0.2 && Math.max(...pr.rho) < 1.05, 'Sod: no spurious density overshoot'); }
// Polytrope
{ const st = new S.PolytropeStar({ n: 1, N: 500, eta: 1.2, damping: 2, tEnd: 5, relaxedStart: true }); while (!st.done) st.step();
  const d = st.diagnostics();
  check(Math.abs(d.virial - 1) < 0.05, `star: virial ratio -nW/(3U) = ${d.virial.toFixed(4)} (1 in equilibrium)`);
  check(Math.abs(d.w + 0.75) < 0.04, `star: gravitational energy ${d.w.toFixed(4)} against -3GM^2/((5-n)R) = -0.75`);
  check(Math.abs(d.rhocRatio - 1) < 0.06, `star: central density is ${(d.rhocRatio * 100).toFixed(1)} % of the Lane-Emden value`);
  check(d.ek < 1e-3, `star: damped to rest (kinetic energy ${d.ek.toExponential(1)})`); }
// Dam-break tank at rest
{ const db = new S.DamBreak({ nw: 8, heightRatio: 2, tankRatio: 1, alpha: 0.1, kernel: 'cubic' }); for (let i = 0; i < 1500; i++) db.step();
  const br = db.bottomPressureRatio(); check(db.contained() && Math.abs(br - 1) < 0.12 && db.energies().ek < 0.05 * db.m * db.nFluid * db.g * db.H, `water column filling the tank stays at rest and the bottom pressure is ${br.toFixed(3)} rho g H`); }
// Dam break
{ const db = new S.DamBreak({ nw: 12, heightRatio: 2, tankRatio: 4, alpha: 0.1, kernel: 'cubic' }); while (db.T < 2.2) db.step(); const z = db.frontPos() / db.a, ritter = 1 + 2 * Math.sqrt(db.g * db.H) * db.t / db.a;
  check(db.contained() && z > 3 && z < ritter, `dam break: no particle escapes, the front reaches Z/a = ${z.toFixed(2)} at T = ${db.T.toFixed(2)}, below the dry-bed (Ritter) limit ${ritter.toFixed(1)}`); }
// edge cases: the incompressible n = 0 star has closed forms, and n = 0.5 is checked against scipy
{ const l0 = S.laneEmden(0), l5 = S.laneEmden(0.5); check(Math.abs(l0.xi1 - Math.sqrt(6)) < 1e-6 && Math.abs(l0.omega - 4.898979485566356) < 1e-5 && Math.abs(l5.xi1 / 2.752698054064994 - 1) < 1e-5 && Math.abs(l5.omega / 3.788651184882888 - 1) < 1e-5, 'Lane-Emden n = 0 (xi1 = sqrt 6) and n = 0.5 (scipy)'); }
if (fails) { console.log(`${fails} FAILED`); process.exit(1); } else console.log('ALL PASS');
