// Checks for src/lib/sci/zeeman-stark-rydberg.ts (alkali Rydberg Stark maps) against the ARC library 3.10.2 (zeeman-stark-rydberg.ref.json: quantum-defect energies,
// Numerov radial integrals, the eigenvalues of a 195-state Rb 20S basis at four fields, and the static polarisability of four states), against the exact
// hydrogen Stark effect (the linear splitting 3/2 n k F in atomic units and the second-order formula), and against the quantum-defect formula.
// Run with `node tests/research2/zeeman-stark-rydberg.mjs`.
import * as R from '../../src/lib/sci/zeeman-stark-rydberg.ts';
import { readFileSync } from 'node:fs';
const ref = JSON.parse(readFileSync(new URL('./zeeman-stark-rydberg.ref.json', import.meta.url)));
let fails = 0, n = 0;
const ok = (c, msg) => { n++; console.log(`${c ? 'PASS' : 'FAIL'}  ${msg}`); if (!c) fails++; };
const rb = R.atomById('rb');
// 1. zero-field energies: the quantum-defect formula (written out here) and ARC
{ const d0 = 3.1311804, d2 = 0.1784, x = 30 - d0, d = d0 + d2 / x ** 2, ry = ((86.909180652424 - 5.48579909065e-4) / 86.909180652424) * 109737.31568160 / 2 * 2 / 2 * 1; void ry;
  const mu = (86.909180652424 - 5.48579909065e-4) / 86.909180652424, e = -0.5 * mu / (30 - d) ** 2 * R.HARTREE_CM;
  ok(Math.abs(R.energy(rb, 30, 0, 0.5) * R.HARTREE_CM - e) < 1e-9, `Rb 30S1/2 from the Rydberg-Ritz formula: ${e.toFixed(5)} cm-1 below the limit (quantum defect ${(d).toFixed(6)})`); }
for (const [k, v] of Object.entries(ref.rb20s.energies_cm)) { const [nn, l, j] = k.split(',').map(Number); if (l >= 5) continue; ok(Math.abs(R.energy(rb, nn, l, j) * R.HARTREE_CM - v) < 1e-6, `Rb ${R.stateName(nn, l, j)} energy ${v.toFixed(4)} cm-1 agrees with ARC`); }
{ const k = '20,6,5.5', [nn, l, j] = k.split(',').map(Number); ok(Math.abs(R.energy(rb, nn, l, j) * R.HARTREE_CM - ref.rb20s.energies_cm[k]) < 2e-4, `Rb 20I11/2 (polarisation defect and hydrogenic corrections) within 0.0002 cm-1 of ARC`); }
// 2. radial dipole integrals against ARC's Numerov (ARC's own trapezoid grid agrees to about 1e-4)
for (const [k, v] of Object.entries(ref.rb20s.radial)) { const [n1, l1, j1, n2, l2, j2] = k.split(',').map(Number), m = R.radialElement(rb, { n: n1, l: l1, j: j1 }, { n: n2, l: l2, j: j2 }); ok(Math.abs(Math.abs(m) / Math.abs(v) - 1) < 3e-3, `radial integral ${R.stateName(n1, l1, j1)} - ${R.stateName(n2, l2, j2)}: ${m.toFixed(4)} against ARC ${v.toFixed(4)}`); }
// 3. Stark eigenvalues: 195 levels at four fields against ARC
{ const b = R.starkBasis(rb, { n: 20, l: 0, j: 0.5, mj: 0.5, nMin: 18, nMax: 22, lMax: 21 }); ok(b.states.length === 195, 'basis of 195 states (n 18 to 22, l up to 21, mj = 1/2), as in ARC');
  ref.rb20s.fields_Vcm.forEach((F, i) => { const e = Array.from(R.solve(b, F / R.AU_FIELD_V_PER_CM, false).values).map((x) => x * R.HARTREE_GHZ), a = ref.rb20s.levels_GHz[i]; let w = 0; for (let k = 0; k < e.length; k++) w = Math.max(w, Math.abs(e[k] - a[k]));
    ok(w < (F === 0 ? 1e-6 : 0.02), `all 195 levels at ${F} V/cm agree with ARC to ${w.toExponential(1)} GHz (levels span 4500 GHz)`); }); }
