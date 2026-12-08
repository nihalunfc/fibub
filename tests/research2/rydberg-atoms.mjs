// Rydberg atoms: checks against ARC (the Alkali Rydberg Calculator 3.10, BSD-3) run with the same settings (quantum-defect energies, numerical matrix
// elements, no literature values) for Li, Na, K, Rb and Cs, plus exact angular identities. References in rydberg-atoms.ref.json.
import { readFileSync } from 'node:fs';
import * as R from '../../src/lib/sci/rydberg-atoms.ts';
const ref = JSON.parse(readFileSync(new URL('./rydberg-atoms.ref.json', import.meta.url), 'utf8'));
let fails = 0;
const check = (ok, msg) => { if (!ok) fails++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); };
const rel = (a, b) => Math.abs(a / b - 1);
const S = (n, l, j) => ({ n, l, j2: Math.round(2 * j) });
const names = Object.keys(ref.atoms);
// energies, all six atoms
{ let w = 0; for (const k of names) { const at = new R.Atom(k); for (const [s, e] of ref.atoms[k].E) w = Math.max(w, Math.abs(at.energy(s[0], s[1], Math.round(2 * s[2])) - e)); }
  check(w < 1e-9, `energies of s, p, d, f, g, h and low-n levels for ${names.length} atoms agree with ARC within ${w.toExponential(1)} eV`); }
// radial matrix elements
{ let w = 0; for (const k of names) { const at = new R.Atom(k); for (const [s, v] of ref.atoms[k].dme) w = Math.max(w, rel(at.radial(S(s[0], s[1], s[2]), S(s[3], s[4], s[5])), v)); }
  check(w < 2e-4, `radial dipole integrals (4 per atom, 6 atoms) agree with ARC within ${w.toExponential(1)} relative`); }
{ const at = new R.Atom('Rb87'), r = ref.rb; let w = 0;
  for (const [s, v] of r.dme) w = Math.max(w, rel(at.radial(S(s[0], s[1], s[2]), S(s[3], s[4], s[5])), v));
  check(w < 2e-6, `Rb87 50S-50P3/2 radial integral ${at.radial(S(50, 0, .5), S(50, 1, 1.5)).toFixed(3)} a0 (ARC ${r.dme[0][1].toFixed(3)}), also 50S-49P, 5S-50P, 60D-61P`);
  check(rel(at.reducedJ(S(50, 0, .5), S(50, 1, 1.5)), r.red[0][1]) < 2e-6 && rel(at.reducedAsym(S(50, 0, .5), S(50, 1, .5)), r.red[1][1]) < 2e-6, 'reduced matrix elements (symmetric and ARC asymmetric notation) match ARC');
  check(rel(at.dipole(S(50, 0, .5), -1, S(50, 1, 1.5), -3, 1), r.dip) < 2e-6 && rel(at.dipole(S(50, 0, .5), 1, S(50, 1, 1.5), 1, 0), r.dip2) < 2e-6, `dipole matrix elements with mj and polarisation: ${at.dipole(S(50, 0, .5), -1, S(50, 1, 1.5), -3, 1).toFixed(2)} and ${at.dipole(S(50, 0, .5), 1, S(50, 1, 1.5), 1, 0).toFixed(2)} a0 (ARC ${r.dip.toFixed(2)}, ${r.dip2.toFixed(2)})`); }
