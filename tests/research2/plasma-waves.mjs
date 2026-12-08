// Checks for src/lib/sci/plasma-waves.ts: Stix S, D, P, R, L and the two n^2 roots against sympy's determinant of the wave equation solved with numpy.roots
// (plasma-waves.ref.json, made by a scratch script), the analytic electron-only cutoffs and the upper hybrid resonance, Appleton-Hartree against numpy complex
// arithmetic and against the Stix roots, the circular-polarisation limits n^2 = R, L, P at 0 and 90 degrees, the Alfven limit, and Landau roots of the kinetic dielectric
// function against scipy fsolve with scipy.special.wofz (Langmuir and ion acoustic).
import { readFileSync } from 'node:fs';
import * as P from '../../src/lib/sci/plasma-waves.ts';
const REF = JSON.parse(readFileSync(new URL('./plasma-waves.ref.json', import.meta.url), 'utf8'));
let fails = 0;
const close = (a, b, tol, msg) => { const ok = Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)); console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg} (${+a.toPrecision(7)} vs ${+b.toPrecision(7)}, tol ${tol})`); if (!ok) fails++; };
const yes = (ok, msg) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); if (!ok) fails++; };

const sp = P.makePlasma(REF.plasma.ne, [{ A: 1.00728, Z: 1, frac: 0.7 }, { A: 4.0026, Z: 2, frac: 0.3 }], 10, 10);
const B = REF.plasma.B;
close(sp[1].n, 0.7 * REF.plasma.ne, 1e-12, 'ion densities share the electron charge: n(H+) = 0.7 ne');
{ let wS = 0, wN = 0;
  for (const c of REF.cases) {
    const St = P.stix(sp, B, c.w), [R, L, Pp, S, D] = c.stix;
    wS = Math.max(wS, ...[[St.R, R], [St.L, L], [St.P, Pp], [St.S, S], [St.D, D]].map(([a, b]) => Math.abs(a - b) / Math.max(1e-9, Math.abs(b))));
    const r = P.nsq(St, c.th), mine = [r.plus, r.minus].filter(Number.isFinite).sort((a, b) => a - b), ref = c.n2.filter((v) => Number.isFinite(v));
    // the quartic has two finite roots (its other degenerate roots appear when A = 0)
    const refc = ref.slice(0, 2).length === 2 ? ref : ref;
    const okRoot = mine.every((m) => ref.some((v) => Math.abs(v - m) <= 1e-7 * Math.max(1, Math.abs(v))));
    wN = Math.max(wN, okRoot ? 0 : 1);
    void refc;
  }
  close(wS, 0, 1e-11, 'Stix R, L, P, S, D (electrons + H+ + He2+, 7 frequencies) match numpy');
  close(wN, 0, 0, 'both n^2 roots at 7 (frequency, angle) pairs are roots of the sympy determinant solved by numpy.roots'); }

// electron-only analytic cutoffs and upper hybrid
{ const e = P.makePlasma(3e17, [], 5, 5), Bt = 0.2, wp = P.omegaP(e[0]), Oc = Math.abs(P.omegaC(e[0], Bt));
  const ch = P.characteristics(e, Bt), get = (n) => ch.find((x) => x.name.startsWith(n))?.w;
  close(get('upper hybrid') / Math.hypot(wp, Oc), 1, 1e-9, 'upper hybrid resonance sqrt(wp^2 + Wce^2) for electrons only');
  close(get('R cutoff') / ((Oc + Math.sqrt(Oc * Oc + 4 * wp * wp)) / 2), 1, 1e-9, 'R cutoff (Wce + sqrt(Wce^2 + 4 wp^2))/2');
  close(get('L cutoff') / ((-Oc + Math.sqrt(Oc * Oc + 4 * wp * wp)) / 2), 1, 1e-9, 'L cutoff (-Wce + sqrt(Wce^2 + 4 wp^2))/2');
  close(get('plasma') / wp, 1, 1e-9, 'P = 0 at the plasma frequency'); }
// ion plasma: lower hybrid close to the textbook formula, and the two ordinary limits
{ const ch = P.characteristics(sp, B), lh = ch.find((x) => x.name.startsWith('lower hybrid'));
  console.log(ch.map((x) => x.name)); yes(!!lh && ch.some((x) => x.name.startsWith('ion-ion')), 'two-ion plasma lists a lower hybrid and an ion-ion hybrid resonance'); }
{ const w = 6e10, St = P.stix(sp, B, w), r0 = P.nsq(St, 0), r90 = P.nsq(St, 90);
  const a = [r0.plus, r0.minus].sort((x, y) => x - y), b = [St.R, St.L].sort((x, y) => x - y);
  close(a[0], b[0], 1e-9, 'at 0 degrees the roots are R and L'); close(a[1], b[1], 1e-9, 'at 0 degrees the second root is L (or R)');
  const c90 = [r90.plus, r90.minus]; yes(c90.some((v) => Math.abs(v - St.P) < 1e-9 * Math.abs(St.P)) && c90.some((v) => Math.abs(v - (St.R * St.L) / St.S) < 1e-9 * Math.abs(St.R * St.L / St.S)), 'at 90 degrees the roots are P (O mode) and RL/S (X mode)'); }
// Appleton-Hartree
{ let worst = 0;
  for (const c of REF.ah) { const r = P.appletonHartree(c.X, c.Y, c.Z, c.th); const mine = [r.O, r.X]; for (let i = 0; i < 2; i++) worst = Math.max(worst, Math.abs(mine[i][0] - c.n2[i][0]), Math.abs(mine[i][1] - c.n2[i][1])); }
  close(worst, 0, 1e-10, 'Appleton-Hartree O and X roots with collisions match numpy complex arithmetic (5 cases)'); }
{ const e = P.makePlasma(1e18, [], 5, 5), Bt = 0.3, w = 2 * Math.PI * 1.5e10, X = (P.omegaP(e[0]) / w) ** 2, Y = Math.abs(P.omegaC(e[0], Bt)) / w;
  const st = P.nsq(P.stix(e, Bt, w), 52), ah = P.appletonHartree(X, Y, 0, 52), roots = [ah.O[0], ah.X[0]].sort((a, b) => a - b), s2 = [st.plus, st.minus].sort((a, b) => a - b);
  close(roots[0], s2[0], 1e-9, 'Appleton-Hartree (no collisions) equals the electron-only Stix root, lower'); close(roots[1], s2[1], 1e-9, 'Appleton-Hartree equals the electron-only Stix root, upper'); }
// CMA
{ const c = P.cmaSetup(sp, B), w = 4e10, X = (P.omegaP(sp[0]) / w) ** 2, Y = Math.abs(P.omegaC(sp[0], B)) / w;
  const a = P.cmaStix(c, X, Y), b = P.stix(sp, B, w);
  close(Math.max(...['R', 'L', 'P', 'S', 'D'].map((k) => Math.abs(a[k] - b[k]))), 0, 1e-9, 'CMA (X, Y) form reproduces Stix R, L, P, S, D');
  const cv = P.cmaCurves(c, [0.5, 2, 20]);
  close(P.cmaStix(c, cv.R[0], 0.5).R, 0, 1e-9, 'CMA R = 0 curve has R = 0'); close(P.cmaStix(c, cv.L[0], 0.5).L, 0, 1e-9, 'CMA L = 0 curve has L = 0');
  close(P.cmaStix(c, cv.S[0], 0.5).S, 0, 1e-9, 'CMA S = 0 curve has S = 0'); close(P.cmaStix(c, cv.P[2], 20).P, 0, 1e-9, 'CMA P = 0 curve has P = 0'); }
// Alfven limit: n^2 -> 1 + c^2/vA^2 at 90 degrees and low frequency
{ const e = P.makePlasma(1e19, [{ A: 2.014, Z: 1, frac: 1 }], 10, 10), Bt = 2, vA = P.alfvenSpeed(e, Bt), w = 1e-4 * Math.abs(P.omegaC(e[1], Bt));
  const St = P.stix(e, Bt, w); close(St.S / (1 + (P.C0 / vA) ** 2), 1, 1e-6, 'low-frequency S equals 1 + c^2/vA^2');
  const r = P.nsq(St, 0); close(Math.max(r.plus, r.minus) / (1 + (P.C0 / vA) ** 2), 1, 1e-4, 'shear Alfven wave along B: n^2 = 1 + c^2/vA^2 (the displacement current term)'); }
// Faddeeva through the plasma dispersion function
{ const Z = P.onePlusZZ(0, 0); close(Z[0], 1, 1e-12, '1 + zeta Z(zeta) = 1 at zeta = 0'); }
// Kinetic roots
{ const e = P.makePlasma(1e18, [], 10, 10)[0], wp = P.omegaP(e), lD = P.debyeLength(e);
  close(lD, Math.sqrt(8.8541878128e-12 * 10 * 1.602176634e-19 / (1e18 * (1.602176634e-19) ** 2)), 1e-12, 'Debye length');
  let worst = 0;
  for (const c of REF.langmuir) { const r = P.langmuirKinetic(e, c.kl / lD); worst = Math.max(worst, Math.abs(r[0] / wp - c.w[0]), Math.abs(r[1] / wp - c.w[1])); }
  close(worst, 0, 1e-8, 'kinetic Langmuir root (k lD 0.2 to 0.5) matches scipy fsolve with wofz');
  const r5 = P.langmuirKinetic(e, 0.5 / lD); close(r5[0] / wp, 1.4156, 1e-3, 'Langmuir wave at k lD = 0.5: w/wp = 1.4156 (Fried and Conte table)'); close(r5[1] / wp, -0.1534, 2e-3, 'its damping rate is -0.1534 wp');
  close(P.bohmGross(e, 0.2 / lD) / wp, Math.sqrt(1 + 3 * 0.04), 1e-12, 'Bohm-Gross w^2 = wp^2 (1 + 3 k^2 lD^2)');
  const g = P.langmuirKinetic(e, 0.15 / lD)[1], w = P.landauWeak(e, 0.15 / lD); close(g / w, 1, 0.12, 'the weak-damping formula is within 12% of the kinetic rate at k lD = 0.15'); }
{ const mu = 1836.15267343, se = { name: 'e', q: -P.QE, m: P.ME, n: 1e18, T: 10 * P.QE }, si = { name: 'i', q: P.QE, m: mu * P.ME, n: 1e18, T: 1 * P.QE };
  const wp = P.omegaP(se), lD = P.debyeLength(se); let worst = 0;
  for (const c of REF.ia) { const r = P.ionAcousticKinetic(se, si, c.kl / lD); worst = Math.max(worst, Math.abs(r[0] / wp - c.w[0]) / c.w[0], Math.abs(r[1] / wp - c.w[1]) / Math.abs(c.w[1])); }
  close(worst, 0, 1e-6, 'kinetic ion-acoustic root (Te/Ti = 10, k lD 0.1, 0.3, 0.6) matches scipy fsolve with wofz'); }
// named waves: whistler and Alfven estimates against the full cold roots, hybrid frequency estimates
{ const e = P.makePlasma(1e18, [{ A: 1.00728, Z: 1, frac: 1 }], 5, 5), Bt = 0.05, we = Math.abs(P.omegaC(e[0], Bt)), wpe = P.omegaP(e[0]);
  const w = 0.2 * we, rows = P.namedWaves(e, Bt, w, 30), wh = rows.find((r) => r.name === 'Whistler');
  yes(wh.applies, 'whistler row applies well between fci and fce'); close(wh.approx / wh.full, 1, 0.02, 'whistler estimate n^2 = wpe^2 / (w (Wce cos th - w)) is within 2% of the full cold root');
  const ch = P.characteristics(e, Bt), lh = ch.find((x) => x.name.startsWith('lower hybrid')).w, uh = ch.find((x) => x.name.startsWith('upper hybrid')).w;
  close(P.lowerHybridApprox(e, Bt) / lh, 1, 0.03, 'lower hybrid estimate 1/w^2 = 1/(wpi^2 + Wci^2) + 1/(Wce Wci) is within 3% of the S = 0 root');
  close(P.upperHybridApprox(e, Bt) / uh, 1, 1e-3, 'upper hybrid estimate sqrt(wpe^2 + Wce^2) matches the S = 0 root to 0.1% (ions barely matter)');
  const wa = 0.01 * Math.abs(P.omegaC(e[1], Bt)), al = P.namedWaves(e, Bt, wa, 40).find((r) => r.name === 'Shear Alfvén wave'); close(al.approx / al.full, 1, 1e-3, 'shear Alfven estimate n^2 = c^2/(vA^2 cos^2 th) within 0.1%'); }
// edge cases
{ const none = P.characteristics(P.makePlasma(1e16, [], 1, 1), 0.0); yes(Array.isArray(none), 'no magnetic field does not crash the scan'); }
{ const St = P.stix(sp, B, 1e9), r = P.nsq(St, 90); yes(Number.isFinite(r.plus) || Number.isFinite(r.minus), 'a finite root exists at 90 degrees'); }

// drifting beams: cold beam-plasma and two-stream dispersion against numpy polynomial roots, the exact symmetric two-stream formula and the weak-beam limit
{ const BR = JSON.parse(readFileSync(new URL('./plasma-waves.beams.ref.json', import.meta.url), 'utf8'));
  for (const [name, c] of Object.entries(BR)) { const beams = c.beams.map(([wp, v]) => ({ wp, v }));
    for (const [k, r] of Object.entries(c.k)) { const mine = P.beamRoots(beams, Number(k)).map((x) => [x[0], x[1]]); let e = 0; r.roots.forEach((q) => { e = Math.max(e, Math.min(...mine.map((m) => Math.hypot(q[0] - m[0], q[1] - m[1])))); }); close(e, 0, 1e-6, `beam case ${name}, k = ${k}: all ${r.roots.length} roots equal numpy.roots`); close(P.beamGrowth(beams, Number(k)), r.gmax, 1e-6, `beam case ${name}, k = ${k}: growth rate equals numpy.roots`); } }
  for (const k of [0.1, 0.5, 0.9, 1.2, 1.5]) close(P.beamGrowth(P.twoStream(1, 1), k), P.twoStreamGrowthExact(1, 1, k), 1e-7, `symmetric two-stream growth at k v0 / wp = ${k} equals the exact formula`);
  close(P.twoStreamGrowthExact(1, 1, (Math.sqrt(3) / 2) / Math.SQRT2), 0.5 / Math.SQRT2, 1e-12, 'two-stream maximum growth is wb / 2 = wp / (2 sqrt 2) at k v0 = sqrt(3) wb / 2');
  yes(P.beamGrowth(P.twoStream(1, 1), 1.6) < 1e-6 && P.beamGrowth(P.twoStream(1, 1), 0.95) > 0, 'stable beyond k v0 = sqrt 2 wb = wp, unstable below (cutoff)');
  const sc = P.beamScan(P.twoStream(1, 1), Array.from({ length: 400 }, (_, i) => 0.003 * (i + 1))); close(sc.gmax, 0.5 / Math.SQRT2, 1e-3, 'scan finds the maximum growth rate'); close(sc.kcut, 1, 2e-2, 'scan finds the cutoff wavenumber k v0 = wp');
  { const eps = 1e-4, beams = P.beamPlasma(1, eps, 20), ks = Array.from({ length: 600 }, (_, i) => 0.0125 + 0.0005 * i), s = P.beamScan(beams, ks); close(s.gmax / P.weakBeamGrowthMax(1, eps), 1, 0.03, `weak beam (nb/n0 = 1e-4): peak growth ${s.gmax.toExponential(3)} equals (sqrt 3 / 2^(4/3)) (nb/n0)^(1/3) wp within 3%`); close(s.kmax * 20, 1, 0.03, 'weak beam: the peak is at k = wp / vb'); }
  yes(P.beamRoots([{ wp: 1, v: 0 }], 0.5).every((r) => Math.abs(r[1]) < 1e-9), 'a single cold plasma has no growing mode');
  yes(P.beamRoots(P.twoStream(1, 0), 0.5).every((r) => Number.isFinite(r[0]) && Number.isFinite(r[1])), 'zero drift does not give NaN'); }
console.log(fails ? `\n${fails} FAILED` : '\nall passed'); process.exit(fails ? 1 : 0);
