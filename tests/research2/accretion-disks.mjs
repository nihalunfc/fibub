// Checks for src/lib/sci/accretion-disks.ts against scipy/sympy numbers in accretion-disks.ref.json (made by a script with
// scipy.integrate.quad, sympy derivatives and scipy.optimize.fsolve): ISCO efficiency, Page-Thorne flux, the multicolour
// disk spectrum, the luminosity identities and the three-zone vertical structure. Run with `node tests/research2/accretion-disks.mjs`.
import { readFileSync } from 'node:fs';
import * as A from '../../src/lib/sci/accretion-disks.ts';
const REF = JSON.parse(readFileSync(new URL('./accretion-disks.ref.json', import.meta.url), 'utf8'));
let fails = 0;
const ok = (c, msg) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${msg}`); if (!c) fails++; };
const rel = (a, b, tol, msg) => ok(Math.abs(a - b) <= tol * Math.abs(b), `${msg} (got ${a}, want ${b})`);
// 1 efficiency 1 - E_isco from the ISCO equation
for (const [a, e] of Object.entries(REF.eff)) rel(A.efficiency(Number(a)), e, 1e-6, `efficiency for spin ${a}`);
rel(A.efficiency(0), 1 - Math.sqrt(8 / 9), 1e-9, 'Schwarzschild efficiency = 1 - sqrt(8/9) = 5.72 %');
ok(A.efficiency(-1) < 0.04 && A.efficiency(-1) > 0.035, 'retrograde disk around a maximal hole radiates about 3.8 %');
// 2 Page-Thorne flux against sympy derivative plus scipy quad
for (const [a, r, want] of REF.nt) {
  const r0 = A.disk({ mSun: 1, mdot: 1, spin: a, rout: 200, profile: 'nt', fcol: 1, alpha: 0.1, X: 0.7 });
  const rs = [r0.r[0], ...Array.from({ length: 400 }, (_, i) => r0.r[0] + (r - r0.r[0]) * (i + 1) / 400)];
  const F = A.ntFlux(rs, a); rel(F[F.length - 1], want, 2e-6, `Page-Thorne flux, spin ${a}, r = ${r} r_g`);
}
{ const rs = Array.from({ length: 3000 }, (_, i) => 6 * (1 + 1e-9) + (1e4 - 6) * (i / 2999) ** 3), F = A.ntFlux(rs, 0), k = rs.findIndex((r) => r > 1000);
  rel(F[k] * rs[k] ** 3 * 8 * Math.PI / 3, 1 - 2 * Math.sqrt(3 / rs[k]), 0.02, 'far from the hole the flux tends to the Newtonian 3/(8 pi r^3) (1 - L_isco/L), L_isco = 2 sqrt(3) r_g c'); }
// 3 luminosity identities
{ const d = A.disk({ mSun: 10, mdot: 1e18, spin: 0, rout: 1e7, profile: 'ss', fcol: 1, alpha: 0.1, X: 0.7 });
  rel(d.lum, A.G * 10 * A.MSUN * 1e18 / (2 * 6 * d.rg), 2e-3, 'Newtonian disk: L = G M Mdot / (2 r_in)'); }
{ const d = A.disk({ mSun: 10, mdot: 1e18, spin: 0, rout: 1e4, profile: 'p75', fcol: 1, alpha: 0.1, X: 0.7 });
  rel(d.lum, REF.p75_lum, 2e-3, 'multicolour disk: L = 4 pi r_in^2 sigma T_in^4 (1 - r_in/r_out)'); }
{ const d = A.disk({ mSun: 1e8, ledd: 0.1, spin: 0.9, rout: 1e4, profile: 'nt', fcol: 1, alpha: 0.1, X: 0.7 });
  rel(d.lacc, 0.1 * d.ledd, 1e-12, 'accretion luminosity is the chosen Eddington ratio'); rel(d.mdotEdd * d.eta * A.C ** 2, d.ledd, 1e-12, 'Mdot_Edd = L_Edd / (eta c^2)');
  rel(d.ledd, 1.2576e46, 1e-3, 'Eddington luminosity of 1e8 solar masses'); ok(Math.abs(d.lum / d.lacc - 1) < 0.1, 'locally radiated luminosity close to eta Mdot c^2'); }
// 4 spectrum against scipy.quad of the blackbody integral
for (const [nu, L, Lc] of REF.sed.pts) {
  const d = A.disk({ mSun: 10, mdot: 1e18, spin: 0, rout: 1e4, profile: 'p75', fcol: 1, alpha: 0.1, X: 0.7 });
  rel(A.spectrum(d, 1, [nu]).Lnu[0], L, 2e-3, `L_nu at ${nu.toExponential(0)} Hz`); rel(A.spectrum(d, 1.7, [nu]).Lnu[0], Lc, 2e-3, `L_nu at ${nu.toExponential(0)} Hz with f_col = 1.7`);
}
// 5 vertical structure against scipy.fsolve of the full equations
for (const [M, md, al, r, cs, Tc, Sig, rho, H] of REF.full) {
  const s = A.structure(r, M, md, 6, al);
  rel(s.cs, cs, 1e-6, `c_s at r = ${r}, M = ${M}`); rel(s.Tc, Tc, 1e-6, `central T at r = ${r}`); rel(s.Sigma, Sig, 1e-6, `surface density at r = ${r}`); rel(s.rho, rho, 1e-6, `density at r = ${r}`); rel(s.H, H, 1e-6, `scale height at r = ${r}`);
}
// 6 zones in order and the radiation-pressure scale height identity H = kappa F / (c Omega^2)
{ const z = [20, 300, 3000].map((r) => A.structure(r, 10, 1e18, 6, 0.1).zone); ok(z.join() === 'inner,middle,outer', `zones from the inside: ${z.join(', ')}`);
  const s = A.structure(30, 1e8, 2.4e25, 6, 0.1), M = 1e8 * A.MSUN, R = 30 * A.rg(1e8), Om = Math.sqrt(A.G * M / R ** 3), F = 3 * A.G * M * 2.4e25 * s.f / (8 * Math.PI * R ** 3) / 2;
  ok(s.zone === 'inner', 'inner zone for a 1e8 solar mass disk at 30 r_g'); rel(s.H, 0.34 * 2 * F / (A.C * Om * Om), 2e-2, 'inner zone: H = kappa_es F_total / (c Omega^2) (Shakura-Sunyaev 1973)'); }
{ const e = A.zoneEdges(10, 1e18, 6, 1e5, 0.1); ok(e.edges.length >= 2 && e.selfGrav === null || e.selfGrav > 1e4, 'zone edges found, disk not self-gravitating inside 1e4 r_g'); }
// 7 edge cases
ok(A.structure(5.9, 10, 1e18, 6, 0.1) === null, 'no structure inside the inner edge');
{ const d = A.disk({ mSun: 0.8, mdot: 1e-9 * A.MSUN / A.YR, spin: 0, star: 7000, rout: 2e5, profile: 'ss', fcol: 1, alpha: 0.1, X: 0.7 });
  rel(d.eta, 1 / (2 * d.rin), 1e-12, 'white dwarf: efficiency = G M / (2 R c^2)'); ok(d.tmax > 1e4 && d.tmax < 1e5, 'white dwarf disk peaks near 4e4 K'); }
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