// 4. polarisability against ARC (energy shift -1/2 alpha F^2, MHz/(V/cm)^2; same basis)
for (const [k, v] of Object.entries(ref.polarisability)) { const a = R.atomById(k.slice(0, 2)), b = R.starkBasis(a, { n: v.n, l: v.l, j: v.j, mj: v.mj, nMin: v.nMin, nMax: v.nMax, lMax: v.maxL }), p = R.polarisability(b);
  ok(Math.abs(p.mhzPerVcm2 / v.alpha_MHz_cm2_V2 - 1) < 5e-3 && Math.sign(p.mhzPerVcm2) === Math.sign(v.alpha_MHz_cm2_V2), `${a.name} ${R.stateName(v.n, v.l, v.j)}: polarisability ${p.mhzPerVcm2.toFixed(5)} MHz/(V/cm)^2 against ARC ${v.alpha_MHz_cm2_V2.toFixed(5)} (sign ${p.alphaAu > 0 ? 'positive: level moves down' : 'negative: level moves up'})`); }
// 5. sign and size, scaling: nS polarisability grows like n^7 (about 1.1e... Rb 40S about 1.8 MHz/(V/cm)^2 / see Gallagher)
{ const al = (nn) => R.polarisability(R.starkBasis(rb, { n: nn, l: 0, j: 0.5, mj: 0.5, nMin: nn - 2, nMax: nn + 2, lMax: nn - 1 })).mhzPerVcm2, r = Math.log(al(40) / al(20)) / Math.log(2); ok(al(20) > 0 && r > 6.2 && r < 7.6, `nS polarisability is positive and scales as n^${r.toFixed(2)} (about n^7)`); }
// 6. hydrogen: the linear Stark splitting 3/2 n k F and the second-order formula, from the same code with no quantum defects
{ const h = R.atomById('h'), nn = 5, F = 2e-7 / 1; // atomic units
  const b0 = R.starkBasis(h, { n: nn, l: 1, j: 1.5, mj: 0.5, nMin: 2, nMax: 8, lMax: 7 }), b1 = R.starkBasis(h, { n: nn, l: 1, j: 1.5, mj: 1.5, nMin: 2, nMax: 8, lMax: 7 });
  const e0 = R.energy(h, nn, 1, 1.5), lev = (b, f) => Array.from(R.solve(b, f, false).values).filter((v) => Math.abs(v - e0) < 0.002);
  // mj = 1/2 holds m_l = 0 (spin up) and m_l = 1 (spin down) as separate, equal-energy copies; mj = 3/2 holds m_l = 1 (up) and m_l = 2 (down) -> the spectra are unions
  const got = lev(b0, F).map((v) => (v - e0) / F).sort((x, y) => x - y), want = [];
  for (const m of [0, 1]) for (let k = -(nn - m - 1); k <= nn - m - 1; k += 2) want.push(1.5 * nn * k);
  want.sort((x, y) => x - y); let w = 0; got.forEach((g, i) => { w = Math.max(w, Math.abs(g - want[i])); });
  ok(got.length === want.length && w < 0.15, `hydrogen n = 5: ${got.length} levels split by 3/2 n k F per unit field (worst deviation ${w.toFixed(3)} of ${(1.5 * nn * 4).toFixed(0)}; the rest is second order)`);
  // second order for the m_l = 0, k = 0 level: -(n^4/16)(17 n^2 - 9 m^2 + 19) F^2 (Bethe-Salpeter); a bound basis misses a little of the continuum
  const F2 = 1e-6, mid = lev(b0, F2).map((v) => v - e0).filter((v) => Math.abs(v) < 0.2 * 1.5 * nn * F2 * 4 + 1e-12), sec = -(nn ** 4 / 16) * (17 * nn ** 2 + 19) * F2 ** 2;
  ok(mid.length >= 1 && Math.abs(mid[0] / sec - 1) < 0.08, `hydrogen n = 5, k = 0: second-order shift ${(mid[0] ?? NaN).toExponential(3)} against -(n^4/16)(17 n^2 + 19) F^2 = ${sec.toExponential(3)}`);
  void b1; }
