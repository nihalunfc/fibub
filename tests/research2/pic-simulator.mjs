// Checks for src/lib/sci/pic-simulator.ts: Faddeeva function, FFT and kinetic dispersion roots against scipy (wofz, fsolve, numpy fft),
// cold two-stream theory (numpy roots), and the PIC run itself against linear theory. Run: node tests/research2/pic-simulator.mjs
import { readFileSync } from 'node:fs';
import * as P from '../../src/lib/sci/pic-simulator.ts';
const ref = JSON.parse(readFileSync(new URL('./pic-simulator.ref.json', import.meta.url), 'utf8'));
let fails = 0;
const ok = (c, m) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${m}`); if (!c) fails++; };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol, `${m} (got ${a}, want ${b})`);
// 1 Faddeeva function against scipy.special.wofz (all four quadrants)
{ let worst = 0; for (const [x, y, wr, wi] of ref.w) { const [a, b] = P.faddeeva(x, y); worst = Math.max(worst, Math.hypot(a - wr, b - wi)); } ok(worst < 1e-11, `Faddeeva w(z) equals scipy wofz at 8 points in all quadrants (worst error ${worst.toExponential(1)})`); }
// 2 FFT
{ const re = Float64Array.from(ref.fftin.map((v) => v[0])), im = Float64Array.from(ref.fftin.map((v) => v[1])); P.fft(re, im); let w = 0; ref.fft.forEach((v, i) => { w = Math.max(w, Math.hypot(re[i] - v[0], im[i] - v[1])); }); ok(w < 1e-10, `FFT equals numpy (worst ${w.toExponential(1)})`); P.fft(re, im, true); ok(Math.abs(re[5] - ref.fftin[5][0]) < 1e-12, 'inverse FFT returns the input'); }
// 3 kinetic theory roots
const el = (n, vth, v0 = 0) => ({ q: -1, m: 1, n, vth, v0, N: 1000 });
{ const r = P.theoryRoots([el(1, 1)], 0.5)[0]; near(r.wr, ref.landau05[0], 1e-8, 'Landau, k lambda_D = 0.5: frequency equals scipy root'); near(r.gamma, ref.landau05[1], 1e-8, '... and damping rate -0.1534'); }
{ const r = P.theoryRoots([el(1, 1)], 0.3)[0]; near(r.wr, ref.landau03[0], 1e-8, 'Landau, k lambda_D = 0.3: frequency'); near(r.gamma, ref.landau03[1], 1e-8, '... and damping'); }
{ const r = P.theoryRoots([el(0.9, 1), el(0.1, 0.1, 5)], 0.2)[0]; near(r.gamma, ref.beam[1], 1e-7, 'beam-plasma (10 % beam at v = 5): growth rate equals scipy root'); near(r.wr, ref.beam[0], 1e-7, '... and frequency'); }
{ const sp = [el(1, 1), { q: 1, m: 100, n: 1, vth: Math.sqrt(0.1 / 100), v0: 0, N: 1000 }]; const r = P.theoryRoots(sp, 0.5)[0]; near(r.wr, ref.ia[0], 1e-6, 'ion acoustic wave (m_i/m_e = 100, T_i/T_e = 0.1): frequency equals scipy root'); near(r.gamma, ref.ia[1], 1e-6, '... and Landau damping'); }
near(P.coldTwoStream(0.6, 1), ref.cold2, 1e-12, 'cold two-stream growth rate equals the numpy roots of the quartic');
near(P.theoryRoots([el(0.5, 0, 1), el(0.5, 0, -1)], 0.6)[0].gamma, ref.cold2, 1e-9, 'dielectric solver with cold beams equals the quartic (0.3534)');
near(P.coldTwoStream(0.6124, 1), 1 / (2 * Math.SQRT2), 1e-3, 'maximum cold two-stream growth is omega_p / (2 sqrt 2)');
near(P.bohmGross(1, 0.5, 1), Math.sqrt(1.75), 1e-12, 'Bohm-Gross frequency');
// 4 PIC against theory
const base = { L: 4 * Math.PI, Ng: 64, dt: 0.1, solver: 'spectral', mode: 1 };
const dr = (s) => s.energyDrift();
{ const s = new P.Pic({ ...base, dt: 0.05, species: [{ ...el(1, 0), N: 20000, kick: true }], eps: 0.05 }); s.steps(600); const f = P.fitRate(s.hist.t, s.hist.ekr[0], s.hist.eki[0]);
  near(f.omega, 1, 0.01, 'cold plasma oscillation: the field oscillates at omega_p (period 2 pi)'); ok(Math.abs(f.gamma) < 2e-3, `... without damping (rate ${f.gamma.toExponential(1)})`); ok(dr(s) < 1e-3, `... total energy constant to 0.1 % (${(dr(s) * 100).toFixed(3)} %)`); }
{ const s = new P.Pic({ ...base, species: [{ ...el(1, 1), N: 100000, kick: true }], eps: 0.05 }); s.steps(400); const f = P.fitRate(s.hist.t, s.hist.ekr[0], s.hist.eki[0]), th = P.theoryRoots([el(1, 1)], 0.5)[0];
  near(f.gamma, th.gamma, 0.15 * Math.abs(th.gamma), `Landau damping in the PIC run (${f.gamma.toFixed(4)}) within 15 % of kinetic theory (${th.gamma.toFixed(4)})`); near(f.omega, th.wr, 0.03 * th.wr, `... and frequency (${f.omega.toFixed(3)} vs ${th.wr.toFixed(4)}) within 3 %`);
  ok(dr(s) < 3e-3, `energy conserved to 0.3 % (${(dr(s) * 100).toFixed(3)} %)`); ok(Math.max(...s.hist.mom.map(Math.abs)) < 5e-3, 'momentum stays near zero (< 5e-3 in units of n m v_th L)'); }
{ const b = (v) => ({ q: -1, m: 1, n: 0.5, vth: 0, v0: v, N: 20000, kick: true }); const s = new P.Pic({ ...base, L: (2 * Math.PI) / 0.6, species: [b(1), b(-1)], eps: 1e-5 }); s.steps(400); const f = P.fitRate(s.hist.t, s.hist.ekr[0], s.hist.eki[0]);
  near(f.gamma, ref.cold2, 0.06 * ref.cold2, `two-stream growth rate in the PIC run (${f.gamma.toFixed(4)}) within 6 % of cold theory (${ref.cold2.toFixed(4)})`); ok(Math.max(...s.hist.mom.map(Math.abs)) < 1e-9, 'two-stream: total momentum conserved to 1e-9 for symmetric beams'); ok(dr(s) < 0.06, `two-stream: energy within 6 % through saturation (${(dr(s) * 100).toFixed(2)} %)`); }
{ const a = new P.Pic({ ...base, species: [{ ...el(1, 1), N: 2000, kick: true }], eps: 0.05 }), b = new P.Pic({ ...base, species: [{ ...el(1, 1), N: 2000, kick: true }], eps: 0.05 }); a.steps(40); b.steps(40); ok(a.hist.we[39] === b.hist.we[39], 'the same settings give the same result (deterministic)'); }
// 5 omega-k spectrum peaks at the Bohm-Gross / kinetic frequency
{ const s = new P.Pic({ ...base, species: [{ ...el(1, 1), N: 50000, kick: true }], eps: 0.1, modes: 6 }); s.steps(1000); const o = P.omegaK(s.hist.t, s.hist.ekr, s.hist.eki, 4); let best = 0; for (let f = 0; f < o.nf; f++) if (o.P[0][f] > o.P[0][best]) best = f; near(best * o.df, 1.4157, 0.1, 'omega-k spectrum of mode 1 peaks near the kinetic frequency 1.416'); }
// 6 edge cases
{ let m = ''; try { new P.Pic({ ...base, Ng: 60, species: [el(1, 1)], eps: 0 }); } catch (e) { m = e.message; } ok(m.includes('power of 2'), 'grid not a power of 2 gives a message'); m = ''; try { new P.Pic({ ...base, species: [{ ...el(1, 1), N: 5 }], eps: 0 }); } catch (e) { m = e.message; } ok(m.includes('particles'), 'too few particles gives a message'); ok(P.warnings({ ...base, L: 100, Ng: 8, species: [el(1, 1)] }).length > 0, 'a coarse grid triggers a warning'); }
console.log(fails ? `${fails} FAILED` : 'ALL PASSED'); process.exit(fails ? 1 : 0);
