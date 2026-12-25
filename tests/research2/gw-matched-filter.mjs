// GW matched filter: checks against scipy.integrate.quad of the same closed-form expressions (SNR, references in gw-matched-filter.ref.json),
// the exact PN coefficients, a numerical derivative of the SPA phase against the chirp time, and statistical checks of the FFT matched filter.
import { readFileSync } from 'node:fs';
import * as G from '../../src/lib/sci/gw-matched-filter.ts';
import { tau, chirpMass } from '../../src/lib/sci/phgw.ts';
const R = JSON.parse(readFileSync(new URL('./gw-matched-filter.ref.json', import.meta.url), 'utf8'));
let fails = 0;
const check = (ok, msg) => { if (!ok) fails++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); };
const rel = (a, b) => Math.abs(a / b - 1);
const al = G.noiseFn('aligo'), il = G.noiseFn('iligo');
{ let w = 0; for (const [f, a, i] of R.psd) w = Math.max(w, rel(G.noiseAt('aligo', f), a), rel(G.noiseAt('iligo', f), i)); check(w < 1e-12, `analytic aLIGO and initial LIGO noise at 8 frequencies match the formulas (max rel. diff ${w.toExponential(1)})`); }
check(rel(G.optimalSnr({ bin: { m1: 36, m2: 29 }, D: 410, noise: al, flow: 20 }), R.gw150914[0]) < 1e-6, `optimal SNR of 36+29 at 410 Mpc, aLIGO from 20 Hz: ${G.optimalSnr({ bin: { m1: 36, m2: 29 }, D: 410, noise: al, flow: 20 }).toFixed(3)} (scipy quad ${R.gw150914[0].toFixed(3)})`);
check(rel(G.optimalSnr({ bin: { m1: 1.4, m2: 1.4 }, D: 100, noise: al, flow: 10 }), R.bns[0]) < 1e-6, 'optimal SNR of a neutron-star pair at 100 Mpc, aLIGO from 10 Hz');
check(rel(G.optimalSnr({ bin: { m1: 10, m2: 10 }, D: 100, noise: il, flow: 40 }), R.bbh_iligo[0]) < 1e-6, 'optimal SNR, 10+10 at 100 Mpc, initial LIGO from 40 Hz');
check(rel(G.optimalSnr({ bin: { m1: 10, m2: 10 }, D: 100, noise: G.noiseFn('white'), flow: 20 }), R.white[0]) < 1e-6, `white-noise SNR equals the closed form 4 A^2 (3/4)(f1^-4/3 - f2^-4/3) / S (${R.white[0].toFixed(3)})`);
{ const h = G.horizon({ bin: { m1: 1.4, m2: 1.4 }, D: 1, noise: al, flow: 10 }, 8); check(rel(h, R.bns_horizon_aligo) < 1e-6, `horizon distance (SNR 8) of a neutron-star pair: ${h.toFixed(1)} Mpc (scipy ${R.bns_horizon_aligo.toFixed(1)})`); }
check(rel(G.optimalSnr({ bin: { m1: 36, m2: 29 }, D: 820, noise: al, flow: 20 }), R.gw150914[0] / 2) < 1e-6, 'SNR scales as 1 / distance exactly');
check(rel(G.lumDist(0.5), R.dl05) < 1e-5, `luminosity distance at z = 0.5 is ${G.lumDist(0.5).toFixed(1)} Mpc (scipy ${R.dl05.toFixed(1)})`);
// PN phasing
{ const p0 = G.phasing(0), pe = G.phasing(0.25); const exact = [3715 / 756, -16 * Math.PI, 15293365 / 508032, (38645 / 756) * Math.PI];
  check(rel(p0.a[2], exact[0]) < 1e-14 && rel(p0.a[3], exact[1]) < 1e-14 && rel(p0.a[4], exact[2]) < 1e-14 && rel(p0.a[5], exact[3]) < 1e-14, 'test-mass PN coefficients 3715/756, -16 pi, 15293365/508032, 38645 pi/756');
  check([2, 3, 4, 5, 6, 7].every((k, i) => rel(pe.a[k], R.alpha_eta25[[0, 1, 2, 3, 4, 6][i]]) < 1e-13), 'equal-mass PN coefficients alpha_2 to alpha_7 match the closed forms (python)');
  check(rel(p0.a[7], R.alpha_eta0[6]) < 1e-13 && rel(p0.a[6], R.alpha_eta0[4]) < 1e-13, 'test-mass alpha_6 (with pi^2 and Euler gamma terms) and alpha_7'); }
{ let w = 0; R.psi.forEach(([f, a, b, c]) => { w = Math.max(w, Math.abs(G.psiF2(f, { m1: 10, m2: 10 }) - a), Math.abs(G.psiF2(f, { m1: 36, m2: 29 }) - b), Math.abs(G.psiF2(f, { m1: 1.4, m2: 1.4 }) - c)); });
  check(w < 1e-8, `3.5PN phase at 3 frequencies for 3 systems (max abs diff ${w.toExponential(1)} rad)`); }
