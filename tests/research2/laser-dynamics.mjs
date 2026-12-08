// Checks for src/lib/sci/laser-dynamics.ts against scipy and numpy (laser-dynamics.ref.json, made by a scratch script): the Wagner-Lengyel extraction equation by brentq and
// a solve_ivp pulse, the passive Q-switch analytic solution by brentq and solve_ivp, the 3- and 4-level steady state from Radau, the linearised relaxation oscillation against numpy
// eigenvalues, the semiconductor laser steady state, relaxation frequency and 3 dB bandwidth against sympy's Jacobian and fsolve, mode-locked pulses by direct numpy summation, and
// the analytic threshold and slope efficiency.
import { readFileSync } from 'node:fs';
import * as L from '../../src/lib/sci/laser-dynamics.ts';
const REF = JSON.parse(readFileSync(new URL('./laser-dynamics.ref.json', import.meta.url), 'utf8'));
let fails = 0;
const rel = (a, b, tol, msg) => { const ok = Math.abs(a / b - 1) <= tol; console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg} (${+a.toPrecision(7)} vs ${+b.toPrecision(7)}, rel tol ${tol})`); if (!ok) fails++; };
const close = (a, b, tol, msg) => { const ok = Math.abs(a - b) <= tol; console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg} (${+a.toPrecision(7)} vs ${+b.toPrecision(7)}, tol ${tol})`); if (!ok) fails++; };
const yes = (ok, msg) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); if (!ok) fails++; };

// cavity numbers (hand formulas)
{ const c = L.cavity({ lambda: 1064e-9, lambdaPump: 808e-9, sigma: 2.8e-23, area: 0.5e-6, length: 0.3, n: 1, R: 0.9, Li: 0.02 });
  rel(c.tauC, ((2 * 0.3) / 299792458) / (Math.log(1 / 0.9) + 0.02), 1e-12, 'photon lifetime = round-trip time / round-trip loss'); rel(c.Dth, ((Math.log(1 / 0.9) + 0.02) * 0.5e-6) / (2 * 2.8e-23), 1e-12, 'threshold inversion = loss A / (2 sigma)');
  rel(L.slopeEfficiency(c.etaOut, c.hv, c.hvp), (Math.log(1 / 0.9) / (Math.log(1 / 0.9) + 0.02)) * (808 / 1064), 1e-12, 'slope efficiency = output fraction x lambda_pump / lambda'); }
// 4- and 3-level steady states against Radau
for (const c of REF.rate_steady) { const p = { level: c.level, tau: c.tau, tauC: c.tauC, r: c.r, rho: c.rho, beta: 1e-6 }, s = L.steadyRate(p);
  rel(s.y, c.y, 2e-3, `${c.level}-level steady photon number matches the Radau integration (r = ${c.r})`); }
{ const p = { level: 4, tau: 2e-6, tauC: 1e-8, r: 3, rho: 0.1, beta: 1e-6 }, sim = L.simulateRate(p, 2e-4);
  rel(sim.y.at(-1), L.steadyRate(p).y, 2e-3, 'my RK4 turn-on integration settles at the analytic steady state'); close(sim.n.at(-1), 1, 1e-4, 'the inversion is clamped at threshold');
  const q1 = L.steadyRate({ ...p, r: 2 }).y, q2 = L.steadyRate({ ...p, r: 4 }).y; rel(q2 / q1, 3, 1e-12, 'output rises linearly with pump above threshold: (4-1)/(2-1) = 3'); }
// relaxation oscillations
for (const c of REF.rate) { const r = L.relaxation({ level: c.level, tau: c.tau, tauC: c.tauC, r: c.r, rho: c.rho, beta: 0 });
  rel(r.omega, c.omega, 1e-9, `relaxation frequency, ${c.level}-level (tau ${c.tau}, r ${c.r}) matches numpy eigenvalues`); rel(r.damping, c.damping, 1e-9, '... and its damping rate'); }
{ const p = { level: 4, tau: 2e-6, tauC: 1e-8, r: 3, rho: 0.1, beta: 1e-6 }, sim = L.simulateRate(p, 8e-6, { points: 80000 }), pk = L.peaksOf(sim.t, sim.y), w = L.relaxation(p).omega;
  yes(pk.length >= 4, 'turn-on produces a train of relaxation spikes'); rel((pk[9] - pk[8]), (2 * Math.PI) / w, 0.01, 'spike spacing in the simulation is the linear-theory period 2 pi / omega_R'); }
// gain switching: a short pump pulse gives one spike and the inversion ends below threshold
{ const p = { level: 4, tau: 2e-6, tauC: 1e-8, r: 5, rho: 0.1, beta: 1e-6 }, sim = L.simulateRate(p, 4e-6, { pump: (t) => (t < 0.8e-6 ? 5 : 0), points: 4000 }), pk = L.peaksOf(sim.t, sim.y).length;
  yes(pk >= 1 && pk <= 3 && sim.n.at(-1) < 1, `gain switching: a 0.8 us pump pulse gives ${pk} spike(s) and switches off`); }
// active Q switch
for (const c of REF.qs) { const q = L.qswitchActive(c.z, c.gamma), s = L.simulateQswitch(c.z, c.gamma, 1e-9);
  rel(q.x, c.x, 1e-9, `Wagner-Lengyel x = Df/Di for z = ${c.z} matches scipy brentq`); rel(s.peak, c.peak, 2e-3, '... and the simulated peak photon number matches solve_ivp'); rel(q.peakY, c.peak, 3e-3, '... and equals (z - 1 - ln z)/gamma');
  rel(s.fwhm, c.fwhm, 5e-3, '... pulse FWHM matches solve_ivp'); rel(s.nFinal / c.z, c.nfinal_over_z, 1e-4, '... final inversion matches'); }
