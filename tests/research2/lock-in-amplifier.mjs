// Lock-in amplifier: checks against scipy (cascaded lfilter, quad integration, brentq, curve_fit; reference values in lock-in-amplifier.ref.json) and exact identities.
import { readFileSync } from 'node:fs';
import * as L from '../../src/lib/sci/lock-in-amplifier.ts';
const R = JSON.parse(readFileSync(new URL('./lock-in-amplifier.ref.json', import.meta.url), 'utf8'));
let fails = 0, n = 0;
const check = (ok, msg) => { n++; if (!ok) fails++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); };
const v = Float64Array.from(R.v), dt = 1 / R.fs;
// 1. same demodulation as scipy lfilter cascades, 12 settings
{ let worst = 0;
  for (const [k, ref] of Object.entries(R.res)) { const [order, tau, h, ph] = k.split(',').map(Number); const r = L.lockIn(v, dt, { f: R.f0, tau, order, harmonic: h, phaseDeg: ph });
    worst = Math.max(worst, Math.abs(r.X[r.X.length - 1] - ref[0]), Math.abs(r.Y[r.Y.length - 1] - ref[1]), Math.abs(r.X[5555] - ref[2]), Math.abs(r.Y[5555] - ref[3])); }
  check(worst < 1e-12, `X and Y match scipy.signal.lfilter cascades for 12 settings (max difference ${worst.toExponential(1)})`); }
// 2. equivalent noise bandwidth: 1/(4 tau), 1/(8 tau), 3/(32 tau), 5/(64 tau) and the numerical integral
{ const exact = [1 / 4, 1 / 8, 3 / 32, 5 / 64]; let ok = true; for (let o = 1; o <= 4; o++) if (Math.abs(L.enbw(1, o) - exact[o - 1]) > 1e-15 || Math.abs(L.enbw(1, o) / R.enbw[o] - 1) > 1e-8) ok = false;
  check(ok, 'ENBW = 1/(4τ), 1/(8τ), 3/(32τ), 5/(64τ), equal to the integral of |H|² computed by scipy.integrate.quad'); }
// 3. 99 % settling time against scipy brentq
{ let worst = 0; for (let o = 1; o <= 4; o++) worst = Math.max(worst, Math.abs(L.settleTime(1, o) - R.settle[o]));
  check(worst < 1e-9, `99 % settling times ${[1, 2, 3, 4].map((o) => L.settleTime(1, o).toFixed(3)).join(', ')} τ match brentq`); }
// 4. known amplitude and phase recovered
{ const r = L.lockIn(v, dt, { f: R.f0, tau: 0.02, order: 4 }), s = L.summarise(r, 0.1, L.enbw(0.02, 4));
  check(Math.abs(s.R / 2.5e-3 - 1) < 0.02 && Math.abs(s.theta - (0.6 * 180) / Math.PI) < 1.5, `amplitude ${s.R.toExponential(3)} (true 2.5e-3), phase ${s.theta.toFixed(2)}° (true ${(0.6 * 180 / Math.PI).toFixed(2)}°)`); }
// 5. simulated signal in noise: noise scatter follows e*sqrt(2*ENBW)
{ const sim = L.simulate({ fs: 50000, duration: 20, f: 3000, amplitude: 1e-3, phaseDeg: 30, white: 5e-6, corner: 0, seed: 4 });
  const tau = 0.05, r = L.lockIn(sim.v, sim.dt, { f: 3000, tau, order: 2 }), s = L.summarise(r, L.settleTime(tau, 2), L.enbw(tau, 2));
  const want = 5e-6 * Math.sqrt(2 * L.enbw(tau, 2));
  check(Math.abs(s.R / 1e-3 - 1) < 0.01 && Math.abs(s.theta - 30) < 0.5, `simulated 1 mV at 30°: R = ${s.R.toExponential(3)}, θ = ${s.theta.toFixed(2)}°`);
  check(Math.abs(s.sdX / want - 1) < 0.15 && Math.abs(s.noiseDensity / 5e-6 - 1) < 0.15, `scatter of X ${s.sdX.toExponential(2)} vs e√(2·ENBW) = ${want.toExponential(2)}; estimated density ${s.noiseDensity.toExponential(2)} V/√Hz (set 5e-6)`); }