// 7. hydrogen with the other code path: the hydrogen-mode basis of the same tool (starkBasis in zeeman-stark.ts) for |m| = 0 gives the same levels
{ const Z = await import('../../src/lib/sci/zeeman-stark.ts'), h = R.atomById('h'), F = 1e-6, nn = 4;
  const hb = Z.starkBasis(7, 0), a = Array.from(Z.starkSolve(hb, F).values).filter((v) => Math.abs(v - R.energy(h, nn, 0, 0.5)) < 0.004);
  const b = R.starkBasis(h, { n: nn, l: 0, j: 0.5, mj: 0.5, nMin: 2, nMax: 7, lMax: 6 }), c = Array.from(R.solve(b, F, false).values).filter((v) => Math.abs(v - R.energy(h, nn, 0, 0.5)) < 0.004);
  const sa = a.map((v) => v + 0.5 / nn ** 2).sort((x, y) => x - y), sc = c.map((v) => v - R.energy(h, nn, 0, 0.5)).sort((x, y) => x - y), dev = Math.max(...sa.map((v) => Math.min(...sc.map((u) => Math.abs(u - v))))); ok(a.length === 4 && sa.every((v) => sc.some((u) => Math.abs(u - v) < 2e-8)), `hydrogen-mode m = 0 Stark shifts of n = 4 (${a.length} levels, found among the ${c.length} of the mj = 1/2 sector (m_l = 0 and 1), up to ${Math.max(...sa.map(Math.abs)).toExponential(1)} Eh) match the alkali code with no defects to ${dev.toExponential(1)} Eh (the alkali code uses the reduced-mass Rydberg, a 5e-4 effect)`); }
// 8. the Inglis-Teller field and unit conversions
ok(Math.abs(R.inglisTellerVcm(20) - 5.14220674763e9 / (3 * 20 ** 5)) < 1e-6 && Math.abs(R.inglisTellerVcm(20) - 535.0) < 1, `Inglis-Teller field n = 20: ${R.inglisTellerVcm(20).toFixed(2)} V/cm = 1/(3 n^5) atomic units`);
// 9. avoided crossing of Rb 20S found with the nearby manifold; the state mixes strongly
{ const b = R.starkBasis(rb, { n: 20, l: 0, j: 0.5, mj: 0.5, nMin: 16, nMax: 21, lMax: 20 }), fs = Array.from({ length: 81 }, (_, i) => i * 10), m = R.starkMapR(b, fs), ac = R.avoidedCrossings(m);
  ok(ac.length >= 1 && ac[0].field > 0, `Rb 20S: ${ac.length} avoided crossings found, the first near ${ac[0]?.field.toFixed(1)} V/cm (below the Inglis-Teller field ${R.inglisTellerVcm(20).toFixed(0)} V/cm)`);
  let wsum = 0; for (let k = 0; k < m.d; k++) wsum += m.overlap[40][k]; ok(Math.abs(wsum - 1) < 1e-9, 'the weights of the state on all levels add up to 1'); }
// 10. messages
{ ok(R.checkInput(rb, { n: 3, l: 0, j: 0.5, mj: 0.5, nMin: 2, nMax: 5, lMax: 4 }).includes('from 8'), 'n below the quantum-defect range: plain message'); ok(R.checkInput(rb, { n: 20, l: 0, j: 1.5, mj: 0.5, nMin: 18, nMax: 22, lMax: 19 }).includes('j must be'), 'wrong j: plain message');
  ok(R.checkInput(rb, { n: 60, l: 0, j: 0.5, mj: 0.5, nMin: 55, nMax: 65, lMax: 64 }).includes('limit is'), 'a huge basis is refused with the limit stated'); }
console.log(fails ? `${fails} of ${n} FAILED` : `all ${n} passed`); process.exit(fails ? 1 : 0);