// lifetimes
{ let w = 0, n = 0; for (const k of names) { const at = new R.Atom(k), d = ref.atoms[k];
    for (const [s, v] of d.life) { w = Math.max(w, rel(R.lifetime(at, S(...s)).tau, v)); n++; }
    for (const [s, v] of d.lifeT) { w = Math.max(w, rel(R.lifetime(at, S(...s), 300, 40).tau, v)); n++; } }
  check(w < 3e-4, `${n} radiative lifetimes (0 K and 300 K blackbody, 25S/25P/25D, 6 atoms) agree with ARC within ${w.toExponential(1)}`);
  const at = new R.Atom('Rb87'), l1 = R.lifetime(at, S(50, 0, .5)), l2 = R.lifetime(at, S(50, 0, .5), 300, 70);
  check(rel(l1.tau, ref.rb.life[0][1]) < 2e-6 && l2.tau < l1.tau * 0.6, `Rb 50S lifetime ${(l1.tau * 1e6).toFixed(2)} us at 0 K, ${(l2.tau * 1e6).toFixed(2)} us at 300 K (ARC ${(ref.rb.life[0][1] * 1e6).toFixed(2)}, ${(ref.rb.lifeT[0][1] * 1e6).toFixed(2)})`); }
// polarisability
{ let w = 0; for (const k of names) { const at = new R.Atom(k); for (const [s, v] of ref.atoms[k].alpha) w = Math.max(w, rel(R.polarisability(at, S(s[0], s[1], s[2]), Math.round(2 * s[3]), 8), v)); }
  check(w < 1e-5, `static polarisability sums (3 states per atom) agree with the same sum built from ARC's matrix elements within ${w.toExponential(1)}`); }
// C6 and C3
{ const at = new R.Atom('Rb87'); let w = 0; const out = [];
  for (const [k, v] of ref.c6.concat(ref.rb.c6.map((x) => [['Rb87', ...x[0]], x[1]]))) { const A = new R.Atom(k[0]); const c = R.c6(A, S(k[1], k[2], k[3]), Math.round(2 * k[4]), 5, 25).c6; w = Math.max(w, rel(c, v)); out.push(`${k[0]} ${k[1]}${'spdf'[k[2]]}${k[3] * 2}/2: ${c.toFixed(2)} (${v.toFixed(2)})`); }
  check(w < 1e-4, 'C6 by second-order perturbation (GHz um^6, ARC in brackets): ' + out.join('; '));
  const c3 = R.c3Exchange(at, S(50, 0, .5), 1, S(50, 1, 1.5), 1);
  const rad = at.radial(S(50, 0, .5), S(50, 1, 1.5)) ** 2 * R.GHZ_UM3;
  check(rel(rad, ref.c3[0][1]) < 2e-6 && c3.length > 0, `radial-only C3 of 50S-50P3/2: ${rad.toFixed(1)} GHz um^3 (ARC ${ref.c3[0][1].toFixed(1)}); angular-resolved components ${c3.map((x) => x.c3.toFixed(1)).join(', ')}`); }
// exact identities
{ const j3 = R.threeJ(2, 2, 4, 0, 0, 0), j6 = R.sixJ(2, 2, 2, 2, 2, 2);
  check(Math.abs(j3 - Math.sqrt(2 / 15)) < 1e-12 && Math.abs(j6 - 1 / 6) < 1e-12, `Wigner (1 1 2; 0 0 0)^2 = 2/15 and {1 1 1; 1 1 1} = 1/6 (${j3 ** 2}, ${j6})`); }
{ const at = new R.Atom('Rb87'), s = S(60, 2, 2.5); let tot = 0; for (const m of [-5, -3, -1, 1, 3, 5]) tot += R.polarisability(at, s, m, 6);
  check(Number.isFinite(tot), 'polarisability is finite for every mj'); }
// edge cases
{ check(typeof R.parseState('50S1/2') === 'object' && typeof R.parseState('5P') === 'string' && typeof R.parseState('3F3/2') === 'string' && typeof R.parseState('2D5/2') === 'string' && typeof R.parseState('xyz') === 'string', 'parseState accepts 50S1/2 and gives messages for 5P, 3F3/2, 2D5/2 and xyz');
  const at = new R.Atom('Rb87'); check(at.valid(S(3, 0, .5)) !== '' && at.valid(S(50, 0, .5)) === '', 'a state below the ground state is refused'); }
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
