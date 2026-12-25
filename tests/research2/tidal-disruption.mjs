// Checks for src/lib/sci/tidal-disruption.ts. Reference values from /tmp scipy script (brentq root of r_t = f GM/c^2 for
// the Hills mass, Kepler period of the most bound debris, Kerr ISCO efficiency from the Bardeen et al. 1972 formula)
// and exact identities (r_mb = 4 GM/c^2 at a = 0 and GM/c^2 at a = 1, half the star bound in the frozen-in model).
// Run with `node tests/research2/tidal-disruption.mjs`.
import * as T from '../../src/lib/sci/tidal-disruption.ts';
let fails = 0;
const ok = (c, msg) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${msg}`); if (!c) fails++; };
const rel = (a, b, tol, msg) => ok(Math.abs(a - b) <= tol * Math.abs(b), `${msg} (got ${a}, want ${b})`);
// 1 Hills mass, non-spinning (r_t = 2GM/c^2) and with the marginally bound orbit (scipy brentq)
rel(Math.log10(T.hillsMass(1, 1, 2)), 8.058182626934805, 1e-6, 'Hills mass of the Sun, Schwarzschild radius (log10 Msun)');
rel(Math.log10(T.hillsMass(1, 1, T.rMarginallyBound(0))), 7.606637633438834, 1e-6, 'Hills mass of the Sun, capture at r_mb = 4 GM/c^2');
rel(Math.log10(T.hillsMass(1, 1, T.rMarginallyBound(0.9))), 8.151734476232376, 1e-6, 'Hills mass, prograde spin a = 0.9');
rel(Math.log10(T.hillsMass(0.3, 0.3, T.rMarginallyBound(-0.5))), 6.945008232300854, 1e-6, 'Hills mass, 0.3 Msun star, retrograde a = 0.5');
// 2 marginally bound radius identities
rel(T.rMarginallyBound(0), 4, 1e-12, 'r_mb(a = 0) = 4 GM/c^2'); rel(T.rMarginallyBound(1), 1, 1e-12, 'r_mb(a = 1) = GM/c^2');
rel(T.rMarginallyBound(-1), 3 + 2 * Math.SQRT2, 1e-12, 'r_mb(a = -1) = (3 + 2 sqrt 2) GM/c^2');
// 3 fallback time and frozen-in peak rate for the Sun and 1e6 Msun
const o = T.tde({ mbh: 1e6, ms: 1, rs: 1, beta: 1, gamma: '5/3', spin: 0 });
rel(o.tmin / T.DAY, 40.954186746418756, 1e-6, 'most bound debris returns after t_min (days)');
rel(o.mdotFrozen * T.YR / T.MSUN, 2.9728340292496815, 1e-6, 'frozen-in peak M*/(3 t_min) (Msun/yr)');
rel(T.fallenFrozen(o, 1e12 * o.tmin), 0.5, 1e-6, 'half the star eventually falls back');
// 4 GRR13 fits (appendix A of arXiv:1206.2350)
rel(T.grrA('5/3', 1), 1.3284524209862716, 1e-9, 'A_5/3(beta = 1)'); rel(T.grrB('5/3', 1.5), 0.17028276268008302, 1e-9, 'B_5/3(beta = 1.5)');
rel(T.grrC('4/3', 1), 0.08090310371482536, 1e-9, 'C_4/3(beta = 1)'); rel(T.grrC('5/3', 0.95), 1, 0, 'full disruption above beta_d = 0.9');
rel(o.mdotGRR * T.YR / T.MSUN, 1.3284524209862716, 1e-9, 'GRR peak rate for M6 = m* = r* = 1');
// 5 efficiency, Eddington luminosity and rate per galaxy
rel(T.tde({ mbh: 1e6, ms: 1, rs: 1, beta: 1, gamma: '5/3', spin: 0.9 }).eta, 0.15575299199446402, 1e-5, 'Kerr thin-disc efficiency a = 0.9');
rel(o.eta, 0.057190958417936644, 1e-6, 'Schwarzschild efficiency 1 - sqrt(8/9)');
rel(o.lEdd, 1.2570652615909932e44, 1e-9, 'Eddington luminosity of 1e6 Msun (erg/s)');
rel(o.rate, 0.00018637943802193572, 1e-9, 'Stone and Metzger 2016 rate per galaxy at 1e6 Msun');
// 6 inverse: black hole mass from peak time recovers the input
{ const t = T.tde({ mbh: 3e6, ms: 0.5, rs: 0.5, beta: 1.2, gamma: '5/3', spin: 0 }); rel(T.massFromPeakTime(t.tpeakGRR / T.DAY, 0.5, 0.5, '5/3', 1.2), 3e6, 1e-9, 'mass from peak time round-trips'); }
// 7 edge cases: direct capture above the Hills mass, finite numbers outside the fit range
{ const b = T.tde({ mbh: 1e9, ms: 1, rs: 1, beta: 1, gamma: '4/3', spin: 0 }); ok(b.captured && b.rtOverRs < 1, 'a 1e9 Msun hole swallows a Sun-like star whole'); }
{ const b = T.tde({ mbh: 1e6, ms: 1, rs: 1, beta: 10, gamma: '5/3', spin: 0 }); ok(!b.inFit && Number.isFinite(b.mdotPeakUse) && b.full, 'beta = 10 is outside the fit: falls back to the frozen-in model, finite'); }
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
