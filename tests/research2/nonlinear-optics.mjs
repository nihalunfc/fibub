// Checks for src/lib/sci/nonlinear-optics.ts against scipy (brentq on the same published Sellmeier equations, written
// separately in Python) and well-known angles. Run with `node tests/research2/nonlinear-optics.mjs`.
import * as N from '../../src/lib/sci/nonlinear-optics.ts';
let fails = 0;
const ok = (c, msg) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${msg}`); if (!c) fails++; };
const near = (a, b, tol, msg) => ok(Math.abs(a - b) <= tol, `${msg} (got ${a}, want ${b})`);
const S = (id, mode, pol, plane = 'z', T = 24.5) => ({ crystal: N.crystalById(id), plane, mode, pol, T });
const pm = (id, mode, pol, a, b = 0, plane) => N.phaseMatchAngles(S(id, mode, pol, plane), N.wavelengths(mode, a, b));
// scipy values (ref1.py): indices and angles
near(N.crystalById('bbo').idx('o', 1.064, 25), 1.6545184996315, 1e-9, 'BBO n_o(1064 nm)');
near(N.crystalById('bbo').idx('e', 1.064, 25), 1.5391916094473, 1e-9, 'BBO n_e(1064 nm)');
near(N.crystalById('kdp').idx('o', 1.064, 25), 1.493780099563, 1e-9, 'KDP n_o(1064 nm)');
near(N.crystalById('lbo').idx('z', 1.064, 25), 1.605344050841753, 1e-9, 'LBO n_z(1064 nm)');
near(N.crystalById('lno').idx('e', 1.064, 24.5), 2.1557974335465, 1e-9, 'LiNbO3 n_e(1064 nm, 24.5 C)');
near(pm('bbo', 'shg', ['c', 'c', 'v'], 1.064)[0], 22.781999380386, 1e-6, 'BBO type I SHG 1064 nm angle');
near(pm('bbo', 'shg', ['c', 'v', 'v'], 1.064)[0], 32.835506118552, 1e-6, 'BBO type II SHG 1064 nm angle');
near(pm('kdp', 'shg', ['c', 'c', 'v'], 1.064)[0], 41.207385572302, 1e-6, 'KDP type I SHG 1064 nm angle');
near(pm('kdp', 'shg', ['c', 'v', 'v'], 1.064)[0], 59.129513643776, 1e-6, 'KDP type II SHG 1064 nm angle');
near(pm('bbo', 'shg', ['c', 'c', 'v'], 0.532)[0], 47.633872855353, 1e-6, 'BBO type I SHG 532 nm angle');
near(pm('bbo', 'spdc', ['c', 'c', 'v'], 0.405, 0.81)[0], 28.815857436885, 1e-6, 'BBO SPDC 405 nm degenerate angle');
near(pm('lbo', 'shg', ['c', 'c', 'v'], 1.064, 0, 'xy')[0], 11.609896799629, 1e-6, 'LBO xy-plane SHG 1064 nm phi');
// sum frequency identity: 1064 + 532 -> 355 equals the SHG-like check of dk = 0 at the root
{ const s = S('bbo', 'sfg', ['c', 'v', 'v']), l = N.wavelengths('sfg', 1.064, 0.532), a = N.phaseMatchAngles(s, l); ok(a.length >= 1 && Math.abs(N.dk(s, l, a[0])) < 1e-9, 'SFG 1064 + 532 root has dk = 0'); near(l[2], 0.354666667, 1e-6, 'SFG sum wavelength 354.67 nm'); }
// walk-off against sympy-free textbook: BBO 532 nm e-wave at 22.78 degrees: tan rho = (n^2/2)(1/ne^2 - 1/no^2) sin 2 theta
{ const s = S('bbo', 'shg', ['c', 'c', 'v']), l = N.wavelengths('shg', 1.064, 0), a = pm('bbo', 'shg', ['c', 'c', 'v'], 1.064)[0], w = N.waveTable(s, l, a)[2];
  near(w.walk * 1000, 55.63, 0.05, 'BBO 532 nm walk-off in mrad (3.19 degrees)'); near(w.n, 1.6545184996315, 1e-9, 'e-wave index equals n_o(1064) at phase matching'); }
// acceptance: width where sinc^2 is 1/2: check the solved width satisfies |dk| L / 2 = 1.39156 at both ends
{ const s = S('bbo', 'shg', ['c', 'c', 'v']), l = N.wavelengths('shg', 1.064, 0), a = pm('bbo', 'shg', ['c', 'c', 'v'], 1.064)[0], L = 10000;
  const ac = N.acceptance(s, l, a, L); near(ac.angle.width * 1000, 0.5115, 0.002, 'BBO SHG angle acceptance FWHM, 10 mm (mrad)'); near(ac.lam.width * 1000, 1.9607, 0.01, 'BBO SHG wavelength acceptance FWHM, 10 mm (nm)');
  near(Math.abs(N.dk(s, l, a + (ac.angle.width / 2) / (Math.PI / 180))) * L / 2, N.SINC_HALF, 1e-3, 'half the width gives sinc argument 1.39156 (first order)'); near(N.sinc2(N.SINC_HALF), 0.5, 1e-4, 'sinc^2(1.39156) = 0.5'); }
// QPM: scipy
{ const c = N.crystalById('lno'); near(N.qpmPeriod(c, [1.064, 1.064, 0.532], 25), 6.784008296714, 1e-6, 'LiNbO3 SHG 1064 nm period at 25 C (um)'); near(N.qpmPeriod(c, [1.064, 1.064, 0.532], 100), 6.678687073273, 1e-6, 'period at 100 C');
  const li = 1 / (1 / 1.064 - 1 / 1.55); near(N.qpmPeriod(c, [1.55, li, 1.064], 25), 30.056546636558, 1e-5, 'LiNbO3 OPO 1064 -> 1550 + idler period'); 
  const s = S('lno', 'shg', ['v', 'v', 'v'], 'z', 25), per = 6.784008296714, ac = N.qpmAcceptance(s, [1.064, 1.064, 0.532], per, 1, 10000); ok(ac.temp > 1 && ac.temp < 10, `QPM temperature acceptance in a sensible range (${ac.temp} K for 10 mm)`);
  const tn = N.qpmTuning(s, [1.064, 1.064, 0.532], per, 1, 25, 100, 3); near(tn.y[0], 1.064, 1e-6, 'QPM tuning curve passes through the design wavelength at the design temperature'); ok(tn.y[2] > tn.y[0], 'phase-matched wavelength rises with temperature'); }
// SPDC pairs: the degenerate point is found, and the pair satisfies energy conservation
{ const pr = N.pairsAtAngle(S('bbo', 'spdc', ['c', 'c', 'v']), 0.405, 28.8, 1.6); ok(pr.length >= 1 && Math.abs(1 / pr[0].s + 1 / pr[0].i - 1 / 0.405) < 1e-9, 'SPDC pair at 28.8 degrees conserves energy'); near(pr[0].s, 0.78277, 0.001, 'BBO 405 nm at 28.8 degrees makes signal near 783 nm'); }
{ const s = S('bbo', 'shg', ['c', 'c', 'v']), l = N.wavelengths('shg', 1.064, 0), a = pm('bbo', 'shg', ['c', 'c', 'v'], 1.064)[0], c = N.angleCurve(s, l, a, 10000, 0.002); const mid = c.x.findIndex((x) => Math.abs(x) < 1e-9); near(c.y[mid], 1, 1e-6, 'efficiency curve peaks at 1'); ok(Math.min(...c.y) < 0.2, 'efficiency curve falls away at +-2 mrad for 10 mm'); }
// Edge cases
ok(pm('kdp', 'shg', ['v', 'v', 'c'], 1.064).length === 0, 'KDP e + e -> o has no phase matching (negative crystal): empty list');
ok(N.wavelengths('opa', 0.8, 0.5) === null && N.wavelengths('shg', -1, 0) === null && N.wavelengths('sfg', 1, 0) === null, 'bad wavelengths give null, not NaN');
ok(N.rangeWarnings(S('bbo', 'shg', ['c', 'c', 'v']), [2.5, 2.5, 1.25]).length === 2, 'wavelengths outside the fitted range are reported');
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
