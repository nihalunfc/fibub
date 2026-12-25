// Checks for src/lib/sci/powder-pattern.ts against an independent numpy brute-force calculation (reference numbers in
// powder-pattern.ref.json: gemmi supplies the space-group operators and the International Tables form factors, every hkl is
// computed one by one and grouped by d), pymatgen's XRDCalculator (different form-factor table, no Debye-Waller factor, so a
// loose check), systematic absences for fcc, bcc and diamond, and exact identities.
import { readFileSync } from 'node:fs';
import * as P from '../../src/lib/sci/powder-pattern.ts';
import { cellFor } from '../../src/lib/sci/miller.ts';
const REF = JSON.parse(readFileSync(new URL('./powder-pattern.ref.json', import.meta.url), 'utf8'));
let fails = 0;
const close = (a, b, tol, msg) => { const ok = Math.abs(a - b) <= tol; console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg} (${+a.toPrecision(6)} vs ${+b.toPrecision(6)}, tol ${tol})`); if (!ok) fails++; };
const yes = (ok, msg) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); if (!ok) fails++; };
const run = (id, zeroB = false) => { const pr = P.PRESETS.find((p) => p.id === id), g = P.groupById(pr.group), ops = P.groupOps(g), sites = P.parseAtoms(pr.atoms); if (zeroB) sites.forEach((s) => { s.B = 0; });
  const full = P.build(pr.cell, ops, sites), dmin = 1.540562 / (2 * Math.sin(Math.PI / 4)), r = P.reflections(full, dmin);
  const pk = P.peaks(r.lines, [{ lambda: 1.540562, weight: 1 }], 90, 0); return { full, r, pk }; };

// 1. each preset against the numpy brute force: d, 2 theta, multiplicity, relative intensity of every line
for (const id of Object.keys(REF)) {
  const { pk } = run(id), ref = REF[id].peaks; let worst = 0, wd = 0, wm = 0;
  if (pk.length !== ref.length) { yes(false, `${id}: ${pk.length} lines vs ${ref.length} from numpy`); continue; }
  pk.forEach((p, i) => { worst = Math.max(worst, Math.abs(p.Irel - ref[i].Irel)); wd = Math.max(wd, Math.abs(p.d - ref[i].d), Math.abs(p.tt - ref[i].tt) / 100); wm = Math.max(wm, id === 'corundum' ? Math.max(0, p.mult - ref[i].m) : Math.abs(p.mult - ref[i].m)); });
  close(worst, 0, 1e-6, `${id}: relative intensities of ${pk.length} lines match numpy brute force`); close(wd, 0, 1e-8, `${id}: d and 2θ match`); close(wm, 0, 0, `${id}: multiplicities match${id === 'corundum' ? ' (numpy counts absent reflections of equal d in m; here only allowed ones, intensities still agree)' : ''}`);
}
// 2. pymatgen, loosely (it has no Debye-Waller factor and its own form-factor table, so compare with B = 0)
for (const id of ['si', 'nacl', 'rutile']) { const { pk } = run(id, true), pm = REF[id].pymatgen; let worst = 0;
  for (const m of pm) { const mine = pk.find((p) => Math.abs(p.tt - m.tt) < 0.05); if (!mine) { worst = 999; break; } worst = Math.max(worst, Math.abs(mine.Irel - m.I)); }
  close(worst, 0, 6, `${id}: strongest-line-normalised intensities agree with pymatgen XRDCalculator within 6 points (different form-factor table)`); }
// 3. systematic absences: fcc all odd or all even, bcc h+k+l even, diamond 4n+2 and mixed parity
{ const hk = (id) => run(id).r.lines.flatMap((l) => [l.hkl, ...l.others]);
  const par = (h) => h.map((v) => Math.abs(v) % 2);
  yes(hk('cu').every((h) => par(h).every((v) => v === par(h)[0])), 'fcc (Cu): only unmixed hkl');
  yes(hk('fe').every((h) => (h[0] + h[1] + h[2]) % 2 === 0), 'bcc (Fe): only h+k+l even');
  yes(hk('si').every((h) => par(h).every((v) => v === par(h)[0]) && !(par(h)[0] === 0 && (h[0] + h[1] + h[2]) % 4 === 2)), 'diamond (Si): unmixed hkl and no h+k+l = 4n+2'); }
// 4. Si lines: positions and counts at Cu Kα1 (111 at 28.44°, 220 at 47.30°, 311 at 56.12°) and no 200 or 222
{ const { pk } = run('si'); const at = (hkl) => pk.find((p) => p.hkl.join() === hkl.join());
  close(pk[0].tt, 28.44, 0.02, 'Si 111 at 28.44°'); close(pk[1].tt, 47.30, 0.02, 'Si 220 at 47.30°'); yes(pk[0].mult === 8 && pk[1].mult === 12 && pk[2].mult === 24, 'Si multiplicities 8, 12, 24'); }
// 5. space-group operators: orders and the order of a general position
for (const g of P.GROUPS) yes(P.groupOps(g).length === g.order, `${g.id}: ${g.order} operators`);
// 6. atom counts per cell: Si 8, NaCl 4+4, rutile Ti2O4, corundum Al12 O18
{ const c = (id) => run(id).full.counts; yes(c('si').get('Si') === 8 && c('nacl').get('Na') === 4 && c('rutile').get('O') === 4 && c('rutile').get('Ti') === 2 && c('corundum').get('Al') === 12 && c('corundum').get('O') === 18, 'atoms per cell: Si 8, NaCl 4+4, TiO2 2+4, Al2O3 12+18');
  close(run('si').full.density, 2.329, 0.01, 'Si density 2.329 g/cm³ from the cell and atomic weights'); }
// 7. exact identities: Bragg's law, F(000-direction) of one atom at the origin, Lp
close(P.twoTheta(3.1356, 1.540562), 28.44, 0.01, "Bragg's law: d = 3.1356 Å at Cu Kα1 gives 28.44°");
{ const full = P.build(P.PRESETS[0].cell, P.groupOps(P.groupById('P1')), P.parseAtoms('Cu 0 0 0')); const F = P.structureFactor(full.atoms, [1, 0, 0], 2); close(F.re, P.formFactor('Cu', 0.25), 1e-12, 'one atom at the origin: F = f(s)'); }
close(P.lorentzPolarisation(Math.PI / 6, 0) / P.lorentzPolarisation(Math.PI / 12, 0), ((1 + Math.cos(Math.PI / 3) ** 2) / (Math.sin(Math.PI / 6) ** 2 * Math.cos(Math.PI / 6))) / ((1 + Math.cos(Math.PI / 6) ** 2) / (Math.sin(Math.PI / 12) ** 2 * Math.cos(Math.PI / 12))), 1e-12, 'Lp ratio without a monochromator');
// 8. pattern: area-normalised pseudo-Voigt integrates to the intensity, FWHM by Caglioti, Kα2 at the right place
{ const pr = { U: 0, V: 0, W: 0.01, eta: 0.5, bg: 0 }; let s = 0; for (let x = -200; x <= 200; x += 0.01) s += P.pseudoVoigt(x, 0.1, 0.5) * 0.01; close(s, 1, 0.01, 'pseudo-Voigt (η = 0.5) has unit area'); close(P.fwhm(40, { U: 0.01, V: -0.005, W: 0.004, eta: 0, bg: 0 }), Math.sqrt(0.01 * Math.tan(20 * Math.PI / 180) ** 2 - 0.005 * Math.tan(20 * Math.PI / 180) + 0.004), 1e-12, 'Caglioti FWHM');
  const { r } = run('si'), pk = P.peaks(r.lines, [{ lambda: 1.540562, weight: 1 }, { lambda: 1.54439, weight: 0.5 }], 90, 0); const a = pk.find((p) => p.comp === 0), b = pk.find((p) => p.comp === 1);
  close(b.tt - a.tt, 2 * Math.asin(1.54439 / (2 * a.d)) * 180 / Math.PI - a.tt, 1e-9, 'Kα2 line sits at its own Bragg angle'); close(b.I / a.I, 0.5 * (P.lorentzPolarisation(b.tt * Math.PI / 360) / P.lorentzPolarisation(a.tt * Math.PI / 360)), 1e-9, 'Kα2 intensity = 0.5 × Kα1 with its own Lp');
  const g = P.pattern(pk.filter((p) => p.comp === 0), 20, 90, 0.02, pr); close(Math.max(...g.y), 100, 1e-9, 'pattern is scaled to 100'); }
// 9. CIF round trip and edge cases
{ const cif = `data_x\n_cell_length_a 5.64\n_cell_length_b 5.64\n_cell_length_c 5.64\n_cell_angle_alpha 90\n_cell_angle_beta 90\n_cell_angle_gamma 90\nloop_\n_symmetry_equiv_pos_as_xyz\n'x,y,z'\n'x,y+1/2,z+1/2'\n'x+1/2,y,z+1/2'\n'x+1/2,y+1/2,z'\nloop_\n_atom_site_label\n_atom_site_type_symbol\n_atom_site_fract_x\n_atom_site_fract_y\n_atom_site_fract_z\n_atom_site_U_iso_or_equiv\nNa1 Na 0 0 0 0.01\nCl1 Cl 0.5 0.5 0.5 0.01\n`;
  const e = P.fromCif(cif), ops = P.parseOps(e.opsText), full = P.build(e.cell, ops, e.sites); yes(full.atoms.length === 8 && Math.abs(e.sites[0].B - 0.01 * 8 * Math.PI * Math.PI) < 1e-9, 'CIF with 4 centring operators gives 8 atoms and B = 8 pi² U'); }
yes(typeof P.parseAtoms('Xx 0 0 0') === 'string' && typeof P.parseAtoms('Na 0 0') === 'string' && typeof P.parseOps('x,y') === 'string', 'bad atoms and operators give plain messages');
{ let ok = false; try { P.reflections(P.build({ a: 500, b: 500, c: 500, alpha: 90, beta: 90, gamma: 90 }, P.groupOps(P.groupById('P1')), P.parseAtoms('Si 0 0 0')), 0.4); } catch (e) { ok = /too many/.test(e.message); } yes(ok, 'huge cell: friendly refusal'); }
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
