// Checks for src/lib/sci/neutrino-oscillations.ts against numpy/scipy (expm of the Hamiltonian) and analytic formulas.
// Run: node tests/research2/neutrino-oscillations.mjs
import { readFileSync } from 'node:fs';
import * as N from '../../src/lib/sci/neutrino-oscillations.ts';
const ref = JSON.parse(readFileSync(new URL('./neutrino-oscillations.ref.json', import.meta.url), 'utf8'));
let fails = 0;
const ok = (c, m) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${m}`); if (!c) fails++; };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol, `${m} (got ${a}, want ${b})`);
const maxd = (A, B) => Math.max(...A.flatMap((r, i) => r.map((v, j) => Math.abs(v - B[i][j]))));
const p = N.nufitParams('NO');
// 1 vacuum vs scipy expm
ok(maxd(N.probMatrix(p, 2.5, N.vacuum(1300)), ref.vac) < 1e-10, 'vacuum 3x3 probabilities equal scipy expm (DUNE baseline, 2.5 GeV)');
// 2 constant matter vs scipy expm, neutrino and antineutrino
ok(maxd(N.probMatrix(p, 2.5, N.slab(1300, 2.848)), ref.mat) < 1e-6, 'constant-density matter equals scipy expm');
ok(maxd(N.probMatrix(p, 2.5, N.slab(1300, 2.848), true), ref.amat) < 1e-6, 'antineutrinos in matter equal scipy expm');
ok(maxd(N.probMatrix(p, 0.6, N.slab(295, 2.6)), ref.t2k) < 1e-6, 'T2K point equals scipy expm');
// 3 layered
ok(maxd(N.probMatrix(p, 3.0, [{ L: 2000, rho: 3, ye: 0.5 }, { L: 5000, rho: 11, ye: 0.5 }, { L: 2000, rho: 3, ye: 0.5 }]), ref.lay) < 1e-6, 'three-layer Earth product equals the scipy product of expm');
// 4 unitarity: rows and columns sum to 1 in matter, all orderings
{ let w = 0; for (const o of ['NO', 'IO']) for (const anti of [false, true]) for (const E of [0.3, 1, 7]) { const P = N.probMatrix(N.nufitParams(o), E, N.earthPath(-0.7), anti); for (let i = 0; i < 3; i++) { w = Math.max(w, Math.abs(P[i][0] + P[i][1] + P[i][2] - 1), Math.abs(P[0][i] + P[1][i] + P[2][i] - 1)); } } ok(w < 1e-12, `unitarity: rows and columns sum to 1 (worst ${w.toExponential(1)})`); }
// 5 two-flavour limit: th13 = 0, dm21 = 0 -> P(mu->tau) = sin^2 2th23 sin^2(1.267 dm31 L/E)
{ const q = { ...p, th13: 0, th12: 0, dm21: 0 }; near(N.probMatrix(q, 1.5, N.vacuum(700))[1][2], N.twoFlavourVacuum(p.th23, N.dm31Of(q), 700, 1.5), 1e-12, 'vacuum 3-flavour reduces to the 2-flavour formula'); }
// 6 CPT: P(a->b) = P(anti b -> anti a) in vacuum; in matter the antineutrino must see the opposite potential (matter is not CPT symmetric)
{ const a = N.probMatrix(p, 1.7, N.vacuum(1200)), b = N.probMatrix(p, 1.7, N.vacuum(1200), true); let w = 0; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) w = Math.max(w, Math.abs(a[i][j] - b[j][i])); ok(w < 1e-12, `CPT in vacuum: P(a->b) = P(anti b -> anti a) (worst ${w.toExponential(1)})`);
  const neg = N.earthPath(-0.8).map((l) => ({ ...l, rho: -l.rho })), c = N.probMatrix(p, 1.7, N.earthPath(-0.8)), d = N.probMatrix(p, 1.7, neg, true); w = 0; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) w = Math.max(w, Math.abs(c[i][j] - d[j][i])); ok(w < 1e-12, `CPT in Earth matter with the potential sign flipped (worst ${w.toExponential(1)})`);
  const e = N.probMatrix(p, 1.7, N.earthPath(-0.8), true)[0][1]; ok(Math.abs(e - c[1][0]) > 1e-4, 'matter makes neutrinos and antineutrinos differ even for equal delta'); }
// 7 T: P(a->b; delta) = P(b->a; -delta) in vacuum and symmetric matter; CP in vacuum: P(a->b; delta) = P(anti a -> anti b; -delta)
{ const a = N.probMatrix(p, 1.2, N.slab(500, 2.7))[1][0], b = N.probMatrix({ ...p, delta: -p.delta }, 1.2, N.slab(500, 2.7))[0][1]; near(a, b, 1e-12, 'T: P(mu->e; delta) = P(e->mu; -delta) in constant matter'); }
// 8 CP violation size: A_CP in vacuum is proportional to the Jarlskog invariant, zero when delta = 0 or 180
{ const q0 = { ...p, delta: 0 }, a = N.probMatrix(q0, 0.6, N.vacuum(295)), b = N.probMatrix(q0, 0.6, N.vacuum(295), true); near(a[1][0] - b[1][0], 0, 1e-12, 'no CP asymmetry in vacuum when delta = 0');
  const a1 = N.probMatrix(p, 0.6, N.vacuum(295))[1][0] - N.probMatrix(p, 0.6, N.vacuum(295), true)[1][0]; ok(a1 !== 0 && Math.abs(a1) < 0.2, `CP asymmetry at T2K for NuFIT delta is non-zero (${a1.toFixed(4)})`); }
// 9 Jarlskog invariant formula against U: J = Im(U_e1 U_mu2 U*_e2 U*_mu1)
{ const U = N.pmns(p.th12, p.th13, p.th23, p.delta); const g = (i, j) => [U.re[i * 3 + j], U.im[i * 3 + j]]; const m = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]], cj = (a) => [a[0], -a[1]];
  const x = m(m(g(0, 0), g(1, 1)), m(cj(g(0, 1)), cj(g(1, 0)))); near(x[1], N.jarlskog(p), 1e-14, 'Jarlskog invariant equals Im(U_e1 U_mu2 U*_e2 U*_mu1)'); }
// 10 PMNS unitary
{ const U = N.pmns(33, 8.5, 48, 200), V = N.cmul(U, N.dagger(U)); let w = 0; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) w = Math.max(w, Math.abs(V.re[i * 3 + j] - (i === j ? 1 : 0)), Math.abs(V.im[i * 3 + j])); ok(w < 1e-14, 'PMNS matrix is unitary'); }
// 11 MSW: resonance density and maximal mixing there
{ const th = 33.4, dm2 = 7.5e-5, E = 0.01, rho = N.resonanceDensity(th, dm2, E); near(rho, ref.rhoRes, 1e-6, 'resonance density rho = dm2 cos2theta / (2 sqrt2 G_F N_A Ye E) equals the value from CODATA constants (38.7 g/cm3 at 10 MeV)');
  const A = N.matterA(rho, 0.5, E); near(N.thetaMatter(th, dm2, A), 45, 1e-9, 'MSW: mixing angle is exactly 45 degrees at the resonance density');
  near(N.dm2Matter(th, dm2, A), dm2 * Math.sin(2 * th * Math.PI / 180), 1e-15, 'MSW: eigenvalue splitting at resonance is dm2 sin 2theta');
  near(N.resonanceDensity(45, 2.5e-3, 1), 0, 1e-12, 'no resonance for theta = 45 degrees (cos 2theta = 0)'); }
// 12 two-flavour constant-density formula equals the exact 2x2 evolution embedded as 3-flavour limit (theta13=0 via mu-tau does not feel matter): use e-mu with theta23=0, dm21 -> dm
{ const q = { th12: 0, th13: 33, th23: 0, delta: 0, dm21: 0, dm3l: 2.5e-3, ordering: 'NO' }; const L = 800, E = 2, rho = 3; const a = N.probMatrix(q, E, N.slab(L, rho))[0][2]; const b = N.twoFlavourMatter(33, 2.5e-3, rho, 0.5, L, E); near(a, b, 1e-10, 'two-flavour matter formula equals the exact 3x3 result in the e-tau sector'); }
// 13 Earth path geometry
{ const l = N.earthPath(-1); near(l.reduce((s, x) => s + x.L, 0), 12742, 1e-6, 'vertical path through the Earth is 12742 km'); near(N.chordLength(-0.5), 6371, 1e-9, 'chord length for cos(zenith) = -0.5'); ok(N.earthPath(0.2).length === 0, 'downgoing neutrinos cross no Earth');
  const s = N.earthPath(-0.3).reduce((q, x) => q + x.L, 0); near(s, N.chordLength(-0.3), 1e-6, 'layer lengths add up to the chord'); }
// 14 eigH against known matrix
{ const A = N.cm(2); A.re[0] = 2; A.re[3] = 3; A.re[1] = 1; A.im[1] = 1; A.re[2] = 1; A.im[2] = -1; const { w } = N.eigH(A); const s = [...w].sort((x, y) => x - y); near(s[0], 2.5 - Math.sqrt(0.25 + 2), 1e-12, 'Hermitian Jacobi eigenvalue (low)'); near(s[1], 2.5 + Math.sqrt(0.25 + 2), 1e-12, '... and high'); }
// 15 degenerate case: all masses equal -> identity evolution
{ const q = { ...p, dm21: 0, dm3l: 0 }; near(N.probMatrix(q, 1, N.vacuum(1000))[1][1], 1, 1e-12, 'no mass splitting gives no oscillation'); }
// 16 (#153) dm3l sign convention: IO accepts the printed negative dm32 or its size; NO refuses a negative value
{ const io = N.nufitParams('IO'), ion = { ...io, dm3l: -io.dm3l };
  near(N.dm31Of(io), io.dm21 - 2.510e-3, 1e-15, 'IO: dm31 = dm21 - |dm32| for a positive dm3l');
  near(N.dm31Of(ion), io.dm21 - 2.510e-3, 1e-15, 'IO: a negative dm3l (dm32 as printed) gives the same dm31');
  near(N.probMatrix(ion, 1.2, N.vacuum(800))[1][0], N.probMatrix(io, 1.2, N.vacuum(800))[1][0], 1e-15, 'IO: signed and unsigned input give the same probability');
  let threw = false; try { N.dm31Of({ ...p, dm3l: -2.5e-3 }); } catch (e) { threw = /inverted/.test(String(e.message)); } ok(threw, 'NO with a negative dm3l throws and names the inverted ordering');
  threw = false; try { N.dm31Of({ ...p, ordering: 'XX' }); } catch (e) { threw = true; } ok(threw, 'an unknown ordering throws'); }
console.log(fails ? `${fails} FAILED` : 'ALL PASSED'); process.exit(fails ? 1 : 0);
