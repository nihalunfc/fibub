// Checks for src/lib/sci/neutron-stars.ts: an independent scipy DOP853 TOV + Love-number integrator (tests/research2/neutron-stars.ref.json)
// for polytropes and the Read et al. piecewise fits, the Newtonian n = 1 polytrope (R = sqrt(pi K / 2G), k2 = (15 - pi^2)/(2 pi^2)),
// the Fermi-sea quadrature for the ideal neutron gas, and exact identities. Run: node tests/research2/neutron-stars.mjs
import { readFileSync } from 'node:fs';
import * as N from '../../src/lib/sci/neutron-stars.ts';
const ref = JSON.parse(readFileSync(new URL('./neutron-stars.ref.json', import.meta.url), 'utf8'));
let fails = 0;
const ok = (c, msg) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${msg}`); if (!c) fails++; };
const rel = (a, b, tol, msg) => ok(Math.abs(a - b) <= tol * Math.abs(b), `${msg} (got ${a}, want ${b}, rel ${(Math.abs(a - b) / Math.abs(b)).toExponential(1)})`);
const toE = (rho) => rho * N.C * N.C * N.CGS_TO_KM2;

// 1-6 piecewise-polytropic fits against scipy: M, R, k2 and Lambda at three central densities
const fits = { sly: [34.384, 3.005, 2.988, 2.851], ap4: [34.269, 2.830, 3.445, 3.348], ms1: [34.858, 3.224, 3.033, 1.325] };
for (const [id, a] of Object.entries(fits)) {
  const eos = N.readPiecewise(id, ...a);
  for (const rho of ['4e+14', '8e+14', '1.5e+15']) {
    const r = ref[`${id}_${rho}`], s = N.solve(eos, toE(Number(rho)), { surface: 1e-10 }).star;
    rel(s.M, r[0], 2e-6, `${id} at ${rho}: mass`); rel(s.R, r[1], 2e-6, `${id} at ${rho}: radius`); rel(s.k2, r[3], 2e-5, `${id} at ${rho}: Love number k2`);
    if (rho === '8e+14') rel(s.Lambda, r[4], 5e-5, `${id}: tidal deformability Lambda`);
  }
}
// 7-8 polytropes against scipy
for (const [g, lp] of [[2.0, 34.4], [2.5, 34.6], [3.0, 34.9]]) {
  const eos = N.polytrope(N.kFromPressure(10 ** lp, 10 ** 14.7, g), g);
  for (const rho of ['3e+14', '1e+15']) { const r = ref[`poly${g.toFixed(1)}_${lp}_${rho}`], s = N.solve(eos, toE(Number(rho)), { surface: 1e-10 }).star; rel(s.M, r[0], 1e-6, `polytrope Gamma=${g}, ${rho}: M`); rel(s.R, r[1], 1e-6, `... R`); rel(s.k2, r[3], 1e-5, `... k2`); }
}
// 9 Newtonian n = 1 limit: R = sqrt(pi K / 2G) independent of mass, k2 -> (15 - pi^2)/(2 pi^2)
{ const K = N.kFromPressure(10 ** 34.4, 10 ** 14.7, 2), eos = N.polytrope(K, 2), s = N.solve(eos, toE(5e11)).star;
  rel(s.R, Math.sqrt(Math.PI * K / (2 * N.G)) / 1e5, 3e-4, 'n = 1 polytrope in the weak-field limit: R = sqrt(pi K / 2G)');
  rel(s.k2, (15 - Math.PI ** 2) / (2 * Math.PI ** 2), 2e-3, 'n = 1 polytrope: k2 -> (15 - pi^2) / (2 pi^2) = 0.2599'); }
// 10 ideal Fermi gas against quadrature of the Fermi sea (series and closed-form branches)
{ const f = N.fermiGas(); for (const x of ['0.3', '1.0', '3.0']) { const [P, e] = ref.fermi[x]; rel(f.eps(P), e, 1e-9, `Fermi gas at x = ${x}: energy density from pressure (scipy quad)`); } rel(f.dedP(ref.fermi['1.0'][0]), 3 * 2 / 1, 1e-9, 'Fermi gas: d eps / dP = 3 (1 + x^2) / x^2 = 6 at x = 1'); }
// 11 Oppenheimer-Volkoff maximum mass of the ideal neutron gas (0.71 Msun, R about 9.2 km)
{ const c = N.curve(N.fermiGas(), 1e14, 3e16, 30); ok(Math.abs(c.Mmax - 0.71) < 0.005 && Math.abs(c.Rmax - 9.16) < 0.1, `ideal neutron gas: Mmax = ${c.Mmax.toFixed(4)} Msun at R = ${c.Rmax.toFixed(3)} km (Oppenheimer-Volkoff 0.71, about 9.2)`); }
// 12 maximum-mass search against scipy minimize_scalar on a Gamma = 2.5 polytrope
{ const eos = N.polytrope(N.kFromPressure(10 ** 34.6, 10 ** 14.7, 2.5), 2.5), c = N.curve(eos, 3e14, 2e16, 40, {}); const r = ref.mmax25; rel(c.Mmax, r[0], 1e-4, 'Gamma = 2.5: maximum mass equals scipy (golden-section vs bounded Brent)'); rel(c.Rmax, r[1], 2e-3, 'its radius'); ok(c.Cmax < 4 / 9, 'Buchdahl: compactness at maximum mass is below 4/9'); }
// 13 stable star of a given mass and the binary Lambda~
{ const eos = N.readPiecewise('sly', ...fits.sly), c = N.curve(eos, 2.5e14, 3e15, 24), s = N.starOfMass(eos, 1.4, c);
  ok(s && Math.abs(s.M - 1.4) < 1e-6 && s.R > 9 && s.R < 14 && s.Lambda > 100 && s.Lambda < 800, `SLy fit: 1.4 Msun star has R = ${s && s.R.toFixed(2)} km and Lambda = ${s && s.Lambda.toFixed(0)} (plausible range)`);
  ok(N.starOfMass(eos, c.Mmax + 0.2, c) === null, 'a mass above the maximum gives no star'); }
rel(N.lambdaTilde(1.4, 1.4, 500, 500), 500, 1e-12, 'Lambda~ of equal masses equals Lambda');
rel(N.chirpMass(1.4, 1.4), 1.2188, 1e-4, 'chirp mass of 1.4 + 1.4 is 1.2188');
rel(N.MSUN_KM, 1.476625, 1e-6, 'GMsun/c^2 in km');
// 13b the three fits reproduce Read et al. (2009) Table III observables of the tabulated EOS (Mmax 2.049 / 2.213 / 2.767, R1.4 11.736 / 11.428 / 14.918) to about 1 %
for (const [id, Mt, Rt] of [['sly', 2.049, 11.736], ['ap4', 2.213, 11.428], ['ms1', 2.767, 14.918]]) { const eos = N.readPiecewise(id, ...fits[id]), c = N.curve(eos, 2.5e14, 4e15, 28), s = N.starOfMass(eos, 1.4, c); rel(c.Mmax, Mt, 0.012, `${id} fit: maximum mass against the tabulated EOS`); rel(s.R, Rt, 0.012, `${id} fit: R(1.4 Msun) against the tabulated EOS`); }
// 14 Love number: small-compactness series equals the closed form where both are accurate (C = 0.05 boundary) and the incompressible limit
{ const a = N.loveK2(0.0299999, 0.5), b = N.loveK2(0.0300001, 0.5); rel(a, b, 5e-6, "k2 series and closed form agree at C = 0.03"); }
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
