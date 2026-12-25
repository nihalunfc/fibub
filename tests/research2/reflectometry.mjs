// Checks for src/lib/sci/reflectometry.ts against an independent numpy Abeles transfer-matrix reflectivity, scipy.integrate.quad
// resolution smearing and scipy.optimize.least_squares, in reflectometry.ref.json, plus exact identities (Fresnel, critical edge,
// the SLD of water, heavy water and silica). Run with `node tests/research2/reflectometry.mjs`.
import { readFileSync } from 'node:fs';
import * as T from '../../src/lib/sci/reflectometry.ts';
const REF = JSON.parse(readFileSync(new URL('./reflectometry.ref.json', import.meta.url), 'utf8'));
let fails = 0;
const ok = (c, msg) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${msg}`); if (!c) fails++; };
const rel = (a, b, tol, msg) => ok(Math.abs(a - b) <= tol * Math.abs(b), `${msg} (got ${a}, want ${b})`);
const L = (d, rho, irho, sigma) => ({ name: '', d, rho, irho, sigma });
const S = (amb, layers, sub) => ({ ambient: { rho: amb[0], irho: amb[1] }, layers: layers.map((l) => L(...l)), substrate: { rho: sub[0], irho: sub[1], sigma: sub[2] } });
const film = S([0, 0], [[300, 9.5, 0, 5], [15, 18.8, 0, 3]], [20.07, 0, 3]);
const multi = S([0, 0], Array.from({ length: 5 }, () => [[100, 9.4, 0, 6], [100, -1.95, 0, 6]]).flat(), [2.07, 0, 3]);
const cases = { film, multi, au: S([0, 0], [[400, 124.6, 12.8, 8]], [18.9, 0.2, 4]), si: S([0, 0], [], [2.07, 0, 3]), back: S([2.07, 0], [[50, 4.0, 0, 2]], [6.36, 0, 5]), nosig: S([0, 0], [[200, 5, 0, 0]], [2, 0, 0]) };
const ins0 = { scale: 1, bkg: 0, dq: 0 };
for (const [name, rows] of Object.entries(REF)) { if (!cases[name]) continue; for (const [Q, R] of rows) rel(T.reflectivity([Q], cases[name], ins0)[0], R, 1e-8, `${name}: R(${Q}) equals the transfer-matrix result`); }
for (const [Q, dq, R] of REF.smear) rel(T.reflectivity([Q], film, { scale: 1, bkg: 0, dq })[0], R, 2e-3, `resolution-smeared film R(${Q}), dQ/Q = ${dq}`);
for (const [Q, dq, R] of REF.smear_multi) rel(T.reflectivity([Q], multi, { scale: 1, bkg: 0, dq })[0], R, 5e-3, `resolution-smeared multilayer R(${Q}), dQ/Q = ${dq}`);
// identities
{ const s = S([0, 0], [], [2.07, 0, 0]), Qc = T.criticalQ(s); rel(Qc, 4 * Math.sqrt(Math.PI * 2.07e-6), 1e-12, 'critical Q = 4 sqrt(pi rho)'); rel(Qc, 0.01019, 2e-3, 'silicon critical Q for neutrons is about 0.0102 1/Å');
  ok(Math.abs(T.parratt(0.9 * Qc, s) - 1) < 1e-12, 'total reflection below the critical edge'); ok(T.parratt(1.2 * Qc, s) < 0.2, 'R falls just above the critical edge');
  const Q = 0.1, kz = Q / 2, k1 = Math.sqrt(kz * kz - 4 * Math.PI * 2.07e-6); rel(T.parratt(Q, s), ((kz - k1) / (kz + k1)) ** 2, 1e-12, 'single smooth interface equals the Fresnel formula');
  const hi = 0.5; rel(T.parratt(hi, s), (Qc / (2 * hi)) ** 4, 5e-3, 'high-Q limit (Qc / 2Q)^4'); }
{ const smooth = T.parratt(0.2, S([0, 0], [], [2.07, 0, 0])), rough = T.parratt(0.2, S([0, 0], [], [2.07, 0, 5])); rel(rough / smooth, Math.exp(-0.2 * 0.2 * 25), 5e-3, 'roughness gives the Debye-Waller factor exp(-Q² σ²)'); }
{ const a = T.reflectivity([0.05], film, { scale: 2, bkg: 1e-6, dq: 0 })[0], b = T.reflectivity([0.05], film, ins0)[0]; rel(a, 2 * b + 1e-6, 1e-12, 'scale and background'); }
// SLD from a formula
{ const w = T.sldFromFormula('H2O', 1.0), d = T.sldFromFormula('D2O', 1.1056), s = T.sldFromFormula('SiO2', 2.2), si = T.sldFromFormula('Si', 2.33);
  rel(w.neutron, -0.5606, 3e-3, 'neutron SLD of water'); rel(d.neutron, 6.37, 5e-3, 'neutron SLD of heavy water'); rel(s.neutron, 3.475, 3e-3, 'neutron SLD of silica'); rel(si.neutron, 2.074, 3e-3, 'neutron SLD of silicon');
  rel(w.xray, 28.17940 * (6.02214076e23 * 1.0 * 10 / 18.015) * 1e-24 * 1, 2e-3, 'X-ray SLD of water = r_e x electron density (0.3343 e/Å³)'); rel(si.xray, 28.1794 * (6.02214076e23 * 2.33 * 14 / 28.086) * 1e-24, 2e-3, 'X-ray SLD of silicon (the tabulated 20.07 adds the anomalous term at Cu Kα)'); rel(T.sldFromFormula('Ca(OH)2', 2.2).mass, 74.093, 1e-3, 'bracketed formula mass');
  ok('error' in T.sldFromFormula('Xx2', 1) && 'error' in T.sldFromFormula('SiO2', 0) && 'error' in T.sldFromFormula('(SiO2', 2), 'bad formulas and density give messages'); }
// profile
{ const p = T.profile(film, 600), mid = p.z.findIndex((z) => z > 150); rel(p.rho[mid], 9.5, 1e-6, 'profile inside the film'); ok(Math.abs(p.rho[0]) < 1e-9, 'profile in air starts at the ambient SLD'); rel(p.rho[p.rho.length - 1], 20.07, 1e-6, 'profile reaches the substrate SLD'); }
// Q conversion
rel(T.toQ(20, 'tth', 1.5406), (4 * Math.PI * Math.sin(10 * Math.PI / 180)) / 1.5406, 1e-12, '2θ to Q'); rel(T.toQ(0.3, 'qnm', 1), 0.03, 1e-12, 'Q from 1/nm');
// thickness scan finds the film
{ const Q = Array.from({ length: 300 }, (_, i) => 0.02 + (0.4 * i) / 299), R = T.reflectivity(Q, S([0, 0], [[250, 9.5, 0, 3]], [20.07, 0, 3]), ins0), sc = T.thicknessScan(Q, R); ok(!('error' in sc) && Math.abs(sc.peaks[0].d - 250) < 8, `thickness scan finds 250 Å (${sc.peaks?.[0]?.d})`); ok('error' in T.thicknessScan([0.1, 0.2], [1, 1]), 'too few points for a thickness scan gives a message'); }
// fit against scipy least_squares
{ const F = REF.fit, st = S([0, 0], [[298, 9.2, 0, 4.0], [15, 18.8, 0, 3]], [20.07, 0, 3]), out = T.fitStack({ Q: F.Q, R: F.R, sigma: F.sigma, relative: 0.1, stack: st, ins: { scale: 1, bkg: 1e-7, dq: 0 }, free: [{ kind: 'd', layer: 0 }, { kind: 'rho', layer: 0 }, { kind: 'sigma', layer: 0 }], freeIns: [], freeSub: [] });
  rel(out.values[0], F.x[0], 1e-4, 'fitted thickness equals scipy'); rel(out.values[1], F.x[1], 1e-4, 'fitted SLD equals scipy'); rel(out.values[2], F.x[2], 1e-3, 'fitted roughness equals scipy');
  rel(out.chi2, F.chi2, 1e-4, 'chi-square equals scipy'); rel(out.se[0], F.se[0], 5e-3, 'thickness uncertainty equals scipy'); rel(out.se[1], F.se[1], 5e-3, 'SLD uncertainty equals scipy'); }
{ const d = T.exampleData(), p = T.PRESETS[0], out = T.fitStack({ ...d, relative: 0.1, stack: p.stack, ins: p.ins, free: [{ kind: 'd', layer: 0 }, { kind: 'rho', layer: 0 }, { kind: 'sigma', layer: 0 }, { kind: 'd', layer: 1 }], freeIns: ['bkg'], freeSub: [] });
  ok(!('error' in out) && Math.abs(out.values[0] - 312) < 4 && out.redChi2 < 2, `example data: film thickness ${out.values?.[0]?.toFixed(1)} Å (true 312), reduced chi-square ${out.redChi2?.toFixed(2)}`); }
ok('error' in T.fitStack({ Q: [0.1, 0.2], R: [1, 1], relative: 0.1, stack: film, ins: ins0, free: [{ kind: 'd', layer: 0 }], freeIns: [], freeSub: [] }), 'too few points gives a message');
ok('error' in T.fitStack({ Q: [0.1, 0.2, 0.3, 0.4], R: [1, 1, 1, 1], relative: 0.1, stack: film, ins: ins0, free: [], freeIns: [], freeSub: [] }), 'nothing to fit gives a message');
if (fails) { console.log(`${fails} FAILED`); process.exit(1); }
console.log('all passed');
