// Checks for src/lib/sci/asteroseismology.ts: scaling relations and error propagation against numpy (asteroseismology.ref.json),
// the power density against numpy's FFT periodogram (white-noise level, Parseval) and the exact peak height of a sinusoid,
// the background median, and recovery of numax, Delta_nu and the period spacing from simulated data with known answers.
// Run with `node tests/research2/asteroseismology.mjs`.
import { readFileSync } from 'node:fs';
import * as S from '../../src/lib/sci/asteroseismology.ts';
const REF = JSON.parse(readFileSync(new URL('./asteroseismology.ref.json', import.meta.url), 'utf8'));
let fails = 0;
const ok = (c, msg) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${msg}`); if (!c) fails++; };
const rel = (a, b, tol, msg) => ok(Math.abs(a - b) <= tol * Math.abs(b), `${msg} (got ${a}, want ${b})`);
// 1 scaling relations
for (const [nm, dn, T, w] of REF.sc) { const s = S.scaling({ numax: nm, dnu: dn, teff: T }); rel(s.R, w.R, 1e-12, `radius for numax ${nm}, dnu ${dn}`); rel(s.M, w.M, 1e-12, `mass for numax ${nm}, dnu ${dn}`); rel(s.logg, w.logg, 1e-12, `log g for numax ${nm}`); rel(s.L, w.L, 1e-12, `luminosity for numax ${nm}`); rel(s.rho, w.rho, 1e-12, `mean density for dnu ${dn}`); }
rel(S.scaling({ numax: 3090, dnu: 135.1, teff: 5772 }).M, 1, 1e-12, 'the Sun gives exactly 1 solar mass');
for (const [M, R, T, nm, dn] of REF.exp) { const e = S.expected(M, R, T); rel(e.numax, nm, 1e-12, `expected numax for M = ${M}, R = ${R}`); rel(e.dnu, dn, 1e-12, `expected dnu for M = ${M}, R = ${R}`); }
{ const s = S.scaling({ numax: 100, dnu: 9.2, teff: 4700, eNumax: 2, eDnu: 0.1, eTeff: 80 }); rel(s.eR, REF.err[0], 1e-9, 'radius uncertainty (linear propagation)'); rel(s.eM, REF.err[1], 1e-9, 'mass uncertainty (linear propagation)'); }
{ const e = S.expected(1.158, 6.297, 4700), s = S.scaling({ numax: e.numax, dnu: e.dnu, teff: 4700 }); rel(s.M, 1.158, 1e-9, 'round trip: mass'); rel(s.R, 6.297, 1e-9, 'round trip: radius'); }
// 2 power density against numpy
{ const N = REF.psd.N, dt = 1800, t = Array.from({ length: N }, (_, i) => i * dt / 86400), y = REF.psd.y;
  const sp = await S.powerSpectrum({ t, y }, 40, 60, 3);
  let pk = 0; sp.psd.forEach((v, i) => { if (v > sp.psd[pk]) pk = i; });
  rel(sp.f[pk], 50, 5e-3, 'peak sits at the injected 50 uHz');
  rel(sp.psd[pk], (9 / 2) * N * dt * 1e-6, 0.08, 'sinusoid peak height = (A^2/2) T');
  const sp2 = await S.powerSpectrum({ t, y }, 100, 400, 1);
  const white = sp2.psd.reduce((a, b) => a + b, 0) / sp2.psd.length; rel(white, REF.psd.Pmean, 0.05, 'white-noise level matches the FFT periodogram (2 sigma^2 dt)');
  const bg = S.background(sp2), sn = S.snr(sp2, bg), m = sn.reduce((a, b) => a + b, 0) / sn.length; rel(m, 1, 0.12, 'spectrum divided by its background has mean 1 for pure noise'); }
// 3 recovery from a simulated giant with known numax, dnu, period spacing
{ const sim = S.simulate({ numax: 100, dnu: 9.2, eps: 1, dPi1: 80, days: 120, cadenceMin: 30, noise: 150, amp: 20, seed: 7 });
  const sp = await S.powerSpectrum(sim.lc, 5, 300, 3), bg = S.background(sp), sn = S.snr(sp, bg), nm = S.findNumax(sp, sn);
  rel(nm.numax, 100, 0.05, 'numax recovered to 5 %'); const dn = S.findDnu(sp, sn, nm.numax); rel(dn.dnu, 9.2, 0.03, 'large separation recovered to 3 %');
  const pk = S.pickPeaks(sp, sn, 94.5, 99.5, 8); ok(pk.length >= 5, `picked ${pk.length} strong peaks in one order`);
  const ps = S.periodSpacing(pk.map((p) => p.f).filter((f) => Math.abs(f - 100.09) > 0.2)); rel(ps.dPi, 80, 0.02, 'period spacing recovered to 2 %'); ok(ps.coherence > 0.8, 'the periods line up (coherence above 0.8)');
  const e = S.echelle(sp, sn, dn.dnu, 70, 130); ok(e.ny >= 6 && e.z.every(Number.isFinite), 'echelle diagram has rows and finite values'); }
// 4 exact period spacing and edge cases
{ const f = Array.from({ length: 12 }, (_, k) => 1e6 / (11000 + 79.3 * k + 0.4 * Math.sin(k * 2.7))); rel(S.periodSpacing(f).dPi, 79.3, 0.01, 'period spacing of near-regular periods'); }
ok(S.classify(70).includes('hydrogen-shell') && S.classify(280).includes('helium-core'), 'red giant branch and clump classes');
{ let msg = ''; try { S.periodSpacing([100, 101, 102]); } catch (e) { msg = e.message; } ok(msg.includes('at least 4'), 'too few modes gives a clear message'); }
{ let msg = ''; try { await S.powerSpectrum({ t: [0, 1, 2], y: [1, 2, 3] }, 1, 10); } catch (e) { msg = e.message; } ok(msg.includes('at least 20'), 'too few points gives a clear message'); }
{ let msg = ''; try { await S.powerSpectrum({ t: Array.from({ length: 50 }, (_, i) => i / 48), y: Array(50).fill(3) }, 1, 100); } catch (e) { msg = e.message; } ok(msg.includes('same'), 'constant data gives a clear message'); }
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
