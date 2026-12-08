// Checks for src/lib/sci/cmb-acoustic-peaks.ts against CAMB 2.0.5 (unlensed scalar C_l, massless neutrinos for the spectra and 0.06 and 0.3 eV for the distances, flat, tau = 0) in
// cmb-acoustic-peaks.ref.json for three universes: Planck-like, a baryon-rich h = 0.70 universe and a N_eff = 4, h = 0.6, n_s = 1 universe
// (CAMB's rstar, DAstar/thetastar, zstar, kd and the multipoles). The semi-analytic model is a teaching model, so spectra are held to
// 10 % and peak positions to 3 %; the background numbers (z_*, r_s, theta_*, k_D) are held much tighter. Run with `node tests/research2/cmb-acoustic-peaks.mjs`.
import { readFileSync } from 'node:fs';
import * as C from '../../src/lib/sci/cmb-acoustic-peaks.ts';
const REF = JSON.parse(readFileSync(new URL('./cmb-acoustic-peaks.ref.json', import.meta.url), 'utf8'));
let fails = 0;
const ok = (c, msg) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${msg}`); if (!c) fails++; };
const close = (a, b, tol, msg) => ok(Math.abs(a - b) <= tol * Math.abs(b), `${msg} (got ${a.toFixed(5)}, want ${b.toFixed(5)})`);
const UNI = { base: {}, wide: { ombh2: 0.03, omch2: 0.1, h: 0.7, ns: 0.96 }, neff4: { omch2: 0.15, h: 0.6, Neff: 4, ns: 1 } };
for (const [name, o] of Object.entries(UNI)) {
  const p = { ...C.PLANCK_CMB, mnu: 0, tau: 0, ...o }, r = REF[name], s = await C.computeSpectrum(p, { lmax: 1600 });
  close(s.sum.zstar, r.zstar, 1e-3, `${name}: z_*`); close(s.sum.rs, r.rstar, 3e-3, `${name}: sound horizon r_*`); close(s.sum.theta * 100, r.thetastar, 1e-3, `${name}: 100 theta_*`);
  close(s.sum.dm, r.DAstar * 1000, 3e-3, `${name}: comoving distance to last scattering`); close(s.sum.kD, r.kd, 0.02, `${name}: Silk scale k_D`);
  for (const [l, v] of Object.entries(r.Dl)) { const ours = s.Dl[Number(l) - 2], tol = Number(l) >= 1000 ? 0.15 : 0.10; ok(Math.abs(ours / v - 1) < tol, `${name}: D_l at l = ${l} within ${tol * 100}% (got ${ours.toFixed(0)}, CAMB ${v})`); }
  r.peaks.slice(0, 4).forEach((lp, i) => close(s.peaks[i].l, lp, 0.03, `${name}: peak ${i + 1} position`));
}
for (const [name, v] of Object.entries(REF.massive)) { // massive neutrinos (one species, mean-energy approximation) against CAMB
  const { sum } = C.summarise({ ...C.PLANCK_CMB, h: v.h, ombh2: v.ombh2, omch2: v.omch2, Neff: v.Neff, ns: v.ns, mnu: v.mnu });
  close(sum.dm, v.DAstar * 1000, 5e-4, `${name} (mnu = ${v.mnu} eV): comoving distance to last scattering`); close(sum.theta * 100, v.thetastar, 1.5e-3, `${name} (mnu = ${v.mnu} eV): 100 theta_*`);
}
{ // reionisation scales the spectrum by exp(-2 tau) at l >= 40; no change at identical other settings
  const a = await C.computeSpectrum({ ...C.PLANCK_CMB, mnu: 0, tau: 0 }, { lmax: 900 }), b = await C.computeSpectrum({ ...C.PLANCK_CMB, mnu: 0, tau: 0.1 }, { lmax: 900, modes: a.modes });
  close(b.Dl[300] / a.Dl[300], Math.exp(-0.2), 1e-9, 'reionisation: exp(-2 tau) suppression');
  close(a.sum.lA, Math.PI / a.sum.theta, 1e-12, 'acoustic scale l_A = pi / theta_*');
  ok(a.peaks[0].l > 200 && a.peaks[0].l < 245 && a.peaks[1].l > 500 && a.peaks[1].l < 570, 'first and second peak near l = 220 and 540');
  ok(a.peaks[0].D > a.peaks[1].D && a.peaks[2].D > a.peaks[1].D * 0.9, 'first peak highest; third close to or above the second at Planck baryon density');
}
{ const lo = await C.computeSpectrum({ ...C.PLANCK_CMB, mnu: 0, tau: 0, ombh2: 0.0224 }, { lmax: 700 }), hi = await C.computeSpectrum({ ...C.PLANCK_CMB, mnu: 0, tau: 0, ombh2: 0.04 }, { lmax: 700 });
  ok(hi.peaks[0].D / hi.peaks[1].D > lo.peaks[0].D / lo.peaks[1].D, 'more baryons raise the odd (compression) peaks relative to the even ones'); }
ok(C.cmbProblem({ ...C.PLANCK_CMB, h: 0.2 }) !== null && C.cmbProblem(C.PLANCK_CMB) === null && C.cmbProblem({ ...C.PLANCK_CMB, ombh2: NaN }) !== null, 'bad input is reported, good input accepted');
if (fails) { console.log(`${fails} failed`); process.exit(1); } console.log('all passed');
