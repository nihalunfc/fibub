// Atomic structure: checks against an independent scipy implementation (finer grid, sparse shift-invert eigensolver, different mixing; references in
// atomic-structure.ref.json), exact hydrogenic eigenvalues, the virial theorem, the NIST LDA total energies of He, Ne and Ar (Kotochigova et al. 1997),
// Clementi-Roetti Hartree-Fock energies as a sanity bound, textbook Slater's-rule values and NIST first ionisation energies.
import { readFileSync } from 'node:fs';
import * as A from '../../src/lib/sci/atomic-structure.ts';
const R = JSON.parse(readFileSync(new URL('./atomic-structure.ref.json', import.meta.url), 'utf8'));
let fails = 0;
const check = (ok, msg) => { if (!ok) fails++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); };
const near = (a, b, tol) => Math.abs(a - b) <= tol;
const X = (a) => ({ kind: 'xa', alpha: a }), LDA = { kind: 'lda' };
const solve = (Z, f, q = 0) => { const s = A.solveIon(Z, q, { func: f }); if (typeof s === 'string') throw new Error(s); return s; };
// hydrogenic levels from the radial solver
{ const g = A.makeGrid(1, 0.008), V = Float64Array.from(g.r, (r) => -1 / r); let w = 0;
  for (const [n, l] of [[1, 0], [2, 0], [3, 0], [2, 1], [3, 1], [3, 2]]) { const s = A.radialState(g, V, l, n - l - 1, 1); w = Math.max(w, Math.abs(s.e / (-0.5 / (n * n)) - 1)); }
  check(w < 2e-4, `radial solver: hydrogen 1s 2s 3s 2p 3p 3d energies -1/(2n^2) within ${(w * 100).toExponential(1)} %`);
  const g10 = A.makeGrid(10, 0.008), V10 = Float64Array.from(g10.r, (r) => -10 / r), s10 = A.radialState(g10, V10, 0, 0, 10);
  check(Math.abs(s10.e / -50 - 1) < 2e-4, `Z = 10 hydrogenic 1s: ${s10.e.toFixed(4)} Ha (exact -50)`);
  const s1 = A.radialState(g, V, 0, 0, 1); let rm = 0; for (let i = 0; i < g.n; i++) rm += s1.z[i] ** 2 * g.h * g.r[i]; check(Math.abs(rm - 1.5) < 2e-4, `hydrogen 1s mean radius ${rm.toFixed(4)} bohr (exact 1.5)`); }
// total energies against the scipy implementation
{ const he = solve(2, X(2 / 3)); check(near(he.energy, R.He_x.E, 3e-5) && near(he.orbitals[0].e, R.He_x.eps[0], 2e-4), `He, X-alpha 2/3: E = ${he.energy.toFixed(5)} Ha (scipy ${R.He_x.E.toFixed(5)}), eps(1s) = ${he.orbitals[0].e.toFixed(4)} (${R.He_x.eps[0].toFixed(4)})`);
  const ne = solve(10, X(2 / 3)); check(near(ne.energy, R.Ne_x.E, 6e-4) && ne.orbitals.every((o, i) => near(o.e, R.Ne_x.eps[i], 2e-3)), `Ne, X-alpha 2/3: E = ${ne.energy.toFixed(4)} Ha (scipy ${R.Ne_x.E.toFixed(4)}), three orbital energies`);
  const ar = solve(18, X(0.7)); check(near(ar.energy, R.Ar_a07.E, 1e-3) && ar.orbitals.every((o, i) => near(o.e, R.Ar_a07.eps[i], 3e-3)), `Ar, X-alpha 0.7: E = ${ar.energy.toFixed(4)} Ha (scipy ${R.Ar_a07.E.toFixed(4)}), five orbital energies`);
  check(Math.abs(ar.energy / -526.8175 - 1) < 0.003, `Ar X-alpha 0.7 is within 0.3 % of the Hartree-Fock energy -526.8175 Ha (${(100 * (ar.energy / -526.8175 - 1)).toFixed(3)} %)`);
  const nl = solve(10, LDA); check(near(nl.energy, R.Ne_lda.E, 6e-4), `Ne, LDA: E = ${nl.energy.toFixed(4)} Ha (scipy ${R.Ne_lda.E.toFixed(4)})`);
  const fe = solve(26, X(1)); check(near(fe.energy, R.Fe_a1.E, 5e-3) && fe.converged, `Fe (open 3d shell, fractional occupation), X-alpha 1: E = ${fe.energy.toFixed(3)} Ha (scipy ${R.Fe_a1.E.toFixed(3)})`); }
// NIST LDA total energies
{ const he = solve(2, LDA), ne = solve(10, LDA), ar = solve(18, LDA);
  check(near(he.energy, -2.834836, 5e-5) && near(ne.energy, -128.233481, 1e-3) && near(ar.energy, -525.946189, 1.5e-3), `LDA total energies He ${he.energy.toFixed(5)}, Ne ${ne.energy.toFixed(4)}, Ar ${ar.energy.toFixed(4)} vs NIST -2.834836, -128.233481, -525.946189`); }
