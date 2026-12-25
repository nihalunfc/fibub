// Checks for src/lib/sci/reionization.ts against an independent scipy implementation (tests/research2/reionization.ref.json: quad for tau, solve_ivp for the
// Madau-Haardt-Rees equation) and exact identities (Stromgren radius, static limit, 21-cm sign rules). Run: node tests/research2/reionization.mjs
import * as R from '../../src/lib/sci/reionization.ts';
import { readFileSync } from 'node:fs';
const ref = JSON.parse(readFileSync(new URL('./reionization.ref.json', import.meta.url), 'utf8'));
let fails = 0;
const ok = (c, m) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${m}`); if (!c) fails++; };
const rel = (a, b, tol, m) => ok(Math.abs(a - b) <= tol * Math.abs(b), `${m} (got ${a}, want ${b}, rel tol ${tol})`);
const c = R.PLANCK18;
rel(R.nH0(c), ref.nH0, 1e-9, 'comoving hydrogen density today'); rel(R.fHe(c), ref.fHe, 1e-12, 'helium-to-hydrogen ratio');
for (const t of ref.tau) rel(R.tauOf(c, (z) => R.xeHistory(c, { kind: t.dzl ? 'asym' : 'tanh', zre: t.zre, dz: t.dz, dzLate: t.dzl ?? undefined }, z), 60), t.tau, 2e-5, `tau for z_re=${t.zre}, dz=${t.dz}${t.dzl ? ', late width ' + t.dzl : ''}`);
for (const [T, v] of Object.entries(ref.alphaB)) rel(R.alphaB(+T), v, 1e-12, `case B recombination at ${T} K`);
{ const m = R.mhr(c, { C: 3, fesc: 0.2, Nion: 4000, T: 2e4, sfrdScale: 1, zstart: 30 }); const at = (z) => m.Q[Math.round((30 - z) / 0.05)];
  for (const [z, q] of Object.entries(ref.mhr.Q_at)) rel(at(+z), q, 2e-3, `ionised fraction Q at z=${z} (Madau-Haardt-Rees)`);
  ok(Math.abs(m.zHalf - ref.mhr.zhalf) < 0.01, `half-ionised redshift ${m.zHalf?.toFixed(3)} vs ${ref.mhr.zhalf.toFixed(3)}`);
  const m2 = R.mhr(c, { C: 3, fesc: 0.4, Nion: 4000, T: 2e4, sfrdScale: 1, zstart: 30 }); ok(m2.zHalf > m.zHalf, 'more escaping photons finish reionization earlier'); }
{ const s = R.stromgren(c, { ndot: 1e57, z: 7, C: 1, T: 2e4, tYr: 1e7 }); rel(s.Rkpc, ref.stromgren.R_kpc, 1e-9, 'Stromgren radius (kpc)'); rel(s.trecYr, ref.stromgren.trec_yr, 1e-9, 'recombination time (yr)'); rel(s.RtKpc, ref.stromgren.Rt_kpc, 1e-9, 'I-front radius after 10 Myr');
  const a = R.stromgren(c, { ndot: 2e57, z: 7, C: 1, T: 2e4 }).Rkpc / s.Rkpc; rel(a, Math.cbrt(2), 1e-9, 'doubling the photon rate multiplies R by 2^(1/3)'); }
for (const [T, [hh, eh]] of Object.entries(ref.kappa)) { rel(R.kappaHH(+T), hh, 1e-12, `kappa_HH at ${T} K`); rel(R.kappaeH(+T), eh, 1e-12, `kappa_eH at ${T} K`); }
{ const q = { zAlpha: 20, dzAlpha: 2, xAlphaMax: 500, zHeat: 0, dzHeat: 1, heatK: 0, zDecouple: 150 }, d = ref.dTb, s = R.spin21(c, q, d.z, 1e-30);
  rel(s.Tk, d.Tk, 1e-9, 'adiabatic gas temperature'); rel(s.xc, d.xc, 1e-6, 'collisional coupling x_c');
  const xa = 500 / 2 * (1 + Math.tanh((20 - 17) / 2)); const Ts = (1 + s.xc + xa) / (1 / s.Tg + (s.xc + xa) / s.Tk); rel(s.Ts, Ts, 1e-9, 'spin temperature formula');
  rel(R.dTb(c, s.Ts, s.Tg, 1, d.z), 27 * (1 - s.Tg / s.Ts) * Math.sqrt(((1 + d.z) / 10) * (0.15 / (c.Om * c.h * c.h))) * (c.Obh2 / 0.023), 1e-12, 'brightness temperature prefactor 27 mK'); }
ok(Math.abs(R.dTb(c, 100, 100, 1, 10)) < 1e-12, 'no signal when T_S equals the CMB temperature');
ok(Math.abs(R.xeHistory(c, { kind: 'tanh', zre: 8, dz: 0.5, heliumZ: 0 }, 8) - (1 + R.fHe(c)) / 2) < 1e-12, 'x_e is half its maximum at the midpoint redshift');
{ const z = R.zreForTau(c, 0.0544); ok(Math.abs(z - 7.69) < 0.05, `Planck 2018 tau = 0.0544 gives z_re = ${z.toFixed(2)} (paper: 7.67)`); ok(R.zreForTau(c, 0.9) === null, 'an impossible tau gives null'); }
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