// 6. a longer time constant lowers the noise by sqrt of the bandwidth ratio
{ const sim = L.simulate({ fs: 20000, duration: 30, f: 1000, amplitude: 1e-3, phaseDeg: 0, white: 1e-5, corner: 0, seed: 9 });
  const sd = (tau) => { const r = L.lockIn(sim.v, sim.dt, { f: 1000, tau, order: 1 }); return L.summarise(r, 8 * tau, L.enbw(tau, 1)).sdX; };
  const ratio = sd(0.01) / sd(0.04); check(Math.abs(ratio / 2 - 1) < 0.2, `4 × the time constant halves the noise (ratio ${ratio.toFixed(2)})`); }
// 7. interferer: leakage amplitude A * |H(Δf)|
{ const sim = L.simulate({ fs: 50000, duration: 2, f: 5000, amplitude: 0, phaseDeg: 0, white: 0, corner: 0, interfererAmp: 1e-3, interfererF: 5100, seed: 1 });
  const tau = 0.01, r = L.lockIn(sim.v, sim.dt, { f: 5000, tau, order: 3 }); let mx = 0; for (let i = r.R.length >> 1; i < r.R.length; i++) mx = Math.max(mx, r.R[i]);
  const want = 1e-3 * L.gain(100, tau, 3); check(Math.abs(mx / want - 1) < 0.02, `interferer 100 Hz away leaks ${mx.toExponential(3)} (|H| predicts ${want.toExponential(3)})`); }
// 8. harmonic: a signal at 2f is picked up by harmonic 2
{ const sim = L.simulate({ fs: 50000, duration: 2, f: 2000, amplitude: 1e-3, phaseDeg: 0, white: 0, corner: 0, seed: 1 });
  const r = L.lockIn(sim.v, sim.dt, { f: 1000, harmonic: 2, tau: 0.01, order: 2 }), r1 = L.lockIn(sim.v, sim.dt, { f: 1000, harmonic: 1, tau: 0.01, order: 2 });
  check(Math.abs(r.R[r.R.length - 1] / 1e-3 - 1) < 0.01 && r1.R[r1.R.length - 1] < 1e-5, '2f detection: harmonic 2 reads the 2 kHz signal, harmonic 1 reads nothing'); }
// 9. sine fit against scipy curve_fit, and the reference-channel modes
{ const t = new Float64Array(v.length); for (let i = 0; i < t.length; i++) t[i] = i * dt; const y = Float64Array.from(R.fit.y), f = L.fitSine(t, y);
  check(Math.abs(f.f - R.fit.p[1]) < 1e-4 && Math.abs(f.amp - R.fit.p[0]) < 1e-6 && Math.abs(f.offset - R.fit.p[3]) < 1e-6, `sine fit: ${f.f.toFixed(5)} Hz, amplitude ${f.amp.toFixed(5)} (scipy ${R.fit.p[1].toFixed(5)}, ${R.fit.p[0].toFixed(5)})`);
  const sim = L.simulate({ fs: 20000, duration: 3, f: 777.7, amplitude: 1e-3, phaseDeg: 50, white: 2e-6, corner: 0, seed: 2 });
  const rf = L.lockIn(sim.v, sim.dt, { f: 0, tau: 0.05, order: 3, mode: 'fit', ref: sim.ref }), sf = L.summarise(rf, 1, L.enbw(0.05, 3));
  const rp = L.lockIn(sim.v, sim.dt, { f: 770, tau: 0.05, order: 3, mode: 'pll', ref: sim.ref, pllBandwidth: 20 }), sp = L.summarise(rp, 1, L.enbw(0.05, 3));
  check(Math.abs(sf.R / 1e-3 - 1) < 0.02 && Math.abs(sf.theta - 50) < 1.5, `fitted reference: R ${sf.R.toExponential(3)}, θ ${sf.theta.toFixed(2)}° (true 50°)`);
  check(Math.abs(sp.R / 1e-3 - 1) < 0.03 && Math.abs(sp.theta - 50) < 3 && Math.abs(rp.f - 777.7) < 0.2, `PLL: R ${sp.R.toExponential(3)}, θ ${sp.theta.toFixed(2)}°, f ${rp.f.toFixed(2)} Hz`); }
// 10. edge cases
{ let ok = false; try { L.lockIn(v, dt, { f: 100, tau: 0, order: 1 }); } catch (e) { ok = /greater than 0/.test(e.message); } check(ok, 'zero time constant is a clear error'); }
console.log(fails ? `${fails} of ${n} FAILED` : `all ${n} passed`); process.exit(fails ? 1 : 0);
