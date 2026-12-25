// Checks for src/lib/sci/black-hole-thermodynamics.ts against independent numpy/scipy code (black-hole-thermodynamics.ref.json, CODATA
// constants from scipy.constants, brentq for the Davies point) and exact identities (first law, Smarr, extremality).
// Run with `node tests/research2/black-hole-thermodynamics.mjs`.
import { readFileSync } from 'node:fs';
import * as B from '../../src/lib/sci/black-hole-thermodynamics.ts';
const REF = JSON.parse(readFileSync(new URL('./black-hole-thermodynamics.ref.json', import.meta.url), 'utf8'));
let fails = 0;
const ok = (c, msg) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${msg}`); if (!c) fails++; };
const rel = (a, b, tol, msg) => ok(Math.abs(a - b) <= tol * Math.abs(b), `${msg} (got ${a}, want ${b})`);
for (const [M, a, q, T, S] of REF.kn) { const k = B.kerrNewman(M, a, q); rel(k.T, T, 1e-9, `Hawking temperature, M = ${M.toExponential(3)} kg, a* = ${a}, q* = ${q}`); rel(k.S, S, 1e-9, `Bekenstein-Hawking entropy, same hole`); }
rel(B.hawkingT(B.MSUN), 6.17026e-8, 1e-5, 'Schwarzschild closed form: 1 solar mass is 61.7 nK');
rel(B.heatCapacity(B.MSUN, 0, 0), B.heatCapSchw(B.MSUN), 1e-6, 'numerical heat capacity equals −8πGM²k/(ħc) for Schwarzschild');
const signFlip = (fn) => { let lo = 0.05, hi = 0.97; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (fn(m) < 0) lo = m; else hi = m; } return (lo + hi) / 2; };
rel(signFlip((a) => B.heatCapacity(B.MSUN, a, 0)), REF.davies_kerr, 1e-4, 'Davies point of Kerr: heat capacity changes sign at a* = 0.6813 (scipy brentq)');
rel(signFlip((q) => B.heatCapacity(B.MSUN, 0, q)), REF.davies_rn, 1e-4, 'Davies point of Reissner-Nordström at q* = √3/2');
for (const [a, q] of [[0, 0], [0.5, 0.3], [0.2, 0.8], [0.9, 0.1]]) { ok(B.firstLawCheck(30 * B.MSUN, a, q) < 1e-6, `first law dM c² = T dS + Ω dJ + Φ dQ holds (a* = ${a}, q* = ${q})`); ok(B.smarrCheck(B.kerrNewman(30 * B.MSUN, a, q)) < 1e-12, `Smarr formula holds (a* = ${a}, q* = ${q})`); }
{ const k = B.kerrNewman(B.MSUN, 0.6, 0.8); ok(k.extremal && k.T === 0 && Math.abs(k.rPlus - k.rMinus) < 1e-6, 'extremal hole (a*² + q*² = 1) has T = 0 and r+ = r−'); }
rel(B.lifetime(1e11, B.alphaPage(6)), REF.tau_1e11kg_page6, 1e-9, 'lifetime of a 1e11 kg hole, Page massless coefficient with n = 6');
rel(B.massEvaporatingIn(13.787e9 * B.YEAR, B.alphaPage(6)), REF['Mevap_13.787Gyr_page6'], 1e-9, 'mass evaporating in 13.787 Gyr (massless species only)');
rel(B.powerOf(1e11, B.ALPHA_BLACKBODY), REF.P_bb_1e11, 1e-9, 'blackbody Hawking power ħc⁶/(15360πG²M²) at 1e11 kg');
rel(B.alphaPage(4) / (4.091e-5 * 4 + 3.755e-5), 1, 1e-12, 'Page coefficient with two neutrino species gives 2.011e-4');
rel(4 * 4.091e-5 / B.alphaPage(4), 0.813, 2e-3, '81 % of the power is in neutrinos for n = 4 (as Page states)');
rel(B.deSitterT(B.hubbleSI(67.4) * Math.sqrt(0.6847)), REF.TdS, 1e-9, 'de Sitter temperature of the future Lambda horizon');
rel(B.deSitterEntropy(B.hubbleSI(67.4) * Math.sqrt(0.6847)), REF.SdS, 1e-9, 'Gibbons-Hawking entropy of that horizon');
rel(B.unruhT(1e20), REF.unruh_1e20, 1e-9, 'Unruh temperature at 1e20 m/s²'); rel(B.unruhAccel(B.unruhT(3e19)), 3e19, 1e-12, 'Unruh round trip');
rel(B.massForT(2.7255), REF.M_Tcmb, 1e-9, 'mass whose Hawking temperature equals the CMB');
rel(B.massAfter(2e11, B.lifetime(2e11, 1e-4) * (1 - 0.125), 1e-4), 1e11, 1e-9, 'M(t) = (M0³ − 3αt...)^(1/3): after 7/8 of the lifetime half the mass is left');
try { B.kerrNewman(B.MSUN, 0.9, 0.9); ok(false, 'over-extremal is refused'); } catch { ok(true, 'over-extremal (a*² + q*² > 1) gives a friendly error'); }
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