// virial theorem for exchange-only potentials
{ const v = [2, 10, 18, 26].map((Z) => solve(Z, X(2 / 3)).virial); check(v.every((x) => Math.abs(x - 1) < 1e-4), `virial ratio -(Vne + EH + Ex) / 2T = 1 for He, Ne, Ar, Fe: ${v.map((x) => x.toFixed(6)).join(', ')}`); }
// density and Latter tail
{ const s = solve(10, X(2 / 3)); let t = 0; for (let i = 0; i < s.grid.n; i++) t += s.D[i] * s.grid.h; check(Math.abs(t - 10) < 1e-9, 'the density integrates to N = 10');
  const L = A.solveIon(10, 0, { func: X(2 / 3), latter: true }); check(Math.abs(L.zeff(40) - 1) < 1e-6 && s.zeff(40) < 0.05 && Math.abs(L.orbitals[2].e) > Math.abs(s.orbitals[2].e), `Latter tail: Z_eff(40 bohr) = ${L.zeff(40).toFixed(6)} (1 for a neutral atom; ${s.zeff(40).toFixed(4)} without), 2p energy ${s.orbitals[2].e.toFixed(3)} to ${L.orbitals[2].e.toFixed(3)} Ha`); }
// configurations
check(A.configString(A.neutralConfig(26)) === '1s2 2s2 2p6 3s2 3p6 3d6 4s2' && A.configString(A.neutralConfig(24)) === '1s2 2s2 2p6 3s2 3p6 3d5 4s1' && A.configString(A.neutralConfig(29)) === '1s2 2s2 2p6 3s2 3p6 3d10 4s1' && A.configString(A.ionConfig(26, 2)) === '1s2 2s2 2p6 3s2 3p6 3d6' && A.configString(A.ionConfig(8, 0)) === '1s2 2s2 2p4', 'configurations: Fe, Cr and Cu exceptions, Fe2+ loses 4s first, O');
{ const c = A.parseConfig('[Ne] 3s2 3p4'); check(Array.isArray(c) && A.electronCount(c) === 16 && typeof A.parseConfig('2d3') === 'string' && typeof A.parseConfig('1s3') === 'string' && typeof A.parseConfig('3p x') === 'string', 'configuration text: [Ne] 3s2 3p4 has 16 electrons; bad subshells give messages'); }
// Slater's rules
{ const z = (Zn, cfg, n, l) => A.slater(Zn, cfg).find((r) => r.n === n && r.l === l);
  check(near(z(11, A.neutralConfig(11), 3, 0).zstar, 2.2, 1e-12) && near(z(26, A.neutralConfig(26), 3, 2).zstar, 6.25, 1e-12) && near(z(26, A.neutralConfig(26), 4, 0).zstar, 3.75, 1e-12) && near(z(6, A.neutralConfig(6), 2, 1).zstar, 3.25, 1e-12) && near(z(2, A.neutralConfig(2), 1, 0).zstar, 1.7, 1e-12) && near(z(29, A.neutralConfig(29), 4, 0).zstar, 3.7, 1e-12), "Slater's rules: Na 3s 2.20, Fe 3d 6.25, Fe 4s 3.75, C 2p 3.25, He 1s 1.70, Cu 4s 3.70");
  const r = z(11, A.neutralConfig(11), 3, 0); check(near(r.energy, -(2.2 ** 2) / 18, 1e-12) && near(r.radius, (7 * 3) / (2 * 2.2), 1e-12), "Slater orbital energy -Z*^2 / 2 n*^2 and radius (2n* + 1) n* / 2Z* for Na 3s"); }
// ionisation energies against NIST
{ const o = { func: LDA }; const ie = (Z) => A.ionisation(solve(Z, LDA), o);
  const ok = [[11, 0.5], [19, 0.5], [18, 0.8], [36, 0.8], [10, 1.5], [3, 0.5]].every(([Z, tol]) => near(ie(Z).scf, A.IE_EXP[Z], tol));
  check(ok, 'LDA self-consistent ionisation energies (Delta SCF) of Li, Na, K, Ne, Ar, Kr agree with NIST within 0.5 to 1.5 eV: ' + [3, 11, 19, 10, 18, 36].map((Z) => `${A.SYMBOLS[Z]} ${ie(Z).scf.toFixed(2)} (${A.IE_EXP[Z]})`).join(', '));
  check(ie(1).scf > 11 && ie(1).scf < 13.6, `hydrogen: restricted LDA gives ${ie(1).scf.toFixed(2)} eV, below the exact 13.60 eV (self-interaction)`);
  const x = A.ionisation(solve(10, LDA), o); check(x.koopmans < x.scf - 5, `Koopmans-like -eps(HOMO) = ${x.koopmans.toFixed(2)} eV is far below Delta SCF ${x.scf.toFixed(2)} eV for local functionals`); }
// edge cases
check(typeof A.solveIon(37, 0, { func: LDA }) === 'string' && typeof A.solveIon(6, 6, { func: LDA }) === 'string' && typeof A.solveIon(6, -1, { func: LDA }) === 'string' && typeof A.solveAtom(4, A.parseConfig('1s2 2s2'), { func: LDA }) !== 'string' && typeof A.solveAtom(2, A.parseConfig('1s2 2s1'), { func: LDA }) === 'string', 'edge: Z = 37, charge 6 on carbon, a negative charge and too many electrons each give a message');
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