yes(L.extractionX(0.9) === 1 && L.qswitchActive(1, 1).etaE === 0, 'at or below threshold nothing is extracted');
rel(L.qswitchActive(50, 1).etaE, 1, 1e-6, 'a very large initial inversion is almost fully extracted');
{ const q = L.qswitchActive(2.7, 1); close(2.7 * (1 - q.x) + Math.log(q.x), 0, 1e-12, 'x satisfies z (1 - x) + ln x = 0'); }
{ const p = { level: 4, tau: 230e-6, tauC: 1e-8, r: 4, rho: 0.1, beta: 0 }; rel(L.zAfterPump(p, 230e-6), 4 * (1 - Math.exp(-1)), 1e-12, 'inversion after pumping for one lifetime is r (1 - 1/e)'); }
// passive Q switch
for (const c of REF.passive) { const a = L.passiveAnalytic({ Gi: c.Gi, a0: c.a0, L: c.L, s: c.s, gamma: c.gamma }), s = L.simulatePassive({ Gi: c.Gi, a0: c.a0, L: c.L, s: c.s, gamma: c.gamma });
  rel(a.Gp, c.Gp, 1e-9, `passive Q-switch peak gain G_p (Gi ${c.Gi}, s ${c.s}) matches scipy brentq`); rel(a.Gf, c.Gf, 1e-9, '... final gain G_f'); rel(a.xp, c.xp, 1e-9, '... peak photon number'); rel(s.peak, c.sim_peak, 2e-3, '... simulated peak matches solve_ivp'); rel(a.Gf, s.Gf, 2e-3, '... analytic G_f agrees with the integration'); }
yes(!L.passiveAnalytic({ Gi: 0.1, a0: 0.05, L: 0.06, s: 3, gamma: 1 }).fires, 'gain below the absorber plus loss threshold: no pulse');
// semiconductor laser
{ const p = { a: 2.5e-20, Ntr: 1e24, Gamma: 0.3, vg: 299792458 / 3.5, tauP: 2e-12, tauN: 1e-9, beta: 1e-4, eps: 1e-23, V: 1e-16 }, th = L.semiThreshold(p);
  rel(th.Ith, REF.semi_Ith, 1e-12, 'semiconductor threshold current q V Nth / tauN');
  for (const c of REF.semi) { const ss = L.semiSmallSignal(p, c.mult * th.Ith);
    rel(ss.S, c.S, 5e-4, `steady photon density at ${c.mult} x threshold matches fsolve (spontaneous emission included there, small here)`); rel(ss.N, c.N, 1e-3, '... carrier density'); rel(ss.fR, c.fR, 2e-3, '... relaxation frequency matches the sympy Jacobian eigenvalues'); rel(ss.f3dB, c.f3dB, 1e-3, '... 3 dB modulation bandwidth matches scipy brentq'); }
  const s4 = L.semiSmallSignal(p, 4 * th.Ith); yes(s4.ratio3 > 1.3 && s4.ratio3 < 1.7, `3 dB bandwidth is about 1.55 times the relaxation frequency (${+s4.ratio3.toFixed(3)})`);
  const sim = L.simulateSemi(p, 4 * th.Ith, 15e-9, 800); rel(sim.S.at(-1), s4.S, 2e-3, 'integrating the equations settles at the steady state');
  const nc = L.semiSmallSignal({ ...p, eps: 0 }, 4 * th.Ith); rel(nc.fR, L.semiFrDirect({ ...p, eps: 0 }, nc.S), 0.12, 'without compression f_R is close to sqrt(vg a S / tauP)/2pi (the textbook estimate)');
  yes(L.semiPower(0.5, 1.2e-19 * 1.0, th.Ith * 0.5, th.Ith) === 0, 'no output below threshold'); }
// mode locking
for (const c of REF.ml) { const ts = Array.from({ length: 4000 }, (_, i) => (i / 4000 - 0.5) / c.df), I = L.modeIntensity({ N: c.N, df: c.df, envelope: c.env, phases: 'locked' }, ts), s = L.pulseStats(ts, I);
  rel(s.fwhm, c.fwhm, 0.01, `mode-locked ${c.env} pulse, ${c.N} modes: FWHM matches numpy`); rel(s.ratio, c.peak / c.mean, 0.01, '... peak to average ratio matches numpy'); }
{ const ts = Array.from({ length: 2000 }, (_, i) => (i / 2000 - 0.5) / 1e8), s = L.pulseStats(ts, L.modeIntensity({ N: 40, df: 1e8, envelope: 'flat', phases: 'locked' }, ts)); rel(s.ratio, 40, 1e-9, 'locked equal modes: peak power is N times the average'); rel(s.fwhm * 40 * 1e8, 0.886, 0.02, 'flat-spectrum pulse width is 0.886 / (N df)');
  const sr = L.pulseStats(ts, L.modeIntensity({ N: 40, df: 1e8, envelope: 'flat', phases: 'random', seed: 3 }, ts)); yes(sr.ratio < 10, `random phases give a noisy output (peak/average ${+sr.ratio.toFixed(1)}, far below N = 40)`); }
console.log(fails ? `\n${fails} FAILED` : '\nall passed'); process.exit(fails ? 1 : 0);
