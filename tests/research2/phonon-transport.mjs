// Checks for src/lib/sci/phonon-transport.ts against an independent scipy.quad implementation (tests/research2/phonon-transport.ref.json, made with the x = hbar w / kT form
// of the Callaway integrals and a linear-q quadrature for the sine dispersion), the Casimir low-temperature limit and the isotope strength of silicon. Run: node tests/research2/phonon-transport.mjs
import * as P from '../../src/lib/sci/phonon-transport.ts';
import { readFileSync } from 'node:fs';
const ref = JSON.parse(readFileSync(new URL('./phonon-transport.ref.json', import.meta.url), 'utf8'));
let fails = 0;
const ok = (c, m) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${m}`); if (!c) fails++; };
const rel = (a, b, tol, m) => ok(Math.abs(a - b) <= tol * Math.abs(b), `${m} (got ${a}, want ${b}, rel tol ${tol})`);
const n = 5e28;
for (const c of ref.debye) {
  const Pm = { branches: [{ name: 'x', v: c.v, g: c.g }], n, disp: 'debye', BU: c.BU, thetaU: c.th, aU: c.a, Aiso: c.A, BN: c.BN, L: c.L ?? Infinity, p: c.p };
  const r = P.kappa(Pm, c.T);
  rel(r.k1, c.k1, 2e-4, `Debye branch T=${c.T} L=${c.L} BN=${c.BN}: relaxation-time part`);
  if (c.BN > 0) rel(r.k2, c.k2, 2e-3, `Debye branch T=${c.T}: Callaway normal-process correction`);
}
for (const c of ref.bvk) {
  const Pm = { ...P.PRESET_SI, n, disp: 'bvk', BU: 2.4e-19, Aiso: 1.25e-45, L: c.L ?? Infinity, p: c.p };
  rel(P.kappa(Pm, c.T).kappa, c.k, 5e-4, `sine dispersion Si-like T=${c.T} L=${c.L} p=${c.p}`);
}
{ const c = ref.casimir, Pm = { branches: [{ name: 'x', v: c.v, g: 3 }], n, disp: 'debye', BU: 0, thetaU: 600, aU: 3, Aiso: 0, BN: 0, L: c.L, p: 0 };
  rel(P.kappa(Pm, c.T).kappa, c.k, 2e-3, 'low-T boundary limit equals (1/3) C v L (Casimir)'); }
{ const g = P.gammaIsotopes([{ f: .92223, m: 27.9769265 }, { f: .04685, m: 28.9764947 }, { f: .03092, m: 29.9737702 }]); rel(g.gamma, ref.gamma, 1e-12, 'isotope strength Gamma of natural silicon'); rel(g.mbar, ref.mbar, 1e-12, 'mean mass of natural silicon'); }
{ const Pm = { ...P.PRESET_SI, BU: 2.4e-19, Aiso: 1.25e-45, L: 1e-3 }; const f = P.fitBU(Pm, 300, 150); const back = P.kappa({ ...Pm, BU: f }, 300).kappa; rel(back, 150, 1e-9, 'fitBU: fitted Umklapp strength reproduces the target kappa'); ok(P.fitBU({ ...Pm, L: 1e-9 }, 300, 1e6) === null, 'fitBU: unreachable target gives null'); }
{ const Pm = { ...P.PRESET_SI, BU: 2.4e-19, Aiso: 1.25e-45, L: Infinity }; const a = P.accumulation(Pm, 300), k = P.kappa(Pm, 300).kappa; rel(a.total, k, 1e-9, 'accumulation total equals kappa without normal scattering'); ok(a.cum.every((x, i) => i === 0 || x >= a.cum[i - 1] - 1e-12) && a.mfp50 < a.mfp80, 'cumulative kappa rises with mean free path; the median is below the 80% length'); }
{ const Pm = { ...P.PRESET_SI, BU: 2.4e-19, Aiso: 1.25e-45 }; const k = (L) => P.kappa({ ...Pm, L }, 100).kappa; ok(k(1e-7) < k(1e-6) && k(1e-6) < k(1e-4) && k(1e-4) < k(Infinity), 'smaller samples conduct less (size effect)'); ok(P.kappa({ ...Pm, L: 1e-6, p: 0.9 }, 100).kappa > k(1e-6), 'more specular surfaces conduct more'); }
ok(P.validate({ ...P.PRESET_SI, n: -1 }) !== '' && P.validate({ ...P.PRESET_SI, p: 1 }) !== '' && P.validate(P.PRESET_SI) === '', 'validate rejects a negative density and p = 1 and accepts the preset');
{ const T = P.kappa({ ...P.PRESET_SI, BU: 2.4e-19, Aiso: 1.25e-45, L: 1e-3 }, 0.5); ok(Number.isFinite(T.kappa) && T.kappa >= 0, 'very low temperature stays finite'); }
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
