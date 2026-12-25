// Checks for src/lib/sci/transmission-spectra.ts against numpy/scipy numbers (transmission-spectra.ref.json: scale height,
// TSM and ESM formulas of Kempton et al. 2018 with scipy.constants, the Planck function and the photon count), plus exact
// identities of the parametric model. Run with `node tests/research2/transmission-spectra.mjs`.
import { readFileSync } from 'node:fs';
import * as S from '../../src/lib/sci/transmission-spectra.ts';
const REF = JSON.parse(readFileSync(new URL('./transmission-spectra.ref.json', import.meta.url), 'utf8'));
let fails = 0;
const ok = (c, msg) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${msg}`); if (!c) fails++; };
const rel = (a, b, tol, msg) => ok(Math.abs(a - b) <= tol * Math.abs(b), `${msg} (got ${a}, want ${b})`);
const [Rp, Mp, T, mu, g, H] = REF.H;
rel(S.gravity(1.3 * 0 + REF.H[1], REF.H[0]), g, 1e-9, 'surface gravity of the hot Jupiter');
rel(S.scaleHeight(T, mu, g), H, 1e-6, 'scale height k T / (mu m_u g)');
rel(S.R_JUP * 1.3, Rp, 1e-12, 'R_Jup nominal'); rel(S.M_JUP * 0.8, Mp, 1e-9, 'M_Jup from GM/G');
rel(S.tsm(2.6, 8, 550, 0.3, 10.5).value, REF.tsm[0], 1e-12, 'TSM, sub-Neptune');
rel(S.tsm(1.4, 3, 400, 0.3, 9.0).value, REF.tsm[1], 1e-12, 'TSM, below 1.5 R_earth uses 0.190');
rel(S.tsm(1.5, 3, 400, 0.3, 9.0).value, REF.tsm[2], 1e-12, 'TSM, from 1.5 R_earth uses 1.26');
rel(S.tsm(5, 20, 900, 0.8, 9.5).value, REF.tsm[3], 1e-12, 'TSM, 4-10 R_earth');
ok(S.tsm(12, 100, 900, 0.8, 9.5).inRange === false, 'TSM above 10 R_earth is flagged as outside Kempton\'s range');
rel(S.esm(1.5 * S.R_EARTH, 0.3 * S.R_SUN, 400, 3200, 8.0), REF.esm[0], 1e-9, 'ESM, small planet around an M dwarf');
rel(S.esm(1.3 * S.R_JUP, 1.1 * S.R_SUN, 1400, 6000, 7.0), REF.esm[1], 1e-9, 'ESM, hot Jupiter');
rel(S.planckLam(7.5e-6, 1540), REF.planck[0], 1e-9, 'Planck function at 7.5 micron'); rel(S.planckLam(1e-6, 5000), REF.planck[1], 1e-9, 'Planck function at 1 micron');
{ const o = { area: 25, eff: 0.3, duration: 3, transits: 1, floorPpm: 0, Teff: 6000, Rs: 1.1 * S.R_SUN, dist: 50 * S.PC }; rel(S.depthNoise(2, 100, o), REF.noise[1], 1e-9, 'photon noise of a 3 h transit in an R = 100 bin');
  rel(S.depthNoise(2, 100, { ...o, transits: 4 }), REF.noise[1] / 2, 1e-9, 'four transits halve the noise');
  ok(Math.abs(S.depthNoise(2, 100, { ...o, floorPpm: 30 }) - Math.hypot(REF.noise[1], 30e-6)) < 1e-12, 'a noise floor adds in quadrature'); }
// model identities
const m = { Rp: 1e8, H: 4e5, Rs: 7e8, alpha: -4, lamRef: 1, bands: [], refP: 0.01 };
rel(S.radiusAt(2, m) - S.radiusAt(1, m), -4 * 4e5 * Math.log(2), 1e-9, 'a Rayleigh slope changes the radius by alpha H ln(lambda ratio)');
{ const b = { ...m, alpha: 0, bands: [{ name: 'x', centre: 2, fwhm: 0.1, height: 5 }] }; rel(S.radiusAt(2, b) - S.radiusAt(3, b), 5 * 4e5, 1e-9, 'a band peaks at height scale heights');
  rel(S.radiusAt(2.05, b) - S.radiusAt(3, b), 2.5 * 4e5, 0.01, 'half height at half the FWHM'); }
rel(S.featureSize(4e5, 1e8, 7e8), 2 * 4e5 * 1e8 / 7e8 ** 2, 1e-12, 'feature size 2 H Rp / Rs^2');
rel(S.depthAt(1, { ...m, alpha: 0 }) - (1e8 / 7e8) ** 2, 0, 1, 'flat spectrum has the base depth');
{ const c = { ...m, alpha: 0, bands: [{ name: 'x', centre: 2, fwhm: 0.1, height: 6 }], cloudP: 0.01 * Math.exp(-3) }; // deck 3 H above the base
  rel(S.radiusAt(2, c), m.Rp + 3 * m.H, 0.02, 'a cloud deck 3 H up flattens a 6 H band to 3 H'); rel(S.radiusAt(3, c), m.Rp + 3 * m.H, 0.02, 'and sits at 3 H where there is no band');
  const low = { ...c, cloudP: 1 }; rel(S.radiusAt(2, low), m.Rp + 6 * m.H, 1e-4, 'a deep deck below the base changes nothing'); }
{ const o = { area: 25, eff: 0.3, duration: 3, transits: 1, floorPpm: 0, Teff: 6000, Rs: 1.1 * S.R_SUN, dist: 50 * S.PC }, flat = S.binned({ ...m, alpha: 0, Rs: 1.1 * S.R_SUN }, o, 1, 5, 50);
  ok(S.significance(flat) < 1e-6, 'a flat spectrum has zero significance'); }
ok(Number.isNaN(S.tsmCutoff(12)) && S.tsmCutoff(1.2) === 10 && S.tsmCutoff(3) === 90, 'TSM cut-offs 10 and 90');
process.exit(fails ? 1 : 0);
