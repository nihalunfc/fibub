// Checks for src/lib/sci/cosmic-rays.ts against independent numpy/scipy/astropy code (cosmic-rays.ref.json): rigidity and energy per nucleon,
// leaky-box B/C, force-field modulation, Hillas, electron loss time, photopion loss rate (scipy quad), and physical identities. Run with `node tests/research2/cosmic-rays.mjs`.
import { readFileSync } from 'node:fs';
import * as C from '../../src/lib/sci/cosmic-rays.ts';
const REF = JSON.parse(readFileSync(new URL('./cosmic-rays.ref.json', import.meta.url), 'utf8'));
let fails = 0;
const ok = (c, msg) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${msg}`); if (!c) fails++; };
const rel = (a, b, tol, msg) => ok(Math.abs(a - b) <= tol * Math.abs(b), `${msg} (got ${a}, want ${b})`);
rel(C.MP_GEV, REF.mp, 1e-8, 'proton mass'); rel(C.MU_GEV, REF.mu, 1e-8, 'atomic mass unit');
for (const [R, Z, A, w] of REF.tkn) { rel(C.tknFromRigidity(R, Z, A), w, 1e-9, `T/n at ${R} GV, Z=${Z}, A=${A}`); rel(C.rigidityFromTkn(w, Z, A), R, 1e-9, `round trip rigidity ${R} GV`); }
const P = { ...C.DEFAULT_PROP, mode: 'box', X0: 10, R0: 4, delta: 0.5, OC: 1, sCB: 71, sOB: 37 };
for (const [R, w] of REF.bc) rel(C.boronToCarbon(P, R), w, 1e-7, `B/C at ${R} GV`);
for (const [T, phi, Z, A, w] of REF.ff) rel(C.forceField((x) => (x + 1) ** -2.7, T, phi, Z, A), w, 1e-9, `force-field flux at T=${T}, phi=${phi} MV, Z/A=${Z}/${A}`);
rel(C.hillasEmax(1, 1, 1, 1), REF.hillas, 1e-9, 'Hillas: 1 microgauss x 1 pc x c = 0.925e15 eV');
rel(C.hillasSize(C.hillasEmax(26, 0.1, 30, 5), 26, 0.1, 30), 5, 1e-12, 'Hillas size inverts the energy');
for (const [E, B, U, w] of REF.eloss) rel(C.electronLossYears(E, { B_uG: B, Urad_eV: U }).years, w, 1e-6, `electron loss time at ${E} eV`);
for (const [E, w] of REF.pion) rel(C.pionLossRate(E), w, 1e-3, `photopion loss rate at ${E.toExponential(0)} eV (scipy quad)`);
ok(C.pionLossRate(1e18) === 0, 'no photopion losses below threshold at 1e18 eV (top-hat)');
rel(C.PION_THRESHOLD_EV, 144.685e6, 1e-4, 'photopion threshold in the nucleon frame = 144.7 MeV (kinematics)');
rel(C.DELTA_EV, 339.7e6, 1e-3, 'Delta resonance photon energy (m_D^2 - m_p^2)/2 m_p = 339.7 MeV');
rel(C.thresholdEnergy(C.PION_THRESHOLD_EV, C.meanCmbEV()), 1.07e20, 0.01, 'head-on GZK threshold for a mean CMB photon (0.634 meV) is 1.07e20 eV');
// physics identities
{ const a = C.boronToCarbon(C.DEFAULT_PROP, 2), b = C.boronToCarbon(C.DEFAULT_PROP, 200); ok(a > b, 'B/C falls with rigidity when the escape path shortens'); }
{ const H = { ...C.DEFAULT_PROP, mode: 'halo', D0: 0.03, L: 4, h: 0.1, n: 1 }, g1 = C.grammage(H, 10), g2 = C.grammage({ ...H, L: 8 }, 10); rel(g2 / g1, 2, 1e-9, 'halo grammage is proportional to halo height L'); }
{ const H = { ...C.DEFAULT_PROP, mode: 'halo' }; const r = [1, 10, 100].map((R) => C.beRatio(H, R).ratio); ok(r[0] < r[1] && r[1] < r[2], '10Be/9Be rises with rigidity (time dilation keeps 10Be alive)'); }
{ const long = C.beRatio({ ...C.DEFAULT_PROP, mode: 'halo', tHalf: 1e9 }, 10).ratio, base = C.DEFAULT_PROP.ratio10 * (C.sigmaInel(9) + 0) / 1; void base; ok(long > 0.7 && long < 0.95, `a very long-lived 10Be gives ratio near the production ratio 0.8 (${long.toFixed(3)})`); }
{ const f = (T) => T ** -2.7; const x = C.forceField(f, 5, 0, 1, 1); rel(x, f(5), 1e-12, 'zero modulation potential leaves the flux unchanged'); ok(C.forceField(f, 0.2, 800, 1, 1) < f(0.2), 'modulation suppresses low-energy flux'); }
rel(C.cmbEnergyDensityEV(), 0.2606, 2e-3, 'CMB energy density a T^4 = 0.2606 eV/cm3');
rel(C.hubbleYears(70) / 1e9, 13.97, 2e-3, 'Hubble time for H0 = 70 is 13.97 Gyr');
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
