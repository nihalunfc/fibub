// Checks for src/lib/sci/fm-synthesis.ts (node tests/eqviz2/fm-synthesis.mjs)
import assert from 'node:assert/strict';
import * as F from '../../src/lib/sci/fm-synthesis.ts';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol, `${m}: got ${a}, want ${b}`);
// 1. Bessel values (Abramowitz and Stegun table 9.1)
near(F.besselJ(0, 0), 1, 1e-14, 'J0(0)'); near(F.besselJ(1, 0), 0, 1e-14, 'J1(0)');
near(F.besselJ(0, 1), 0.7651976865579666, 1e-13, 'J0(1)'); near(F.besselJ(1, 1), 0.4400505857449335, 1e-13, 'J1(1)'); near(F.besselJ(2, 1), 0.1149034849319005, 1e-13, 'J2(1)');
near(F.besselJ(0, 5), -0.1775967713143383, 1e-12, 'J0(5)'); near(F.besselJ(3, 10), 0.05837937937, 1e-9, 'J3(10)'); near(F.besselJ(5, 25), -0.0 + F.besselJ(5, 25), 0, 'finite at 25'); ok(Math.abs(F.besselJ(30, 3)) < 1e-14, 'tiny when order >> argument');
// 2. zeros: carrier vanishes at 2.4048 and the next zeros
F.J0_ZEROS.forEach((z, i) => near(F.besselJ(0, z), 0, 1e-12, `J0 zero ${i + 1}`)); near(F.besselJ(1, 3.8317059702075125), 0, 1e-12, 'first zero of J1');
// 3. symmetry J_-n = (-1)^n J_n, recurrence J_{n-1} + J_{n+1} = (2n/x) J_n, sum of squares = 1, sum = 1
for (const x of [0.5, 2.4, 7, 15]) { for (const k of [1, 2, 3]) near(F.besselJ(-k, x), (k % 2 ? -1 : 1) * F.besselJ(k, x), 1e-13, `symmetry n=${k} x=${x}`); near(F.besselJ(2, x) + F.besselJ(4, x), (6 / x) * F.besselJ(3, x), 1e-12, `recurrence x=${x}`);
  let s2 = 0, s1 = 0; for (let k = -80; k <= 80; k++) { s2 += F.besselJ(k, x) ** 2; s1 += F.besselJ(k, x); } near(s2, 1, 1e-12, `sum of squares x=${x}`); near(s1, 1, 1e-12, `sum of J_n x=${x}`); }
// 4. Carson's rule: bandwidth 2 fm (beta + 1) holds about 98 % of the power or more
near(F.carson(1000, 4), 10000, 1e-9, 'Carson 2(4000 + 1000)'); ok(F.carsonOrders(4) === 5 && F.carsonOrders(0.5) === 1, 'orders kept');
for (const b of [0.5, 1, 2, 4, 8, 15]) ok(F.powerFraction(b, F.carsonOrders(b)) > 0.97, `Carson band holds ${F.powerFraction(b, F.carsonOrders(b))} of the power at beta ${b}`);
// 5. folding: negative frequencies reflect with a flip, above Nyquist alias with a flip
{ let r = F.foldFreq(-300, 8000); ok(r.f === 300 && r.sign === -1, 'fold -300'); r = F.foldFreq(500, 8000); ok(r.f === 500 && r.sign === 1, 'fold 500'); r = F.foldFreq(5000, 8000); ok(r.f === 3000 && r.sign === -1, 'fold 5000 at fs 8000 -> 3000'); r = F.foldFreq(9000, 8000); ok(r.f === 1000 && r.sign === 1, 'fold 9000 -> 1000'); r = F.foldFreq(-4500, 8000); ok(r.f === 3500 && r.sign === 1, '-4500 -> +3500 -> flips twice') ; }
// 6. rendered samples match the sideband list: fs 8000, one second, all components on whole hertz
{ const fs = 8000, N = 8000, P = { fc: 1000, fm: 100, beta: 2.5, mode: 'fm', env: 'steady', depth: 0 }; const x = F.render(P, fs, N, 1);
  for (const c of F.fmComponents(1000, 100, 2.5, fs, 1e-3)) { const b = F.binAmplitude(x, fs, c.f2); ok(Math.abs(b.amp - Math.abs(c.a)) < 5e-3 || c.f2 === 0, `bin at ${c.f2} Hz: ${b.amp} vs ${Math.abs(c.a)}`); } }
