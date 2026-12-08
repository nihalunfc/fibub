// Checks for src/lib/sci/sedov-taylor.ts: the Sedov-Taylor constant xi_0, mass conservation, central pressure and the
// profile against scipy solve_ivp (DOP853) of the similarity equations (ref json), exact strong-shock and scaling identities,
// the late thin-shell power laws (t^(2/7) pressure-driven, t^(1/4) momentum-conserving) and a 1D spherical hydro run.
import { readFileSync } from 'node:fs';
import * as S from '../../src/lib/sci/sedov-taylor.ts';
const REF = JSON.parse(readFileSync(new URL('./sedov-taylor.ref.json', import.meta.url), 'utf8'));
let fails = 0, n = 0;
const check = (ok, msg) => { n++; if (!ok) fails++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); };
const rel = (a, b) => Math.abs(a - b) / Math.abs(b);
{ let w = 0, wm = 0, wp = 0; for (const [g, r] of Object.entries(REF)) { const p = S.sedov(+g); w = Math.max(w, rel(p.xi0, r.xi0)); wm = Math.max(wm, Math.abs(p.massCheck - 1)); wp = Math.max(wp, rel(p.h.at(-1) / p.h[0], r.pc)); }
  check(w < 2e-6, `xi_0 for gamma = 5/3, 1.4, 1.3, 2 agrees with scipy to ${w.toExponential(1)} (5/3: ${S.sedov(5 / 3).xi0.toFixed(5)}, 7/5: ${S.sedov(1.4).xi0.toFixed(5)})`);
  check(wm < 1e-5, `all swept-up mass is inside the shock: 3 int lambda^2 g dlambda = 1 to ${wm.toExponential(1)}`);
  check(wp < 1e-3, `central to post-shock pressure ratio agrees with scipy to ${wp.toExponential(1)} (5/3: ${(S.sedov(5 / 3).h.at(-1) / S.sedov(5 / 3).h[0]).toFixed(4)})`); }
{ const p = S.sedov(5 / 3), r = REF['1.6666666666666667'].prof; let w = 0; for (const [l, v] of Object.entries(r)) { const i = Math.round((1 - +l) * 400); w = Math.max(w, rel(p.f[i], v[0]), Math.abs(p.g[i] - v[1]) / 4, rel(p.h[i], v[2])); }
  check(w < 2e-3, `velocity, density and pressure profiles at lambda = 0.9, 0.7, 0.5, 0.3 agree with scipy to ${w.toExponential(1)}`); }
{ const p = S.sedov(5 / 3); check(Math.abs(p.Ekin + p.Eth - 1) < 1e-12 && Math.abs(p.Eth - 0.7172) < 2e-4, `gamma = 5/3: ${(100 * p.Eth).toFixed(2)} % of the energy is thermal and ${(100 * p.Ekin).toFixed(2)} % kinetic`); }
{ const xi = 1.15167, E = 1e51, rho = 1.4 * S.MH, t = 1000 * S.YR, R = S.radius(xi, E, rho, t);
  check(rel(S.energyFrom(xi, rho, R, t), E) < 1e-12 && rel(S.timeAt(xi, E, rho, R), t) < 1e-12, `R = xi0 (E t^2/rho)^(1/5) inverts for E and t; 1e51 erg in n = 1 at 1000 yr: R = ${(R / S.PC).toFixed(3)} pc`); }
check(rel(S.shockT(1e8, 5 / 3, 0.6), (3 / 16) * 0.6 * S.MH * 1e16 / S.KB) < 1e-12, 'strong-shock temperature reduces to (3/16) mu m_H v^2/k for gamma = 5/3');
{ const c = S.chScales(1e51, 1.4 * S.MSUN, 1.4 * S.MH * 1);
  check(rel(c.R, Math.cbrt(1.4 * S.MSUN / (1.4 * S.MH))) < 1e-12 && rel(c.t * Math.sqrt(1e51), Math.pow(1.4 * S.MSUN, 5 / 6) * Math.pow(1.4 * S.MH, -1 / 3)) < 1e-12, `Truelove-McKee scales: R_ch = ${(c.R / S.PC).toFixed(3)} pc, t_ch = ${(c.t / S.YR).toFixed(1)} yr for 1.4 Msun, 1e51 erg, n = 1`); }
{ const rho = 1.4 * S.MH, E = 1e51, tP = S.tShellFormation(1, 1) / Math.E * S.YR, ph = S.phases({ E, Mej: 1.4 * S.MSUN, rho, gamma: 5 / 3, xi0: 1.15167, tPDS: tP, tMCS: null, tEnd: 1e4 * tP, n: 300 });
  const k = ph.t.length - 1, j = ph.t.findIndex((t) => t > 300 * tP), sl = Math.log(ph.R[k] / ph.R[j]) / Math.log(ph.t[k] / ph.t[j]);
  check(Math.abs(sl - 2 / 7) < 0.01, `adiabatic pressure-driven shell tends to R ~ t^(2/7): slope ${sl.toFixed(4)}`);
  const ph2 = S.phases({ E, Mej: 1.4 * S.MSUN, rho, gamma: 5 / 3, xi0: 1.15167, tPDS: tP, tMCS: 2 * tP, tEnd: 1e4 * tP, n: 300 }), s2 = Math.log(ph2.R[k] / ph2.R[j]) / Math.log(ph2.t[k] / ph2.t[j]);
  check(Math.abs(s2 - 0.25) < 0.01, `after the interior cools the shell conserves momentum, R ~ t^(1/4): slope ${s2.toFixed(4)}`);
  check(rel(S.tShellFormation(1, 1) / Math.E, 13280) < 0.001, `t_PDS = t_sf/e = ${(S.tShellFormation(1, 1) / Math.E).toFixed(0)} yr for E51 = n0 = 1 (Cioffi et al. 1988)`); }
{ const H = new S.SphericalHydro({ kind: 'point', gamma: 5 / 3, n: 300, rMax: 1.5, rho0: 1, E: 1 }); while (H.t < 1) H.step(1 - H.t); const st = H.state();
  check(Math.abs(st.shock / 1.15167 - 1) < 0.02 && Math.abs(st.energy - 1) < 1e-9, `1D spherical hydro (300 cells, E = rho = 1) at t = 1: shock at ${st.shock.toFixed(4)} vs xi0 = 1.1517, energy kept to ${Math.abs(st.energy - 1).toExponential(1)}`); }
{ const ts = [0.001, 0.002, 0.004, 0.01, 0.02], Rs = ts.map((t) => S.radius(1.0328, 8e13, 1.25, t)), f = S.fitTaylor(ts, Rs, 1.25, 1.0328);
  check(rel(f.E, 8e13) < 1e-9 && Math.abs(f.slope - 0.4) < 1e-9, 'fit of R = K t^(2/5) recovers the energy and slope of exact data'); }
{ let threw = false; try { S.sedov(0.9); } catch { threw = true; } check(threw, 'edge: gamma below 1 is refused'); }
console.log(`${n - fails}/${n} passed`); if (fails) process.exit(1);
