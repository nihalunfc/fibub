// Checks for src/lib/sci/sed-fitter.ts against independent numpy/scipy/astropy code (sed-fitter.ref.json): luminosity distance, greybody flux (with and
// without the CMB contrast), power-law join, L_IR integrals, a least-squares fit (scipy curve_fit), SFR and q_IR. Run with `node tests/research2/sed-fitter.mjs`.
import { readFileSync } from 'node:fs';
import * as S from '../../src/lib/sci/sed-fitter.ts';
const REF = JSON.parse(readFileSync(new URL('./sed-fitter.ref.json', import.meta.url), 'utf8'));
let fails = 0;
const ok = (c, msg) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${msg}`); if (!c) fails++; };
const rel = (a, b, tol, msg) => ok(Math.abs(a - b) <= tol * Math.abs(b), `${msg} (got ${a}, want ${b})`);
const P = (o) => ({ ...S.DEFAULT_SED, ...o });
for (const [z, w] of REF.dl) rel(S.dL(P({ z })), w, 2e-4, `luminosity distance at z=${z} (astropy)`);
for (const [lam, z, lm, T, b, cmb, w] of REF.grey) rel(S.greybodyJy(lam, P({ z, logM: lm, T, beta: b, cmb })), w, 2e-4, `greybody flux at ${lam} um`);
for (const [lam, z, lm, T, b, cmb, w] of REF.greycmb) rel(S.greybodyJy(lam, P({ z, logM: lm, T, beta: b, cmb })), w, 2e-4, `greybody with CMB contrast at ${lam} um, z=3`);
for (const [T, z, b, w] of REF.tz) rel(S.tDustZ(T, z, b), w, 1e-12, `CMB-heated dust temperature T=${T}, z=${z}`);
for (const [T, b, a, w] of REF.join) rel(S.powerLawJoin(P({ T, beta: b }), a), w, 1e-4, `power-law join wavelength T=${T}, beta=${b}, alpha=${a}`);
for (const [lam, z, lm, T, b, a, w] of REF.pl) rel(S.powerLawJy(lam, P({ z, logM: lm, T, beta: b, alphaPL: a })), w, 2e-3, `mid-IR power law flux at ${lam} um`);
for (const [z, lm, T, b, lo, hi, w] of REF.lir) rel(S.bandLuminosity(P({ z, logM: lm, T, beta: b }), lo, hi), w, 2e-3, `L (${lo}-${hi} um) by integration (scipy quad)`);
for (const [L, w] of REF.sfr) rel(S.sfrFromTIR(L), w, 1e-12, 'SFR from L_TIR = 1e11 Lsun (Kennicutt and Evans 2012 constant 43.41)');
for (const [a, b, w] of REF.q) rel(S.qIR(a, b), w, 1e-12, 'q_IR definition');
{ // fit recovers scipy's answer
  const F = REF.fit, data = F.lam.map((lam, i) => ({ lam, flux: F.flux[i], err: F.err[i] })), r = S.fitSed(data, P({ z: F.z, logM: 7, T: 40, beta: 1.5 }), { fitBeta: true, fitAlphaR: false, fitRadio: false });
  rel(r.p.logM, F.popt[0], 1e-4, 'fit: log dust mass equals curve_fit'); rel(r.p.T, F.popt[1], 1e-3, 'fit: temperature equals curve_fit'); rel(r.p.beta, F.popt[2], 1e-3, 'fit: beta equals curve_fit');
  rel(r.se.logM, F.se[0], 2e-2, 'fit: error on log M'); rel(r.se.T, F.se[1], 2e-2, 'fit: error on T'); rel(r.se.beta, F.se[2], 2e-2, 'fit: error on beta'); rel(r.chi2, F.chi2, 1e-3, 'fit: chi-squared');
  ok(r.dof === 4, 'fit: 7 points - 3 parameters = 4 degrees of freedom');
}
{ // radio fit recovers a power law exactly
  const p = P({ radio: true, logS14: 0.7, alphaR: 0.75 }), data = [0.6, 1.4, 3, 5, 10].map((g) => ({ lam: S.lamUmFromGHz(g), flux: S.radioJy(g, p), err: S.radioJy(g, p) * 0.05 }));
  const dust = [100, 160, 250, 500].map((l) => ({ lam: l, flux: S.greybodyJy(l, p), err: S.greybodyJy(l, p) * 0.05 })); const r = S.fitSed([...dust, ...data], P({ logM: 7, T: 30 }), { fitBeta: false, fitAlphaR: true, fitRadio: true });
  rel(r.p.alphaR, 0.75, 1e-4, 'radio fit: spectral index recovered'); rel(r.p.logS14, 0.7, 1e-4, 'radio fit: 1.4 GHz flux recovered'); }
{ const p = P({ z: 0.02, logM: 7.9, T: 25, beta: 1.8, radio: true, logS14: 1.5, alphaR: 0.8 }), d = S.derived(p); rel(d.q, Math.log10(d.Lir / 3.75e12) - Math.log10(d.L14), 1e-12, 'derived q_IR is consistent');
  rel(d.L14, 4 * Math.PI * (d.Dl * 3.0856775814913673e22) ** 2 * 10 ** 1.5 * 1e-3 * 1e-26 / 1.02 ** (1 - 0.8), 1e-6, 'rest 1.4 GHz luminosity K-correction S 4 pi D^2 / (1+z)^(1 - alpha)') || 0; }
// edge cases
{ let msg = ''; try { S.fitSed([{ lam: 100, flux: 1, err: 0.1 }, { lam: 200, flux: 1, err: 0.1 }], P({}), { fitBeta: true, fitAlphaR: false, fitRadio: false }); } catch (e) { msg = e.message; } ok(msg.includes('Need more than'), `too few points gives a plain message (${msg})`); }
ok(S.derived(P({ cmb: true, z: 4, T: 20 })).Lir > 0, 'high redshift with CMB heating still gives a finite luminosity');
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
