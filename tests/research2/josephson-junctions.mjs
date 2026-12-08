// Checks for src/lib/sci/josephson-junctions.ts against scipy: DOP853 integration of the RCSJ equation (dc bias and microwave drive),
// the washboard barrier from the potential itself, a brute-force DC SQUID (brentq on the flux-quantisation condition), exact
// identities (overdamped I-V, the no-inductance SQUID formula, SI constants) and the Kramers escape rate. References in josephson-junctions.ref.json.
import { readFileSync } from 'node:fs';
import * as J from '../../src/lib/sci/josephson-junctions.ts';
const REF = JSON.parse(readFileSync(new URL('./josephson-junctions.ref.json', import.meta.url), 'utf8'));
let fails = 0;
const close = (a, b, tol, msg) => { const ok = Math.abs(a - b) <= tol; console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg} (${+a.toPrecision(7)} vs ${+b.toPrecision(7)}, tol ${tol})`); if (!ok) fails++; };
const yes = (ok, msg) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); if (!ok) fails++; };

// 1. dc-biased average voltage against scipy DOP853
for (const [bc, i, v] of REF.dc) { const r = J.runBias({ idc: i, iac: 0, Omega: 0 }, { phi: 0, v: 0 }, { betaC: bc, dt: bc === 0 ? 0.01 : 0.01 }, 300 + 20 * bc, 400 + 40 * bc); close(r.v, v, 3e-3 * Math.max(1, v), `RCSJ betaC = ${bc}, i = ${i}: average voltage`); }
// 2. microwave drive: Shapiro plateaus and exact dc response
for (const [bc, idc, iac, Om, v] of REF.ac) { const r = J.runBias({ idc, iac, Omega: Om }, { phi: 0, v: 0 }, { betaC: bc, dt: 0.01 }, 40 * 2 * Math.PI / Om, 60 * 2 * Math.PI / Om); close(r.v, v, 2e-3, `driven RCSJ betaC = ${bc}, idc = ${idc}, iac = ${iac}, Omega = ${Om}: average voltage`); }
// 3. exact overdamped curve and retrapping estimate
close(J.ivOverdamped(1.5), Math.sqrt(1.25), 1e-12, 'overdamped I-V v = sqrt(i^2 - 1)'); close(J.ivOverdamped(0.7), 0, 0, 'no voltage below Ic');
close(J.retrapApprox(100), 4 / (Math.PI * 10), 1e-12, 'retrapping current 4/(pi sqrt(betaC))');
// 4. barrier from the potential, against numeric U(pi - asin i) - U(asin i)
for (const [i, b] of REF.barrier) close(J.barrier(i), b, 1e-12, `washboard barrier at i = ${i}`);
close(J.washboard(0, 0), -1, 0, 'washboard at phi = 0, i = 0'); close(J.barrier(1.2), 0, 0, 'barrier vanishes above Ic');
// 5. circuit numbers and escape rate
{ const c = { Ic: 10e-6, R: 5, C: 2e-12 }; close(J.wc(c) / REF.circ.wc, 1, 1e-12, 'characteristic frequency wc = 2e Ic R / hbar'); close(J.betaC(c), REF.circ.bc, 1e-9, 'Stewart-McCumber betaC'); close(J.plasmaFreq(c) / REF.circ.wp, 1, 1e-12, 'plasma frequency'); close(J.qualityFactor(c), REF.circ.Q, 1e-9, 'quality factor Q = R C wp');
  close(J.betaC(c), J.qualityFactor(c) ** 2, 1e-9, 'betaC = Q^2');
  close(J.escapeRate(c, REF.rate[0], REF.rate[1]) / REF.rate[2], 1, 1e-9, 'thermal escape rate (Kramers factor) at i = 0.9, T = 0.5 K'); close(J.crossoverTemperature(c) / REF.Tstar, 1, 1e-9, 'crossover temperature T*'); }
close(J.KJ / 483597.8484e9, 1, 1e-9, 'Josephson constant 2e/h'); close(J.PHI0 / 2.067833848e-15, 1, 1e-9, 'flux quantum');
close(J.shapiroVoltage(1, 10e9) * 1e6, 20.67833848, 1e-5, 'first Shapiro step at 10 GHz is 20.678 uV');
close(J.ambegaokarBaratoff(J.meVToJ(1.5)) * 1e3, Math.PI * 1.5 / 2, 1e-9, 'Ic Rn at T = 0 is pi Delta / 2e');
// 6. SQUID
for (const [fx, a, v] of REF.squid0) close(J.squidIc(fx, 0, a).ic, v, 1e-12, `SQUID without screening, flux ${fx}, asymmetry ${a}`);
for (const [fx, bL, a, v] of REF.squid) close(J.squidIc(fx, bL, a).ic, v, 3e-3, `SQUID betaL = ${bL}, flux ${fx}, asymmetry ${a}`);
close(J.squidModulation(0.5).depth, 1 / 1.5, 3e-3, 'modulation depth 1/(1 + betaL) at betaL = 0.5'); close(J.squidModulation(0).depth, 1, 1e-12, 'unscreened SQUID modulates fully');
// 7. Fraunhofer
close(J.fraunhofer(0), 1, 1e-12, 'Fraunhofer central maximum'); close(J.fraunhofer(1), 0, 1e-12, 'first zero at one flux quantum'); close(J.fraunhofer(1.5), 2 / (3 * Math.PI), 1e-12, 'first side lobe 2/(3 pi)');
// 8. a sweep shows hysteresis when underdamped and none when overdamped
{ const u = await J.ivSweep({ betaC: 4, imax: 2, n: 40 }); yes(u.hysteresis && u.ir < 0.9 && Math.abs(u.ic - 1) < 0.1, `betaC = 4: switches at ${u.ic.toFixed(2)} and retraps at ${u.ir.toFixed(2)}`);
  const o = await J.ivSweep({ betaC: 0, imax: 2, n: 40 }); yes(!o.hysteresis, 'betaC = 0: no hysteresis');
  const s = await J.shapiro({ betaC: 0, Omega: 0.5, iac: 1, imax: 2, n: 80, periods: 20 }); yes(s.steps.some((k) => k.n === 1) && s.steps.some((k) => k.n === 2), 'Shapiro steps found at v = Omega and 2 Omega'); }
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
