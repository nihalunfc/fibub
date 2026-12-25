// Pinned headline values from recent papers (values only, see /mnt/project-files/fibub/ideas/paper-tests/galactic-orbits.md).
import * as G from '../../src/lib/sci/galactic-orbits.ts';
const D = Math.PI / 180;
const A = [[-0.0548755604162154, -0.873437090234885, -0.4838350155487132], [0.4941094278755837, -0.4448296299600112, 0.7469822444972189], [-0.8676661490190047, -0.1980763734312015, 0.4559837761750669]];
function eq2gal(ra, dec, pma, pmd) {
  const a = ra * D, d = dec * D, r = [Math.cos(d) * Math.cos(a), Math.cos(d) * Math.sin(a), Math.sin(d)], g = A.map((w) => w[0] * r[0] + w[1] * r[1] + w[2] * r[2]);
  const l = Math.atan2(g[1], g[0]), b = Math.asin(g[2]), ea = [-Math.sin(a), Math.cos(a), 0], ed = [-Math.sin(d) * Math.cos(a), -Math.sin(d) * Math.sin(a), Math.cos(d)];
  const v = [0, 1, 2].map((i) => pma * ea[i] + pmd * ed[i]), vg = A.map((w) => w[0] * v[0] + w[1] * v[1] + w[2] * v[2]);
  const el = [-Math.sin(l), Math.cos(l), 0], eb = [-Math.sin(b) * Math.cos(l), -Math.sin(b) * Math.sin(l), Math.cos(b)];
  return { l: l / D, b: b / D, pml: vg[0] * el[0] + vg[1] * el[1], pmb: vg[0] * eb[0] + vg[1] * eb[1] + vg[2] * eb[2] };
}
export default async (check) => {
  // Willman 1 in MWPotential2014, arXiv 2602.20272 (2026): r_peri 24.9, r_apo 43.5, e 0.27
  { const w = eq2gal(162.3436, 51.0501, 0.299, -1.097), P = G.makePotential('mw14', 220, 8, 3, 0.28);
    const s = G.skyToGalactocentric({ l: w.l, b: w.b, d: 38.55, vlos: -13, pml: w.pml, pmb: w.pmb }, { R0: 8, z0: 0.0208, U: 11.1, V: 12.24, W: 7.25, v0: 220 });
    const S = G.summarise(G.integrate(P, s, -1 / 0.9778));
    check('galactic-orbits: Willman 1 pericentre and apocentre match arXiv 2602.20272 (24.9, 43.5 kpc) within 0.5 kpc', Math.abs(S.rperi - 24.9) < 0.5 && Math.abs(S.rapo - 43.5) < 0.5 && Math.abs(S.e - 0.27) < 0.02); }
  // open cluster Melotte 22 (Pleiades) in MWPotential2014, arXiv 2410.15305 (2024): Galactocentric velocity (-4.56, 205.57, -6.23) km/s
  { const w = eq2gal(56.6041, 24.1127, 19.88, -45.45), s = G.skyToGalactocentric({ l: w.l, b: w.b, d: 0.128, vlos: 5.48, pml: w.pml, pmb: w.pmb }, { R0: 8.178, z0: 0.0208, U: 11.1, V: 12.24, W: 7.25, v0: 220 });
    check('galactic-orbits: Pleiades Galactocentric velocity matches arXiv 2410.15305 within 0.1 km/s', Math.abs(s[3] + 4.56) < 0.1 && Math.abs(s[4] - 205.57) < 0.1 && Math.abs(s[5] + 6.23) < 0.1); }
};
