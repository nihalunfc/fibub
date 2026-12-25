// Checks for src/lib/sci/plasmonics.ts against an independent numpy/scipy script (Born and Wolf characteristic-matrix reflectance,
// scipy quad for depolarisation factors, plain numpy for permittivity, SPP and quasistatic cross sections; numbers in
// plasmonics.ref.json), the tabulated Rakic gold n,k at 1.0129 um, and the exact Mie lib of this repo for a small sphere.
import { readFileSync } from 'node:fs';
import * as P from '../../src/lib/sci/plasmonics.ts';
import * as M from '../../src/lib/sci/mie-scattering.ts';
const REF = JSON.parse(readFileSync(new URL('./plasmonics.ref.json', import.meta.url), 'utf8'));
let fails = 0;
const close = (a, b, tol, msg) => { const ok = Math.abs(a - b) <= tol; console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg} (${+a.toPrecision(7)} vs ${+b.toPrecision(7)}, tol ${tol})`); if (!ok) fails++; };
const yes = (ok, msg) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); if (!ok) fails++; };
const HC = P.HC;

// 1. permittivity vs numpy, and the refractiveindex.info table of the same Rakic model (n=0.25970, k=6.0788 at 1.0129 um, rounded wavelength)
{ const e = P.epsLD(P.METALS.Au, HC / 633); close(e[0], REF.eps_au_633[0], 1e-9, 'Au eps1 at 633 nm'); close(e[1], REF.eps_au_633[1], 1e-9, 'Au eps2 at 633 nm');
  const e2 = P.epsLD(P.METALS.Ag, HC / 633); close(e2[0], REF.eps_ag_633[0], 1e-9, 'Ag eps1 at 633 nm');
  const nk = P.nkOf(P.epsLD(P.METALS.Au, HC / 1012.9)); close(nk[0], 0.2597, 2e-4, 'Au n at 1.0129 um matches the tabulated Rakic LD value'); close(nk[1], 6.0788, 4e-3, 'Au k at 1.0129 um matches the tabulated value'); }
// 2. SPP
{ const s = P.spp(P.epsLD(P.METALS.Ag, HC / 633), 1, 633); close(s.neff[0], REF.spp_ag[0], 1e-9, 'Ag/air SPP effective index'); close(s.Lprop, REF.spp_ag[2], 1e-3 * REF.spp_ag[2], 'Ag/air SPP propagation length (nm)');
  const g = P.spp(P.epsLD(P.METALS.Au, HC / 633), 1, 633); close(g.Lprop, REF.spp_au[2], 1e-3 * REF.spp_au[2], 'Au/air SPP propagation length (nm)');
  yes(Math.abs(P.omegaSP(9, 1, 1) - 9 / Math.SQRT2) < 1e-12, 'Drude surface plasmon energy wp/sqrt(2) for vacuum'); }
// 3. Kretschmann reflectance and dip vs characteristic matrix
const au = P.epsLD(P.METALS.Au, HC / 633);
const cfg = { geometry: 'kretschmann', nPrism: 1.515, metal: au, thickness: 50, gap: 0, nSample: 1.33 };
for (const [t, r] of REF.R) close(P.reflectance(cfg, 633, t), r, 1e-9, `Kretschmann R_p at ${t} deg`);
{ const d = P.sprDip(cfg, 633); close(d.angle, REF.dip[0], 2e-4, 'SPR dip angle'); close(d.rmin, REF.dip[1], 1e-5, 'SPR dip depth'); yes(d.fwhm > 5 && d.fwhm < 15, 'dip width is a few degrees (' + d.fwhm.toFixed(2) + ')');
  const s = P.sprSensitivity({ ...cfg }, 633, 0.002); close(s.dip1.angle - s.dip0.angle, REF.dip2[0] - REF.dip[0], 5e-4, 'angle shift for dn = 0.002 matches numpy'); }
// 4. Otto geometry
{ const ag = P.epsLD(P.METALS.Ag, HC / 633); const c = { geometry: 'otto', nPrism: 1.515, metal: ag, thickness: 0, gap: 600, nSample: 1 }; const d = P.sprDip(c, 633, 41.9, 60); close(d.angle, REF.otto[0], 5e-4, 'Otto dip angle (silver, 600 nm air gap)'); close(d.rmin, REF.otto[1], 1e-5, 'Otto dip depth'); }
// 5. total internal reflection: no metal, R = 1 above the critical angle; below it equals Fresnel
{ const c = { geometry: 'kretschmann', nPrism: 1.515, metal: [-10, 1], thickness: 0, gap: 0, nSample: 1.33 }; close(P.reflectance(c, 633, 70), 1, 1e-12, 'zero-thickness film: R = 1 beyond the critical angle');
  const th = 30, n1 = 1.515, n2 = 1.33, ct = Math.cos(th * Math.PI / 180), st = Math.sin(th * Math.PI / 180), c2 = Math.sqrt(1 - (n1 * st / n2) ** 2);
  const rp = (n2 * ct - n1 * c2) / (n2 * ct + n1 * c2); close(P.reflectance(c, 633, th), rp * rp, 1e-12, 'below the critical angle: Fresnel p reflectance');
  close(P.criticalAngle(1.515, 1.33), Math.asin(1.33 / 1.515) * 180 / Math.PI, 1e-12, 'critical angle'); yes(Number.isNaN(P.criticalAngle(1.33, 1.515)), 'no critical angle going into a denser medium'); }
// 6. depolarisation factors vs scipy quad
{ const [a, b] = P.depolarisation(3, 1, 1); close(a, REF.L_pro[0], 1e-4, 'prolate L along the long axis (aspect 3)'); close(b, REF.L_pro[1], 1e-4, 'prolate L across');
  const [o, p] = P.depolarisation(0.25, 1, 1); close(o, REF.L_obl[0], 1e-4, 'oblate L along the short axis'); close(p, REF.L_obl[1], 1e-4, 'oblate L in the plane');
  const t = P.depolarisation(3, 2, 1); REF.L_tri.forEach((v, i) => close(t[i], v, 2e-4, `triaxial L${i + 1}`)); close(t[0] + t[1] + t[2], 1, 1e-12, 'L sums to 1');
  close(P.depolarisation(1, 1, 1)[0], 1 / 3, 1e-9, 'sphere: L = 1/3'); }
// 7. quasistatic cross sections
{ const m = { kind: 'ld', id: 'Au' }; for (const [l, ce, cs] of REF.lspr) { const p = P.lsprAt(m, { kind: 'sphere' }, 10, 1.333, l); close(p.ext, ce, 1e-6 * ce, `quasistatic Cext of a 10 nm Au sphere at ${l} nm`); close(p.sca, cs, 1e-6 * cs, `quasistatic Csca at ${l} nm`); }
  const s = P.lsprSpectrum(m, { kind: 'sphere' }, 10, 1.333, 400, 700, 600); const pk = P.peakOf(s.lam, s.pts.map((q) => q.ext));
  const fro = P.frohlichWavelength(m, 1 / 3, 1.333, 400, 700); yes(pk && Math.abs(pk.x - fro) < 25, `peak (${pk?.x.toFixed(1)}) sits near the Frohlich wavelength (${fro.toFixed(1)}) where Re eps = -2 eps_m`);
  // against exact Mie for a small sphere, same Rakic gold
  const e = P.epsLD(P.METALS.Au, HC / 520), nk = P.nkOf(e); const mie = M.section(nk, 1.333, 520, 10); const q = P.lsprAt(m, { kind: 'sphere' }, 10, 1.333, 520);
  yes(Math.abs(q.ext / mie.Cext - 1) < 0.06, `quasistatic Cext within 6% of full Mie for r = 10 nm (${(q.ext / mie.Cext).toFixed(3)})`);
  // rods: longitudinal mode red-shifts with aspect ratio
  const peakL = (ar) => { const sp = P.lsprSpectrum(m, { kind: 'rod', aspect: ar }, 8, 1.333, 450, 1400, 800); const pp = P.peakOf(sp.lam, sp.pts.map((x) => x.cext[0])); return pp.x; };
  const p2 = peakL(2), p3 = peakL(3); yes(p3 > p2 + 80, `rod longitudinal peak red-shifts with aspect ratio (${p2.toFixed(0)} to ${p3.toFixed(0)} nm)`);
  const sh = P.shapeAxes({ kind: 'rod', aspect: 3 }, 8); close(sh.a[0] * sh.a[1] * sh.a[2], 512, 1e-6, 'volume kept equal to the sphere of equivalent radius'); }
// 8. edge cases
{ const s = P.spp([5, 0.1], 1, 633); yes(!s.ok, 'a dielectric (eps1 > 0) has no bound SPP, flagged');
  const d = P.findDip(() => 1, 40, 80); yes(!d.found, 'a flat curve has no dip'); }
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