check(Math.abs(G.psiF2(100, { m1: 10, m2: 10, chi1: 12 / 47, chi2: 12 / 47 }) - R.psi_spin) < 1e-9, 'aligned spins enter through beta = (1/12) sum (113 x^2 + 75 eta) chi: chi = 12/47 gives beta = 2');
{ // d Psi / df = -2 pi tau(f) at 0PN (tc = 0): the SPA phase carries the chirp time
  const b = { m1: 20, m2: 15, order: 0 }, Mc = chirpMass(20, 15), f = 60, h = 1e-3;
  const d = (G.psiF2(f + h, b) - G.psiF2(f - h, b)) / (2 * h); check(rel(-d / (2 * Math.PI), tau(f, Mc)) < 1e-6, `dPsi/df = -2 pi tau(f): tau = ${tau(f, Mc).toFixed(4)} s`); }
// matched filter
const base = { bin: { m1: 36, m2: 29 }, D: 410, noise: al, flow: 20, gridSpan: 0.15, gridN: 31 };
{ const r = G.runFilter({ ...base, seed: 1, addNoise: false }); check(typeof r !== 'string' && rel(r.peak.snr, r.expected) < 1e-3 && Math.abs(r.peak.t - r.tc) < 1e-9, `noise-free: peak SNR ${r.peak.snr.toFixed(3)} = optimal ${r.expected.toFixed(3)} at the merger time ${r.peak.t} s`);
  check(rel(r.bestMc, r.trueMc) < 1e-12, 'noise-free chirp-mass grid peaks at the injected chirp mass'); }
{ let ok = 0; const runs = 8; for (let s = 1; s <= runs; s++) { const r = G.runFilter({ ...base, seed: s, addNoise: true }); if (Math.abs(r.peak.snr - r.expected) < 4 && Math.abs(r.peak.t - r.tc) < 0.01 && rel(r.bestMc, r.trueMc) < 0.03) ok++; }
  check(ok === runs, `with noise, 8 seeds: SNR within 4 of optimal, merger time found, chirp mass within 3 % (${ok}/${runs})`); }
{ // noise only (signal far away): the largest of ~16000 independent |SNR| values stays near 4
  const r = G.runFilter({ ...base, D: 1e9, seed: 5, addNoise: true, gridN: 1 });
  check(r.peak.snr < 6 && r.peak.snr > 2.5, `noise only: largest SNR in 16 s of data is ${r.peak.snr.toFixed(2)} (a few, as expected for chi-square noise)`); }
// edge cases
check(typeof G.runFilter({ ...base, bin: { m1: 100, m2: 100 }, flow: 100, seed: 1, addNoise: true }) === 'string', 'edge: a binary that merges below the starting frequency gives a message');
check(typeof G.runFilter({ ...base, bin: { m1: 1.4, m2: 1.4 }, flow: 10, seed: 1, addNoise: true }) === 'string', 'edge: a 10 Hz neutron-star signal is too long: message');
check(typeof G.customNoise([[10, 1e-22], [20, 1e-23]]) === 'string', 'edge: a custom curve with 2 rows gives a message');
{ const c = G.customNoise([[10, 1e-22], [100, 1e-23], [1000, 1e-23], [5000, 1e-22]]); check(typeof c === 'function' && c(5) === Infinity && Math.abs(c(100) - 1e-46) < 1e-58, 'custom ASD curve: interpolates and is blind outside its range'); }
check(G.optimalSnr({ bin: { m1: 200, m2: 200 }, D: 100, noise: al, flow: 100 }) === 0, 'edge: SNR is 0 when there is no inspiral band');
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
