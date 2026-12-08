// Checks for src/lib/sci/particle-detectors.ts against independent numpy/scipy implementations (ref/particle-detectors.py) and closed forms.
// Run with `node tests/research2/particle-detectors.mjs`.
import * as D from '../../src/lib/sci/particle-detectors.ts';
import { readFileSync } from 'node:fs';
let fails = 0;
const ok = (c, msg) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${msg}`); if (!c) fails++; };
const rel = (a, b, tol, msg) => ok(Math.abs(a / b - 1) <= tol, `${msg} (got ${a}, want ${b})`);
const R = JSON.parse(readFileSync(new URL('./ref/particle-detectors.json', import.meta.url), 'utf8'));
// 1 radiation length: Tsai formula, and the 716.4 A fit within 3%
for (const [el, Z, A] of [['Pb', 82, 207.2], ['Fe', 26, 55.845], ['Al', 13, 26.982], ['H', 1, 1.008], ['C', 6, 12.011]]) rel(D.radLengthElement(Z, A), R.X0[el], 1e-9, `X0 of ${el} (g/cm2)`);
for (const [Z, A] of [[82, 207.2], [26, 55.845], [13, 26.982], [6, 12.011]]) ok(Math.abs(D.radLengthApprox(Z, A) / D.radLengthElement(Z, A) - 1) < 0.03, `716.4 A fit agrees with the full formula within 3% for Z = ${Z}`);
{ const m = D.material({ formula: 'PbWO4', density: 8.28 }); rel(m.X0g, R.pbwo4_X0, 1e-9, 'PbWO4 mixture rule X0 (g/cm2)'); rel(m.Ec, R.pbwo4_Ec, 1e-9, 'PbWO4 critical energy (MeV)'); rel(m.RMcm, R.pbwo4_RM, 1e-9, 'PbWO4 Moliere radius (cm)'); ok(Math.abs(m.Zeff - R.pbwo4_Zeff) < 1e-9, 'PbWO4 weighted Z'); ok(Math.abs(m.X0cm - 0.892) < 0.01, 'PbWO4 radiation length about 0.89 cm (as quoted for CMS-type crystals)'); }
// 2 Highland
{ const a = D.highland(1000, D.betaGamma(1000, 105.6583755).beta, 1, 0.02), b = D.highland(200, D.betaGamma(200, 139.57039).beta, 1, 0.1), c = D.highland(50, D.betaGamma(50, 0.51099895).beta, 1, 0.5); rel(a, R.hl[0], 1e-9, 'Highland: 1 GeV muon through 0.02 X0'); rel(b, R.hl[1], 1e-9, 'Highland: 200 MeV pion through 0.1 X0'); rel(c, R.hl[2], 1e-9, 'Highland: 50 MeV electron through 0.5 X0'); }
{ const ms = D.multipleScattering(1000, 105.6583755, 1, 2, 100); rel(ms.yRms, 2 * ms.theta0 / Math.sqrt(3), 1e-12, 'lateral displacement = x theta0 / sqrt 3'); rel(ms.theta0Space, ms.theta0 * Math.SQRT2, 1e-12, 'space angle = sqrt 2 times the projected angle'); }
// 3 Cherenkov
{ const c = D.cherenkov(500, 139.57039, 1, 1.333, 1, 1, 1), c2 = D.cherenkov(500, 139.57039, 2, 1.333, 1, 1, 1); rel(c.thetaC, R.ch[0], 1e-9, 'Cherenkov angle of a 500 MeV pion in water'); rel(c2.dNdx, R.ch[1], 1e-6, 'photons per cm per eV for charge 2 (alpha/hbar c z^2 sin^2)'); rel(c.pThreshold, R.ch[2], 1e-9, 'pion threshold momentum m / sqrt(n^2 - 1)'); rel(D.ALPHA_OVER_HBARC, 369.9, 2e-3, 'alpha / (hbar c) is about 370 per eV per cm'); }
{ const c = D.cherenkov(100, 139.57039, 1, 1.333, 1, 1, 1); ok(!c.above && c.thetaC === null && c.N === 0, 'below threshold: no light'); const e = D.cherenkov(10000, 0.51099895, 1, 1.0014, 1, 1, 1); rel(e.thetaC, Math.acos(1 / 1.0014), 1e-6, 'ultra-relativistic angle approaches the maximum acos(1/n)'); }
// 4 transition radiation
{ const hwp = 28.816 * Math.sqrt(0.95 * 0.5), t = D.transitionRadiation(2000, 1, hwp, 2000); rel(t.energyPerInterface, R.tr[0], 1e-9, 'TR energy per interface alpha gamma hwp / 3 (eV)'); rel(t.photons, R.tr[1], 1e-9, 'TR photons above 2 keV'); }
rel(D.plasmaEnergy(0.95, 0.5), 28.816 * Math.sqrt(0.475), 1e-12, 'plasma energy of polyethylene-like foil'); ok(D.transitionRadiation(1000, 1, 20, 1e6).photons === 0, 'photon threshold above gamma hwp gives zero photons');
// 5 calorimeter
{ const m = D.material({ formula: 'PbWO4', density: 8.28 }), s = D.shower(50, m, 'e'); rel(s.tmax, Math.log(50000 / m.Ec) - 0.5, 1e-12, 'shower maximum t_max = ln(E/Ec) - 0.5'); rel(s.L98, s.tmax + 0.08 * m.Zeff + 9.6, 1e-12, '98% containment depth'); rel(s.transverse95cm, 2 * m.RMcm, 1e-12, '95% radius = 2 R_M'); rel(D.calResolution(100, 0.028, 0.003, 0.12), Math.sqrt(0.028 ** 2 / 100 + 0.003 ** 2 + 0.0012 ** 2), 1e-12, 'a/sqrt(E) + b + c/E in quadrature'); rel(D.stochasticFromPhotoelectrons(400, 1), 0.05, 1e-12, '400 photoelectrons per GeV give 5% / sqrt(E)'); }
// 6 tracker
const base = { N: 10, L: 1, sigma: 1e-4, B: 2, pT: 10, mass: 139.57, xOverX0: 0 };
rel(D.trackerResolution(base).measurement, R.trk[0], 1e-8, 'tracker least squares, measurement only (numpy)'); rel(D.trackerResolution(base).total, R.trk[0], 1e-8, 'no material: total = measurement');
rel(D.trackerResolution({ ...base, xOverX0: 0.05 }).total, R.trk[1], 1e-8, 'tracker with 5% X0 of material (numpy generalised least squares)'); rel(D.trackerResolution({ N: 30, L: 0.8, sigma: 2e-4, B: 3.8, pT: 50, mass: 105.658, xOverX0: 0.1 }).total, R.trk[2], 1e-8, 'tracker, 30 planes, 50 GeV muon (numpy)'); rel(D.trackerResolution({ N: 5, L: 0.5, sigma: 5e-5, B: 1, pT: 1, mass: 139.57, xOverX0: 0.02 }).total, R.trk[3], 1e-8, 'tracker with 5 planes, 1 GeV pion (numpy)');
ok(Math.abs(D.glucksternMeasurement(base) / D.trackerResolution(base).measurement - 1) < 0.03, 'Gluckstern closed form agrees with the exact fit to 3% at N = 10');
{ const big = { ...base, N: 200 }; ok(Math.abs(D.glucksternMeasurement(big) / D.trackerResolution(big).measurement - 1) < 0.005, 'Gluckstern closed form agrees to 0.5% at N = 200'); const a = D.trackerResolution({ ...base, xOverX0: 0.05, pT: 5 }), b = D.trackerResolution({ ...base, xOverX0: 0.05, pT: 50 }); rel(a.scattering, b.scattering, 5e-3, 'multiple-scattering term does not depend on pT'); rel(b.measurement / a.measurement, 10, 1e-8, 'measurement term grows linearly with pT'); }
// 7 time of flight
rel(D.tofDifference(3, 139.57039, 493.677, 4), R.tof[0], 1e-9, 'pi/K time difference over 4 m at 3 GeV/c (ns)'); rel(D.tofDifference(1, 493.677, 938.27208816, 2.5), R.tof[1], 1e-9, 'K/p time difference over 2.5 m at 1 GeV/c');
{ const p = D.tofReach(139.57039, 493.677, 4, 0.05, 3); ok(p !== null && Math.abs(Math.abs(D.tofDifference(p, 139.57039, 493.677, 4)) / 0.05 - 3) < 1e-6, `3 sigma pi/K reach found by bisection (${p.toFixed(2)} GeV/c)`); }
// 8 formulas and edge cases
ok(JSON.stringify(D.parseFormula('Bi4Ge3O12')) === '{"Bi":4,"Ge":3,"O":12}' && D.parseFormula('H2O').H === 2, 'formula parser');
for (const bad of ['', 'Xx2', 'Pb(W)O4', 'PbWO4!']) { let m = ''; try { D.parseFormula(bad); } catch (e) { m = e.message; } ok(m !== '', `bad formula "${bad}" gives a message`); }
{ let m = ''; try { D.shower(0.001, D.material({ formula: 'Pb', density: 11.35 }), 'e'); } catch (e) { m = e.message; } ok(m.includes('critical energy'), 'shower below the critical energy gives a message'); let m2 = ''; try { D.cherenkov(500, 139.57, 1, 0.9, 1, 1, 1); } catch (e) { m2 = e.message; } ok(m2.includes('above 1'), 'refractive index below 1 gives a message'); let m3 = ''; try { D.trackerResolution({ ...base, N: 2 }); } catch (e) { m3 = e.message; } ok(m3.includes('at least 3'), 'tracker with 2 planes gives a message'); }
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