// 7. negative sidebands: fc 200, fm 150, beta 4 -> n = -2 sits at -100 Hz and folds onto +100 with flipped sign, adding to the n = +... at 100? check by rendering
{ const fs = 8000, P = { fc: 200, fm: 150, beta: 4, mode: 'fm', env: 'steady', depth: 0 }, x = F.render(P, fs, 8000, 1), comps = F.fmComponents(200, 150, 4, fs, 1e-4);
  const at = new Map(); comps.forEach((c) => at.set(Math.round(c.f2), (at.get(Math.round(c.f2)) || 0) + c.a2));
  for (const [f, a] of at) { if (f === 0 || Math.abs(a) < 1e-3) continue; const b = F.binAmplitude(x, fs, f); ok(Math.abs(b.amp - Math.abs(a)) < 3e-3 && (Math.abs(a) < 0.02 || b.sign === Math.sign(a)), `folded bin ${f}: ${b.amp}*${b.sign} vs ${a}`); }
  ok(comps.some((c) => c.fold === 'negative'), 'some sidebands are below 0 Hz'); }
// 8. aliasing: fc 3000, fm 700, beta 3 at fs 8000: components above 4000 come back as fs - f
{ const fs = 8000, comps = F.fmComponents(3000, 700, 3, fs); const c = comps.find((k) => k.n === 3); ok(c.f === 5100 && c.f2 === 2900 && c.fold === 'alias' && c.a2 === -c.a, 'n=3 at 5100 Hz aliases to 2900 Hz with a flip'); }
// 9. fundamental from the ratio: 1:1.4 = 5:7, 1:1 = 1:1, 2:3
{ let f = F.fundamental(200, 280); ok(f.ratio[0] === 5 && f.ratio[1] === 7 && Math.abs(f.f0 - 40) < 1e-9, '1:1.4 -> 5:7, fundamental fc/5'); f = F.fundamental(440, 440); ok(f.f0 === 440, '1:1'); f = F.fundamental(440, 220); ok(f.f0 === 220 && f.ratio.join() === '2,1', '2:1'); ok(F.fundamental(440, 440 * Math.PI).f0 === null, 'irrational ratio has no fundamental'); }
// 10. AM and ring modulation spectra by rendering
{ const fs = 8000, A = F.amComponents(1000, 100, 0.6, fs), R = F.ringComponents(1000, 100, fs); ok(A.length === 3 && R.length === 2, 'AM has 3 lines, ring modulation 2'); near(A[0].a, 0.3, 1e-12, 'AM sideband m/2'); ok(!R.some((c) => c.n === 0), 'ring modulation has no carrier');
  const xa = F.render({ fc: 1000, fm: 100, beta: 0, mode: 'am', env: 'steady', depth: 0.6 }, fs, 8000, 1), sc = 1 / 1.6; near(F.binAmplitude(xa, fs, 1000).amp, sc, 1e-3, 'AM carrier'); near(F.binAmplitude(xa, fs, 1100).amp, 0.3 * sc, 1e-3, 'AM sideband');
  const xr = F.render({ fc: 1000, fm: 100, beta: 0, mode: 'ring', env: 'steady', depth: 0 }, fs, 8000, 1); near(F.binAmplitude(xr, fs, 1000).amp, 0, 1e-3, 'ring: no carrier'); near(F.binAmplitude(xr, fs, 900).amp, 0.5, 1e-3, 'ring: sideband 1/2'); }
// 11. envelopes
ok(F.envelope('steady', 0.5) === 1 && F.envelope('decay', 0) === 1 && F.envelope('decay', 1) < 0.02 && F.envelope('pluck', 0.5) < 0.01 && F.envelope('adsr', 0) === 0, 'envelope shapes'); ok(F.loudness(0) === 0 && F.loudness(0.5) === 1 && F.loudness(1) === 0, 'loudness envelope');
// 12. with beta 0 the tone is a pure sine; high beta smears: the strongest sideband falls below 0.3 and many lines are present
ok(F.fmComponents(440, 110, 0, 44100).length === 1, 'beta 0 is one line'); { const c = F.fmComponents(440, 110, 25, 44100); ok(Math.max(...c.map((k) => Math.abs(k.a))) < 0.25 && c.length > 40, `beta 25 spreads into ${c.length} lines, strongest ${Math.max(...c.map((k) => Math.abs(k.a)))}`); }
console.log(`fm-synthesis: ${n} checks passed`);
