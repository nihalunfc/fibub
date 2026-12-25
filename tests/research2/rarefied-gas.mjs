// Checks for src/lib/sci/rarefied-gas.ts: special functions against scipy, the Rankine-Hugoniot jump and the VHS viscosity formula
// against independent evaluations (rarefied-gas.ref.json), and the DSMC itself against theory: free-molecular shear stress and heat flux
// (exact kinetic theory), slip-flow Couette stress and Fourier heat flux with temperature jump (Maxwell/Smoluchowski), the shock jump (Rankine-Hugoniot).
import { readFileSync } from 'node:fs';
import * as D from '../../src/lib/sci/rarefied-gas.ts';
const REF = JSON.parse(readFileSync(new URL('./rarefied-gas.ref.json', import.meta.url), 'utf8'));
let fails = 0;
const close = (a, b, tol, msg) => { const ok = Math.abs(a - b) <= tol; console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg} (${+a.toPrecision(5)} vs ${+b.toPrecision(5)}, tol ${tol})`); if (!ok) fails++; };
const yes = (ok, msg) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); if (!ok) fails++; };
const base = { kase: 'couette', kn: 0.1, w: 0.5, alpha: 1, uw: 0.5, th: 1.3, tc: 0.7, mach: 3, shockLen: 40, nCells: 20, perCell: 100, seed: 7 };
const run = (o, warm, samp) => { const s = new D.Dsmc(o); for (let i = 0; i < warm; i++) s.step(); s.resetSampling(); for (let i = 0; i < samp; i++) { s.step(); s.sample(); } return { s, p: s.profile(), w: s.walls() }; };

for (const [x, g] of REF.gamma) close(D.gammaFn(x), g, 1e-10, `Gamma(${x})`);
for (const [x, e] of REF.erf) close(D.erf(x), e, 1e-12, `erf(${x})`);
for (const [M, n, T] of REF.rh) { const r = D.rankineHugoniot(M); close(r.n, n, 1e-12, `Rankine-Hugoniot density ratio at Mach ${M}`); close(r.T, T, 1e-12, `Rankine-Hugoniot temperature ratio at Mach ${M}`); }
for (const [T, w, m] of REF.mu) close(D.mu(T, w), m, 1e-12, `VHS viscosity at T = ${T}, omega = ${w}`);
close(D.mfp(1, 1, 0.74), 1, 1e-12, 'the mean free path is 1 at the reference state');
close(D.regime(0.0005).length > 0 ? 1 : 0, 1, 0, 'regime names exist');
yes(D.regime(0.01).startsWith('slip') && D.regime(1).startsWith('transition') && D.regime(100).startsWith('free'), 'Knudsen regimes');
// free-molecular limits (Kn = 1000: collisions are negligible)
{ const r = run({ ...base, kn: 1000 }, 400, 12000); close(r.w.shear / D.couetteTheory(1e-3, 0.5, { alpha: 1, w: 0.5 }).free, 1, 0.03, 'free-molecular Couette shear stress = (rho cbar / 2) Uw alpha/(2-alpha)'); }
{ const r = run({ ...base, kn: 1000, alpha: 0.5 }, 400, 12000); close(r.w.shear / D.couetteTheory(1e-3, 0.5, { alpha: 0.5, w: 0.5 }).free, 1, 0.04, 'free-molecular Couette stress with accommodation 0.5 (alpha/(2-alpha) = 1/3)'); }
{ const r = run({ ...base, kase: 'fourier', kn: 1000 }, 400, 12000); close(r.w.heat / D.fourierTheory(1e-3, 1.3, 0.7, { alpha: 1, w: 0.5 }).free, 1, 0.03, 'free-molecular heat flux between plates at 1.3 and 0.7'); }
// specular walls exchange no tangential momentum or heat
{ const r = run({ ...base, kn: 1, alpha: 0 }, 300, 3000); close(r.w.shear, 0, 1e-9, 'specular walls: no shear stress'); }
// slip flow (Kn = 0.1): stress and heat flux within the accuracy of first-order slip theory
{ const r = run({ ...base, nCells: 60, perCell: 40 }, 3000, 9000), th = D.couetteTheory(10, 0.5, { alpha: 1, w: 0.5 }); close(r.w.shear / th.slip, 1, 0.05, 'Couette at Kn = 0.1: shear stress agrees with the Navier-Stokes slip value');
  const sl = D.couetteSlip(r.p, 10, 0.5, { alpha: 1, w: 0.5 }); yes(sl && sl.slip > 0.03 && sl.slip < 0.2, `Couette at Kn = 0.1 shows velocity slip (${sl && sl.slip.toFixed(3)}, first-order theory ${sl && Math.abs(sl.slipTheory).toFixed(3)})`); }
{ const o = { alpha: 1, w: 0.5 }, r = run({ ...base, kase: 'fourier', kn: 0.03, ...o, nCells: 120, perCell: 40 }, 15000, 12000), th = D.fourierTheory(1 / 0.03, 1.3, 0.7, o); close(r.w.heat / th.jump, 1, 0.05, 'Fourier at Kn = 0.03, hard spheres: heat flux agrees with Navier-Stokes plus temperature jump'); yes(th.jump < th.ns && th.jump > th.free * 0.05, 'the jump lowers the continuum heat flux'); }
// shock: Rankine-Hugoniot
{ const M = 3, r = run({ ...base, kase: 'shock', mach: M, nCells: 130, perCell: 25 }, 3000, 6000), st = D.shockStats(r.p, r.s.dx, D.rankineHugoniot(M));
  close(st.nRatio / st.rh.n, 1, 0.03, 'Mach 3 shock: downstream density ratio agrees with Rankine-Hugoniot'); close(st.T2 / st.rh.T, 1, 0.03, 'Mach 3 shock: downstream temperature'); close(st.u2 / st.rh.u2, 1, 0.03, 'Mach 3 shock: downstream speed');
  yes(st.thickness > 1.5 && st.thickness < 5, `Mach 3 shock thickness ${st.thickness.toFixed(2)} mean free paths`); yes(st.TxMaxOverT2 > 0.9, 'the temperature along the flow overshoots or reaches the downstream value inside the shock'); }
// edge cases
{ const s = new D.Dsmc({ ...base, kn: 100, nCells: 20, perCell: 10 }); const e0 = (() => { let e = 0; for (let i = 0; i < s.np; i++) e += s.vx[i] ** 2 + s.vy[i] ** 2 + s.vz[i] ** 2; return e; })(); yes(s.np > 150 && e0 > 0, 'a small free-molecular box builds'); }
close(D.mfpFromViscosity(1.85e-5, 101325, 298.15, 0.02896), 7.1e-8, 1.0e-8, 'mean free path of air from its viscosity is about 70 nm (viscosity-based definition)');
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
