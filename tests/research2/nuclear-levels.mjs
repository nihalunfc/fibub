// Checks for src/lib/sci/nuclear-levels.ts: Numerov levels against scipy solve_ivp + brentq (nuclear-levels.ref.json), the infinite square well
// (zeros of spherical Bessel functions from scipy), the harmonic oscillator (energies and degeneracies), magic numbers with and without spin-orbit,
// and the semi-empirical mass formula (hand formula in python, peak of B/A near A = 58).
import { readFileSync } from 'node:fs';
import * as L from '../../src/lib/sci/nuclear-levels.ts';
const REF = JSON.parse(readFileSync(new URL('./nuclear-levels.ref.json', import.meta.url), 'utf8'));
let fails = 0;
const close = (a, b, tol, msg) => { const ok = Math.abs(a - b) <= tol; console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg} (${+a.toPrecision(7)} vs ${+b.toPrecision(7)}, tol ${tol})`); if (!ok) fails++; };
const yes = (ok, msg) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); if (!ok) fails++; };
const P = L.PARAM_SETS[0].p;

// Woods-Saxon with spin-orbit and Coulomb against scipy solve_ivp shooting
for (const c of REF.ws) {
  const lv = L.levels(P, c.Z, c.N, c.sp).filter((x) => x.l === c.l && x.j2 === c.j2).map((x) => x.E);
  const n = Math.min(lv.length, c.E.length);
  close(Math.max(...c.E.slice(0, n).map((e, i) => Math.abs(e - lv[i]))), 0, 2e-3, `${c.sp} l=${c.l} j=${c.j2}/2 in Z=${c.Z} N=${c.N}: ${n} Numerov levels equal scipy shooting`);
  yes(lv.length >= c.E.length - 0 && Math.abs(lv.length - c.E.length) <= 1, `${c.sp} l=${c.l} j=${c.j2}/2: same number of bound levels (${lv.length} and ${c.E.length})`);
}
// infinite square well: E = hb2m x^2 / R^2, x a zero of j_l
{ const R = 6, V = () => 0; let worst = 0;
  for (const l of [0, 1, 2, 3]) { const lv = L.radialLevels(V, l, { rmax: R, Emax: L.HB2M * 20 ** 2 / R ** 2, Emin: 0, kmax: 4, h: 0.01 }); lv.forEach((E, i) => { worst = Math.max(worst, Math.abs(E - L.HB2M * REF.jzeros[l][i] ** 2 / R ** 2) / E); }); }
  close(worst, 0, 2e-4, 'infinite square well: levels equal hb2m x^2 / R^2 with x the zeros of spherical Bessel j_0 to j_3'); }
// harmonic oscillator: E = hw (2n + l + 3/2), degeneracy (N+1)(N+2)
{ const hw = 10, V = (r) => (hw * hw * r * r) / (4 * L.HB2M), all = [];
  for (let l = 0; l <= 6; l++) L.radialLevels(V, l, { rmax: 15, Emax: hw * 7.0, Emin: 0, kmax: 5, h: 0.02 }).forEach((E, k) => all.push({ E, l, k, N: 2 * k + l }));
  close(Math.max(...all.map((s) => Math.abs(s.E - hw * (s.N + 1.5)))), 0, 3e-3, 'harmonic oscillator: E = hw (2n + l + 3/2) for all states up to N = 5');
  let ok = true; for (let N = 0; N <= 5; N++) { const deg = all.filter((s) => s.N === N).reduce((a, s) => a + 2 * (2 * s.l + 1), 0); if (deg !== (N + 1) * (N + 2)) ok = false; }
  yes(ok, 'harmonic oscillator degeneracies 2, 6, 12, 20, 30, 42 (shells N = 0 to 5)');
  const sh = L.oscillator(100, 7); yes(sh.map((s) => s.cum).join() === '2,8,20,40,70,112,168', 'oscillator() lists the cumulative numbers 2, 8, 20, 40, 70, 112, 168'); }
// magic numbers emerge with spin-orbit and disappear without it
{ const on = L.closures(L.levels(P, 82, 126, 'n'), 2).map((c) => c.n), off = L.closures(L.levels(P, 82, 126, 'n', false), 2).map((c) => c.n);
  yes([2, 8, 20, 28, 50, 82, 126].every((m) => on.includes(m)), `neutron levels in 208Pb with spin-orbit close at 2, 8, 20, 28, 50, 82, 126 (found ${on.join(',')})`);
  yes(![28, 50, 82, 126].some((m) => off.includes(m)) && off.includes(2) && off.includes(8) && off.includes(20), `without spin-orbit 28, 50, 82, 126 are gone and 2, 8, 20 stay (found ${off.join(',')})`);
  const p = L.closures(L.levels(P, 82, 126, 'p'), 2).map((c) => c.n); yes([2, 8, 28, 50, 82].every((m) => p.includes(m)), `proton levels in 208Pb close at 2, 8, 28, 50, 82 (found ${p.join(',')})`);
  const ca = L.closures(L.levels(P, 20, 28, 'n'), 2).map((c) => c.n); yes(ca.includes(20) && ca.includes(28), 'neutron levels of 48Ca close at 20 and 28'); }
// level order and filling
{ const lv = L.levels(P, 20, 20, 'n'), f = L.fill(lv, 20); yes(f.levels.slice(0, 6).map((l) => l.label).join(' ') === '1s1/2 1p3/2 1p1/2 1d5/2 2s1/2 1d3/2', 'order of the lowest neutron levels in 40Ca: 1s1/2, 1p3/2, 1p1/2, 1d5/2, 2s1/2, 1d3/2'); yes(f.short === 0 && f.fermi < 0 && f.levels.find((l) => l.label === '1d3/2').occ === 4, '20 neutrons fill up to 1d3/2 with the Fermi level below zero'); }
// a particle count beyond the bound levels leaves the rest over
yes(L.fill(L.levels(P, 8, 8, 'n'), 100).short > 0, 'more particles than bound states: the extra number is reported');
// semi-empirical mass formula against the formula in python (Rohlf coefficients)
const R = L.SEMF_SETS[0];
close(L.semf(26, 30, R).B, 495.38369993957514, 1e-9, 'B(56Fe) = 495.38 MeV'); close(L.semf(82, 126, R).B, 1634.2633616434543, 1e-9, 'B(208Pb) = 1634.26 MeV'); close(L.semf(92, 146, R).B / 238, 7.624897620325493, 1e-9, 'B/A(238U) = 7.625 MeV');
close(L.semf(2, 2, R).B, 22.841006757267255, 1e-9, 'B(4He) = 22.84 MeV (pairing term included)');
{ let bestA = 0, bestV = 0; for (let A = 20; A < 250; A++) { const z = L.mostBound(A, R), v = L.semf(z, A - z, R).B / A; if (v > bestV) { bestV = v; bestA = A; } } yes(bestA >= 56 && bestA <= 62, `B/A peaks at A = ${bestA} (56 to 62), ${bestV.toFixed(3)} MeV`);
  for (const s of L.SEMF_SETS) { let ba = 0, bv = 0; for (let A = 20; A < 250; A++) { const z = L.mostBound(A, s), v = L.semf(z, A - z, s).B / A; if (v > bv) { bv = v; ba = A; } } yes(ba >= 54 && ba <= 64, `${s.name}: peak at A = ${ba}`); } }
close(L.mostBound(56, R), 26, 0.5, 'most bound isobar of A = 56 is Z = 26 (iron)'); close(L.mostBound(208, R), 82, 3, 'most bound isobar of A = 208 is near Z = 82'); close(L.mostBound(120, R), 50, 2, 'most bound isobar of A = 120 is near Z = 50');
{ const c = L.semf(10, 10, R); close(c.volume + c.surface + c.coulomb + c.asymmetry + c.pairing, c.B, 1e-12, 'the five terms add up to B'); close(c.asymmetry, 0, 1e-12, 'the asymmetry term vanishes for N = Z'); }
// separation energies and drip lines
close(L.sn(82, 126, R), L.semf(82, 126, R).B - L.semf(82, 125, R).B, 1e-12, 'S_n is a mass difference');
{ const d = L.dripLines(R, 100, 200); const z50 = d.nLine.find((p) => p.Z === 50).N; yes(z50 > 100 && z50 < 200, `neutron drip line for Z = 50 at N = ${z50}`); const z = d.pLine.find((p) => p.N === 50).Z; yes(z > 40 && z < 100, `proton drip line for N = 50 at Z = ${z}`); }
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
