// Checks for src/lib/sci/pulsar-timing.ts. The fits of barycentric TOAs (DM, ELL1 and BT binaries) are compared with an
// independent Python/numpy timing model fitted by Gauss-Newton; topocentric Roemer differences are compared with a numpy
// ECEF/GMST/precession calculation; time scales and delay formulas against exact identities; simulate-then-fit pulls.
// Run: node tests/research2/pulsar-timing.mjs
import { readFileSync } from 'node:fs';
import * as P from '../../src/lib/sci/pulsar-timing.ts';
const ref = JSON.parse(readFileSync(new URL('./pulsar-timing.ref.json', import.meta.url), 'utf8'));
let fails = 0;
const ok = (c, m) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${m}`); if (!c) fails++; };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol, `${m} (got ${a}, want ${b})`);
// 1 fits of barycentric TOAs against the Python model (spin, DM, binary) at the same noisy TOAs
for (const key of ['ell1', 'bt']) {
  const d = ref.data[key], pf = P.parsePar(d.par), { toas, errors } = P.parseTim(d.tim, '@'); ok(errors.length === 0 && pf.errors.length === 0, `${key}: par and tim parse cleanly`);
  const pr = P.prepare(toas, d.refDay), free = ref[key].free;
  const f = P.fit(pf.par, free, d.refDay, pr, { scaleErrors: false });
  ok(f.ok && f.converged, `${key}: fit converges (${f.iterations} iterations)`);
  near(f.chi2, ref[key].chi2, 0.02, `${key}: chi-squared equals the Python fit`);
  ref[key].names.forEach((nm, i) => {
    const j = f.keys.indexOf(nm); const s = ref[key].sigma_formal[i];
    ok(Math.abs(f.value[j] - ref[key].value[i]) < 0.1 * s, `${key}: ${nm} equals the Python value to 0.1 sigma (diff ${((f.value[j] - ref[key].value[i]) / s).toFixed(3)} sigma)`);
    ok(Math.abs(f.sigmaFormal[j] / s - 1) < 0.01, `${key}: ${nm} formal error within 1 % of Python (${(f.sigmaFormal[j] / s).toFixed(4)})`);
  });
}
// 2 observatory Roemer differences against numpy (ECEF, GMST, precession)
{ const par = P.parsePar('PSRJ x\nRAJ 10:00:00\nDECJ +20:00:00\nF0 100\nPEPOCH 58500\n').par, sites = ['gbt', 'parkes', 'effelsberg', 'meerkat'];
  ref.site.forEach((c, i) => { const day = Math.floor(c.mjd), frac = c.mjd - day, pr = P.prepare([{ day, frac, err: 1, freq: 1400, site: 'geo', line: 1 }, { day, frac, err: 1, freq: 1400, site: sites[i], line: 1 }], 58500), d = pr.map((q) => P.delays(par, 58500, q).roemer);
    near(d[1] - d[0], c.roemer, 8e-6, `site delay at ${sites[i]} equals numpy (${((d[1] - d[0]) * 1e3).toFixed(4)} ms)`); }); }
// 3 annual Roemer delay amplitude: ecliptic pulsar ~ 499 s, ecliptic-pole pulsar ~ 0 (only the Sun-barycentre wobble)
{ const mk = (ra, dec) => P.parsePar(`PSRJ x\nRAJ ${ra}\nDECJ ${dec}\nF0 100\nPEPOCH 58500\n`).par;
  const toas = Array.from({ length: 74 }, (_, i) => ({ day: 58000 + 5 * i, frac: 0, err: 1, freq: 1400, site: 'geo', line: 1 })), pr = P.prepare(toas, 58500);
  const amp = (par) => Math.max(...pr.map((q) => Math.abs(P.delays(par, 58500, q).roemer)));
  const a1 = amp(mk('12:00:00', '-00:00:00')); ok(a1 > 485 && a1 < 515, `pulsar in the ecliptic: peak Roemer delay ${a1.toFixed(1)} s (about 499 s)`);
  const eps = 23.4392911 * Math.PI / 180, dec = Math.asin(Math.cos(eps)) * 180 / Math.PI, a2 = amp(mk('18:00:00', `+${dec.toFixed(6)}`)); ok(a2 < 6, `pulsar at the ecliptic pole: Roemer delay only ${a2.toFixed(2)} s (the Sun's wobble about the barycentre)`); }
// 4 time scales and formulas
ok(P.taiMinusUtc(51544) === 32 && P.taiMinusUtc(57754) === 37 && P.taiMinusUtc(41317) === 10 && P.taiMinusUtc(59000) === 37, 'TAI minus UTC from the leap-second table');
{ const g = (d) => 0.001657 * Math.sin((357.53 + 0.9856003 * d) * Math.PI / 180) + 0.000014 * Math.sin(2 * (357.53 + 0.9856003 * d) * Math.PI / 180); let w = 0; for (let m = 58000; m < 58365; m += 3) w = Math.max(w, Math.abs(P.tdbMinusTt(m) - g(m - 51544.5))); ok(w < 4e-5, `TDB minus TT agrees with the two-term formula to ${(w * 1e6).toFixed(0)} microseconds over a year`); }
{ const par = { ...P.defaultPar(), raj: 0, decj: 0, pepoch: 58500, dm: 10 }, q = { site: '@', s: 0, r: null, rs: null, freq: 1400, err: 1 }; near(P.delays(par, 58500, q).dm, 4149.377593 * 10 / 1400 ** 2, 1e-9, 'dispersion delay K DM / f^2 = 21.17 ms at 1400 MHz, DM 10'); }
{ const par = { ...P.defaultPar(), raj: 0, decj: 0, pepoch: 58500, binary: 'ELL1', pb: 2, a1: 5, tasc: 58500, eps1: 0, eps2: 0 }; near(P.binaryDelay(par, 58500, 0.5 * 2 * 86400 / 2), 5, 1e-12, 'circular orbit: delay reaches +A1 a quarter-period after the ascending node'); near(P.binaryDelay(par, 58500, 2 * 86400), 0, 1e-9, 'circular orbit: delay is 0 after a whole period');
  const bt = { ...par, binary: 'BT', t0: 58500, ecc: 0.5, om: 90 }; near(P.binaryDelay(bt, 58500, 0), 5 * (Math.cos(0) - 0.5), 1e-12, 'BT, e = 0.5, omega = 90 degrees: delay at periastron is A1 (1 - e)'); }
{ const T = P.T_SUN; const par = { ...P.defaultPar(), raj: 0, decj: 0, pepoch: 58500, binary: 'ELL1', pb: 2, a1: 0, tasc: 58500, m2: 1, sini: 0.9 }; near(P.binaryDelay(par, 58500, 0.5 * 86400), -2 * T * Math.log(1 - 0.9), 1e-12, 'binary Shapiro delay -2 T M2 ln(1 - sin i sin phi)'); }
near(P.massFunction(5.741046, 3.3667), 4 * Math.PI ** 2 * 3.3667 ** 3 / (P.T_SUN * (5.741046 * 86400) ** 2), 1e-12, 'mass function from PB and A1');
// 5 simulate then fit: pulls are normal-sized and chi-squared per degree of freedom is near 1
{ const txt = `PSRJ J1111+1111\nRAJ 11:11:11.1 1\nDECJ +11:11:11.1 1\nPMRA 8 1\nPMDEC -5 1\nPX 1.5 1\nF0 250.5 1\nF1 -2.5e-16 1\nPEPOCH 58500\nPOSEPOCH 58500\nDM 30 1\n`, pf = P.parsePar(txt), keys = [...pf.fit]; let worst = 0, chi = 0, cnt = 0;
  for (const seed of [1, 2, 3, 4]) { const toas = P.simulate(pf.par, { start: 56500, days: 4000, n: 260, err: 0.5, freqs: [1400, 820], site: 'gbt', seed }), pr = P.prepare(toas, 58500);
    const bad = { ...pf.par, f0: pf.par.f0 + 3e-10, raj: pf.par.raj + 4e-8, decj: pf.par.decj - 4e-8, pmra: 0, pmdec: 0, px: 0, dm: 29.9 }, f = P.fit(bad, keys, 58500, pr, { scaleErrors: false });
    if (!f.ok) { ok(false, `seed ${seed}: ${f.why}`); continue; } chi += f.chi2 / f.dof; cnt++;
    f.keys.forEach((k, i) => { if (k === 'PHOFF') return; const t = { F0: pf.par.f0, F1: pf.par.f1, RAJ: pf.par.raj, DECJ: pf.par.decj, PMRA: 8, PMDEC: -5, PX: 1.5, DM: 30 }[k]; worst = Math.max(worst, Math.abs((f.value[i] - t) / f.sigmaFormal[i])); }); }
  ok(worst < 4.5, `recovers ${keys.join(', ')} within errors for 4 noise seeds (worst pull ${worst.toFixed(2)} sigma)`); ok(chi / cnt > 0.85 && chi / cnt < 1.15, `mean chi-squared per degree of freedom ${(chi / cnt).toFixed(3)} is near 1`); }
// 6 a wrong sky position leaves a yearly sine in the residuals of about r * delta
{ const pf = P.parsePar('PSRJ x\nRAJ 12:00:00\nDECJ +00:00:00\nF0 200\nF1 -1e-16\nPEPOCH 58500\n'), toas = P.simulate(pf.par, { start: 58000, days: 800, n: 200, err: 1, freqs: [1400], site: 'geo', seed: 9, noise: false }), pr = P.prepare(toas, 58500);
  near(Math.max(...P.residuals(pf.par, 58500, pr).res.map(Math.abs)), 0, 3e-9, 'noise-free simulated TOAs have residuals under 3 ns (the double-precision floor of the time stamps)');
  const bad = { ...pf.par, raj: pf.par.raj + 1e-6 }, r = P.residuals(bad, 58500, pr).res, a = Math.max(...r.map(Math.abs)); ok(a > 1.5e-4 && a < 6e-4, `0.2 arcsec position error gives ${(a * 1e6).toFixed(0)} microsecond residuals (r delta is about 500 microseconds)`); }
// 7 edge cases
ok(!P.fit(P.parsePar('PSRJ x\nRAJ 1:00:00\nDECJ 1:00:00\nF0 5\nPEPOCH 58000\n').par, ['F0', 'F1'], 58000, P.prepare([{ day: 58000, frac: 0.1, err: 1, freq: 1400, site: '@', line: 1 }, { day: 58001, frac: 0.1, err: 1, freq: 1400, site: '@', line: 2 }], 58000)).ok, 'too few TOAs: friendly refusal');
{ const f = P.fit(ref.data.ell1 && P.parsePar(ref.data.ell1.par).par, ['F0', 'F1', 'RAJ', 'DECJ', 'PMRA', 'PMDEC', 'PX'], 58500, P.prepare(P.parseTim(ref.data.ell1.tim, '@').toas.slice(0, 20), 58500)); ok(!f.ok && /degenerate|diverged|Need/.test(f.why), `unfittable choice on barycentric TOAs refused: "${(f.why ?? '').slice(0, 50)}..."`); }
ok(P.parsePar('PSRJ x\nRAJ bad\nDECJ 1:00:00\nF0 5\nPEPOCH 58000\n').errors.length > 0 && P.parseTim('hello world\n58000.5 1 1400 gbt\n', 'gbt').errors.length === 1, 'bad par and tim lines produce messages, good lines still read');
{ const pf = P.parsePar(ref.data.bt.par), t = P.formatPar(pf.par, new Set(['F0', 'PB']), { F0: 1e-12 }), pf2 = P.parsePar(t); ok(Math.abs(pf2.par.f0 - pf.par.f0) < 1e-12 && pf2.par.binary === 'BT' && pf2.fit.has('PB') && Math.abs(pf2.par.om - 112.5) < 1e-9, 'par file round trip keeps the values, fit flags and binary model'); }
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
